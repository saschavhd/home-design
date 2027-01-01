/* Draws the 2D plans as SVG text from the prepared house. No browser needed, so scripts/build.mjs uses it too. */
import { size } from './house.js';
const INK = '#1d1d1f', GREY = '#4a4a4f', LINE = '#77777d', WALL = '#2b2b2e', BLUE = '#2f6fb5', GLASS = '#bfe0f7', SUN = '#8a4b00';
const n = v => +v.toFixed(1), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attrs = o => Object.entries(o).map(([k, v]) => v == null ? '' : ` ${k}="${v}"`).join('');

export const VIEWS = [['ground', 'Ground floor'], ['first', 'First floor'], ['attic', 'Attic'], ['section', 'Section'], ['bathroom', 'Bathroom'], ['site', 'Site']];

function pen(k, ox, oy) {
  const X = x => n(ox + x * k), Y = y => n(oy + y * k), out = [];
  const add = s => { out.push(s); };
  const rect = ([x, y, w, d], o) => add(`<rect x="${X(x)}" y="${Y(y)}" width="${n(w * k)}" height="${n(d * k)}"${attrs(o)}/>`);
  const line = (x1, y1, x2, y2, o) => add(`<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}"${attrs({ stroke: LINE, ...o })}/>`);
  const poly = (pts, o) => add(`<polygon points="${pts.map(p => `${X(p[0])},${Y(p[1])}`).join(' ')}"${attrs(o)}/>`);
  const circle = (x, y, r, o) => add(`<circle cx="${X(x)}" cy="${Y(y)}" r="${n(r * k)}"${attrs(o)}/>`);
  /* lines of text centred on a point; a line is a string or [string, size, weight, colour] */
  const text = (x, y, lines, o = {}) => {
    const { s = 13, weight = 600, fill = INK, vertical, halo, anchor = 'middle' } = o;
    const L = [].concat(typeof lines === 'string' ? lines.split('\n') : lines).map(l => Array.isArray(l) ? l : [l]);
    const hs = L.map(l => (l[1] || s) * 1.25), H = hs.reduce((a, b) => a + b, 0); let t = -H / 2;
    const spans = L.map((l, i) => { const b = t + hs[i] / 2 + (l[1] || s) * .35; t += hs[i]; return `<text x="0" y="${n(b)}"${attrs({ 'font-size': l[1] || s, 'font-weight': l[2] || weight, fill: l[3] || fill })}>${esc(l[0])}</text>`; });
    add(`<g transform="translate(${X(x)} ${Y(y)})${vertical ? ' rotate(90)' : ''}" text-anchor="${anchor}"${halo ? ' paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round"' : ''}>${spans.join('')}</g>`);
  };
  return { X, Y, k, add, rect, line, poly, circle, text, out };
}
const wrap = (w, h, title, p, box) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(box || [0, 0, w, h]).map(n).join(' ')}" width="${n(w)}" height="${n(h)}" font-family="Inter, 'Helvetica Neue', Arial, sans-serif" role="img" aria-label="${esc(title)}">\n<rect x="${n(box ? box[0] : 0)}" y="${n(box ? box[1] : 0)}" width="${n(w)}" height="${n(h)}" fill="#fbfbfa"/>\n${p.out.join('\n')}\n</svg>\n`;

