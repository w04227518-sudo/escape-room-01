// The Lighthouse Keeper's Last Night — one room, three locks, one dawn.
// Search the lamp room, repeat the signal bells, bend the beacon beam through
// a prism to read the painting, rebuild the gearworks, and open the door.
import { W, H, rr, label, wrap, drawRoom, drawItemIcon, drawSymbol, drawGear } from './art.js';
import { sfx, startAmbient, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const SYMBOLS = ['wave', 'moon', 'star', 'anchor', 'shell', 'gull'];
const ITEM_NAMES = {
  smallKey: 'SMALL KEY', crank: 'CRANK', note: 'KEEPER’S NOTE', prism: 'PRISM',
  gear: 'GEAR', brassKey: 'BRASS KEY',
};

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot') || '';

let S;
function newGame(seed) {
  const rand = mulberry(seed);
  const code = String(1000 + Math.floor(rand() * 9000));
  const shuffled = [...SYMBOLS].sort(() => rand() - 0.5);
  const dialSymbols = shuffled.slice(0, 3);
  const bellSeq = Array.from({ length: 4 }, () => Math.floor(rand() * 4));
  S = {
    seed, rand, code, dialSymbols, bellSeq,
    dialState: [SYMBOLS[Math.floor(rand() * 6)], SYMBOLS[Math.floor(rand() * 6)], SYMBOLS[Math.floor(rand() * 6)]],
    gearShelf: Math.floor(rand() * 4),
    inventory: [], selected: null, drag: null, hover: null, mouse: { x: 0, y: 0 },
    locks: { key: false, code: false, dials: false },
    coatSearched: false, drawerOpen: false, drawerLooted: false, noteRead: false,
    crankIn: false, bellsHeard: false, bellProgress: 0, bellGlow: -1, bellGlowUntil: 0,
    cabinetOpen: false, prismTaken: false, prismIn: false,
    beamOffset: 0.55, beamRevealed: false, beamDrag: false,
    gearBookTaken: false, gearPlantTaken: false, gearRugTaken: false, gearsPlaced: 0,
    compartmentOpen: false, brassKeyTaken: false,
    panel: null, keypadEntry: '',
    timeLeft: 12 * 60, startedAt: performance.now(), lastProgressAt: performance.now(),
    hintsUsed: 0, escaped: false, failed: false, escapeTime: 0,
    message: 'Storm-locked in the lamp room. Three locks on the keeper’s door — a brass key, a code, and symbol dials. Search the room.',
    messageUntil: performance.now() + 9000,
    achievements: [], toast: null,
    lightning: 0, nextLightning: performance.now() + 6000 + rand() * 9000,
    rain: Array.from({ length: 46 }, () => ({ x: rand() * 196, y: rand() * 330 })),
    motes: Array.from({ length: 36 }, () => ({ x: rand() * W, y: rand() * 470, r: 1 + rand() * 1.8, s: 0.4 + rand(), p: rand() * 6 })),
  };
  if (S.dialState.join() === dialSymbols.join()) S.dialState[0] = SYMBOLS[(SYMBOLS.indexOf(S.dialState[0]) + 1) % 6];
  return S;
}

function say(text, ms = 5200) {
  S.message = text;
  S.messageUntil = performance.now() + ms;
  document.getElementById('status').textContent = text;
}
function progress() { S.lastProgressAt = performance.now(); }
function award(name) {
  if (S.achievements.includes(name)) return;
  S.achievements.push(name);
  S.toast = { text: `★ ${name}`, until: performance.now() + 3400 };
}
function give(item) {
  S.inventory.push(item);
  sfx.pickup();
  progress();
}
function take(item) {
  const i = S.inventory.indexOf(item);
  if (i >= 0) S.inventory.splice(i, 1);
  if (S.selected === item) S.selected = null;
}
function has(item) { return S.inventory.includes(item); }
function gearCount() { return S.inventory.filter((i) => i === 'gear').length; }

function objective() {
  if (S.escaped) return 'Dawn. The light held.';
  if (S.locks.key && S.locks.code && S.locks.dials) return 'All three locks are open. Pull the handle!';
  if (!S.coatSearched) return 'Search the room. Something small must open something else.';
  if (!S.drawerOpen) return 'A small key, a locked drawer. They belong together.';
  if (!S.crankIn && !S.bellsHeard) return 'The gramophone is missing its crank. Wind it and listen.';
  if (!S.cabinetOpen) return 'Repeat the four signal bells exactly as the gramophone played them.';
  if (!S.prismIn) return 'A prism for the beacon. Fit it into the lamp.';
  if (!S.beamRevealed) return 'Drag the lamp. Bend the beam onto the painting.';
  if (S.gearsPlaced < 3) return 'You know the code and symbols. The gearworks still want three gears.';
  if (!S.locks.key) return 'The brass key is yours. Open the key lock.';
  return 'Finish the locks on the keeper’s door.';
}

function hint() {
  const now = performance.now();
  if (now - S.lastProgressAt < 20000 && !shot) {
    say('Keep looking — a hint unlocks after 20 seconds without progress.');
    return;
  }
  S.hintsUsed++;
  S.timeLeft = Math.max(1, S.timeLeft - 30);
  S.lastProgressAt = now;
  const hints = [
    [!S.coatSearched, 'The oilskin coat by the window has a pocket worth checking.'],
    [!S.drawerOpen, 'Drag the small key onto the desk drawer — or select it, then click the drawer.'],
    [!S.crankIn && !S.bellsHeard, 'Fit the crank into the gramophone on the desk, then click it to listen.'],
    [!S.cabinetOpen, 'Click the signal bells in the order the gramophone played. Click the gramophone to hear it again.'],
    [!S.prismIn, 'The cabinet under the painting holds a prism. Drag it onto the beacon lamp.'],
    [!S.beamRevealed, 'Drag the beacon lamp left and right until the rainbow beam lands on the painting.'],
    [!S.gearBookTaken, 'One book on the shelf leans crooked. Something is hidden behind it.'],
    [!S.gearPlantTaken, 'Check the plant pot by the door. Keepers hide things in soil.'],
    [!S.gearRugTaken, 'The rug bulges near the desk. Look underneath.'],
    [S.gearsPlaced < 3, 'Open the gearworks cabinet and place all three gears.'],
    [!S.locks.code, 'The painting showed a four-digit code. Enter it on the door keypad.'],
    [!S.locks.dials, 'Set the three symbol dials to the symbols the painting showed, left to right.'],
    [!S.locks.key, 'Use the brass key on the key lock.'],
  ];
  const found = hints.find(([cond]) => cond);
  say(found ? `Hint (−30s): ${found[1]}` : 'Pull the handle. Dawn is waiting.', 8000);
  sfx.click();
}

// ---------- hotspots ----------
const HOTSPOTS = [
  { id: 'window', x: 42, y: 112, w: 196, h: 330, name: 'Storm window' },
  { id: 'coat', x: 238, y: 170, w: 110, h: 330, name: 'Oilskin coat' },
  { id: 'shelf', x: 348, y: 128, w: 158, h: 412, name: 'Bookshelf' },
  { id: 'bells', x: 526, y: 234, w: 248, h: 96, name: 'Signal bells' },
  { id: 'gramophone', x: 540, y: 320, w: 175, h: 160, name: 'Gramophone' },
  { id: 'drawer', x: 548, y: 500, w: 170, h: 90, name: 'Desk drawer' },
  { id: 'beacon', x: 632, y: 104, w: 92, h: 110, name: 'Beacon lamp' },
  { id: 'painting', x: 838, y: 128, w: 188, h: 216, name: '“The Last Light”' },
  { id: 'plant', x: 968, y: 492, w: 66, h: 124, name: 'Plant pot' },
  { id: 'gearworks', x: 848, y: 386, w: 168, h: 168, name: 'Gearworks' },
  { id: 'rug', x: 700, y: 612, w: 130, h: 48, name: 'Rug' },
  { id: 'keylock', x: 1062, y: 208, w: 66, h: 96, name: 'Key lock' },
  { id: 'keypad', x: 1152, y: 202, w: 70, h: 104, name: 'Door keypad' },
  { id: 'dials', x: 1058, y: 356, w: 176, h: 96, name: 'Symbol dials' },
  { id: 'handle', x: 1062, y: 512, w: 110, h: 52, name: 'Door handle' },
];
const inRect = (mx, my, r) => mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;

function playBells() {
  S.bellsHeard = true;
  S.bellProgress = 0;
  S.bellSeq.forEach((bell, i) => {
    setTimeout(() => {
      sfx.bell(bell);
      S.bellGlow = bell;
      S.bellGlowUntil = performance.now() / 1000 + 0.55;
    }, 450 + i * 650);
  });
  say('The gramophone plays four signal bells. Remember the order…', 4200);
  progress();
}

function useItemOn(item, target) {
  if (item === 'smallKey' && target === 'drawer' && !S.drawerOpen) {
    S.drawerOpen = true; take('smallKey'); sfx.drawer(); sfx.unlock();
    say('The small key turns. Inside: a crank and the keeper’s note. Click the drawer to take them.');
    progress(); return true;
  }
  if (item === 'crank' && target === 'gramophone' && !S.crankIn) {
    S.crankIn = true; take('crank'); sfx.gear();
    say('Crank fitted. Click the gramophone to wind it.');
    progress(); return true;
  }
  if (item === 'prism' && target === 'beacon' && !S.prismIn) {
    S.prismIn = true; S.prismTaken = true; take('prism'); sfx.beam();
    say('The prism splits the beacon into a rainbow beam. Drag the lamp to aim it at the painting.');
    progress(); return true;
  }
  if (item === 'brassKey' && target === 'keylock' && !S.locks.key) {
    S.locks.key = true; take('brassKey'); sfx.unlock();
    say('The brass key turns with a deep clunk. One lock open.');
    award('First Lock'); progress(); return true;
  }
  if (item === 'gear' && target === 'gearworks') { S.panel = 'gears'; return true; }
  if (item === 'note') { S.panel = 'note'; return true; }
  return false;
}

function clickHotspot(id) {
  const sel = S.selected;
  if (sel && useItemOn(sel, id)) { S.selected = null; return; }
  switch (id) {
    case 'window':
      sfx.thunder();
      say('Rain hammers the glass. Below, the sea is trying to climb the tower.');
      break;
    case 'coat':
      if (!S.coatSearched) {
        S.coatSearched = true; give('smallKey');
        say('In the oilskin pocket: a small key, still warm from the keeper’s hand.');
      } else say('Salt, lint, and a button. Nothing else.');
      break;
    case 'shelf':
      if (!S.gearBookTaken) {
        S.gearBookTaken = true; give('gear');
        say('Behind the crooked book: a brass gear, oiled and ready.');
      } else say('Tide tables, wreck logs, and one very dull book about knots.');
      break;
    case 'plant':
      if (!S.gearPlantTaken) {
        S.gearPlantTaken = true; give('gear');
        say('Buried in the plant pot: a second brass gear.');
      } else say('The plant has survived worse nights than this.');
      break;
    case 'rug':
      if (!S.gearRugTaken) {
        S.gearRugTaken = true; give('gear');
        say('Under the rug’s bulge: a third brass gear.');
      } else say('Just floorboards and old salt stains.');
      break;
    case 'drawer':
      if (!S.drawerOpen) {
        if (has('smallKey')) useItemOn('smallKey', 'drawer');
        else { sfx.locked(); say('Locked. The keyhole is small and brass-rimmed.'); }
      } else if (!S.drawerLooted) {
        S.drawerLooted = true; give('crank'); give('note');
        say('Taken: a crank and the keeper’s note. Click the note in your inventory to read it.');
      } else say('Empty but for pencil shavings.');
      break;
    case 'gramophone':
      if (!S.crankIn) {
        if (has('crank')) useItemOn('crank', 'gramophone');
        else { sfx.locked(); say('A gramophone with no crank. It cannot sing yet.'); }
      } else playBells();
      break;
    case 'bells':
      say(S.cabinetOpen ? 'The bells rest. The cabinet below the painting stands open.'
        : S.bellsHeard ? 'Click each bell in the order you heard. A wrong bell restarts the sequence.'
        : 'Four signal bells, A to D. Something must teach you their order.');
      break;
    case 'beacon':
      if (!S.prismIn) {
        if (has('prism')) useItemOn('prism', 'beacon');
        else say('The beacon lens is bare. It wants something to bend its light.');
      } else if (!S.beamRevealed) say('Drag the lamp left or right. Land the rainbow on the painting.');
      else say('The beam holds on the painting, and the painting remembers.');
      break;
    case 'painting':
      say(S.beamRevealed
        ? `In prism light the painting shows ${S.code} and three symbols. The door will want both.`
        : '“The Last Light.” The varnish glints oddly, as if something hides under it.');
      break;
    case 'gearworks':
      if (S.compartmentOpen && !S.brassKeyTaken) {
        S.brassKeyTaken = true; give('brassKey'); sfx.unlock();
        say('The compartment springs open: the brass key.');
        award('Gearwright');
      } else if (S.cabinetOpen && !S.prismTaken) {
        S.prismTaken = true; give('prism');
        say('Inside the cabinet: a cut-glass prism, cold as sea ice.');
      } else S.panel = 'gears';
      break;
    case 'keylock':
      if (S.locks.key) say('Open. The key lock hangs loose.');
      else if (has('brassKey')) useItemOn('brassKey', 'keylock');
      else { sfx.locked(); say('A heavy key lock. It wants a brass key.'); }
      break;
    case 'keypad':
      if (S.locks.code) say('The keypad glows green. Open.');
      else { S.panel = 'keypad'; S.keypadEntry = ''; sfx.click(); }
      break;
    case 'dials':
      if (S.locks.dials) say('The dials sit true. Open.');
      else { S.panel = 'dials'; sfx.click(); }
      break;
    case 'handle':
      if (S.locks.key && S.locks.code && S.locks.dials) escape();
      else { sfx.locked(); say('The handle barely moves. Three locks still hold the door.'); }
      break;
  }
}

function clickBell(i) {
  sfx.bell(i);
  S.bellGlow = i;
  S.bellGlowUntil = performance.now() / 1000 + 0.55;
  if (S.cabinetOpen) return;
  if (!S.bellsHeard) { say('The bells ring, but you do not know the signal yet.'); return; }
  if (S.bellSeq[S.bellProgress] === i) {
    S.bellProgress++;
    if (S.bellProgress >= S.bellSeq.length) {
      S.cabinetOpen = true; sfx.unlock(); sfx.chime();
      say('The four bells answer true — a cabinet clicks open under the painting. Click the gearworks.');
      award('Bell Listener'); progress();
    } else say(`Bell ${'ABCD'[i]}. ${S.bellProgress} of 4…`, 1800);
  } else {
    S.bellProgress = 0; sfx.wrong();
    say('Wrong bell. The sequence resets. Wind the gramophone to hear it again.');
  }
}

function escape() {
  S.escaped = true;
  S.escapeTime = 12 * 60 - S.timeLeft;
  sfx.escape(); sfx.creak();
  award('Dawn Keeper');
  if (S.hintsUsed === 0) award('No Hints');
  if (S.escapeTime < 360) award('Swift Keeper');
  say('The door swings open on a washed-clean dawn. The light held. You held.', 12000);
}

// ---------- panels ----------
function panelBox(w = 560, h = 470) {
  const x = (W - w) / 2, y = (H - h) / 2 + 16;
  ctx.fillStyle = 'rgba(5,8,16,.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#182238';
  rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 2.5; rr(ctx, x, y, w, h, 18); ctx.stroke();
  return { x, y, w, h };
}
function button(x, y, w, h, text, opts = {}) {
  ctx.fillStyle = opts.fill || '#24334f';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = opts.stroke || '#5d7194'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 10); ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 1, opts.size || 20, opts.color || '#f2e9d4', 'center', '700');
  return { x, y, w, h };
}

