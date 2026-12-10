'use strict';
// Makes icons/<id>.png (256 x 256, white on transparent) and index.json from icons.source.json and the SVGs in src/.
// Needs rsvg-convert (librsvg) on the machine that builds; the check (scripts/check.cjs) needs nothing but Node.
//   node scripts/build.cjs
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), SIDE = 256;
const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'icons.source.json'), 'utf8'));
const num = s => s.split(/[\s,]+/).filter(Boolean).map(Number);

// The SVG's drawing, white, fitted whole into the square and centred. A suffix ("2") is set to the right of the mark, at its height.
function square(file, suffix) {
  const text = fs.readFileSync(path.join(ROOT, 'src', file), 'utf8');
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

const out = [];
fs.mkdirSync(path.join(ROOT, 'icons'), { recursive: true });
for (const e of src.icons) {
  const svg = square(e.svg, e.suffix), file = 'icons/' + e.id + '.png';
  const png = execFileSync('rsvg-convert', ['-w', String(SIDE), '-h', String(SIDE), '-f', 'png'], { input: svg });
  fs.writeFileSync(path.join(ROOT, file), png);
  const s = src.sources[e.from];
  out.push({ id: e.id, label: e.label, group: e.group, file, sha256: crypto.createHash('sha256').update(png).digest('hex'), size: SIDE,
    keywords: e.keywords, source: s.name + ' ' + s.version + (e.suffix ? ' (with "' + e.suffix + '" added)' : ''), license: s.license });
}
const index = { format: 'vetro-icon-index', version: 1, icons: out };
fs.writeFileSync(path.join(ROOT, 'index.json'), JSON.stringify(index, null, 2) + '\n');
console.log('Built ' + out.length + ' icons');