/* the label of a piece of furniture, turned a quarter when that is the way it fits */
function boxLabel(p, r, label, s = 9) {
  if (!label) return;
  const L = label.replace('{size}', size(r)).split('\n'), long = Math.max(...L.map(l => l.length)) * s * .54, w = r[2] * p.k, d = r[3] * p.k;
  p.text(r[0] + r[2] / 2, r[1] + r[3] / 2, L, { s, weight: 400, fill: GREY, vertical: long > w - 2 && d > w });
}
const dash = { fill: '#fafafa', stroke: LINE, 'stroke-dasharray': '3 2' };
/* pieces that are more than a dashed box */
const SHAPES = {
  kitchen(p, f) {
    const [g, s] = [f.garden, f.side]; p.poly([[g[0], g[1]], [g[0] + g[2], g[1]], [g[0] + g[2], g[1] + g[3]], [s[0] + s[2], g[1] + g[3]], [s[0] + s[2], s[1] + s[3]], [g[0], s[1] + s[3]]], dash);
    p.rect(f.sink, { fill: '#fff', stroke: LINE, rx: 3 }); p.rect(f.hob, { fill: '#fff', stroke: GREY, rx: 3 });
    p.text(f.hob[0] + f.hob[2] / 2, f.hob[1] + f.hob[3] / 2, 'hob', { s: 9, weight: 400 }); p.text(f.sink[0] + f.sink[2] / 2, f.sink[1] + f.sink[3] / 2, 'sink', { s: 9, weight: 400 });
    p.text((g[0] + f.sink[0]) / 2, g[1] + g[3] / 2, `worktop\n${g[2].toFixed(2)} m`, { s: 9, weight: 400, fill: GREY });
  },
  fridge(p, f) { p.rect(f.reserve, { fill: 'none', stroke: LINE, 'stroke-dasharray': '3 2' }); p.rect(f.rect, { fill: '#dfe9f2', stroke: INK, 'stroke-width': 1.5 }); p.text(f.rect[0] + f.rect[2] / 2, f.rect[1] + f.rect[3] / 2, f.label, { s: 9 }); },
  dining(p, f) {
    const [x, y, w, d] = f.rect, c = (cx, cy) => p.rect([cx - .24, cy - .24, .48, .48], { ...dash, rx: 5 });
    for (const q of [-.34, .34]) { c(x - .15, y + d / 2 + q); c(x + w + .15, y + d / 2 + q); } c(x + w / 2, y - .15); c(x + w / 2, y + d + .15);
    const e = (f.extended - d) / 2; p.rect([x, y - e, w, f.extended], { fill: 'none', stroke: LINE, 'stroke-dasharray': '1 3' });
    p.rect(f.rect, { ...dash, fill: '#fff' }); boxLabel(p, f.rect, f.label);
  },
  /* a desk with one chair, in the middle or at "seat" (a position along the wall) */
  desk(p, f) { const [x, y, w, d] = f.rect, v = f.front === 'e' || f.front === 'w', s = f.front === 's' || f.front === 'e' ? 1 : -1, c = v ? [x + w / 2 + s * (w / 2 + .15), f.seat ?? y + d / 2] : [f.seat ?? x + w / 2, y + d / 2 + s * (d / 2 + .15)]; p.rect([c[0] - .24, c[1] - .24, .48, .48], { ...dash, rx: 5 }); p.rect(f.rect, dash); boxLabel(p, f.rect, f.label); },
  sofa(p, f) {
    const [x, y, w, d] = f.rect, c = f.chaise, b = .92; /* U shape, back against the right side */
    p.poly([[x, y], [x + w, y], [x + w, y + d], [x, y + d], [x, y + d - c], [x + w - b, y + d - c], [x + w - b, y + c], [x, y + c]], dash);
    boxLabel(p, [x + w - b, y + c, b, d - 2 * c].map((v, i) => i === 1 ? y : i === 3 ? d : v), f.label.replace('{size}', size(f.rect)));
  },
  'coffee-table'(p, f) { p.rect(f.rect, { ...dash, fill: '#efe3d2' }); },
  'corner-tub'(p, f) { const [x, y, w, d] = f.rect, e = f.straight; p.poly([[x, y], [x + w, y], [x + w, y + e], [x + e, y + d], [x, y + d]], { ...dash, fill: p.detail ? '#ece6f3' : '#fafafa' }); p.text(x + w * .42, y + d * .42, f.label.replace('{size}', size(f.rect)), { s: p.detail ? 11 : 9, weight: 400, fill: GREY }); },
  'false-wall'(p, f) { p.rect(f.rect, { fill: '#c9c9ce' }); },
  shower(p, f) {
    const [x, y, w, d] = f.rect; p.rect(f.rect, p.detail ? { fill: '#dcebf5', stroke: BLUE } : dash);
    p.rect([x, y - .03, f.glass, .04], { fill: BLUE });
    if (!p.detail) return boxLabel(p, f.rect, f.label);
    p.rect([x + .04, y + d - .09, w - .08, .06], { fill: '#7d8a96' });
    for (const t of f.taps) p.rect([x, y + t - .06, .05, .12], { fill: INK });
    for (const [a, b] of f.heads) { const L = a < w / 2; p.rect(L ? [x, y + b - .02, a, .04] : [x + a, y + b - .02, w - a, .04], { fill: BLUE }); p.circle(x + a, y + b, .1, { fill: BLUE }); }
    const [a, b] = f.heads; p.text(x + w / 2, y + a[1] - .2, `${(b[0] - a[0]).toFixed(2)} m`, { s: 11, weight: 700, fill: BLUE });
    p.text(x + f.glass + (w - f.glass) / 2, y - .12, `${(w - f.glass).toFixed(2)} m`, { s: 11, weight: 700, fill: BLUE });
    p.text(x + w / 2, y + .97, `slab ${size(f.rect)}`, { s: 11, weight: 400, fill: GREY });
  },
  toilet(p, f) { const [x, y, w, d] = f.rect, v = f.front === 's' || f.front === 'n'; p.rect(f.rect, { ...dash, rx: 3 }); p.add(`<ellipse cx="${p.X(x + w / 2)}" cy="${p.Y(y + d / 2 + (f.front === 's' ? .08 : 0))}" rx="${n((v ? .13 : .18) * p.k)}" ry="${n((v ? .17 : .13) * p.k)}" fill="none" stroke="${LINE}"/>`); },
  'table-tennis'(p, f) { const [x, y, w, d] = f.rect; p.rect(f.rect, { fill: '#e3edf5', stroke: LINE, 'stroke-dasharray': '3 2' }); p.line(x + w / 2, y - .15, x + w / 2, y + d + .15, {}); p.text(x + w / 2, y + d + .27, f.label.replace('{size}', size(f.rect)), { s: 10, weight: 400, fill: GREY }); },
};
function furniture(p, house, level) {
  for (const f of house.H.furniture) {
    if (f.level !== level) continue;
    if (SHAPES[f.type]) SHAPES[f.type](p, f); else { p.rect(f.rect, dash); boxLabel(p, f.rect, f.label, p.detail ? 11 : 9); }
    if (f.sideLabel) p.text(f.rect[0] - .05, f.rect[1] + .06, f.sideLabel, { s: 9, weight: 400, fill: GREY, anchor: 'end' });
  }
}
function measures(p, house, level, detail) {
  for (const m of house.H.measures) {
    if (m.level !== level || (m.detail && !detail)) continue;
    const { from, to, gap } = house.measure(m), x = m.axis === 'x', o = { stroke: BLUE, 'stroke-width': 1 }, mid = (from + to) / 2, t = .05;
    if (x) { p.line(from, m.at, to, m.at, o); for (const e of [from, to]) p.line(e, m.at - t, e, m.at + t, o); p.text(mid, m.at - .13, gap.toFixed(2), { s: p.detail ? 11 : 9, weight: 700, fill: BLUE, halo: 1 }); }
    else { p.line(m.at, from, m.at, to, o); for (const e of [from, to]) p.line(m.at - t, e, m.at + t, e, o); p.text(m.at + (p.detail ? .17 : .24), mid, gap.toFixed(2), { s: p.detail ? 11 : 9, weight: 700, fill: BLUE, halo: 1 }); }
  }
}
function swings(p, level) {
  const V = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  for (const d of level.doors) {
    if (!d.swing) continue; const s = d.swing, c = V[s.closed], o = V[s.open], len = c[0] ? d.rect[2] : d.rect[3], [hx, hy] = s.hinge, r = n(len * p.k);
    const a = [hx + o[0] * len, hy + o[1] * len], b = [hx + c[0] * len, hy + c[1] * len], sweep = o[0] * c[1] - o[1] * c[0] > 0 ? 1 : 0;
    p.add(`<path d="M${p.X(hx)} ${p.Y(hy)}L${p.X(a[0])} ${p.Y(a[1])}A${r} ${r} 0 0 ${sweep} ${p.X(b[0])} ${p.Y(b[1])}" fill="none" stroke="${BLUE}"/>`);
  }
}
function stair(p, s) {
  const [a, b] = s.x, w = b - a, d = s.start - s.turn, o = { stroke: '#8a8a90' };
  p.rect([a, s.end, w, s.start - s.end], { fill: '#f1f1f3', stroke: '#6b6b70' });
  for (let i = 0; i <= s.straight; i++) { const y = s.turn - i * s.tread; if (y > s.end + .01) p.line(a, y, b, y, o); }
  /* turning steps fan out from the corner post, as in the 3D model */
  for (let i = 1; i < s.winders; i++) { const t = i * Math.PI / 2 / s.winders, k = Math.min(w / Math.sin(t), d / Math.cos(t)); p.line(a, s.turn, a + k * Math.sin(t), s.turn + k * Math.cos(t), o); }
}
/* arrow to true north, centred on a point of the drawing */
function north(p, cx, cy, r, house = p.house) {
  const [x, y] = house.compass.toPlan(0, 1), at = (f, g = 0) => `${n(cx + (x * f - y * g) * r)},${n(cy + (y * f + x * g) * r)}`;
  p.add(`<line x1="${at(-1).replace(',', '" y1="')}" x2="${at(.6).replace(',', '" y2="')}" stroke="${INK}" stroke-width="2"/><polygon points="${at(1.1)} ${at(.4, .36)} ${at(.4, -.36)}" fill="${INK}"/><text x="${n(cx + x * r * 1.65)}" y="${n(cy + y * r * 1.65 + 4.5)}" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">N</text>`);
}
/* outside sizes, orientation and sun: the same frame round every plan */
function frame(p, house) {
  p.house = house; const { W, D } = house, c = { s: 10, weight: 400, fill: GREY };
  p.text(W / 2, -.96, 'GARDEN ↑', { s: 11, weight: 700 }); p.text(2.2, D + .37, 'STREET ↓', { s: 11, weight: 700 });
  p.text(W / 2, -.55, `${W.toFixed(2)} m (gross)`, c); p.line(0, -.24, W, -.24, {}); p.text(-.3, D / 2, `${D.toFixed(2)} m (gross)`, { ...c, vertical: 1 });
  const s = { s: 10, fill: SUN }, w = house.compass.wind; p.text(8, -.5, `${w('garden')} · morning sun`, s); p.text(7.8, D + .37, `${w('street')} · afternoon + evening sun`, s); p.text(W + .27, D / 2, `${w('right')} · sun for most of the day`, { ...s, vertical: 1 });
  north(p, 38, 40, 16);
}
const K = 56, OX = 70, OY = 74, PW = 10 * K + 130, frameHeight = D => D * K + 120;

