# Ski webcam providers — coverage, publication type, and reuse rules

Research date: 29 November 2026 (Europe/Warsaw).

This file supports the camera list in `cameras.json`. The list is a research subset of 177 cameras at about 70 resorts in Poland, Slovakia and Czechia. WebCamera.pl alone lists about 250 to 300 ski-related cameras on https://www.webcamera.pl/kategoria,stacje-narciarskie. Holidayinfo covers many more Czech resorts. This research gives priority to the largest resorts in the agreed regions.

All text uses ASD-STE100 Simplified Technical English.

## How this research decides reuse

A public HTTP 200 response for an image, and an `Access-Control-Allow-Origin: *` header, do not give a copyright licence. Many snapshot URLs work with a foreign `Referer` header. Technical access is not the same as legal permission.

The project rule is: use only official embed codes and public image links where the terms allow that use. Do not copy or re-stream video onto the project server. Show the source with a link.

## Recommended design for the web page

The terms support this design:

1. Show a grid of tiles. Each tile names the resort, the camera, the country, the region and the source.
2. Do not hotlink third-party snapshot JPEG or PNG files on a public site, unless the owner gives written permission or the owner publishes a clear public licence for that use.
3. Where a provider offers an official embed widget that is clearly for other websites, you may place that official widget in the tile or in a detail view. WebCamera.pl offers a static image widget, but the widget page limits the use to personal fair use. Ask WebCamera Media Sp. z o.o. for written permission before you use that widget on a public project site.
4. A click on a tile must open the official player or the official camera page of the provider or the resort (for example webcamera.pl, pogoda.topr.pl, jasna.sk, holidayinfo.cz, or the resort site).
5. Do not embed the live HLS stream and do not embed `player.webcamera.pl` on the project site, unless the owner gives written permission. Resort sites use that live player because they are the camera customer.
6. If a camera has no approved snapshot and no approved widget, show the resort name and a "live" button that opens the official page.
7. Do not store video or camera images on the project server.

This design matches the grill-me choice (snapshot grid, then a click to the official player) only after the project gets permission for snapshots or official widgets. Until that permission exists, use a link-out grid.

Legal risk if the site hotlinks images or re-streams live video without permission: copyright infringement under Polish, Slovak or Czech law, and a possible request to stop from WebCamera Media, TOPR, Tatry Mountain Resorts or Sitour.

## Provider table

### WebCamera.pl (WebCamera Media Sp. z o.o., Poland)

- Coverage: The main source for Polish ski resorts. The provider states more than 100 ski centres in Poland and Slovakia, and more than 250 cameras. The research found this provider on most large Polish resorts (Białka Tatrzańska, Szczyrk Mountain Resort, Zieleniec, Czarna Góra, Wisła, Krynica, Szklarska Poręba and many others) and on some Slovak resorts (for example Bachledka). Official resort sites often embed the WebCamera live player.
- Publication type: Live HLS stream on the camera page (`https://{slug}.webcamera.pl/`). Official static image widget. Public snapshot JPEG at `https://static.webcamera.pl/camsbig/{slug}.jpg`. Player poster images at `https://imageserver.webcamera.pl/miniaturki/{player_id}.jpg`. A short recent MP4 also exists on some pages (`https://imageserver.webcamera.pl/rec/{slug}/latest.mp4`).
- Official embed: Yes, for a static image. Example page: https://bialkatatrzanska.webcamera.pl/umiesc. The published code is:

  `<iframe src="https://imageserver.webcamera.pl/umiesc/{slug}" width="800" height="450" border="0" frameborder="0" scrolling="no"></iframe>`

  The widget page says the static image refreshes every few minutes.
