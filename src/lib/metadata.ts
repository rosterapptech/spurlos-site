// Metadaten aus Fotos lesen und entfernen – reine Byte-Arbeit ohne Abhaengigkeit
// und ohne Netzwerk. Laeuft im Browser (components/ExifTool.astro) und in Node
// (scripts/test-metadata.mjs).
//
// Lesen: JPEG, PNG, WebP, HEIC/HEIF, AVIF, TIFF. Entfernen: JPEG, PNG, WebP.
// Beim Entfernen gilt eine Positivliste: behalten wird nur, was zur Darstellung
// noetig ist (Bilddaten, Farbprofil, Transparenz, Animation, Ausrichtung). Alles
// Unbekannte fliegt raus. Die Bilddaten selbst werden nie neu kodiert.

export type Group = 'location' | 'identity' | 'ai' | 'device' | 'time' | 'edit' | 'camera' | 'other';

export interface Field {
  /** Schluessel fuer die uebersetzte Bezeichnung oder, bei XMP, der Feldname selbst. */
  key: string;
  group: Group;
  value: string;
}

export type Format = 'JPEG' | 'PNG' | 'WebP' | 'HEIC' | 'AVIF' | 'TIFF';

export interface Report {
  format: Format;
  fields: Field[];
  gps?: { lat: number; lon: number };
  /** EXIF-Ausrichtung 1–8. Kein Fund, aber beim Bereinigen zu erhalten. */
  orientation: number;
}

/** Laengere Werte (Base64-Bloecke, Workflows) werden fuer die Anzeige gekuerzt. */
const MAX_VALUE = 600;
const MAX_INFLATED = 2_000_000;

// Ist laut Standard in Wahrheit Windows-1252 – nur fuer ASCII-Vergleiche und Text.
const latin1 = new TextDecoder('latin1');
const utf8 = new TextDecoder('utf-8');

function text(b: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(b);
  } catch {
    return latin1.decode(b);
  }
}
const ascii = (b: Uint8Array, at: number, len: number) => latin1.decode(b.subarray(at, at + len));
const view = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, b.byteLength);
const startsWith = (b: Uint8Array, s: string) => ascii(b, 0, s.length) === s;

class Collector {
  fields: Field[] = [];
  gps?: { lat: number; lon: number };
  orientation = 1;

  add(key: string, group: Group, raw: string | undefined) {
    // Steuerzeichen und Fuell-Leerzeichen raus
    const value = (raw ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]+/g, ' ').trim();
    if (!value) return;
    const short = value.length > MAX_VALUE ? `${value.slice(0, MAX_VALUE)} …` : value;
    if (this.fields.some((f) => f.key === key && f.value === short)) return;
    this.fields.push({ key, group, value: short });
  }
}

// ── TIFF/EXIF ────────────────────────────────────────────────────────────────

const IFD0: Record<number, [string, Group]> = {
  0x010e: ['description', 'identity'],
  0x010f: ['make', 'device'],
  0x0110: ['model', 'device'],
  0x0131: ['software', 'edit'],
  0x0132: ['modified', 'time'],
  0x013b: ['artist', 'identity'],
  0x013c: ['hostComputer', 'device'],
  0x8298: ['copyright', 'identity'],
};
const XP: Record<number, [string, Group]> = {
  0x9c9b: ['title', 'identity'],
  0x9c9c: ['comment', 'identity'],
  0x9c9d: ['artist', 'identity'],
  0x9c9e: ['keywords', 'identity'],
  0x9c9f: ['subject', 'identity'],
};
const EXIF: Record<number, [string, Group]> = {
  0x9003: ['taken', 'time'],
  0x9004: ['digitized', 'time'],
  0x9011: ['timezone', 'time'],
  0xa420: ['imageId', 'identity'],
  0xa430: ['owner', 'identity'],
  0xa431: ['bodySerial', 'identity'],
  0xa433: ['lensMake', 'device'],
  0xa434: ['lens', 'device'],
  0xa435: ['lensSerial', 'identity'],
};

const TYPE_SIZE = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8];

interface Entry {
  type: number;
  count: number;
  bytes: Uint8Array;
}

