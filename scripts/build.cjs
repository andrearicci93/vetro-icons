'use strict';
// Makes packs/<pack>/icons/<id>.png (256 x 256) and the root index.json from every pack's pack.json and icons.source.json.
// An entry with "svg" is drawn white on transparent and fitted into the square (needs rsvg-convert, from librsvg, on the machine that
// builds); an entry with "png" is taken as it is and must already be 256 x 256. The check (scripts/check.cjs) needs nothing but Node.
//   node scripts/build.cjs
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), SIDE = 256, ID = /^[a-z0-9][a-z0-9-]{0,39}$/;
const num = s => s.split(/[\s,]+/).filter(Boolean).map(Number);
const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));

// The SVG's drawing, white, fitted whole into the square and centred. A suffix ("2") is set to the right of the mark, at its height.
function square(file, suffix) {
  const text = fs.readFileSync(file, 'utf8');
  const vb = num((/viewBox="([^"]+)"/.exec(text) || [])[1] || '0 0 24 24');
  const inner = text.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/<title>[\s\S]*?<\/title>/g, '').replace(/currentColor/g, '#fff');
  let w = vb[2], h = vb[3];
  const extraW = suffix ? h * 0.62 * suffix.length : 0, gap = suffix ? h * 0.12 : 0;
  const totalW = w + gap + extraW, scale = SIDE / Math.max(totalW, h);
  const ox = (SIDE - totalW * scale) / 2, oy = (SIDE - h * scale) / 2;
  let body = `<g transform="translate(${ox.toFixed(3)} ${oy.toFixed(3)}) scale(${scale.toFixed(5)}) translate(${-vb[0]} ${-vb[1]})" fill="#fff">${inner}</g>`;
  if (suffix) body += `<text x="${(ox + (w + gap) * scale).toFixed(2)}" y="${(oy + h * scale * 0.86).toFixed(2)}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-weight="700" font-size="${(h * scale * 1.12).toFixed(2)}" fill="#fff">${suffix}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIDE}" height="${SIDE}" viewBox="0 0 ${SIDE} ${SIDE}">${body}</svg>`;
}

const packs = [], icons = [];
// The Vetro pack first, the others by folder name.
for (const dir of fs.readdirSync(path.join(ROOT, 'packs')).sort((a, b) => (b === 'vetro') - (a === 'vetro') || (a < b ? -1 : a > b ? 1 : 0))) {
  const home = path.join(ROOT, 'packs', dir);
  if (!fs.statSync(home).isDirectory()) continue;
  const meta = readJson(path.join(home, 'pack.json')), src = readJson(path.join(home, 'icons.source.json'));
  if (meta.id !== dir || !ID.test(dir)) throw Error('packs/' + dir + ': pack.json id must be "' + dir + '" (1-40 of a-z, 0-9 and -)');
  fs.mkdirSync(path.join(home, 'icons'), { recursive: true });
  for (const e of src.icons) {
    const rel = 'packs/' + dir + '/icons/' + e.id + '.png';
    const png = e.png ? fs.readFileSync(path.join(home, 'src', e.png))
      : execFileSync('rsvg-convert', ['-w', String(SIDE), '-h', String(SIDE), '-f', 'png'], { input: square(path.join(home, 'src', e.svg), e.suffix) });
    fs.writeFileSync(path.join(ROOT, rel), png);
    const s = src.sources[e.from];
    if (!s) throw Error(rel + ': "from" must name one of the pack\'s sources');
    icons.push({ pack: dir, id: e.id, label: e.label, group: e.group, file: rel, sha256: crypto.createHash('sha256').update(png).digest('hex'), size: SIDE,
      keywords: e.keywords, ...(e.apps ? { apps: e.apps } : {}), source: s.name + (s.version ? ' ' + s.version : '') + (e.suffix ? ' (with "' + e.suffix + '" added)' : ''), license: s.license });
  }
  packs.push({ id: dir, name: meta.name, description: meta.description, author: meta.author, homepage: meta.homepage, icons: src.icons.length });
}
const index = { format: 'vetro-icon-index', version: 2, packs, icons };
fs.writeFileSync(path.join(ROOT, 'index.json'), JSON.stringify(index, null, 2) + '\n');
console.log('Built ' + icons.length + ' icons in ' + packs.length + ' pack' + (packs.length === 1 ? '' : 's'));
