// The animated pixel-art backdrop: Philadelphia at night. The camera follows the
// pigeon up City Hall. "alt" means art pixels above street level.
import { drawSprite } from './sprites.js';

const TOWER_HEIGHT = 250;

// City Hall, bottom to top: [from alt, to alt, width, window columns]
const TOWER = [
  [0, 40, 62, 8], [40, 130, 24, 3], [130, 134, 32, 0], [134, 166, 24, 0],
  [166, 170, 28, 0], [170, 196, 18, 2], [196, 200, 24, 0], [200, 206, 18, 0],
  [206, 212, 16, 0], [212, 218, 12, 0], [218, 223, 8, 0], [223, 235, 4, 0],
];

// Downtown, repeated across the screen: [x, width, height, roof]
const CITY = [
  [0, 16, 34, 'flat'], [20, 12, 76, 'antenna'], [36, 18, 62, 'crown'],
  [58, 16, 66, 'spire'], [78, 13, 52, 'spire'], [96, 20, 28, 'flat'],
  [120, 15, 58, 'pyramid'], [140, 22, 38, 'flat'], [168, 14, 46, 'flat'],
  [188, 24, 24, 'flat'], [218, 12, 54, 'antenna'], [236, 18, 32, 'flat'],
];
const CITY_SPAN = 262;

const BOATHOUSE_LIGHTS = ['#e8f1ff', '#ffd166', '#ff5d8f', '#4de3ff', '#bfa7ff'];

// Sky color by altitude
const SKY = [
  [0, '#3d1d46'], [14, '#2a1c4a'], [32, '#1b2250'], [60, '#142043'],
  [100, '#101d33'], [150, '#0b1526'], [220, '#081020'], [300, '#050a14'],
];

