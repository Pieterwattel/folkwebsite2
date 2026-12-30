// Copies the tunebooks from the Drive folder "tunebooks" to the site.
//
// The Apps Script (`SCRIPT_URL?tunebooks=1`) gives the folders and files of that
// folder. This script turns them into tunebooks/tunebooks.js (what the site
// shows) and downloads the sheet music, recordings and PDFs to tunebooks/files/.
// Only new or changed files are downloaded. WAV recordings become MP3 (much smaller).
// Files no longer in Drive are removed after KEEP_DAYS, because pages that are still
// open (or cached) point to them for a while.
// Runs in a GitHub Action (.github/workflows/tunebooks.yml), or by hand:
//   node tools/sync-tunebooks.mjs            (from the root of the site)
//   node tools/sync-tunebooks.mjs tree.json  (use a saved tree instead of the script)
//
// How the Drive folder is read:
//   tunebooks/
//     Ierse sessie | Irish session/        a tunebook (a tab on the site); "nl | en" is optional
//       Level I - always all played/       a level; the text after " - " is the note next to it
//         Inisheer - waltz G - 211/        a tune: name - kind and key - number on thesession.org
//           Inisheer.png, inisheer.mp3     sheet music (image) and optionally a recording;
//                                          with several, the newest one is used
//         Kesh - jig G - 55.png            a tune can also be loose files with the same name
//       Tune of the month/12/26/           the tune of the month, at the top of that tunebook: a
//                                          folder per month (like a tune folder): month/year,
//                                          "01/27" ("27/01", "December" or "January 2027" also work).
//                                          All months go to the site; site.js picks the one to
//                                          show (that of the next session of this tunebook)
//                                          and lists the earlier ones under "previous".
//       some tunebook.pdf                  a PDF directly in a tunebook: download button
//   A number at the start ("1 Inisheer", "2. Kesh") sets the order and is not shown;
//   otherwise the order is alphabetical. Empty tunebooks are not shown.
//
// A Google Sheet called "info" in a folder says the same, more clearly, and wins
// over the folder name: column A the field, column B what you fill in (column C and
// further, and the first row "veld | waarde", are free for notes). A text file or
// Google Doc called "info" with "field: value" lines also works. The fields:
//   tune:          naam, soort, toonsoort, optional link (any web address; just a
//                  number means that tune on thesession.org), volgorde
//   level:         naam, toelichting (nl), note (en), volgorde
//   tunebook:      naam (nl), name (en), volgorde
//   month folder in Tune of the month: like a tune, plus tekst (nl) and text (en);
//                  in those, *between asterisks* is shown in italics

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'tunebooks');
const FILES = path.join(OUT, 'files');
const STATE = path.join(OUT, 'state.json');
// a script, not JSON, so the site also works when index.html is opened as a file
const JS_OUT = path.join(OUT, 'tunebooks.js');
const MAX_WIDTH = 1800;
const KEEP_DAYS = 3;