function floor(house, l, detail) {
  const { H, W, D, T } = house, L = H.levels[l], p = detail || pen(K, OX, OY);
  if (!detail) frame(p, house);
  p.rect([0, 0, W, D], { fill: WALL });
  const rooms = nested => L.rooms.filter(r => !!r.nested === nested).forEach(r => r.rects.forEach(q => p.rect(q, { fill: '#fff', stroke: '#fff', 'stroke-width': .8 })));
  rooms(false);
  for (const s of house.stairs) if (s.level === l) stair(p, s);
  for (const r of L.innerWalls) p.rect(r, { fill: WALL });
  for (const w of L.lowWalls) p.rect(w.rect, { fill: WALL });
  rooms(true);
  for (const d of L.doors) p.rect(d.rect, { fill: '#fff', stroke: BLUE });
  for (const w of L.windows) {
    const [x, y, a, b] = house.windowRect(w), v = w.wall === 'left' || w.wall === 'right', t = .16;
    const pane = v ? [x + (a - t) / 2, y, t, b] : [x, y + (b - t) / 2, a, t];
    /* a window we have not decided on: only a dashed outline in the wall, with its name outside */
    if (w.optional) { p.rect(pane, { fill: w.optional.show ? GLASS : 'none', stroke: '#8fc1ee', 'stroke-dasharray': '4 3' }); if (!detail) p.text(v ? (w.wall === 'right' ? W + .14 : -.14) : x + a / 2, v ? y + b / 2 : w.wall === 'garden' ? -.12 : D + .12, 'optional window', { s: 9, weight: 600, fill: BLUE, vertical: v }); continue; }
    p.rect(pane, { fill: GLASS, stroke: BLUE });
    if (w.toFloor) p.line(v ? x + a / 2 : x, v ? y : y + b / 2, v ? x + a / 2 : x + a, v ? y + b : y + b / 2, { stroke: BLUE });
    if (w.label && !detail) p.text(x + a / 2, w.wall === 'garden' ? -.12 : D + .12, w.label, { s: 9, weight: 600, fill: BLUE });
  }
  swings(p, L); furniture(p, house, L.id); measures(p, house, L.id, !!detail);
  if (detail) return p;
  for (const s of house.stairs) {
    if (s.level !== l) continue; const x = (s.x[0] + s.x[1]) / 2, up = l ? 'to attic ↑' : 'UP ↑', low = L.lowWalls[0];
    const y = (Math.max(s.end, low ? low.rect[1] + low.rect[3] : 0) + s.turn) / 2;
    p.rect([x - .4, y - .15, .8, .3], { fill: '#f1f1f3' }); p.text(x, y, up, { s: l ? 9 : 10, weight: 700 });
    p.text(s.x[0] - .06, s.turn + (l ? .42 : .14), l ? 'attic →' : 'start →', { s: 9, anchor: 'end' });
  }
  if (l) p.text((house.stairs[0].x[0] + house.stairs[0].x[1]) / 2, house.stairs[0].end - .22, '↑ from hall', { s: 9, fill: BLUE });
  const e = L.doors.find(d => d.entrance); if (e) p.text(e.rect[0] + e.rect[2] / 2, e.rect[1] + .21, '▲ entrance', { s: 9, weight: 700, fill: BLUE });
  for (const t of L.labels) {
    const a = t.size ? [t.size[0] * t.size[1]] : t.room ? [house.area(l, t.room)] : [], m = a.map(v => `${v.toFixed(1)} m²`), dim = t.size && `${t.size[0].toFixed(2)} × ${t.size[1].toFixed(2)} m`;
    const sub = t.size ? (t.vertical ? dim : `${dim} · ${m}`) : m[0];
    p.text(t.at[0], t.at[1], [[t.text, t.vertical || t.small ? 11 : 13], ...(sub ? [[sub, 10, 400, GREY]] : [])], { vertical: t.vertical, halo: 1 });
  }
  return wrap(PW, frameHeight(D), `${H.version} ${L.name}`, p);
}

