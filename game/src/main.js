// The Clockmaker's Vault — game logic: state, clicks, locks, timer, hints.
import { drawRoom, hotspotAt } from './room.js';
import {
  dealRoom, freshState, objective, nextHint, noteText, starRating,
  formatTime, locksOpen, ITEMS, SYMBOLS, TIME_LIMIT,
} from './puzzles.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $ = id => document.getElementById(id);
const canvas = $('room');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

let state = null;
let hoverId = null;
let keypadEntry = '';
let dialDraft = [0, 1, 2];
let lastTickSecond = -1;

function newGame(seed) {
  state = freshState(dealRoom(seed));
  keypadEntry = '';
  dialDraft = [...state.dialPos];
  lastTickSecond = -1;
  renderInventory();
  updateHud();
  say('Locked in. The door has three locks — and the room has opinions about all of them.');
}

function say(msg) { $('message').textContent = msg; }
function progress() { state.lastProgressAt = state.elapsed; }

function give(item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  renderInventory();
  sfx.pickup();
}
function take(item) {
  state.inventory = state.inventory.filter(i => i !== item);
  if (state.selected === item) state.selected = null;
  renderInventory();
}

function renderInventory() {
  const slots = $('slots');
  slots.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const item = state.inventory[i];
    const div = document.createElement('div');
    div.className = 'slot' + (item ? '' : ' empty') + (item && state.selected === item ? ' selected' : '');
    if (item) {
      div.innerHTML = `<div class="icon">${ITEMS[item].icon}</div><div class="name">${ITEMS[item].name}</div>`;
      div.title = ITEMS[item].name;
      div.onclick = () => {
        state.selected = state.selected === item ? null : item;
        sfx.click();
        renderInventory();
        if (state.selected) say(`${ITEMS[item].name} in hand. Click where to use it.`);
      };
    } else {
      div.innerHTML = '<div class="icon" style="opacity:.25">·</div><div class="name">EMPTY</div>';
    }
    slots.appendChild(div);
  }
}

function updateHud() {
  $('timer').textContent = formatTime(state.timeLeft);
  $('timer').classList.toggle('low', state.timeLeft <= 120 && !state.over);
  $('objective').textContent = state.started ? '🎯 ' + objective(state) : '';
  const chips = [['chip-key', state.locks.key, 'BRASS KEY'], ['chip-code', state.locks.code, 'KEYPAD'], ['chip-dial', state.locks.dial, 'SYMBOL DIALS']];
  for (const [id, open, label] of chips) {
    const el = $(id);
    el.className = 'lockchip' + (open ? ' open' : '');
    el.textContent = (open ? '🔓 ' : '🔒 ') + label;
  }
}

function openOverlay(id) { $(id).classList.add('show'); }
function closeOverlay(id) { $(id).classList.remove('show'); }
function anyOverlay() {
  return document.querySelector('.overlay.show') !== null;
}

