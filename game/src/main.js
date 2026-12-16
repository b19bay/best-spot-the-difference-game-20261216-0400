// Moth & Moonlight: clear twelve night-post rooms before the dawn train.
// Click either panel where the pictures differ; every found slip is ringed
// on both panels and the counter of slips still hiding ticks down.
import { ROOMS, TOTAL_DIFFS } from './rooms.js';
import { buildRoom } from './layout.js';
import { paintRoom } from './art.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const panels = [$('panelA'), $('panelB')];
const params = new URLSearchParams(location.search);

const state = {
  room: 0, layout: null, found: new Set(), hints: 3, hintAt: -1, hintUntil: 0,
  misses: 0, streak: 0, score: 0, startedAt: performance.now(), elapsed: 0,
  cleared: new Set(), marks: [], lens: { x: 500, y: 350, on: false }, over: false,
  frozen: params.has('shot'),
};

function fmt(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
function toast(text, ms = 1900) {
  const el = $('toast');
  el.textContent = text; el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.hidden = true; }, ms);
}

function loadRoom(index, keepScore = true) {
  state.room = index;
  state.layout = buildRoom(ROOMS[index], index);
  state.found = new Set();
  state.hints = 3; state.hintAt = -1;
  state.misses = 0; state.streak = 0; state.over = false;
  state.startedAt = performance.now(); state.elapsed = 0;
  state.marks = [];
  if (!keepScore) state.score = 0;
  $('overlay').hidden = true;
  syncHud();
}

function syncHud() {
  const room = ROOMS[state.room];
  const left = room.diffs - state.found.size;
  $('roomName').textContent = `Room ${state.room + 1} of 12 · ${room.name}`;
  $('counter').textContent = left;
  $('counterLabel').textContent = left === 1 ? 'slip still hiding' : 'slips still hiding';
  $('score').textContent = state.score;
  $('streak').textContent = `×${state.streak}`;
  $('misses').textContent = state.misses;
  $('hintsLeft').textContent = state.hints;
  $('hintBtn').disabled = state.hints <= 0 || state.over;
  $('roomDots').innerHTML = ROOMS.map((_, i) =>
    `<i class="${state.cleared.has(i) ? 'done' : i === state.room ? 'now' : ''}"></i>`).join('');
  const done = [...state.cleared].reduce((n, i) => n + ROOMS[i].diffs, 0)
    + (state.cleared.has(state.room) ? 0 : state.found.size);
  $('totalProgress').textContent = `${done} of ${TOTAL_DIFFS} slips caught · 12 rooms`;
}

