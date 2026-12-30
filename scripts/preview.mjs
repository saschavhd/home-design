/* Puts one version of the house in a folder, ready to publish as the private preview page (see CLAUDE.md).
   node scripts/preview.mjs <branch, tag or commit> <empty output folder>
   It reads committed files only, so commit a draft first. Prints the file list for publishing. */
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const [ref, dir] = process.argv.slice(2);
if (!ref || !dir || ref.startsWith('-')) { console.error('Usage: node scripts/preview.mjs <branch, tag or commit> <empty output folder>'); process.exit(1); }
const root = fileURLToPath(new URL('../', import.meta.url)), out = resolve(dir), git = (...a) => execFileSync('git', a, { cwd: root, maxBuffer: 1 << 28 });
if ((await readdir(out).catch(() => [])).length) { console.error(`${out} is not empty`); process.exit(1); }
const commit = git('rev-parse', '--verify', `${ref}^{commit}`).toString().trim(), files = [];
const save = async (as, data) => { const path = join(out, as); await mkdir(dirname(path), { recursive: true }); await writeFile(path, data); files.push({ as, path }); };

/* Inside the preview: links between the two views switch its tabs, and there is no .glb button because a preview page cannot download. */
const inject = `<style>#glb{display:none}</style><script>addEventListener('click',e=>{const m=e.target.closest?.('a[href]')?.getAttribute('href').match(/^(index|plans)\\.html$/);if(m){e.preventDefault();parent.postMessage({show:m[1]==='plans'?'2d':'3d'},'*')}})</script></head>`;
const paths = git('ls-tree', '-r', '--name-only', '-z', commit, 'index.html', 'plans.html', 'house.json', 'src', 'vendor').toString().split('\0').filter(Boolean);
for (const p of paths) {
  const data = git('show', `${commit}:${p}`);
  await save('house/' + (p.endsWith('/LICENSE') ? p + '.txt' : p), p.endsWith('.html') ? data.toString().replace('</head>', () => inject) : data);
}
const { version, title } = JSON.parse(git('show', `${commit}:house.json`));
const info = { version, title, official: /^v\d+$/.test(version), commit: commit.slice(0, 7), built: new Date().toISOString() };
const page = await readFile(new URL('preview.html', import.meta.url), 'utf8');
await save('index.html', page.replace('>INFO<', () => `>${JSON.stringify(info).replaceAll('<', '\\u003c')}<`));
console.log(JSON.stringify(files, null, 1));
console.error(`${version} (${info.commit}) is ready in ${out}`);