let panelButtons = [];
function drawPanel(t) {
  panelButtons = [];
  if (!S.panel) return;
  if (S.panel === 'note') {
    const b = panelBox(520, 430);
    ctx.fillStyle = '#f0e3c2'; rr(ctx, b.x + 36, b.y + 30, b.w - 72, b.h - 120, 8); ctx.fill();
    label(ctx, 'KEEPER’S NOTE', W / 2, b.y + 72, 24, '#5d4326', 'center', '700');
    const lines = [
      'If the storm locks you in,',
      'do as I do every night:',
      '',
      'Wind the gramophone. Answer its bells.',
      'Bend the beacon through the prism —',
      'the painting remembers what varnish hides.',
      '',
      'Three gears turn the gearworks.',
      'Book, soil, and rug keep one each.',
      '',
      '— E. Vane, keeper',
    ];
    lines.forEach((l, i) => label(ctx, l, W / 2, b.y + 116 + i * 27, 19, '#4a3421'));
    S.noteRead = true;
    panelButtons.push({ ...button(W / 2 - 90, b.y + b.h - 68, 180, 46, 'STEP BACK'), act: 'close' });
  } else if (S.panel === 'keypad') {
    const b = panelBox(480, 540);
    label(ctx, '⌨  DOOR KEYPAD', W / 2, b.y + 46, 28, '#f4c95d', 'center', '700');
    wrap(ctx, '“The painting remembers the number.” Four digits.', W / 2, b.y + 86, 420, 26, 17, '#cbb27f');
    ctx.fillStyle = '#0e2a1c'; rr(ctx, b.x + 50, b.y + 112, b.w - 100, 62, 10); ctx.fill();
    ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 2.5; rr(ctx, b.x + 50, b.y + 112, b.w - 100, 62, 10); ctx.stroke();
    const shown = (S.keypadEntry + '____').slice(0, 4).split('').join(' ');
    label(ctx, shown, W / 2, b.y + 144, 40, '#7dffb0', 'center', '700');
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    keys.forEach((k, i) => {
      const kx = b.x + 92 + (i % 3) * 104, ky = b.y + 196 + Math.floor(i / 3) * 66;
      panelButtons.push({ ...button(kx, ky, 88, 54, k, { size: 24 }), act: `key:${k}` });
    });
    panelButtons.push({ ...button(W / 2 - 90, b.y + b.h - 62, 180, 44, 'STEP BACK'), act: 'close' });
  } else if (S.panel === 'dials') {
    const b = panelBox(600, 440);
    label(ctx, 'SYMBOL DIALS', W / 2, b.y + 50, 30, '#f4c95d', 'center', '700');
    wrap(ctx, 'Click a dial to turn it. The painting showed three symbols, left to right.', W / 2, b.y + 92, 500, 26, 17, '#cbb27f');
    S.dialState.forEach((sym, i) => {
      const dx = W / 2 - 150 + i * 150, dy = b.y + 215;
      const g = ctx.createRadialGradient(dx - 18, dy - 24, 8, dx, dy, 72);
      g.addColorStop(0, '#ffe9b0'); g.addColorStop(1, '#a8742a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, dy, 68, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6e4d16'; ctx.lineWidth = 4; ctx.stroke();
      drawSymbol(ctx, sym, dx, dy, 36, '#4a331d');
      label(ctx, '▲ turn', dx, dy + 92, 15, '#93a7bd');
      panelButtons.push({ x: dx - 70, y: dy - 70, w: 140, h: 150, act: `dial:${i}` });
    });
    panelButtons.push({ ...button(W / 2 - 90, b.y + b.h - 68, 180, 46, 'STEP BACK'), act: 'close' });
  } else if (S.panel === 'gears') {
    const b = panelBox(600, 480);
    label(ctx, '⚙  GEARWORKS', W / 2, b.y + 48, 30, '#f4c95d', 'center', '700');
    wrap(ctx, S.compartmentOpen
      ? 'The gears turn together. The compartment below stands open.'
      : `Three gears turn the keeper’s mechanism. Placed ${S.gearsPlaced} of 3 — you carry ${gearCount()}. Click a slot to place a gear.`,
      W / 2, b.y + 92, 520, 26, 17, '#cbb27f');
    const slots = [[W / 2 - 130, b.y + 215], [W / 2 + 30, b.y + 195], [W / 2 - 50, b.y + 320]];
    slots.forEach(([sx, sy], i) => {
      ctx.fillStyle = '#101826'; ctx.beginPath(); ctx.arc(sx, sy, 62, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5d7194'; ctx.lineWidth = 3; ctx.stroke();
      if (S.gearsPlaced > i) drawGear(ctx, sx, sy, 50, S.gearsPlaced >= 3 ? t * 1.6 + i : i * 0.5, '#d8b36a');
      else label(ctx, '?', sx, sy, 40, '#5d7194');
      panelButtons.push({ x: sx - 64, y: sy - 64, w: 128, h: 128, act: `gear:${i}` });
    });
    panelButtons.push({ ...button(W / 2 - 90, b.y + b.h - 68, 180, 46, 'STEP BACK'), act: 'close' });
  }
}

function panelAction(act) {
  if (act === 'close') { S.panel = null; sfx.click(); return; }
  if (act.startsWith('key:')) {
    const k = act.slice(4);
    if (k === 'C') S.keypadEntry = '';
    else if (k === '⌫') S.keypadEntry = S.keypadEntry.slice(0, -1);
    else if (S.keypadEntry.length < 4) {
      S.keypadEntry += k;
      sfx.click();
      if (S.keypadEntry.length === 4) {
        if (S.keypadEntry === S.code) {
          S.locks.code = true; S.panel = null; sfx.unlock(); sfx.chime();
          say('The keypad glows green. The code lock is open.');
          award('Codebreaker'); progress();
        } else {
          sfx.wrong();
          say('Wrong code. The keypad buzzes and clears.');
          S.keypadEntry = '';
        }
      }
    }
    return;
  }
  if (act.startsWith('dial:')) {
    const i = Number(act.slice(5));
    const next = SYMBOLS[(SYMBOLS.indexOf(S.dialState[i]) + 1) % SYMBOLS.length];
    S.dialState[i] = next;
    sfx.gear();
    if (S.dialState.join() === S.dialSymbols.join()) {
      S.locks.dials = true; S.panel = null; sfx.unlock(); sfx.chime();
      say('The three dials settle with a soft chime. The symbol lock is open.');
      award('Symbol Reader'); progress();
    }
    return;
  }
  if (act.startsWith('gear:')) {
    const i = Number(act.slice(5));
    if (S.gearsPlaced > i) { say('That gear already sits true.'); return; }
    if (gearCount() === 0) {
      sfx.locked();
      say('You carry no gear. Book, soil, and rug keep one each.');
      return;
    }
    take('gear');
    S.gearsPlaced++;
    sfx.gear();
    progress();
    if (S.gearsPlaced >= 3) {
      S.compartmentOpen = true; sfx.unlock(); sfx.chime();
      say('All three gears mesh and turn — a compartment springs open below. Step back and take what is inside.');
    } else say(`Gear seated. ${S.gearsPlaced} of 3.`);
  }
}

// ---------- HUD ----------
function fmt(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}
let hudButtons = [];
function drawHUD(t) {
  hudButtons = [];
  ctx.fillStyle = 'rgba(8,12,24,.88)';
  ctx.fillRect(0, 0, W, 66);
  ctx.strokeStyle = 'rgba(201,163,92,.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, 66); ctx.lineTo(W, 66); ctx.stroke();
  label(ctx, 'THE LIGHTHOUSE KEEPER’S LAST NIGHT', 18, 26, 21, '#f4e3b2', 'left', '700');
  label(ctx, 'ESCAPE ROOM · ONE ROOM · THREE LOCKS', 18, 50, 11, '#93a7bd', 'left');
  // timer
  const urgent = S.timeLeft < 120 && !S.escaped;
  ctx.fillStyle = urgent && Math.sin(t * 6) > 0 ? '#5d1f1f' : '#101826';
  rr(ctx, 520, 10, 118, 46, 10); ctx.fill();
  ctx.strokeStyle = urgent ? '#ff8a7a' : '#c9a35c'; ctx.lineWidth = 2; rr(ctx, 520, 10, 118, 46, 10); ctx.stroke();
  label(ctx, fmt(S.timeLeft), 579, 34, 30, urgent ? '#ffb0a0' : '#f4c95d', 'center', '700');
  // lock pills
  const pills = [['BRASS KEY', S.locks.key], ['KEYPAD', S.locks.code], ['SYMBOL DIALS', S.locks.dials]];
  pills.forEach(([name, open], i) => {
    const x = 656 + i * 132;
    ctx.fillStyle = open ? 'rgba(46,125,79,.85)' : 'rgba(36,51,79,.9)';
    rr(ctx, x, 14, 124, 38, 19); ctx.fill();
    ctx.strokeStyle = open ? '#7dffb0' : '#5d7194'; ctx.lineWidth = 1.8; rr(ctx, x, 14, 124, 38, 19); ctx.stroke();
    label(ctx, `${open ? '✓' : '🔒'} ${name}`, x + 62, 34, 13, '#f2e9d4', 'center', '700');
  });
  hudButtons.push({ ...button(1062, 12, 86, 42, '💡 HINT', { size: 15 }), act: 'hint' });
  hudButtons.push({ ...button(1156, 12, 46, 42, isMuted() ? '🔇' : '🔊', { size: 17 }), act: 'mute' });
  hudButtons.push({ ...button(1210, 12, 58, 42, '↻ NEW', { size: 13 }), act: 'new' });
  // objective
  label(ctx, `◎ ${objective()}`, 18, 84, 16, '#d9e6f5', 'left', '600');
  if (S.achievements.length) {
    label(ctx, S.achievements.map((a) => `★ ${a}`).join('   '), W - 18, 84, 13, '#f4c95d', 'right');
  }
  // inventory
  label(ctx, 'INVENTORY', 18, 622, 11, '#93a7bd', 'left', '700');
  for (let i = 0; i < 7; i++) {
    const x = 18 + i * 84, y = 632;
    const item = S.inventory[i];
    ctx.fillStyle = item && S.selected === item ? 'rgba(201,163,92,.32)' : 'rgba(16,24,38,.88)';
    rr(ctx, x, y, 76, 76, 12); ctx.fill();
    ctx.strokeStyle = item && S.selected === item ? '#f4c95d' : '#43597a';
    ctx.lineWidth = item && S.selected === item ? 3 : 1.8;
    rr(ctx, x, y, 76, 76, 12); ctx.stroke();
    if (item) {
      if (!(S.drag && S.drag.item === item && S.drag.index === i)) drawItemIcon(ctx, item, x + 38, y + 30, 24);
      label(ctx, ITEM_NAMES[item], x + 38, y + 64, 10.5, '#e8dcc0', 'center', '700');
    } else label(ctx, '·', x + 38, y + 38, 18, '#43597a');
  }
  label(ctx, 'Drag an item onto where it belongs — or click to select, then click the spot.', W - 18, 692, 13, '#93a7bd', 'right');
  // message
  if (performance.now() < S.messageUntil && !S.panel && !S.escaped && !S.failed) {
    const w = 720, x = (W - w) / 2, y = 548;
    ctx.fillStyle = 'rgba(10,16,30,.92)';
    rr(ctx, x, y, w, 66, 14); ctx.fill();
    ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 1.8; rr(ctx, x, y, w, 66, 14); ctx.stroke();
    wrap(ctx, S.message, W / 2, y + 33, w - 44, 24, 18, '#f2e9d4');
  }
  // hover tooltip
  if (S.hover && !S.panel && !S.escaped) {
    const name = S.hover.name;
    ctx.font = '600 14px Georgia, serif';
    const w = ctx.measureText(name).width + 26;
    const x = Math.min(W - w - 8, S.mouse.x + 16), y = Math.max(74, S.mouse.y - 38);
    ctx.fillStyle = 'rgba(10,16,30,.92)'; rr(ctx, x, y, w, 30, 8); ctx.fill();
    ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 1.4; rr(ctx, x, y, w, 30, 8); ctx.stroke();
    label(ctx, name, x + w / 2, y + 16, 14, '#f4e3b2');
  }
  // achievement toast
  if (S.toast && performance.now() < S.toast.until) {
    ctx.fillStyle = 'rgba(46,36,12,.94)';
    rr(ctx, W / 2 - 170, 100, 340, 44, 12); ctx.fill();
    ctx.strokeStyle = '#f4c95d'; ctx.lineWidth = 2; rr(ctx, W / 2 - 170, 100, 340, 44, 12); ctx.stroke();
    label(ctx, S.toast.text, W / 2, 123, 19, '#ffe29a', 'center', '700');
  }
  // dragged item follows cursor
  if (S.drag && S.drag.moved) drawItemIcon(ctx, S.drag.item, S.mouse.x, S.mouse.y, 30);
}

function drawEnd(t) {
  if (!S.escaped && !S.failed) return;
  const b = panelBox(620, 400);
  if (S.escaped) {
    label(ctx, '🌅  DAWN — YOU ESCAPED', W / 2, b.y + 62, 34, '#f4c95d', 'center', '700');
    const stars = S.hintsUsed === 0 && S.escapeTime < 420 ? 3 : S.hintsUsed <= 2 ? 2 : 1;
    label(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), W / 2, b.y + 116, 44, '#ffe29a');
    wrap(ctx, `Out in ${fmt(S.escapeTime)} with ${S.hintsUsed} hint${S.hintsUsed === 1 ? '' : 's'}. The storm breaks, the sea calms, and somewhere below a kettle is already on.`, W / 2, b.y + 176, 520, 28, 19);
    if (S.achievements.length) label(ctx, S.achievements.map((a) => `★ ${a}`).join('   '), W / 2, b.y + 248, 16, '#f4c95d');
  } else {
    label(ctx, '🌊  THE LIGHT GOES OUT', W / 2, b.y + 62, 32, '#ff9a8a', 'center', '700');
    wrap(ctx, 'Twelve minutes gone. The storm takes the lamp, and the keeper’s door keeps its secrets — this time.', W / 2, b.y + 150, 520, 28, 19);
  }
  panelButtons.push({ ...button(W / 2 - 130, b.y + b.h - 84, 260, 54, '↻  NEW NIGHT (NEW SEED)', { size: 17 }), act: 'new' });
}

// ---------- input ----------
function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * W,
    y: ((e.clientY - rect.top) / rect.height) * H,
  };
}
function inventoryAt(mx, my) {
  for (let i = 0; i < 7; i++) {
    const x = 18 + i * 84, y = 632;
    if (mx >= x && mx <= x + 76 && my >= y && my <= y + 76) return i;
  }
  return -1;
}
function hotspotAt(mx, my) {
  // bells are inside their rack; check individual bells first
  for (let i = 0; i < 4; i++) {
    const bx = 568 + i * 56;
    if (mx >= bx - 26 && mx <= bx + 26 && my >= 258 && my <= 330) return { id: `bell:${i}`, name: `Signal bell ${'ABCD'[i]}` };
  }
  return HOTSPOTS.find((h) => inRect(mx, my, h)) || null;
}

