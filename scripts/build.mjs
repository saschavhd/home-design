/* Writes plans/*.svg from house.json. With --check it only reports whether they are up to date. */
import { readFile, writeFile } from 'node:fs/promises';
import { prepare } from '../src/house.js';
import { draw, VIEWS } from '../src/plan.js';
const root = new URL('../', import.meta.url), check = process.argv.includes('--check');
const house = prepare(JSON.parse(await readFile(new URL('house.json', root), 'utf8')));
let stale = 0;
for (const [id] of VIEWS) {
  const file = new URL(`plans/${id}.svg`, root), svg = draw(house, id), old = await readFile(file, 'utf8').catch(() => '');
  if (old === svg) continue;
  if (check) { stale++; console.error(`plans/${id}.svg is out of date: run "npm run build"`); } else { await writeFile(file, svg); console.log(`plans/${id}.svg`); }
}
if (stale) process.exit(1);
console.log(`${house.H.version}: plans match house.json`);
