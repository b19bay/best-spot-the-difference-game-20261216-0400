// Builds one room's prop layout and chooses its differences. Panel space is
// 1000 x 700; every prop knows where it sits so a click can be judged fairly.
import { mulberry32, pick, range, shuffle } from './rng.js';

const SHELF_PROPS = ['book', 'jar', 'bottle', 'box', 'plant', 'candle', 'vase', 'tin', 'scroll', 'mug'];
const PALETTE = ['#c94f4f', '#e08a3c', '#e3c04f', '#6fae5a', '#4f8fc9', '#7a5fc0', '#c95f9e', '#4fb8a8', '#d8d3c3', '#8a5a3c'];
const LETTERS = 'ABCDEFGHKMNPRSTW';

function shelfRow(rng, y, count, room) {
  const props = [];
  const left = 70, right = 930, slot = (right - left) / count;
  for (let i = 0; i < count; i++) {
    const type = pick(rng, SHELF_PROPS);
    props.push({
      type, x: left + slot * (i + 0.5) + range(rng, -8, 8), y,
      s: range(rng, 0.82, 1.12), color: pick(rng, PALETTE),
      color2: pick(rng, PALETTE), seed: Math.floor(rng() * 1e9),
      letter: LETTERS[Math.floor(rng() * LETTERS.length)], motif: room.motif,
    });
  }
  return props;
}

export function buildRoom(room, index) {
  const rng = mulberry32(room.seed * 7919 + index * 104729);
  const props = [];
  // Three stocked shelves, a desk row, wall pieces and floor pieces.
  props.push(...shelfRow(rng, 238, 9, room));
  props.push(...shelfRow(rng, 392, 10, room));
  props.push(...shelfRow(rng, 546, 9, room));
  props.push({ type: 'clock', x: 500, y: 128, s: 1.15, color: '#e8dcc0', color2: room.trim, seed: 7, letter: 'N', motif: room.motif });
  props.push({ type: 'sign', x: 196, y: 122, s: 1.25, color: room.trim, color2: '#2b2118', seed: 11, letter: room.sign, motif: room.motif });
  props.push({ type: 'frame', x: 806, y: 122, s: 1.1, color: pick(rng, PALETTE), color2: pick(rng, PALETTE), seed: 13, letter: 'M', motif: room.motif });
  props.push({ type: 'lamp', x: 120, y: 640, s: 1.2, color: room.glow, color2: '#6b4a26', seed: 17, letter: 'L', motif: room.motif });
  props.push({ type: 'lamp', x: 884, y: 640, s: 1.2, color: room.glow, color2: '#6b4a26', seed: 19, letter: 'L', motif: room.motif });
  props.push({ type: 'plant', x: 250, y: 652, s: 1.35, color: '#4f9e57', color2: '#a05a3c', seed: 23, letter: 'P', motif: room.motif });
  props.push({ type: 'cat', x: 712, y: 656, s: 1.15, color: pick(rng, ['#3a3a44', '#8a6a4a', '#c9c2b4']), color2: '#e8b7c9', seed: 29, letter: 'C', motif: room.motif });
  props.push({ type: 'moth', x: range(rng, 320, 680), y: range(rng, 90, 170), s: 1, color: '#e8d9a8', color2: '#8a6a3c', seed: 31, letter: 'M', motif: room.motif });

  // Choose differences spread across the room, never two on one prop.
  const kinds = ['hue', 'missing', 'swap', 'tilt', 'glow', 'letter', 'grow', 'flip'];
  const order = shuffle(rng, props.map((_, i) => i));
  const diffs = [];
  const usedZones = new Set();
  for (const i of order) {
    if (diffs.length >= room.diffs) break;
    const p = props[i];
    const zone = `${Math.floor(p.x / 250)}:${Math.floor(p.y / 200)}`;
    if (usedZones.has(zone) && diffs.length < room.diffs - 2) continue;
    usedZones.add(zone);
    let kind = kinds[diffs.length % kinds.length];
    if (p.type === 'clock') kind = 'clock';
    if (p.type === 'sign') kind = 'signword';
    if (p.type === 'lamp' || p.type === 'candle') kind = 'glow';
    if (p.type === 'cat' || p.type === 'moth') kind = 'hue';
    diffs.push({ prop: i, kind, x: p.x, y: p.y, r: 58 });
  }
  return { props, diffs };
}

// The right-hand panel's version of a prop, with its difference applied.
export function mutated(prop, kind) {
  const p = { ...prop };
  if (kind === 'missing') return null;
  if (kind === 'hue') { const c = p.color; p.color = p.color2; p.color2 = c; }
  if (kind === 'swap') p.type = prop.type === 'jar' ? 'bottle' : prop.type === 'book' ? 'box' : 'jar';
  if (kind === 'tilt') p.tilt = 0.38;
  if (kind === 'flip') p.flip = true;
  if (kind === 'grow') p.s = prop.s * 1.45;
  if (kind === 'glow') p.unlit = true;
  if (kind === 'letter') p.letter = prop.letter === 'Q' ? 'Z' : 'Q';
  if (kind === 'clock') p.clockShift = 2.4;
  if (kind === 'signword') p.letter = prop.letter.replace(/.$/, (c) => (c === 'S' ? 'Z' : 'S'));
  return p;
}
