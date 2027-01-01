# Signal Encyclopedia

Signal processing in every field that uses it, from tides to gamma rays.

**Site:** https://21zubair.github.io/signalprocessing/

![The start page: a wrist gadget, 49 objects on two rings around it, and the chosen one above the watch](docs/home.jpg)

![One field: the quantum computer in ink lines, with named parts](docs/field.jpg)

![A ball bearing as 3D design, with its edges](docs/design.jpg)

![Ship, sound beam and whale as a wireframe](docs/wireframe.jpg)

![A hand in front of the camera becomes a hologram and points at an electrode](docs/hands.jpg)

![A signal in 3D: time, frequency and strength as mountains](docs/terrain.jpg)

| Part | What is in it | Where |
|---|---|---|
| Fields | 49 fields: heart, brain, speech, whales, machines, power grid, radar, MRI, X-rays, qubits, genes, satellite navigation, noise cancelling, wind turbines, self-driving, language models, protein structure and more. Each has a simulated signal, the calculation of a specialist, the usual mistake and links to real data | `data/fields.json`, `assets/js/signals.js`, `signals2.js` |
| More uses | 156 further uses of signal processing, machine learning and deep learning, each with its signal and the closest field | `data/uses.json` |
| Start page | An original wrist gadget with a dial. All 49 objects stand around it and turn through 360 degrees; the chosen one comes apart, flies over and locks together above the watch. Press the watch to step inside | `holo/watch.js` |
| Missions | 24 levels in six worlds, from the first wave to a neural network. Each has a briefing, a task on a live signal, a job to plan and three questions. Every level is tested: it can be solved, and it is not solved at the start | `assets/js/levels.js`, `assets/js/game.js` |
| Accounts | Optional. One user name per account, each name only once, sign-up with email and password. Rules are kept by the database; the key in the code is a public one | `account/`, `assets/js/api.js`, database migration `signal_encyclopedia_game` |
| Objects | 49 models to turn and take apart, in five views: Manga (ink lines, dot shading, one accent colour), Concept (coloured materials in studio light), 3D design (the same with edges), Wireframe and Hologram. Ink lines are in `holo/manga.js`, colours and materials in `holo/colours.js`. The signal runs through the scene and can be seen as a landscape | `holo/` |
| Look | One look, the game mode of Mission Fault Diagnostics: dark turquoise, cut corners, a torch that follows the pointer | `assets/css/site.css` |
| Sound | A tiny tick for each object and part under the pointer; quiet music on request. All calculated in the browser | `assets/js/sound.js`, `assets/js/music.js` |
| Hands, eyes, voice | Turn, open and change the holograms with hand signs, with your eyes or by voice; record your own signs and words. Camera and microphone open only after a click, and everything is computed on the device | `senses/` |
| Course | 16 chapters from sampling to honest testing, each with a live lab, a worked example, a question and a Python program | `content/`, `data/course.json`, `assets/js/labs.js` |
| Methods | 78 methods: what they do, where they fail, the Python call | `data/methods.json` |
| Features | 29 features with formulas, calculated live | `assets/js/features.js` |
| Your signal | Open a CSV or WAV file, filter it, look at it, export features. The file stays on your computer | `assets/js/app.js` |
| Datasets | 28 public sources | `data/datasets.json` |
| Code | 16 short Python programs with their output | `code/` |

Plain HTML, CSS and JavaScript. Nothing to build, no server, no tracking.

**Made with Claude, an AI by Anthropic, under the direction of Zubair Ahmed, for education.** AI can make mistakes: check facts, formulas and code against the original sources. The signals are simulated and are not measurements.

## Run it on your computer

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Then open http://127.0.0.1:8000.

## Test it

```bash
node --test tests/*.test.js
pip install numpy scipy && python -m unittest discover tests
```

The tests check that each field finds the value that was put in, that filters, spectra and entropies agree with SciPy and NumPy, that simulated hand and eye signs are told apart, and that each Python program prints what the site shows.

## Add a field

1. Describe it in `data/fields.json`. `lo` and `hi` are the band in hertz and decide its place and colour on the map.
2. Add a function with the same id in `assets/js/signals.js`. It returns the signal and an `answer` with the estimated and the true value.
3. Build its hologram in `holo/models.js` from the shapes in `holo/kit.js`: `m.s(name, …)` for the body, `m.p(name, …)` for the parts that sense or carry the signal. Give each part a colour and a material in `holo/colours.js`.
4. Add a case in `tests/signals.test.js` and run the tests.

## Change a chapter

Edit the Markdown file in `content/`. Formulas use `$...$` and `$$...$$`. A line `[lab:alias]` places a lab and `[code:02_sampling]` a program. After changing a program, save its new output in `code/output/`.

## Licence and citation

Code and text: MIT. See [CITATION.cff](CITATION.cff) for how to cite and [THIRD_PARTY.md](THIRD_PARTY.md) for the libraries and fonts. Datasets belong to their owners.