function attic(house) {
  const { H, W, D, T, roof } = house, p = pen(K, OX, OY), hatch = house.hatch.leaves, l = H.levels.length - 1;
  frame(p, house);
  p.rect([0, 0, W, D], { fill: WALL }); p.rect([T, T, W - 2 * T, D - 2 * T], { fill: '#d9d7d0' });
  const h = roof.headroomFrom(2); p.rect([T, h, W - 2 * T, D - 2 * h], { fill: '#fff' });
  for (const y of [h, D - h]) p.line(T, y, W - T, y, { 'stroke-dasharray': '6 3' });
  p.text(T + .1, h - .14, 'less than 2 m headroom', { s: 9, weight: 400, fill: GREY, anchor: 'start' }); p.text(T + .1, D - h + .14, 'less than 2 m headroom', { s: 9, weight: 400, fill: GREY, anchor: 'start' });
  p.line(0, D / 2, W, D / 2, { stroke: '#a3341f', 'stroke-dasharray': '10 3 2 3' }); p.text(W - T - .1, D / 2 - .14, `ridge, ${(roof.under(D / 2) - roof.eaves).toFixed(2)} m high inside`, { s: 9, fill: '#a3341f', anchor: 'end' });
  const [g0, g1] = roof.side; for (const s of H.roof.sideWindows.walls) p.rect([(s === 'left' ? 0 : W - T) + (T - .16) / 2, g0, .16, g1 - g0], { fill: GLASS, stroke: BLUE });
  const [v0, v1] = roof.windowY; let from = 0;
  for (const [a, b] of [...roof.windows, [W, W]]) { const y = (v0 + v1) / 2; p.line(from, y, a, y, { stroke: BLUE }); p.text((from + a) / 2, y - .13, `${(a - from).toFixed(2)}`, { s: 9, weight: 700, fill: BLUE, halo: 1 }); from = b; }
  const rw = H.roof.roofWindows; for (const [a, b] of roof.windows) { p.rect([a, v0, b - a, v1 - v0], { fill: GLASS, stroke: BLUE, 'fill-opacity': .8 }); p.text((a + b) / 2, (v0 + v1) / 2, `roof\nwindow\n${rw.width.toFixed(2)} ×\n${rw.length.toFixed(2)}`, { s: 9, weight: 400 }); }
  furniture(p, house, H.levels[l].id);
  const s = house.stairs[1]; p.rect(house.hatch.panel, { fill: '#f6efe4', stroke: '#a5835a', 'stroke-dasharray': '3 2' }); p.text(hatch[0] + hatch[2] / 2, hatch[1] + hatch[3] + house.hatch.panel[3] / 2 + .04, 'fixed panel', { s: 8, halo: 1 }); p.rect(hatch, { fill: '#efe3d2', stroke: '#a5835a' }); p.line(hatch[0] + hatch[2] / 2, hatch[1], hatch[0] + hatch[2] / 2, hatch[1] + hatch[3], { stroke: '#a5835a' });
  p.text(hatch[0] + hatch[2] / 2, hatch[1] + hatch[3] / 2, `hatch ${size(hatch)}`, { s: 10, vertical: 1, halo: 1 });
  p.text(hatch[0] + hatch[2] + .1, s.end + .22, `◀ stair arrives here,\n${(roof.under(s.end) - roof.eaves).toFixed(2)} m headroom`, { s: 9, fill: BLUE, halo: 1, anchor: 'start' });
  for (const t of H.levels[l].labels) p.text(t.at[0], t.at[1] + .3, [[t.text], [`${((W - 2 * T) * (D - 2 * h)).toFixed(1)} m² with 2 m headroom or more`, 10, 400, GREY]], { halo: 1 });
  return wrap(PW, frameHeight(D), `${H.version} Attic`, p);
}