function parseTiff(b: Uint8Array, out: Collector) {
  const dv = view(b);
  const le = ascii(b, 0, 2) === 'II';
  if ((!le && ascii(b, 0, 2) !== 'MM') || dv.getUint16(2, le) !== 42) return;

  const readIfd = (at: number): { entries: Map<number, Entry>; next: number } => {
    const entries = new Map<number, Entry>();
    if (at < 8 || at + 2 > b.length) return { entries, next: 0 };
    const n = dv.getUint16(at, le);
    for (let i = 0; i < n; i++) {
      const p = at + 2 + i * 12;
      if (p + 12 > b.length) return { entries, next: 0 };
      const type = dv.getUint16(p + 2, le);
      const count = dv.getUint32(p + 4, le);
      const size = (TYPE_SIZE[type] ?? 0) * count;
      if (!size) continue;
      const from = size <= 4 ? p + 8 : dv.getUint32(p + 8, le);
      if (from + size > b.length) continue;
      entries.set(dv.getUint16(p, le), { type, count, bytes: b.subarray(from, from + size) });
    }
    const end = at + 2 + n * 12;
    return { entries, next: end + 4 <= b.length ? dv.getUint32(end, le) : 0 };
  };

  const nums = (e?: Entry): number[] => {
    if (!e) return [];
    const d = view(e.bytes);
    return Array.from({ length: Math.min(e.count, 16) }, (_, i) => {
      switch (e.type) {
        case 1:
        case 7:
          return d.getUint8(i);
        case 3:
          return d.getUint16(i * 2, le);
        case 4:
          return d.getUint32(i * 4, le);
        case 5:
          return d.getUint32(i * 8, le) / d.getUint32(i * 8 + 4, le);
        case 9:
          return d.getInt32(i * 4, le);
        case 10:
          return d.getInt32(i * 8, le) / d.getInt32(i * 8 + 4, le);
        default:
          return NaN;
      }
    });
  };
  const str = (e?: Entry) => (e && (e.type === 2 || e.type === 7) ? text(e.bytes).split('\0')[0] : undefined);
  const round = (n: number, d = 1) => String(Math.round(n * 10 ** d) / 10 ** d);

  const { entries: ifd0, next } = readIfd(dv.getUint32(4, le));
  for (const [tag, [key, group]] of Object.entries(IFD0)) out.add(key, group, str(ifd0.get(+tag)));
  for (const [tag, [key, group]] of Object.entries(XP)) {
    const e = ifd0.get(+tag);
    if (e) out.add(key, group, new TextDecoder('utf-16le').decode(e.bytes));
  }
  const orientation = nums(ifd0.get(0x0112))[0];
  if (orientation >= 1 && orientation <= 8) out.orientation = orientation;
  const xmp = ifd0.get(0x02bc);
  if (xmp) parseXmp(utf8.decode(xmp.bytes), out);
  const iptc = ifd0.get(0x83bb);
  if (iptc) parseIptc(iptc.bytes, out);

  const exif = readIfd(nums(ifd0.get(0x8769))[0] ?? 0).entries;
  for (const [tag, [key, group]] of Object.entries(EXIF)) out.add(key, group, str(exif.get(+tag)));
  const comment = exif.get(0x9286);
  if (comment) {
    const code = ascii(comment.bytes, 0, 8);
    const body = comment.bytes.subarray(8);
    // "UNICODE": Bytefolge folgt meist dem TIFF, manche Programme schreiben aber
    // immer Little Endian – das Nullbyte der ersten ASCII-Zeichen verraet es.
    const little = body[1] === 0 || (body[0] !== 0 && le);
    out.add('comment', 'identity', code.startsWith('UNICODE') ? new TextDecoder(little ? 'utf-16le' : 'utf-16be').decode(body) : text(body));
  }
  const maker = exif.get(0x927c);
  if (maker) out.add('makerNote', 'device', `${maker.bytes.length} Bytes`);

  const exposure = nums(exif.get(0x829a))[0];
  if (exposure > 0) out.add('exposure', 'camera', exposure < 1 ? `1/${Math.round(1 / exposure)} s` : `${round(exposure)} s`);
  const fnumber = nums(exif.get(0x829d))[0];
  if (fnumber > 0) out.add('aperture', 'camera', `f/${round(fnumber, 2)}`);
  const iso = nums(exif.get(0x8827))[0];
  if (iso > 0) out.add('iso', 'camera', String(iso));
  const focal = nums(exif.get(0x920a))[0];
  if (focal > 0) out.add('focal', 'camera', `${round(focal)} mm`);
  const focal35 = nums(exif.get(0xa405))[0];
  if (focal35 > 0) out.add('focal35', 'camera', `${focal35} mm`);

  const gps = readIfd(nums(ifd0.get(0x8825))[0] ?? 0).entries;
  const degrees = (value: number, ref: number, negative: string) => {
    const [d, m = 0, s = 0] = nums(gps.get(value));
    const deg = d + (m || 0) / 60 + (s || 0) / 3600;
    return (str(gps.get(ref)) ?? '').toUpperCase().startsWith(negative) ? -deg : deg;
  };
  const lat = degrees(2, 1, 'S');
  const lon = degrees(4, 3, 'W');
  // 0/0 schreiben manche Geraete, wenn sie keine Position hatten.
  if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && (lat || lon)) {
    out.gps = { lat, lon };
    out.add('gps', 'location', `${lat.toFixed(5)}, ${lon.toFixed(5)}`);
  }
  const alt = nums(gps.get(6))[0];
  if (Number.isFinite(alt)) out.add('altitude', 'location', `${nums(gps.get(5))[0] === 1 ? '-' : ''}${round(alt)} m`);
  const dir = nums(gps.get(0x11))[0];
  if (Number.isFinite(dir)) out.add('direction', 'location', `${Math.round(dir)}°`);
  const day = str(gps.get(0x1d));
  const time = nums(gps.get(7));
  if (day && time.length === 3 && time.every(Number.isFinite)) {
    out.add('gpsTime', 'time', `${day} ${time.map((n) => String(Math.floor(n)).padStart(2, '0')).join(':')} UTC`);
  }

  const thumb = nums(readIfd(next).entries.get(0x0202))[0];
  if (thumb > 0) out.add('thumbnail', 'other', `${thumb} Bytes`);
}

