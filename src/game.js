// Game rules as pure functions: each takes a state and returns a new one.
// Phases: ready -> asking -> reveal -> asking -> ... -> done
import { findAnswer } from './match.js';

export const SECONDS_PER_QUESTION = 25;

export function newGame(date, prompts) {
  return {
    date,
    promptIds: prompts.map((p) => p.id),
    results: [],
    phase: 'ready',
    deadline: null,
  };
}

export function startQuestion(state, now) {
  if (state.phase !== 'ready' && state.phase !== 'reveal') return state;
  return { ...state, phase: 'asking', deadline: now + SECONDS_PER_QUESTION * 1000 };
}

function record(state, result) {
  const results = [...state.results, result];
  const finished = results.length === state.promptIds.length;
  return { ...state, results, phase: finished ? 'done' : 'reveal', deadline: null };
}

export function expireIfLate(state, now) {
  if (state.phase !== 'asking' || now < state.deadline) return state;
  return record(state, { answer: null, tier: 'miss' });
}

/** A wrong guess leaves the state unchanged, so the player can retry until time runs out. */
export function submitGuess(state, prompt, guess, now) {
  if (state.phase !== 'asking') return state;
  if (now >= state.deadline) return expireIfLate(state, now);
  const match = findAnswer(prompt, guess);
  return match ? record(state, { answer: match.name, tier: match.tier }) : state;
}
