#!/usr/bin/env node
// Test fuer src/lib/metadata.ts. Laeuft per "prebuild": ein EXIF-Checker, der
// "sauber" meldet und etwas uebersieht, waere schlimmer als keiner.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import sharp from 'sharp';
import { analyze, clean } from '../src/lib/metadata.ts';

const XMP = `<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:xmp="http://ns.adobe.com/xap/1.0/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmp:CreatorTool="Lightroom &amp; Co"><dc:creator><rdf:Seq><rdf:li>Geheim Person</rdf:li></rdf:Seq></dc:creator></rdf:Description></rdf:RDF></x:xmpmeta>`;
const exif = {
  IFD0: { Make: 'Testcam', Artist: 'Geheim Person' },
  IFD3: { GPSLatitudeRef: 'S', GPSLatitude: '33/1 51/1 0/1', GPSLongitudeRef: 'E', GPSLongitude: '151/1 12/1 0/1' },
};
const value = (r, key) => r.fields.find((f) => f.key === key)?.value;
const pixels = (b) => sharp(b).raw().toBuffer();
// Farbverlauf statt Flaeche, damit Pixelvergleiche etwas aussagen
const raw = Buffer.from(Array.from({ length: 40 * 30 * 3 }, (_, i) => (i * 7) % 256));
const base = () => sharp(raw, { raw: { width: 40, height: 30, channels: 3 } });

async function roundtrip(name, buf) {
  const r = await analyze(buf);
  const original = Buffer.from(buf);
  const out = Buffer.from(clean(buf, r));
  assert.ok(original.equals(buf), `${name}: Original veraendert`);
  const after = await analyze(out);
  assert.deepEqual(after.fields, [], `${name}: nach dem Bereinigen bleiben Felder`);
  assert.equal(after.orientation, r.orientation, `${name}: Ausrichtung verloren`);
  assert.ok(!out.includes('Geheim'), `${name}: Name noch in den Bytes`);
  assert.deepEqual(await pixels(out), await pixels(buf), `${name}: Bilddaten veraendert`);
  assert.equal((await sharp(out).metadata()).orientation ?? 1, r.orientation, `${name}: sharp liest andere Ausrichtung`);
  return r;
}

for (const [name, opts] of [['jpeg', {}], ['jpeg', { progressive: true }], ['png', {}], ['webp', {}], ['webp', { lossless: true }]]) {
  for (const orientation of [1, 6]) {
    const buf = await base()[name](opts).withMetadata({ orientation }).withExifMerge(exif).withXmp(XMP).toBuffer();
    const r = await roundtrip(`${name} ${JSON.stringify(opts)} o${orientation}`, buf);
    assert.equal(r.orientation, orientation);
    assert.equal(value(r, 'make'), 'Testcam');
    assert.equal(value(r, 'artist'), 'Geheim Person');
    assert.equal(value(r, 'gps'), '-33.85000, 151.20000');
    assert.equal(value(r, 'xmp:CreatorTool'), 'Lightroom & Co');
    assert.equal(value(r, 'dc:creator'), 'Geheim Person');
  }
}

// AVIF nutzt denselben Container wie HEIC (meta/iinf/iloc)
const avif = await analyze(await base().avif().withExif(exif).withXmp(XMP).toBuffer());
assert.equal(avif.format, 'AVIF');
assert.equal(value(avif, 'gps'), '-33.85000, 151.20000');

// JPEG: IPTC, Kommentar, C2PA, angehaengtes zweites Bild, JFIF-Vorschaubild
const seg = (m, body) => Buffer.concat([Buffer.from([0xff, m, (body.length + 2) >> 8, (body.length + 2) & 255]), body]);
const iptcSet = (n, s) => Buffer.concat([Buffer.from([0x1c, 2, n, 0, Buffer.byteLength(s)]), Buffer.from(s)]);
const iim = Buffer.concat([iptcSet(80, 'Geheim Person'), iptcSet(90, 'Köln')]);
const irb = Buffer.concat([Buffer.from('Photoshop 3.0\0' + '8BIM\x04\x04\0\0', 'latin1'), Buffer.from([0, 0, 0, iim.length]), iim]);
const plain = await base().jpeg().toBuffer();
const jpg = Buffer.concat([
  plain.subarray(0, 2),
  seg(0xed, irb),
  seg(0xfe, Buffer.from('Geheim Kommentar')),
  seg(0xeb, Buffer.from('JP jumb c2pa OpenAI http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia')),
  seg(0xe5, Buffer.from('Geheim')),
  plain.subarray(2),
  await base().jpeg().withExif(exif).toBuffer(),
]);
const j = await roundtrip('jpeg-extras', jpg);
assert.equal(value(j, 'city'), 'Köln');
assert.equal(value(j, 'comment'), 'Geheim Kommentar');
assert.match(value(j, 'c2pa'), /^OpenAI/);
assert.equal(value(j, 'sourceType'), 'trainedAlgorithmicMedia');
assert.ok(value(j, 'trailing'));

// Unlesbarer EXIF-Block: melden statt "keine Metadaten"
const odd = await roundtrip('kaputtes-exif', Buffer.concat([plain.subarray(0, 2), seg(0xe1, Buffer.from('Exif\0\0II*\0\xff\xff\xff\x00Geheim', 'latin1')), plain.subarray(2)]));
assert.match(value(odd, 'appBlock'), /^EXIF/);

// PNG: KI-Prompt, komprimierter Text
const png = await base().png().toBuffer();
const chunk = (type, body) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(body.length);
  return Buffer.concat([len, Buffer.from(type), body, Buffer.alloc(4)]);
};
const p = await roundtrip(
  'png-extras',
  Buffer.concat([
    png.subarray(0, 33),
    chunk('tEXt', Buffer.from('parameters\0Geheim prompt, Steps: 20')),
    chunk('zTXt', Buffer.concat([Buffer.from('Author\0\0'), deflateSync('Geheim Person')])),
    chunk('iTXt', Buffer.concat([Buffer.from('Title\0\0\0de\0Titel\0'), Buffer.from('Geheim Ü')])),
    png.subarray(33),
  ]),
);
assert.equal(value(p, 'parameters'), 'Geheim prompt, Steps: 20');
assert.equal(value(p, 'Author'), 'Geheim Person');
assert.equal(value(p, 'Title'), 'Geheim Ü');

// Beispielfoto der Website
const sample = await roundtrip('beispielfoto', readFileSync('public/beispielfoto.jpg'));
assert.equal(value(sample, 'gps'), '52.51629, 13.37768');
assert.equal(value(sample, 'bodySerial'), 'BEISPIEL-4821');
assert.equal(value(sample, 'exposure'), '1/240 s');

// Fremde und kaputte Dateien: null bzw. Fehler, nie ein falsches "sauber"
assert.equal(await analyze(Buffer.from('%PDF-1.7 ...........')), null);
assert.equal(await analyze(Buffer.alloc(0)), null);
for (let cut = 3; cut < jpg.length; cut += 97) {
  try {
    const r = await analyze(jpg.subarray(0, cut));
    if (r) clean(jpg.subarray(0, cut), r);
  } catch (e) {
    assert.ok(e instanceof Error);
  }
}

console.log('✓ test-metadata: Lesen und Bereinigen von JPEG, PNG, WebP, AVIF ok');
