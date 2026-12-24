# Dayliya

[Visit Dayliya](https://refat-dev.github.io/Dayliya/)

Follow Ren, an illustrator in the hills, through five moments in one day. Scroll to move between scenes, open the chapter list to jump ahead, or move the pointer across the pond to make ripples. Sound is optional. Personal journal entries are kept in local browser storage.

## Running the site

The root of main is served directly by GitHub Pages. Run `python -m http.server 8000` and open http://localhost:8000/ to preview the checked-in files.

## Development

- `motion.js` controls scroll travel, time of day, the camera pullback and the Canvas fallback.
- `scenes.js` animates the meadow, Ren and Hana, birds, shoreline crab, steam and window reflections. Revisit First light or Dear Hana to replay their entrances.
- `src/pond.js` builds the Three.js leaves, seven fish designs and refraction shader for WebGL 2.
- `src/reader.jsx` contains the React chapter reader and journal.
- `main.js` holds the stories, navigation, audio and basic reader fallback.

After changing sources in src, use `npm install` and `npm run build`. Commit the regenerated assets alongside the source. See NOTICES.txt for third-party licensing.
