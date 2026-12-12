// Every rule for a project lives here as code, so CONTRIBUTING.md cannot drift from what is enforced.
//   node scripts/lint.mjs              check data/projects.json and assets/
//   node scripts/lint.mjs --selftest   every file in tests/bad/ must break the rule its name starts with,
//                                      and tests/good/ must pass
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, TYPES, loadData } from './lib.mjs';

const TYPE_IDS = new Set(TYPES.map((t) => t.id));
export const BAR = { views: 50000, likes: 1000 };
// Words we do not use in our own titles, hooks and descriptions. Quotes from authors are not checked.
const HYPE = ['insane', 'mind-blowing', 'mind blowing', 'jaw-dropping', 'game-changer', 'game changer', 'revolutionary', 'unbelievable', 'unreal', 'groundbreaking', 'next-level', 'epic',
  '炸裂', '震撼', '颠覆', '史诗级', '王炸', '封神', '吊打', '逆天', '杀疯', '天花板', '绝绝子', 'yyds'];
const https = (u) => typeof u === 'string' && /^https:\/\/\S+$/.test(u);
const iso = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?Z$/.test(s) && !Number.isNaN(Date.parse(s));
const both = (o) => o && typeof o.en === 'string' && o.en.trim() && typeof o.zh === 'string' && o.zh.trim();