// ── XMP ──────────────────────────────────────────────────────────────────────

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unescape = (s: string) =>
  s.replace(/&(#x?[\da-f]+|\w+);/gi, (all, e: string) => {
    if (e[0] !== '#') return ENTITIES[e] ?? all;
    const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });

function xmpGroup(name: string): Group {
  if (/digitalsource|aigenerat|prompt|AISystem/i.test(name)) return 'ai';
  if (/gps|latitude|longitude|city|country|location|sublocation|state$/i.test(name)) return 'location';
  if (/date|time/i.test(name)) return 'time';
  if (/creatortool|software|history|derived|preset|crs:|photoshop:/i.test(name)) return 'edit';
  if (/creator|author|artist|owner|serial|credit|rights|documentid|instanceid|person|title|description|subject|contact/i.test(name)) return 'identity';
  if (/make$|model$|lens/i.test(name)) return 'device';
  return 'other';
}

/**
 * Bewusst kein DOMParser: die Werte kommen aus fremden Dateien, und so laeuft
 * derselbe Code in Node. XMP ist flach genug fuer einen Tag-Scanner.
 */
function parseXmp(xml: string, out: Collector) {
  const values = new Map<string, string[]>();
  const push = (name: string, raw: string) => {
    const v = unescape(raw).trim();
    if (!v || /^(xmlns|xml|x|rdf)(:|$)/.test(name)) return;
    const list = values.get(name) ?? [];
    if (!list.includes(v)) list.push(v);
    values.set(name, list);
  };
  const stack: string[] = [];
  const owner = () => stack.findLast((n) => !n.startsWith('rdf:') && !n.startsWith('x:'));
  // Reihenfolge der Alternativen: Kommentare/PIs, dann Tags, dann Text
  for (const m of xml.matchAll(/<[!?][^>]*>|<(\/?)([\w:.-]+)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g)) {
    const [, close, name, attrs, body] = m;
    if (body !== undefined) {
      const o = owner();
      if (o && body.trim()) push(o, body);
    } else if (name && close) {
      stack.pop();
    } else if (name) {
      for (const a of attrs.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) push(a[1], a[2] ?? a[3]);
      if (!attrs.trimEnd().endsWith('/')) stack.push(name);
    }
    if (values.size > 250) break;
  }

  const coord = (s?: string) => {
    const m = s?.match(/^(\d+),([\d.]+)(?:,([\d.]+))?([NSEW])$/);
    if (!m) return NaN;
    const deg = +m[1] + +m[2] / 60 + +(m[3] ?? 0) / 3600;
    return /[SW]/.test(m[4]) ? -deg : deg;
  };
  const lat = coord(values.get('exif:GPSLatitude')?.[0]);
  const lon = coord(values.get('exif:GPSLongitude')?.[0]);
  if (!out.gps && Number.isFinite(lat) && Number.isFinite(lon)) out.gps = { lat, lon };

  for (const [name, list] of values) out.add(name, xmpGroup(name), list.join(', '));
}