function useSelectedOn(targetId) {
  const item = state.selected;
  if (!item) return false;
  const f = state.flags;
  if (item === 'smallkey' && targetId === 'desk' && !f.drawerOpen) {
    f.drawerOpen = true;
    take('smallkey');
    give('uvtorch');
    sfx.drawer(); setTimeout(() => sfx.unlock(), 180);
    progress();
    say('The small key turns. Inside the drawer: a UV torch and a folded note. (Click the desk to read the note.)');
    return true;
  }
  if (item === 'uvtorch' && targetId === 'painting') {
    if (!f.uvSeen) {
      f.uvSeen = true;
      progress();
      sfx.uv();
      say('Violet light — and the painting confesses: three symbols glow in order, ' +
        state.room.dials.map(i => SYMBOLS[i]).join('  then  ') + '. That is the dial lock’s order.');
    } else {
      sfx.uv();
      say('The symbols still glow: ' + state.room.dials.map(i => SYMBOLS[i]).join('  →  ') + '.');
    }
    state.selected = null; renderInventory();
    return true;
  }
  if (item === 'gear' && (targetId === 'clock' || targetId === 'compartment')) {
    if (!f.gearFitted) {
      f.gearFitted = true;
      f.compartmentOpen = true;
      take('gear');
      sfx.gear(); setTimeout(() => sfx.chime(), 650);
      progress();
      say('The gear seats with a clunk. The clock shudders, chimes the stopped hour — and the panel beneath it clicks open.');
    }
    return true;
  }
  if (item === 'brasskey' && (targetId === 'keyhole' || targetId === 'handle')) {
    if (!state.locks.key) {
      state.locks.key = true;
      take('brasskey');
      sfx.unlock();
      progress();
      say(locksOpen(state) === 3
        ? 'The brass key turns. That was the last lock — pull the handle!'
        : `The brass key turns with a deep clunk. Lock 1 open (${locksOpen(state)} of 3).`);
      updateHud();
    }
    return true;
  }
  sfx.denied();
  say(`The ${ITEMS[item].name.toLowerCase()} does nothing there.`);
  return true;
}

function clickHotspot(id) {
  if (state.over) return;
  state.moves++;
  if (useSelectedOn(id)) { updateHud(); return; }
  const f = state.flags;
  switch (id) {
    case 'coat':
      if (!f.coatSearched) {
        f.coatSearched = true;
        give('smallkey');
        progress();
        say('In the coat pocket: a SMALL KEY, still warm from nobody. Something small is locked nearby.');
      } else say('Lint, a button, and the smell of machine oil. Nothing more.');
      break;
    case 'desk':
      if (!f.drawerOpen) {
        sfx.denied();
        say('The desk drawer is locked — a small, neat keyhole. It wants a small, neat key.');
      } else if (!f.noteRead) {
        f.noteRead = true;
        progress();
        sfx.paper();
        $('noteText').innerText = noteText(state.room);
        openOverlay('noteOverlay');
      } else {
        sfx.paper();
        $('noteText').innerText = noteText(state.room);
        openOverlay('noteOverlay');
      }
      break;
    case 'painting':
      if (f.uvSeen) say('Under violet light the order was clear: ' + state.room.dials.map(i => SYMBOLS[i]).join('  →  ') + '.');
      else say('“The Night Shift.” A clocktower, a crescent moon… and paint that looks newer in three places. If only you had a different light.');
      sfx.click();
      break;
    case 'clock':
      sfx.click();
      say(`The clock stopped at ${state.room.code.slice(0, 2)}:${state.room.code.slice(2)} and never restarted. ` +
        (f.gearFitted ? 'Now it ticks again, smug as anything.' : 'Through the glass: a gap where a gear should be.'));
      break;
    case 'compartment':
      if (!f.compartmentOpen) {
        sfx.denied();
        say('A panel with no handle and no keyhole. It is waiting for the clock to sing.');
      } else if (!f.brassTaken) {
        f.brassTaken = true;
        give('brasskey');
        progress();
        say('Inside the compartment, on green felt: the BRASS KEY. Lock 1, meet your match.');
      } else say('Empty now, except for the felt and a faint smell of triumph.');
      break;
    case 'shelf':
      if (!f.gearTaken) {
        f.gearTaken = true;
        give('gear');
        progress();
        say('One book leans at a wrong angle — because a LOOSE GEAR was wedged behind it. The clock is missing exactly this.');
      } else say('Horology, escapements, and one gap where a gear used to hide.');
      break;
    case 'keypad':
      if (state.locks.code) { say('The keypad glows green. Lock 2 is open.'); break; }
      keypadEntry = '';
      renderKeypad();
      sfx.click();
      openOverlay('keypadOverlay');
      break;
    case 'dials':
      if (state.locks.dial) { say('The dials sit in their true order. Lock 3 is open.'); break; }
      dialDraft = [...state.dialPos];
      renderDials();
      sfx.click();
      openOverlay('dialOverlay');
      break;
    case 'keyhole':
      if (state.locks.key) say('The brass lock is open.');
      else {
        sfx.denied();
        say('A heavy brass keyhole. No picking this one — it wants its key, which the room is hiding somewhere with teeth.');
      }
      break;
    case 'handle':
      if (locksOpen(state) === 3) winGame();
      else {
        sfx.denied();
        say(`The handle rattles but holds. ${3 - locksOpen(state)} lock${3 - locksOpen(state) > 1 ? 's' : ''} still shut.`);
      }
      break;
    case 'window':
      sfx.click();
      say('Barred, and the drop is three storeys of bad idea. The door is the way out.');
      break;
    case 'plant':
      sfx.click();
      say('A dusty plant, bravely photosynthesizing by candlelight. No key in the soil — you checked twice.');
      break;
    case 'rug':
      sfx.click();
      say('Under the rug: floorboards, dust, and the outline of where a rug goes. Classic misdirection.');
      break;
    default:
      sfx.click();
  }
  updateHud();
}