function drawMarkers(ctx, t) {
  for (const i of state.found) {
    const d = state.layout.diffs[i];
    const pulse = 1 + 0.05 * Math.sin(t / 260 + i);
    ctx.save();
    ctx.strokeStyle = '#ffdf6b'; ctx.lineWidth = 7;
    ctx.shadowColor = 'rgba(255,190,60,0.9)'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(d.x, d.y - 34, 52 * pulse, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#fff6d8'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(d.x, d.y - 34, 52 * pulse, 0, 7); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath(); ctx.arc(d.x + 38, d.y - 72, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#5c3a10'; ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('✓', d.x + 38, d.y - 65);
    ctx.restore();
  }
  if (state.hintAt >= 0 && (state.frozen || t < state.hintUntil)) {
    const d = state.layout.diffs[state.hintAt];
    const r = 78 + 16 * Math.sin(t / 150);
    ctx.save();
    ctx.strokeStyle = '#7ee8fa'; ctx.lineWidth = 6; ctx.setLineDash([16, 12]);
    ctx.shadowColor = 'rgba(110,220,255,0.95)'; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(d.x, d.y - 34, r, 0, 7); ctx.stroke();
    ctx.restore();
  }
  for (const mark of state.marks) {
    const age = state.frozen ? 200 : t - mark.at;
    if (age > 650) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 650;
    if (mark.good) {
      ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 5;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + age / 300;
        const r1 = 30 + age / 7, r2 = r1 + 20;
        ctx.beginPath();
        ctx.moveTo(mark.x + Math.cos(a) * r1, mark.y + Math.sin(a) * r1);
        ctx.lineTo(mark.x + Math.cos(a) * r2, mark.y + Math.sin(a) * r2);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      const r = 24;
      ctx.beginPath();
      ctx.moveTo(mark.x - r, mark.y - r); ctx.lineTo(mark.x + r, mark.y + r);
      ctx.moveTo(mark.x + r, mark.y - r); ctx.lineTo(mark.x - r, mark.y + r);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (state.lens.on) {
    ctx.save();
    ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(state.lens.x, state.lens.y, 44, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(state.lens.x - 58, state.lens.y); ctx.lineTo(state.lens.x - 30, state.lens.y);
    ctx.moveTo(state.lens.x + 30, state.lens.y); ctx.lineTo(state.lens.x + 58, state.lens.y);
    ctx.moveTo(state.lens.x, state.lens.y - 58); ctx.lineTo(state.lens.x, state.lens.y - 30);
    ctx.moveTo(state.lens.x, state.lens.y + 30); ctx.lineTo(state.lens.x, state.lens.y + 58);
    ctx.stroke();
    ctx.restore();
  }
}

function frame(t) {
  const room = ROOMS[state.room];
  panels.forEach((canvas, side) => {
    const ctx = canvas.getContext('2d');
    paintRoom(ctx, room, state.layout, side, state.frozen ? 4200 : t);
    drawMarkers(ctx, state.frozen ? 4200 : t);
  });
  if (!state.frozen && !state.over) {
    state.elapsed = performance.now() - state.startedAt;
    $('timer').textContent = fmt(state.elapsed);
  }
  requestAnimationFrame(frame);
}

function guess(x, y) {
  if (state.over) return;
  const hit = state.layout.diffs.findIndex((d, i) =>
    !state.found.has(i) && Math.hypot(d.x - x, d.y - 34 - y) < d.r + 14);
  if (hit >= 0) {
    state.found.add(hit);
    state.streak += 1;
    const gained = 100 + state.streak * 25;
    state.score += gained;
    if (state.hintAt === hit) state.hintAt = -1;
    state.marks.push({ x, y, at: performance.now(), good: true });
    sfx.found(state.streak);
    const left = ROOMS[state.room].diffs - state.found.size;
    toast(left ? `Slip caught! +${gained} · ${left} still hiding` : 'Last slip caught!');
    syncHud();
    if (left === 0) roomCleared();
  } else {
    state.misses += 1; state.streak = 0;
    state.score = Math.max(0, state.score - 40);
    state.marks.push({ x, y, at: performance.now(), good: false });
    sfx.miss();
    toast('No slip there — the moth giggles. −40', 1300);
    syncHud();
  }
}

function roomCleared() {
  state.over = true;
  state.cleared.add(state.room);
  const seconds = Math.floor(state.elapsed / 1000);
  const par = ROOMS[state.room].diffs * 22;
  const stars = state.misses === 0 && seconds < par ? 3 : state.misses <= 3 ? 2 : 1;
  const bonus = Math.max(0, (par - seconds) * 5) + stars * 150;
  state.score += bonus;
  sfx.clear();
  syncHud();
  const last = state.room === ROOMS.length - 1;
  showOverlay(
    last ? 'The dawn train is loaded!' : `${ROOMS[state.room].name} cleared!`,
    last
      ? `All 12 rooms sorted, ${TOTAL_DIFFS} slips caught.\nFinal score ${state.score} · room time ${fmt(state.elapsed)} · ${state.misses} misclicks.`
      : `${ROOMS[state.room].diffs} slips caught in ${fmt(state.elapsed)} with ${state.misses} misclicks.\nTime bonus +${bonus}. Next: ${ROOMS[state.room + 1].name}, ${ROOMS[state.room + 1].diffs} slips.`,
    '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars),
    last
      ? [{ label: 'Play again from Room 1', fn: () => { state.cleared.clear(); loadRoom(0, false); } }]
      : [{ label: `Next room: ${ROOMS[state.room + 1].name} →`, fn: () => loadRoom(state.room + 1) },
         { label: 'Replay this room', fn: () => loadRoom(state.room) }],
  );
}

function showOverlay(title, text, stars, buttons) {
  $('overlayTitle').textContent = title;
  $('overlayText').textContent = text;
  $('overlayStars').textContent = stars;
  const box = $('overlayButtons');
  box.innerHTML = '';
  for (const b of buttons) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.textContent = b.label;
    btn.addEventListener('click', b.fn);
    box.appendChild(btn);
  }
  $('overlay').hidden = false;
}

function showRooms() {
  showOverlay('The twelve rooms',
    ROOMS.map((r, i) => `${state.cleared.has(i) ? '✓' : '·'} ${i + 1}. ${r.name} — ${r.diffs} slips`).join('\n'),
    '',
    ROOMS.map((r, i) => ({ label: `${i + 1}`, fn: () => loadRoom(i) }))
      .concat([{ label: 'Back', fn: () => { $('overlay').hidden = true; } }]));
}

function useHint() {
  if (state.hints <= 0 || state.over) return;
  const open = state.layout.diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 60);
  state.hintAt = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = performance.now() + 2600;
  sfx.hint();
  toast('The moth circles one hiding place… −60', 1600);
  syncHud();
}

panels.forEach((canvas) => {
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1000;
    const y = ((event.clientY - rect.top) / rect.height) * 700;
    state.lens = { x, y, on: false };
    guess(x, y);
  });
});
$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => loadRoom(state.room));
$('roomsBtn').addEventListener('click', showRooms);

