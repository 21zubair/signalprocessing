# Third-party parts

| Part | Folder | Licence |
|---|---|---|
| KaTeX | `assets/vendor/katex/` | MIT |
| marked | `assets/vendor/marked.esm.js` | MIT |
| three.js | `assets/vendor/three/` | MIT |
| Barlow | `assets/fonts/` | SIL Open Font License 1.1 |
| Bungee (The Bungee Project Authors) | `assets/fonts/` | SIL Open Font License 1.1 |
| Spline Sans Mono | `assets/fonts/` | SIL Open Font License 1.1 |

## Hand, eye and voice recognition

- MediaPipe Hands by Google, Apache License 2.0, `assets/vendor/hands/`
- MediaPipe Face Mesh by Google (npm `@mediapipe/face_mesh` 0.4.1633559619), Apache License 2.0, `assets/vendor/face/`
- PocketSphinx and SphinxBase (Carnegie Mellon University), BSD-type licence, compiled for the browser as pocketsphinx.js by Sylvain Chevalier, MIT License, `assets/vendor/speech/`. Two changes: the small built-in voice model was taken out, and conversions from decimal numbers to integers now saturate instead of stopping the program.
- US English acoustic model by Alpha Cephei Inc., BSD-type licence, text in `assets/vendor/speech/README-model`; words from the CMU Pronouncing Dictionary, BSD-type licence, `assets/vendor/speech/words.dict`

Some words were added to the word list for this site.

## From the sister site

The controls in `senses/`, the 3D kit (`holo/kit.js`), the hologram material (`holo/concept.js`) and the music (`assets/js/music.js`) come from [Mission Fault Diagnostics](https://github.com/21zubair/mission-fault-diagnostics) by the same author, MIT.
