/* Reads house.json for both the 2D plans and the 3D walkthrough.
   Plan coordinates are metres from the garden-left outside corner: x to the right, y toward the street.
   A rect is [x, y, width, depth]. */
export const corners = ([x, y, w, d]) => [x, y, x + w, y + d];
export const inside = (r, x, y) => x > r[0] && x < r[2] && y > r[1] && y < r[3];
const uniq = a => [...new Set(a.map(v => +v.toFixed(4)))].sort((p, q) => p - q);

export function prepare(H) {
  const [W, D] = H.footprint, T = H.walls.exterior;
  const levelIndex = id => H.levels.findIndex(l => l.id === id);
  const windowRect = w => ({
    left: [0, w.from, T, w.width], right: [W - T, w.from, T, w.width],
    garden: [w.from, 0, w.width, T], street: [w.from, D - T, w.width, T],
  })[w.wall];

  /* stair numbers follow from start, turn, end and the number of risers */
  const stairs = H.stairs.map(s => {
    const level = levelIndex(s.from), straight = s.risers - s.winders - 1;
    return { ...s, level, base: level * H.heights.storey, rise: H.heights.storey / s.risers, straight, tread: (s.turn - s.end) / straight };
  });

  /* every level as an uneven grid of cells: wall, room, low wall, door or window */
  const openings = [H.openings.firstFloor, H.openings.attic];
  const grids = H.levels.filter(l => l.rooms).map((l, n) => {
    const rects = [...l.rooms.flatMap(r => r.rects), ...l.innerWalls, ...l.lowWalls.map(w => w.rect), ...l.doors.map(d => d.rect), ...l.windows.map(windowRect), ...openings, [0, 0, W, D]].map(corners);
    const xs = uniq(rects.flatMap(r => [r[0], r[2]])), ys = uniq(rects.flatMap(r => [r[1], r[3]]));
    const cells = xs.slice(0, -1).map((x, i) => ys.slice(0, -1).map((y, k) => {
      const cx = (x + xs[i + 1]) / 2, cy = (y + ys[k + 1]) / 2, hit = r => inside(corners(r), cx, cy), o = { t: 'w' };
      const room = nested => l.rooms.forEach(r => { if (!!r.nested === nested && r.rects.some(hit)) { o.t = 'r'; o.room = r; } });
      room(false);
      if (l.innerWalls.some(hit)) o.t = 'w';
      room(true);
      for (const w of l.lowWalls) if (hit(w.rect)) { o.t = 'l'; o.h = w.height; }
      for (const d of l.doors) if (hit(d.rect)) { o.t = 'd'; o.finish = d.floor; }
      for (const w of l.windows) if (hit(windowRect(w))) { o.t = 'n'; o.toFloor = !!w.toFloor; }
      o.open = hit(openings[n]);             /* no ceiling here: a stair goes up */
      o.void = n > 0 && hit(openings[n - 1]); /* no floor here: a stair comes up */
      return o;
    }));
    return { xs, ys, cells };
  });
  const sum = (n, f) => { const g = grids[n]; let a = 0; g.cells.forEach((c, i) => c.forEach((o, k) => { if (f(o)) a += (g.xs[i + 1] - g.xs[i]) * (g.ys[k + 1] - g.ys[k]); })); return a; };
  const area = (n, name) => sum(n, o => o.t === 'r' && !o.void && o.room.name === name);
  const areas = n => {
    const list = [...new Set(H.levels[n].rooms.map(r => r.name))].map(name => ({ name, note: H.levels[n].rooms.find(r => r.name === name).note, area: area(n, name) }));
    const stair = sum(n, o => o.void); if (stair) list.push({ name: 'Stairs', area: stair });
    return list;
  };

  /* "island" or "kitchen.garden": the rect of a piece of furniture, or of one part of it */
  const rectOf = ref => { const [id, part] = ref.split('.'), f = H.furniture.find(f => f.id === id); const r = f && (part ? f[part] : f.rect); if (!r) throw Error(`house.json: nothing is called "${ref}"`); return r; };
  /* free distance between two pieces, or between a piece and a wall face at a given coordinate */
  const measure = m => {
    const k = m.axis === 'x' ? 0 : 1, e = v => typeof v === 'number' ? [v, v] : [rectOf(v)[k], rectOf(v)[k] + rectOf(v)[k + 2]];
    const [p, q] = m.between.map(e).sort((a, b) => a[0] - b[0]); return { from: p[1], to: q[0], gap: q[0] - p[1] };
  };

  /* roof: the two slopes meet above the middle of the house */
  const tan = Math.tan(H.roof.pitch * Math.PI / 180), cos = Math.cos(H.roof.pitch * Math.PI / 180), eaves = 2 * H.heights.storey;
  const rw = H.roof.roofWindows, gap = (W - rw.count * rw.width) / (rw.count + 1);
  const roof = {
    tan, eaves, vertical: H.roof.thickness / cos,
    outer: y => eaves + Math.min(y, D - y) * tan,
    under: y => eaves - H.roof.thickness / cos + Math.min(y, D - y) * tan,
    /* distance from the outside walls where the headroom reaches h */
    headroomFrom: h => (h + H.roof.thickness / cos) / tan,
    windows: Array.from({ length: rw.count }, (_, i) => { const x = gap + i * (gap + rw.width); return [x, x + rw.width]; }),
    windowY: [rw.from, rw.from + rw.length * cos],
    side: [D / 2 - H.roof.sideWindows.width / 2, D / 2 + H.roof.sideWindows.width / 2],
  };
  /* the opening above the attic stair: leaves that swing up, and a thin fixed panel where the roof is too low for that */
  const [hx, hy, hw, hd] = H.openings.attic, hl = H.openings.atticLeaves, hatch = { leaves: [hx, hy, hw, hl], panel: [hx, hy + hl, hw, hd - hl] };
  /* the ground outside, seen from the ground floor (which is height 0 everywhere) */
  const ground = -H.heights.aboveGround;
  return { H, W, D, T, ground, compass: compass(H.north.gardenFaces), site: H.site && site(H), levelIndex, windowRect, stairs, grids, openings, hatch, area, areas, rectOf, measure, roof };
}
/* true directions: gardenFaces is the bearing of the garden side, clockwise from north */
const WINDS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
function compass(garden) {
  const a = garden * Math.PI / 180, bearing = { garden, right: garden + 90, street: garden + 180, left: garden + 270 };
  /* plan direction (x right, y toward the street) of something that lies e metres east and n metres north */
  return { toPlan: (e, n) => [e * Math.cos(a) - n * Math.sin(a), -(n * Math.cos(a) + e * Math.sin(a))], wind: side => WINDS[Math.round(bearing[side] / 22.5) % 16], bearing };
}
/* a line moved sideways by d metres, to the right of its direction (+y for a line running to the right) */
export const shift = (line, d) => line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
/* the part of a line between two x values */
export const clip = (line, x0, x1) => { const at = x => { const i = Math.max(1, line.findIndex(p => p[0] >= x)), [a, b] = [line[i - 1], line[i]], t = (x - a[0]) / (b[0] - a[0]); return [x, a[1] + (b[1] - a[1]) * t]; }; return [at(x0), ...line.filter(p => p[0] > x0 && p[0] < x1), at(x1)]; };
export const corners4 = ([x, y, w, d]) => [[x, y], [x + w, y], [x + w, y + d], [x, y + d]];
export const inPolygon = (pts, x, y) => pts.reduce((c, p, i) => { const q = pts.at(i - 1); return (p[1] > y) !== (q[1] > y) && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0] ? !c : c; }, false);
export const areaOf = pts => Math.abs(pts.reduce((s, p, i) => s + pts.at(i - 1)[0] * p[1] - p[0] * pts.at(i - 1)[1], 0)) / 2;
/* distance from a point to the endless line through a and b */
export const toLine = ([x, y], a, b) => Math.abs((x - a[0]) * (b[1] - a[1]) - (y - a[1]) * (b[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]);
/* plot, street strips and hedges as polygons, for both views */
function site(H) {
  const { plan, planned, imagined, rules } = H.site, s = plan.street, [W, D] = H.footprint, [A, B, C, E] = plan.plot.corners; /* street-left, street-right, garden-right, garden-left */
  const near = d => shift(s.nearEdge, -d), far = d => shift(s.farEdge, d);
  const lines = { plotLine: s.plotLine, nearVerge: near(s.verge), nearKerb: near(s.kerb), nearGutter: near(s.gutter), nearEdge: s.nearEdge, farEdge: s.farEdge, farGutter: far(s.gutter * .8), farKerb: far(s.kerb * .92), farStrips: s.farStrips.map(far) };
  const strip = h => h.strip === 'near' ? [lines.nearKerb, lines.nearVerge] : [lines.farKerb, lines.farStrips[0]];
  /* the driveway runs on beside the house, stops a little before the front wall, and narrows, over the last metres before the bike path, to the opening in the hedge */
  const v = planned.driveway, x0 = v.from, x1 = v.from + v.width, o0 = v.opening.from, o1 = o0 + v.opening.width, edge = clip(s.plotLine, o0, o1), side = (x, o, p) => Math.abs(x - o) < .001 ? [] : [[x, p[1] - v.taper]], driveway = { ...v, x0, x1, o0, o1, shape: [[x0, v.besideHouse.upTo], [x0 + v.besideHouse.width, v.besideHouse.upTo], [x0 + v.besideHouse.width, D + v.toHouse], [x1, D + v.toHouse], ...side(x1, o1, edge.at(-1)), ...[...edge].reverse(), ...side(x0, o0, edge[0])] };
  const open = plan.hedges.flatMap(h => h.strip === 'near' && h.from < o0 && h.to > o1 ? [{ ...h, to: o0 }, { ...h, id: h.id + '-2', from: o1 }] : [h]);
  const hedges = open.map(h => ({ ...h, sides: h.strip ? strip(h).map(l => clip(l, h.from, h.to)) : [shift(h.line, -h.width / 2), shift(h.line, h.width / 2)] }));
  /* our own hedges, inside the plot: along the left and right boundary from the house to the end of the garden, and along the back when that is asked for */
  const g = planned.gardenHedges, inner = d => { const at = ([a, b], y) => [a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y], L = shift([E, A], -d), R = shift([B, C], -d), K = shift([C, E], -d), yOn = x => K[0][1] + (K[1][1] - K[0][1]) * (x - K[0][0]) / (K[1][0] - K[0][0]); return { left: y => at(L, y), right: y => at(R, y), back: x => [x, yOn(x)] }; };
  const o = inner(g.fromBoundary), i = inner(g.fromBoundary + g.width), end = side => o.back(o[side](o.back(0)[1])[0])[1], gardenHedges = g.along.map(side => {
    if (side === 'back') { const cut = s => (g.along.includes(s) ? i : o)[s](i.back(0)[1])[0], a = cut('left'), b = cut('right'); return { id: 'garden-hedge-back', own: true, height: g.height, sides: [[o.back(a), o.back(b)], [i.back(a), i.back(b)]] }; }
    return { id: `garden-hedge-${side}`, own: true, height: g.height, sides: [o, i].map(l => [l[side](g.from), l[side](end(side))]) };
  });
  const middle = s.nearEdge.map((p, i) => { const q = s.farEdge[i]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
  /* free distances from the outside walls to the boundaries */
  const gaps = { leftStreet: toLine([0, D], A, E), leftGarden: toLine([0, 0], A, E), rightStreet: toLine([W, D], B, C), rightGarden: toLine([W, 0], B, C), garden: toLine([W / 2, 0], C, E), street: toLine([W / 2, D], A, B) };
  return { plan, imagined, rules, driveway, housePath: planned.housePath, frontPath: planned.frontPath, pathPaving: planned.pathPaving, lines, hedges: [...hedges, ...gardenHedges], middle, gaps, plot: plan.plot.corners, area: areaOf(plan.plot.corners) };
}
export const loadHouse = async () => { const r = await fetch(new URL('../house.json', import.meta.url), { cache: 'no-cache' }); if (!r.ok) throw Error(`house.json: ${r.status}`); return prepare(await r.json()); };
export const size = ([, , w, d]) => `${Math.max(w, d).toFixed(2)} × ${Math.min(w, d).toFixed(2)}`;