// ── IPTC ─────────────────────────────────────────────────────────────────────

const IPTC: Record<number, [string, Group]> = {
  5: ['title', 'identity'],
  25: ['keywords', 'identity'],
  55: ['iptcDate', 'time'],
  80: ['artist', 'identity'],
  90: ['city', 'location'],
  92: ['sublocation', 'location'],
  95: ['state', 'location'],
  101: ['country', 'location'],
  110: ['credit', 'identity'],
  115: ['source', 'identity'],
  116: ['copyright', 'identity'],
  120: ['description', 'identity'],
  122: ['captionWriter', 'identity'],
};

function parseIptc(b: Uint8Array, out: Collector) {
  const values = new Map<number, string[]>();
  for (let p = 0; p + 5 <= b.length && b[p] === 0x1c; ) {
    const len = (b[p + 3] << 8) | b[p + 4];
    if (len & 0x8000) break; // erweiterte Laenge, kommt bei Text nicht vor
    if (b[p + 1] === 2) {
      const set = b[p + 2];
      values.set(set, [...(values.get(set) ?? []), text(b.subarray(p + 5, p + 5 + len))]);
    }
    p += 5 + len;
  }
  for (const [set, list] of values) if (IPTC[set]) out.add(...IPTC[set], list.join(', '));
}

/** Photoshop-Ressourcen (APP13): darin steckt der IPTC-Block. */
function parsePhotoshop(b: Uint8Array, out: Collector) {
  const dv = view(b);
  let p = 0;
  while (p + 12 <= b.length && ascii(b, p, 4) === '8BIM') {
    const id = dv.getUint16(p + 4);
    const nameLen = b[p + 6] + 1;
    const at = p + 6 + nameLen + (nameLen % 2);
    if (at + 4 > b.length) break;
    const size = dv.getUint32(at);
    if (id === 0x0404) parseIptc(b.subarray(at + 4, at + 4 + size), out);
    p = at + 4 + size + (size % 2);
  }
  out.add('photoshop', 'edit', `${b.length} Bytes`);
}

/**
 * Liest einen EXIF- oder XMP-Block. Ist danach immer noch nichts gefunden
 * (beschaedigt oder nur fremde Felder), wird der Block selbst gemeldet – sonst
 * stuende dort faelschlich "keine Metadaten". Ausnahme ist unser eigener Block,
 * der nur die Ausrichtung enthaelt.
 */
function readBlock(kind: 'EXIF' | 'XMP', b: Uint8Array, out: Collector) {
  if (kind === 'XMP') parseXmp(utf8.decode(b), out);
  else {
    try {
      parseTiff(b, out);
    } catch {
      // wird unten als Block gemeldet
    }
  }
  const own = kind === 'EXIF' && b.length === ORIENTATION_SIZE;
  if (!out.fields.length && !own) out.add('appBlock', 'other', `${kind} (${b.length} Bytes)`);
}

// ── C2PA (Herkunftsnachweis) ─────────────────────────────────────────────────

/** Liest nur die Namen aus dem Block. Die Signatur wird NICHT geprueft. */
function parseC2pa(b: Uint8Array, out: Collector) {
  const s = latin1.decode(b);
  if (!s.includes('c2pa')) return false;
  const names = ['OpenAI', 'Google', 'Adobe', 'Microsoft', 'Midjourney', 'Leica', 'Sony', 'Nikon', 'Canon', 'Samsung'].filter((n) => s.includes(n));
  out.add('c2pa', 'ai', `${names.join(', ') || 'C2PA'} (${b.length} Bytes)`);
  if (/trainedAlgorithmicMedia/i.test(s)) out.add('sourceType', 'ai', 'trainedAlgorithmicMedia');
  return true;
}

// ── JPEG ─────────────────────────────────────────────────────────────────────

const XMP_ID = 'http://ns.adobe.com/xap/1.0/\0';

interface Segment {
  marker: number;
  from: number;
  to: number;
  body: Uint8Array;
}

