// Everything here is generated from data/projects.json. Change the data or this script, never the output.
//   node scripts/build.mjs            write README.md, README.zh-CN.md and cases/<category>[.zh-CN].md
//   node scripts/build.mjs --check    fail if any of them is out of date
//   node scripts/build.mjs --batch [--ids a,b] [--out file.json]
//       print (or write) a batch for the Trending on X board's tool: the projects marked board.export
//       (or the ids given), newest post first, in the same shape the "Trending on X" board takes.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, BAR, loadData, flowithLinks, flowithUrl, excerpt } from './lib.mjs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const data = loadData();
const TOP = 60;
const byRank = [...data.projects].sort((a, b) => a.rank - b.rank);

// ---------- board batch ----------
function batch(ids) {
  const pick = ids ? ids.map((id) => data.projects.find((p) => p.id === id) || die(`no project "${id}"`)) : data.projects.filter((p) => p.board?.export);
  const add = [...pick].sort((a, b) => b.x.posted.localeCompare(a.x.posted)).map((p) => {
    const t = { id: p.id, url: p.x.url, handle: p.x.handle, title: p.title, hook: p.hook, state: p.flowith.state };
    if (p.flowith.state === 'in') t.slug = p.flowith.slug;
    t.alike = p.flowith.alike || [];
    return t;
  });
  return { keep_hours: 48, min_items: 8, add };
}
function die(msg) { console.error(msg); process.exit(2); }
if (args.includes('--batch')) {
  const out = JSON.stringify(batch(opt('--ids')?.split(',').filter(Boolean)), null, 2) + '\n';
  if (opt('--out')) { fs.writeFileSync(opt('--out'), out); console.log(`batch: wrote ${opt('--out')}`); } else process.stdout.write(out);
  process.exit(0);
}

// ---------- pages ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');
const bj = (iso) => new Date(Date.parse(iso) + 8 * 3600e3);

