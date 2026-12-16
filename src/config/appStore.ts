// Zentrale Quelle fuer alle App-Store-Links.
//
// Jede Platzierung traegt ein eigenes Kampagnen-Kuerzel (`ct`). Auswertung in
// App Store Connect unter Analytics → Akquisition → Kampagnen – ganz ohne
// Tracking auf der Website.
//
// Bewusst nur ein Kuerzel pro PLATZIERUNG und Sprache, nicht pro Artikel: Apple
// zeigt eine Kampagne erst ab fuenf Erst-Downloads an. Pro Artikel aufgeteilt
// kaeme bei unserem Traffic kaum eine ueber diese Schwelle.
//
//   banner-{lang}   Smart App Banner (nativ, Safari auf iPhone/iPad)
//   bar-{lang}      eigene Leiste unten (iPhone)
//   nav-{lang}      Button im Header
//   home-{lang}     Startseite
//   feat-{lang}     Feature-Seiten
//   blog-{lang}-m   Box in der Artikelmitte
//   blog-{lang}-e   CTA am Artikelende
//   exif-{lang}     App-Box auf der Seite des EXIF-Checkers
//   exif-{lang}-x   Hinweis im EXIF-Checker nach dem Bereinigen
//   exif-{lang}-f   Hinweis im EXIF-Checker bei HEIC, Video, PDF, Office
import type { Lang } from '../i18n/ui';
import { app } from './site';

const APP_ID = app.appStoreUrl.match(/id(\d+)/)![1];
/** Gehoert zum Entwickler-Account, ist also fuer alle Apps gleich. */
const PROVIDER = '129111138';

type Placement = 'nav' | 'bar' | 'home' | 'feat' | 'blog' | 'exif';

export function appStoreUrl(place: Placement, lang: Lang, pos?: string): string {
  const ct = [place, lang, pos].filter(Boolean).join('-');
  return `https://apps.apple.com/app/apple-store/id${APP_ID}?pt=${PROVIDER}&ct=${ct}&mt=8`;
}

/** Inhalt fuer <meta name="apple-itunes-app">. */
export function smartBannerContent(lang: Lang): string {
  return `app-id=${APP_ID}, affiliate-data=pt=${PROVIDER}&ct=banner-${lang}&mt=8`;
}