- Hotlink of the snapshot JPEG: Technically yes. Sample tests on 29 November 2026 returned HTTP 200, `Content-Type: image/jpeg`, and `Access-Control-Allow-Origin: *`, also with `Referer: https://example.com/`. Legal permission is not clear. The B2B footer reserves all fields of exploitation without written consent.
- Live player embed: Official resort sites use `https://player.webcamera.pl/{player_id}`. This is not the public widget. Do not use this live iframe or the HLS URL on a third-party site without written consent.
- Terms:
  - Service rules: https://static.webcamera.pl/webcamera/regulamin_230123.html and https://static.webcamera.pl/webcamera/regulamin_230123.pdf. Section 16 says that copyright in the service and its parts belongs to the provider or to other right holders.
  - Widget page text (example https://bialkatatrzanska.webcamera.pl/umiesc): "Umieszczenie obrazu statycznego jest całkowicie bezpłatne w ramach tzw. dozwolonego użytku osobistego określonego przepisami ustawy o prawie autorskim i prawach pokrewnych." This limits the free static widget to personal fair use under the Polish Copyright Act. A public project website is not personal use.
  - B2B site footer (https://b2b.webcamera.pl/oferta): the owner does not permit any field of exploitation of materials, works, video, streaming or texts on webcamera.pl without written consent, and cites the Polish Copyright Act of 4 February 1994.
- Recommendation: Link to the WebCamera camera page or to the official resort page. Ask WebCamera Media for written permission if the project wants to use the official static widget on a public site. Do not hotlink `static.webcamera.pl` or `imageserver.webcamera.pl` JPEG files. Do not re-stream the live HLS feed.

### kamery TOPR (pogoda.topr.pl)

- Coverage: 12 official still cameras in the Polish Tatras (Morskie Oko, Five Polish Lakes, Hala Gąsienicowa, Kasprowy Wierch, Chochołowska Valley, Kościelisko, and a High Tatras panorama from Czarna Góra). These cameras show mountain conditions for rescue and visitors. They are not only ski-slope cameras, but they include Kasprowy Wierch.
- Publication type: Still JPEG that refreshes, at `https://pogoda.topr.pl/download/current/{code}.jpeg`.
- Official embed: No public embed code was found.
- Hotlink of the snapshot JPEG: Technically yes. Sample tests returned HTTP 200 and `image/jpeg` with a foreign Referer. No CORS `*` header was present. Legal permission is not given.
- Terms: No reuse licence was found on https://pogoda.topr.pl/ or on https://www.topr.pl/. Third-party articles report that TOPR did not permit republication of the images, and that the images carry a TOPR right.
- Recommendation: Link only to https://pogoda.topr.pl/. Do not hotlink the JPEG files without written consent from TOPR.

### Official resort pages (Poland and others)

- Coverage: Many large resorts publish their own camera page and then embed a provider player (often WebCamera.pl) or their own still images.
- Examples:
  - Kotelnica Białczańska: https://bialkatatrzanska.pl/kamery/ — official still images at `https://bialkatatrzanska.pl/static-cameras/...jpg` (curl test: HTTP 200, `image/jpeg`, foreign Referer allowed) plus WebCamera live players.
  - Szczyrk Mountain Resort: https://www.szczyrkowski.pl/resort/kamery — WebCamera live players on each camera page.
  - Zieleniec Sport Arena: https://zieleniec.pl/kamery/ — many WebCamera live players and two YouTube embeds.
  - Czarna Góra Resort: https://czarnagora.pl/kamery — WebCamera live players and thumbnails.
  - Karpacz Ski Arena: https://karpaczskiarena.pl/webcam/ — infoo.net player iframes. No public snapshot URL was found.
  - PKL: https://www.pkl.pl/ (Kasprowy Wierch, Gubałówka, Jaworzyna, Palenica, Mosorny Groń). Some PKL pages failed or were incomplete during this research. WebCamera.pl covers several PKL cameras.
- Official embed: Only when the resort publishes a widget for other sites. The live players on the resort site are for that site.
- Hotlink of official stills (for example Białka `static-cameras`): Technically possible. No public licence was found. Recommendation: link to the official page, or ask the resort for permission.
- Recommendation: Use the official camera page as the click target. Do not copy resort-site player iframes onto the project site without consent.

### infoo.net (Karpacz Ski Arena)

- Coverage: At least six official Karpacz Ski Arena cameras.
- Publication type: iframe player at `https://stream.infoo.net/{uuid}.html`.
- Official embed: The resort site uses the iframe. No public widget page or terms for third-party sites were found.
- Recommendation: Link to https://karpaczskiarena.pl/webcam/.

### YouTube

- Coverage: Some resorts embed YouTube videos or live streams on the official camera page (example: Zieleniec, two embeds found on 29 November 2026). This is not the main source in this region.
- Publication type: YouTube iframe, official embed URL `https://www.youtube.com/embed/{id}`.
- Official embed: Yes, for a public video or a public live stream, under the YouTube Terms of Service: https://www.youtube.com/static?template=terms
- Hotlink of thumbnails: YouTube has its own thumbnail URLs. Follow the YouTube terms. Do not download and store the video.
- Recommendation: You may use the official YouTube embed for a stream that is still public. Show that the source is YouTube. If the video is not a live camera, do not present it as a live view.

### IPCamLive (IPCamLive Kft.)

- Coverage: A general live-camera platform. Older listings mention some Polish resort cameras. The official pages that this research fetched for the largest resorts (Białka, Szczyrk, Zieleniec, Czarna Góra, Jasná, High Tatras) used WebCamera.pl, official stills, TMR images, Holidayinfo or YouTube, not IPCamLive. The platform may still appear at smaller resorts.
- Publication type: Live stream with an official HTML embed. The owner can lock the stream to selected domains.
- Official embed: Yes, for the camera owner. Terms: https://www.ipcamlive.com/terms — a visitor may watch a stream on the IPCamLive site or on another site where the user (the camera owner) embedded the stream.
- Recommendation: Use an IPCamLive embed only when the camera owner offers it and the domain lock allows the project site. If the stream is locked to the resort domain, link to the official page.

### Tatry Mountain Resorts (jasna.sk, vt.sk, tmr.sk)

- Coverage: The main official source for Jasná (about 18 cameras) and the High Tatras resorts Tatranská Lomnica, Starý Smokovec / Hrebienok and Štrbské Pleso / Solisko (about 8 official cameras on the vt.sk page).
- Publication type: Official camera pages with still JPEG snapshots from `meteo.tmr.sk`, `cdn-dwh.tmr.sk` and `tmr-dwh.b-cdn.net`, for example `https://meteo.tmr.sk/api/v2/files/uploads/cams/cam-{id}.jpg` or `cam-{id}-320.jpg`. The official page also offers a live view. Sample tests returned HTTP 200. Some TMR hosts send `Content-Type: application/octet-stream` for JPEG data. Several hosts send `Access-Control-Allow-Origin: *`. A foreign Referer did not block the sample.
- Official embed: No public embed code was found on the official webcams pages.
- Terms: The Jasná site footer states "© 2005 - 2026 Tatry mountain resorts, a.s." No public licence for third-party reuse or hotlink of webcam images was found.
- Recommendation: Link to the official camera page on jasna.sk or vt.sk. Do not hotlink TMR snapshot URLs without written consent.

### webkamery.sk / zivekamery.sk

- Coverage: A large Slovak webcam portal. The home page on 29 November 2026 listed many ski cameras, including Jasná, Štrbské Pleso, Tatranská Lomnica, Donovaly, Kubínska hoľa and Malino Brdo. The portal is a useful second source when an official resort page is hard to fetch (the official Donovaly page returned HTTP 403 from this research host).
- Publication type: Still JPEG snapshots (large images at `https://www.zivekamery.sk/webcams/{CODE}-l.jpg` for some cameras, and thumbnails at `https://www.zivekamery.sk/images/nahlad/{id}.jpg`) plus live camera pages. Sample tests of `VYHL-l.jpg`, `FREECHOP-l.jpg` and two thumbnails returned HTTP 200 and `image/jpeg` with a foreign Referer.
- Official embed: No public embed code or terms page that permits third-party embed was found on the home page.
- Recommendation: Prefer the official TMR or resort page when it exists. Otherwise link to the zivekamery.sk camera page. Do not hotlink the JPEG files without consent.

### Holidayinfo.cz (Sitour CZ)

- Coverage: The main Czech ski webcam network. The map at https://holidayinfo.cz/cs/mapcams lists resorts in Krkonoše, Jeseníky, Beskydy, Králický Sněžník and other Czech mountains. Official resort pages for SkiResort ČERNÁ HORA – PEC (https://www.skiresort.cz/webkamery/), Dolní Morava and Pustevny publish Holidayinfo cameras. This research recorded camera IDs and titles for Pec pod Sněžkou, Černá hora, Černý Důl, Velká Úpa, Harrachov, Medvědín, Ramzová, Bílá, Dolní Morava and Pustevny.
- Publication type: Still JPEG via a partner export (`https://exports.holidayinfo.cz/loc_cams_lastimage.php?dc={download_code}&camid={id}`). Some cameras also offer a short MP4. Official resort pages sometimes publish the partner download code in the HTML. Sample export URLs from official pages returned HTTP 200, `image/jpeg` and CORS `*`. The official camera page is `https://holidayinfo.cz/cs/camera/{alias}/{id}` or `https://www.holidayinfo.cz/cz/camera/{id}`.
- Official embed: Sitour describes a partner `camframe` page for embed, for example `https://www.holidayinfo.cz/cz/camframe/{id}` (HTTP 200 HTML in the sample). Partner documentation: http://exports.holidayinfo.cz/holidayinfo_exports.pdf (this research host received an empty file for the PDF; the same URL is cited in public search results). Access to the export system needs a partner account or a download code. Exports are watermarked with the Holidayinfo logo.
- Terms: Partner exports are for approved partners. The partner must accept the export terms. Official pages (example Pustevny) state "Zdroj dat: www.holidayinfo.cz (c) Sitour CZ" and, for some cameras, a refresh interval of 30 minutes.
- Recommendation: Link to the official resort page or to the Holidayinfo camera page. Do not reuse a partner download code on the project site without a Sitour partner agreement. Do not present the partner export URL as a public snapshot that anyone may hotlink.

### Official Czech resort stills (Dolní Morava, and similar)

- Coverage: Dolní Morava publishes its own JPEG files at `https://kamery.services.dolnimorava.cz/kamery/{name}.jpg` and also uses Holidayinfo for some views. Sample tests of `vez.jpg`, `slamnik.jpg` and `Sjezdb.jpg` returned HTTP 200 and `image/jpeg` with a foreign Referer.
- Official embed: No public embed code for these JPEG files was found.
- Recommendation: Link to https://www.dolnimorava.cz/web-kamery. Do not hotlink the files without consent.

### hvfree.net (Pustevny rozcestí)

- Coverage: One camera at Pustevny, linked from the official resort page.
- Publication type: Still JPEG at `https://streaming.hvfree.net/pustevny.jpg` (curl test: HTTP 200, `image/jpeg`, foreign Referer allowed). The operator also offers a live view on hvfree.net.
- Official embed: No third-party embed terms were collected.
- Recommendation: Link to https://www.hvfree.net/kamery/kamera-pustevny-rozcesti/ or to https://pustevny.cz/webkamery/.

### Špindlerův Mlýn official pages

- Coverage: https://www.spindleruv-mlyn.com/cz/webkamery/ lists many cameras in the town and on the ridges (Medvědín, Svatý Petr, Hromovka, Horní Mísečky and others). Some tiles use Holidayinfo. The ski-area site https://www.skiareal.cz/webcamery also exists.
- Publication type: Mixed still images and Holidayinfo players. This research did not extract every snapshot URL from the list page.
- Recommendation: Use the official list page as the click target until each camera is collected in a later pass.

### Vrátna and Park Snow Donovaly official pages

- Official pages exist: https://vratna.sk/webkamery/ and https://www.parksnow.sk/sk/webkamery/. This research host received HTTP 403 for both official pages on 29 November 2026. Donovaly cameras were instead taken from webkamery.sk. Vrátna cameras were not fully collected.
- Recommendation: Fetch the official pages from a normal browser in a later pass. Until then, link to the official URL.

### Skiresort.info and other aggregators (tatrysuperski.pl, narciarz.com.pl)

- Coverage: These sites list many cameras but usually show or link to the original provider.
- Official embed / hotlink: Do not treat an aggregator as the rights holder. Do not copy their layout or their copies of images.
- Recommendation: Link to the original provider or to the official resort page.

## Snapshot HTTP tests (29 November 2026)

The research used `curl` with and without `Referer: https://example.com/`. Results:

| Source | Sample result | CORS | Foreign Referer |
| --- | --- | --- | --- |
| static.webcamera.pl JPEG | HTTP 200, image/jpeg | `*` | Allowed |
| imageserver.webcamera.pl thumbnails and widget HTML | HTTP 200 | `*` | Allowed |
| player.webcamera.pl | HTTP 200, text/html | `*` | Allowed |
| bialkatatrzanska.pl static-cameras JPEG | HTTP 200, image/jpeg | none | Allowed |
| pogoda.topr.pl JPEG | HTTP 200, image/jpeg | none | Allowed |
| TMR snapshot hosts | HTTP 200 (JPEG or octet-stream) | `*` on the sample | Allowed |
| zivekamery.sk JPEG | HTTP 200, image/jpeg | none | Allowed |
| Holidayinfo partner export JPEG | HTTP 200, image/jpeg | `*` | Allowed |
| kamery.services.dolnimorava.cz JPEG | HTTP 200, image/jpeg | none | Allowed |
| streaming.hvfree.net/pustevny.jpg | HTTP 200, image/jpeg | none | Allowed |
| One Dolní Morava Holidayinfo URL over HTTP, and one humlnet.cz URL | HTTP 500 | — | — |

## What this research did not complete

- A complete record of every WebCamera.pl ski camera (about 250 to 300 exist; the JSON file is a curated subset).
- Full official camera lists for Vrátna and Donovaly (HTTP 403 from this host).
- Every Špindlerův Mlýn snapshot URL.
- A signed partner agreement or written reuse consent from any provider.
- The full Sitour export PDF (empty response from this host).
- A systematic search of every small Slovak and Czech resort in the agreed regions.

## Source links (terms and main lists)

- WebCamera service rules: https://static.webcamera.pl/webcamera/regulamin_230123.html
- WebCamera widget example: https://bialkatatrzanska.webcamera.pl/umiesc
- WebCamera B2B offer and copyright footer: https://b2b.webcamera.pl/oferta
- WebCamera ski list: https://www.webcamera.pl/kategoria,stacje-narciarskie
- TOPR cameras: https://pogoda.topr.pl/
- IPCamLive terms: https://www.ipcamlive.com/terms
- YouTube terms: https://www.youtube.com/static?template=terms
- Holidayinfo map: https://holidayinfo.cz/cs/mapcams
- Holidayinfo partner exports (document URL): http://exports.holidayinfo.cz/holidayinfo_exports.pdf
- TMR Jasná cameras: https://www.jasna.sk/en/resort/resort-info/webcameras
- TMR High Tatras cameras: https://www.vt.sk/en/resort/resort-info/webcameras
- webkamery.sk: https://www.webkamery.sk/
