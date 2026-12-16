---
title: 'Where was this photo taken? How to find the location of a picture'
description: 'Find where a photo was taken on iPhone, Android, Windows and Mac or right in your browser. Plus what you can do when the image contains no GPS data.'
pubDate: '2026-12-16'
lang: 'en'
translationKey: 'foto-standort-herausfinden'
tags: ['gps', 'photos', 'exif', 'how-to']
faq:
  - q: 'Can you find the location of any photo?'
    a: 'No. The exact place is only in the file if the camera was allowed to use your location and the data was not removed afterwards. Screenshots and many images from messengers or social networks do not have it.'
  - q: 'How accurate are the coordinates?'
    a: 'Outdoors they are usually within a few metres of the actual spot. Inside buildings or in narrow streets they can be much further off.'
  - q: 'Can I get the location from a WhatsApp photo?'
    a: 'Usually not. WhatsApp compresses photos when you send them normally, and the location data is lost in the process. If the photo was sent as a document, the original arrives and may still contain the location.'
  - q: 'Can the location in a photo be faked?'
    a: 'Yes. Metadata can be changed with simple tools, so it is not proof on its own.'
---

If a photo contains GPS data, finding where it was taken takes less than a minute. You need the original file and a way to display its metadata. The quickest route is the [EXIF viewer](/en/exif-viewer/): pick the photo, read the coordinates, open the map. The image stays on your device.

## On iPhone

1. Open the picture in the Photos app.
2. Swipe up or tap the info icon.
3. If the photo has a location, a map appears below it.

If there is no map, you will often see “Add a location” instead. That means your library has no place stored for it.

## On Android

In Google Photos, open the picture and swipe up. If it shows a place, look closely: Google Photos can also estimate locations, for example from landmarks. An estimated place is not part of the file and does not travel with it when you share it.

## On Windows and Mac

**Windows:** right-click the file, choose “Properties” and then “Details”. Latitude and longitude appear under “GPS” if they exist.

**Mac:** open the picture in Preview and open the inspector from the “Tools” menu. If there is a “GPS” tab, the coordinates are there.

## Reading coordinates correctly

Photos usually store the position in degrees, minutes and seconds, for example 52° 30′ 58″ N, 13° 22′ 39″ E. Map services also accept the decimal form: 52.5163, 13.3777. Both describe the same point, in this case the Brandenburg Gate in Berlin.

Watch out for two things:

- **The order.** Latitude comes first, then longitude. Swap them and you end up on a different continent.
- **The sign.** South and west are negative in decimal form.

## If the photo has no GPS data

Then all you have is what the picture shows. That often goes further than you would expect:

- **Text and signs.** Street names, shops, area codes and number plates narrow the search down quickly.
- **Buildings and landscape.** Facades, power poles, road markings and plants differ from region to region.
- **Reverse image search.** Google Lens or TinEye can recognise well-known places and earlier copies of the same image. This does mean uploading the photo, so do not use it for private pictures.
- **Other metadata.** Time zone, capture time and place names from photo archives can help even without coordinates.

## What this means for your own photos

If you can find a place this easily, so can everyone else. A photo from your balcony leads to your home, one from the playground to your children's daily route. Send the original by email, AirDrop or cloud link and the coordinates usually go with it. Which messengers remove them is covered in [Do WhatsApp, Signal and Telegram remove metadata?](/en/blog/do-messengers-remove-metadata/).

So it pays to do it the other way round: look first, then share. [Removing GPS location from photos](/en/blog/remove-gps-location-from-photos/) explains how to get the place out of a picture for good. On iPhone, the [Spurlos app](/en/) does it for free, straight from the share sheet.

And if you work out where someone else's photo was taken, keep it to yourself unless they have shared it themselves. They probably do not know it is in the file.
