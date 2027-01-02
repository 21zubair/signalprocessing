# Signal Encyclopedia

Signal processing in every field that uses it, from tides to gamma rays.

**Site:** https://21zubair.github.io/signalprocessing/

![The start page: a wrist gadget, 49 objects on two rings around it, and the chosen one above the watch](docs/home.jpg)

![One field: the quantum computer with named parts](docs/field.jpg)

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
| Objects | 49 models to turn in every direction and take apart, in four views: Concept (coloured materials in studio light), 3D design (the same with edges), Wireframe and Hologram. Brain, heart, arm and body are real anatomy. Colours and materials are in `holo/colours.js` | `holo/` |
| Look | Nine themes, among them Stealth, GitHub bright and GitHub dark, or the setting of your system | `assets/js/theme.js`, `assets/css/site.css` |
| Sound | A tiny tick for each object and part under the pointer; quiet music on request. All calculated in the browser | `assets/js/sound.js`, `assets/js/music.js` |
| Hands, eyes, voice | Turn, open and change the holograms with hand signs, with your eyes or by voice; record your own signs and words. Camera and microphone open only after a click, and everything is computed on the device | `senses/` |
| Topics | A map of 158 topics in 17 areas with three levels, A to Z, learning paths, and ten full articles on one fixed plan: background, idea, mathematics, steps, live tool, Python and MATLAB, example, errors, limits, exercises, research, references | `data/map.json`, `data/articles.json`, `content/articles/`, `code/articles/`, `assets/js/topics.js` |
| Research library | Settled, moving and open questions of each area; 49 works, DOIs compared with Crossref on every push | `data/map.json`, `data/refs.json`, `tools/refs.mjs` |
| Laboratory | 32 live tools | `assets/js/labs.js`, `assets/js/labs2.js` |
| Search | One search over everything, also inside the texts. Press `/` | `assets/js/topics.js` |
| Course | 24 chapters from sampling to honest testing, each with a live lab, a worked example, a Python program and a quiz. A final exam of 40 questions leads to a certificate with a number that anybody can check | `content/`, `data/course.json`, `data/quiz.json`, `assets/js/labs.js`, `assets/js/pages.js` |
| Human body | 11 systems and 34 parts in real anatomy: signals, band, size, sensor, history, newest papers | `data/body.json`, `holo/anatomy.js` |
| 3D atlas | Brain, neuron, synapse, eye, retina, ear, heart and muscle: 162 parts, each with what it is, its work, its signal and what happens when it fails. Brain, heart and outer ear are real anatomy, the others are drawn after measured sizes | `data/atlas.json`, `holo/models4.js`, `tools/anatomy/atlas.py` |
| Signals of the body | 49 signals (ECG, EEG, EMG, fMRI, ERG, OCT, brainstem response, spirometry, glucose and more) in 181 healthy and diseased forms, all calculated live, with sensor, band, processing, artefacts, limits and history | `data/bodysignals.json`, `assets/js/bodysim.js` |
| Schematics | 20 original drawings with 164 steps to press: action potential, synapse, path of sight, basal ganglia, heartbeat, nephron, hormones and more | `assets/js/schemes.js` |
| Body course | 13 lessons for students of medicine and engineers, with drawings, live signals and 54 questions | `content/med/`, `data/med.json`, `assets/js/medical.js` |
| Engineering | 13 branches, 33 categories, 95 subfields: signals, question, parts, where used | `data/engineering.json` |
| Machine learning | 163 methods in 17 groups, from the mathematics to agents, with origin, formula, use and limit | `data/learning.json` |
| Metrics | 60 metrics in 14 groups with their traps, and the usual choice for each field | `data/metrics.json` |
| History and parts | 280 milestones of the 49 fields; 318 parts of the models with their task and other uses | `data/history.json`, `data/parts.json` |
| News | New papers, datasets, programs and competitions every day, bookmarks, followed topics, a bell, RSS feeds | `tools/daily.py`, `.github/workflows/daily.yml`, `data/live/`, `feeds/`, `assets/js/keep.js` |
| Methods | 78 methods: what they do, where they fail, the Python call | `data/methods.json` |
| Features | 29 features with formulas, calculated live | `assets/js/features.js` |
| Your signal | Open a CSV or WAV file, filter it, look at it, export features. The file stays on your computer | `assets/js/app.js` |
| Datasets | 86 public sources, sorted by field of study, and new ones every day | `data/datasets.json` |
| Code | 24 short Python programs with their output | `code/` |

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

## Keep it fresh

The robot runs every day at 22:17 UTC and saves what it finds. To follow another topic, add a line to `data/topics.json`. To run it yourself: `python tools/daily.py`. `python tools/daily.py --only links` looks for dead links in the datasets.

## Add an article

1. Write `content/articles/<id>.md` with the same 13 headings as the others.
2. Add `code/articles/topic_<id>.py` and `.m`. Both must print the same text. Save it as `code/articles/output/topic_<id>.txt`.
3. Add a line to `data/articles.json`, new references to `data/refs.json`, and the address `#topic-<id>` to the topic in `data/map.json`.
4. Run the tests. They check sections, links, formulas, programs and references.

## Add a field

1. Describe it in `data/fields.json`. `lo` and `hi` are the band in hertz and decide its place and colour on the map.
2. Add a function with the same id in `assets/js/signals.js`. It returns the signal and an `answer` with the estimated and the true value.
3. Build its hologram in `holo/models.js` from the shapes in `holo/kit.js`: `m.s(name, …)` for the body, `m.p(name, …)` for the parts that sense or carry the signal. Give each part a colour and a material in `holo/colours.js`.
4. Add a case in `tests/signals.test.js` and run the tests.

## Change a chapter

Edit the Markdown file in `content/`. Formulas use `$...$` and `$$...$$`. A line `[lab:alias]` places a lab and `[code:02_sampling]` a program. After changing a program, save its new output in `code/output/`.

## Licence and citation

Code and text: MIT. See [CITATION.cff](CITATION.cff) for how to cite and [THIRD_PARTY.md](THIRD_PARTY.md) for the libraries and fonts. Datasets belong to their owners.
