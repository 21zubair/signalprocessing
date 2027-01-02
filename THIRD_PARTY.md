# Third-party parts

| Part | Folder | Licence |
|---|---|---|
| KaTeX | `assets/vendor/katex/` | MIT |
| marked | `assets/vendor/marked.esm.js` | MIT |
| three.js | `assets/vendor/three/` | MIT |
| Saira Extra Condensed, Saira Semi Condensed | `assets/fonts/` | SIL Open Font License 1.1 |
| Spline Sans Mono | `assets/fonts/` | SIL Open Font License 1.1 |

## Hand, eye and voice recognition

- MediaPipe Hands by Google, Apache License 2.0, `assets/vendor/hands/`
- MediaPipe Face Mesh by Google (npm `@mediapipe/face_mesh` 0.4.1633559619), Apache License 2.0, `assets/vendor/face/`
- PocketSphinx and SphinxBase (Carnegie Mellon University), BSD-type licence, compiled for the browser as pocketsphinx.js by Sylvain Chevalier, MIT License, `assets/vendor/speech/`. Two changes: the small built-in voice model was taken out, and conversions from decimal numbers to integers now saturate instead of stopping the program.
- US English acoustic model by Alpha Cephei Inc., BSD-type licence, text in `assets/vendor/speech/README-model`; words from the CMU Pronouncing Dictionary, BSD-type licence, `assets/vendor/speech/words.dict`

Some words were added to the word list for this site.

## From the sister site

The controls in `senses/`, the 3D kit (`holo/kit.js`), the hologram material (`holo/concept.js`) and the music (`assets/js/music.js`) come from [Mission Fault Diagnostics](https://github.com/21zubair/mission-fault-diagnostics) by the same author, MIT.

## Anatomy

The shapes in `holo/anatomy/*.bin` are made from BodyParts3D, © The Database Center for Life Science, licensed under [CC Attribution-Share Alike 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en). They were read from the copy at https://github.com/Kevin-Mattheus-Moerman/BodyParts3D. Changes: fewer triangles, parts joined into groups, vessels near the heart cut, packed with `tools/anatomy/pack.py` and `tools/anatomy/atlas.py`. These files are shared under the same licence, not under the licence of the rest of this site. Paper: N. Mitsuhashi et al., BodyParts3D: 3D structure database for anatomical concepts, Nucleic Acids Research 37, 2009.

## Medical drawings and lessons

The schematic drawings, the simulated signals and the body course were written for this site. They copy no drawing, text or video of a textbook or a teaching channel. The course recommends the lectures of [Ninja Nerd](https://www.ninjanerd.org/) with links to a search. This site has no connection with Ninja Nerd.

## News

The lists in `data/live/` hold titles, authors, dates and links, not the works themselves. Sources: arXiv, Crossref, Europe PMC, Zenodo, Hugging Face, GitHub, and the competition list of [ML Contests](https://mlcontests.com/). Works belong to their authors. Thank you to arXiv for use of its open access interoperability.
