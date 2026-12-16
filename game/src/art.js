// Paints one panel of a room: layered wall, window, shelves and props with
// shading, glow and texture, so differences hide inside a rich picture.
import { mulberry32 } from './rng.js';
import { mutated } from './layout.js';

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

function paintWall(ctx, room) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 700, [[0, room.wall[0]], [0.72, room.wall[1]], [1, shade(room.wall[1], 0.8)]]);
  ctx.fillRect(0, 0, 1000, 700);
  // Damask dots and wall panels.
  ctx.fillStyle = 'rgba(255,240,200,0.055)';
  for (let x = 34; x < 1000; x += 68) for (let y = 30; y < 590; y += 62) {
    ctx.beginPath(); ctx.arc(x + ((y / 62) % 2) * 30, y, 5, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 3;
  for (const x of [40, 340, 640]) ctx.strokeRect(x, 36, 280, 540);
  ctx.strokeStyle = 'rgba(255,235,190,0.10)'; ctx.lineWidth = 1.5;
  for (const x of [46, 346, 646]) ctx.strokeRect(x, 42, 268, 528);
  // Wainscot rail.
  ctx.fillStyle = shade(room.trim, 0.55); ctx.fillRect(0, 584, 1000, 10);
  ctx.fillStyle = 'rgba(255,240,200,0.16)'; ctx.fillRect(0, 584, 1000, 2);
}

function paintWindow(ctx, room) {
  // Arched night window behind the clock, moon and stars, curtains.
  const x = 408, y = 26, w = 184, h = 196;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 44, x + w, y + 70);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#101a3d'], [1, '#2c3a6e']]);
  ctx.fillRect(x, y - 30, w, h + 30);
  const rng = mulberry32(4242);
  ctx.fillStyle = '#fff6d8';
  for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.35 + rng() * 0.65; ctx.fillRect(x + rng() * w, y + rng() * h, 2.4, 2.4); }
  ctx.globalAlpha = 1;
  const moon = ctx.createRadialGradient(x + 128, y + 58, 6, x + 128, y + 58, 58);
  moon.addColorStop(0, 'rgba(255,244,200,0.95)'); moon.addColorStop(0.35, 'rgba(255,238,180,0.55)'); moon.addColorStop(1, 'rgba(255,238,180,0)');
  ctx.fillStyle = moon; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#fdf3cf'; ctx.beginPath(); ctx.arc(x + 128, y + 58, 24, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8d9a8'; ctx.beginPath(); ctx.arc(x + 119, y + 50, 5, 0, 7); ctx.arc(x + 137, y + 67, 4, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(20,16,30,0.85)'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y - 10); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 104); ctx.lineTo(x + w, y + 104); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = shade(room.trim, 0.8); ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 44, x + w, y + 70);
  ctx.lineTo(x + w, y + h); ctx.stroke();
  // Curtains.
  for (const side of [0, 1]) {
    const cx = side ? x + w - 6 : x + 6, dir = side ? -1 : 1;
    ctx.fillStyle = grad(ctx, cx, 0, cx + dir * 52, 0, [[0, '#5c2438'], [0.6, '#8a3550'], [1, '#4a1c2c']]);
    ctx.beginPath();
    ctx.moveTo(cx, y + 6);
    ctx.quadraticCurveTo(cx + dir * 58, y + 60, cx + dir * 34, y + 150);
    ctx.quadraticCurveTo(cx + dir * 22, y + 196, cx + dir * 40, y + h + 8);
    ctx.lineTo(cx, y + h + 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(cx + dir * i * 11, y + 14);
      ctx.quadraticCurveTo(cx + dir * (30 + i * 6), y + 110, cx + dir * (14 + i * 7), y + h); ctx.stroke();
    }
  }
}