canvas.addEventListener('pointermove', (e) => {
  const p = toGame(e);
  S.mouse = p;
  if (S.beamDrag && S.prismIn && !S.beamRevealed) {
    S.beamOffset = Math.max(-0.75, Math.min(0.75, (p.x - 678) / 420 - 0.42));
    checkBeam();
  }
  if (S.drag && Math.hypot(p.x - S.drag.startX, p.y - S.drag.startY) > 7) S.drag.moved = true;
  S.hover = S.panel ? null : hotspotAt(p.x, p.y);
});
canvas.addEventListener('pointerdown', (e) => {
  startAmbient();
  const p = toGame(e);
  S.mouse = p;
  if (S.escaped || S.failed) {
    const btn = panelButtons.find((b) => inRect(p.x, p.y, b));
    if (btn && btn.act === 'new') restart();
    return;
  }
  if (S.panel) {
    const btn = panelButtons.find((b) => inRect(p.x, p.y, b));
    if (btn) panelAction(btn.act);
    return;
  }
  const hud = hudButtons.find((b) => inRect(p.x, p.y, b));
  if (hud) {
    if (hud.act === 'hint') hint();
    else if (hud.act === 'mute') { setMuted(!isMuted()); sfx.click(); }
    else if (hud.act === 'new') restart();
    return;
  }
  const inv = inventoryAt(p.x, p.y);
  if (inv >= 0 && S.inventory[inv]) {
    S.drag = { item: S.inventory[inv], index: inv, startX: p.x, startY: p.y, moved: false };
    return;
  }
  const hot = hotspotAt(p.x, p.y);
  if (hot && hot.id === 'beacon' && S.prismIn && !S.beamRevealed && !S.selected) {
    S.beamDrag = true;
    return;
  }
  if (hot) {
    if (hot.id.startsWith('bell:')) clickBell(Number(hot.id.slice(5)));
    else clickHotspot(hot.id);
  } else S.selected = null;
});
canvas.addEventListener('pointerup', (e) => {
  const p = toGame(e);
  if (S.beamDrag) { S.beamDrag = false; return; }
  if (!S.drag) return;
  const drag = S.drag;
  S.drag = null;
  if (!drag.moved) {
    if (drag.item === 'note') { S.panel = 'note'; sfx.click(); return; }
    S.selected = S.selected === drag.item ? null : drag.item;
    sfx.click();
    if (S.selected) say(`${ITEM_NAMES[drag.item]} selected. Click where it belongs — or drag it there.`, 3000);
    return;
  }
  const hot = hotspotAt(p.x, p.y);
  if (hot && useItemOn(drag.item, hot.id)) { S.selected = null; return; }
  if (drag.item === 'note') { S.panel = 'note'; return; }
  say(`The ${ITEM_NAMES[drag.item].toLowerCase()} does not belong there.`, 2600);
  sfx.locked();
});
window.addEventListener('keydown', (e) => {
  if (S.panel === 'keypad') {
    if (/^[0-9]$/.test(e.key)) panelAction(`key:${e.key}`);
    else if (e.key === 'Backspace') panelAction('key:⌫');
    else if (e.key === 'Escape') S.panel = null;
  } else if (e.key === 'Escape') S.panel = null;
  else if (e.key.toLowerCase() === 'h') hint();
});