/** Zerlegt ein JPEG bis zum Ende des Hauptbilds; `end` zeigt hinter EOI. */
function jpegSegments(b: Uint8Array): { segments: Segment[]; end: number } {
  const segments: Segment[] = [];
  let p = 2;
  while (p + 4 <= b.length) {
    if (b[p] !== 0xff) throw new Error('JPEG: Marker erwartet');
    const marker = b[p + 1];
    if (marker === 0xff) {
      p++; // Fuellbyte
      continue;
    }
    if (marker === 0xd9) return { segments, end: p + 2 };
    const len = (b[p + 2] << 8) | b[p + 3];
    if (len < 2) throw new Error('JPEG: ungueltige Laenge');
    let to = p + 2 + len;
    const body = b.subarray(p + 4, to);
    if (marker === 0xda) {
      // Bilddaten: bis zum naechsten echten Marker (kein FF00, kein Restart)
      while (to + 1 < b.length && !(b[to] === 0xff && b[to + 1] !== 0 && b[to + 1] !== 0xff && !(b[to + 1] >= 0xd0 && b[to + 1] <= 0xd7))) to++;
      if (to + 1 >= b.length) to = b.length;
    }
    segments.push({ marker, from: p, to: Math.min(to, b.length), body });
    p = to;
  }
  if (p + 2 <= b.length && b[p] === 0xff && b[p + 1] === 0xd9) return { segments, end: p + 2 };
  return { segments, end: b.length };
}

function readJpeg(b: Uint8Array, out: Collector) {
  const { segments, end } = jpegSegments(b);
  const jumbf: Uint8Array[] = [];
  for (const { marker, body } of segments) {
    if (marker === 0xe1 && startsWith(body, 'Exif\0')) readBlock('EXIF', body.subarray(6), out);
    else if (marker === 0xe1 && startsWith(body, XMP_ID)) readBlock('XMP', body.subarray(XMP_ID.length), out);
    else if (marker === 0xe1 && startsWith(body, 'http://ns.adobe.com/xmp/extension/')) out.add('extendedXmp', 'other', `${body.length} Bytes`);
    else if (marker === 0xed && startsWith(body, 'Photoshop 3.0\0')) parsePhotoshop(body.subarray(14), out);
    else if (marker === 0xeb) jumbf.push(body);
    else if (marker === 0xfe) out.add('comment', 'identity', text(body));
    else if (marker >= 0xe1 && marker <= 0xef && !keepJpegApp(marker, body) && !startsWith(body, 'MPF\0')) {
      out.add('appBlock', 'other', `APP${marker - 0xe0} (${body.length} Bytes)`);
    }
  }
  if (jumbf.length) {
    const all = concat(jumbf);
    if (!parseC2pa(all, out)) out.add('appBlock', 'other', `APP11 (${all.length} Bytes)`);
  }
  if (b.length > end) out.add('trailing', 'other', `${b.length - end} Bytes`);
}

const keepJpegApp = (marker: number, body: Uint8Array) =>
  (marker === 0xe0 && startsWith(body, 'JFIF\0')) ||
  (marker === 0xe2 && startsWith(body, 'ICC_PROFILE\0')) ||
  (marker === 0xee && startsWith(body, 'Adobe'));

const ORIENTATION_SIZE = 26;

/** Kleinstmoeglicher EXIF-Block: nur die Ausrichtung, sonst laege das Bild quer. */
function orientationTiff(o: number): Uint8Array {
  return new Uint8Array([0x49, 0x49, 42, 0, 8, 0, 0, 0, 1, 0, 0x12, 0x01, 3, 0, 1, 0, 0, 0, o, 0, 0, 0, 0, 0, 0, 0]);
}

