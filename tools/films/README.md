# Drawn films

Each film is a web page drawn in the site's style (`<name>.html`), rendered frame by frame into `media/films/<name>.mp4`.

1. **Words:** `<name>.narration.json` holds one line per scene. A `|` splits a scene into beats, and the cards marked `data-beat` appear on each beat.
2. **Voice:** `PIPER_VOICE=/path/en-us-libritts-high.onnx python3 tools/films/narrate.py <name>`. This speaks each scene with Piper (`pip install piper-tts`), using speaker 599 of the LibriTTS voice (CC BY 4.0, from https://github.com/rhasspy/piper/releases/tag/v0.0.2). It writes `<name>.timing.json` and a temporary `media/films/<name>.voice.wav`.
3. **Film:** `node tools/films/render.js <name>`. Scenes follow the timing, and the voice is mixed over a quiet music bed synthesised by `music.py`, so there are no samples to license. It writes the `.mp4` and a `.jpg` poster.
4. **Captions:** update `media/films/<name>.en.vtt` to the new timings.

Fonts (OFL) are in `fonts/`. The voice track is not kept in the repository; it is rebuilt by step 2.

## Map film: heat across South and Southeast Asia
`heat-asia-map` is a 45-second map explainer in a documentary map style: a tilted relief map, a night view, a drawn faceless figure and a closing card. `node tools/films/heat-asia-map.build.js` writes `heat-asia-map.html` and reads every figure from `data/site/heat-futures.json` (Delhi hot days, Manila hot nights: medians for 2040-2059, intermediate emissions, against the 1995-2014 model reference). It stops if the narration's rounded figures no longer match the data, or if the World Bank night-heat line ("More than 10°C") is no longer shown on /a-livable-future/. The map layers in `map-assets/` come from Natural Earth (public domain) through `map-assets/make.py`; the 3D camera is plain CSS, with no map service or library. Render with `FILM_W=1920 FILM_H=1080 node tools/films/render.js heat-asia-map 0 30 41`. Captions are in the picture, so there is no `.vtt`. The film is not placed on a page yet.
