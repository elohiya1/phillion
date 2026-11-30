import test from 'node:test';
import assert from 'node:assert/strict';
import { SPRITES, PALETTE } from '../src/art/sprites.js';
import { TIERS } from '../src/scoring.js';

test('every tier has an icon', () => {
  for (const tier of Object.values(TIERS)) assert.ok(SPRITES[tier.icon], tier.label);
});

test('icons fit in 16x16 and all sprites use palette colors', () => {
  for (const [name, rows] of Object.entries(SPRITES)) {
    const maxWidth = name.startsWith('pigeon') ? 24 : 16;
    assert.ok(rows.length <= 16, name);
    for (const row of rows) {
      assert.ok(row.length <= maxWidth, `${name}: "${row}"`);
      for (const ch of row) assert.ok('.#'.includes(ch) || PALETTE[ch], `${name}: ${ch}`);
    }
  }
});
