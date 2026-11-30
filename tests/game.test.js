import test from 'node:test';
import assert from 'node:assert/strict';
import { PROMPTS } from '../src/data/prompts.js';
import { dailyPrompts, phillyDate, QUESTIONS_PER_DAY } from '../src/daily.js';
import { newGame, startQuestion, submitGuess, expireIfLate, SECONDS_PER_QUESTION } from '../src/game.js';
import { TIERS, SUMMIT_FEET, heightFeet } from '../src/scoring.js';

const date = '2026-11-29';
const today = dailyPrompts(date, PROMPTS);
const limit = SECONDS_PER_QUESTION * 1000;

test('a date always yields the same distinct prompts', () => {
  assert.deepEqual(dailyPrompts(date, PROMPTS), today);
  assert.equal(new Set(today.map((p) => p.id)).size, QUESTIONS_PER_DAY);
});

test('the day rolls over at midnight in Philadelphia', () => {
  assert.equal(phillyDate(new Date('2026-11-30T04:59:00Z')), '2026-11-29');
  assert.equal(phillyDate(new Date('2026-11-30T05:00:00Z')), '2026-11-30');
});

test('a wrong guess allows a retry; a late guess scores nothing', () => {
  const asking = startQuestion(newGame(date, today), 0);
  assert.equal(submitGuess(asking, today[0], 'zzzzzz', 1000), asking);
  const late = submitGuess(asking, today[0], today[0].answers[0].name, limit);
  assert.equal(late.results[0].tier, 'miss');
});

test('a full game ends after the last prompt', () => {
  let state = newGame(date, today);
  for (const prompt of today) {
    state = startQuestion(state, 0);
    state = submitGuess(state, prompt, prompt.answers[0].name, 1);
  }
  assert.equal(state.phase, 'done');
  assert.equal(startQuestion(state, 2), state);
  assert.equal(expireIfLate(state, limit), state);
});

test('every answer uses a known tier, and a perfect game reaches the summit', () => {
  for (const p of PROMPTS) {
    for (const answer of p.answers) assert.ok(TIERS[answer.tier], `${p.id}: ${answer.tier}`);
  }
  assert.equal(heightFeet(QUESTIONS_PER_DAY * 100, QUESTIONS_PER_DAY), SUMMIT_FEET);
});
