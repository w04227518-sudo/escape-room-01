// The puzzle chain of The Clockmaker's Vault.
// One room, three locks, clues that chain in an order you can work out:
//   coat pocket -> small key -> desk drawer -> UV torch + note
//   note -> the stopped clock's time is the keypad code (lock 2)
//   UV torch -> painting reveals the symbol order for the dials (lock 3)
//   bookshelf -> loose gear -> clock mechanism -> chime opens the
//   compartment under the clock -> brass key (lock 1)
//   all three locks open -> the door itself.

export const SYMBOLS = ['☀', '☾', '★', '⚙', '♜', '⚓'];
export const SYMBOL_NAMES = ['sun', 'moon', 'star', 'gear', 'rook', 'anchor'];
export const TIME_LIMIT = 12 * 60;

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dealRoom(seed) {
  const rnd = mulberry32(seed);
  // The stopped clock: an hour 1-12 and minutes in 5s, never 12:00.
  let hour = 1 + Math.floor(rnd() * 12);
  let minute = Math.floor(rnd() * 12) * 5;
  if (hour === 12 && minute === 0) minute = 35;
  const code = String(hour).padStart(2, '0') + String(minute).padStart(2, '0');
  // Three distinct dial symbols in a dealt order.
  const pool = SYMBOLS.map((_, i) => i);
  const dials = [];
  for (let i = 0; i < 3; i++) dials.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  // Which book hides the gear, and the painting's star field.
  const gearBook = Math.floor(rnd() * 9);
  const stars = [];
  for (let i = 0; i < 46; i++) stars.push([rnd(), rnd(), 0.6 + rnd() * 1.7]);
  const moonPhase = rnd();
  return { seed, hour, minute, code, dials, gearBook, stars, moonPhase };
}

export function freshState(room) {
  return {
    room,
    started: false,
    over: false,
    won: false,
    timeLeft: TIME_LIMIT,
    inventory: [],          // item ids in pickup order
    selected: null,         // selected item id
    flags: {
      coatSearched: false,  // small key taken
      drawerOpen: false,    // UV torch + note found
      noteRead: false,
      uvSeen: false,        // painting symbols revealed
      gearTaken: false,
      gearFitted: false,    // clock mechanism repaired
      compartmentOpen: false,
      brassTaken: false,
    },
    locks: { key: false, code: false, dial: false },
    dialPos: [0, 1, 2],     // current symbol index on each dial
    hintsUsed: 0,
    moves: 0,
    lastProgressAt: 0,      // seconds elapsed at last real progress (hint gating)
    elapsed: 0,
  };
}

export const ITEMS = {
  smallkey: { icon: '🗝️', name: 'SMALL KEY' },
  uvtorch: { icon: '🔦', name: 'UV TORCH' },
  gear: { icon: '⚙️', name: 'LOOSE GEAR' },
  brasskey: { icon: '🔑', name: 'BRASS KEY' },
};

export function locksOpen(state) {
  return (state.locks.key ? 1 : 0) + (state.locks.code ? 1 : 0) + (state.locks.dial ? 1 : 0);
}

// The current objective, derived from the furthest link of the chain reached.
export function objective(state) {
  const f = state.flags;
  if (state.won) return 'You are out. The vault keeps its secrets.';
  if (locksOpen(state) === 3) return 'All three locks are open — pull the door handle!';
  if (!f.coatSearched) return 'Search the room. Something small must open something else.';
  if (!f.drawerOpen) return 'A small key. What in this room has a small lock?';
  if (!f.noteRead) return 'Read what the drawer was hiding.';
  if (!f.uvSeen) return 'The note mentions violet light. Where would it speak?';
  if (!state.locks.code) return 'You know the hour the clock stopped. The keypad is waiting.';
  if (!state.locks.dial) return 'The painting named three symbols. Turn the dials to match.';
  if (!f.gearTaken) return 'One lock left, and it wants brass. The bookshelf looks uneven…';
  if (!f.gearFitted) return 'A loose gear. The stopped clock is missing exactly that.';
  if (!f.brassTaken) return 'The clock chimed and something clicked open beneath it.';
  if (!state.locks.key) return 'Brass key in hand. The door, at last.';
  return 'All three locks are open — pull the door handle!';
}

// Hint ladder: each hint names the next link, never the whole chain.
export function nextHint(state) {
  const f = state.flags;
  if (!f.coatSearched) return 'The coat by the door still has its pockets. Search them.';
  if (!f.drawerOpen) return 'Select the SMALL KEY, then click the desk drawer.';
  if (!f.noteRead) return 'The drawer held a note. Click the desk again to read it.';
  if (!f.uvSeen) return 'Select the UV TORCH and shine it on the painting.';
  if (!state.locks.code) return `The clock stopped at ${state.room.code.slice(0, 2)}:${state.room.code.slice(2)}. Click the keypad on the door and enter that time.`;
  if (!state.locks.dial) return 'Click the symbol dials on the door and set them to the painting’s order: ' +
    state.room.dials.map(i => SYMBOL_NAMES[i]).join(', then ') + '.';
  if (!f.gearTaken) return 'One book on the shelf leans at a wrong angle. Click the bookshelf.';
  if (!f.gearFitted) return 'Select the LOOSE GEAR and click the stopped clock.';
  if (!f.brassTaken) return 'The compartment under the clock is open. Take what is inside.';
  if (!state.locks.key) return 'Select the BRASS KEY and click the door’s keyhole.';
  return 'Click the door handle.';
}

export function noteText(room) {
  return `“When my hands stopped, the door learned the hour.\n` +
    `Violet light makes the painting confess.\n` +
    `And a clock with all its teeth will sing\n` +
    `for whoever feeds it the missing one.”\n` +
    `— E. Vane, clockmaker`;
}

export function starRating(state) {
  if (!state.won) return 0;
  const frac = state.timeLeft / TIME_LIMIT;
  if (frac > 0.55 && state.hintsUsed === 0) return 3;
  if (frac > 0.3 && state.hintsUsed <= 2) return 3;
  if (frac > 0.15) return 2;
  return 1;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