const ROOM_KEYS = '1234567890-=';
window.addEventListener('keydown', (event) => {
  const step = event.shiftKey ? 46 : 22;
  if (event.key.startsWith('Arrow')) {
    state.lens.on = true;
    if (event.key === 'ArrowLeft') state.lens.x = Math.max(30, state.lens.x - step);
    if (event.key === 'ArrowRight') state.lens.x = Math.min(970, state.lens.x + step);
    if (event.key === 'ArrowUp') state.lens.y = Math.max(30, state.lens.y - step);
    if (event.key === 'ArrowDown') state.lens.y = Math.min(670, state.lens.y + step);
    event.preventDefault();
  } else if (event.key === 'Enter' && state.lens.on) guess(state.lens.x, state.lens.y);
  else if (event.key === 'h' || event.key === 'H') useHint();
  else if (event.key === 'r' || event.key === 'R') loadRoom(state.room);
  else if (ROOM_KEYS.includes(event.key)) loadRoom(ROOM_KEYS.indexOf(event.key));
});

// Screenshot staging: ?shot=1&room=6&found=4&hint=1 freezes a real mid-game
// state of this same code so the cover shows markers, counter and unfound.
function stageShot() {
  const room = Math.min(11, Math.max(0, Number(params.get('room') || 0)));
  loadRoom(room, false);
  const found = Math.min(ROOMS[room].diffs, Number(params.get('found') || 0));
  for (let i = 0; i < found; i++) state.found.add(i);
  state.score = Number(params.get('score') || found * 175);
  state.streak = Number(params.get('streak') || found);
  state.misses = Number(params.get('misses') || 1);
  state.hints = Number(params.get('hints') || 2);
  for (let i = 0; i < room; i++) state.cleared.add(i);
  $('timer').textContent = params.get('time') || '1:47';
  if (params.get('hint')) {
    state.hintAt = found < ROOMS[room].diffs ? found : -1;
  }
  if (params.get('miss')) {
    state.marks.push({ x: 300, y: 300, at: 4000, good: false });
  }
  syncHud();
  if (params.get('overlay') === 'clear') {
    state.found = new Set(state.layout.diffs.map((_, i) => i));
    state.elapsed = 94000;
    syncHud();
    roomCleared();
  } else if (params.get('overlay') === 'rooms') showRooms();
  else if (params.get('overlay') === 'start') {
    showOverlay('Moth & Moonlight',
      `A mischievous moth has swapped ${TOTAL_DIFFS} sorting slips across 12 rooms of the night post office.\nCatch every difference before the dawn train leaves at 6:00.`,
      '✦ ✦ ✦',
      [{ label: 'Begin Room 1: Sorting Hall', fn: () => loadRoom(0, false) }]);
  }
}

if (state.frozen) stageShot();
else {
  loadRoom(0, false);
  showOverlay('Moth & Moonlight',
    `A mischievous moth has swapped ${TOTAL_DIFFS} sorting slips across 12 rooms of the night post office.\nCatch every difference before the dawn train leaves at 6:00.`,
    '✦ ✦ ✦',
    [{ label: 'Begin Room 1: Sorting Hall', fn: () => { $('overlay').hidden = true; state.startedAt = performance.now(); } }]);
}
requestAnimationFrame(frame);
