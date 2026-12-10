'use strict';
// What CI runs on every push and pull request (no secrets): index.json is well formed, every pack folder is listed with its pack.json,
// every file is there with the checksum the index gives, and every file is a PNG Vetro takes (square, 256 x 256, at most 512 KB).
// Plain Node, no packages.
//   node scripts/check.cjs
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..'), SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ID = /^[a-z0-9][a-z0-9-]{0,39}$/;
const fail = m => { console.error('FAIL ' + m); process.exitCode = 1; };
const text = (v, max) => typeof v === 'string' && v.trim() && v.length <= max;
const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.json'), 'utf8'));
if (d.format !== 'vetro-icon-index' || d.version !== 2 || !Array.isArray(d.packs) || !Array.isArray(d.icons)) throw Error('index.json is not a vetro-icon-index, version 2');

const packs = new Map(), stray = new Map();
const folders = fs.readdirSync(path.join(ROOT, 'packs')).filter(f => fs.statSync(path.join(ROOT, 'packs', f)).isDirectory());
for (const p of d.packs) {
  const where = 'pack ' + (p && p.id || '(no id)');
  if (!ID.test(p.id)) { fail(where + ': id must be 1-40 of a-z, 0-9 and -'); continue; }
  if (packs.has(p.id)) fail(where + ': listed twice');
  if (!text(p.name, 40)) fail(where + ': name must be 1-40 characters');
  if (!text(p.description, 300)) fail(where + ': description must be 1-300 characters');
  if (!text(p.author, 80)) fail(where + ': author must be 1-80 characters');
  let meta = null; try { meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'packs', p.id, 'pack.json'), 'utf8')); } catch (x) { fail(where + ': packs/' + p.id + '/pack.json is missing or not JSON'); }
  if (meta && (meta.id !== p.id || meta.name !== p.name)) fail(where + ': index.json does not match pack.json (run the build)');
  packs.set(p.id, { listed: p.icons, count: 0, ids: new Set() });
  try { stray.set(p.id, new Set(fs.readdirSync(path.join(ROOT, 'packs', p.id, 'icons')))); } catch (x) { stray.set(p.id, new Set()); }
}
for (const f of folders) if (!packs.has(f)) fail('packs/' + f + ' is not in index.json');

for (const e of d.icons) {
  const where = (e && e.pack || '?') + '/' + (e && e.id || '(no id)'), pk = packs.get(e && e.pack);
  if (!pk) { fail(where + ': pack is not one of index.json\'s packs'); continue; }
  pk.count++;
  if (!ID.test(e.id)) fail(where + ': id must be 1-40 of a-z, 0-9 and -');
  if (pk.ids.has(e.id)) fail(where + ': id used twice in the pack'); pk.ids.add(e.id);
  if (!text(e.label, 40)) fail(where + ': label must be 1-40 characters');
  if (!text(e.group, 40)) fail(where + ': group missing');
  const file = 'packs/' + e.pack + '/icons/' + e.id + '.png';
  if (e.file !== file) fail(where + ': file must be ' + file);
  if (!Array.isArray(e.keywords) || e.keywords.some(k => typeof k !== 'string' || k !== k.toLowerCase().trim() || !k || k.length > 40)) fail(where + ': keywords must be lowercase words');
  if (e.apps !== undefined && (!Array.isArray(e.apps) || !e.apps.length || e.apps.length > 20 || e.apps.some(a => typeof a !== 'string' || !/^[A-Za-z0-9._-]{1,100}$/.test(a)))) fail(where + ': apps must be a list of Tizen app ids');
  if (typeof e.source !== 'string' || !text(e.license, 80)) fail(where + ': source and license are required');
  let png; try { png = fs.readFileSync(path.join(ROOT, file)); } catch (x) { fail(where + ': ' + file + ' is missing'); continue; }
  stray.get(e.pack).delete(e.id + '.png');
  if (crypto.createHash('sha256').update(png).digest('hex') !== e.sha256) fail(where + ': sha256 does not match the file');
  if (!png.slice(0, 8).equals(SIG) || png.toString('ascii', 12, 16) !== 'IHDR') { fail(where + ': not a PNG'); continue; }
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  if (w !== 256 || h !== 256 || e.size !== 256) fail(where + ': must be 256 x 256, is ' + w + ' x ' + h);
  if (png.length > 512 * 1024) fail(where + ': larger than 512 KB');
}
for (const [id, pk] of packs) if (pk.listed !== pk.count) fail('pack ' + id + ': lists ' + pk.listed + ' icons, index.json has ' + pk.count);
for (const [id, files] of stray) for (const f of files) fail('packs/' + id + '/icons/' + f + ' is not in index.json');
if (!process.exitCode) console.log('PASS ' + d.icons.length + ' icons in ' + d.packs.length + ' pack' + (d.packs.length === 1 ? '' : 's'));
