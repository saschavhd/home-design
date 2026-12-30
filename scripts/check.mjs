/* Catches mistakes in house.json that would make the 2D and 3D views disagree or stop working. */
import { readFile } from 'node:fs/promises';
import { prepare, corners } from '../src/house.js';
const read = f => readFile(new URL('../' + f, import.meta.url), 'utf8');
const H = JSON.parse(await read('house.json')), bad = [], fail = m => bad.push(m), house = prepare(H), { W, D, T } = house;

if (!/^v\d+(-[a-z0-9-]+)?$/.test(H.version)) fail(`version "${H.version}" should look like v18, or v19-some-idea for a draft`);
if (!(await read('CHANGELOG.md')).includes(`## ${H.version}\n`)) fail(`CHANGELOG.md has no "## ${H.version}" entry`);
const tag = process.env.GITHUB_REF_TYPE === 'tag' && process.env.GITHUB_REF_NAME; if (tag && tag !== H.version) fail(`tag ${tag} does not match version ${H.version} in house.json`);

const ids = H.furniture.map(f => f.id); ids.filter((v, i) => ids.indexOf(v) !== i).forEach(v => fail(`furniture id "${v}" is used twice`));
/* overlap of two rects in m², ignoring a touch of up to 1 cm */
const overlap = (p, q) => { const [a, b, c, d] = corners(p), [e, f, g, h] = corners(q), x = Math.min(c, g) - Math.max(a, e), y = Math.min(d, h) - Math.max(b, f); return x > .01 && y > .01; };
for (const f of H.furniture) {
  const l = house.levelIndex(f.level); if (l < 0) { fail(`${f.id}: unknown level "${f.level}"`); continue; }
  for (const r of f.rect ? [f.rect] : [f.garden, f.side]) {
    const [a, b, c, d] = corners(r); if (a < T - .01 || b < T - .01 || c > W - T + .01 || d > D - T + .01) fail(`${f.id} sticks out of the house`);
    const g = house.grids[l]; if (g) g.cells.forEach((col, i) => col.forEach((o, k) => { if (o.t !== 'r' && o.t !== 'd' && overlap(r, [g.xs[i], g.ys[k], g.xs[i + 1] - g.xs[i], g.ys[k + 1] - g.ys[k]])) fail(`${f.id} stands in a wall near x ${g.xs[i]}, y ${g.ys[k]}`); }));
  }
}
const solid = H.furniture.filter(f => f.rect && f.type !== 'rug');
solid.forEach((f, i) => solid.slice(i + 1).forEach(g => { if (f.level === g.level && overlap(f.rect, g.rect) && ![f, g].every(q => ['sofa', 'coffee-table'].includes(q.type))) fail(`${f.id} and ${g.id} overlap`); }));
for (const m of H.measures) { const { gap } = house.measure(m); if (gap <= 0) fail(`no space left between ${m.between.join(' and ')}`); }
house.stairs.forEach((s, l) => { const o = house.openings[l]; if (Math.abs(o[1] - s.end) > .011 || o[0] > s.x[0] + .001 || o[0] + o[2] < s.x[1] - .001) fail(`${s.id} does not line up with the opening above it`); });

/* the plot against the sizes written on the subdivision plan, and the house inside its building zone */
if (house.site) {
  const { plan } = H.site, P = plan.plot.corners, len = i => Math.hypot(P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]), z = plan.zone;
  plan.plot.sides.forEach((v, i) => { if (Math.abs(len(i) - v) > .02) fail(`plot side ${i + 1} is ${len(i).toFixed(2)} m, the subdivision plan says ${v.toFixed(2)} m`); });
  if (Math.round(house.site.area) !== plan.plot.area) fail(`the plot measures ${house.site.area.toFixed(1)} m², the subdivision plan says ${plan.plot.area} m²`);
  const [a, b, c, d] = corners(z.rect); if (a > .005 || b > .005 || c < W - .005 || d < D - .005) fail('the house does not fit in the building zone');
  for (const [k, v] of Object.entries(house.site.gaps)) if (/left|right/.test(k) && v < z.toSides - .01) fail(`the house stands ${v.toFixed(2)} m from the boundary (${k}), less than ${z.toSides.toFixed(2)} m`);
}

if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); }
console.log(`${H.version}: house.json is consistent`);
