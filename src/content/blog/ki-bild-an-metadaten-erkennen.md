---
title: 'KI-Bild erkennen: Was die Metadaten über ChatGPT, Midjourney & Co. verraten'
description: 'Viele KI-Bilder tragen Hinweise auf ihre Herkunft in der Datei: C2PA-Nachweis, Prompt oder Quellenangabe. So liest du sie aus und so weit kannst du ihnen trauen.'
pubDate: '2026-12-16'
lang: 'de'
translationKey: 'ki-bild-metadaten'
tags: ['ki', 'metadaten', 'fotos', 'anleitung']
faq:
  - q: 'Enthalten ChatGPT-Bilder Metadaten?'
    a: 'Ja. OpenAI bettet laut eigener Hilfeseite C2PA-Metadaten in erzeugte Bilder ein und ergänzt sie um das unsichtbare Wasserzeichen SynthID. Die Metadaten können beim Teilen oder Umwandeln verloren gehen, das Wasserzeichen ist auf mehr Haltbarkeit ausgelegt.'
  - q: 'Ist ein Bild ohne KI-Metadaten echt?'
    a: 'Das lässt sich daraus nicht schließen. Ein Screenshot, eine Umwandlung oder das Hochladen in ein soziales Netzwerk reicht oft, damit die Angaben verschwinden.'
  - q: 'Was ist C2PA?'
    a: 'Ein offener Standard für Herkunftsnachweise. Die Datei enthält ein signiertes Protokoll, das festhält, womit sie erstellt und bearbeitet wurde. Auch echte Kameras und Bildbearbeitungen nutzen C2PA, der Nachweis allein bedeutet also nicht „KI“.'
  - q: 'Steht der Prompt im Bild?'
    a: 'Bei manchen Programmen ja. Oberflächen für Stable Diffusion und ComfyUI schreiben Prompt und Einstellungen standardmäßig in die PNG-Datei. Wer so ein Bild im Original weitergibt, gibt beides mit.'
---

Ob ein Bild von einer KI stammt, siehst du ihm oft nicht mehr an. In der Datei steht es manchmal trotzdem. Viele Generatoren hinterlegen dort, womit das Bild entstanden ist, manche sogar den kompletten Prompt.

Zum Nachsehen brauchst du die Originaldatei. Öffne sie im [EXIF-Checker](/exif-daten-auslesen/) und achte auf die Gruppe „KI und Herkunft“. Das Bild wird dabei nicht hochgeladen.

## Diese Hinweise gibt es

**C2PA-Nachweis.** Ein signiertes Protokoll in der Datei, oft unter dem Namen „Content Credentials“. OpenAI, Adobe und andere Anbieter nutzen es. Es kann festhalten, welches Programm das Bild erzeugt oder bearbeitet hat.

**Die angegebene Bildquelle.** Der Standard IPTC kennt ein Feld für die Art der Quelle. Steht dort `trainedAlgorithmicMedia`, hat das Programm das Bild selbst als KI-erzeugt gekennzeichnet.

**Prompt und Einstellungen.** Oberflächen für Stable Diffusion speichern in PNG-Dateien häufig ein Feld `parameters` mit Prompt, Modell und Startwert. ComfyUI legt unter `prompt` und `workflow` den ganzen Ablauf ab.

**Software und Beschreibung.** Manchmal steht der Name des Generators oder ein Teil des Prompts in den gewöhnlichen Feldern für Software, Titel oder Beschreibung.

## So prüfst du ein Bild

1. Besorge dir die Originaldatei. Ein Screenshot oder ein aus dem Chat gespeichertes Bild hat die Angaben meist verloren.
2. Öffne sie im [EXIF-Checker](/exif-daten-auslesen/).
3. Findest du einen C2PA-Nachweis, prüfe ihn mit einem Werkzeug, das auch die Signatur kontrolliert. Für Bilder von OpenAI gibt es openai.com/verify. Dort lädst du das Bild hoch, nimm also nichts Privates.

Der EXIF-Checker zeigt, dass ein Nachweis vorhanden ist und welche bekannten Namen darin stehen. Ob die Signatur gültig ist, prüft er nicht.

## Was ein Fund bedeutet

| Fund | Einordnung |
| --- | --- |
| Prompt oder `parameters` im PNG | Starker Hinweis auf KI. Lässt sich aber nachträglich einfügen. |
| `trainedAlgorithmicMedia` | Das Programm kennzeichnet das Bild als KI-erzeugt. |
| C2PA mit gültiger Signatur | Verlässlichste Angabe zur Herkunft. Kann auch von einer Kamera stammen. |
| Kameramodell, Objektiv, Belichtung | Spricht für ein Foto, ist aber leicht zu fälschen. |
| Nichts gefunden | Keine Aussage möglich. |

Die letzte Zeile ist die wichtigste. Metadaten verschwinden schnell: beim Umwandeln, beim Screenshot und beim Hochladen in viele Netzwerke. Fehlen sie, heißt das weder „echt“ noch „gefälscht“.

## Warum es zusätzlich Wasserzeichen gibt

Weil Metadaten so leicht verloren gehen, setzen Anbieter auch auf Wasserzeichen im Bild selbst. Bei SynthID stecken sie unsichtbar in den Pixeln. Laut OpenAI können sie leichte Bearbeitungen, Zuschnitte und Screenshots überstehen. In den Metadaten siehst du ein solches Wasserzeichen nicht. Es bleibt auch erhalten, wenn du die Metadaten entfernst.

## Wenn du selbst KI-Bilder weitergibst

Ein Prompt kann mehr verraten, als du möchtest: Kundennamen, unveröffentlichte Ideen, den Aufbau deines Workflows. Sieh deshalb vor dem Versand nach. Der EXIF-Checker speichert dir auf Wunsch eine Kopie ohne diese Daten.

Damit verschwindet auch der Herkunftsnachweis. Sag also selbst dazu, dass ein Bild von einer KI stammt, wenn es für andere wichtig ist. An manchen Stellen, etwa in Werbung oder auf Plattformen mit eigenen Regeln, kann eine Kennzeichnung vorgeschrieben sein.

## Kurz zusammengefasst

Metadaten können belegen, dass ein Bild aus einer KI kommt. Das Gegenteil belegen sie nie. Wenn dich interessiert, was sonst noch in Bildern steckt, lies [Was sind Metadaten?](/blog/was-sind-metadaten/). Wo ein echtes Foto entstanden ist, findest du mit [dieser Anleitung](/blog/foto-standort-herausfinden/) heraus.
