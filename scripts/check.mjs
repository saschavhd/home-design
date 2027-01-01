/* Catches mistakes in house.json that would make the 2D and 3D views disagree or stop working. */
import { readFile } from 'node:fs/promises';
import { prepare, corners, inPolygon, areaOf } from '../src/house.js';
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
const solid = H.furniture.filter(f => f.rect);
solid.forEach((f, i) => solid.slice(i + 1).forEach(g => { if (f.level === g.level && overlap(f.rect, g.rect) && ![f, g].every(q => ['sofa', 'coffee-table'].includes(q.type))) fail(`${f.id} and ${g.id} overlap`); }));
for (const m of H.measures) { const { gap } = house.measure(m); if (gap <= 0) fail(`no space left between ${m.between.join(' and ')}`); }
house.stairs.forEach((s, l) => { const o = house.openings[l]; if (Math.abs(o[1] - s.end) > .011 || o[0] > s.x[0] + .001 || o[0] + o[2] < s.x[1] - .001) fail(`${s.id} does not line up with the opening above it`); });

{ const { leaves: [, y, w, d] } = house.hatch, room = house.roof.under(y + d) - house.roof.eaves; if (room < w / 2 + .05) fail(`the hatch leaves need ${(w / 2 + .05).toFixed(2)} m to swing up, the roof leaves ${room.toFixed(2)} m`); }

/* the plot against the sizes written on the subdivision plan, and the house inside its building zone */
if (house.site) {
  const { plan } = H.site, P = plan.plot.corners, len = i => Math.hypot(P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]), z = plan.zone;
  plan.plot.sides.forEach((v, i) => { if (Math.abs(len(i) - v) > .02) fail(`plot side ${i + 1} is ${len(i).toFixed(2)} m, the subdivision plan says ${v.toFixed(2)} m`); });
  if (Math.round(house.site.area) !== plan.plot.area) fail(`the plot measures ${house.site.area.toFixed(1)} m², the subdivision plan says ${plan.plot.area} m²`);
  const [a, b, c, d] = corners(z.rect); if (a > .005 || b > .005 || c < W - .005 || d < D - .005) fail('the house does not fit in the building zone');
  for (const [k, v] of Object.entries(house.site.gaps)) if (/left|right/.test(k) && v < z.toSides - .01) fail(`the house stands ${v.toFixed(2)} m from the boundary (${k}), less than ${z.toSides.toFixed(2)} m`);
  /* the building rules of the subdivision that can be read from house.json */
  const r = H.site.rules, m2 = q => q[2] * q[3], im = H.site.imagined, roof = house.roof, [e, f, g, h] = corners(im.terrace), out = Math.max(0, m2(im.terrace) - Math.max(0, Math.min(g, z.rect[0] + z.rect[2]) - Math.max(e, z.rect[0])) * Math.max(0, Math.min(h, z.rect[1] + z.rect[3]) - Math.max(f, z.oneStorey[1])));
  /* the kroonlijst counts from the public street side: publicLevel is the lowest level measured there, against the ground at the house */
  const eaves = roof.eaves + H.heights.aboveGround - r.publicLevel;
  if (eaves > r.eaves + .001) fail(`kroonlijst ${eaves.toFixed(2)} m above the street side, the rules allow ${r.eaves.toFixed(2)} m`);
  if (H.heights.aboveGround > r.floorAboveGround) fail(`ground floor ${H.heights.aboveGround.toFixed(2)} m above the ground, the rules allow ${r.floorAboveGround.toFixed(2)} m`);
  if (roof.outer(D / 2) + H.heights.aboveGround - r.publicLevel > r.ridge) fail(`ridge ${roof.outer(D / 2).toFixed(2)} m, the rules allow ${r.ridge.toFixed(2)} m`);
  if (H.roof.pitch > r.pitch) fail(`roof slope ${H.roof.pitch}°, the rules allow ${r.pitch}°`);
  if (out > r.terrace) fail(`terrace outside the building zone ${out.toFixed(1)} m², the rules allow ${r.terrace} m²`);
  for (const h of house.site.hedges.filter(h => h.own)) if (h.height > r.hedge) fail(`${h.id} is ${h.height.toFixed(2)} m high, the rules allow ${r.hedge.toFixed(2)} m`); else if (!h.sides.flat().every(q => inPolygon(house.site.plot, ...q))) fail(`${h.id} sticks out of the plot`);
  if (H.site.planned.gardenHedges.from > D && H.site.planned.gardenHedges.height > r.hedgeInFront) fail(`the garden hedges run past the front wall, where at most ${r.hedgeInFront.toFixed(2)} m is allowed`);
  const v = house.site.driveway;
  if (v.opening.width > r.hedgeOpening) fail(`the opening in the street hedge is ${v.opening.width.toFixed(2)} m, at most ${r.hedgeOpening.toFixed(2)} m is allowed`);
  if (v.o0 < v.x0 - .001 || v.o1 > v.x1 + .001) fail('the opening in the street hedge lies outside the driveway');
  for (const c of v.cars) { const [a, b, d, e] = corners(c); if (![[a, b], [d, b], [d, e], [a, e]].every(q => inPolygon(v.shape, ...q))) fail('a parked car sticks out of the driveway'); }
  /* front and side garden: the plot from the garden wall to the street, without the house */
  const front = v.cars.filter(c => c[1] + c[3] > D).length; if (front > r.frontCars) console.warn(`note: ${front} parked cars in the front garden, the general building regulation allows ${r.frontCars}, so this needs an exception from the city`);
  { const [A, B, C, E] = house.site.plot, at = (p, q) => [p[0] + (q[0] - p[0]) * p[1] / (p[1] - q[1]), 0], open = areaOf([A, B, at(B, C), at(A, E)]) - W * D, paved = areaOf(v.shape) - v.grassStrips.reduce((s, q) => s + m2(q), 0) + [...house.site.frontPath, ...house.site.housePath].reduce((s, [x, y, w, h]) => s + w * Math.max(0, y + h - Math.max(0, y)), 0), share = paved / open;
    console.log(`front and side garden: ${paved.toFixed(1)} of ${open.toFixed(1)} m² paved (${(share * 100).toFixed(0)}%)`);
    if (share > r.frontSidePaved) fail(`${(share * 100).toFixed(0)}% of the front and side garden is paved, the rules allow ${(r.frontSidePaved * 100).toFixed(0)}%`); }
  const paths = [...house.site.frontPath, ...house.site.housePath].reduce((s, q) => s + m2(q), 0);
  if (paths > r.pathShare * house.site.area) fail(`garden paths ${paths.toFixed(1)} m², the rules allow ${(r.pathShare * house.site.area).toFixed(1)} m²`);
}

if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); }
console.log(`${H.version}: house.json is consistent`);