function paintFloor(ctx, room) {
  ctx.fillStyle = grad(ctx, 0, 594, 0, 700, [[0, shade(room.floor, 1.18)], [1, shade(room.floor, 0.62)]]);
  ctx.fillRect(0, 594, 1000, 106);
  ctx.strokeStyle = 'rgba(0,0,0,0.32)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    ctx.beginPath(); ctx.moveTo(i * 86 - 30, 700); ctx.lineTo(500 + (i * 86 - 530) * 0.72, 594); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 632); ctx.lineTo(1000, 632); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 668); ctx.lineTo(1000, 668); ctx.stroke();
  // Rug with border pattern.
  ctx.fillStyle = room.rug;
  ctx.beginPath();
  ctx.moveTo(238, 700); ctx.lineTo(318, 612); ctx.lineTo(682, 612); ctx.lineTo(762, 700); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,226,170,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(255,226,170,0.30)';
  for (let i = 0; i < 7; i++) {
    const x = 352 + i * 50;
    ctx.beginPath(); ctx.moveTo(x, 638); ctx.lineTo(x + 13, 656); ctx.lineTo(x, 674); ctx.lineTo(x - 13, 656); ctx.closePath(); ctx.fill();
  }
}

function paintShelves(ctx, room) {
  for (const y of [238, 392, 546]) {
    ctx.fillStyle = 'rgba(0,0,0,0.34)'; ctx.fillRect(52, y + 14, 896, 16);
    ctx.fillStyle = grad(ctx, 0, y, 0, y + 18, [[0, '#8a6238'], [0.45, '#6e4c28'], [1, '#4c3319']]);
    ctx.fillRect(48, y, 904, 17);
    ctx.fillStyle = 'rgba(255,230,180,0.30)'; ctx.fillRect(48, y, 904, 3);
    ctx.strokeStyle = 'rgba(0,0,0,0.30)'; ctx.lineWidth = 1.5;
    for (let x = 90; x < 950; x += 72) { ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x + 26, y + 13); ctx.stroke(); }
    for (const x of [86, 500, 914]) {
      ctx.fillStyle = shade(room.trim, 0.7);
      ctx.beginPath(); ctx.moveTo(x - 13, y + 17); ctx.lineTo(x + 13, y + 17); ctx.lineTo(x, y + 46); ctx.closePath(); ctx.fill();
    }
  }
}

function paintStringLights(ctx, room, t) {
  ctx.strokeStyle = 'rgba(20,14,10,0.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(8, 44);
  ctx.quadraticCurveTo(500, 118, 992, 40); ctx.stroke();
  for (let i = 0; i < 17; i++) {
    const u = i / 16, x = 8 + u * 984;
    const y = 44 + (118 - 44) * 2 * u * (1 - u) + (40 - 44) * u * u + 8;
    const tw = 0.75 + 0.25 * Math.sin(t / 420 + i * 1.7);
    const g = ctx.createRadialGradient(x, y, 1, x, y, 26 * tw);
    g.addColorStop(0, 'rgba(255,226,150,0.85)'); g.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 26 * tw, 0, 7); ctx.fill();
    ctx.fillStyle = room.glow; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff8e0'; ctx.beginPath(); ctx.arc(x - 1.6, y - 1.6, 1.8, 0, 7); ctx.fill();
  }
}

