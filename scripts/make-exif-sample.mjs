#!/usr/bin/env node
// Erzeugt public/beispielfoto.jpg fuer den EXIF-Checker: eine gezeichnete Szene
// mit erfundenen Metadaten (Position: Brandenburger Tor). Nur bei Bedarf laufen
// lassen, das Ergebnis liegt im Repo.
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900">
  <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b58a"/><stop offset="1" stop-color="#fbe3c4"/></linearGradient></defs>
  <rect width="1200" height="900" fill="url(#s)"/><circle cx="900" cy="250" r="80" fill="#fff3d6"/>
  <path d="M0 560 Q300 440 620 560 T1200 520 V900 H0Z" fill="#4c8a6d"/><path d="M0 680 Q400 590 800 690 T1200 660 V900 H0Z" fill="#2c6450"/>
  <g fill="none" stroke="#13221d" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"><circle cx="430" cy="700" r="105"/><circle cx="780" cy="700" r="105"/><path d="M430 700 L530 520 H710 L600 700 H430 M600 700 L510 480 H470 M780 700 L700 470 H750"/></g></svg>`;

await sharp(Buffer.from(svg))
  .jpeg({ quality: 82 })
  .withExif({
    IFD0: { Make: 'Apple', Model: 'iPhone 15 Pro', Software: '18.5', Artist: 'Alex Beispiel', DateTime: '2026:05:14 18:42:07' },
    IFD2: {
      DateTimeOriginal: '2026:05:14 18:42:07', OffsetTimeOriginal: '+02:00', ExposureTime: '1/240', FNumber: '178/100', PhotographicSensitivity: '64',
      FocalLength: '686/100', LensModel: 'iPhone 15 Pro back camera 6.86mm f/1.78', BodySerialNumber: 'BEISPIEL-4821',
    },
    IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '52/1 30/1 5866/100', GPSLongitudeRef: 'E', GPSLongitude: '13/1 22/1 3966/100', GPSAltitudeRef: '0', GPSAltitude: '35/1' },
  })
  .toFile('public/beispielfoto.jpg');