function renderKeypad() {
  $('keypadDisplay').textContent = (keypadEntry + '____').slice(0, 4);
  $('keypadHint').textContent = state.flags.noteRead
    ? '“When my hands stopped, the door learned the hour.” Four digits.'
    : 'Four digits. The room already told you them — somewhere.';
}

function pressKey(digit) {
  if (digit === 'C') keypadEntry = '';
  else if (digit === '⌫') keypadEntry = keypadEntry.slice(0, -1);
  else if (keypadEntry.length < 4) keypadEntry += digit;
  sfx.keypad();
  renderKeypad();
  if (keypadEntry.length === 4) {
    if (keypadEntry === state.room.code) {
      state.locks.code = true;
      progress();
      sfx.unlock();
      closeOverlay('keypadOverlay');
      say(locksOpen(state) === 3
        ? 'Green. That was the last lock — pull the handle!'
        : `Green. The stopped hour opens lock 2 (${locksOpen(state)} of 3).`);
      updateHud();
    } else {
      sfx.denied();
      $('keypadDisplay').textContent = '✗✗✗✗';
      setTimeout(() => { keypadEntry = ''; renderKeypad(); }, 650);
    }
  }
}

function renderDials() {
  const wrap = $('dials');
  wrap.innerHTML = '';
  dialDraft.forEach((sym, i) => {
    const box = document.createElement('div');
    const dial = document.createElement('div');
    dial.className = 'dial';
    dial.innerHTML = `<div class="notch"></div><div class="glyph">${SYMBOLS[sym]}</div>`;
    dial.onclick = () => {
      dialDraft[i] = (dialDraft[i] + 1) % SYMBOLS.length;
      sfx.dial();
      renderDials();
    };
    const label = document.createElement('div');
    label.className = 'diallabel';
    label.textContent = ['FIRST', 'SECOND', 'THIRD'][i];
    box.appendChild(dial);
    box.appendChild(label);
    wrap.appendChild(box);
  });
}

function tryDials() {
  state.dialPos = [...dialDraft];
  if (dialDraft.every((v, i) => v === state.room.dials[i])) {
    state.locks.dial = true;
    progress();
    sfx.unlock();
    closeOverlay('dialOverlay');
    say(locksOpen(state) === 3
      ? 'Three symbols align and the bolt slides home. That was the last lock — pull the handle!'
      : `The dials align — ${state.room.dials.map(i => SYMBOLS[i]).join(' ')} — and lock 3 opens (${locksOpen(state)} of 3).`);
  } else {
    sfx.denied();
    say(state.flags.uvSeen
      ? 'A dull clunk. That is not the painting’s order.'
      : 'A dull clunk. Guessing six symbols cubed is a poor plan — find the order first.');
    closeOverlay('dialOverlay');
  }
  updateHud();
}