function checkBeam() {
  if (S.beamRevealed || !S.prismIn) return;
  if (Math.abs(S.beamOffset) < 0.055) {
    S.beamOffset = 0;
    S.beamRevealed = true;
    sfx.beam(); sfx.chime();
    say(`The rainbow lands on the painting — glowing digits ${S.code} and three symbols burn through the varnish!`);
    award('Prism Light');
    progress();
  }
}

function restart() {
  const seed = Math.floor(Math.random() * 1e9);
  newGame(seed);
  say('A new night, a new storm. The locks have changed their secrets.');
  sfx.creak();
}

// ---------- staged screenshots ----------
function stageShot() {
  const seed = Number(params.get('seed') || 7);
  newGame(seed);
  if (shot === 'room') {
    S.messageUntil = performance.now() + 60000;
  } else if (shot === 'beam') {
    S.coatSearched = true; S.drawerOpen = true; S.drawerLooted = true;
    S.crankIn = true; S.bellsHeard = true; S.cabinetOpen = true;
    S.prismIn = true; S.prismTaken = true; S.beamOffset = 0; S.beamRevealed = true;
    S.inventory = ['note', 'gear'];
    S.timeLeft = 8 * 60 + 42;
    say(`The rainbow lands on the painting — glowing digits ${S.code} and three symbols burn through the varnish!`, 60000);
  } else if (shot === 'gears') {
    S.coatSearched = true; S.drawerOpen = true; S.drawerLooted = true;
    S.crankIn = true; S.bellsHeard = true; S.cabinetOpen = true;
    S.prismIn = true; S.beamRevealed = true; S.beamOffset = 0;
    S.gearBookTaken = true; S.gearPlantTaken = true;
    S.gearsPlaced = 2; S.inventory = ['note', 'gear'];
    S.locks.code = true;
    S.timeLeft = 5 * 60 + 17;
    S.panel = 'gears';
  } else if (shot === 'escaped') {
    S.coatSearched = true; S.drawerOpen = true; S.drawerLooted = true;
    S.crankIn = true; S.cabinetOpen = true; S.prismIn = true; S.beamRevealed = true;
    S.gearsPlaced = 3; S.compartmentOpen = true; S.brassKeyTaken = true;
    S.locks = { key: true, code: true, dials: true };
    S.inventory = ['note'];
    S.timeLeft = 4 * 60 + 8;
    S.escaped = true;
    S.escapeTime = 12 * 60 - S.timeLeft;
    S.achievements = ['Bell Listener', 'Prism Light', 'Gearwright', 'Dawn Keeper'];
  }
}

if (shot) stageShot();
else newGame(Math.floor(Math.random() * 1e9));

// hooks for automated playthrough verification
window.__escape = {
  get state() { return S; },
  hotspots: HOTSPOTS,
  clickHotspot, clickBell, panelAction, useItemOn,
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (!S.escaped && !S.failed && !shot) {
    S.timeLeft -= dt;
    if (S.timeLeft <= 0) {
      S.timeLeft = 0; S.failed = true; sfx.fail();
      say('The light goes out. The storm wins this night.', 12000);
    }
  }
  if (now > S.nextLightning && !S.escaped) {
    S.lightning = 1;
    S.nextLightning = now + 7000 + Math.random() * 12000;
    setTimeout(() => sfx.thunder(), 350);
  }
  S.lightning = Math.max(0, S.lightning - dt * 3.2);
  drawRoom(ctx, S, t);
  drawHUD(t);
  drawPanel(t);
  drawEnd(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