function cleanJpeg(b: Uint8Array, orientation: number): Uint8Array<ArrayBuffer> {
  const { segments, end } = jpegSegments(b);
  const parts: Uint8Array[] = [b.subarray(0, 2)];
  const exif = () => {
    const tiff = orientationTiff(orientation);
    return concat([new Uint8Array([0xff, 0xe1, 0, tiff.length + 8]), new TextEncoder().encode('Exif\0\0'), tiff]);
  };
  let exifDone = orientation === 1;
  for (const s of segments) {
    const isApp = s.marker >= 0xe0 && s.marker <= 0xef;
    if (s.marker === 0xfe || (isApp && !keepJpegApp(s.marker, s.body))) continue;
    if (s.marker === 0xe0) {
      // JFIF kann ein eigenes Vorschaubild tragen (Breite/Hoehe in Byte 12/13)
      if (s.body.length > 14) parts.push(new Uint8Array([0xff, 0xe0, 0, 16]), s.body.subarray(0, 12), new Uint8Array(2));
      else parts.push(b.subarray(s.from, s.to));
      continue;
    }
    if (!exifDone) {
      parts.push(exif());
      exifDone = true;
    }
    parts.push(b.subarray(s.from, s.to));
  }
  // Alles hinter EOI (Zusatzbilder, Motion Photos) bleibt weg.
  parts.push(b.subarray(Math.max(end - 2, segments.at(-1)?.to ?? 2), end));
  return concat(parts);
}

// ── PNG ──────────────────────────────────────────────────────────────────────

const PNG_KEEP = new Set(
  'IHDR PLTE IDAT IEND tRNS gAMA cHRM sRGB iCCP sBIT pHYs bKGD hIST sPLT cICP mDCV cLLI acTL fcTL fdAT'.split(' '),
);

function pngChunks(b: Uint8Array) {
  const dv = view(b);
  const chunks: { type: string; from: number; to: number; body: Uint8Array }[] = [];
  let p = 8;
  while (p + 12 <= b.length) {
    const len = dv.getUint32(p);
    const to = p + 12 + len;
    if (to > b.length) throw new Error('PNG: abgeschnitten');
    const type = ascii(b, p + 4, 4);
    chunks.push({ type, from: p, to, body: b.subarray(p + 8, p + 8 + len) });
    p = to;
    if (type === 'IEND') break;
  }
  return { chunks, end: p };
}

