# Dayliya

[Visit Dayliya](https://refat-dev.github.io/Dayliya/)

Follow Ren, an illustrator in the hills, through five moments in one day. Scroll to move between scenes, open the chapter list to jump ahead, or move the pointer across the pond to make ripples. Sound is optional. Personal journal entries are kept in local browser storage.

## Running the site

The root of main is served directly by GitHub Pages. Run `python -m http.server 8000` and open http://localhost:8000/ to preview the checked-in files.

## Development

- `motion.js` controls scroll travel, time of day, the camera pullback and the Canvas fallback. If this module cannot load, the chapters remain readable in a vertical layout.
- `scenes.js` animates the meadow, seated Ren, birds, the shoreline crab, steam and window reflections. Revisit Dear Hana to see the crab again.
- `src/pond.js` builds the Three.js leaves, seven fish designs and refraction shader for WebGL 2.
- `src/reader.jsx` contains the React chapter reader.
- `journal.js` serves both readers. It reads older notes and saves each edited entry separately. If browser storage is unavailable, copy unsaved drafts before leaving the page.
- `main.js` holds the stories, navigation, audio and basic reader fallback.

After changing sources in src, use `npm install` and `npm run build`. Commit the regenerated assets alongside the source. See NOTICES.txt for third-party licensing.