/* cut from street (left) to garden (right), at the stairs */
function section(house) {
  const { H, D, T, roof } = house, st = H.heights.storey, slab = st - H.heights.ceiling, top = roof.outer(D / 2), k = 52, p = pen(k, 90, 50);
  const x = y => D - y, z = h => top - h, box = (y0, y1, h0, h1, o) => p.rect([x(Math.max(y0, y1)), z(h1), Math.abs(y1 - y0), h1 - h0], o), dark = { fill: WALL, stroke: WALL, 'stroke-width': .8 };
  p.rect([-.6, z(house.ground), D + 1.2, .3], { fill: '#d9d9d4' });
  /* street and garden walls, with the windows at the cut */
  for (const y of [0, D - T]) box(y, y + T, house.ground, roof.eaves, dark);
  box(T, D - T, house.ground, 0, { fill: '#c9c8c2' });
  const cut = (house.stairs[0].x[0] + house.stairs[0].x[1]) / 2;
  H.levels.forEach((L, l) => { for (const w of L.windows || []) { if (w.optional && !w.optional.show) continue; if (!['garden', 'street'].includes(w.wall) || cut < w.from || cut > w.from + w.width) continue; const y = w.wall === 'garden' ? 0 : D - T; box(y, y + T, l * st + (w.toFloor ? 0 : H.heights.sill), l * st + H.heights.windowTop, { fill: GLASS, stroke: BLUE }); } });
  p.poly([[x(D), z(roof.eaves)], [x(D / 2), z(top)], [x(0), z(roof.eaves)], [x(0), z(roof.under(0))], [x(D / 2), z(roof.under(D / 2))], [x(D), z(roof.under(D))]], dark);
  const [o1, o2] = house.openings; for (const [o, h] of [[o1, st], [o2, 2 * st]]) for (const [a, b] of [[T, o[1]], [o[1] + o[3], D - T]]) if (b - a > .01) box(a, b, h - slab, h, dark);
  box(o2[1], o2[1] + o2[3], 2 * st - .05, 2 * st, { fill: '#c98a4b' });
  /* the roof window is beside the cut, the side window behind it: both dashed */
  const [a, b] = roof.windowY; p.poly([[x(a), z(roof.outer(a))], [x(b), z(roof.outer(b))], [x(b), z(roof.under(b))], [x(a), z(roof.under(a))]], { fill: GLASS, stroke: BLUE, 'stroke-dasharray': '3 2' });
  box(...roof.side, roof.eaves + H.heights.sill, roof.eaves + H.heights.windowTop, { fill: 'none', stroke: BLUE, 'stroke-dasharray': '3 2' });
  const low = H.levels[0].lowWalls[0]; box(low.rect[1], low.rect[1] + low.rect[3], 0, low.height, dark);
  for (const s of house.stairs) {
    let y = s.start, h = s.base; const pts = [[y, h]]; for (let i = 1; i <= s.risers; i++) { h += s.rise; pts.push([y, h]); if (i < s.risers) { y -= i <= s.winders ? (s.start - s.turn) / s.winders : s.tread; pts.push([y, h]); } }
    p.add(`<polyline points="${pts.map(q => `${p.X(x(q[0]))},${p.Y(z(q[1]))}`).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="2.5"/>`);
  }
  const e = house.stairs[1].end, u = roof.under(e); p.line(x(e), z(roof.eaves), x(e), z(u), { stroke: '#1f5a99', 'stroke-width': 3 }); p.text(x(e) + .1, z(roof.eaves + .5), `${(u - roof.eaves).toFixed(2)} m`, { s: 13, weight: 700, fill: '#1f5a99', anchor: 'start', halo: 1 });
  p.text(x(2.2), z(roof.eaves + .35), 'Attic', { s: 12, weight: 400 }); p.text(x(2.2), z(st + 1.3), 'First floor', { s: 12, weight: 400 }); p.text(x(2.2), z(1.3), 'Ground floor', { s: 12, weight: 400 });
  p.text(x(low.rect[1] - .75), z(1.05), 'WC', { s: 10, weight: 600 }); p.text(x(o2[1] + 1.2), z(roof.eaves + .16), 'hatch', { s: 10, weight: 600, fill: '#8a5a24' });
  p.text(x(1.2), z(roof.outer(1.2) + .55), 'roof window', { s: 10, weight: 400, fill: BLUE, anchor: 'start' });
  p.text(0, z(-.55), 'STREET', { s: 11, weight: 700, anchor: 'start' }); p.text(D, z(-.55), 'GARDEN', { s: 11, weight: 700, anchor: 'end' });
  for (const [h, t] of [[0, 'ground floor ±0.00'], [st, `first floor +${st.toFixed(2)} m`], [roof.eaves, `kroonlijst +${roof.eaves.toFixed(2)} m\n(${(roof.eaves - house.ground).toFixed(2)} m above the ground)`], [top, `nok +${top.toFixed(2)} m`]]) { p.line(D + .05, z(h), D + .7, z(h), {}); p.text(D + .75, z(h), t, { s: 11, weight: 400, fill: GREY, anchor: 'start' }); }
  p.text(D + .75, z(house.ground - .25), `ground −${(-house.ground).toFixed(2)} m`, { s: 11, weight: 400, fill: GREY, anchor: 'start' });
  return wrap(90 + (D + .7) * k + 170, 50 + (top + .9) * k, `${H.version} Section through the stairs`, p);
}

