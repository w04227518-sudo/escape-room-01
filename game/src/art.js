// All artwork is drawn with canvas paths at runtime — no image files.
export const W = 1280;
export const H = 720;

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function label(c, text, x, y, size = 15, color = '#e8dcc0', align = 'center', weight = '600') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
}

export function wrap(c, text, x, y, maxWidth, lineHeight, size = 19, color = '#f2e9d4') {
  c.font = `${size}px Georgia, 'Times New Roman', serif`;
  c.fillStyle = color;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (c.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * lineHeight));
  return lines.length;
}

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function drawSymbol(c, name, x, y, s, color = '#f4c95d') {
  c.save();
  c.translate(x, y);
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = Math.max(2, s * 0.09);
  c.lineCap = 'round';
  if (name === 'wave') {
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = -s + (2 * s * i) / 24;
      const py = Math.sin((i / 24) * Math.PI * 2.4) * s * 0.42;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.stroke();
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = -s + (2 * s * i) / 24;
      const py = s * 0.55 + Math.sin((i / 24) * Math.PI * 2.4 + 1) * s * 0.3;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.stroke();
  } else if (name === 'moon') {
    c.beginPath(); c.arc(0, 0, s * 0.85, Math.PI * 0.35, Math.PI * 1.65); c.stroke();
    c.beginPath(); c.arc(s * 0.42, 0, s * 0.68, Math.PI * 1.5, Math.PI * 0.5, true); c.stroke();
  } else if (name === 'star') {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? s : s * 0.45;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  } else if (name === 'anchor') {
    c.beginPath(); c.arc(0, -s * 0.72, s * 0.24, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(0, -s * 0.48); c.lineTo(0, s * 0.8); c.stroke();
    c.beginPath(); c.moveTo(-s * 0.55, -s * 0.15); c.lineTo(s * 0.55, -s * 0.15); c.stroke();
    c.beginPath(); c.arc(0, s * 0.1, s * 0.72, Math.PI * 0.15, Math.PI * 0.85); c.stroke();
    c.beginPath(); c.moveTo(-s * 0.72, s * 0.32); c.lineTo(-s * 0.95, s * 0.05); c.lineTo(-s * 0.45, s * 0.02); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(s * 0.72, s * 0.32); c.lineTo(s * 0.95, s * 0.05); c.lineTo(s * 0.45, s * 0.02); c.closePath(); c.fill();
  } else if (name === 'shell') {
    c.beginPath(); c.arc(0, s * 0.55, s * 0.9, Math.PI, 0); c.closePath(); c.stroke();
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(0, s * 0.55);
      c.lineTo(Math.sin(i * 0.5) * s * 0.9, s * 0.55 - Math.cos(i * 0.5) * s * 0.9); c.stroke();
    }
  } else if (name === 'gull') {
    c.beginPath(); c.arc(-s * 0.5, 0, s * 0.52, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.arc(s * 0.5, 0, s * 0.52, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  }
  c.restore();
}

export function drawItemIcon(c, id, x, y, s = 30) {
  c.save();
  c.translate(x, y);
  if (id === 'smallKey' || id === 'brassKey') {
    const col = id === 'brassKey' ? '#f4c95d' : '#c9d4e6';
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.arc(-s * 0.45, -s * 0.35, s * 0.34, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(-s * 0.2, -s * 0.12); c.lineTo(s * 0.65, s * 0.6); c.stroke();
    c.beginPath(); c.moveTo(s * 0.38, s * 0.34); c.lineTo(s * 0.62, s * 0.18); c.stroke();
    c.beginPath(); c.moveTo(s * 0.58, s * 0.52); c.lineTo(s * 0.82, s * 0.36); c.stroke();
  } else if (id === 'crank') {
    c.strokeStyle = '#d8b36a'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-s * 0.6, s * 0.55); c.lineTo(-s * 0.6, -s * 0.3); c.lineTo(s * 0.35, -s * 0.3); c.stroke();
    c.fillStyle = '#8a5a33'; rr(c, s * 0.3, -s * 0.48, s * 0.55, s * 0.36, 7); c.fill();
    c.fillStyle = '#d8b36a'; c.beginPath(); c.arc(-s * 0.6, s * 0.55, 7, 0, Math.PI * 2); c.fill();
  } else if (id === 'prism') {
    const g = grad(c, -s, -s, s, s, [[0, '#bfe9ff'], [0.5, '#7fd4ff'], [1, '#ffb3e2']]);
    c.fillStyle = g; c.strokeStyle = '#eaf7ff'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(0, -s * 0.85); c.lineTo(s * 0.8, s * 0.65); c.lineTo(-s * 0.8, s * 0.65); c.closePath();
    c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.75)';
    c.beginPath(); c.moveTo(0, -s * 0.85); c.lineTo(0, s * 0.65); c.stroke();
  } else if (id === 'gear') {
    drawGear(c, 0, 0, s * 0.78, 0.4, '#d8b36a');
  } else if (id === 'note') {
    c.fillStyle = '#f0e3c2'; rr(c, -s * 0.62, -s * 0.8, s * 1.24, s * 1.6, 4); c.fill();
    c.strokeStyle = '#9a7b4f'; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      c.beginPath(); c.moveTo(-s * 0.42, -s * 0.45 + i * s * 0.34);
      c.lineTo(s * 0.42 - (i === 3 ? s * 0.3 : 0), -s * 0.45 + i * s * 0.34); c.stroke();
    }
  }
  c.restore();
}

