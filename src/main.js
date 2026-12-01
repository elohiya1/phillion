// UI: renders the current state and forwards input to the rules in game.js.
import { PROMPTS } from './data/prompts.js';
import { phillyDate, dailyPrompts } from './daily.js';
import { newGame, startQuestion, submitGuess, expireIfLate, SECONDS_PER_QUESTION } from './game.js';
import { TIERS, SUMMIT_FEET, totalScore, heightFeet, shareText } from './scoring.js';
import { createScene } from './art/scene.js';
import { spriteCanvas } from './art/sprites.js';

const STORAGE_KEY = 'phillion:game';
const app = document.querySelector('#app');
const altitude = document.querySelector('#altitude');
const scene = createScene(document.querySelector('#scene'));
const byId = new Map(PROMPTS.map((p) => [p.id, p]));

let state;
let ticker = null;

function load(date) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.date === date && saved.promptIds.every((id) => byId.has(id))) return saved;
  } catch {
    // Storage blocked or corrupted: start fresh.
  }
  return newGame(date, dailyPrompts(date, PROMPTS));
}

function update(next) {
  state = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The game still works, it just won't survive a reload.
  }
  render();
}

// Small DOM helper. Strings become text nodes, so player input is never parsed as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

// Sets --tier so CSS can tint an element with its rarity color.
function tinted(node, tier) {
  node.style.setProperty('--tier', tier.color);
  return node;
}

function focused(node) {
  node.setAttribute('data-focus', '');
  return node;
}

const promptAt = (i) => byId.get(state.promptIds[i]);
const feetFor = (results) => heightFeet(totalScore(results), state.promptIds.length);
const next = () => update(startQuestion(state, Date.now()));

function render() {
  clearInterval(ticker);
  const feet = feetFor(state.results);
  altitude.textContent = `▲ ${feet} FT`;
  scene.climbTo(feet / SUMMIT_FEET);
  const views = { ready: readyView, asking: askingView, reveal: revealView, done: doneView };
  app.dataset.phase = state.phase;
  app.replaceChildren(...views[state.phase]());
  app.querySelector('[data-focus]')?.focus();
}

const label = (text) => el('h3', { className: 'label' }, text);

function readyView() {
  const legend = Object.values(TIERS).filter((t) => t.points).map((tier) =>
    tinted(el('li', {}, spriteCanvas(tier.icon),
      el('span', {}, tier.label), el('b', {}, `${tier.points}`)), tier));
  return [
    label(`Daily climb · ${state.date}`),
    el('h2', {}, `${state.promptIds.length} prompts. ${SECONDS_PER_QUESTION} seconds each.`),
    el('p', {}, 'The rarer your correct answer, the higher you fly toward William Penn.'),
    el('ul', { className: 'legend' }, ...legend),
    focused(el('button', { onclick: next }, 'Start climbing')),
  ];
}

function askingView() {
  const index = state.results.length;
  const prompt = promptAt(index);
  const seconds = el('span', { className: 'seconds' });
  const fuse = el('div', { className: 'fuse' }, el('i'));
  const feedback = el('p', { className: 'feedback' });
  const input = focused(el('input', {
    autocomplete: 'off',
    spellcheck: false,
    placeholder: 'type your answer…',
    ariaLabel: 'Your answer',
  }));
  const form = el('form', {}, input, el('button', {}, 'Lock in'));

  form.onsubmit = (event) => {
    event.preventDefault();
    if (!input.value.trim()) return;
    const result = submitGuess(state, prompt, input.value, Date.now());
    if (result !== state) return update(result);
    feedback.textContent = `“${input.value}” isn't on our list. Try again!`;
    form.classList.remove('shake');
    void form.offsetWidth; // restarts the animation
    form.classList.add('shake');
    input.select();
  };

  const showTime = () => {
    const left = Math.max(0, state.deadline - Date.now());
    seconds.textContent = `${Math.ceil(left / 1000)}s`;
    fuse.firstChild.style.transform = `scaleX(${left / (SECONDS_PER_QUESTION * 1000)})`;
    app.classList.toggle('urgent', left < 8000);
  };
  showTime();
  ticker = setInterval(() => {
    const result = expireIfLate(state, Date.now());
    if (result !== state) update(result);
    else showTime();
  }, 100);

  return [
    el('div', { className: 'meta' },
      el('span', {}, `Prompt ${index + 1}/${state.promptIds.length}`), seconds),
    fuse,
    el('h2', {}, prompt.text),
    form,
    feedback,
  ];
}

function revealView() {
  const last = state.results.at(-1);
  const tier = TIERS[last.tier];
  const climbed = feetFor(state.results) - feetFor(state.results.slice(0, -1));
  return [
    tinted(el('div', { className: 'reveal' },
      spriteCanvas(tier.icon),
      el('p', { className: 'answer' }, last.answer ?? "Time's up"),
      el('h2', {}, tier.label),
      el('p', { className: 'points' }, `+${tier.points}`),
      el('p', {}, climbed ? `▲ ${climbed} ft higher` : 'Holding altitude'),
    ), tier),
    focused(el('button', { onclick: next }, 'Next prompt')),
  ];
}

function doneView() {
  const share = shareText(state.date, state.results, state.promptIds.length);
  const copy = el('button', {}, 'Copy results');
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(share);
      copy.textContent = 'Copied!';
    } catch {
      copy.textContent = 'Select the text above to copy';
    }
  };

  const tiles = state.results.map((result) => {
    const tier = TIERS[result.tier];
    return tinted(el('li', { title: tier.label }, spriteCanvas(tier.icon)), tier);
  });

  const rows = state.results.map((result, i) => {
    const prompt = promptAt(i);
    const tier = TIERS[result.tier];
    const rarest = prompt.answers.reduce((x, y) =>
      TIERS[y.tier].points > TIERS[x.tier].points ? y : x);
    return tinted(el('li', {},
      prompt.text,
      el('b', {}, `${result.answer ?? 'No answer'} · ${tier.label} · ${tier.points}`),
      el('small', {}, `A top answer: ${rarest.name}`)), tier);
  });

  return [
    label('Climb complete'),
    el('p', { className: 'points' }, `${totalScore(state.results)}`),
    el('h2', {}, `${feetFor(state.results)} of ${SUMMIT_FEET} ft`),
    el('ul', { className: 'tiles' }, ...tiles),
    el('pre', {}, share),
    copy,
    label('Your answers'),
    el('ol', {}, ...rows),
    el('p', {}, 'New climb at midnight, Philadelphia time.'),
  ];
}

// A question may have run out while the page was closed.
update(expireIfLate(load(phillyDate()), Date.now()));
