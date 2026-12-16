import type { Lang } from '../i18n/ui';
import type { Group } from '../lib/metadata';

/** Texte des Werkzeugs selbst. Wird als JSON an das Skript im Browser gegeben. */
export interface ExifToolCopy {
  drop: string;
  choose: string;
  formats: string;
  sample: string;
  local: string;
  reading: string;
  found: string;
  foundOne: string;
  none: string;
  noneText: string;
  verdictGps: string;
  verdictIdentity: string;
  verdictAi: string;
  verdictOther: string;
  map: string;
  mapNote: string;
  clean: string;
  another: string;
  cleaned: string;
  cleanedText: string;
  failed: string;
  readOnlyTitle: string;
  readOnlyText: string;
  otherTitle: string;
  otherText: string;
  broken: string;
  tooBig: string;
  hintTitle: string;
  hintText: string;
  appButton: string;
  appNote: string;
  filename: string;
  groups: Record<Group, string>;
  labels: Record<string, string>;
}

export const exifToolCopy: Record<Lang, ExifToolCopy> = {
  de: {
    drop: 'Foto hierher ziehen',
    choose: 'Foto auswählen',
    formats: 'JPG, PNG, WebP, HEIC, AVIF oder TIFF',
    sample: 'Kein Foto zur Hand? Beispiel ansehen',
    local: 'Dein Foto wird nicht hochgeladen. Es bleibt in diesem Browser.',
    reading: 'Foto wird gelesen …',
    found: '{n} Funde',
    foundOne: '1 Fund',
    none: 'Keine Metadaten gefunden',
    noneText: 'In diesem Foto stecken weder Standort noch Namen, Gerätedaten oder Zeitstempel.',
    verdictGps: 'Dieses Foto verrät, wo es aufgenommen wurde.',
    verdictIdentity: 'Dieses Foto enthält Angaben, die auf dich oder dein Gerät zurückführen können.',
    verdictAi: 'Dieses Bild enthält Hinweise auf KI oder einen Herkunftsnachweis.',
    verdictOther: 'Kein Standort, aber das Foto erzählt trotzdem etwas.',
    map: 'Auf Karte öffnen',
    mapNote: 'öffnet OpenStreetMap und übergibt nur die Koordinaten',
    clean: 'Bereinigte Kopie speichern',
    another: 'Anderes Foto',
    cleaned: 'Kopie erstellt, 0 Metadaten-Felder gefunden',
    cleanedText: 'Die Kopie wurde zur Kontrolle neu eingelesen. Bilddaten unverändert, dein Original ist unangetastet.',
    failed: 'In der Kopie wurden noch Metadaten gefunden. Wir geben sie deshalb nicht heraus.',
    readOnlyTitle: '{format} kannst du hier nur ansehen.',
    readOnlyText: 'Die Spurlos-App bereinigt Fotos in diesem Format kostenlos, ohne sie umzuwandeln und ohne Qualitätsverlust.',
    otherTitle: 'Das ist kein Foto, das der EXIF-Checker lesen kann.',
    otherText: 'Videos, PDF- und Office-Dateien analysiert die Spurlos-App kostenlos, ebenfalls ohne Upload.',
    broken: 'Diese Datei lässt sich nicht lesen. Möglicherweise ist sie beschädigt oder unvollständig.',
    tooBig: 'Das Foto ist größer als 100 MB. Das ist für den Browser zu viel.',
    hintTitle: 'Beim nächsten Mal direkt aus dem Teilen-Menü.',
    hintText: 'Mit der Spurlos-App prüfst und bereinigst du Fotos auf dem iPhone, bevor du sie verschickst. Kostenlos, ohne Konto.',
    appButton: 'Im App Store laden',
    appNote: 'Spurlos gibt es nur für das iPhone.',
    filename: 'foto-bereinigt',
    groups: {
      location: 'Ort',
      identity: 'Person und Zuordnung',
      ai: 'KI und Herkunft',
      device: 'Gerät',
      time: 'Zeit',
      edit: 'Software und Bearbeitung',
      camera: 'Aufnahme',
      other: 'Weitere Daten',
    },
    labels: {
      gps: 'GPS-Position', altitude: 'Höhe', direction: 'Blickrichtung', city: 'Stadt', sublocation: 'Ortsteil', state: 'Bundesland', country: 'Land',
      artist: 'Urheber', copyright: 'Copyright', owner: 'Besitzer der Kamera', bodySerial: 'Seriennummer Kamera', lensSerial: 'Seriennummer Objektiv', imageId: 'Bild-Kennung',
      title: 'Titel', description: 'Beschreibung', comment: 'Kommentar', keywords: 'Stichwörter', subject: 'Thema', credit: 'Bildnachweis', source: 'Quelle', captionWriter: 'Text von',
      make: 'Hersteller', model: 'Modell', hostComputer: 'Gerät', lens: 'Objektiv', lensMake: 'Objektiv-Hersteller', makerNote: 'Hersteller-Datenblock',
      taken: 'Aufgenommen', digitized: 'Digitalisiert', modified: 'Geändert', timezone: 'Zeitzone', gpsTime: 'GPS-Zeit', iptcDate: 'Datum (IPTC)',
      software: 'Software', photoshop: 'Photoshop-Datenblock',
      exposure: 'Belichtung', aperture: 'Blende', iso: 'ISO', focal: 'Brennweite', focal35: 'Brennweite (Kleinbild)',
      c2pa: 'C2PA-Nachweis (nicht geprüft)', sourceType: 'Angegebene Bildquelle', parameters: 'KI-Parameter', prompt: 'KI-Prompt', workflow: 'KI-Workflow',
      thumbnail: 'Vorschaubild', extendedXmp: 'Erweitertes XMP', trailing: 'Angehängte Daten', appBlock: 'Unbekannter Block',
    },
  },
  en: {
    drop: 'Drop a photo here',
    choose: 'Choose a photo',
    formats: 'JPG, PNG, WebP, HEIC, AVIF or TIFF',
    sample: 'No photo handy? See an example',
    local: 'Your photo is not uploaded. It stays in this browser.',
    reading: 'Reading photo …',
    found: '{n} findings',
    foundOne: '1 finding',
    none: 'No metadata found',
    noneText: 'This photo contains no location, names, device details or timestamps.',
    verdictGps: 'This photo reveals where it was taken.',
    verdictIdentity: 'This photo contains details that can be traced back to you or your device.',
    verdictAi: 'This image contains signs of AI or a provenance record.',
    verdictOther: 'No location, but this photo still tells a story.',
    map: 'Open on map',
    mapNote: 'opens OpenStreetMap and passes on the coordinates only',
    clean: 'Save clean copy',
    another: 'Another photo',
    cleaned: 'Copy created, 0 metadata fields found',
    cleanedText: 'We read the copy again to check. Image data is unchanged and your original is untouched.',
    failed: 'The copy still contained metadata, so we are not handing it out.',
    readOnlyTitle: '{format} files are view-only here.',
    readOnlyText: 'The Spurlos app cleans photos in this format for free, without converting them and without quality loss.',
    otherTitle: 'The EXIF viewer cannot read this file as a photo.',
    otherText: 'The Spurlos app analyses videos, PDFs and Office files for free, also without an upload.',
    broken: 'This file cannot be read. It may be damaged or incomplete.',
    tooBig: 'This photo is larger than 100 MB, which is too much for the browser.',
    hintTitle: 'Next time, straight from the share sheet.',
    hintText: 'The Spurlos app checks and cleans photos on your iPhone before you send them. Free, no account.',
    appButton: 'Download on the App Store',
    appNote: 'Spurlos is available for iPhone only.',
    filename: 'photo-clean',
    groups: {
      location: 'Location',
      identity: 'People and identifiers',
      ai: 'AI and provenance',
      device: 'Device',
      time: 'Time',
      edit: 'Software and editing',
      camera: 'Exposure',
      other: 'Other data',
    },
    labels: {
      gps: 'GPS position', altitude: 'Altitude', direction: 'Viewing direction', city: 'City', sublocation: 'District', state: 'State', country: 'Country',
      artist: 'Author', copyright: 'Copyright', owner: 'Camera owner', bodySerial: 'Camera serial number', lensSerial: 'Lens serial number', imageId: 'Image ID',
      title: 'Title', description: 'Description', comment: 'Comment', keywords: 'Keywords', subject: 'Subject', credit: 'Credit', source: 'Source', captionWriter: 'Caption by',
      make: 'Make', model: 'Model', hostComputer: 'Device', lens: 'Lens', lensMake: 'Lens make', makerNote: 'Maker data block',
      taken: 'Taken', digitized: 'Digitised', modified: 'Modified', timezone: 'Time zone', gpsTime: 'GPS time', iptcDate: 'Date (IPTC)',
      software: 'Software', photoshop: 'Photoshop data block',
      exposure: 'Exposure', aperture: 'Aperture', iso: 'ISO', focal: 'Focal length', focal35: 'Focal length (35 mm)',
      c2pa: 'C2PA record (not verified)', sourceType: 'Declared source type', parameters: 'AI parameters', prompt: 'AI prompt', workflow: 'AI workflow',
      thumbnail: 'Thumbnail', extendedXmp: 'Extended XMP', trailing: 'Appended data', appBlock: 'Unknown block',
    },
  },
};