export function drawGear(c, x, y, r, rot, color) {
  c.save();
  c.translate(x, y); c.rotate(rot);
  c.fillStyle = color;
  for (let i = 0; i < 8; i++) {
    c.save(); c.rotate((i * Math.PI) / 4);
    rr(c, -r * 0.16, -r * 1.18, r * 0.32, r * 0.42, 3); c.fill();
    c.restore();
  }
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#2a2118';
  c.beginPath(); c.arc(0, 0, r * 0.42, 0, Math.PI * 2); c.fill();
  c.fillStyle = color;
  c.beginPath(); c.arc(0, 0, r * 0.18, 0, Math.PI * 2); c.fill();
  c.restore();
}

function windowStorm(c, S, t) {
  const x = 42, y = 112, w = 196, h = 330;
  c.save();
  rr(c, x, y, w, h, 90); c.clip();
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#101c38'], [0.55, '#1b3358'], [1, '#0d2b3d']]);
  c.fillRect(x, y, w, h);
  // moon behind cloud
  c.fillStyle = '#e9eef7';
  c.beginPath(); c.arc(x + 138, y + 72, 27, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(16,28,56,.88)';
  c.beginPath(); c.arc(x + 118, y + 62, 30, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x + 162, y + 82, 24, 0, Math.PI * 2); c.fill();
  // sea waves
  for (let layer = 0; layer < 4; layer++) {
    c.fillStyle = ['#173d5c', '#1d4e6e', '#256383', '#2f7b9c'][layer];
    c.beginPath();
    const base = y + 205 + layer * 34;
    c.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 8) {
      const py = base + Math.sin(px * 0.045 + t * (1.1 + layer * 0.35) + layer * 2) * (7 + layer * 2);
      c.lineTo(x + px, py);
    }
    c.lineTo(x + w, y + h); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(220,240,255,.35)'; c.lineWidth = 2;
    c.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const py = base + Math.sin(px * 0.045 + t * (1.1 + layer * 0.35) + layer * 2) * (7 + layer * 2);
      px === 0 ? c.moveTo(x + px, py) : c.lineTo(x + px, py);
    }
    c.stroke();
  }
  // rain
  c.strokeStyle = 'rgba(190,220,255,.4)'; c.lineWidth = 1.6;
  c.beginPath();
  for (const drop of S.rain) {
    const dx = x + ((drop.x + t * 130) % w);
    const dy = y + ((drop.y + t * 420) % h);
    c.moveTo(dx, dy); c.lineTo(dx - 5, dy + 15);
  }
  c.stroke();
  if (S.lightning > 0) {
    c.fillStyle = `rgba(230,240,255,${S.lightning * 0.55})`;
    c.fillRect(x, y, w, h);
  }
  c.restore();
  c.strokeStyle = '#5d4326'; c.lineWidth = 12;
  rr(c, x, y, w, h, 90); c.stroke();
  c.strokeStyle = '#3d2c18'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(x + w / 2, y + 4); c.lineTo(x + w / 2, y + h - 4); c.stroke();
  c.beginPath(); c.moveTo(x + 4, y + h * 0.48); c.lineTo(x + w - 4, y + h * 0.48); c.stroke();
}

