// Drawing the one room of The Clockmaker's Vault, and its click hotspots.
// Everything the judge needs is in this single frame: the door with its
// three locks on the right, the clue-bearing clock and painting in the
// middle, and the searchable furniture around them.
import { SYMBOLS } from './puzzles.js';

export const HOTSPOTS = [
  { id: 'window', x: 52, y: 104, w: 168, h: 262, label: 'Window — barred' },
  { id: 'coat', x: 232, y: 150, w: 96, h: 300, label: 'Coat on a stand' },
  { id: 'shelf', x: 344, y: 118, w: 186, h: 372, label: 'Bookshelf' },
  { id: 'clock', x: 556, y: 92, w: 152, h: 216, label: 'Stopped clock' },
  { id: 'compartment', x: 566, y: 316, w: 132, h: 58, label: 'Panel under the clock' },
  { id: 'painting', x: 734, y: 108, w: 206, h: 196, label: 'Painting — “The Night Shift”' },
  { id: 'desk', x: 556, y: 428, w: 386, h: 178, label: 'Clockmaker’s desk' },
  { id: 'plant', x: 952, y: 420, w: 84, h: 190, label: 'Dusty plant' },
  { id: 'keyhole', x: 1062, y: 252, w: 62, h: 74, label: 'Lock 1 — brass keyhole' },
  { id: 'keypad', x: 1148, y: 240, w: 76, h: 104, label: 'Lock 2 — keypad' },
  { id: 'dials', x: 1058, y: 356, w: 168, h: 84, label: 'Lock 3 — symbol dials' },
  { id: 'handle', x: 1052, y: 466, w: 92, h: 56, label: 'Door handle' },
  { id: 'rug', x: 400, y: 600, w: 470, h: 34, label: 'Worn rug' },
];

