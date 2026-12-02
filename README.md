# Phillion

doc link: https://docs.google.com/document/d/1wfbiv7sh7MEIE5Ycq432dyrxNBM6B5rruxZUHu1Jdz4/edit?tab=t.0 

A daily Philadelphia + Penn trivia game, inspired by [Krillion](https://krillion.io).
Answer 7 prompts, 25 seconds each. The rarer your correct answer, the higher you
climb up City Hall.

## Run it

```sh
npm start      # serves http://localhost:5173 (uses python3)
npm test       # Node 18+
```

No dependencies and no build step. The VT323 font loads from Google Fonts and
falls back to a system monospace font offline.

## Layout

| File | What it does |
| --- | --- |
| `src/data/prompts.js` | Prompts, accepted answers, and rarity tiers |
| `src/match.js` | Normalizes guesses and forgives typos |
| `src/daily.js` | Picks the day's prompts (Philadelphia time) |
| `src/game.js` | Game rules and timer |
| `src/scoring.js` | Tiers, points, height, share text |
| `src/main.js` | UI |
| `styles.css` | Look and feel |
| `src/art/sprites.js` | Original pixel sprites, written as text |
| `src/art/scene.js` | Animated pixel backdrop and the climb up City Hall |
| `assets/favicon.svg` | Tab icon |

## Add a prompt

Append an object to `PROMPTS` in `src/data/prompts.js`:

```js
{
  id: 'unique-id',
  text: 'Name a ...',
  ignore: ['street'],              // filler words to drop when matching
  answers: [a('Display Name', 'local', 'alias one', 'alias two')],
}
```

Run `npm test` to catch aliases that collide.

## Known limits of this starter

- **Answers ship to the browser**, so players can read them. Move matching to a
  server before adding leaderboards.
- **One attempt per day is only enforced in the browser** (`localStorage`).
- **Only 10 prompts**, so days repeat heavily. A real launch needs a much bigger
  bank, ideally scheduled so prompts don't recur.
- **Rarity tiers are guesses** and answer lists need fact-checking, especially
  ones that change (College Houses, station names).

## Next ideas

- Score rarity from real player answer counts
- Practice mode, archive, and streaks
- Themed packs: Wawa, Quizzo, Spring Fling, the Eagles

Not affiliated with the University of Pennsylvania or Krillion.
