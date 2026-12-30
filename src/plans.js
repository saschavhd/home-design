import { loadHouse } from './house.js';
import { draw, VIEWS } from './plan.js';
const el = (t, text, o = {}) => Object.assign(document.createElement(t), text == null ? o : { textContent: text, ...o });
const main = document.getElementById('main');
try {
  const house = await loadHouse(), { H } = house;
  document.title = `House floor plans ${H.version}`; document.querySelector('[data-version]').textContent = H.version; document.getElementById('about').textContent = H.title;
  main.replaceChildren();
  for (const [id, name] of VIEWS) {
    document.getElementById('nav').append(el('a', name, { href: '#' + id }));
    const s = el('section', null, { id }), fig = el('div'), side = el('div');
    fig.innerHTML = draw(house, id); /* our own drawing; text from house.json is escaped in plan.js */
    const l = house.levelIndex(id);
    if (l >= 0 && house.grids[l]) {
      const t = el('table'), rows = house.areas(l), add = (a, b) => { const r = t.insertRow(); r.append(el('td', a), el('td', b.toFixed(1) + ' m²')); };
      rows.forEach(r => add(r.note ? `${r.name} (${r.note})` : r.name, r.area)); add('Total net, without walls', rows.reduce((q, r) => q + r.area, 0)); side.append(el('h3', 'Room areas'), t);
    }
    const u = el('ul'); (H.notes[id] || []).forEach(n => u.append(el('li', n))); if (u.children.length) side.append(el('h3', 'Notes'), u);
    s.append(el('h2', name), fig, side); main.append(s);
  }
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
} catch (e) { console.error(e); main.replaceChildren(el('p', 'The plans could not be drawn. Open this page through a web server (see README), and run "npm run check" if house.json was just changed.')); }