export function lintProject(p, ctx) {
  const errs = [];
  const err = (rule, msg) => errs.push({ rule, msg: `${p?.id || '?'}: ${msg}` });
  if (!p || typeof p !== 'object') { err('parse', 'not an object'); return errs; }
  if (!/^[a-z0-9][a-z0-9-]{2,60}$/.test(p.id || '')) err('id', 'id must be 3–61 lowercase letters, digits and dashes (it is also the board id)');
  if (!TYPE_IDS.has(p.type)) err('type', `type must be one of ${[...TYPE_IDS].join(', ')}`);

  const x = p.x || {};
  const m = String(x.url || '').match(/^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/);
  if (!m) err('x', 'x.url must look like https://x.com/<user>/status/<id>');
  else if ((x.handle || '').toLowerCase() !== '@' + m[1].toLowerCase()) err('x', `x.handle must be @${m[1]}`);
  if (!x.name) err('x', 'x.name (the author\'s display name) is required');
  if (!iso(x.posted)) err('x', 'x.posted must be an ISO time in UTC, like 2026-12-11T19:16:23Z');
  else if (Date.parse(x.posted) < Date.parse(ctx.release.at)) err('release', `posted before GPT-6.3 Astra was released (${ctx.release.at})`);

  if (!/(^|[^\d.])6\.3([^\d]|$)/.test(p.proof || '')) err('proof', 'proof must quote the post (or the author\'s reply) where it says 6.3');

  const s = p.stats || {};
  for (const k of ['views', 'likes', 'reposts']) if (!Number.isInteger(s[k]) || s[k] < 0) err('stats', `stats.${k} must be a whole number read from X`);
  if (!iso(s.at)) err('stats', 'stats.at must say when the numbers were read (ISO, UTC)');
  else if (iso(x.posted) && Date.parse(s.at) < Date.parse(x.posted)) err('stats', 'stats.at is before the post went up');
  if (Number.isInteger(s.views) && Number.isInteger(s.likes) && s.views < BAR.views && s.likes < BAR.likes) err('bar', `below the bar: needs ${BAR.views.toLocaleString('en')} views or ${BAR.likes.toLocaleString('en')} likes`);

  for (const k of ['title', 'hook', 'what']) if (!both(p[k])) err('text', `${k} needs both en and zh`);
  if (p.note !== undefined && !both(p.note)) err('text', 'note (context such as the author\'s employer or early access) needs both en and zh');
  if (both(p.hook) && (p.hook.en.length > 90 || p.hook.zh.length > 40)) err('text', 'hook is a one-line card text: at most 90 characters in English, 40 in Chinese');
  const ours = ['title', 'hook', 'what'].flatMap((k) => [p[k]?.en, p[k]?.zh]).filter(Boolean).join(' ').toLowerCase();
  for (const w of HYPE) if (new RegExp(`(^|[^a-z])${w.replace(/[-]/g, '\\-')}([^a-z]|$)`).test(ours)) err('hype', `"${w}" is a slogan word; say what it is instead`);

  if (!Array.isArray(p.tools)) err('text', 'tools must be a list (empty when the author does not say)');
  if (!Array.isArray(p.authorSays) || p.authorSays.some((c) => !both(c))) err('claims', 'authorSays is a list of {en, zh}: what the author says about their own work');
  for (const k of ['links', 'related']) {
    if (!Array.isArray(p[k]) || p[k].some((l) => !both(l.label) || !https(l.url))) err('links', `${k} is a list of {label: {en, zh}, url: https}`);
  }
  if (JSON.stringify(p).match(/(pbs|video)\.twimg\.com|r2-bucket\.flowith\.net\/community\/x\//)) err('media', 'no copies of or hotlinks to other people\'s media: link the post instead');

  const f = p.flowith || {};
  if (!['idea', 'in'].includes(f.state)) err('flowith', 'flowith.state must be idea or in');
  if (f.state === 'in' && !f.slug) err('flowith', 'flowith.state in needs the community slug');
  if (!Array.isArray(f.alike)) err('flowith', 'flowith.alike must be a list of community slugs (may be empty)');
  const rm = f.remake || {};
  if (!['wanted', 'planned', 'done'].includes(rm.status)) err('remake', 'flowith.remake.status must be wanted, planned or done');
  if (rm.status === 'done' && (!rm.slug || !/^https:\/\/github\.com\/flowith-ai\/[\w.-]+/.test(rm.repo || ''))) err('remake', 'a done remake needs its community slug and its flowith-ai repo');
  for (const slug of [f.slug, rm.slug, ...(f.alike || [])].filter(Boolean)) {
    if (!ctx.community?.[slug]) err('community', `community work "${slug}" is not verified; run node scripts/refresh.mjs (it may not exist or not be public)`);
  }
  if (typeof p.board?.export !== 'boolean') err('board', 'board.export must be true or false');
  return errs;
}

function lintAssets(data) {
  const errs = [];
  const dir = path.join(ROOT, 'assets');
  if (!fs.existsSync(dir)) return errs;
  const done = new Set(data.projects.filter((p) => p.flowith?.remake?.status === 'done').map((p) => p.id));
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const file of walk(dir)) {
    const rel = path.relative(dir, file);
    const [top, id] = rel.split(path.sep);
    if (top === 'brand') continue; // Flowith's own marks
    if (top !== 'remakes' || !done.has(id)) errs.push({ rule: 'media', msg: `assets/${rel}: pictures here may only come from our own finished remakes (assets/remakes/<id>/)` });
  }
  return errs;
}

export function lintData(data) {
  const errs = [];
  const ctx = { release: data.release, community: data.community };
  const seen = new Map();
  for (const p of data.projects) {
    errs.push(...lintProject(p, ctx));
    for (const [k, v] of [['id', p.id], ['post', p.x?.url?.split('/status/')[1]]]) {
      if (!v) continue;
      if (seen.has(k + v)) errs.push({ rule: 'duplicate', msg: `${p.id}: same ${k} as ${seen.get(k + v)}` });
      else seen.set(k + v, p.id);
    }
  }
  for (const id of data.board?.live || []) if (!data.projects.some((p) => p.id === id)) errs.push({ rule: 'board', msg: `board.live has unknown id ${id}` });
  return errs;
}

if (process.argv.includes('--selftest')) {
  const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/context.json'), 'utf8'));
  let caught = 0, problems = 0;
  for (const f of fs.readdirSync(path.join(ROOT, 'tests/bad')).filter((n) => n.endsWith('.json'))) {
    const want = f.split('--')[0];
    const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/bad', f), 'utf8'));
    const got = lintData({ ...base, projects: [p] }).map((e) => e.rule);
    if (got.includes(want)) caught++; else { problems++; console.error(`selftest: ${f} should break "${want}" but got [${got.join(', ') || 'nothing'}]`); }
  }
  for (const f of fs.readdirSync(path.join(ROOT, 'tests/good')).filter((n) => n.endsWith('.json'))) {
    const p = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/good', f), 'utf8'));
    const errs = lintData({ ...base, projects: [p] });
    if (errs.length) { problems++; console.error(`selftest: tests/good/${f} should pass:\n` + errs.map((e) => '  ' + e.msg).join('\n')); }
  }
  console.log(`selftest: ${caught} bad fixtures caught, ${problems} problems`);
  process.exit(problems ? 1 : 0);
}

const data = loadData();
const errs = [...lintData(data), ...lintAssets(data)];
if (errs.length) console.error(errs.map((e) => `✗ [${e.rule}] ${e.msg}`).join('\n'));
console.log(`lint: ${data.projects.length} projects, ${errs.length} problems`);
process.exit(errs.length ? 1 : 0);
