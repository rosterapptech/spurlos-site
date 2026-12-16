import type { Lang } from './ui';

// Lokalisierte Slugs des EXIF-Checkers. Wird wie formatsPath.ts zusaetzlich von
// astro.config.mjs aus der Quelle gelesen: einfache Anfuehrungszeichen, ein
// Eintrag pro Zeile.
export const EXIF_SLUG: Record<Lang, string> = {
  de: 'exif-daten-auslesen',
  en: 'exif-viewer',
};

export function exifPath(lang: Lang): string {
  return lang === 'de' ? `/${EXIF_SLUG.de}/` : `/${lang}/${EXIF_SLUG[lang]}/`;
}