/** Texte der Seite rund um das Werkzeug. */
interface ExifPageCopy {
  meta: { title: string; description: string };
  h1: string;
  lede: string;
  seesTitle: string;
  sees: { name: string; text: string }[];
  proofTitle: string;
  proofText: string;
  proof: string[];
  compareTitle: string;
  compareHead: [string, string, string];
  compare: [string, string, string][];
  faqTitle: string;
  faq: { q: string; a: string }[];
  relatedTitle: string;
}

export const exifPageCopy: Record<Lang, ExifPageCopy> = {
  de: {
    meta: {
      title: 'EXIF-Daten auslesen und entfernen – ohne Upload | Spurlos',
      description: 'Foto auswählen und sofort sehen, was drinsteckt: GPS-Standort, Kamera, Datum, Seriennummer. Kostenlos entfernen, direkt im Browser, ohne Upload.',
    },
    h1: 'EXIF-Daten auslesen und entfernen',
    lede: 'Wähle ein Foto und sieh sofort, was es über dich verrät. Alles läuft in deinem Browser, das Bild wird nirgendwohin geschickt.',
    seesTitle: 'Was der EXIF-Checker findet',
    sees: [
      { name: 'Aufnahmeort', text: 'GPS-Koordinaten, Höhe und Blickrichtung, dazu Ortsangaben aus Bildarchiven. Die Position öffnest du mit einem Klick auf der Karte.' },
      { name: 'Person und Gerät', text: 'Urheber, Kamerabesitzer, Seriennummern, Modell und Objektiv. Über eine Seriennummer lassen sich mehrere Fotos derselben Kamera zuordnen.' },
      { name: 'KI-Spuren', text: 'Prompts in PNG-Dateien, die angegebene Bildquelle und C2PA-Nachweise, wie sie etwa Bildgeneratoren einbetten.' },
      { name: 'IPTC und XMP', text: 'Viele EXIF-Viewer zeigen nur EXIF. Hier siehst du auch Bildunterschrift, Stichwörter und die Spuren von Lightroom oder Photoshop.' },
    ],
    proofTitle: 'Ohne Upload, und du kannst es nachprüfen',
    proofText: 'Glauben musst du uns das nicht. So testest du es in einer Minute:',
    proof: [
      'Lade diese Seite vollständig.',
      'Schalte WLAN und mobile Daten aus oder aktiviere den Flugmodus.',
      'Wähle ein Foto. Analyse und Bereinigung funktionieren weiter, weil kein Server beteiligt ist.',
    ],
    compareTitle: 'EXIF-Checker oder App?',
    compareHead: ['', 'EXIF-Checker', 'Spurlos-App'],
    compare: [
      ['Fotos ansehen', 'JPG, PNG, WebP, HEIC, AVIF, TIFF', 'zusätzlich GIF und BMP'],
      ['Fotos bereinigen', 'JPG, PNG, WebP', 'auch HEIC, AVIF und TIFF, kostenlos'],
      ['Videos, PDF, Office', 'nein', 'Analyse kostenlos, Bereinigen mit Pro'],
      ['Direkt aus dem Teilen-Menü', 'nein', 'ja'],
      ['Mehrere Dateien auf einmal', 'nein', 'mit Pro'],
      ['Upload oder Konto nötig', 'nein', 'nein'],
    ],
    faqTitle: 'Häufige Fragen',
    faq: [
      { q: 'Wird mein Foto hochgeladen?', a: 'Nein. Dein Browser liest die Datei direkt auf deinem Gerät. Es gibt keinen Server, der Bilder entgegennimmt. Du kannst nach dem Laden der Seite das Internet ausschalten, der EXIF-Checker funktioniert trotzdem.' },
      { q: 'Warum zeigt mein iPhone-Foto keinen Standort?', a: 'Dafür gibt es zwei häufige Gründe: Die Kamera durfte den Standort nicht nutzen, oder iOS hat ihn bei der Auswahl entfernt. Tippe in der Fotoauswahl auf „Optionen“ und prüfe, ob der Ort mitgegeben wird. Das Original in deiner Mediathek kann den Standort also trotzdem enthalten.' },
      { q: 'Verliert das Foto beim Entfernen an Qualität?', a: 'Nein. Das Bild wird nicht neu gespeichert oder komprimiert. Nur die Metadaten-Blöcke fallen weg, die Bilddaten werden unverändert übernommen. Farbprofil und Ausrichtung bleiben erhalten, damit das Foto aussieht wie vorher. Zusatzbilder wie HDR-Daten oder der Videoteil eines Motion Photos werden entfernt.' },
      { q: 'Kann ich HEIC-Fotos vom iPhone bereinigen?', a: 'Ansehen kannst du sie hier. Zum Bereinigen nimmst du die Spurlos-App: Sie entfernt Metadaten aus HEIC-Fotos kostenlos und ohne Umwandlung in JPG.' },
      { q: 'Sieht man am Ergebnis, ob ein Bild von einer KI stammt?', a: 'Manchmal. Findet der EXIF-Checker einen Prompt oder die Angabe „trainedAlgorithmicMedia“, ist das ein starker Hinweis. Fehlen solche Daten, sagt das nichts aus, denn sie gehen beim Teilen oft verloren. Signaturen von C2PA-Nachweisen prüfen wir nicht.' },
      { q: 'Was bedeutet „Hersteller-Datenblock“?', a: 'Kamerahersteller speichern darin eigene, nicht öffentlich dokumentierte Angaben. Wir zeigen nur die Größe an, weil sich der Inhalt nicht zuverlässig deuten lässt. Beim Bereinigen wird der ganze Block entfernt.' },
    ],
    relatedTitle: 'Weiterlesen',
  },
  en: {
    meta: {
      title: 'EXIF Viewer & Remover – free, no upload | Spurlos',
      description: 'Pick a photo and see what it contains: GPS location, camera, date, serial number. Remove it for free, right in your browser, with no upload.',
    },
    h1: 'EXIF viewer and remover',
    lede: 'Pick a photo and see what it reveals about you. Everything runs in your browser and the image is never sent anywhere.',
    seesTitle: 'What the EXIF viewer finds',
    sees: [
      { name: 'Location', text: 'GPS coordinates, altitude and viewing direction, plus place names added by photo archives. Open the position on a map with one click.' },
      { name: 'People and devices', text: 'Author, camera owner, serial numbers, model and lens. A serial number can link several photos to the same camera.' },
      { name: 'AI traces', text: 'Prompts in PNG files, the declared source type and C2PA records of the kind image generators embed.' },
      { name: 'IPTC and XMP', text: 'Many EXIF viewers only show EXIF. Here you also see captions, keywords and the traces Lightroom or Photoshop leave behind.' },
    ],
    proofTitle: 'No upload, and you can check it yourself',
    proofText: 'You do not have to take our word for it. Test it in a minute:',
    proof: [
      'Load this page completely.',
      'Turn off Wi-Fi and mobile data, or switch on airplane mode.',
      'Choose a photo. Viewing and cleaning still work, because no server is involved.',
    ],
    compareTitle: 'EXIF viewer or app?',
    compareHead: ['', 'EXIF viewer', 'Spurlos app'],
    compare: [
      ['View photos', 'JPG, PNG, WebP, HEIC, AVIF, TIFF', 'GIF and BMP as well'],
      ['Clean photos', 'JPG, PNG, WebP', 'HEIC, AVIF and TIFF too, free'],
      ['Videos, PDF, Office', 'no', 'analysis free, cleaning with Pro'],
      ['Straight from the share sheet', 'no', 'yes'],
      ['Several files at once', 'no', 'with Pro'],
      ['Upload or account required', 'no', 'no'],
    ],
    faqTitle: 'Frequently asked questions',
    faq: [
      { q: 'Is my photo uploaded?', a: 'No. Your browser reads the file directly on your device. There is no server that accepts images. Once the page has loaded you can turn off your internet connection and the EXIF viewer still works.' },
      { q: 'Why does my iPhone photo show no location?', a: 'There are two common reasons: the camera was not allowed to use your location, or iOS removed it when you picked the photo. Tap “Options” in the photo picker and check whether location is included. The original in your library may still contain it.' },
      { q: 'Does removing metadata reduce photo quality?', a: 'No. The image is not re-saved or compressed again. Only the metadata blocks are dropped, and the image data is copied unchanged. Colour profile and orientation stay, so the photo looks the same as before. Extra images such as HDR data or the video part of a motion photo are removed.' },
      { q: 'Can I clean HEIC photos from my iPhone?', a: 'You can view them here. To clean them, use the Spurlos app: it removes metadata from HEIC photos for free, without converting them to JPG.' },
      { q: 'Can I tell whether an image was made by AI?', a: 'Sometimes. If the EXIF viewer finds a prompt or the value “trainedAlgorithmicMedia”, that is a strong hint. If there is nothing, that proves nothing, because such data is often lost when images are shared. We do not verify the signatures of C2PA records.' },
      { q: 'What is the “maker data block”?', a: 'Camera makers use it to store their own details, which are not publicly documented. We only show its size because the content cannot be interpreted reliably. Cleaning removes the whole block.' },
    ],
    relatedTitle: 'Read on',
  },
};