/* the bathroom at a larger scale: the first floor, cut down to that room */
function bathroom(house) {
  const l = house.levelIndex('first'), R = house.H.levels[l].rooms.find(r => r.name === 'Bathroom').rects, k = 145, m = 24, p = pen(k, m, m); p.detail = true; const t = house.H.walls.interior, w = Math.max(...R.map(r => r[0] + r[2])) + t, d = Math.max(...R.map(r => r[1] + r[3])) + t, L = house.H.levels[l].labels.find(q => q.room === 'Bathroom').at, hall = house.H.levels[l].rooms.find(r => r.name === 'Landing and corridor').rects[0]; floor(house, l, p);
  p.text(L[0] + .25, L[1], [['Bathroom', 14], [`${house.area(l, 'Bathroom').toFixed(1)} m²`, 11, 400, GREY]]); p.text(2.45, hall[1] + hall[3] / 2, 'landing', { s: 11, weight: 400, fill: GREY });
  const box = [0, 0, w * k + 2 * m, d * k + 2 * m];
  p.add(`<path d="M-2 -2H${n(box[2] + 2)}V${n(box[3] + 2)}H-2ZM${m} ${m}V${n(m + d * k)}H${n(m + w * k)}V${m}Z" fill="#fbfbfa" fill-rule="evenodd"/>`);
  return wrap(box[2], box[3], `${house.H.version} Bathroom`, p, box);
}
/* the plot, the street and the neighbours. Solid = from the subdivision plan or decided, dashed green = imagined */
function siteplan(house) {
  const { H, W, D, site } = house, { plan, imagined: im, lines: l, gaps } = site, k = 10.4, x0 = -37, x1 = 36, y0 = -35, y1 = 33.4, p = pen(k, -x0 * k, -y0 * k), GREEN = '#3f7d3a', RED = '#a3341f';
  const w = (x1 - x0) * k, h = (y1 - y0) * k, small = { s: 9, weight: 400, fill: GREY };
  /* lines of the drawing run on straight to the edge of the page */
  const on = q => { const end = (a, b, x) => [x, b[1] + (b[1] - a[1]) / (b[0] - a[0]) * (x - b[0])]; return [end(q[1], q[0], x0), ...q, end(q.at(-2), q.at(-1), x1)]; };
  const band = (a, b, fill) => p.poly([...on(a), ...on(b).reverse()], { fill }), path = (q, o) => p.add(`<polyline points="${q.map(c => `${p.X(c[0])},${p.Y(c[1])}`).join(' ')}"${attrs({ fill: 'none', stroke: LINE, ...o })}/>`);
  const mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  p.add(`<clipPath id="site-page"><rect width="${n(w)}" height="${n(h)}"/></clipPath><g clip-path="url(#site-page)">`);
  p.rect([x0, y0, x1 - x0, y1 - y0], { fill: '#f4f7ef' });
  band(l.plotLine, l.nearVerge, '#ecd2c4'); band(l.nearVerge, l.nearKerb, '#e3ead6'); band(l.nearKerb, l.nearEdge, '#cfcfcc'); band(l.nearEdge, l.farEdge, '#dededf'); band(l.farEdge, l.farKerb, '#cfcfcc'); band(l.farKerb, l.farStrips[0], '#e3ead6'); band(l.farStrips[0], l.farStrips[1], '#ececea');
  for (const q of [l.plotLine, l.nearVerge, l.nearKerb, l.nearEdge, l.farEdge, l.farKerb, ...l.farStrips]) path(on(q), { 'stroke-width': .7 });
  path(on(site.middle), { 'stroke-width': .7, 'stroke-dasharray': '10 3 2 3' });
  p.poly(plan.behind.corners, { fill: '#eef3e6', stroke: LINE, 'stroke-width': .7 });
  for (const q of plan.lots) { p.poly(q.corners, { fill: '#fbfbfa', stroke: INK }); }
  p.poly(site.plot, { fill: '#e9f2df', stroke: RED, 'stroke-width': 2.4 });
  for (const q of [...plan.lots, { zone: plan.zone.rect, oneStorey: plan.zone.oneStorey }]) { p.rect(q.zone, { fill: '#fbe3c8', stroke: '#c07a2c', 'stroke-dasharray': '6 3' }); p.rect(q.oneStorey, { fill: '#fdf3e6', stroke: '#c07a2c', 'stroke-dasharray': '6 3' }); }
  const made = { fill: 'none', stroke: GREEN, 'stroke-dasharray': '3 2' };
  p.poly(site.driveway.shape, { fill: '#cfccc4', stroke: INK, 'stroke-width': .8 });
  for (const r of site.driveway.grassStrips) p.rect(r, { fill: '#b9d6a0' });
  for (const [x, y, w, h] of site.driveway.cars) { p.rect([x, y, w, h], { fill: 'none', stroke: '#555', 'stroke-dasharray': '3 2', rx: 4 }); p.text(x + w / 2, y + h / 2, 'car', { s: 9, halo: 1 }); }
  /* grass tiles: concrete with grass in the openings */
  p.add('<pattern id="grass-tiles" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#c4c2ba"/><rect x=".6" y=".6" width="2.8" height="2.8" rx=".7" fill="#8fb56e"/></pattern>');
  const paving = site.pathPaving === 'grass-tiles' ? 'url(#grass-tiles)' : '#c9c3b6';
  p.rect(im.terrace, { ...made, fill: '#e6e3dc' }); for (const r of site.frontPath) p.rect(r, { fill: '#c9c3b6' });
  for (const r of site.housePath) p.rect(r, { fill: paving });
  for (const [x, y, r] of im.shrubs) p.circle(x, y, r / 2, { ...made, fill: '#dbe8cf' });
  for (const [x, y, t] of im.trees) if (y > y0 + 2 && y < y1 - 2 && x > x0 + 2 && x < x1 - 2) p.circle(x, y, t * .28, { ...made, fill: '#cfe3c0', 'fill-opacity': .6 });
  for (const q of site.hedges) p.poly([...q.sides[0], ...[...q.sides[1]].reverse()], { fill: '#8fbf7a', stroke: GREEN, 'stroke-width': .7 });
  for (const f of plan.fences) path(f.line, { stroke: INK, 'stroke-width': f.kind === 'concrete' ? 2.2 : 1.4, 'stroke-dasharray': f.kind === 'concrete' ? '9 2' : '2 2' });
  for (const b of plan.buildings) { for (const q of b.blocks) p.poly(q.corners, { fill: '#e3c9c4', stroke: RED, 'stroke-width': .8 }); }
  for (const g of plan.gullies) p.rect(g, { fill: INK }); for (const [x, y] of plan.sewer) p.rect([x - .27, y - .27, .54, .54], { fill: INK });
  /* the house, with its ridge and the front door */
  p.rect([0, 0, W, D], { fill: WALL }); p.line(0, D / 2, W, D / 2, { stroke: '#fff', 'stroke-dasharray': '6 3' }); p.text(W / 2, D / 4, [['House', 13, 700, '#fff'], [`${W.toFixed(2)} × ${D.toFixed(2)} m`, 10, 400, '#fff']]);
  const e = H.levels[0].doors.find(d => d.entrance); if (e) p.text(e.rect[0] + e.rect[2] / 2, D - .8, '▼ door', { s: 9, fill: '#fff' });
  /* sizes: boundaries as written on the subdivision plan, free distances measured from the house */
  const [A, B, C, E] = site.plot, S = plan.plot.sides.map(v => v.toFixed(2)), big = { s: 11, weight: 700, fill: RED, halo: 1 }, dim = (a, b, t, o = {}) => { p.line(...a, ...b, { stroke: BLUE }); const v = Math.abs(a[0] - b[0]) < Math.abs(a[1] - b[1]), c = .35; for (const q of [a, b]) v ? p.line(q[0] - c, q[1], q[0] + c, q[1], { stroke: BLUE }) : p.line(q[0], q[1] - c, q[0], q[1] + c, { stroke: BLUE }); const m = mid(a, b, o.t); p.text(m[0] + (o.dx || 0), m[1] + (o.dy || 0), t, { s: 10, weight: 700, fill: BLUE, halo: 1 }); };
  p.text(mid(A, B)[0] + 5.2, B[1] - .95, S[0], big); p.text(mid(B, C, .74)[0] - 1.35, mid(B, C, .74)[1], S[1], { ...big, vertical: 1 }); p.text(mid(C, E)[0] + 3, C[1] + 1.25, S[2], big); p.text(E[0] + 1.35, mid(E, A, .26)[1], S[3], { ...big, vertical: 1 });
  dim([-gaps.leftStreet, D - .6], [0, D - .6], gaps.leftStreet.toFixed(2), { dy: -.9 }); dim([W, D - .6], [W + gaps.rightStreet, D - .6], gaps.rightStreet.toFixed(2), { dx: -.35, dy: -.9 }); dim([W, .1], [W + gaps.rightGarden, .1], gaps.rightGarden.toFixed(2), { dy: -.9 });
  dim([5.2, D], [5.2, D + gaps.street + .02], gaps.street.toFixed(2), { t: .55 }); dim([3.4, 0], [3.4, -gaps.garden], gaps.garden.toFixed(2), { dx: 2, t: .4 });
  { const v = site.driveway, y = D + 7.85, e = v.shape.find(q => q[0] === v.o0)[1] + .3; dim([v.x0, y], [v.x1, y], v.width.toFixed(2), { dy: .55 }); dim([v.o0, e], [v.o1, e], v.opening.width.toFixed(2), { dy: -.55 }); }
  p.text(plan.zone.rect[0] + 7.4, plan.zone.oneStorey[1] - .8, 'building zone', { s: 9, fill: '#8a5a24', halo: 1 });
  for (const [x, y, v] of plan.levels) { p.text(x, y - .2, `▽ ${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`, { ...small, s: 8, halo: 1 }); }
  p.text(7.4, -21.4, [[plan.plot.name, 16, 700, RED], [`${Math.round(site.area)} m²`, 12, 600]], { halo: 1 });
  for (const q of plan.lots) p.text(q.zone[0] + 4, -15, [[q.name, 13], [`not built on`, 9, 400, GREY]]); for (const q of plan.lots) p.text(q.zone[0] + 4, 2.5, 'building\nzone', { s: 9, weight: 400, fill: '#8a5a24' });
  p.text(-8, -33.2, 'land behind (not part of the plot): 57 m on to a ditch', small);
  p.text(plan.buildings[0].blocks[0].corners[0][0] + 6, -10.2, 'neighbour', { s: 10 }); p.text(-35, D + 5.7, 'neigh-\nbour', { s: 10 }); p.text(x1 - 12.5, 12, 'neighbour\'s garden', small); p.text(-31, -20, 'neighbour\'s\ngarden', small);
  p.text(-14, D + 10.93, 'bike path', { s: 9, weight: 600, fill: '#7a3b22' }); p.text(-8, D + 14.5, 'STREET', { s: 12, weight: 700 }); p.text(15.6, D + 14.55, `${plan.street.width.toFixed(2)} m`, small); p.text(23.5, D + 19.7, 'path or verge', small);
  p.text(B[0] + 2.6, -8.5, 'concrete fence', { ...small, vertical: 1 }); p.text(7, D + 11.95, 'hedge', { ...small, s: 8, fill: '#1f4d1b' });
  p.house = house; p.rect([x1 - 8.6, y0 + 1, 7.6, 7.2], { fill: '#fbfbfa', stroke: '#d5d5d9' }); north(p, p.X(x1 - 4.2), p.Y(y0 + 5), 24);
  const sx = x1 - 13, sy = 16; p.rect([sx, sy, 5, .3], { fill: INK }); p.rect([sx + 5, sy, 5, .3], { fill: '#fff', stroke: INK, 'stroke-width': .7 }); p.text(sx, sy - .8, '0', small); p.text(sx + 5, sy - .8, '5', small); p.text(sx + 10, sy - .8, '10 m', small);
  p.add('</g>'); return wrap(w, h, `${H.version} Site`, p);
}
export const draw = (house, view) => view === 'site' ? siteplan(house) : view === 'attic' ? attic(house) : view === 'section' ? section(house) : view === 'bathroom' ? bathroom(house) : floor(house, house.levelIndex(view));
