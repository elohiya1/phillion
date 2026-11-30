import test from 'node:test';
import assert from 'node:assert/strict';
import { PROMPTS } from '../src/data/prompts.js';
import { findAnswer, normalize } from '../src/match.js';

const prompt = (id) => PROMPTS.find((p) => p.id === id);
const match = (id, guess) => findAnswer(prompt(id), guess)?.name ?? null;

test('ignores case, punctuation, and filler words', () => {
  assert.equal(match('tree-streets', '  WALNUT st. '), 'Walnut');
  assert.equal(match('college-houses', 'dubois college house'), 'Du Bois');
  assert.equal(match('penn-schools', 'the school of nursing'), 'School of Nursing');
});

test('forgives small typos, including swapped letters', () => {
  assert.equal(match('neighborhoods', 'fishtonw'), 'Fishtown');
  assert.equal(match('neighborhoods', 'manyunk'), 'Manayunk');
});

test('short answers must be exact, and wrong answers are rejected', () => {
  assert.equal(match('tree-streets', 'vine'), null);
  assert.equal(match('tree-streets', 'broad'), null);
  assert.equal(match('tree-streets', '!!!'), null);
});

test('every answer and alias resolves to its own entry', () => {
  for (const p of PROMPTS) {
    for (const answer of p.answers) {
      for (const text of [answer.name, ...answer.aliases]) {
        assert.equal(findAnswer(p, text)?.name, answer.name,
          `${p.id}: "${text}" (${normalize(text, p.ignore)})`);
      }
    }
  }
});
