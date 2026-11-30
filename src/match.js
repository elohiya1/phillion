// Turns free-typed text into one of a prompt's answers.

export function normalize(text, ignore = []) {
  const words = text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’.]/g, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const kept = words.filter((w) => w !== 'the' && !ignore.includes(w));
  // Never strip a guess down to nothing. Spaces are dropped so that
  // "Du Bois" and "Dubois" compare equal.
  return (kept.length ? kept : words).join('');
}

// Edit distance where swapping two neighboring letters counts as one typo.
export function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

function allowedTypos(key) {
  if (key.length >= 9) return 2;
  if (key.length >= 5) return 1;
  return 0;
}

/** Returns the matching answer, or null if nothing (or more than one thing) fits. */
export function findAnswer(prompt, guess) {
  const key = normalize(guess, prompt.ignore);
  if (!key) return null;

  const candidates = prompt.answers.map((answer) => ({
    answer,
    keys: [answer.name, ...answer.aliases].map((s) => normalize(s, prompt.ignore)),
  }));

  const exact = candidates.find((c) => c.keys.includes(key));
  if (exact) return exact.answer;

  let best = [];
  let bestDistance = Infinity;
  for (const { answer, keys } of candidates) {
    const distance = Math.min(
      ...keys.map((k) => {
        const d = editDistance(key, k);
        return d <= allowedTypos(k) ? d : Infinity;
      }),
    );
    if (distance < bestDistance) {
      best = [answer];
      bestDistance = distance;
    } else if (distance === bestDistance) {
      best.push(answer);
    }
  }
  return bestDistance !== Infinity && best.length === 1 ? best[0] : null;
}