// Repeatable pseudo-random number in [0, 1) for a pair of integers.
function noise(x, y = 0) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export function createScene(canvas) {
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let target = 0;
  let camera = null;
  let time = 0;

  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  function resize() {
    const scale = innerWidth < 600 ? 3 : 4;
    width = canvas.width = Math.ceil(innerWidth / scale);
    height = canvas.height = Math.ceil(innerHeight / scale);
    canvas.style.width = `${width * scale}px`;
    canvas.style.height = `${height * scale}px`;
    draw();
  }

  function sky(ground) {
    for (let y = 0; y < height; y++) {
      const alt = Math.max(0, ground - y);
      const i = SKY.findLastIndex(([from]) => alt >= from);
      rect(0, y, width, 1, SKY[i][1]);
      // Dither the last rows of each band into the next one.
      const next = SKY[i + 1];
      if (next && next[0] - alt <= 6) {
        for (let x = y % 2; x < width; x += 2) rect(x, y, 1, 1, next[1]);
      }
    }
  }

  function stars() {
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(noise(i, 1) * width);
      const y = (noise(i, 2) * height + camera * 0.2) % height;
      const twinkle = 0.5 + 0.5 * Math.sin(time * 2 + i * 7);
      ctx.globalAlpha = 0.15 + 0.6 * twinkle * Math.min(1, 0.45 + camera / 200);
      rect(x, y, 1, 1, i % 9 === 0 ? '#4de3ff' : '#e8f1ff');
      if (i % 17 === 0) {
        rect(x - 1, y, 3, 1, '#e8f1ff');
        rect(x, y - 1, 1, 3, '#e8f1ff');
      }
    }
    ctx.globalAlpha = 1;
  }

  function moon() {
    const cx = Math.round(width * 0.14);
    const cy = Math.round(height * 0.17 + camera * 0.08);
    const disc = (r, color) => {
      for (let dy = -r; dy <= r; dy++) {
        const half = Math.floor(Math.sqrt(r * r - dy * dy));
        rect(cx - half, cy + dy, half * 2 + 1, 1, color);
      }
    };
    ctx.globalAlpha = 0.08;
    disc(14, '#ffe08a');
    disc(11, '#ffe08a');
    ctx.globalAlpha = 1;
    disc(7, '#ffe8b0');
    rect(cx - 3, cy - 2, 2, 2, '#d8d2bc');
    rect(cx + 1, cy + 2, 3, 2, '#d8d2bc');
  }

  function clouds(ground) {
    ctx.globalAlpha = 0.14;
    [95, 150, 190, 262].forEach((alt, i) => {
      const x = ((noise(i, 5) * width + time * (2 + i)) % (width + 60)) - 40;
      const y = ground - alt;
      rect(x + 8, y - 3, 16, 3, '#bfa7ff');
      rect(x, y, 38, 3, '#bfa7ff');
      rect(x + 6, y + 3, 24, 2, '#bfa7ff');
    });
    ctx.globalAlpha = 1;
  }

  // Skyline layer. Farther layers move less as the camera climbs.
  function skyline(depth, shift, scale, color, glass) {
    const base = Math.round(height * 0.36) + 10 + Math.round(camera * depth);
    for (let left = shift - CITY_SPAN; left < width; left += CITY_SPAN) {
      CITY.forEach(([dx, w, h, roof], i) => {
        const x = Math.round(left + dx);
        const top = base - Math.round(h * scale);
        if (x > width || x + w < 0 || top > height) return;
        const mid = x + Math.floor(w / 2);
        rect(x, top, w, height - top, color);
        if (roof === 'antenna') rect(mid, top - 10, 1, 10, color);
        if (roof === 'crown') rect(x + 2, top - 3, w - 4, 3, '#4de3ff');
        if (roof === 'spire' || roof === 'pyramid') {
          for (let s = 0; s < w / 2; s++) rect(x + s, top - s - 1, w - s * 2, 1, color);
          if (roof === 'spire') rect(mid, top - w / 2 - 9, 1, 9, color);
        }
        for (let wy = top + 3; wy < Math.min(height, base - 3); wy += 4) {
          for (let wx = x + 2; wx < x + w - 2; wx += 3) {
            if (noise(i * 31 + wx - x, wy - top) < 0.22) rect(wx, wy, 1, 2, glass);
          }
        }
      });
    }
  }

  function cityHall(cx, ground, lit) {
    const stone = lit ? '#c99a3b' : '#2b3a63';
    const shade = lit ? '#8a5a2a' : '#1b2a4c';
    const trim = lit ? '#ffe08a' : '#46598a';
    const glass = lit ? '#fff4c9' : '#0b1526';
    const block = (x, from, w, tall, color) => rect(x, ground - from - tall, w, tall, color);

    TOWER.forEach(([from, to, w, columns]) => {
      const x = cx - w / 2;
      block(x, from, w, to - from, stone);
      block(x + w - Math.ceil(w / 4), from, Math.ceil(w / 4), to - from, shade);
      block(x - 1, to - 1, w + 2, 1, trim);
      for (let col = 0; col < columns; col++) {
        const wx = Math.round(x + ((col + 0.5) * w) / columns) - 1;
        for (let alt = from + 6; alt < to - 8; alt += 13) {
          block(wx, alt, 3, 7, glass);
          block(wx + 1, alt + 7, 1, 1, glass);
        }
      }
    });
    // Corner pavilions
    for (const px of [cx - 31, cx + 17]) {
      for (let s = 0; s < 7; s++) block(px + s, 40 + s * 2, 14 - s * 2, 2, shade);
      block(px + 6, 54, 2, 4, trim);
    }
    // Front arch
    block(cx - 5, 0, 10, 15, glass);
    block(cx - 3, 15, 6, 2, glass);
    // Clock face
    for (let dy = -9; dy <= 9; dy++) {
      const half = Math.floor(Math.sqrt(81 - dy * dy));
      rect(cx - half, ground - 150 + dy, half * 2, 1, trim);
      if (Math.abs(dy) < 8) {
        const inner = Math.floor(Math.sqrt(56 - Math.min(56, dy * dy)));
        rect(cx - inner, ground - 150 + dy, inner * 2, 1, lit ? '#fffbe8' : '#7d93b8');
      }
    }
    rect(cx - 1, ground - 155, 1, 6, '#14080f');
    rect(cx - 1, ground - 150, 5, 1, '#14080f');
    drawSprite(ctx, 'billyPenn', cx - 5, ground - TOWER_HEIGHT, lit ? '#ffd166' : '#46598a');
  }

  function riverfront(ground) {
    if (ground > height) return;
    rect(0, ground, width, 3, '#060d1a');
    rect(0, ground + 3, width, 17, '#0b1424');
    const waterline = ground + 20;
    rect(0, waterline, width, Math.max(0, height - waterline), '#0e2536');

    for (let i = 0, x = 2; x < width; i++) {
      const w = 15 + Math.floor(noise(i, 9) * 8);
      const wall = 6 + Math.floor(noise(i, 10) * 3);
      const color = BOATHOUSE_LIGHTS[i % BOATHOUSE_LIGHTS.length];
      const eave = waterline - wall;
      rect(x, eave, w, wall, '#14102c');
      // Roof and walls outlined in a string of chasing lights
      const bulb = (bx, by, n) =>
        rect(bx, by, 1, 1, (n + Math.floor(time * 4)) % 5 === 0 ? '#ffffff' : color);
      for (let s = 0; s <= w / 2; s++) {
        const rise = Math.floor(s * 0.7);
        rect(x + s, eave - rise, 1, rise, '#14102c');
        rect(x + w - 1 - s, eave - rise, 1, rise, '#14102c');
        if (s % 2 === 0) {
          bulb(x + s, eave - rise, s);
          bulb(x + w - 1 - s, eave - rise, s + 2);
        }
      }
      for (let s = 2; s < wall; s += 2) {
        bulb(x, eave + s, s);
        bulb(x + w - 1, eave + s, s);
      }
      rect(x + 4, waterline - 4, 2, 3, color);
      rect(x + w - 6, waterline - 4, 2, 3, color);
      // Rippling reflection
      for (let row = 0; row < 14; row++) {
        const sway = Math.round(Math.sin(time * 2 + row * 1.3 + i) * 2);
        const length = 2 + Math.floor(noise(i, row) * (w - 6));
        ctx.globalAlpha = 0.55 * (1 - row / 14);
        rect(x + (w - length) / 2 + sway, waterline + 1 + row * 2, length, 1, color);
      }
      ctx.globalAlpha = 1;
      x += w + 3;
    }
  }

  function draw() {
    if (!width || camera === null) return;
    const cx = Math.round(width / 2);
    const perch = Math.round(height * 0.36);
    const ground = Math.round(perch + 10 + camera);

    sky(ground);
    stars();
    moon();
    skyline(0.35, 40, 0.75, '#16263f', '#4a5f86');
    skyline(0.7, cx + 24, 1, '#0d1830', '#7d6a3a');
    clouds(ground);

    cityHall(cx, ground, false);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, ground - Math.round(camera), width, height);
    ctx.clip();
    if (camera > 0.5) cityHall(cx, ground, true);
    ctx.restore();

    riverfront(ground);

    // The pigeon, level with how high you've climbed
    const moving = Math.abs(target - camera) > 1;
    const flap = Math.floor(time * (moving ? 12 : 4)) % 2 ? 'pigeonUp' : 'pigeonDown';
    const px = Math.min(width - 28, cx + 24);
    const py = Math.round(perch - 9 + Math.sin(time * 3) * 2);
    for (let x = px + 28; x < width; x += 5) rect(x, perch, 2, 1, '#1b5a70');
    drawSprite(ctx, flap, px, py);
  }

  let previous = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (still.matches || now - previous < 33) return;
    const step = Math.min(0.1, (now - previous) / 1000);
    previous = now;
    time += step;
    camera += (target - camera) * Math.min(1, step * 2.5);
    draw();
  }

  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);

  return {
    /** progress: 0 is street level, 1 is the top of Billy Penn's hat. */
    climbTo(progress) {
      target = progress * TOWER_HEIGHT;
      // Jump straight there on first load, or when motion is turned off.
      if (camera === null || still.matches) camera = target;
      draw();
    },
  };
}
