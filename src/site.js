/* The plot and its surroundings in 3D. Positions come from "site" in house.json; "imagined" there holds what is not on the subdivision plan. */
import * as THREE from 'three';
import { shift, clip, corners4, inPolygon } from './house.js';

export function buildSite(HOUSE) {
  const { site, H } = HOUSE, { plan, imagined: im, lines: l } = site, group = new THREE.Group(), blockers = [];
  const L = (color, o = {}) => new THREE.MeshLambertMaterial({ color, ...o });
  let q = 11; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647;
  const noise = (base, spread, count, len, s) => {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < count; i++) { const v = (rnd() - .5) * spread; g.fillStyle = v > 0 ? `rgba(255,255,235,${v})` : `rgba(20,30,10,${-v})`; g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * len); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(1 / s); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const grass = noise('#ffffff', .3, 14000, 5, 3), grit = noise('#ffffff', .4, 9000, 1.5, 2), off = n => ({ polygonOffset: true, polygonOffsetFactor: -n, polygonOffsetUnits: -n * 4 });
  /* paving blocks of 20 x 20 cm with wide joints, so water drains through */
  const pavers = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#8d9a72'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 25; i++) { const w = 235 + rnd() * 20 | 0; g.fillStyle = `rgb(${w},${w},${w})`; g.fillRect(i % 5 * 102.4 + 7, Math.floor(i / 5) * 102.4 + 7, 88, 88); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  /* flagstones of mixed sizes, 1.6 m repeat, with wide joints */
  const flags = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#86836f'; g.fillRect(0, 0, 512, 512); for (const [y, h, ws] of [[0, 128, [200, 130, 182]], [128, 160, [150, 214, 148]], [288, 112, [232, 120, 160]], [400, 112, [120, 210, 182]]]) { let x = 0; for (const w of ws) { const v = 205 + rnd() * 45 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, h - 8, 7); g.fill(); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,250' : '60,55,45'},.10)`; g.fillRect(x + 8 + rnd() * (w - 20), y + 8 + rnd() * (h - 18), 2 + rnd() * 5, 2); } x += w; } } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(1 / 1.6); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  /* grass tiles of 60 x 40 cm: concrete with grass growing in the openings, 1.2 m repeat */
  const grassTiles = (() => { const N = 768, k = N / 12, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#c9c6bd'; g.fillRect(0, 0, N, N); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,250' : '70,66,58'},.10)`; g.fillRect(rnd() * N, rnd() * N, 2, 2); }
    for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const x = (i + .17) * k, y = (j + .17) * k, w = k * .66; g.save(); g.beginPath(); g.roundRect(x, y, w, w, k * .16); g.clip(); g.fillStyle = '#64863f'; g.fillRect(x, y, w, w); for (let n = 0; n < 60; n++) { const v = rnd() * 50; g.fillStyle = `rgb(${90 + v},${125 + v},${58 + v * .6})`; g.fillRect(x + rnd() * w, y + rnd() * w, 2, 4 + rnd() * 8); } g.restore(); }
    g.fillStyle = '#77746a'; for (let i = 0; i < 2; i++) g.fillRect(i * 6 * k - 1, 0, 3, N); for (let j = 0; j < 3; j++) g.fillRect(0, j * 4 * k - 1, N, 3);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(1 / 1.2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const pathStone = site.pathPaving === 'grass-tiles' ? 'grassstone' : 'stone';
  /* a dense clipped hedge: small overlapping leaves, 1 m repeat */
  const leaves = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#7d8a78'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 3800; i++) { const v = 150 + i / 3800 * 75 + rnd() * 30 | 0, x = rnd() * 512, y = rnd() * 512, a = rnd() * 3.14, r = 7 + rnd() * 6; g.fillStyle = `rgb(${v - 8},${v},${v - 28})`; for (const [p, q] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { g.beginPath(); g.ellipse(x + p, y + q, r, r * .55, a, 0, 6.3); g.fill(); } } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const M = {
    ground: L('#93ab72', { map: grass }), lawn: L('#86ab62', { map: grass, ...off(1) }), meadow: L('#a3b077', { map: grass, ...off(1) }), verge: L('#8fa66c', { map: grass, ...off(2) }),
    road: L('#85888b', { map: grit, ...off(2) }), kerb: L('#c3c2bd', { map: grit, ...off(3) }), bike: L('#b0705c', { map: grit, ...off(2) }), pavers: L('#a9a59b', { map: pavers, ...off(4) }), stone: L('#b3ada0', { map: flags, ...off(4) }), grassstone: L('#dcdad2', { map: grassTiles, ...off(4) }), paving: L('#bdb7ab', { map: grit, ...off(3) }), water: L('#5d6f63'), bank: L('#7d8a55', { map: grass, side: THREE.DoubleSide }),
    hedge: L('#5d7f45', { map: grass }), hornbeam: L('#6f9a48', { map: leaves }), leaf: L('#6f9150'), leaf2: L('#5c8348'), leaf3: L('#86a35c'), trunk: L('#6f5a45'), concrete: L('#b9b8b3', { map: grit }), post: L('#9d9c97'), wire: L('#5a655c', { transparent: true, opacity: .35, side: THREE.DoubleSide }),
    brick: L('#b78a72'), brick2: L('#d6cfc4'), tiles: L('#6d5a52', { side: THREE.DoubleSide }), glass: L('#5b6d78'), iron: L('#3f4447', off(5)), line: L('#c23b22', off(6)), zone: L('#e08a2c', off(6)), ghost: L('#ffffff', { transparent: true, opacity: .55, side: THREE.DoubleSide }),
  };
  /* one mesh per layer and material */
  const bag = {}, put = (g, m, pos) => { (bag[`${g}|${m}`] ??= []).push(...pos.flat()); };
  const tri = (g, m, ...p) => put(g, m, p), quad = (g, m, a, b, c, d) => put(g, m, [a, b, c, a, c, d]);
  const add = (g, m, geo) => { const a = (geo.index ? geo.toNonIndexed() : geo).attributes.position.array; for (let i = 0, t = (bag[`${g}|${m}`] ??= []); i < a.length; i++) t.push(a[i]); };
  const v2 = pts => pts.map(([x, z]) => new THREE.Vector2(x, z));
  const flat = (g, m, y, pts, holes = []) => { const c = v2(pts), h = holes.map(v2), all = [c, ...h].flat(); for (const f of THREE.ShapeUtils.triangulateShape(c, h)) { let t = f.map(i => [all[i].x, y, all[i].y]); if (cross(t) < 0) t = t.reverse(); put(g, m, t); } };
  const cross = ([a, b, c]) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  const band = (g, m, y, a, b) => { for (let i = 1; i < a.length; i++) flat(g, m, y, [a[i - 1], a[i], b[i], b[i - 1]]); };
  const walls = (g, m, pts, y0, y1, closed = true) => { for (let i = closed ? 0 : 1; i < pts.length; i++) { const a = pts.at(i - 1), b = pts[i]; quad(g, m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); } };
  const cw = pts => pts.reduce((s, p, i) => s + pts.at(i - 1)[0] * p[1] - p[0] * pts.at(i - 1)[1], 0) > 0 ? [...pts].reverse() : pts;
  const block = (g, m, pts, y0, y1) => { const p = cw(pts); walls(g, m, p, y0, y1); flat(g, m, y1, p); };
  const box = (g, m, x0, y0, z0, x1, y1, z1) => block(g, m, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, y1);
  /* a wall with a given thickness along a line */
  const along = (g, m, a, b, t, y0, y1) => { const s = [a, b]; block(g, m, [...shift(s, -t / 2), ...shift(s, t / 2).reverse()], y0, y1); };
  const stop = (line, half, closed) => line.forEach((p, i) => { if (i || closed) blockers.push([line.at(i - 1), p, half]); });
  const far = 260, on = p => { const end = (a, b, x) => { const s = (b[1] - a[1]) / (b[0] - a[0]); return [x, b[1] + s * .5 * (x - b[0])]; }; return [end(p[1], p[0], -far), ...p, end(p.at(-2), p.at(-1), far)]; };

  /* ground, with the ditch cut out of it */
  const G0 = -.03, dn = plan.ditch.near, df = plan.ditch.far, hole = [...dn, [dn.at(-1)[0] + 3, (dn.at(-1)[1] + df.at(-1)[1]) / 2], ...[...df].reverse(), [dn[0][0] - 3, (dn[0][1] + df[0][1]) / 2]];
  flat('plan', 'ground', G0, Array.from({ length: 48 }, (_, i) => [5 + 320 * Math.cos(i * Math.PI / 24), 320 * Math.sin(i * Math.PI / 24)]), [hole]);
  const bed = hole.map(([x, z], i) => { const o = i < dn.length ? df[i] : i > dn.length && i <= dn.length + df.length ? dn[dn.length + df.length - i] : [x, z]; return [x + (o[0] - x) * .35, z + (o[1] - z) * .35]; });
  hole.forEach((p, i) => { const a = hole.at(i - 1), b = bed.at(i - 1), c = bed[i]; quad('plan', 'bank', [p[0], G0, p[1]], [a[0], G0, a[1]], [b[0], -.75, b[1]], [c[0], -.75, c[1]]); }); flat('plan', 'water', -.7, hole);
  flat('plan', 'lawn', -.022, site.plot); flat('plan', 'meadow', -.026, plan.behind.corners);

  /* street, from the plots to the far side */
  const S = Object.fromEntries(Object.entries(l).filter(([k]) => k !== 'farStrips').map(([k, v]) => [k, on(v)])), F = l.farStrips.map(on);
  band('plan', 'bike', -.012, S.plotLine, S.nearVerge); band('plan', 'verge', -.012, S.nearVerge, S.nearKerb); band('plan', 'road', -.02, S.nearGutter, S.farGutter); band('plan', 'verge', -.012, S.farKerb, F[0]); band('plan', 'paving', -.012, F[0], F[1]); band('plan', 'verge', -.012, F[1], F[3]);
  band('plan', 'kerb', .05, S.nearKerb, S.nearGutter); walls('plan', 'kerb', [...S.nearGutter].reverse(), G0, .05, false);
  flat('plan', 'pavers', -.004, site.driveway.shape, site.driveway.grassStrips.map(corners4)); for (const r of site.housePath) flat('plan', pathStone, -.003, corners4(r)); for (const r of site.frontPath) flat('plan', 'stone', -.003, corners4(r));
  band('plan', 'kerb', .05, S.farGutter, S.farKerb); walls('plan', 'kerb', S.farGutter, G0, .05, false); band('plan', 'kerb', -.015, S.nearGutter, S.nearEdge); band('plan', 'kerb', -.015, S.farEdge, S.farGutter);
  for (const g of plan.gullies) box('plan', 'iron', g[0], -.02, g[1], g[0] + g[2], .055, g[1] + g[3]);
  for (const [x, z] of plan.sewer) box('plan', 'post', x - .27, G0, z - .27, x + .27, -.008, z + .27);
  { const [x, z] = plan.utilityCap; box('plan', 'post', x - .2, G0, z - .2, x + .2, .01, z + .2); }

  /* hedges and fences */
  for (const h of site.hedges) { const [a, b] = h.sides; for (let i = 1; i < a.length; i++) block('plan', h.own ? 'hornbeam' : 'hedge', [a[i - 1], a[i], b[i], b[i - 1]], G0, h.height); stop([...a, ...[...b].reverse()], 0, true); }
  for (const f of plan.fences) {
    stop(f.line, .05);
    for (let i = 1; i < f.line.length; i++) {
      const [a, b] = [f.line[i - 1], f.line[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 2)), at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (let k = 0; k <= n; k++) { const [x, z] = at(k / n), r = f.kind === 'concrete' ? .06 : .03; box('plan', 'post', x - r, G0, z - r, x + r, f.height + .04, z + r); }
      if (f.kind === 'concrete') for (let y = 0; y < f.height - .05; y += .5) along('plan', 'concrete', a, b, .04, y + (y ? .012 : G0), Math.min(y + .5, f.height)); else walls('plan', 'wire', [a, b], .05, f.height, false);
    }
  }

  /* neighbours' houses: outline and heights from the plan, roof shape and windows made up */
  const house = (g, c, eaves, ridge, dir, wall, roof, windows) => {
    const p = cw(c); walls(g, wall, p, G0, eaves);
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], P = ([x, z], y) => [x, y, z];
    if (!ridge) flat(g, 'post', eaves, p);
    else {
      const [a, b, d, e] = dir === 'depth' ? c : [c[1], c[2], c[3], c[0]], r0 = mid(a, b), r1 = mid(d, e), hip = .001; /* a-b and d-e are the gables */
      for (const [u, v, r] of [[a, b, r0], [d, e, r1]]) { tri(g, wall, P(u, eaves), P(v, eaves), P(r, ridge - hip)); tri(g, wall, P(v, eaves), P(u, eaves), P(r, ridge - hip)); }
      quad(g, roof, P(b, eaves), P(d, eaves), P(r1, ridge), P(r0, ridge)); quad(g, roof, P(e, eaves), P(a, eaves), P(r0, ridge), P(r1, ridge));
    }
    if (windows) p.forEach((b, i) => {
      const a = p.at(i - 1), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(len / 2.6); if (!n) return; const nx = -(b[1] - a[1]) / len, nz = (b[0] - a[0]) / len, w = 1.2 / len / 2;
      for (let y = 1; y + 1.3 < eaves; y += 2.8) for (let k = 0; k < n; k++) { const t = (k + .5) / n, f = s => [a[0] + (b[0] - a[0]) * s + nx * .02, a[1] + (b[1] - a[1]) * s + nz * .02], u = f(t - w), v = f(t + w); quad(g, 'glass', P(u, y), P(v, y), P(v, y + 1.3), P(u, y + 1.3)); quad(g, 'glass', P(v, y), P(u, y), P(u, y + 1.3), P(v, y + 1.3)); }
    });
  };
  plan.buildings.forEach((b, i) => b.blocks.forEach(k => { house('plan', k.corners, k.eaves, k.ridge, k.along, i ? 'brick' : 'brick2', 'tiles', true); stop(k.corners, .05, true); }));

  /* boundary of the plot and front, side and back of the building zone */
  const ribbon = (m, pts, w, y) => pts.forEach((b, i) => { const s = [pts.at(i - 1), b]; flat('lines', m, y, [...shift(s, -w / 2), ...shift(s, w / 2).reverse()]); });
  ribbon('line', site.plot, .1, .004); for (const [x, z] of site.plot) box('lines', 'line', x - .04, G0, z - .04, x + .04, .6, z + .04);
  ribbon('zone', corners4(plan.zone.rect), .07, .002); ribbon('zone', corners4(plan.zone.oneStorey), .07, .002);

  /* made up: terrace, planting */
  const paved = r => { flat('made', 'paving', -.004, corners4(r)); };
  paved(im.terrace);
  const blob = (g, m, x, y, z, r, sy = 1) => { const s = new THREE.IcosahedronGeometry(r, 2), p = s.attributes.position, h = rnd() * 9; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / r, b = p.getY(i) / r, c = p.getZ(i) / r, k = 1 + .12 * Math.sin(a * 5 + h) * Math.cos(c * 6 + h) + .07 * Math.sin(b * 9 + a * 7 + h); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * sy, p.getZ(i) * k); } s.translate(x, y, z); add(g, m, s); };
  for (const [x, z, h] of im.trees) {
    const m = ['leaf', 'leaf2', 'leaf3'][Math.floor(rnd() * 3)], r = h * .24, t = new THREE.CylinderGeometry(h * .016, h * .026, h * .5, 8); t.translate(x, h * .25, z); add('made', 'trunk', t);
    blob('made', m, x, h * .66, z, r, 1.25); for (let i = 0; i < 4; i++) { const a = i * 1.57 + rnd(); blob('made', m, x + Math.cos(a) * r * .62, h * (.52 + .2 * rnd()), z + Math.sin(a) * r * .62, r * .66); }
    blockers.push([[x, z], [x, z + .01], h * .026, 'made']);
  }
  for (const [x, z, h] of im.shrubs) blob('made', rnd() > .5 ? 'leaf2' : 'leaf3', x, h * .42, z, h * .5, .95);
  /* made up: the largest two-storey houses that fit the zones of the other plots */
  for (const o of plan.lots) { const c = corners4(o.zone); house('future', c, im.futureHouses.eaves, im.futureHouses.ridge, 'width', 'ghost', 'ghost'); c.forEach((p, i) => blockers.push([c.at(i - 1), p, .05, 'future'])); }

  const layers = {};
  for (const [k, pos] of Object.entries(bag)) {
    const [g, m] = k.split('|'), geo = new THREE.BufferGeometry(), up = new Float32Array(pos.length / 3 * 2); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    const n = geo.attributes.normal; for (let i = 0; i < up.length / 2; i++) { const j = i * 3, a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)); up[i * 2] = b > .6 ? pos[j] : a > .6 ? pos[j + 2] : pos[j]; up[i * 2 + 1] = b > .6 ? pos[j + 2] : pos[j + 1]; }
    geo.setAttribute('uv', new THREE.BufferAttribute(up, 2));
    if (/leaf/.test(m)) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) n.setY(i, n.getY(i) + .25); }
    const o = new THREE.Mesh(geo, M[m]); o.name = k; o.receiveShadow = m !== 'ghost'; o.castShadow = !/ground|lawn|meadow|verge|road|kerb|bike|paving|pavers|stone|line|zone|wire|ghost|iron|water|bank/.test(m); if (m === 'ghost') o.renderOrder = 3;
    (layers[g] ??= Object.assign(new THREE.Group(), { name: g })).add(o);
  }
  group.add(...Object.values(layers));

  /* where am I, for the text next to the map */
  const strip = (a, b) => [...S[a], ...[...(S[b] || F[b])].reverse()];
  const zones = [[site.plot, null], ...plan.lots.map(o => [o.corners, o.name]), [plan.behind.corners, plan.behind.name], [strip('plotLine', 'nearVerge'), plan.street.bikePath.name], [strip('nearVerge', 'farKerb'), plan.street.name]];
  const where = (x, z) => { const o = zones.find(([p]) => inPolygon(p, x, z)); return !o ? ['Outside', 'Not part of the plot'] : o[1] ? [o[1], 'Not part of the plot'] : [z > H.footprint[1] ? 'Front garden' : z < 0 ? 'Garden' : 'Beside the house', `${plan.plot.name}, ${Math.round(site.area)} m²`]; };
  /* true when a person of radius r cannot stand here */
  const blocked = (x, z, r, shown) => blockers.some(([a, b, half, layer]) => { if (layer && !shown[layer]) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz) < half + r; }) || inPolygon(hole, x, z);
  return { group, layers, where, blocked };
}