const IMAGE = /\.(webp|png|jpe?g|gif)$/i;
const AUDIO = /\.(webm|mp3|m4a|ogg|opus|wav)$/i;
const TOTM = /^(tune of the month|tune van de maand)$/i;
// A key at the end of the kind: "jig G" -> "jig · G"
const KEY = /^[A-G][#b]?(m|min|maj|mix|dor|lyd|phr)?$/;

function scriptUrl() {
  if (process.env.SCRIPT_URL) return process.env.SCRIPT_URL;
  const js = fs.readFileSync(path.join(ROOT, 'site.js'), 'utf8');
  const m = js.match(/SCRIPT_URL\s*=\s*['"]([^'"]+)['"]/);
  if (!m) throw new Error('SCRIPT_URL not found in site.js');
  return m[1];
}

async function getTree() {
  if (process.argv[2]) return JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const res = await fetch(scriptUrl() + '?tunebooks=1', { redirect: 'follow' });
  const data = await res.json();
  if (!data.ok) throw new Error('Script: ' + (data.error || res.status));
  return data.tree;
}

const base = (name) => name.replace(/\.[^.]+$/, '');
const ext = (name) => (name.match(/\.([^.]+)$/) || ['', ''])[1].toLowerCase();

// "2. Inisheer - waltz G - 211" -> { order: 2, name: 'Inisheer', kind: 'waltz · G', session: 211 }
function parse(raw) {
  let s = raw.trim();
  let order = null;
  const m = s.match(/^(\d+)[.)]?\s+(.*)$/);
  if (m) { order = Number(m[1]); s = m[2]; }
  const parts = s.split(/\s+-\s+/).map((x) => x.trim()).filter(Boolean);
  const out = { order, name: parts.shift() || s };
  const rest = [];
  for (const p of parts) {
    const id = p.match(/^(?:#|thesession\s*)?(\d+)$/i);
    if (id && !out.session) out.session = Number(id[1]);
    else rest.push(p);
  }
  if (rest.length) {
    const words = rest.join(' - ').split(/\s+/);
    const last = words[words.length - 1];
    out.kind = words.length > 1 && KEY.test(last) ? words.slice(0, -1).join(' ') + ' · ' + last : words.join(' ');
  }
  return out;
}

// "Ierse sessie | Irish session" -> { nl, en }
function twoLang(s) {
  const [nl, en] = s.split('|').map((x) => x.trim());
  return { nl, en: en || nl };
}

// "info" files: Google Sheet (best), Google Doc or text file. Read once and kept
// in state.json until they change.
const DOC = 'application/vnd.google-apps.document';
const SHEET = 'application/vnd.google-apps.spreadsheet';
// "Kopie van info" (what Drive calls a copy) counts too
const isInfo = (f) => /^((kopie van|copy of)\s+)?info$/i.test(base(f.name).trim()) && (f.type === SHEET || f.type === DOC || /^text\//.test(f.type || '') || /\.txt$/i.test(f.name));
const infoRank = (f) => (f.type === SHEET ? 0 : f.type === DOC ? 1 : 2);

// CSV (as Google exports it) -> rows of cells
function csvRows(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
// a sheet's columns A and B as "field: value" lines, like a text file
const sheetText = (csv) => csvRows(csv.replace(/^﻿/, ''))
  .filter((r) => r[0] && r[0].trim() && r[1] && r[1].trim())
  .map((r) => r[0].replace(/[:\s]+$/, '').trim() + ': ' + r[1].replace(/\s+/g, ' ').trim()).join('\n');
const infos = new Map();    // folder -> { key: value }
const infoOf = (folder) => infos.get(folder) || {};
const get = (info, ...keys) => { for (const k of keys) if (info[k]) return info[k]; return ''; };

function parseInfo(text) {
  const out = {};
  for (const line of text.replace(/^﻿/, '').split(/\r?\n/)) {
    const m = line.match(/^\s*([^:#]+?)\s*:\s*(.*?)\s*$/);
    if (!m || !m[2]) continue;
    const key = m[1].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ');
    if (!(key in out)) out[key] = m[2];
  }
  return out;
}

async function readInfos(folder, state, next) {
  const f = folder.files.filter(isInfo).sort((a, b) => infoRank(a) - infoRank(b))[0];
  if (f) {
    let text = state[f.id] && state[f.id].modified === f.modified ? state[f.id].text : null;
    if (text == null) {
      console.log('  reading ' + folder.name + '/' + f.name);
      if (f.type === SHEET) text = sheetText((await fetchOk('https://docs.google.com/spreadsheets/d/' + f.id + '/export?format=csv', f.id)).toString('utf8'));
      else if (f.type === DOC) text = (await fetchOk('https://docs.google.com/document/d/' + f.id + '/export?format=txt', f.id)).toString('utf8');
      else text = (await download(f.id)).toString('utf8');
    }
    next[f.id] = { modified: f.modified, name: f.name, text };
    infos.set(folder, parseInfo(text));
  }
  for (const sub of folder.folders) await readInfos(sub, state, next);
}

const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';

// a tunebook's name is { nl, en }: sort those on the Dutch name
const sortName = (x) => (typeof x.name === 'string' ? x.name : (x.name && x.name.nl) || '');
const byOrder = (a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || sortName(a).localeCompare(sortName(b), 'nl', { sensitivity: 'base' });

// The most recently changed file of a list (several sheet music images or recordings
// in one tune: the newest wins, so adding a new one is enough).
const newest = (list) => list.slice().sort((a, b) => String(b.modified || '').localeCompare(String(a.modified || '')))[0];

const wanted = new Map();   // drive id -> { file, out }
function want(file, kind) {
  const e = kind === 'image' && ext(file.name) !== 'webp' && ext(file.name) !== 'gif' ? 'webp'
    : kind === 'audio' && ext(file.name) === 'wav' ? 'mp3' : ext(file.name);
  const out = 'tunebooks/files/' + file.id + '.' + e;
  wanted.set(file.id, { file, out, kind });
  return out;
}

// "optional link": any web address. Just a number means that tune on thesession.org,
// and an address without https:// ("thesession.org/tunes/211") gets it added.
function linkOf(v) {
  v = (v || '').trim();
  if (/^\d+$/.test(v)) return 'https://thesession.org/tunes/' + v;
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v)) v = 'https://' + v;
  return /^https?:\/\/[^\s"'<>]+$/i.test(v) ? v : '';
}

// One tune from its files (and the folder name, if it has its own folder).
function tune(label, files, extra = {}) {
  const info = parse(label);
  const name = get(extra, 'naam', 'name');
  if (name) info.name = name;
  const kind = [get(extra, 'soort', 'kind', 'type'), get(extra, 'toonsoort', 'key')].filter(Boolean).join(' · ');
  if (kind) info.kind = kind;
  const link = linkOf(get(extra, 'optional link', 'link', 'thesession', 'the session', 'session'));
  if (link) info.link = link;
  const order = get(extra, 'volgorde', 'order');
  if (/^\d+$/.test(order)) info.order = Number(order);
  for (const f of files) {       // kind or number may also be in a file name
    const p = parse(base(f.name));
    if (!info.kind && p.kind) info.kind = p.kind;
    if (!info.link && !info.session && p.session) info.session = p.session;
  }
  const img = newest(files.filter((f) => IMAGE.test(f.name)));
  if (!img) { console.warn('  no sheet music (image) for "' + label + '", skipped'); return null; }
  const t = { order: info.order, name: info.name, img: want(img, 'image') };
  if (info.kind) t.kind = info.kind;
  if (info.link || info.session) t.link = info.link || 'https://thesession.org/tunes/' + info.session;
  // Several recordings: the newest one is played. Files with the same name
  // (vankarin.webm + vankarin.mp3) are one recording in two formats.
  const rec = newest(files.filter((x) => AUDIO.test(x.name)));
  const audio = {};
  for (const f of files.filter((x) => AUDIO.test(x.name) && rec && base(x.name).toLowerCase() === base(rec.name).toLowerCase())) {
    const e = ext(f.name) === 'webm' || ext(f.name) === 'opus' ? 'webm' : 'mp3';
    if (!audio[e]) audio[e] = want(f, 'audio');
  }
  if (Object.keys(audio).length) t.audio = audio;
  return t;
}

// Tunes in a folder: each subfolder is a tune, loose files are grouped by name.
function tunes(folder) {
  const list = folder.folders.map((f) => tune(f.name, f.files, infoOf(f)));
  const groups = new Map();
  for (const f of folder.files) {
    if (!IMAGE.test(f.name) && !AUDIO.test(f.name)) continue;
    const key = parse(base(f.name)).name.toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(f);
  }
  for (const files of groups.values()) {
    const named = files.find((f) => IMAGE.test(f.name)) || files[0];
    list.push(tune(base(named.name), files));
  }
  return list.filter(Boolean).sort(byOrder);
}

// Month folders in "Tune of the month" ("12/26", "01/27"; "26/12", "December" or
// "januari 2027" also work). A month without a year is the nearest one: in December, "January" is
// next month and "November" last month (the time in Utrecht).
const MONTH_NAMES = [['januari', 'january', 'jan'], ['februari', 'february', 'feb'], ['maart', 'march', 'mar', 'mrt'],
  ['april', 'apr'], ['mei', 'may'], ['juni', 'june', 'jun'], ['juli', 'july', 'jul'], ['augustus', 'august', 'aug'],
  ['september', 'sep', 'sept'], ['oktober', 'october', 'okt', 'oct'], ['november', 'nov'], ['december', 'dec']];
function monthOf(name) {
  // Month and year as numbers: "12/26", "01/27 Crested Hens", "01/2027" (month first,
  // the way to name them), or year first: "26/12", "2027-01". The part that can't be
  // a month (above 12, or four digits) is the year; when both could be, month first.
  const two = name.match(/^\s*(\d{1,4})\s*[/\-.]\s*(\d{1,4})(?!\d)/);
  if (two) {
    const [a, b] = [two[1], two[2]];
    const isMonth = (x) => x.length <= 2 && Number(x) >= 1 && Number(x) <= 12;
    const year = (x) => (x.length === 4 ? Number(x) : 2000 + Number(x));
    if (isMonth(a) && b.length !== 1) return { m: Number(a) - 1, y: year(b) };
    if (isMonth(b) && a.length !== 1) return { m: Number(b) - 1, y: year(a) };
  }
  for (const w of name.toLowerCase().match(/[a-z]+/g) || []) {
    const m = MONTH_NAMES.findIndex((x) => x.includes(w));
    if (m >= 0) { const y = name.match(/\b(20\d\d)\b/); return { m, y: y ? Number(y[1]) : null }; }
  }
  return null;
}
function nowInUtrecht() {
  // TUNE_MONTH=2027-01 pretends it is that month (for months named without a year)
  const [y, m] = (process.env.TUNE_MONTH || new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Amsterdam' })).split('-').map(Number);
  return { y, m: m - 1 };
}

function yearOf(mo) {
  if (mo.y) return mo.y;
  const now = nowInUtrecht();
  const diff = ((mo.m - now.m) % 12 + 12) % 12;   // months ahead, 0..11
  return diff <= 6 ? now.y + (now.m + diff > 11 ? 1 : 0) : now.y - (now.m - (12 - diff) < 0 ? 1 : 0);
}

// The tunes of the month, oldest first, each with its month ("2027-01"). Each month
// folder works like a tune folder (sheet music, recording, info). Without month
// folders: the first tune folder in it, without a month (always shown).
function tunesOfMonth(sub) {
  const months = sub.folders.filter((f) => monthOf(f.name));
  if (months.length) {
    return months.map((f) => {
      const mo = monthOf(f.name);
      const t = monthTune(f.files, infoOf(f));
      if (t) t.month = yearOf(mo) + '-' + String(mo.m + 1).padStart(2, '0');
      return t;
    }).filter(Boolean).sort((a, b) => a.month.localeCompare(b.month));
  }
  const first = sub.folders.filter((f) => f.files.some((x) => IMAGE.test(x.name))).sort((a, b) => byOrder(parse(a.name), parse(b.name)))[0];
  const t = first && monthTune(first.files, infoOf(first));
  return t ? [t] : [];
}
function monthTune(files, info) {
  const img = files.find((f) => IMAGE.test(f.name));
  if (!img) return null;
  const name = get(info, 'naam', 'name') || parse(base(img.name)).name;
  const t = tune(name, files, info);
  if (!t) return null;
  const text = { nl: get(info, 'tekst'), en: get(info, 'text') };
  if (text.nl || text.en) t.text = text;
  return t;
}

function book(folder) {
  const p = parse(folder.name);
  const bi = infoOf(folder);
  const name = twoLang(p.name);
  if (get(bi, 'naam')) name.nl = get(bi, 'naam');
  name.en = get(bi, 'name') || (get(bi, 'naam') ? name.nl : name.en);
  if (/^\d+$/.test(get(bi, 'volgorde', 'order'))) p.order = Number(get(bi, 'volgorde', 'order'));
  const b = { order: p.order, id: slug(name.en), name, levels: [] };
  for (const sub of folder.folders) {
    if (TOTM.test(sub.name.trim())) {
      const list = tunesOfMonth(sub);
      if (list.length) b.totms = list;
      continue;
    }
    const li = infoOf(sub);
    const lp = sub.name.split(/\s+-\s+/);
    const lvName = get(li, 'naam', 'name') || parse(lp.shift()).name;
    if (get(li, 'naam', 'name')) lp.shift();
    const lo = get(li, 'volgorde', 'order');
    const lv = { order: /^\d+$/.test(lo) ? Number(lo) : parse(sub.name).order, name: lvName, tunes: tunes(sub) };
    if (lp.length) lv.note = twoLang(lp.join(' - '));
    const nl = get(li, 'toelichting', 'uitleg'), en = get(li, 'note');
    if (nl || en) lv.note = { nl: nl || en, en: en || nl };
    if (lv.tunes.length) b.levels.push(lv);
  }
  b.levels.sort(byOrder);
  const pdf = folder.files.find((f) => /\.pdf$/i.test(f.name));
  if (pdf) b.pdf = { src: want(pdf, 'pdf'), name: base(pdf.name).replace(/[+_]+/g, ' ') };
  return b;
}

async function download(id) {
  return fetchOk('https://drive.usercontent.google.com/download?id=' + id + '&export=download&confirm=t', id);
}

async function fetchOk(url, id) {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error('download ' + id + ': HTTP ' + res.status);
  if ((res.headers.get('content-type') || '').includes('text/html')) throw new Error('download ' + id + ': got a web page (is the folder shared with "anyone with the link"?)');
  return Buffer.from(await res.arrayBuffer());
}

let sharp = null;
async function toWebp(buf) {
  if (sharp === null) {
    try { sharp = (await import('sharp')).default; } catch { sharp = false; console.warn('  sharp not installed: images are copied as they are'); }
  }
  if (!sharp) return null;
  return sharp(buf).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
}

// WAV -> MP3 (192 kbit/s). Without ffmpeg the WAV is used as it is.
async function toMp3(buf) {
  let bin = 'ffmpeg';
  try { bin = (await import('ffmpeg-static')).default || bin; } catch { /* the one on the computer, if any */ }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tunebook-'));
  try {
    const wav = path.join(dir, 'in.wav'), mp3 = path.join(dir, 'out.mp3');
    fs.writeFileSync(wav, buf);
    const r = spawnSync(bin, ['-v', 'error', '-y', '-i', wav, '-vn', '-c:a', 'libmp3lame', '-b:a', '192k', mp3], { encoding: 'utf8' });
    if (r.status === 0 && fs.existsSync(mp3) && fs.statSync(mp3).size) return fs.readFileSync(mp3);
    console.warn('  no MP3 made, the WAV is used: ' + (r.error ? r.error.message : r.stderr));
    return null;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

function writeIfChanged(file, text) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text) return false;
  fs.writeFileSync(file, text);
  return true;
}

const strip = (x) => JSON.parse(JSON.stringify(x, (k, v) => (k === 'order' ? undefined : v)));

async function main() {
  const tree = await getTree();
  fs.mkdirSync(FILES, { recursive: true });
  const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
  const next = {};
  await readInfos(tree, state, next);
  const books = tree.folders.map(book).filter((b) => b.levels.length || b.totms).sort(byOrder);
  let fetched = 0;
  for (const [id, { file, out, kind }] of wanted) {
    const abs = path.join(ROOT, out);
    if (state[id] && state[id].modified === file.modified && state[id].out === out && fs.existsSync(abs)) { next[id] = state[id]; continue; }
    console.log('  downloading ' + file.name);
    let buf = await download(id);
    let target = out;
    if (kind === 'image' && !/\.(webp|gif)$/i.test(file.name)) {
      const webp = await toWebp(buf);
      if (webp) buf = webp;
      else target = out.replace(/\.webp$/, '.' + ext(file.name));   // no sharp: keep the original
    }
    if (kind === 'audio' && ext(file.name) === 'wav') {
      const mp3 = await toMp3(buf);
      if (mp3) buf = mp3;
      else target = out.replace(/\.mp3$/, '.wav');
    }
    fs.writeFileSync(path.join(ROOT, target), buf);
    next[id] = { modified: file.modified, out: target, name: file.name };
    fetched++;
  }
  // Paths in the JSON follow what was really written (only differs without sharp).
  const fix = (p) => { const hit = Object.values(next).find((s) => s.out && s.out.replace(/\.[^.]+$/, '') === p.replace(/\.[^.]+$/, '')); return hit ? hit.out : p; };
  const json = JSON.stringify(strip({ books }), (k, v) => (typeof v === 'string' && v.startsWith('tunebooks/files/') ? fix(v) : v), 1);
  // Remove files that have not been used for KEEP_DAYS ("_old" in state.json: since when).
  const keep = new Set(Object.values(next).filter((s) => s.out).map((s) => path.basename(s.out)));
  let removed = 0;
  const old = {};
  for (const f of fs.readdirSync(FILES)) {
    if (keep.has(f)) continue;
    const since = (state._old && state._old[f]) || new Date().toISOString();
    if (Date.now() - Date.parse(since) > KEEP_DAYS * 864e5) { fs.unlinkSync(path.join(FILES, f)); removed++; } else old[f] = since;
  }
  if (Object.keys(old).length) next._old = old;
  const changed = writeIfChanged(JS_OUT, '// Made by tools/sync-tunebooks.mjs from the Drive folder "tunebooks". Do not edit.\nwindow.TUNEBOOKS = ' + json + ';\n');
  if (fs.existsSync(path.join(OUT, 'tunebooks.json'))) fs.unlinkSync(path.join(OUT, 'tunebooks.json'));   // the old format
  writeIfChanged(STATE, JSON.stringify(next, null, 1) + '\n');
  const n = books.reduce((s, b) => s + b.levels.reduce((x, l) => x + l.tunes.length, 0), 0);
  console.log(books.length + ' tunebook(s), ' + n + ' tune(s); ' + fetched + ' downloaded, ' + removed + ' removed' + (changed ? ', list changed' : ''));
}

main().catch((err) => { console.error(err.message || err); process.exit(1); });