function bookshelf(c, S) {
  const x = 348, y = 128, w = 158, h = 412;
  c.fillStyle = '#4a3421'; rr(c, x, y, w, h, 8); c.fill();
  c.fillStyle = '#2e2013'; rr(c, x + 10, y + 10, w - 20, h - 20, 5); c.fill();
  const colors = ['#7a3b3b', '#31597a', '#3f6b4f', '#8a6a2f', '#5d4470', '#94502e', '#2f6b6b', '#7a3155'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 24 + shelf * 100;
    let bx = x + 18;
    for (let i = 0; i < 6; i++) {
      const bw = 15 + ((S.seed * (shelf * 7 + i * 3)) % 9);
      const bh = 62 + ((S.seed + shelf * 13 + i * 7) % 18);
      const crooked = shelf === S.gearShelf && i === 4 && !S.gearBookTaken;
      c.save();
      if (crooked) { c.translate(bx + bw / 2, sy + 80); c.rotate(-0.16); c.translate(-bw / 2, -80); }
      c.fillStyle = colors[(shelf * 3 + i) % colors.length];
      rr(c, crooked ? 0 : bx, sy + 80 - bh, bw, bh, 3); c.fill();
      c.fillStyle = 'rgba(255,235,190,.55)';
      c.fillRect((crooked ? 0 : bx) + 3, sy + 80 - bh + 8, bw - 6, 3);
      c.restore();
      bx += bw + 4;
    }
    c.fillStyle = '#5d4326'; c.fillRect(x + 10, sy + 80, w - 20, 9);
  }
  if (S.gearBookTaken) label(c, '· · ·', x + w / 2, y + h - 18, 16, '#8a7a5c');
}

function coatStand(c, S) {
  const x = 292;
  c.strokeStyle = '#3d2c18'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, 190); c.lineTo(x, 545); c.stroke();
  c.beginPath(); c.moveTo(x - 34, 548); c.lineTo(x + 34, 548); c.stroke();
  // oilskin coat
  c.fillStyle = grad(c, x - 45, 200, x + 45, 500, [[0, '#b8862e'], [1, '#7d5a1e']]);
  c.beginPath();
  c.moveTo(x - 18, 205); c.quadraticCurveTo(x, 188, x + 18, 205);
  c.quadraticCurveTo(x + 48, 240, x + 42, 470);
  c.quadraticCurveTo(x, 492, x - 42, 470);
  c.quadraticCurveTo(x - 48, 240, x - 18, 205);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(60,40,10,.6)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x, 215); c.lineTo(x, 478); c.stroke();
  c.fillStyle = '#3d2c18';
  for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x + 10, 270 + i * 52, 4.5, 0, Math.PI * 2); c.fill(); }
  // pocket
  c.strokeStyle = S.coatSearched ? 'rgba(255,240,200,.35)' : '#ffe9b0';
  c.lineWidth = 2.5;
  rr(c, x - 36, 392, 34, 40, 4); c.stroke();
  // sou'wester hat
  c.fillStyle = '#8a6420';
  c.beginPath(); c.ellipse(x, 188, 52, 13, -0.08, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x, 186, 27, Math.PI, 0); c.fill();
}

