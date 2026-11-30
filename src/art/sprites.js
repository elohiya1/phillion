// Original pixel art, written as text: one character per pixel, "." is empty.

export const PALETTE = {
  k: '#14080f', w: '#e8f1ff', s: '#7d93b8', S: '#4a5f86', c: '#4de3ff',
  p: '#ff5d8f', P: '#cf3a6b', y: '#ffd166', Y: '#ffe08a', o: '#ff9f43',
  b: '#b8732c', B: '#7a4318', t: '#e8b06a', m: '#8a4a2f', v: '#bfa7ff',
  V: '#7a5fd6', g: '#c99a3b',
};

export const SPRITES = {
  // The mascot, two flap frames (24x16)
  pigeonUp: [
    '............ss..........',
    '...........ssss.........',
    '...........sssss........',
    '...........sSSsss.......',
    '............sSSsss......',
    '....sss.....ssSSsss.....',
    '...sssss.....ssSSss.....',
    '...sokss......sSSs......',
    'kkksssccsssssssssss.....',
    '...cccccssssssssssssSSS.',
    '....vvvvsssssssssssSSSSS',
    '.....vvwwsssssssss..SSSS',
    '.....wwwwwwwwwwwss......',
    '......wwwwwwwwww........',
    '........p....p..........',
    '.......pp...pp..........',
  ],
  pigeonDown: [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '....sss.................',
    '...sssss................',
    '...sokss................',
    'kkksssccsssssssssss.....',
    '...cccccsSSSSSSSSsssSSS.',
    '....vvvvssSSSSSSSssSSSSS',
    '.....vvwwsSSSSSSSs..SSSS',
    '.....wwwwwwsSSSSss......',
    '......wwwwwwsSSSw.......',
    '............sSSs........',
    '.............ss.........',
  ],

  // Tier icons
  football: [
    '................',
    '..........kkkk..',
    '........kkmmmmk.',
    '......kkmmmmmmk.',
    '.....kmmmmmwmmk.',
    '....kmmmwmwmmmk.',
    '...kmmmmmwmmmmk.',
    '..kmmmmwmwmmmk..',
    '..kmmmmmwmmmmk..',
    '.kmmmmmmmmmmk...',
    '.kmmmmmmmmkk....',
    '.kmmmmmmkk......',
    '.kmmmmkk........',
    '..kkkk..........',
  ],
  camera: [
    '................',
    '................',
    '.....kkkkk......',
    '....kssssSk.....',
    '.kkkkkkkkkkkkkk.',
    '.kwwwwwwwwwwyyk.',
    '.kssskkkkksssssk',
    '.ksskwwwwwkssssk',
    '.kskwcccccwkSSsk',
    '.kskwcwcccwksssk',
    '.kskwcccccwksssk',
    '.ksskwwwwwkssssk',
    '.kSSSkkkkkSSSSSk',
    '.kkkkkkkkkkkkkkk',
  ],
  cheesesteak: [
    '................',
    '................',
    '................',
    '....mm....mm....',
    '..mmmmm.mmmmmm..',
    '.tmmyymmmmyymmt.',
    'ttyyyymyyyyyymtt',
    'tbtyyttyytttyybt',
    'tbbttbbttbbbttbt',
    'tbbbbbbbbbbbbbbt',
    '.tbbbbbbbbbbbbt.',
    '..ttbbbbbbbbtt..',
    '....tttttttt....',
  ],
  pretzel: [
    '................',
    '...BBB....BBB...',
    '..BbbbB..BbbbB..',
    '.BbwBbbBBbbBwbB.',
    '.BbB..BbbB..BbB.',
    '.BbB..BbbB..BbB.',
    '.BbbBBbwbbBBbbB.',
    '..BbbbbBBbbbbB..',
    '...BbbB..BbbB...',
    '..BbwB....BbwB..',
    '...BbbBBBBbbB...',
    '....BbbbbbbB....',
    '.....BBBBBB.....',
  ],
  waterIce: [
    '......pppp......',
    '....ppwwpppp....',
    '...pwwpppppPp...',
    '..ppwpppppppPp..',
    '..pppppppppPPp..',
    '.ppppppppppPPPp.',
    '.wwwwwwwwwwwwww.',
    '..wccwwccwwccw..',
    '..wccwwccwwccw..',
    '...cwwccwwccw...',
    '...cwwccwwccw...',
    '...wwwccwwcww...',
    '....wwwwwwww....',
  ],
  leaf: [
    '...........vvvv.',
    '........vvvvvVv.',
    '......vvvvvvVvv.',
    '....vvvvvvvVvvv.',
    '...vvVvvvvVvvvv.',
    '..vvvvVvvVvvvVv.',
    '..vvvvvVVvvvVv..',
    '.vvvvvvVvvvVvv..',
    '.vvvVvVvvVVvvv..',
    '.vvvvVvVVvvvv...',
    '..vvVVvvvvvv....',
    '..vVvvvvvv......',
    '..V.............',
    '.V..............',
    'V...............',
  ],
  bell: [
    '..BBBBBBBBBBBB..',
    '..BbbbbbbbbbbB..',
    '......gggg......',
    '.....yYyyyg.....',
    '....yYyyykyg....',
    '....yYyykyyg....',
    '....yYyyykyg....',
    '...yYyyyykyyg...',
    '...gggggkggggg..',
    '..yYyyyykyyyyg..',
    '.yYyyyyyykyyyyg.',
    'yyyyyyyykyyyyyyg',
    'gggggggggggggggg',
    '......gggg......',
    '.......gg.......',
  ],

  // William Penn, one color ("#" takes whatever color the caller passes)
  billyPenn: [
    '....##.....',
    '...####....',
    '.########..',
    '....##.....',
    '...####....',
    '..#####....',
    '..#######..',
    '..#####.###',
    '..#####....',
    '.######....',
    '.######....',
    '.#######...',
    '...#.#.....',
    '...#.#.....',
    '..##.##....',
  ],
};

export function drawSprite(ctx, name, x, y, color) {
  SPRITES[name].forEach((row, dy) => {
    [...row].forEach((ch, dx) => {
      if (ch === '.') return;
      ctx.fillStyle = ch === '#' ? color : PALETTE[ch];
      ctx.fillRect(x + dx, y + dy, 1, 1);
    });
  });
}

/** A standalone canvas for one sprite, scaled up by CSS. */
export function spriteCanvas(name) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 16;
  const rows = SPRITES[name];
  const width = Math.max(...rows.map((r) => r.length));
  drawSprite(canvas.getContext('2d'), name,
    Math.floor((16 - width) / 2), Math.floor((16 - rows.length) / 2));
  canvas.className = 'sprite';
  canvas.setAttribute('aria-hidden', 'true');
  return canvas;
}