const L = {
  en: {
    suffix: '', other: (f) => `[简体中文](${f.replace(/\.md$/, '.zh-CN.md').replace('README.zh-CN.zh-CN.md', 'README.zh-CN.md')})`,
    num(n) {
      if (n == null) return '—';
      if (n >= 1e6) return `${+(n / 1e6).toFixed(n >= 1e7 ? 1 : 2)}M`;
      if (n >= 1e3) return `${+(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}K`;
      return String(n);
    },
    time(iso) { const d = new Date(iso); return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`; },
    day(iso) { const d = new Date(iso); return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}`; },
    unit: (n, w) => `${n} ${w}`,
    title: 'Awesome GPT‑6.3 Astra',
    tagline: (n) => `${n} things people made with GPT‑6.3 Astra and posted on X: videos, 3D, games, demos and model comparisons.`,
    promise: 'Every card shows the post\'s own cover and links the original post, the MP4, the code or demo when there is one, and a way to make one yourself on Flowith.',
    makeOne: 'Make one on Flowith', add: 'Add a project',
    stamp: (n, asOf) => `${n} projects · sorted by engagement · numbers read from X ${asOf}`,
    asOf: (a, b) => (a === b ? `at ${a}` : `between ${a} and ${b}`),
    model: (r, f) => `> **About the model.** OpenAI released GPT‑6.3 Astra on ${L.en.time(r.at)} ([announcement](${r.url})); its API name is \`${r.api}\`. Posts from the testing days before that are marked “Early access”. ${f.has63 ? `It is in Flowith's Codex (checked ${L.en.time(f.checkedAt)}).` : `Flowith's Codex runs ${f.latest} for now (checked ${L.en.time(f.checkedAt)}); “Make one on Flowith” runs on it until 6.3 arrives.`}`,
    categories: 'Browse by category', top: (n) => `The ${n} hottest`, topMore: 'Every project, sorted the same way, is on its category page below.',
    catCols: ['Category', 'Projects', 'Make one on Flowith'], remakes: 'Our remakes', rules: 'How a project gets in', contribute: 'Add one, or ask us to take one down',
    views: 'views', likes: 'likes', post: 'Post', watch: '▶ Watch (MP4)', make: 'Make one on Flowith', home: 'Flowith community',
    back: '← All categories', catIntro: (n, make) => `**${n} projects**, sorted by engagement. Make one on Flowith: ${make}`,
    tools: (l) => l.join(', '), vs: (l) => `vs ${l.join(', ')}`, says: (l) => `Author says: ${l.join('; ')}`,
    preNote: (r) => `“Early access” marks posts from before the release (${L.en.time(r.at)}).`,
    early: 'Early access, posted before launch',
    remakesText: 'We remake the best of these on Flowith and publish each one in full: the prompt, the code and the finished film. None is finished yet.',
    rulesList: (r) => [
      'The post, or the author\'s own reply, says GPT‑6.3 Astra made it. GPT‑6, 6.1, 6.2 or an unnamed model do not count.',
      'There is something to see: a video, a playable link or a repository.',
      'The author is credited and the original post is linked. Covers and videos are shown from X\'s own addresses; no one\'s video or picture is copied into this repo.',
      'Numbers are X\'s, with the time we read them. On the entries we annotated, what the author says about their own work is marked as their claim, and we say when the author works at OpenAI or had the model before launch.',
      `At least ${BAR.views.toLocaleString('en-US')} views or ${BAR.likes} likes on X. Posts from the testing days before the release (${L.en.time(r.at)}) are kept and marked “Early access”.`,
    ],
    rulesCode: 'These rules are checked in `scripts/lint.mjs`.',
    contributeText: 'Suggest a project with the **Suggest a project** issue form, or edit `data/projects.json` and open a pull request; `node scripts/build.mjs` rebuilds every page. Are you an author who wants your post out of this list? Use the **Take my post down** form, or email support@flowith.cc. See [CONTRIBUTING.md](CONTRIBUTING.md).',
    more: 'More from Flowith', footer: 'CC0 covers the list text and scripts in this repo. The works, posts, covers and videos belong to their authors: they are shown from X and are not part of this repo or its license. Maintained by [Flowith](FLOWITH).',
  },
  zh: {
    suffix: '.zh-CN', other: (f) => `[English](${f.replace('.zh-CN.md', '.md')})`,
    num(n) {
      if (n == null) return '—';
      if (n >= 1e8) return `${+(n / 1e8).toFixed(2)} 亿`;
      if (n >= 1e4) return `${+(n / 1e4).toFixed(n >= 1e6 ? 0 : 1)} 万`;
      return n.toLocaleString('en-US');
    },
    time(iso) { const d = bj(iso); return `北京时间 ${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日 ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; },
    day(iso) { const d = bj(iso); return `${d.getUTCMonth() + 1}-${pad(d.getUTCDate())}`; },
    unit: (n, w) => (/[万亿]$/.test(n) ? n + w : `${n} ${w}`),
    title: 'Awesome GPT‑6.3 Astra',
    tagline: (n) => `大家用 GPT‑6.3 Astra 做出来、发在 X 上的 ${n} 个作品：视频、3D、游戏、demo 和模型对比。`,
    promise: '每张卡片都用原帖自己的封面，附原帖、MP4、代码或演示链接（有的话），还能在 Flowith 上自己做一个。',
    makeOne: '在 Flowith 做一个', add: '投稿',
    stamp: (n, asOf) => `共 ${n} 条 · 按互动热度排序 · X 数据${asOf}`,
    asOf: (a, b) => (a === b ? `截至${a}` : `查于${a} 至 ${b.replace('北京时间 ', '')}`),
    model: (r, f) => `> **关于模型：** OpenAI 在${L.zh.time(r.at)} 发布了 GPT‑6.3 Astra（[官方帖](${r.url})），API 名是 \`${r.api}\`。发布前测试期间发的帖子标了「发布前的测试帖」。${f.has63 ? `Flowith 的 Codex 已经可以用（${L.zh.time(f.checkedAt)} 查）。` : `Flowith 的 Codex 目前还是 ${f.latest}（${L.zh.time(f.checkedAt)} 查），「在 Flowith 做一个」在 6.3 上线前都用它跑。`}`,
    categories: '按分类看', top: (n) => `最热的 ${n} 条`, topMore: '全部作品按同样的顺序放在下面各分类页里。',
    catCols: ['分类', '条数', '在 Flowith 做一个'], remakes: '我们的复刻', rules: '收录标准', contribute: '投稿和撤下',
    views: '播放', likes: '赞', post: '原帖', watch: '▶ 看视频 (MP4)', make: '在 Flowith 做一个', home: 'Flowith 社区',
    back: '← 全部分类', catIntro: (n, make) => `**共 ${n} 条**，按互动热度排序。在 Flowith 做一个：${make}`,
    tools: (l) => `用 ${l.join('、')}`, vs: (l) => `对比 ${l.join('、')}`, says: (l) => `作者自述：${l.join('；')}`,
    preNote: (r) => `标「发布前的测试帖」的发在正式发布（${L.zh.time(r.at)}）之前。`,
    early: '发布前的测试帖',
    remakesText: '我们挑其中最好的在 Flowith 上复刻，每一个都完整开源：提示词、代码和成片。目前还没有做完的。',
    rulesList: (r) => [
      '原帖或作者自己的回复里说了是 GPT‑6.3 Astra 做的。GPT‑6、6.1、6.2 或没说模型的都不算。',
      '有东西可看：视频、能玩的链接或代码仓库。',
      '写明作者、附原帖链接。封面和视频直接用 X 自己的地址显示，不把任何人的视频或图片拷进仓库。',
      '数据用 X 的数，写明查的时间。我们标注过的条目里，作者自己说的数字标成「作者自述」；作者在 OpenAI 工作或发布前就拿到模型的，也会写明。',
      `X 上至少 ${BAR.views.toLocaleString('en-US')} 播放或 ${BAR.likes} 赞。正式发布（${L.zh.time(r.at)}）前测试期间发的帖子也收，标「发布前的测试帖」。`,
    ],
    rulesCode: '这些标准写在 `scripts/lint.mjs` 里，自动检查。',
    contributeText: '用 **Suggest a project** 表单开一个 issue，或者改 `data/projects.json` 后提 PR；`node scripts/build.mjs` 会重新生成所有页面。如果你是作者、不想被收录，用 **Take my post down** 表单，或发邮件到 support@flowith.cc。详见 [CONTRIBUTING.md](CONTRIBUTING.md)。',
    more: 'Flowith 的其他开源项目', footer: '本仓库的清单文字和脚本以 CC0 发布。作品、帖子、封面和视频归原作者所有，直接从 X 显示，不属于本仓库，也不在这个许可证范围内。由 [Flowith](FLOWITH) 维护。',
  },
};

const MORE = [
  { repo: 'canvas-cowork', en: 'Flowith in Claude Code, Codex and other agents', zh: '在 Claude Code、Codex 等 Agent 里用 Flowith' },
  { repo: 'OpenShanshui', en: 'Open-source 3D ink landscape in Blender Python', zh: '开源 3D 山水，Blender Python 搭建' },
  { repo: 'vibe-puppet', en: 'One picture becomes a whole character IP', zh: '一张图变成一整套角色 IP' },
  { repo: 'product-launch-film', en: 'A launch film made entirely in code', zh: '全部用代码做的产品发布片' },
];

const pick = (o, lang) => (o && (o[lang] || o.en)) || '';
const curated = (p) => p.source === 'curated';
const quoted = (s, lang) => (lang === 'zh' ? `「${s}」` : `“${s}”`);

function card(p, lang, { full }) {
  const t = L[lang];
  const f = flowithLinks(p, data);
  const title = curated(p) ? pick(p.title, lang) : quoted(p.title.en, lang);
  const alt = excerpt(curated(p) ? pick(p.title, lang) : p.title.en, 80);
  const out = [];
  if (p.media?.cover) out.push(`<a href="${esc(p.x.url)}"><img src="${esc(p.media.cover)}" width="260" alt="${esc(alt)}"></a><br>`);
  if (full && !curated(p)) out.push(`<sub>${esc(quoted(excerpt(pick(p.what, lang), 160), lang))}</sub><br>`);
  else out.push(`<b><a href="${esc(p.x.url)}">${esc(title)}</a></b><br>`);
  if (full && curated(p)) {
    out.push(`<sub>${esc(pick(p.what, lang))}</sub><br>`);
    if (p.note) out.push(`<sub><i>${esc(pick(p.note, lang))}</i></sub><br>`);
  }
  if (full) {
    const facts = [];
    if (p.tools?.length) facts.push(t.tools(p.tools));
    if (p.vs?.length) facts.push(t.vs(p.vs));
    if (p.authorSays?.length) facts.push(t.says(p.authorSays.map((c) => pick(c, lang))));
    if (facts.length) out.push(`<sub>${esc(facts.join(' · '))}</sub><br>`);
  }
  if (Date.parse(p.x.posted) < Date.parse(data.release.at)) out.push(`<sub><code>${t.early}</code></sub><br>`);
  const stats = [t.unit(t.num(p.stats.views), t.views), t.unit(t.num(p.stats.likes), t.likes), t.day(p.x.posted)];
  out.push(`<sub><a href="https://x.com/${esc(p.x.handle.slice(1))}">${esc(p.x.handle)}</a> · ${stats.join(' · ')}</sub><br>`);
  const links = [`<a href="${esc(p.x.url)}">${t.post}</a>`];
  if (p.media?.mp4) links.push(`<a href="${esc(p.media.mp4)}">${t.watch}</a>`);
  // A link refresh.mjs found dead stays in the data (flag link-broken) but is not shown.
  const dead = (u) => (p.flagNotes || []).some((n) => n.startsWith(`${u} (`));
  for (const l of p.links) if (!dead(l.url)) links.push(`<a href="${esc(l.url)}">${esc(pick(l.label, lang))}</a>`);
  links.push(`<a href="${esc(f.best.url)}"><b>${t.make}</b></a>`);
  out.push(`<sub>${links.join(' · ')}</sub>`);
  return `<td width="33%" valign="top">\n${out.join('\n')}\n</td>`;
}

function grid(list, lang, opts) {
  const rows = [];
  for (let i = 0; i < list.length; i += 3) rows.push(`<tr>\n${list.slice(i, i + 3).map((p) => card(p, lang, opts)).join('\n')}\n</tr>`);
  return `<table>\n${rows.join('\n')}\n</table>`;
}

function asOf(lang, list) {
  const t = L[lang];
  const at = list.map((p) => p.stats.at).filter(Boolean).sort();
  return at.length ? t.asOf(t.time(at[0]), t.time(at[at.length - 1])) : '';
}
const catFile = (c, lang) => `cases/${c.id}${L[lang].suffix}.md`;
const catList = (c) => byRank.filter((p) => p.category === c.id);
const usedCats = () => data.categories.filter((c) => catList(c).length);
function catMake(c, lang, content) {
  const t = L[lang];
  const slug = c.flowith;
  const url = flowithUrl(slug ? `/community/${slug}` : '/community', content);
  return `[${esc(slug ? pick(data.community?.[slug]?.title, lang) || slug : t.home)}](${url})`;
}

function readme(lang) {
  const t = L[lang];
  const file = lang === 'en' ? 'README.md' : 'README.zh-CN.md';
  const n = data.projects.length;
  const out = [];
  out.push('<!-- Generated by scripts/build.mjs from data/projects.json. Do not edit by hand. -->');
  out.push('<div align="center">\n');
  out.push(`# ${t.title}\n`);
  out.push(`**${t.tagline(n)}**<br>\n${t.promise}\n`);
  out.push(`${t.other(file)} · [${t.makeOne}](${flowithUrl('/community', 'header')}) · [${t.add}](CONTRIBUTING.md)\n`);
  out.push(`<sub>${t.stamp(n, asOf(lang, data.projects))}</sub>\n`);
  // One line of categories up top, so the covers start on the first screen; the full table comes after them.
  out.push(`<sub>${usedCats().map((c) => `${c.icon} [${esc(c[lang])}](${catFile(c, lang)})`).join(' · ')}</sub>\n`);
  out.push('</div>\n');

  const top = byRank.slice(0, TOP);
  out.push(`<a id="top"></a>\n## 🔥 ${t.top(top.length)}\n`);
  out.push(grid(top, lang, { full: false }) + '\n');
  out.push(t.topMore + '\n');

  out.push(`<a id="categories"></a>\n## ${t.categories}\n`);
  out.push(`| ${t.catCols.join(' | ')} |\n|---|---:|---|`);
  for (const c of usedCats()) out.push(`| ${c.icon} [${esc(c[lang])}](${catFile(c, lang)}) | ${catList(c).length} | ${catMake(c, lang, `category-${c.id}`)} |`);
  out.push('');
  out.push(t.model(data.release, data.flowithCodex) + '\n');

  out.push(`<a id="remakes"></a>\n## 🛠 ${t.remakes}\n`);
  out.push(t.remakesText + '\n');
  out.push(`<a id="rules"></a>\n## ✅ ${t.rules}\n`);
  out.push(t.rulesList(data.release).map((r, i) => `${i + 1}. ${r}`).join('\n') + '\n');
  out.push(t.rulesCode + '\n');
  out.push(`<a id="contribute"></a>\n## 🙌 ${t.contribute}\n`);
  out.push(t.contributeText + '\n');
  out.push(`## ${t.more}\n`);
  out.push(MORE.map((m) => `- [${m.repo}](https://github.com/flowith-ai/${m.repo}): ${m[lang]}`).join('\n') + '\n');
  out.push(`---\n\n${t.footer.replace('FLOWITH', flowithUrl('/', 'footer'))}\n`);
  return out.join('\n');
}

function categoryPage(c, lang) {
  const t = L[lang];
  const list = catList(c);
  const out = [];
  out.push('<!-- Generated by scripts/build.mjs from data/projects.json. Do not edit by hand. -->');
  out.push(`[${t.back}](../${lang === 'en' ? 'README.md' : 'README.zh-CN.md'}#categories) · ${t.other(path.basename(catFile(c, lang)))}\n`);
  out.push(`# ${c.icon} ${esc(c[lang])}\n`);
  out.push(`${t.catIntro(list.length, catMake(c, lang, `category-${c.id}`))}\n`);
  const sub = [asOf(lang, list)];
  if (list.some((p) => Date.parse(p.x.posted) < Date.parse(data.release.at))) sub.push(t.preNote(data.release));
  out.push(`<sub>${sub.filter(Boolean).join(' · ')}</sub>\n`);
  out.push(grid(list, lang, { full: true }) + '\n');
  out.push(`[${t.back}](../${lang === 'en' ? 'README.md' : 'README.zh-CN.md'}#categories)\n`);
  return out.join('\n');
}

const outputs = { 'README.md': readme('en'), 'README.zh-CN.md': readme('zh') };
for (const c of usedCats()) for (const lang of ['en', 'zh']) outputs[catFile(c, lang)] = categoryPage(c, lang);

let stale = 0;
const CHECK = args.includes('--check');
fs.mkdirSync(path.join(ROOT, 'cases'), { recursive: true });
const want = new Set(Object.keys(outputs));
for (const f of fs.readdirSync(path.join(ROOT, 'cases'))) {
  const rel = `cases/${f}`;
  if (f.endsWith('.md') && !want.has(rel)) { if (CHECK) { console.error(`stale page: ${rel}`); stale++; } else fs.rmSync(path.join(ROOT, rel)); }
}
for (const [file, body] of Object.entries(outputs)) {
  const p = path.join(ROOT, file);
  if (CHECK) {
    if ((fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '') !== body) { console.error(`out of date: ${file} (run: node scripts/build.mjs)`); stale++; }
  } else fs.writeFileSync(p, body);
}
if (stale) process.exit(1);
console.log(`${CHECK ? 'checked' : 'built'}: ${data.projects.length} projects, ${Object.keys(outputs).length} pages`);