function desk(c, S, t) {
  const x = 528, y = 472, w = 300, h = 26;
  // gramophone
  c.fillStyle = '#5d3a22'; rr(c, 548, 438, 74, 36, 5); c.fill();
  c.strokeStyle = '#d8b36a'; c.lineWidth = 5;
  c.beginPath(); c.moveTo(585, 438); c.quadraticCurveTo(600, 400, 640, 392); c.stroke();
  const horn = grad(c, 620, 330, 700, 420, [[0, '#f4c95d'], [1, '#a8742a']]);
  c.fillStyle = horn;
  c.beginPath();
  c.moveTo(638, 392); c.quadraticCurveTo(640, 338, 692, 326);
  c.quadraticCurveTo(706, 372, 672, 408); c.quadraticCurveTo(650, 408, 638, 392);
  c.closePath(); c.fill();
  c.fillStyle = '#6e4d16';
  c.beginPath(); c.ellipse(678, 368, 17, 34, 0.5, 0, Math.PI * 2); c.fill();
  if (S.crankIn) drawItemIcon(c, 'crank', 632, 452, 20);
  // logbook + candle
  c.fillStyle = '#e8dcc0'; rr(c, 700, 452, 64, 20, 4); c.fill();
  c.strokeStyle = '#9a7b4f'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(732, 452); c.lineTo(732, 472); c.stroke();
  const flick = Math.sin(t * 11) * 2 + Math.sin(t * 23) * 1.2;
  const glow = c.createRadialGradient(796, 420, 4, 796, 420, 95);
  glow.addColorStop(0, 'rgba(255,190,90,.5)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(796, 420, 95, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e8e0cc'; rr(c, 788, 428, 16, 44, 4); c.fill();
  c.fillStyle = '#ffb84d';
  c.beginPath(); c.ellipse(796 + flick * 0.4, 416, 6, 13 + flick, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#fff3c4';
  c.beginPath(); c.ellipse(796 + flick * 0.4, 420, 3, 7, 0, 0, Math.PI * 2); c.fill();
  // desk body + drawer
  c.fillStyle = '#5d4326'; rr(c, x, y, w, h, 6); c.fill();
  c.fillStyle = '#4a3421'; rr(c, x + 14, y + h, w - 28, 108, 6); c.fill();
  const open = S.drawerOpen ? 26 : 0;
  c.fillStyle = S.drawerOpen ? '#241708' : '#3a2817';
  rr(c, x + 34, y + 40 + open * 0.2, 150, 62, 5); c.fill();
  c.strokeStyle = '#8a6a3f'; c.lineWidth = 3;
  rr(c, x + 34, y + 40 + open * 0.2, 150, 62, 5); c.stroke();
  c.fillStyle = '#d8b36a';
  c.beginPath(); c.arc(x + 109, y + 71 + open * 0.2, 7, 0, Math.PI * 2); c.fill();
  if (S.drawerOpen && !S.drawerLooted) {
    drawItemIcon(c, 'crank', x + 80, y + 70, 20);
    drawItemIcon(c, 'note', x + 135, y + 70, 18);
  }
  c.fillStyle = '#3a2817'; rr(c, x + 200, y + 40, 78, 62, 5); c.fill();
  c.strokeStyle = '#8a6a3f'; rr(c, x + 200, y + 40, 78, 62, 5); c.stroke();
}

function bellRack(c, S, t) {
  const x = 540, y = 268;
  c.fillStyle = '#4a3421'; rr(c, x - 14, y - 34, 248, 96, 10); c.fill();
  c.strokeStyle = '#8a6a3f'; c.lineWidth = 3; rr(c, x - 14, y - 34, 248, 96, 10); c.stroke();
  label(c, 'SIGNAL BELLS', x + 110, y - 18, 13, '#cbb27f');
  for (let i = 0; i < 4; i++) {
    const bx = x + 28 + i * 56;
    const ringing = S.bellGlow === i && S.bellGlowUntil > t;
    if (ringing) {
      const glow = c.createRadialGradient(bx, y + 22, 2, bx, y + 22, 42);
      glow.addColorStop(0, 'rgba(255,215,120,.75)'); glow.addColorStop(1, 'rgba(255,215,120,0)');
      c.fillStyle = glow; c.beginPath(); c.arc(bx, y + 22, 42, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = ringing ? '#ffe29a' : '#d8b36a';
    c.beginPath();
    c.moveTo(bx - 17, y + 38);
    c.quadraticCurveTo(bx - 14, y + 2, bx, y - 2);
    c.quadraticCurveTo(bx + 14, y + 2, bx + 17, y + 38);
    c.closePath(); c.fill();
    c.fillRect(bx - 19, y + 38, 38, 6);
    c.fillStyle = '#6e4d16';
    c.beginPath(); c.arc(bx, y + 50, 5, 0, Math.PI * 2); c.fill();
    label(c, 'ABCD'[i], bx, y + 24, 14, '#4a3421');
  }
}

function painting(c, S, t) {
  const x = 848, y = 138, w = 168, h = 196;
  c.fillStyle = '#6e4d16'; rr(c, x - 10, y - 10, w + 20, h + 20, 8); c.fill();
  c.save(); rr(c, x, y, w, h, 4); c.clip();
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#1d3358'], [0.6, '#27506e'], [1, '#12303f']]);
  c.fillRect(x, y, w, h);
  // painted lighthouse + beam
  c.fillStyle = '#e8e0cc';
  c.beginPath(); c.moveTo(x + 66, y + 150); c.lineTo(x + 78, y + 62); c.lineTo(x + 94, y + 62); c.lineTo(x + 104, y + 150); c.closePath(); c.fill();
  c.fillStyle = '#a83a32';
  c.fillRect(x + 73, y + 88, 26, 16); c.fillRect(x + 70, y + 122, 31, 16);
  c.fillStyle = '#ffe29a'; c.beginPath(); c.arc(x + 86, y + 52, 10, 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,226,154,.35)';
  c.beginPath(); c.moveTo(x + 86, y + 52); c.lineTo(x + 168, y + 22); c.lineTo(x + 168, y + 74); c.closePath(); c.fill();
  c.fillStyle = '#0e2436';
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + 40, y + 150); c.lineTo(x + 130, y + 150); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  for (let i = 0; i < 26; i++) {
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.fillRect(x + ((S.seed * (i + 3) * 37) % w), y + ((S.seed * (i + 5) * 23) % 90), 2, 2);
  }
  if (S.beamRevealed) {
    const pulse = 0.82 + Math.sin(t * 4) * 0.18;
    c.fillStyle = `rgba(10,20,40,${0.55 * pulse})`;
    rr(c, x + 18, y + 108, w - 36, 76, 10); c.fill();
    c.strokeStyle = `rgba(140,230,255,${pulse})`; c.lineWidth = 2;
    rr(c, x + 18, y + 108, w - 36, 76, 10); c.stroke();
    label(c, S.code, x + w / 2, y + 132, 34, '#aef1ff', 'center', '700');
    S.dialSymbols.forEach((sym, i) => drawSymbol(c, sym, x + 48 + i * 38, y + 164, 13, '#aef1ff'));
  }
  c.restore();
  label(c, '“THE LAST LIGHT”', x + w / 2, y + h + 26, 13, '#cbb27f');
}

function mechanismCabinet(c, S, t) {
  const x = 848, y = 386, w = 168, h = 168;
  c.fillStyle = '#3d4a56'; rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = '#7d8fa3'; c.lineWidth = 3; rr(c, x, y, w, h, 10); c.stroke();
  label(c, 'GEARWORKS', x + w / 2, y + 20, 13, '#b9c9da');
  const slots = [[x + 44, y + 66], [x + 104, y + 58], [x + 76, y + 112]];
  slots.forEach(([sx, sy], i) => {
    c.fillStyle = '#232d38'; c.beginPath(); c.arc(sx, sy, 27, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#5d6f82'; c.lineWidth = 2.5; c.stroke();
    if (S.gearsPlaced > i) drawGear(c, sx, sy, 22, S.gearsPlaced >= 3 ? t * 1.4 + i : i * 0.5, '#d8b36a');
    else label(c, '?', sx, sy, 20, '#5d6f82');
  });
  if (S.compartmentOpen && !S.brassKeyTaken) {
    c.fillStyle = '#151d27'; rr(c, x + 34, y + h - 34, w - 68, 26, 6); c.fill();
    drawItemIcon(c, 'brassKey', x + w / 2, y + h - 21, 17);
  } else if (S.cabinetOpen && !S.prismTaken) {
    c.fillStyle = '#151d27'; rr(c, x + 34, y + h - 34, w - 68, 26, 6); c.fill();
    drawItemIcon(c, 'prism', x + w / 2, y + h - 21, 16);
  }
}

function beacon(c, S, t) {
  const x = 678, y = 150;
  c.strokeStyle = '#2c3846'; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x, 92); c.lineTo(x, y - 34); c.stroke();
  // ambient sweep
  const sweep = Math.sin(t * 0.45) * 0.9;
  c.save();
  c.translate(x, y); c.rotate(sweep);
  const beam = grad(c, 0, 0, 460, 0, [[0, 'rgba(255,226,154,.20)'], [1, 'rgba(255,226,154,0)']]);
  c.fillStyle = beam;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(460, -58); c.lineTo(460, 58); c.closePath(); c.fill();
  c.restore();
  if (S.prismIn) {
    // player-aimed prism beam toward the painting
    const tx = 848 + 84, ty = 138 + 98;
    const ang = Math.atan2(ty - y, tx - x) + S.beamOffset;
    const len = 340;
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
    const cols = ['rgba(255,110,110,.75)', 'rgba(255,210,110,.75)', 'rgba(140,240,170,.75)', 'rgba(120,190,255,.8)'];
    cols.forEach((col, i) => {
      c.strokeStyle = col; c.lineWidth = 5;
      c.beginPath(); c.moveTo(x, y);
      c.lineTo(ex, ey + (i - 1.5) * 9); c.stroke();
    });
    const glow = c.createRadialGradient(ex, ey, 2, ex, ey, 44);
    glow.addColorStop(0, 'rgba(200,240,255,.85)'); glow.addColorStop(1, 'rgba(200,240,255,0)');
    c.fillStyle = glow; c.beginPath(); c.arc(ex, ey, 44, 0, Math.PI * 2); c.fill();
  }
  // lamp housing
  c.fillStyle = '#2c3846'; rr(c, x - 34, y - 36, 68, 72, 12); c.fill();
  c.strokeStyle = '#7d8fa3'; c.lineWidth = 3; rr(c, x - 34, y - 36, 68, 72, 12); c.stroke();
  const lens = c.createRadialGradient(x, y, 2, x, y, 27);
  lens.addColorStop(0, '#fff6d8'); lens.addColorStop(0.55, '#ffd76e'); lens.addColorStop(1, '#b8862e');
  c.fillStyle = lens; c.beginPath(); c.arc(x, y, 26, 0, Math.PI * 2); c.fill();
  if (S.prismIn) drawItemIcon(c, 'prism', x, y + 2, 19);
  label(c, 'BEACON', x, y + 52, 12, '#93a7bd');
  if (S.prismIn && !S.beamRevealed) label(c, '◀ drag the lamp ▶', x, y + 72, 13, '#aef1ff');
}

function door(c, S, t) {
  const x = 1046, y = 104, w = 196, h = 512;
  c.fillStyle = '#2c1d10'; rr(c, x - 10, y - 10, w + 20, h + 20, 14); c.fill();
  if (S.escaped) {
    const dawn = grad(c, x, y, x, y + h, [[0, '#ffe3a3'], [0.5, '#ffb37a'], [1, '#7fb6c9']]);
    c.fillStyle = dawn; rr(c, x, y, w, h, 10); c.fill();
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(x + w / 2, y + 150, 42, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3d7b96';
    c.beginPath(); c.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 8) c.lineTo(x + px, y + 360 + Math.sin(px * 0.05 + t * 2) * 8);
    c.lineTo(x + w, y + h); c.closePath(); c.fill();
    label(c, 'DAWN', x + w / 2, y + 60, 26, '#7a4a16', 'center', '700');
    return;
  }
  const wood = grad(c, x, y, x + w, y, [[0, '#5d3f24'], [0.5, '#6e4d2c'], [1, '#4a331d']]);
  c.fillStyle = wood; rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = 'rgba(30,18,8,.65)'; c.lineWidth = 3;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x + (w / 4) * i, y + 8); c.lineTo(x + (w / 4) * i, y + h - 8); c.stroke(); }
  c.fillStyle = 'rgba(20,12,5,.5)';
  c.fillRect(x, y + 66, w, 22); c.fillRect(x, y + h - 92, w, 22);
  label(c, 'THE KEEPER’S DOOR', x + w / 2, y + 34, 16, '#e8dcc0', 'center', '700');
  label(c, 'three locks, one dawn', x + w / 2, y + 56, 13, '#cbb27f');
  // key lock
  const kx = x + 48, ky = y + 150;
  c.fillStyle = '#8a6a2f'; rr(c, kx - 30, ky - 38, 60, 76, 10); c.fill();
  c.fillStyle = '#1d1308';
  c.beginPath(); c.arc(kx, ky - 10, 13, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(kx - 7, ky - 2); c.lineTo(kx + 7, ky - 2); c.lineTo(kx + 10, ky + 26); c.lineTo(kx - 10, ky + 26); c.closePath(); c.fill();
  label(c, 'KEY', kx, ky + 56, 12, '#cbb27f');
  lockBadge(c, kx - 34, ky - 42, S.locks.key);
  // keypad mini
  const px = x + 140, py = y + 150;
  c.fillStyle = '#232d38'; rr(c, px - 32, py - 44, 64, 92, 8); c.fill();
  c.strokeStyle = '#7d8fa3'; c.lineWidth = 2.5; rr(c, px - 32, py - 44, 64, 92, 8); c.stroke();
  c.fillStyle = S.locks.code ? '#1d3a26' : '#0e2a1c'; rr(c, px - 24, py - 36, 48, 18, 4); c.fill();
  label(c, S.locks.code ? 'OPEN' : '····', px, py - 26, 13, '#7dffb0');
  for (let r = 0; r < 3; r++) for (let col = 0; col < 3; col++) {
    c.fillStyle = '#3d4a56'; rr(c, px - 24 + col * 17, py - 10 + r * 17, 14, 14, 3); c.fill();
  }
  label(c, 'CODE', px, py + 62, 12, '#cbb27f');
  lockBadge(c, px + 34, py - 46, S.locks.code);
  // dials mini
  const dy = y + 300;
  c.fillStyle = 'rgba(20,12,5,.45)'; rr(c, x + 16, dy - 44, w - 32, 92, 10); c.fill();
  S.dialState.forEach((sym, i) => {
    const dx = x + 48 + i * 50;
    const g = c.createRadialGradient(dx - 8, dy - 12, 4, dx, dy, 30);
    g.addColorStop(0, '#ffe9b0'); g.addColorStop(1, '#a8742a');
    c.fillStyle = g; c.beginPath(); c.arc(dx, dy, 27, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#6e4d16'; c.lineWidth = 3; c.stroke();
    drawSymbol(c, sym, dx, dy, 15, '#4a331d');
  });
  label(c, 'SYMBOLS', x + w / 2, dy + 40, 12, '#cbb27f');
  lockBadge(c, x + 14, dy - 46, S.locks.dials);
  // handle
  const allOpen = S.locks.key && S.locks.code && S.locks.dials;
  c.strokeStyle = allOpen ? '#ffe29a' : '#8a7a5c'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 26, y + 428); c.lineTo(x + 96, y + 428); c.stroke();
  c.fillStyle = '#d8b36a'; c.beginPath(); c.arc(x + 26, y + 428, 11, 0, Math.PI * 2); c.fill();
  label(c, allOpen ? 'PULL!' : 'handle', x + 62, y + 458, 13, allOpen ? '#ffe29a' : '#a08c66');
}

function lockBadge(c, x, y, open) {
  c.fillStyle = open ? '#2e7d4f' : '#8a2f2f';
  c.beginPath(); c.arc(x, y, 13, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#f2e9d4'; c.lineWidth = 2; c.stroke();
  label(c, open ? '✓' : '🔒', x, y + 1, open ? 15 : 11, '#ffffff');
}

export function drawRoom(c, S, t) {
  // wall: curved stone courses
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, '#16233d'], [0.55, '#1d2c47'], [1, '#141d30']]);
  c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,.045)'; c.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    c.beginPath(); c.moveTo(0, 100 + row * 58); c.lineTo(W, 100 + row * 58); c.stroke();
    for (let col = 0; col < 10; col++) {
      const vx = ((col + (row % 2) * 0.5) * 140) % W;
      c.beginPath(); c.moveTo(vx, 100 + row * 58); c.lineTo(vx, 158 + row * 58); c.stroke();
    }
  }
  // floor
  c.fillStyle = grad(c, 0, 556, 0, H, [[0, '#3a2a1a'], [1, '#241708']]);
  c.fillRect(0, 556, W, H - 556);
  c.strokeStyle = 'rgba(0,0,0,.4)';
  for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * 118, 556); c.lineTo(i * 118 - 40, H); c.stroke(); }
  c.fillStyle = '#5d2f35';
  c.beginPath(); c.ellipse(640, 640, 300, 42, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9a35c'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(640, 640, 278, 34, 0, 0, Math.PI * 2); c.stroke();
  // rug gear hiding spot hint
  if (!S.gearRugTaken) {
    c.fillStyle = 'rgba(255,233,176,.16)';
    c.beginPath(); c.ellipse(760, 636, 46, 13, 0, 0, Math.PI * 2); c.fill();
  }
  windowStorm(c, S, t);
  coatStand(c, S);
  bookshelf(c, S);
  bellRack(c, S, t);
  desk(c, S, t);
  painting(c, S, t);
  mechanismCabinet(c, S, t);
  // plant
  c.fillStyle = '#8a4a33';
  c.beginPath(); c.moveTo(972, 556); c.lineTo(1030, 556); c.lineTo(1020, 610); c.lineTo(982, 610); c.closePath(); c.fill();
  c.strokeStyle = '#3f7d4f'; c.lineWidth = 6; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.38 + Math.sin(t * 1.3 + i) * 0.03;
    c.beginPath(); c.moveTo(1001, 558);
    c.quadraticCurveTo(1001 + Math.cos(a) * 34, 558 + Math.sin(a) * 44, 1001 + Math.cos(a) * 58, 558 + Math.sin(a) * 78);
    c.stroke();
  }
  beacon(c, S, t);
  door(c, S, t);
  // dust motes
  c.fillStyle = 'rgba(255,240,200,.35)';
  for (const mote of S.motes) {
    const mx = (mote.x + Math.sin(t * mote.s + mote.p) * 18 + W) % W;
    const my = 110 + ((mote.y + t * 9 * mote.s) % 470);
    c.beginPath(); c.arc(mx, my, mote.r, 0, Math.PI * 2); c.fill();
  }
  // vignette
  const v = c.createRadialGradient(640, 360, 320, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.42)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
  if (S.lightning > 0) {
    c.fillStyle = `rgba(220,235,255,${S.lightning * 0.16})`;
    c.fillRect(0, 0, W, H);
  }
}
