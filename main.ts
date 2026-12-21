// The Clockmaker's Vault — hand-in program.
// Copies the playable game and its screenshots into the output directory and
// writes the dossier the scorer rebuilds byte for byte.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function requireDir(name: string): string {
  const path = join(here, name);
  if (!existsSync(path)) throw new Error(`missing ${name}/ next to main.ts`);
  return path;
}

function copyTree(name: string): number {
  const from = requireDir(name);
  const to = join(outDir, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
  return readdirSync(to).length;
}

mkdirSync(outDir, { recursive: true });
if (!existsSync(join(here, 'game', 'index.html'))) {
  throw new Error('game/index.html is required — it is the playable entry page');
}
const gameEntries = copyTree('game');
const shotNames = readdirSync(join(here, 'screenshots'))
  .filter(name => /\.(png|jpe?g)$/i.test(name))
  .sort();
const shotEntries = copyTree('screenshots');
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${shotNames.length}`);
}
for (const name of shotNames) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) {
    throw new Error(`screenshot name is not gate-safe: ${name}`);
  }
}
console.log(`clockmakers-vault: cover=${shotNames[0]} shots=${shotNames.join(',')}`);
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`clockmakers-vault: game entries=${gameEntries} screenshots=${shotEntries} dossier=${dossier.length} bytes`);