async function inflate(b: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([b as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'));
  const reader = stream.getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    size += value.length;
    if (size > MAX_INFLATED) {
      await reader.cancel();
      break;
    }
  }
  return concat(parts);
}

async function pngText(type: string, body: Uint8Array): Promise<[string, string]> {
  const zero = body.indexOf(0);
  const key = latin1.decode(body.subarray(0, zero));
  if (type === 'tEXt') return [key, text(body.subarray(zero + 1))];
  if (type === 'zTXt') return [key, text(await inflate(body.subarray(zero + 2)))];
  const langEnd = body.indexOf(0, zero + 3);
  const from = body.indexOf(0, langEnd + 1) + 1;
  const data = body.subarray(from);
  return [key, utf8.decode(body[zero + 1] ? await inflate(data) : data)];
}

function pngTextGroup(key: string): Group {
  if (/^(parameters|prompt|workflow|negative_prompt|dream|sd-metadata|invokeai.*|generation_data|comment)$/i.test(key)) return key.toLowerCase() === 'comment' ? 'identity' : 'ai';
  if (/software|source/i.test(key)) return 'edit';
  if (/time|date/i.test(key)) return 'time';
  if (/author|copyright|title|description/i.test(key)) return 'identity';
  return 'other';
}

async function readPng(b: Uint8Array, out: Collector) {
  const { chunks, end } = pngChunks(b);
  for (const { type, body } of chunks) {
    if (type === 'eXIf') readBlock('EXIF', body, out);
    else if (type === 'tEXt' || type === 'zTXt' || type === 'iTXt') {
      let pair: [string, string];
      try {
        pair = await pngText(type, body);
      } catch {
        pair = [type, `${body.length} Bytes`];
      }
      if (pair[0] === 'XML:com.adobe.xmp') parseXmp(pair[1], out);
      else out.add(pair[0], pngTextGroup(pair[0]), pair[1]);
    } else if (type === 'tIME' && body.length === 7) {
      const two = (n: number) => String(n).padStart(2, '0');
      out.add('modified', 'time', `${(body[0] << 8) | body[1]}-${two(body[2])}-${two(body[3])} ${two(body[4])}:${two(body[5])}:${two(body[6])}`);
    } else if (type === 'caBX' && parseC2pa(body, out)) {
      continue;
    } else if (!PNG_KEEP.has(type)) out.add('appBlock', 'other', `${type} (${body.length} Bytes)`);
  }
  if (b.length > end) out.add('trailing', 'other', `${b.length - end} Bytes`);
}

function crc32(b: Uint8Array): number {
  let c = ~0;
  for (const byte of b) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return ~c >>> 0;
}

function cleanPng(b: Uint8Array, orientation: number): Uint8Array<ArrayBuffer> {
  const parts: Uint8Array[] = [b.subarray(0, 8)];
  for (const c of pngChunks(b).chunks) {
    if (!PNG_KEEP.has(c.type)) continue;
    parts.push(b.subarray(c.from, c.to));
    if (c.type === 'IHDR' && orientation !== 1) {
      const body = concat([new TextEncoder().encode('eXIf'), orientationTiff(orientation)]);
      const head = new Uint8Array(4);
      const tail = new Uint8Array(4);
      view(head).setUint32(0, body.length - 4);
      view(tail).setUint32(0, crc32(body));
      parts.push(head, body, tail);
    }
  }
  return concat(parts);
}

// ── WebP ─────────────────────────────────────────────────────────────────────

const WEBP_KEEP = new Set(['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP']);

function webpChunks(b: Uint8Array) {
  const dv = view(b);
  const end = Math.min(8 + dv.getUint32(4, true), b.length);
  const chunks: { type: string; from: number; to: number; body: Uint8Array }[] = [];
  for (let p = 12; p + 8 <= end; ) {
    const len = dv.getUint32(p + 4, true);
    const to = p + 8 + len + (len % 2);
    if (p + 8 + len > end) throw new Error('WebP: abgeschnitten');
    chunks.push({ type: ascii(b, p, 4), from: p, to: Math.min(to, end), body: b.subarray(p + 8, p + 8 + len) });
    p = to;
  }
  return { chunks, end };
}

function readWebp(b: Uint8Array, out: Collector) {
  const { chunks, end } = webpChunks(b);
  for (const { type, body } of chunks) {
    if (type === 'EXIF') readBlock('EXIF', startsWith(body, 'Exif\0') ? body.subarray(6) : body, out);
    else if (type === 'XMP ') readBlock('XMP', body, out);
    else if (type === 'C2PA' && parseC2pa(body, out)) continue;
    else if (!WEBP_KEEP.has(type)) out.add('appBlock', 'other', `${type.trim()} (${body.length} Bytes)`);
  }
  if (b.length > end) out.add('trailing', 'other', `${b.length - end} Bytes`);
}

function cleanWebp(b: Uint8Array, orientation: number): Uint8Array<ArrayBuffer> {
  const parts: Uint8Array[] = [];
  let extended = false;
  for (const c of webpChunks(b).chunks) {
    if (!WEBP_KEEP.has(c.type)) continue;
    const chunk = new Uint8Array(b.subarray(c.from, c.to)); // Kopie, das Original bleibt unberuehrt
    if (c.type === 'VP8X') {
      extended = true;
      chunk[8] &= ~0x0c; // Flags fuer EXIF (0x08) und XMP (0x04)
      if (orientation !== 1) chunk[8] |= 0x08;
    }
    parts.push(chunk);
  }
  if (extended && orientation !== 1) {
    const tiff = orientationTiff(orientation);
    parts.push(new TextEncoder().encode('EXIF'), new Uint8Array([tiff.length, 0, 0, 0]), tiff);
  }
  const body = concat(parts);
  const head = new Uint8Array(b.subarray(0, 12));
  view(head).setUint32(4, body.length + 4, true);
  return concat([head, body]);
}

// ── HEIC/AVIF (nur lesen) ────────────────────────────────────────────────────

function* boxes(b: Uint8Array, from: number, to: number) {
  const dv = view(b);
  for (let p = from; p + 8 <= to; ) {
    let size = dv.getUint32(p);
    let head = 8;
    if (size === 1 && p + 16 <= to) {
      size = Number(dv.getBigUint64(p + 8));
      head = 16;
    } else if (size === 0) size = to - p;
    if (size < head || p + size > to) return;
    yield { type: ascii(b, p + 4, 4), from: p + head, to: p + size };
    p += size;
  }
}

function readHeif(b: Uint8Array, out: Collector) {
  const dv = view(b);
  for (const top of boxes(b, 0, b.length)) {
    if (top.type === 'uuid') parseC2pa(b.subarray(top.from, top.to), out);
    if (top.type !== 'meta') continue;

    const wanted = new Map<number, 'exif' | 'xmp'>();
    const parts = [...boxes(b, top.from + 4, top.to)];
    const idat = parts.find((x) => x.type === 'idat')?.from ?? 0;

    const iinf = parts.find((x) => x.type === 'iinf');
    if (iinf) {
      const at = iinf.from + 4 + (b[iinf.from] === 0 ? 2 : 4);
      for (const e of boxes(b, at, iinf.to)) {
        const version = b[e.from];
        if (e.type !== 'infe' || version < 2) continue;
        const wide = version === 2 ? 2 : 4;
        const id = wide === 2 ? dv.getUint16(e.from + 4) : dv.getUint32(e.from + 4);
        const t = e.from + 4 + wide + 2;
        const type = ascii(b, t, 4);
        if (type === 'Exif') wanted.set(id, 'exif');
        else if (type === 'mime' && ascii(b, t + 4, e.to - t - 4).includes('application/rdf+xml')) wanted.set(id, 'xmp');
      }
    }

    const iloc = parts.find((x) => x.type === 'iloc');
    if (!iloc) continue;
    let p = iloc.from;
    const version = b[p];
    p += 4;
    const offsetSize = b[p] >> 4;
    const lengthSize = b[p] & 15;
    const baseSize = b[p + 1] >> 4;
    const indexSize = version ? b[p + 1] & 15 : 0;
    p += 2;
    const num = (size: number) => {
      const v = size === 8 ? Number(dv.getBigUint64(p)) : size === 4 ? dv.getUint32(p) : size === 2 ? dv.getUint16(p) : 0;
      p += size;
      return v;
    };
    const count = num(version < 2 ? 2 : 4);
    for (let i = 0; i < count; i++) {
      const id = num(version < 2 ? 2 : 4);
      const method = version ? num(2) & 15 : 0;
      p += 2; // data_reference_index
      const base = num(baseSize);
      const extents = num(2);
      const data: Uint8Array[] = [];
      for (let k = 0; k < extents; k++) {
        num(indexSize);
        const from = (method === 1 ? idat : 0) + base + num(offsetSize);
        const len = num(lengthSize);
        if (wanted.has(id)) data.push(b.subarray(from, from + len));
      }
      const kind = wanted.get(id);
      if (!kind || !data.length) continue;
      const body = concat(data);
      if (kind === 'exif') readBlock('EXIF', body.subarray(4 + view(body).getUint32(0)), out);
      else readBlock('XMP', body, out);
    }
  }
}

// ── Oeffentliche Schnittstelle ───────────────────────────────────────────────

function concat(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.length;
  }
  return all;
}