function winGame() {
  state.won = true;
  state.over = true;
  sfx.door();
  setTimeout(() => sfx.win(), 500);
  const used = TIME_LIMIT - state.timeLeft;
  $('endTitle').textContent = '🔓 YOU ESCAPED THE VAULT';
  const stars = starRating(state);
  $('endStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('endText').textContent =
    `Out in ${formatTime(used)} with ${formatTime(state.timeLeft)} to spare, ` +
    `${state.moves} clicks and ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}. ` +
    `The clockmaker’s secret this time: ${state.room.code.slice(0, 2)}:${state.room.code.slice(2)} and ` +
    `${state.room.dials.map(i => SYMBOLS[i]).join(' ')}. A new room deals a new secret.`;
  updateHud();
  setTimeout(() => openOverlay('endOverlay'), 1100);
}

function loseGame() {
  state.over = true;
  sfx.lose();
  $('endTitle').textContent = '🌫 THE AIR RUNS THIN';
  $('endStars').textContent = '☆☆☆';
  $('endText').textContent =
    `Twelve minutes gone, ${locksOpen(state)} of 3 locks open. ` +
    'The vault keeps you — this time. The chain was: coat, drawer, note, ' +
    'violet light, stopped hour, symbols, gear, brass.';
  updateHud();
  openOverlay('endOverlay');
}

// --- input ---------------------------------------------------------------
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (1280 / rect.width);
  const y = (e.clientY - rect.top) * (720 / rect.height);
  const spot = state.started && !anyOverlay() ? hotspotAt(x, y) : null;
  hoverId = spot ? spot.id : null;
  const tip = $('tooltip');
  if (spot) {
    tip.textContent = spot.label;
    tip.style.display = 'block';
    tip.style.left = `${Math.min(x + 16, 1080)}px`;
    tip.style.top = `${y + 18}px`;
  } else tip.style.display = 'none';
});
canvas.addEventListener('click', e => {
  if (!state.started || anyOverlay()) return;
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (1280 / rect.width);
  const y = (e.clientY - rect.top) * (720 / rect.height);
  const spot = hotspotAt(x, y);
  if (spot) clickHotspot(spot.id);
});
window.addEventListener('keydown', e => {
  if ($('keypadOverlay').classList.contains('show')) {
    if (/^[0-9]$/.test(e.key)) pressKey(e.key);
    if (e.key === 'Backspace') pressKey('⌫');
    if (e.key === 'Escape') closeOverlay('keypadOverlay');
  } else if (e.key === 'Escape') {
    closeOverlay('dialOverlay');
    closeOverlay('noteOverlay');
  }
});

// --- chrome ---------------------------------------------------------------
const pad = $('padgrid');
for (const key of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫']) {
  const btn = document.createElement('button');
  btn.className = 'padkey';
  btn.textContent = key;
  btn.onclick = () => pressKey(key);
  pad.appendChild(btn);
}
$('keypadClose').onclick = () => closeOverlay('keypadOverlay');
$('dialClose').onclick = () => closeOverlay('dialOverlay');
$('dialTry').onclick = tryDials;
$('noteClose').onclick = () => { closeOverlay('noteOverlay'); say('“The door learned the hour… violet light… a clock with all its teeth.” The room is a sentence; read it in order.'); };
$('startBtn').onclick = () => {
  state.started = true;
  closeOverlay('startOverlay');
  sfx.unlock();
  updateHud();
};
function restart() {
  closeOverlay('endOverlay');
  closeOverlay('keypadOverlay');
  closeOverlay('dialOverlay');
  closeOverlay('noteOverlay');
  newGame((Math.random() * 1e9) | 0);
  state.started = true;
  updateHud();
  say('A fresh room, a fresh secret. The clock has stopped at a different hour.');
}
$('restartBtn').onclick = restart;
$('againBtn').onclick = restart;
$('soundBtn').onclick = () => {
  setMuted(!isMuted());
  $('soundBtn').textContent = isMuted() ? '🔇' : '🔊';
};
$('hintBtn').onclick = () => {
  if (!state.started || state.over) return;
  const stalled = state.elapsed - state.lastProgressAt;
  if (stalled < 25 && !shotMode) {
    say(`The room is still talking — give it ${Math.ceil(25 - stalled)} more seconds before a hint. (Hints cost 30 seconds.)`);
    sfx.click();
    return;
  }
  state.hintsUsed++;
  state.timeLeft = Math.max(1, state.timeLeft - 30);
  state.lastProgressAt = state.elapsed;
  sfx.paper();
  say('💡 ' + nextHint(state) + ' (−30s)');
  updateHud();
};

