/* The missions: a map of 24 levels, and the pages on which they are played. */
import { LEVELS, WORLDS } from './levels.js';
import * as progress from './progress.js';
import * as api from './api.js';
import { el, controls, cv } from './labs.js';
import { plot, heat, image } from './plot.js';
import { rng } from './dsp.js';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.300 6.800.8-5 4.700 1.300 6.800L12 17.700l-6 3.400 1.300-6.800-5-4.700 6.800-.8z"/></svg>';
const stars = n => el('span', { class: 'stars', role: 'img', 'aria-label': `${n} of 3 stars` }, [1, 2, 3].map(k => el('i', { class: k <= n ? 'on' : '', html: STAR })));
const mix = (L, seed) => { const r = rng(seed), a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const preview = () => typeof FILES !== 'undefined';

function pass() {
  const box = el('div', { class: 'pass' }), fill = () => { const n = Object.keys(progress.done()).length, who = progress.player(); box.replaceChildren(el('p', { class: 'tally' }, el('b', {}, String(progress.stars())), ` of ${3 * LEVELS.length} stars, ${n} of ${LEVELS.length} levels`),
    preview() ? el('p', { class: 'm' }, 'User names and accounts work on the GitHub site, not in this preview.') : who ? el('p', {}, 'Playing as ', el('b', {}, who), '. ', el('a', { href: 'account/' }, 'Your account')) : el('p', {}, 'Your stars are kept in this browser only. ', el('a', { href: 'account/' }, api.signed() ? 'Choose your user name' : 'Create a user name or sign in'), ' to keep them everywhere.')); }; fill();
  return { box, fill };
}
export function map({ view, head, F }) {
  const P = pass(), host = el('div'), draw = () => { P.fill(); const d = progress.done(), now = progress.next(); host.replaceChildren(...WORLDS.map(([t, sub], w) => el('section', { class: 'world' }, el('h2', {}, t), el('p', { class: 'm' }, sub), el('ol', { class: 'road' }, [0, 1, 2, 3].map(k => { const n = 4 * w + k + 1, L = LEVELS[n - 1], free = progress.open(n), body = [el('b', { class: 'no' }, String(n)), el('span', { class: 'nm' }, L.title), d[n] ? stars(d[n]) : el('span', { class: 'm' }, free ? 'Open' : `After level ${n - 1}`)]; return el('li', { class: d[n] ? 'done' : n === now ? 'up' : free ? '' : 'shut' }, free ? el('a', { href: '#play-' + n }, body) : el('span', { class: 'x' }, body)); }))))); };
  const n = progress.next(), all = Object.keys(progress.done()).length === LEVELS.length;
  view.append(el('div', { class: 'wrap game' }, head('Missions', 'Learn signal processing by doing it. 24 levels, from your first wave to a neural network. Each level has a live signal to work on, one job to plan and three questions. You can try as often as you like.'), el('div', { class: 'passbar' }, P.box, el('a', { class: 'btn main', href: '#play-' + n }, all ? 'Play the last level again' : n === 1 ? 'Begin level 1' : `Go on with level ${n}`)), host)); draw();
  if (api.signed()) progress.sync().then(me => { if (host.isConnected && me) draw(); }).catch(() => { /* plays on without the server */ });
}

export function level({ view, head, F, n, holo, here, boom, fx, take, C }) {
  const L = LEVELS[n - 1]; if (!L) return false; if (!progress.open(n)) { view.append(el('div', { class: 'wrap' }, head(`Level ${n} is still closed`, `Finish level ${n - 1} first. Every level can be done, and hints are free to use.`), el('p', {}, el('a', { class: 'btn main', href: '#play-' + progress.next() }, `Go to level ${progress.next()}`)))); return true; }
  let miss = 0, hinted = false; const gift = F[L.gives], NAMES = ['Briefing', 'Task', 'Plan', 'Questions', 'Clear'], dots = el('ol', { class: 'steps', 'aria-label': 'Parts of this level' }, NAMES.map(t => el('li', {}, t))), box = el('div', { class: 'play' });
  const at = k => { [...dots.children].forEach((d, i) => { d.className = i < k ? 'done' : ''; i === k ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'); }); }, show = (k, ...kids) => { take(null); at(k); box.replaceChildren(...kids); if (k) { const y = box.getBoundingClientRect().top + scrollY - 150; if (scrollY > y) scrollTo(0, Math.max(0, y)); box.querySelector('[data-focus]')?.focus({ preventScroll: true }); } };
  const object = async (host, open) => { try { const { Stage } = await holo; if (!host.isConnected || here() !== 'play-' + n) return null; const s = new Stage(host, gift.id, gift.name, { top: 70, low: 60, tick: () => fx.tick() }); take(s); if (open) { s.openTo = 0.4; s.zoom = 1.15; } return s; } catch (e) { console.error(e); host.append(el('p', { class: 'm' }, 'This browser cannot draw in 3D. The level works without it.')); return null; } };

  const brief = () => { const st = el('section', { class: 'holo stage small', 'aria-label': gift.name }); show(0, el('div', { class: 'duo' }, el('div', {}, el('p', { class: 'lead' }, L.brief), el('p', {}, 'Do it, and the object ', el('b', {}, gift.name), ' is yours.'), el('p', { class: 'go' }, el('button', { type: 'button', class: 'btn main', onclick: task }, 'To the task'), el('a', { class: 'btn', href: '#course-' + L.ch }, 'Read the chapter: ' + C[L.ch].title))), st)); object(st, true); };

  const task = () => {
    const s = {}, t = L.task, cs = [], plots = el('div', { class: 'plots' }), ims = el('div', { class: 'imgs' }), read = el('p', { class: 'est', 'aria-live': 'polite' }), bar = el('i'), go = el('button', { type: 'button', class: 'btn main', disabled: true, onclick: plan }, 'Go on'), tip = el('p', { class: 'hint', hidden: true }, t.hint), ask = el('button', { type: 'button', class: 'btn', onclick: () => { tip.hidden = false; ask.hidden = true; hinted = true; } }, 'Give me a hint'); let won = false;
    const run = () => {
      const o = t.make(s); o.show.forEach((q, i) => { const c = cs[i] ||= (() => { const k = cv(t.pick || o.show.length < 2 ? 'mid' : 'low'); plots.append(k); return k; })(); if (q._q) { const h = heat(q._q.cols, { x0: q._q.t0, x1: q._q.t1, y1: q._q.fmax, span: 32 }); plot(c, { ...q, heat: h }); } else plot(c, q); });
      if (o.images) ims.replaceChildren(...o.images.map(q => { const k = el('canvas'); image(k, q); return el('figure', {}, k, el('figcaption', {}, q.label)); }));
      const v = o.value; read.replaceChildren(el('span', {}, o.read), el('b', {}, v === undefined || !Number.isFinite(v) ? 'none yet' : v.toLocaleString('en-US', { maximumFractionDigits: Math.abs(v) < 10 ? 2 : 1 }) + (o.unit ? ' ' + o.unit : '')), el('span', { class: o.ok ? 'yes' : '' }, o.ok ? 'Goal reached' : '')); bar.style.width = 100 * o.near + '%'; bar.className = o.ok ? 'ok' : ''; go.disabled = !(won ||= o.ok); if (o.ok && !run.ok) { fx.found(); boom(box, Math.min(box.clientWidth - 130, box.clientWidth * 0.78), 60, 'GOT IT!'); } run.ok = o.ok;
    };
    const ctl = t.params.length ? controls(t.params, s, run) : null;
    show(1, el('h2', { tabindex: -1, 'data-focus': '' }, t.say), ctl, plots, ims, el('div', { class: 'aim', role: 'presentation' }, bar), read, tip, el('p', { class: 'go' }, go, ask)); run();
    if (t.pick) { const c = cs[0], put = x => { s.pick = x; run(); if (!run.ok) { miss++; fx.tick(600); } }; c.classList.add('target'); c.tabIndex = 0; c.addEventListener('click', e => put(c._at(e.offsetX))); c.addEventListener('keydown', e => { const w = c.clientWidth, d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); c._px = Math.min(w, Math.max(0, (c._px ?? w / 2) + d * (e.shiftKey ? 20 : 4))); c._draw(); } else if (e.key === 'Enter' && c._px != null) put(c._at(c._px)); }); }
  };

  const plan = () => {
    const f = F[L.order], S = f.steps, list = el('ol', { class: 'chain' }), say = el('p', { class: 'fb', 'aria-live': 'polite' }), go = el('button', { type: 'button', class: 'btn main', disabled: true, onclick: () => quiz(0) }, 'Go on'); let k = 0;
    const opts = el('div', { class: 'opts' }, mix(S.map((t, i) => [t, i]), 40 + n).map(([t, i]) => el('button', { type: 'button', onclick: e => { const b = e.currentTarget; if (i === k) { k++; list.append(el('li', {}, t)); b.disabled = true; b.classList.add('right'); say.textContent = k === S.length ? 'That is how specialists do it.' : ''; fx.tick(1500 + 200 * k); if (k === S.length) { go.disabled = false; go.focus(); } } else { miss++; b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); say.textContent = k ? `Something else comes after “${S[k - 1]}”.` : 'Something else comes first.'; fx.tick(500); } } }, t)));
    show(2, el('h2', { tabindex: -1, 'data-focus': '' }, `Plan the job: ${f.name}`), el('p', { class: 'text' }, `${f.q} ${f.about}`), el('p', {}, 'Tap the four steps in the right order.'), opts, list, say, el('p', { class: 'go' }, go));
  };

  const quiz = i => {
    const [q, A, why] = L.quiz[i], say = el('p', { class: 'fb', 'aria-live': 'polite' }), go = el('button', { type: 'button', class: 'btn main', disabled: true, onclick: () => i < 2 ? quiz(i + 1) : clear() }, i < 2 ? 'Next question' : 'Finish the level');
    const opts = el('div', { class: 'opts tall' }, mix(A.map((t, j) => [t, j]), 7 * n + i).map(([t, j]) => el('button', { type: 'button', onclick: e => { const b = e.currentTarget; if (!j) { b.classList.add('right'); for (const x of opts.children) x.disabled = true; say.replaceChildren(el('b', {}, 'Right. '), why); fx.found(); go.disabled = false; go.focus(); } else { miss++; b.disabled = true; b.classList.add('wrong'); say.textContent = 'Not this one. Try again.'; fx.tick(500); } } }, t)));
    show(3, el('p', { class: 'm' }, `Question ${i + 1} of 3`), el('h2', { tabindex: -1, 'data-focus': '' }, q), opts, say, el('p', { class: 'go' }, go));
  };

  const clear = () => {
    const got = Math.max(1, 3 - (hinted ? 1 : 0) - (miss > 1 ? 1 : 0)), was = progress.done()[n] || 0, st = el('section', { class: 'holo stage small', 'aria-label': gift.name }), note = el('p', { class: 'm', 'aria-live': 'polite' }), last = n === LEVELS.length;
    progress.save(n, got).then(me => { if (me?.username) note.textContent = `Saved for ${me.username}.`; else if (me) note.replaceChildren('Kept in this browser. ', el('a', { href: 'account/' }, 'Choose your user name'), ' to save it in your account.'); else if (!preview()) note.replaceChildren('Kept in this browser. ', el('a', { href: 'account/' }, 'Create a user name'), ' to keep your stars everywhere.'); }).catch(e => { note.textContent = `Kept in this browser. Saving in your account did not work: ${e.message}`; });
    show(4, el('div', { class: 'duo' }, el('div', {}, el('h2', { tabindex: -1, 'data-focus': '' }, last ? 'You finished every mission' : `Level ${n} is done`), el('p', { class: 'bigstars' }, stars(got)), el('p', {}, got === 3 ? 'No hint and at most one mistake.' : 'Three stars need no hint and at most one mistake.', was > got ? ` Your best result stays ${was} stars.` : ''), el('p', {}, 'You won ', el('a', { href: '#field-' + gift.id }, gift.name), '. Look at it, take it apart, play with its signal.'), note, el('p', { class: 'go' }, last ? el('a', { class: 'btn main', href: '#play' }, 'To the map') : el('a', { class: 'btn main', href: '#play-' + (n + 1) }, `Level ${n + 1}: ${LEVELS[n].title}`), got < 3 ? el('button', { type: 'button', class: 'btn', onclick: () => { miss = 0; hinted = false; brief(); } }, 'Play again for 3 stars') : null, last ? null : el('a', { class: 'btn', href: '#play' }, 'Map'))), st));
    fx.open(); object(st, false).then(s => { if (s) { s.rush = 1.2; boom(st, st.clientWidth / 2, 90, last ? 'MASTER!' : 'CLEAR!', 1.1); } });
  };
  view.append(el('div', { class: 'wrap game' }, el('p', { class: 'crumb' }, el('a', { href: '#play' }, 'Missions'), `, ${WORLDS[Math.floor((n - 1) / 4)][0]}, level ${n} of ${LEVELS.length}`), el('h1', {}, L.title), dots, box)); brief(); return true;
}
