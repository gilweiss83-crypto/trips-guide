# Kraków trip on GitHub Pages

The public entry point is `krakow/index.html`. All assets use relative URLs. The root of the repository is the separate Israel travel site.

- `itinerary.js` contains the five public itineraries, route geometry and public venue information. Route geometry is stored locally and Maps URLs can recalculate directions.
- `trip.js` contains curated shops and manual recommendations.
- `instagram.json` is the input for the existing Drive-to-GitHub recommendations automation. Update only this file for a routine sync. Copy only reviewed public post links and short summaries, never the source export or private data. Each entry has a title, details and canonical Instagram post/reel URL. Optional place entries support name, query, latitude (`lat`), longitude (`lng`), note, and category (`attraction`, `restaurant`, or `shop`). Merge by canonical URL to retain existing enrichment.
- Preview from the repository root with `python3 -m http.server 3000`, then open `/krakow/`. The maps use OpenStreetMap and the site requires no paid API key.
