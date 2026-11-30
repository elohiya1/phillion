// Rarity tiers, from most obvious to most obscure.
// `clever` is the trap: the "obscure" pick that lots of people think of.
const tier = (label, points, emoji, color, icon) => ({ label, points, emoji, color, icon });

export const TIERS = {
  miss:     tier('Incomplete pass',    0,   '⬛', '#7d93b8', 'football'),
  tourist:  tier('Tourist',            10,  '⬜', '#d7e1f2', 'camera'),
  clever:   tier("Pat's-or-Geno's",    15,  '🟧', '#ff9f43', 'cheesesteak'),
  local:    tier('Local',              30,  '🟦', '#4de3ff', 'pretzel'),
  jawn:     tier('Certified Jawn',     60,  '🟥', '#ff5d8f', 'waterIce'),
  deep:     tier('Locust Walk Legend', 85,  '🟪', '#bfa7ff', 'leaf'),
  phillion: tier('One in a Phillion',  100, '🔔', '#ffd166', 'bell'),
};

// Height of Philadelphia City Hall, to the top of the William Penn statue.
export const SUMMIT_FEET = 548;

export function totalScore(results) {
  return results.reduce((sum, r) => sum + TIERS[r.tier].points, 0);
}

export function heightFeet(score, questionCount) {
  const max = questionCount * TIERS.phillion.points;
  return Math.round((score / max) * SUMMIT_FEET);
}

export function shareText(date, results, questionCount) {
  const score = totalScore(results);
  return [
    `Phillion ${date}`,
    `${heightFeet(score, questionCount)}/${SUMMIT_FEET} ft up City Hall · ${score} pts`,
    results.map((r) => TIERS[r.tier].emoji).join(''),
  ].join('\n');
}