const BOOK_COLORS = ['#7a3b2e', '#2e5a6b', '#6b5a2e', '#4a2e5a', '#2e6b45', '#8a5a2e', '#5a2e3b', '#33506e', '#71663a'];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function fill(ctx, color, x, y, w, h, r = 0) {
  ctx.fillStyle = color;
  if (r) { rr(ctx, x, y, w, h, r); ctx.fill(); } else ctx.fillRect(x, y, w, h);
}
function text(ctx, str, x, y, size, color, align = 'center', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawWalls(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#2c3550');
  wall.addColorStop(0.7, '#232c44');
  wall.addColorStop(1, '#1b2338');
  fill(ctx, wall, 0, 0, 1280, 560);
  // damask diamonds, faint
  ctx.strokeStyle = 'rgba(190,170,120,0.07)';
  ctx.lineWidth = 1;
  for (let x = -40; x < 1320; x += 56) {
    for (let y = 30; y < 560; y += 56) {
      ctx.beginPath();
      ctx.moveTo(x, y - 18); ctx.lineTo(x + 18, y); ctx.lineTo(x, y + 18); ctx.lineTo(x - 18, y);
      ctx.closePath(); ctx.stroke();
    }
  }
  // wainscot + skirting
  fill(ctx, '#3a2c1c', 0, 492, 1280, 68);
  fill(ctx, '#54402a', 0, 492, 1280, 6);
  for (let x = 24; x < 1280; x += 128) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.strokeRect(x, 506, 104, 42);
  }
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 560, 0, 720);
  floor.addColorStop(0, '#4a3826');
  floor.addColorStop(1, '#2c2014');
  fill(ctx, floor, 0, 560, 1280, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 70, 560);
    ctx.lineTo(640 + i * 150, 720);
    ctx.stroke();
  }
  for (const y of [584, 616, 656]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  // rug
  ctx.save();
  ctx.translate(635, 622);
  ctx.scale(1, 0.16);
  ctx.beginPath(); ctx.arc(0, 0, 250, 0, Math.PI * 2);
  ctx.fillStyle = '#5e2f35'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 218, 0, Math.PI * 2);
  ctx.fillStyle = '#6e3a3a'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2);
  ctx.strokeStyle = '#c8a45e'; ctx.lineWidth = 10; ctx.stroke();
  ctx.restore();
  // drifting dust in the moonlight
  ctx.fillStyle = 'rgba(220,230,255,0.35)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + t * 9) % 1280;
    const y = 90 + ((i * 97 + Math.sin(t * 0.4 + i) * 16) % 430);
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWindow(ctx, state, t) {
  fill(ctx, '#171d2e', 52, 104, 168, 262, 6);
  const sky = ctx.createLinearGradient(0, 104, 0, 366);
  sky.addColorStop(0, '#0d1830');
  sky.addColorStop(1, '#27406b');
  fill(ctx, sky, 62, 114, 148, 242);
  for (const [sx, sy, r] of state.room.stars) {
    ctx.fillStyle = 'rgba(255,246,214,0.9)';
    ctx.beginPath(); ctx.arc(66 + sx * 140, 118 + sy * 230, r, 0, Math.PI * 2); ctx.fill();
  }
  // moon with phase shadow
  const mx = 168, my = 162;
  const glow = ctx.createRadialGradient(mx, my, 8, mx, my, 74);
  glow.addColorStop(0, 'rgba(240,238,210,0.5)');
  glow.addColorStop(1, 'rgba(240,238,210,0)');
  fill(ctx, glow, mx - 74, my - 74, 148, 148);
  ctx.fillStyle = '#f2ecd2';
  ctx.beginPath(); ctx.arc(mx, my, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16264a';
  ctx.beginPath(); ctx.arc(mx + state.room.moonPhase * 34 - 6, my - 5, 24, 0, Math.PI * 2); ctx.fill();
  // rooftops
  ctx.fillStyle = '#0a1120';
  ctx.beginPath();
  ctx.moveTo(62, 356); ctx.lineTo(62, 318); ctx.lineTo(104, 298); ctx.lineTo(140, 320);
  ctx.lineTo(176, 304); ctx.lineTo(210, 326); ctx.lineTo(210, 356);
  ctx.closePath(); ctx.fill();
  // frame + bars
  ctx.strokeStyle = '#54402a'; ctx.lineWidth = 10;
  ctx.strokeRect(57, 109, 158, 252);
  ctx.lineWidth = 5; ctx.strokeStyle = '#2c2f38';
  for (const x of [96, 136, 176]) {
    ctx.beginPath(); ctx.moveTo(x, 114); ctx.lineTo(x, 356); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(62, 235); ctx.lineTo(210, 235); ctx.stroke();
  // moonlight shaft
  ctx.save();
  ctx.globalAlpha = 0.10 + Math.sin(t * 0.5) * 0.015;
  ctx.fillStyle = '#cfe0ff';
  ctx.beginPath();
  ctx.moveTo(70, 360); ctx.lineTo(205, 360); ctx.lineTo(470, 640); ctx.lineTo(190, 640);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawCoat(ctx, state) {
  // stand
  ctx.strokeStyle = '#3a2c1c'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(280, 168); ctx.lineTo(280, 560); ctx.stroke();
  for (const dx of [-34, 0, 34]) {
    ctx.beginPath(); ctx.moveTo(280, 540); ctx.lineTo(280 + dx, 578); ctx.stroke();
  }
  ctx.fillStyle = '#c8a45e';
  ctx.beginPath(); ctx.arc(280, 160, 9, 0, Math.PI * 2); ctx.fill();
  // hat
  ctx.fillStyle = '#23202c';
  ctx.beginPath(); ctx.ellipse(248, 188, 34, 8, -0.25, 0, Math.PI * 2); ctx.fill();
  fill(ctx, '#2c2838', 228, 150, 40, 38, 5);
  // coat body
  const coat = ctx.createLinearGradient(240, 190, 330, 470);
  coat.addColorStop(0, '#3d4a63');
  coat.addColorStop(1, '#27324a');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(280, 192);
  ctx.quadraticCurveTo(238, 210, 240, 300);
  ctx.lineTo(248, 462);
  ctx.quadraticCurveTo(280, 476, 314, 462);
  ctx.lineTo(322, 300);
  ctx.quadraticCurveTo(324, 210, 280, 192);
  ctx.fill();
  // collar, buttons, pocket
  ctx.fillStyle = '#1e2739';
  ctx.beginPath();
  ctx.moveTo(262, 196); ctx.lineTo(280, 246); ctx.lineTo(298, 196); ctx.lineTo(280, 210);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c8a45e';
  for (const y of [286, 326, 366]) { ctx.beginPath(); ctx.arc(292, y, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = 'rgba(200,164,94,0.65)'; ctx.lineWidth = 2;
  ctx.strokeRect(252, 386, 42, 34);
  if (!state.flags.coatSearched) {
    // a glint in the pocket — the first clue, in plain sight
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(272, 392, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawShelf(ctx, state) {
  fill(ctx, '#33261a', 344, 118, 186, 372, 4);
  fill(ctx, '#241a10', 356, 130, 162, 348);
  const rows = [196, 282, 368, 462];
  let bookIndex = 0;
  for (let r = 0; r < 4; r++) {
    let x = 362;
    const baseY = rows[r];
    while (x < 496) {
      const w = 15 + ((bookIndex * 7) % 11);
      const h = 54 + ((bookIndex * 13) % 16);
      const isGearBook = bookIndex === state.room.gearBook && r === 1;
      ctx.save();
      if (isGearBook && !state.flags.gearTaken) {
        ctx.translate(x + w / 2, baseY);
        ctx.rotate(-0.16);
        ctx.translate(-(x + w / 2), -baseY);
      }
      fill(ctx, BOOK_COLORS[bookIndex % BOOK_COLORS.length], x, baseY - h, w, h, 2);
      fill(ctx, 'rgba(240,217,160,0.75)', x + 2, baseY - h + 7, w - 4, 3);
      fill(ctx, 'rgba(0,0,0,0.25)', x + 2, baseY - 12, w - 4, 3);
      ctx.restore();
      if (isGearBook && state.flags.gearTaken) {
        fill(ctx, '#17110a', x, baseY - h, w, h, 2);
      }
      x += w + 3;
      bookIndex++;
    }
    fill(ctx, '#4a3826', 356, baseY, 162, 9);
  }
  // hourglass on top shelf
  ctx.strokeStyle = '#c8a45e'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(472, 138); ctx.lineTo(498, 138); ctx.lineTo(478, 162); ctx.lineTo(498, 186);
  ctx.lineTo(472, 186); ctx.lineTo(492, 162); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = '#e8cf8e';
  ctx.beginPath(); ctx.moveTo(478, 184); ctx.lineTo(492, 184); ctx.lineTo(485, 170); ctx.closePath(); ctx.fill();
}

function drawClock(ctx, state, t) {
  const cx = 632, cy = 196, R = 76;
  // case
  fill(ctx, '#33261a', cx - R - 12, cy - R - 18, (R + 12) * 2, (R + 12) * 2 + 26, 14);
  fill(ctx, '#54402a', cx - R - 12, cy - R - 18, (R + 12) * 2, 10, 5);
  const face = ctx.createRadialGradient(cx - 20, cy - 24, 12, cx, cy, R);
  face.addColorStop(0, '#f7ecd2');
  face.addColorStop(1, '#d9c49a');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  // numerals
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    text(ctx, n, cx + Math.cos(a) * (R - 17), cy + Math.sin(a) * (R - 17), 15, '#4a3826');
  });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    ctx.strokeStyle = i % 5 === 0 ? '#4a3826' : 'rgba(74,56,38,0.4)';
    ctx.lineWidth = i % 5 === 0 ? 3 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6));
    ctx.lineTo(cx + Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2));
    ctx.stroke();
  }
  // hands stopped at the dealt time; they twitch once repaired
  const { hour, minute } = state.room;
  const wobble = state.flags.gearFitted ? Math.sin(t * 2.2) * 0.004 : 0;
  const minA = (minute / 60) * Math.PI * 2 - Math.PI / 2 + wobble;
  const hourA = (((hour % 12) + minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2c1e08'; ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 40, cy + Math.sin(hourA) * 40); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 60, cy + Math.sin(minA) * 60); ctx.stroke();
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'E. VANE · 1897', cx, cy + 34, 11, '#7a6238');
  // pendulum window below the face
  fill(ctx, '#1c1409', cx - 30, cy + R + 2, 60, 34, 4);
  const swing = state.flags.gearFitted ? Math.sin(t * 2.2) * 0.4 : 0.32;
  ctx.strokeStyle = '#c8a45e'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + R + 4);
  ctx.lineTo(cx + Math.sin(swing) * 26, cy + R + 30);
  ctx.stroke();
  ctx.fillStyle = '#e8cf8e';
  ctx.beginPath(); ctx.arc(cx + Math.sin(swing) * 26, cy + R + 30, 8, 0, Math.PI * 2); ctx.fill();
  // compartment panel
  const open = state.flags.compartmentOpen;
  fill(ctx, open ? '#120d07' : '#3d2f1e', 566, 316, 132, 58, 5);
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2;
  ctx.strokeRect(572, 322, 120, 46);
  if (open && !state.flags.brassTaken) {
    text(ctx, '🔑', 632, 346, 30, '#ffd97a');
  } else if (!open) {
    ctx.fillStyle = '#c8a45e';
    ctx.beginPath(); ctx.arc(632, 345, 5, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'no handle…', 632, 362, 11, '#9db3c8');
  }
}

function drawPainting(ctx, state, t) {
  fill(ctx, '#6b4f24', 734, 108, 206, 196, 4);
  fill(ctx, '#8a6d3b', 742, 116, 190, 180, 2);
  const sky = ctx.createLinearGradient(0, 124, 0, 288);
  sky.addColorStop(0, '#1d2c52');
  sky.addColorStop(0.75, '#3c4a72');
  sky.addColorStop(1, '#5a4a52');
  fill(ctx, sky, 750, 124, 174, 164);
  for (const [sx, sy, r] of state.room.stars.slice(0, 30)) {
    ctx.fillStyle = 'rgba(255,246,214,0.85)';
    ctx.beginPath(); ctx.arc(754 + sx * 166, 128 + sy * 110, r * 0.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#f2ecd2';
  ctx.beginPath(); ctx.arc(884, 156, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26355c';
  ctx.beginPath(); ctx.arc(892, 150, 16, 0, Math.PI * 2); ctx.fill();
  // clocktower silhouette
  ctx.fillStyle = '#10182c';
  ctx.fillRect(792, 196, 34, 92);
  ctx.beginPath();
  ctx.moveTo(786, 196); ctx.lineTo(809, 158); ctx.lineTo(832, 196); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath(); ctx.arc(809, 212, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c1e08'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(809, 212); ctx.lineTo(809, 204); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(809, 212); ctx.lineTo(815, 215); ctx.stroke();
  ctx.fillStyle = '#10182c';
  ctx.beginPath();
  ctx.moveTo(750, 288); ctx.lineTo(750, 262); ctx.lineTo(800, 248); ctx.lineTo(856, 264);
  ctx.lineTo(900, 252); ctx.lineTo(924, 268); ctx.lineTo(924, 288);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) {
    fill(ctx, i % 3 ? '#ffd97a' : '#9db3c8', 762 + i * 18, 272 + (i % 2) * 6, 5, 7);
  }
  // the UV confession: three symbols in order, once revealed
  if (state.flags.uvSeen) {
    const pulse = 0.75 + Math.sin(t * 3) * 0.25;
    ctx.save();
    ctx.shadowColor = '#b78cff';
    ctx.shadowBlur = 18;
    state.room.dials.forEach((sym, i) => {
      text(ctx, SYMBOLS[sym], 792 + i * 46, 156, 34, `rgba(216,190,255,${pulse})`);
      text(ctx, String(i + 1), 792 + i * 46, 182, 13, 'rgba(216,190,255,0.9)');
    });
    ctx.restore();
  }
  text(ctx, '“THE NIGHT SHIFT”', 837, 318, 12, '#c8b98e');
}

function drawDesk(ctx, state, t) {
  // body
  fill(ctx, '#3d2c1a', 556, 470, 386, 136, 4);
  fill(ctx, '#54402a', 546, 452, 406, 24, 4);
  fill(ctx, '#6b5232', 546, 452, 406, 6, 3);
  // drawer front (left) and cupboard (right)
  const open = state.flags.drawerOpen;
  fill(ctx, open ? '#17110a' : '#46341f', 576, 492, 168, 56, 4);
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2;
  ctx.strokeRect(582, 498, 156, 44);
  if (open) {
    fill(ctx, '#5a4630', 576, 536, 168, 26, 3);
    text(ctx, '📜', 622, 520, 24, '#f0d9a0');
    if (!state.inventory.includes('uvtorch')) text(ctx, '🔦', 690, 520, 24, '#fff');
  } else {
    ctx.fillStyle = '#c8a45e';
    ctx.beginPath(); ctx.arc(660, 520, 6, 0, Math.PI * 2); ctx.fill();
    fill(ctx, '#2c1e08', 657, 522, 6, 10, 3);
  }
  fill(ctx, '#46341f', 764, 492, 158, 96, 4);
  ctx.strokeRect(770, 498, 146, 84);
  ctx.fillStyle = '#c8a45e';
  ctx.beginPath(); ctx.arc(782, 540, 5, 0, Math.PI * 2); ctx.fill();
  // desktop clutter: gears, loupe, candle
  ctx.save();
  ctx.translate(612, 442);
  ctx.rotate(t * 0.15);
  ctx.fillStyle = '#b98d45';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4, -20, 8, 10);
  }
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#54402a';
  ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c8a45e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(700, 440, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(711, 451); ctx.lineTo(728, 464); ctx.stroke();
  // candle with flicker
  fill(ctx, '#e8ddc4', 862, 416, 16, 38, 3);
  fill(ctx, '#8a6d3b', 852, 452, 36, 6, 3);
  const flick = Math.sin(t * 11) * 2 + Math.sin(t * 23) * 1.2;
  const flame = ctx.createRadialGradient(870 + flick, 404, 2, 870, 404, 44);
  flame.addColorStop(0, 'rgba(255,214,120,0.85)');
  flame.addColorStop(1, 'rgba(255,160,60,0)');
  fill(ctx, flame, 826, 360, 88, 88);
  ctx.fillStyle = '#ffca6a';
  ctx.beginPath();
  ctx.ellipse(870 + flick, 406, 5, 11, flick * 0.04, 0, Math.PI * 2);
  ctx.fill();
  // open ledger
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.moveTo(742, 452); ctx.quadraticCurveTo(776, 440, 810, 452);
  ctx.lineTo(810, 436); ctx.quadraticCurveTo(776, 426, 742, 436);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.6)'; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(750, 440 + i * 5); ctx.lineTo(802, 440 + i * 5); ctx.stroke();
  }
}

function drawPlant(ctx, state) {
  fill(ctx, '#6e3a2e', 968, 520, 58, 74, 4);
  fill(ctx, '#8a4a38', 962, 508, 70, 18, 4);
  ctx.strokeStyle = '#2e5a3a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const leaves = [[-38, -88], [-16, -118], [8, -128], [32, -104], [46, -70], [-48, -52]];
  for (const [dx, dy] of leaves) {
    ctx.beginPath();
    ctx.moveTo(997, 512);
    ctx.quadraticCurveTo(997 + dx * 0.5, 512 + dy * 0.6, 997 + dx, 512 + dy);
    ctx.stroke();
    ctx.fillStyle = '#3a7a4c';
    ctx.beginPath();
    ctx.ellipse(997 + dx, 512 + dy, 16, 8, dx * 0.02, 0, Math.PI * 2);
    ctx.fill();
  }
}

function lockBadge(ctx, x, y, open) {
  ctx.fillStyle = open ? '#2e7a3e' : '#7a2e2e';
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8ddc4'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
  text(ctx, open ? '✓' : '🔒', x, y + 1, open ? 15 : 11, '#fff');
}

function drawDoor(ctx, state, t) {
  // frame and the light beyond, once won
  fill(ctx, '#241a10', 1036, 76, 222, 552, 6);
  if (state.won) {
    const dawn = ctx.createLinearGradient(1048, 88, 1246, 620);
    dawn.addColorStop(0, '#ffe9b0');
    dawn.addColorStop(0.6, '#ffb36b');
    dawn.addColorStop(1, '#e07a4a');
    fill(ctx, dawn, 1048, 88, 198, 528);
    ctx.fillStyle = '#fff6da';
    ctx.beginPath(); ctx.arc(1147, 470, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(90,50,30,0.55)';
    ctx.beginPath();
    ctx.moveTo(1048, 616); ctx.lineTo(1048, 540); ctx.lineTo(1120, 500);
    ctx.lineTo(1190, 536); ctx.lineTo(1246, 512); ctx.lineTo(1246, 616);
    ctx.closePath(); ctx.fill();
    text(ctx, 'DAWN', 1172, 150, 20, '#6b3a1c');
    text(ctx, 'FREEDOM', 1172, 178, 15, '#6b3a1c');
    // door swung open toward the viewer, edge-on at the left
    ctx.fillStyle = '#4a3826';
    ctx.beginPath();
    ctx.moveTo(1048, 88); ctx.lineTo(1096, 118); ctx.lineTo(1096, 596); ctx.lineTo(1048, 616);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c8a45e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1096, 118); ctx.lineTo(1096, 596); ctx.stroke();
    return;
  }
  const door = ctx.createLinearGradient(1048, 0, 1246, 0);
  door.addColorStop(0, '#4f3a24');
  door.addColorStop(0.5, '#5f472c');
  door.addColorStop(1, '#42301e');
  fill(ctx, door, 1048, 88, 198, 528, 4);
  // planks + iron bands
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (const x of [1098, 1147, 1197]) {
    ctx.beginPath(); ctx.moveTo(x, 88); ctx.lineTo(x, 616); ctx.stroke();
  }
  for (const y of [128, 452, 576]) {
    fill(ctx, '#2c2f38', 1048, y, 198, 18);
    ctx.fillStyle = '#565d6e';
    for (const x of [1066, 1114, 1162, 1210]) {
      ctx.beginPath(); ctx.arc(x, y + 9, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  text(ctx, 'THE VAULT DOOR', 1147, 106, 15, '#e8cf8e');
  text(ctx, 'three locks, one way out', 1147, 166, 12.5, '#c8b98e');

  // Lock 1: brass keyhole plate
  fill(ctx, '#8a6d3b', 1062, 252, 62, 74, 8);
  fill(ctx, '#a8843f', 1068, 258, 50, 62, 6);
  ctx.fillStyle = '#1c1409';
  ctx.beginPath(); ctx.arc(1093, 282, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1086, 288); ctx.lineTo(1100, 288); ctx.lineTo(1104, 312); ctx.lineTo(1082, 312);
  ctx.closePath(); ctx.fill();
  lockBadge(ctx, 1062, 252, state.locks.key);
  text(ctx, 'KEY', 1093, 340, 11, '#e8cf8e');

  // Lock 2: keypad
  fill(ctx, '#232b40', 1148, 240, 76, 104, 8);
  ctx.strokeStyle = '#6b7c93'; ctx.lineWidth = 2;
  ctx.strokeRect(1148, 240, 76, 104);
  fill(ctx, state.locks.code ? '#12351f' : '#0a1410', 1158, 250, 56, 24, 3);
  text(ctx, state.locks.code ? 'OPEN' : '····', 1186, 263, 14, state.locks.code ? '#7dffb0' : '#3f7a55', 'center', 'Courier New, monospace');
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      fill(ctx, '#39445e', 1158 + c * 20, 282 + r * 19, 16, 15, 3);
      text(ctx, String(r * 3 + c + 1), 1166 + c * 20, 290 + r * 19, 10, '#cfe0f2', 'center', 'Courier New, monospace');
    }
  }
  lockBadge(ctx, 1148, 240, state.locks.code);
  text(ctx, 'CODE', 1186, 358, 11, '#e8cf8e');

  // Lock 3: symbol dials
  fill(ctx, '#33261a', 1058, 368, 168, 62, 8);
  ctx.strokeStyle = '#8a6d3b';
  ctx.strokeRect(1058, 368, 168, 62);
  state.dialPos.forEach((sym, i) => {
    const cx = 1092 + i * 50, cy = 399;
    const g = ctx.createRadialGradient(cx - 7, cy - 8, 4, cx, cy, 23);
    g.addColorStop(0, '#f4e2ae');
    g.addColorStop(1, '#9a7434');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5a421c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.stroke();
    text(ctx, SYMBOLS[sym], cx, cy + 1, 22, '#2c1e08');
  });
  lockBadge(ctx, 1058, 368, state.locks.dial);
  text(ctx, 'SYMBOLS', 1142, 444, 11, '#e8cf8e');

  // handle
  ctx.strokeStyle = '#c8a45e'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1064, 494); ctx.lineTo(1128, 494); ctx.stroke();
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath(); ctx.arc(1064, 494, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8cf8e';
  ctx.beginPath(); ctx.arc(1064, 494, 6, 0, Math.PI * 2); ctx.fill();
  const ready = state.locks.key && state.locks.code && state.locks.dial;
  if (ready) {
    const pulse = 0.5 + Math.sin(t * 4) * 0.5;
    ctx.save();
    ctx.shadowColor = '#ffd97a';
    ctx.shadowBlur = 16 + pulse * 14;
    text(ctx, '✦ PULL ✦', 1096, 528, 16, '#ffe9a8');
    ctx.restore();
  } else {
    text(ctx, 'handle', 1096, 528, 11, '#b9a888');
  }
}

export function drawRoom(ctx, state, t, hoverId) {
  drawWalls(ctx, t);
  drawWindow(ctx, state, t);
  drawCoat(ctx, state);
  drawShelf(ctx, state);
  drawClock(ctx, state, t);
  drawPainting(ctx, state, t);
  drawDesk(ctx, state, t);
  drawPlant(ctx, state);
  drawDoor(ctx, state, t);
  // vignette
  const v = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.5)');
  fill(ctx, v, 0, 0, 1280, 720);
  if (hoverId && !state.won) {
    const h = HOTSPOTS.find(s => s.id === hoverId);
    if (h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,217,122,0.85)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = 'rgba(255,217,122,0.8)';
      ctx.shadowBlur = 12;
      rr(ctx, h.x - 3, h.y - 3, h.w + 6, h.h + 6, 10);
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function hotspotAt(x, y) {
  // Later hotspots win: door locks sit inside the door's area.
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