/** Format am Inhalt erkennen, nicht an der Endung. */
export function detect(b: Uint8Array): Format | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'JPEG';
  if (b[0] === 0x89 && ascii(b, 1, 7) === 'PNG\r\n\x1a\n') return 'PNG';
  if (startsWith(b, 'RIFF') && ascii(b, 8, 4) === 'WEBP') return 'WebP';
  if (startsWith(b, 'II*\0') || startsWith(b, 'MM\0*')) return 'TIFF';
  if (ascii(b, 4, 4) === 'ftyp') {
    const brands = ascii(b, 8, Math.min(view(b).getUint32(0), 64) - 8);
    if (/avif|avis/.test(brands)) return 'AVIF';
    if (/heic|heix|hevc|heim|heis|mif1|msf1/.test(brands)) return 'HEIC';
  }
  return null;
}

export const canClean = (f: Format) => f === 'JPEG' || f === 'PNG' || f === 'WebP';

/** null = kein unterstuetztes Foto. Wirft bei beschaedigten Dateien. */
export async function analyze(b: Uint8Array): Promise<Report | null> {
  const format = detect(b);
  if (!format) return null;
  const out = new Collector();
  if (format === 'JPEG') readJpeg(b, out);
  else if (format === 'PNG') await readPng(b, out);
  else if (format === 'WebP') readWebp(b, out);
  else if (format === 'TIFF') parseTiff(b, out);
  else readHeif(b, out);
  return { format, fields: out.fields, gps: out.gps, orientation: out.orientation };
}

/** Bereinigte Kopie; die Bilddaten werden unveraendert uebernommen. */
export function clean(b: Uint8Array, report: Report): Uint8Array<ArrayBuffer> {
  if (report.format === 'JPEG') return cleanJpeg(b, report.orientation);
  if (report.format === 'PNG') return cleanPng(b, report.orientation);
  if (report.format === 'WebP') return cleanWebp(b, report.orientation);
  throw new Error(`${report.format} wird nicht bereinigt`);
}
