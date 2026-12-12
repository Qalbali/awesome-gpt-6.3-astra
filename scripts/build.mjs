// Everything here is generated from data/projects.json. Change the data or this script, never the output.
//   node scripts/build.mjs                    write README.md and README.zh-CN.md
//   node scripts/build.mjs --check            fail if either README is out of date
//   node scripts/build.mjs --batch [--ids a,b] [--out file.json]
//       print (or write) a batch for x-trend-hourly/tools/trends.py: the projects marked board.export
//       (or the ids given), newest post first, in the same shape the "Trending on X" board takes.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, TYPES, loadData, flowithLinks, flowithUrl } from './lib.mjs';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const data = loadData();
const byViews = [...data.projects].sort((a, b) => b.stats.views - a.stats.views);

// ---------- board batch ----------
export function batch(ids) {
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

// ---------- README ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const pad = (n) => String(n).padStart(2, '0');

const L = {
  en: {
    file: 'README.md',
    num(n) {
      if (n >= 1e6) return `${+(n / 1e6).toFixed(n >= 1e7 ? 1 : 2)}M`;
      if (n >= 1e3) return `${+(n / 1e3).toFixed(n >= 1e5 ? 0 : 1)}K`;
      return String(n);
    },
    time(iso) { const d = new Date(iso); return `${MON[d.getUTCMonth()]} ${d.getUTCDate()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`; },
    other: '[简体中文](README.zh-CN.md)',
    title: 'Awesome GPT‑6.3 Astra',
    tagline: 'What people made with GPT‑6.3 Astra that took off on X: 3D, code video, games, demos.',
    promise: 'Each entry credits its author, links the original post, shows X\'s own numbers with the time we read them, and gives you a way to make one yourself on Flowith.',
    makeOne: 'Make one on Flowith', add: 'Add a project',
    stamp: (n, asOf) => `${n} projects · numbers read from X ${asOf}`,
    asOf: (a, b) => (a === b ? `at ${a}` : `between ${a} and ${b}`),
    model: (r, f) => `> **About the model.** OpenAI released GPT‑6.3 Astra on ${L.en.time(r.at)} ([announcement](${r.url})). Its API name is \`${r.api}\`. ${f.has63 ? `It is in Flowith's Codex (checked ${L.en.time(f.checkedAt)}).` : `Flowith's Codex runs ${f.latest} for now (checked ${L.en.time(f.checkedAt)}); remixes below run on it until 6.3 arrives.`}`,
    contents: 'Contents', top: 'Top by views', remakes: 'Our remakes', rules: 'How a project gets in', contribute: 'Add one, or ask us to take one down',
    cols: ['#', 'Project', 'By', 'Views', 'Likes', 'On Flowith'],
    watch: 'Watch on X', posted: 'posted', views: ' views', likes: ' likes', sec: (s) => `${Math.round(s)} s video`, vertical: ', vertical',
    colon: ':', paren: (s) => `(${s})`, join: ' ', unit: (n, w) => n + w, nameParen: (s) => ` (${s})`,
    madeWith: 'Made with', notSaid: 'not stated by the author', says: 'The author says', claim: 'author\'s claim', alsoSee: 'Also', links: 'Links',
    own: 'Make it on Flowith', alike: 'Make a similar one on Flowith', alikeNote: 'similar community works you can remix, not the same piece',
    board: 'On Flowith\'s Trending on X', boardLink: 'this post on the board',
    remake: 'Remake', wanted: 'wanted. When we remake it on Flowith, the full project goes here, open source.', planned: 'in progress on Flowith.', done: 'done:',
    cell: { own: '▶ Make it', alike: '▶ Make a similar one', board: 'On the board', wanted: 'Remake wanted' },
    official: 'Official OpenAI post.',
    remakesText: 'We remake the best of these on Flowith and publish each one in full: the prompt, the code and the finished film. Pictures in this repo come only from those remakes.',
    remakesDone: 'Done', remakesWanted: 'Wanted next (ideas and help welcome)', none: 'none yet',
    rulesList: (r) => [
      `It was made with GPT‑6.3 Astra, and the post or the author's own reply says so. GPT‑6, 6.1, 6.2 or an unnamed model do not count.`,
      `It was posted on or after the release, ${L.en.time(r.at)}.`,
      'It had at least 50,000 views or 1,000 likes on X when we read it.',
      'There is something to see: a video, a playable link or a repository. A claim without the work does not count.',
      'The author is credited and the original post is linked. We never copy anyone\'s video or screenshots into this repo.',
      'Numbers are X\'s, with the time we read them. Anything the author says about their own work (hours, shots, prompts) is marked as their claim.',
      'When the author\'s X bio says they work at OpenAI, or they had the model before launch, the entry says so.',
    ],
    rulesCode: 'These rules are checked in `scripts/lint.mjs`.',
    contributeText: 'Suggest a project with the **Suggest a project** issue form, or edit `data/projects.json` and open a pull request; `node scripts/build.mjs` rebuilds both READMEs. Are you an author who wants your post out of this list? Use the **Take my post down** form, or email support@flowith.cc. See [CONTRIBUTING.md](CONTRIBUTING.md).',
    more: 'More from Flowith', footer: 'The list text is CC0. Every work belongs to its author; follow the links to see it where they posted it. Maintained by [Flowith](FLOWITH).',
  },
  zh: {
    file: 'README.zh-CN.md',
    num(n) {
      if (n >= 1e8) return `${+(n / 1e8).toFixed(2)} 亿`;
      if (n >= 1e4) return `${+(n / 1e4).toFixed(n >= 1e6 ? 0 : 1)} 万`;
      return n.toLocaleString('en-US');
    },
    time(iso) { const d = new Date(new Date(iso).getTime() + 8 * 3600e3); return `北京时间 ${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日 ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; },
    other: '[English](README.md)',
    title: 'Awesome GPT‑6.3 Astra',
    tagline: '大家用 GPT‑6.3 Astra 做出来、在 X 上火了的东西：3D、代码视频、游戏、demo。',
    promise: '每一条都写明作者、附原帖链接，数据用 X 自己的数，并写明是什么时候查的；每一条都能在 Flowith 上自己做一个。',
    makeOne: '在 Flowith 做一个', add: '投稿',
    stamp: (n, asOf) => `共 ${n} 条 · X 数据${asOf}`,
    asOf: (a, b) => (a === b ? `截至${a}` : `查于${a} 至 ${b.replace('北京时间 ', '')}`),
    model: (r, f) => `> **关于模型：** OpenAI 在${L.zh.time(r.at)} 发布了 GPT‑6.3 Astra（[官方帖](${r.url})），API 名是 \`${r.api}\`。${f.has63 ? `Flowith 的 Codex 已经可以用（${L.zh.time(f.checkedAt)} 查）。` : `Flowith 的 Codex 目前还是 ${f.latest}（${L.zh.time(f.checkedAt)} 查），下面的「做同款」在 6.3 上线前都用它跑。`}`,
    contents: '目录', top: '播放量排行', remakes: '我们的复刻', rules: '收录标准', contribute: '投稿和撤下',
    cols: ['#', '作品', '作者', '播放', '赞', '在 Flowith'],
    watch: '在 X 上看', posted: '发布于', views: '播放', likes: '赞', sec: (s) => `视频 ${Math.round(s)} 秒`, vertical: '，竖屏',
    colon: '：', paren: (s) => `（${s}）`, join: '', unit: (n, w) => (/[万亿]$/.test(n) ? n + w : `${n} ${w}`), nameParen: (s) => `（${s}）`,
    madeWith: '用了什么', notSaid: '作者没说', says: '作者说', claim: '作者自述', alsoSee: '另见', links: '链接',
    own: '在 Flowith 做同款', alike: '在 Flowith 做一个类似的', alikeNote: '社区里玩法相近、可以做同款的作品，不是同一件',
    board: 'Flowith「X 上正火」', boardLink: '这条在板块里的页面',
    remake: '复刻', wanted: '待复刻。我们在 Flowith 上复刻完，会把整个工程开源放在这里。', planned: '正在 Flowith 上复刻。', done: '已完成：',
    cell: { own: '▶ 做同款', alike: '▶ 做类似的', board: '在板块里', wanted: '待复刻' },
    official: 'OpenAI 官方发布。',
    remakesText: '我们挑其中最好的在 Flowith 上复刻，每一个都完整开源：提示词、代码和成片。这个仓库里的画面只来自这些复刻。',
    remakesDone: '已完成', remakesWanted: '接下来想复刻的（欢迎出主意、一起做）', none: '还没有',
    rulesList: (r) => [
      '是用 GPT‑6.3 Astra 做的，并且原帖或作者自己的回复里这么说了。GPT‑6、6.1、6.2 或没说模型的都不算。',
      `发布时间不早于模型发布，即${L.zh.time(r.at)}。`,
      '我们查数据时，X 上至少 5 万播放或 1,000 赞。',
      '有东西可看：视频、能玩的链接或代码仓库。只有说法、没有作品的不算。',
      '写明作者、附原帖链接。我们不把任何人的视频或截图拷进这个仓库。',
      '数据用 X 的数，并写明查的时间。作者自己说的数字（花了几小时、几个镜头、几句提示词）都标成「作者自述」。',
      '作者的 X 简介写着在 OpenAI 工作，或者发布前就拿到了模型，条目里会写明。',
    ],
    rulesCode: '这些标准写在 `scripts/lint.mjs` 里，自动检查。',
    contributeText: '用 **Suggest a project** 表单开一个 issue，或者改 `data/projects.json` 后提 PR；`node scripts/build.mjs` 会重新生成两份 README。如果你是作者、不想被收录，用 **Take my post down** 表单，或发邮件到 support@flowith.cc。详见 [CONTRIBUTING.md](CONTRIBUTING.md)。',
    more: 'Flowith 的其他开源项目', footer: '清单文字以 CC0 发布。每件作品归原作者所有，请点链接去原帖看。由 [Flowith](FLOWITH) 维护。',
  },
};

const MORE = [
  { repo: 'canvas-cowork', en: 'Flowith in Claude Code, Codex and other agents', zh: '在 Claude Code、Codex 等 Agent 里用 Flowith' },
  { repo: 'OpenShanshui', en: 'Open-source 3D ink landscape in Blender Python', zh: '开源 3D 山水，Blender Python 搭建' },
  { repo: 'vibe-puppet', en: 'One picture becomes a whole character IP', zh: '一张图变成一整套角色 IP' },
  { repo: 'product-launch-film', en: 'A launch film made entirely in code', zh: '全部用代码做的产品发布片' },
];

const pick = (o, lang) => (o && (o[lang] || o.en)) || '';
const typeOf = (id) => TYPES.find((t) => t.id === id);

function linksCell(p, t) {
  const f = flowithLinks(p, data);
  if (f.own) return `[${t.cell.own}](${f.own.url})`;
  if (f.alike.length) return `[${t.cell.alike}](${f.alike[0].url})`;
  if (f.board) return `[${t.cell.board}](${f.board.url})`;
  return t.cell.wanted;
}

function entry(p, lang) {
  const t = L[lang];
  const f = flowithLinks(p, data);
  const out = [];
  out.push(`<a id="${p.id}"></a>\n### ${esc(pick(p.title, lang))}\n`);
  const user = p.x.handle.slice(1);
  const meta = [`[${esc(p.x.handle)}](https://x.com/${user})${p.x.name && p.x.name !== user ? t.nameParen(esc(p.x.name)) : ''}`, `[${t.watch}](${p.x.url})`, `${t.posted}${t.join}${t.time(p.x.posted)}`];
  if (p.video) meta.push(t.sec(p.video.seconds) + (p.video.height > p.video.width ? t.vertical : ''));
  meta.push(`**${t.unit(t.num(p.stats.views), t.views)} · ${t.unit(t.num(p.stats.likes), t.likes)}**`);
  out.push(meta.join(' · ') + '\n');
  out.push(esc(pick(p.what, lang)) + (p.official ? t.join + t.official : '') + '\n');
  if (p.note) out.push(`<sub>${esc(pick(p.note, lang))}</sub>\n`);
  const li = [];
  const item = (label, body) => li.push(`- **${label}**${t.colon} ${body}`.replace('**： ', '**：'));
  item(t.madeWith, p.tools.length ? p.tools.map(esc).join(', ') : `*${t.notSaid}*`);
  for (const s of p.authorSays) item(t.says, `${esc(pick(s, lang))} *${t.paren(t.claim)}*`);
  if (p.links.length) item(t.links, p.links.map((l) => `[${esc(pick(l.label, lang))}](${l.url})`).join(' · '));
  for (const r of p.related) item(t.alsoSee, `[${esc(pick(r.label, lang))}](${r.url})`);
  if (f.own) item(t.own, `[▶ ${esc(pick(f.own.title, lang) || f.own.slug)}](${f.own.url})`);
  if (f.alike.length) item(t.alike, `${f.alike.map((a, i) => `[${i ? '' : '▶ '}${esc(pick(a.title, lang) || a.slug)}](${a.url})`).join(' · ')} *${t.paren(t.alikeNote)}*`);
  if (f.board) item(t.board, `[${t.boardLink}](${f.board.url})`);
  const rm = p.flowith.remake || { status: 'wanted' };
  if (rm.status === 'done') item(t.remake, `${t.done} [${rm.repo}](${rm.repo})`);
  else item(t.remake, t[rm.status]);
  out.push(li.join('\n') + '\n');
  return out.join('\n');
}

function readme(lang) {
  const t = L[lang];
  const at = data.projects.map((p) => p.stats.at).sort();
  const asOf = t.asOf(t.time(at[0]), t.time(at[at.length - 1]));
  const out = [];
  out.push('<!-- Generated by scripts/build.mjs from data/projects.json. Do not edit by hand. -->');
  out.push('<div align="center">\n');
  out.push(`# ${t.title}\n`);
  out.push(`**${t.tagline}**<br>\n${t.promise}\n`);
  out.push(`${t.other} · [${t.makeOne}](${flowithUrl('/community', 'header')}) · [${t.add}](CONTRIBUTING.md)\n`);
  out.push(`<sub>${t.stamp(data.projects.length, asOf)}</sub>\n`);
  out.push('</div>\n');
  out.push(t.model(data.release, data.flowithCodex) + '\n');

  out.push(`## ${t.contents}\n`);
  out.push(`- [🔥 ${t.top}](#top)`);
  for (const ty of TYPES) {
    const n = data.projects.filter((p) => p.type === ty.id).length;
    if (n) out.push(`- [${ty.icon} ${ty[lang]}](#${ty.id}) (${n})`);
  }
  out.push(`- [🛠 ${t.remakes}](#remakes)`, `- [✅ ${t.rules}](#rules)`, `- [🙌 ${t.contribute}](#contribute)\n`);

  out.push(`<a id="top"></a>\n## 🔥 ${t.top}\n`);
  out.push(`| ${t.cols.join(' | ')} |\n|---:|---|---|---:|---:|---|`);
  byViews.slice(0, 10).forEach((p, i) => out.push(`| ${i + 1} | [${esc(pick(p.title, lang))}](#${p.id}) | [${esc(p.x.handle)}](https://x.com/${p.x.handle.slice(1)}) | ${t.num(p.stats.views)} | ${t.num(p.stats.likes)} | ${linksCell(p, t)} |`));
  out.push('');

  for (const ty of TYPES) {
    const list = byViews.filter((p) => p.type === ty.id);
    if (!list.length) continue;
    out.push(`<a id="${ty.id}"></a>\n## ${ty.icon} ${ty[lang]}\n`);
    for (const p of list) out.push(entry(p, lang));
  }

  out.push(`<a id="remakes"></a>\n## 🛠 ${t.remakes}\n`);
  out.push(t.remakesText + '\n');
  const done = data.projects.filter((p) => p.flowith.remake?.status === 'done');
  const wanted = byViews.filter((p) => p.flowith.remake?.status !== 'done');
  out.push(`**${t.remakesDone}:** ${done.length ? done.map((p) => `[${esc(pick(p.title, lang))}](${p.flowith.remake.repo})`).join(' · ') : t.none}\n`);
  out.push(`**${t.remakesWanted}:**\n`);
  out.push(wanted.map((p) => `- [${esc(pick(p.title, lang))}](#${p.id})${p.flowith.remake?.status === 'planned' ? ` · ${t.planned}` : ''}`).join('\n') + '\n');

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

const outputs = { [L.en.file]: readme('en'), [L.zh.file]: readme('zh') };
let stale = 0;
for (const [file, body] of Object.entries(outputs)) {
  const p = path.join(ROOT, file);
  if (args.includes('--check')) {
    if ((fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '') !== body) { console.error(`out of date: ${file} (run: node scripts/build.mjs)`); stale++; }
  } else fs.writeFileSync(p, body);
}
if (stale) process.exit(1);
console.log(`${args.includes('--check') ? 'checked' : 'built'}: ${data.projects.length} projects`);