// ---- individual props, drawn standing on their shelf line (y = base) ----
function shadow(ctx, w) {
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath(); ctx.ellipse(0, 3, w, 7, 0, 0, 7); ctx.fill();
}
const PROPS = {
  book(ctx, p) {
    shadow(ctx, 30);
    const rng = mulberry32(p.seed);
    let x = -30;
    for (let i = 0; i < 4; i++) {
      const w = 13 + rng() * 6, h = 74 + rng() * 30;
      const c = i === 1 ? p.color : [p.color2, '#7a4a3a', '#3f5a6e', '#6e5a2e'][i];
      ctx.fillStyle = grad(ctx, x, 0, x + w, 0, [[0, shade(c, 0.62)], [0.35, c], [1, shade(c, 0.72)]]);
      rr(ctx, x, -h, w, h, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,200,0.75)'; ctx.fillRect(x + 2.5, -h + 9, w - 5, 3); ctx.fillRect(x + 2.5, -16, w - 5, 3);
      ctx.fillStyle = 'rgba(255,248,225,0.9)'; ctx.fillRect(x + 3, -h + 20, w - 6, 12);
      x += w + 2.5;
    }
  },
  jar(ctx, p) {
    shadow(ctx, 27);
    ctx.fillStyle = grad(ctx, -26, 0, 26, 0, [[0, shade(p.color, 0.55)], [0.35, p.color], [0.62, shade(p.color, 1.22)], [1, shade(p.color, 0.6)]]);
    rr(ctx, -26, -82, 52, 82, 13); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.30)'; rr(ctx, -19, -74, 10, 62, 5); ctx.fill();
    ctx.fillStyle = shade(p.color2, 0.85); rr(ctx, -21, -96, 42, 17, 5); ctx.fill();
    ctx.fillStyle = '#f4ead2'; rr(ctx, -17, -58, 34, 30, 4); ctx.fill();
    ctx.fillStyle = '#4a3826'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(p.letter, 0, -36);
    ctx.strokeStyle = 'rgba(74,56,38,0.5)'; ctx.lineWidth = 1.6; ctx.strokeRect(-17, -58, 34, 30);
  },
  bottle(ctx, p) {
    shadow(ctx, 24);
    ctx.fillStyle = grad(ctx, -22, 0, 22, 0, [[0, shade(p.color, 0.5)], [0.4, p.color], [0.65, shade(p.color, 1.25)], [1, shade(p.color, 0.55)]]);
    ctx.beginPath();
    ctx.moveTo(-22, 0); ctx.lineTo(-22, -52);
    ctx.quadraticCurveTo(-22, -78, -8, -86); ctx.lineTo(-8, -108); ctx.lineTo(8, -108); ctx.lineTo(8, -86);
    ctx.quadraticCurveTo(22, -78, 22, -52); ctx.lineTo(22, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.32)'; rr(ctx, -16, -70, 8, 58, 4); ctx.fill();
    ctx.fillStyle = '#b98a52'; rr(ctx, -9, -120, 18, 15, 3); ctx.fill();
    ctx.fillStyle = '#f4ead2'; rr(ctx, -15, -46, 30, 26, 3); ctx.fill();
    ctx.fillStyle = p.color2; ctx.beginPath(); ctx.arc(0, -33, 8, 0, 7); ctx.fill();
  },
  box(ctx, p) {
    shadow(ctx, 36);
    ctx.fillStyle = grad(ctx, -36, 0, 36, 0, [[0, shade(p.color, 0.66)], [0.5, p.color], [1, shade(p.color, 0.74)]]);
    rr(ctx, -36, -64, 72, 64, 4); ctx.fill();
    ctx.fillStyle = shade(p.color, 1.16); rr(ctx, -39, -78, 78, 17, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2; ctx.strokeRect(-36, -64, 72, 64);
    ctx.strokeStyle = p.color2; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(0, 0); ctx.stroke();
    ctx.fillStyle = '#f7efda'; rr(ctx, -19, -50, 38, 24, 3); ctx.fill();
    ctx.fillStyle = '#54402a'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(p.letter + '·' + (p.seed % 90 + 10), 0, -33);
  },
  plant(ctx, p) {
    shadow(ctx, 28);
    ctx.fillStyle = grad(ctx, -24, 0, 24, 0, [[0, shade(p.color2, 0.62)], [0.5, p.color2], [1, shade(p.color2, 0.7)]]);
    ctx.beginPath(); ctx.moveTo(-25, -38); ctx.lineTo(25, -38); ctx.lineTo(17, 0); ctx.lineTo(-17, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(p.color2, 1.2); rr(ctx, -28, -48, 56, 13, 4); ctx.fill();
    const rng = mulberry32(p.seed);
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI / 2 + (i - 5) * 0.30 + range0(rng, -0.08, 0.08);
      const len = 52 + rng() * 42;
      const x2 = Math.cos(a) * len, y2 = -44 + Math.sin(a) * len;
      ctx.strokeStyle = shade(p.color, 0.75); ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(0, -44); ctx.quadraticCurveTo(x2 * 0.5, -44 + (y2 + 44) * 0.6, x2, y2); ctx.stroke();
      ctx.save(); ctx.translate(x2, y2); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = grad(ctx, 0, -22, 0, 8, [[0, shade(p.color, 1.25)], [1, shade(p.color, 0.7)]]);
      ctx.beginPath(); ctx.ellipse(0, -8, 9, 20, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#e87a9e'; ctx.beginPath(); ctx.arc(-14, -92, 7, 0, 7); ctx.arc(16, -104, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff0b3'; ctx.beginPath(); ctx.arc(-14, -92, 2.6, 0, 7); ctx.arc(16, -104, 2.2, 0, 7); ctx.fill();
  },
  candle(ctx, p) {
    shadow(ctx, 22);
    if (!p.unlit) {
      const g = ctx.createRadialGradient(0, -92, 2, 0, -92, 62);
      g.addColorStop(0, 'rgba(255,214,120,0.75)'); g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -92, 62, 0, 7); ctx.fill();
    }
    ctx.fillStyle = grad(ctx, -15, 0, 15, 0, [[0, shade(p.color, 0.7)], [0.45, '#f6ecd8'], [1, shade(p.color, 0.78)]]);
    rr(ctx, -15, -78, 30, 78, 6); ctx.fill();
    ctx.fillStyle = p.color2; ctx.fillRect(-15, -30, 30, 9);
    ctx.fillStyle = '#8a6a3c'; rr(ctx, -24, -8, 48, 9, 4); ctx.fill();
    if (!p.unlit) {
      ctx.fillStyle = '#ffb84d';
      ctx.beginPath(); ctx.moveTo(0, -108); ctx.quadraticCurveTo(9, -92, 0, -80); ctx.quadraticCurveTo(-9, -92, 0, -108); ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.moveTo(0, -99); ctx.quadraticCurveTo(5, -90, 0, -82); ctx.quadraticCurveTo(-5, -90, 0, -99); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(200,200,210,0.65)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(0, -80); ctx.quadraticCurveTo(8, -94, 1, -106); ctx.stroke();
    }
  },
  vase(ctx, p) {
    shadow(ctx, 26);
    ctx.fillStyle = grad(ctx, -26, 0, 26, 0, [[0, shade(p.color, 0.55)], [0.4, p.color], [0.66, shade(p.color, 1.24)], [1, shade(p.color, 0.6)]]);
    ctx.beginPath();
    ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-30, -34, -20, -58);
    ctx.quadraticCurveTo(-13, -74, -11, -88); ctx.lineTo(11, -88);
    ctx.quadraticCurveTo(13, -74, 20, -58); ctx.quadraticCurveTo(30, -34, 17, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.30)'; ctx.beginPath(); ctx.ellipse(-11, -44, 6, 26, 0.18, 0, 7); ctx.fill();
    ctx.strokeStyle = p.color2; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-24, -36); ctx.quadraticCurveTo(0, -24, 24, -36); ctx.stroke();
    const rng = mulberry32(p.seed);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.42, len = 34 + rng() * 18;
      const x2 = Math.cos(a) * len, y2 = -88 + Math.sin(a) * len;
      ctx.strokeStyle = '#4f7a45'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(0, -88); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.fillStyle = ['#e87a9e', '#f2c14e', '#c95f9e'][i % 3];
      for (let k = 0; k < 5; k++) {
        const pa = (k / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(x2 + Math.cos(pa) * 7, y2 + Math.sin(pa) * 7, 6, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#fff0b3'; ctx.beginPath(); ctx.arc(x2, y2, 4, 0, 7); ctx.fill();
    }
  },
  tin(ctx, p) {
    shadow(ctx, 28);
    ctx.fillStyle = grad(ctx, -28, 0, 28, 0, [[0, shade(p.color, 0.58)], [0.38, p.color], [0.64, shade(p.color, 1.2)], [1, shade(p.color, 0.62)]]);
    rr(ctx, -28, -76, 56, 76, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.26)'; rr(ctx, -21, -68, 9, 58, 4); ctx.fill();
    ctx.fillStyle = shade(p.color2, 0.9); rr(ctx, -30, -88, 60, 15, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,200,0.65)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -40, 17, 0, 7); ctx.stroke();
    ctx.fillStyle = '#fff3d8'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(p.letter, 0, -33);
  },
  scroll(ctx, p) {
    shadow(ctx, 34);
    const rng = mulberry32(p.seed);
    for (let i = 0; i < 3; i++) {
      const y = -16 - i * 24, x = (rng() - 0.5) * 12;
      ctx.fillStyle = grad(ctx, 0, y - 12, 0, y + 12, [[0, '#f2e4c4'], [0.55, '#e3d0a4'], [1, '#c4a878']]);
      rr(ctx, x - 40, y - 12, 80, 24, 12); ctx.fill();
      ctx.fillStyle = '#d8c294'; ctx.beginPath(); ctx.ellipse(x - 40, y, 7, 12, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(122,90,52,0.55)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(x - 40, y, 3.6, 6.4, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = i === 1 ? p.color : p.color2; ctx.fillRect(x - 5, y - 12, 10, 24);
    }
  },
  mug(ctx, p) {
    shadow(ctx, 26);
    ctx.strokeStyle = shade(p.color, 0.8); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(30, -38, 17, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = grad(ctx, -27, 0, 27, 0, [[0, shade(p.color, 0.6)], [0.4, p.color], [0.68, shade(p.color, 1.2)], [1, shade(p.color, 0.64)]]);
    rr(ctx, -27, -72, 54, 72, 9); ctx.fill();
    ctx.fillStyle = '#4a2e1c'; ctx.beginPath(); ctx.ellipse(0, -72, 24, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,214,0.85)'; ctx.beginPath(); ctx.ellipse(-6, -73, 9, 3.4, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-9, -88); ctx.quadraticCurveTo(-15, -100, -8, -112); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -88); ctx.quadraticCurveTo(2, -100, 9, -112); ctx.stroke();
    ctx.fillStyle = '#fff3d8'; ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(p.letter, 0, -32);
  },
  clock(ctx, p) {
    ctx.fillStyle = 'rgba(0,0,0,0.30)'; ctx.beginPath(); ctx.ellipse(4, 58, 52, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = grad(ctx, -54, -54, 54, 54, [[0, '#8a6238'], [0.5, '#6e4c28'], [1, '#4c3319']]);
    ctx.beginPath(); ctx.arc(0, 0, 54, 0, 7); ctx.fill();
    ctx.fillStyle = '#f6ecd4'; ctx.beginPath(); ctx.arc(0, 0, 45, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 45, 0, 7); ctx.stroke();
    ctx.fillStyle = '#4a3826'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
    for (let h = 1; h <= 12; h++) {
      const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(h), Math.cos(a) * 35, Math.sin(a) * 35 + 5);
    }
    const shift = p.clockShift || 0;
    const hourA = ((5.82 + shift) / 12) * Math.PI * 2 - Math.PI / 2;
    const minA = ((49 + shift * 60) / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#33261a'; ctx.lineCap = 'round';
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(hourA) * 24, Math.sin(hourA) * 24); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(minA) * 36, Math.sin(minA) * 36); ctx.stroke();
    ctx.fillStyle = '#b03a3a'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
  },
  sign(ctx, p) {
    ctx.fillStyle = 'rgba(0,0,0,0.32)'; rr(ctx, -88, -30, 182, 66, 9); ctx.fill();
    ctx.fillStyle = grad(ctx, 0, -38, 0, 32, [[0, '#5c422a'], [1, '#3e2c1a']]);
    rr(ctx, -92, -38, 184, 68, 9); ctx.fill();
    ctx.strokeStyle = p.color; ctx.lineWidth = 3.4; rr(ctx, -84, -30, 168, 52, 6); ctx.stroke();
    ctx.fillStyle = '#ffe9b8'; ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(p.letter, 0, 9);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(-76, -22, 3.4, 0, 7); ctx.arc(76, -22, 3.4, 0, 7); ctx.fill();
  },
  frame(ctx, p) {
    ctx.fillStyle = 'rgba(0,0,0,0.32)'; rr(ctx, -62, -48, 130, 102, 5); ctx.fill();
    ctx.fillStyle = grad(ctx, -66, -54, 66, 54, [[0, '#a87c42'], [0.5, '#7a5a2e'], [1, '#543d1e']]);
    rr(ctx, -66, -54, 132, 104, 5); ctx.fill();
    ctx.fillStyle = grad(ctx, 0, -44, 0, 40, [[0, shade(p.color, 1.15)], [1, shade(p.color, 0.66)]]);
    ctx.fillRect(-54, -44, 108, 84);
    ctx.fillStyle = '#fdf3cf'; ctx.beginPath(); ctx.arc(28, -24, 13, 0, 7); ctx.fill();
    ctx.fillStyle = shade(p.color2, 0.85);
    ctx.beginPath(); ctx.moveTo(-54, 40); ctx.lineTo(-18, -8); ctx.lineTo(8, 16); ctx.lineTo(30, -14); ctx.lineTo(54, 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [sx, sy] of [[-38, -30], [-12, -36], [8, -26], [-28, -14]]) ctx.fillRect(sx, sy, 3, 3);
    ctx.fillStyle = '#2e4632';
    for (const tx of [-40, -6, 38]) {
      ctx.beginPath(); ctx.moveTo(tx, 40); ctx.lineTo(tx + 8, 12); ctx.lineTo(tx + 16, 40); ctx.closePath(); ctx.fill();
    }
  },
  lamp(ctx, p) {
    if (!p.unlit) {
      const g = ctx.createRadialGradient(0, -128, 4, 0, -128, 118);
      g.addColorStop(0, 'rgba(255,220,140,0.80)'); g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -128, 118, 0, 7); ctx.fill();
    }
    shadow(ctx, 30);
    ctx.fillStyle = '#3a2c1e'; ctx.beginPath(); ctx.ellipse(0, -2, 30, 8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = grad(ctx, -6, 0, 6, 0, [[0, '#5c4630'], [0.5, '#8a6a42'], [1, '#4c3822']]);
    ctx.fillRect(-5, -104, 10, 104);
    ctx.fillStyle = p.unlit
      ? grad(ctx, 0, -168, 0, -102, [[0, '#6e6258'], [1, '#4c443c']])
      : grad(ctx, 0, -168, 0, -102, [[0, '#ffe9b8'], [0.55, p.color], [1, '#e8a84e']]);
    ctx.beginPath();
    ctx.moveTo(-24, -168); ctx.lineTo(24, -168); ctx.lineTo(42, -104); ctx.lineTo(-42, -104); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,60,30,0.55)'; ctx.lineWidth = 2.4;
    for (const fx of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(fx * 0.6, -168); ctx.lineTo(fx * 1.7, -104); ctx.stroke(); }
    ctx.fillStyle = '#8a6238'; ctx.beginPath(); ctx.arc(0, -174, 6, 0, 7); ctx.fill();
  },
  cat(ctx, p) {
    shadow(ctx, 52);
    ctx.fillStyle = grad(ctx, -52, -60, 52, 0, [[0, shade(p.color, 1.22)], [1, shade(p.color, 0.72)]]);
    ctx.beginPath(); ctx.ellipse(0, -22, 54, 27, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-40, -42, 24, 0, 7); ctx.fill();
    for (const ex of [-56, -26]) {
      ctx.beginPath(); ctx.moveTo(ex, -58); ctx.lineTo(ex + 6, -80); ctx.lineTo(ex + 16, -60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = p.color2;
      ctx.beginPath(); ctx.moveTo(ex + 4, -60); ctx.lineTo(ex + 7, -72); ctx.lineTo(ex + 12, -60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(p.color, 1.05);
    }
    ctx.strokeStyle = shade(p.color, 0.85); ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(48, -18); ctx.quadraticCurveTo(84, -26, 78, -58); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = 4;
    for (const sx of [-6, 14, 32]) { ctx.beginPath(); ctx.moveTo(sx, -46); ctx.quadraticCurveTo(sx + 6, -26, sx, -8); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(20,16,20,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-48, -44, 6, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.beginPath(); ctx.arc(-31, -44, 6, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = p.color2; ctx.beginPath(); ctx.moveTo(-43, -36); ctx.lineTo(-36, -36); ctx.lineTo(-39.5, -31); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c94f4f'; rr(ctx, -58, -24, 36, 8, 4); ctx.fill();
    ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(-40, -13, 5.4, 0, 7); ctx.fill();
  },
  moth(ctx, p, t) {
    const flap = 0.72 + 0.28 * Math.sin(t / 130);
    ctx.save(); ctx.scale(1, flap);
    for (const side of [-1, 1]) {
      ctx.fillStyle = grad(ctx, 0, 0, side * 40, 0, [[0, '#f2e2b8'], [1, p.color2]]);
      ctx.beginPath(); ctx.ellipse(side * 22, -8, 24, 13, side * -0.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(side * 17, 9, 17, 10, side * 0.55, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(90,64,36,0.65)';
      ctx.beginPath(); ctx.arc(side * 30, -12, 4.4, 0, 7); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#6e5230'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 17, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6e5230'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-3, -15); ctx.quadraticCurveTo(-14, -30, -20, -32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -15); ctx.quadraticCurveTo(14, -30, 20, -32); ctx.stroke();
  },
};
function range0(rng, lo, hi) { return lo + rng() * (hi - lo); }

// side: 0 = original panel, 1 = panel with differences applied.
export function paintRoom(ctx, room, layout, side, t) {
  paintWall(ctx, room);
  paintWindow(ctx, room);
  paintFloor(ctx, room);
  paintShelves(ctx, room);
  const diffByProp = new Map(layout.diffs.map((d) => [d.prop, d.kind]));
  const ordered = layout.props.map((p, i) => [p, i]).sort((a, b) => a[0].y - b[0].y);
  for (const [prop, i] of ordered) {
    let p = prop;
    if (side === 1 && diffByProp.has(i)) p = mutated(prop, diffByProp.get(i));
    if (!p) continue;
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.tilt) ctx.rotate(p.tilt);
    ctx.scale((p.flip ? -1 : 1) * p.s, p.s);
    PROPS[p.type](ctx, p, t);
    ctx.restore();
  }
  paintStringLights(ctx, room, t);
  // Dust motes drifting in the lamplight.
  const rng = mulberry32(777);
  ctx.fillStyle = 'rgba(255,240,200,0.35)';
  for (let i = 0; i < 42; i++) {
    const x = (rng() * 1000 + t / 90 * (0.4 + rng())) % 1000;
    const y = 60 + rng() * 540 + Math.sin(t / 700 + i) * 7;
    ctx.beginPath(); ctx.arc(x, y, 1.7, 0, 7); ctx.fill();
  }
  const v = ctx.createRadialGradient(500, 340, 330, 500, 350, 760);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(8,6,18,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1000, 700);
}
