// The Lighthouse Keeper's Last Night — hand-in program.
// Copies the static game and its screenshots beside this file into the output
// directory and writes dossier.json with the vendored make.fun library.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
// Copy only the two named trees this entry owns; never clear the output dir.
for (const tree of ['game', 'screenshots']) {
  const src = join(here, tree);
  if (!existsSync(src)) {
    console.error(`missing ${tree}/ beside main.ts — entry is incomplete`);
    process.exit(1);
  }
  cpSync(src, join(out, tree), { recursive: true });
}
console.log('copied game/ and screenshots/ to', out);

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused:', err.message);
  process.exitCode = 1;
}
