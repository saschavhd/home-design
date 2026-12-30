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
  return { H, W, D, T, levelIndex, windowRect, stairs, grids, openings, area, areas, rectOf, measure, roof };
}
export const loadHouse = async () => { const r = await fetch(new URL('../house.json', import.meta.url), { cache: 'no-cache' }); if (!r.ok) throw Error(`house.json: ${r.status}`); return prepare(await r.json()); };
export const size = ([, , w, d]) => `${Math.max(w, d).toFixed(2)} × ${Math.min(w, d).toFixed(2)}`;
