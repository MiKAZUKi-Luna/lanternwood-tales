# tools/

Scripts that run the real game in headless Chromium to export every sprite, icon, background, sound and data table into `../assets`, so exported assets can never drift from the game code.

```bash
cd tools
npm install                 # puppeteer-core + @sparticuz/chromium
npm run export              # writes ../assets (needs ffmpeg for OGG/MP3 music)
npm run catalog             # rebuilds ../assets/catalog.html
```

Run the exporter after `bash ../src/build.sh`, because it loads `../game/lanternwood-tales.html`.

`check_connectivity.js` verifies that every ledge of every map can be reached with the jump and rope rules:

```bash
cd src && node ../tools/check_connectivity.js
```

Note: the exporter's Devil character sheets are left out of the committed assets on purpose (file size). Re-running the exporter may regenerate them.
