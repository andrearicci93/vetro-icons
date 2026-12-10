'use strict';
// What CI runs on every push and pull request (no secrets): index.json is well formed, every file is there with the checksum the
// index gives, and every file is a PNG Vetro takes (square, 256 x 256, at most 512 KB). Plain Node, no packages.
//   node scripts/check.cjs
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..'), SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const fail = m => { console.error('FAIL ' + m); process.exitCode = 1; };
const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.json'), 'utf8'));
if (d.format !== 'vetro-icon-index' || d.version !== 1 || !Array.isArray(d.icons)) throw Error('index.json is not a vetro-icon-index, version 1');
const ids = new Set(), files = new Set(fs.readdirSync(path.join(ROOT, 'icons')));
for (const e of d.icons) {
  const where = e && e.id || '(no id)';
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(e.id)) fail(where + ': id must be 1-40 of a-z, 0-9 and -');
  if (ids.has(e.id)) fail(where + ': id used twice'); ids.add(e.id);
  if (typeof e.label !== 'string' || !e.label.trim() || e.label.length > 40) fail(where + ': label must be 1-40 characters');
  if (typeof e.group !== 'string' || !e.group) fail(where + ': group missing');
  if (e.file !== 'icons/' + e.id + '.png') fail(where + ': file must be icons/' + e.id + '.png');
  if (!Array.isArray(e.keywords) || e.keywords.some(k => typeof k !== 'string' || k !== k.toLowerCase().trim() || !k || k.length > 40)) fail(where + ': keywords must be lowercase words');
  if (typeof e.source !== 'string' || typeof e.license !== 'string' || !e.license) fail(where + ': source and license are required');
  let png; try { png = fs.readFileSync(path.join(ROOT, e.file)); } catch (x) { fail(where + ': ' + e.file + ' is missing'); continue; }
  files.delete(e.id + '.png');
  if (crypto.createHash('sha256').update(png).digest('hex') !== e.sha256) fail(where + ': sha256 does not match the file');
  if (!png.slice(0, 8).equals(SIG) || png.toString('ascii', 12, 16) !== 'IHDR') { fail(where + ': not a PNG'); continue; }
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  if (w !== 256 || h !== 256 || e.size !== 256) fail(where + ': must be 256 x 256, is ' + w + ' x ' + h);
  if (png.length > 512 * 1024) fail(where + ': larger than 512 KB');
}
for (const f of files) fail('icons/' + f + ' is not in index.json');
if (!process.exitCode) console.log('PASS ' + d.icons.length + ' icons');