// --- screenshot staging (?shot=start|play|keypad|win&seed=N) -------------
// Deterministic, internally consistent states for the entry screenshots:
// the inventory, locks, timer and message always agree with the scene.
function stageShot(mode, seed) {
  newGame(seed);
  state.started = true;
  closeOverlay('startOverlay');
  const f = state.flags;
  if (mode === 'start') {
    state.timeLeft = TIME_LIMIT;
    say('Locked in. Three locks on the door — a brass key, a keypad, three symbol dials. Search the room.');
  } else if (mode === 'play') {
    f.coatSearched = true; f.drawerOpen = true; f.noteRead = true; f.uvSeen = true;
    state.inventory = ['uvtorch'];
    state.timeLeft = 9 * 60 + 41;
    state.elapsed = TIME_LIMIT - state.timeLeft;
    say('Violet light — the painting confesses: ' + state.room.dials.map(i => SYMBOLS[i]).join('  then  ') +
      '. And the clock stopped at ' + state.room.code.slice(0, 2) + ':' + state.room.code.slice(2) + '.');
  } else if (mode === 'keypad') {
    f.coatSearched = true; f.drawerOpen = true; f.noteRead = true; f.uvSeen = true;
    f.gearTaken = true; f.gearFitted = true; f.compartmentOpen = true; f.brassTaken = true;
    state.inventory = ['uvtorch', 'brasskey'];
    state.locks.dial = true;
    state.dialPos = [...state.room.dials];
    state.timeLeft = 6 * 60 + 17;
    state.elapsed = TIME_LIMIT - state.timeLeft;
    say('Two locks to go. The keypad wants the hour the clock stopped.');
    keypadEntry = state.room.code.slice(0, 2);
    renderKeypad();
    openOverlay('keypadOverlay');
  } else if (mode === 'win') {
    f.coatSearched = true; f.drawerOpen = true; f.noteRead = true; f.uvSeen = true;
    f.gearTaken = true; f.gearFitted = true; f.compartmentOpen = true; f.brassTaken = true;
    state.inventory = ['uvtorch'];
    state.locks = { key: true, code: true, dial: true };
    state.dialPos = [...state.room.dials];
    state.timeLeft = 4 * 60 + 52;
    state.elapsed = TIME_LIMIT - state.timeLeft;
    state.moves = 23;
    state.won = true; state.over = true;
    say('All three locks open. Dawn, and the street below. You escaped the Clockmaker’s Vault.');
  }
  renderInventory();
  updateHud();
}

// --- main loop -------------------------------------------------------------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.started && !state.over && !shotMode) {
    state.elapsed += dt;
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== lastTickSecond) {
      lastTickSecond = whole;
      if (whole <= 10 && whole > 0) sfx.tick();
      updateHud();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; updateHud(); loseGame(); }
  }
  drawRoom(ctx, state, now / 1000, hoverId);
  requestAnimationFrame(frame);
}

const seedParam = parseInt(params.get('seed') || '', 10);
if (shotMode) {
  stageShot(shotMode, Number.isFinite(seedParam) ? seedParam : 20261222);
} else {
  newGame(Number.isFinite(seedParam) ? seedParam : ((Math.random() * 1e9) | 0));
  openOverlay('startOverlay');
}
requestAnimationFrame(frame);
