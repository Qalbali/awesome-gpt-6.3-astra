// Refresh what can go stale in data/projects.json, then rebuild with `node scripts/build.mjs`:
//   - each post's views, likes, reposts, exact time, video size and cover from X (via fxtwitter), stamped
//     with the time they were read; the mp4 link is filled in only when the data has none
//   - whether each mp4, code and demo link still opens
//   - which projects are on Flowith's "Trending on X" board right now (public GET /hub/remix)
//   - title and remix count of every Flowith community work the data links to
//   - the automatic flags (pre-release, below-bar, post-unavailable, stats-unverified, link-broken)
//   - each resource's numbers: stars, forks and license of a repository (GitHub API), bookmarks, likes and
//     views of a post (fxtwitter), and whether a web page still opens
// Reads only public endpoints, a few requests at a time; needs no sign-in. With GITHUB_TOKEN set (as in the
// daily job) the GitHub API allows more requests.
//   node scripts/refresh.mjs                 refresh everything (about 3 minutes for 400 posts)
//   node scripts/refresh.mjs --no-x          skip X and link checks (board, community and flags only)
//   node scripts/refresh.mjs --resources     resources only
import { loadData, saveData, getJson, xPost, opens, pool, sleep, BAR, RBAR, UA } from './lib.mjs';

const EDGE = process.env.FLOWITH_EDGE || 'https://edge.flowith.io';
const AUTO = new Set(['pre-release', 'below-bar', 'post-unavailable', 'stats-unverified', 'link-broken']);
const data = loadData();
const now = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
const problems = [];
const status = new Map(); // id -> { x: 'ok' | 'gone' | 'failed', broken: [] }

const ONLY_RESOURCES = process.argv.includes('--resources');
if (!process.argv.includes('--no-x') && !ONLY_RESOURCES) {
  let done = 0;
  await pool(data.projects, 3, 350, async (p) => {
    const x = await xPost(p.x.url, { mp4: p.media?.mp4 });
    const s = { x: 'ok', broken: [] };
    if (x.error) {
      s.x = x.error === 404 ? 'gone' : 'failed';
    } else {
      if (x.handle.toLowerCase() !== p.x.handle.toLowerCase()) problems.push(`${p.id}: X says the author is ${x.handle}, data says ${p.x.handle}`);
      p.x.posted = x.posted;
      if (x.name && p.source !== 'curated') p.x.name = x.name;
      p.stats = { views: x.views, likes: x.likes, reposts: x.reposts, replies: x.replies, at: now(), from: 'x' };
      if (x.video) p.video = x.video;
      p.media = { cover: x.cover || p.media?.cover || null, mp4: p.media?.mp4 || x.mp4 || null };
    }
    status.set(p.id, s);
    if (++done % 50 === 0) console.log(`  X: ${done}/${data.projects.length}`);
  });
  // A link counts as broken only if it fails twice, the second time a few seconds later and less crowded.
  const urls = data.projects.flatMap((p) => [p.media?.mp4, ...p.links.map((l) => l.url)].filter(Boolean).map((u) => [p.id, u]));
  const first = (await pool(urls, 8, 0, async ([, u]) => opens(u))).map((ok, i) => [urls[i], ok]).filter(([, ok]) => ok !== true);
  await sleep(3000);
  await pool(first, 2, 500, async ([[id, u]]) => {
    const ok = await opens(u);
    // X media addresses stay in media.*; the note names the field instead.
    if (ok !== true) status.get(id)?.broken.push(`${u === data.projects.find((p) => p.id === id).media?.mp4 ? 'media.mp4' : u} (${ok})`);
  });
}

for (const p of data.projects) {
  const keep = (p.flags || []).filter((f) => !AUTO.has(f));
  const flags = new Set(keep);
  if (Date.parse(p.x.posted) < Date.parse(data.release.at)) flags.add('pre-release');
  if ((p.stats.views ?? 0) < BAR.views && (p.stats.likes ?? 0) < BAR.likes) flags.add('below-bar');
  const s = status.get(p.id);
  if (s?.x === 'gone') flags.add('post-unavailable');
  if (s && s.x !== 'ok') flags.add('stats-unverified');
  else if (!s && (p.flags || []).includes('stats-unverified')) flags.add('stats-unverified');
  if (s?.broken.length) flags.add('link-broken');
  if (!s && (p.flags || []).includes('link-broken')) flags.add('link-broken');
  if (!s && (p.flags || []).includes('post-unavailable')) flags.add('post-unavailable');
  p.flags = [...flags];
  if (s) { if (s.broken.length) p.flagNotes = s.broken; else delete p.flagNotes; }
}

// ---------- resources ----------
const gh = async (path) => {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  try {
    const r = await fetch(`https://api.github.com/${path}`, { headers: { 'User-Agent': UA, Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, signal: AbortSignal.timeout(20000) });
    return { status: r.status, body: await r.json().catch(() => null) };
  } catch (e) { return { status: 0, body: null, error: e.message }; }
};
if (!process.argv.includes('--no-x')) {
  await pool(data.resources || [], 3, 350, async (r) => {
    const keep = (r.flags || []).filter((f) => !AUTO.has(f));
    const flags = new Set(keep);
    if (r.kind === 'github') {
      const [, owner, repo] = new URL(r.url).pathname.split('/');
      const g = await gh(`repos/${owner}/${repo}`);
      if (g.status === 200) {
        r.stats = { stars: g.body.stargazers_count, forks: g.body.forks_count, at: now(), from: 'github' };
        r.license = g.body.license?.spdx_id && g.body.license.spdx_id !== 'NOASSERTION' ? g.body.license.spdx_id : g.body.license ? 'Other' : null;
        if (r.stats.stars < RBAR.stars) flags.add('below-bar');
      } else { flags.add('link-broken'); problems.push(`resource ${r.id}: GitHub says ${g.status}`); }
    } else if (r.kind === 'x') {
      const x = await getJson(`https://api.fxtwitter.com/status/${r.url.split('/status/')[1]}`, 3);
      const t = x.body?.tweet;
      if (x.status === 200 && t) {
        r.stats = { bookmarks: t.bookmarks ?? 0, likes: t.likes ?? 0, views: t.views ?? null, at: now(), from: 'x' };
        if (r.stats.bookmarks < RBAR.bookmarks && r.stats.likes < RBAR.likes) flags.add('below-bar');
      } else if (x.status === 404) { flags.add('post-unavailable'); } else problems.push(`resource ${r.id}: X read failed (${x.status})`);
    } else {
      const ok = await opens(r.url);
      if (ok !== true) { await sleep(3000); if ((await opens(r.url)) !== true) { flags.add('link-broken'); problems.push(`resource ${r.id}: ${r.url} does not open (${ok})`); } }
    }
    r.flags = [...flags];
  });
}

const board = await getJson(`${EDGE}/hub/remix`);
if (board.status === 200 && board.body?.trends) {
  const items = board.body.trends.items;
  data.board = { checkedAt: now(), live: items.map((i) => i.id).filter((id) => data.projects.some((p) => p.id === id)) };
  // The board's own pairing ("Make one like it" on Flowith) is kept on the project, so the card here points to the
  // same community work, and still does after the post leaves the board.
  for (const i of items) {
    const p = data.projects.find((x) => x.id === i.id);
    if (!p) continue;
    p.flowith ??= { state: 'idea', alike: [] };
    if (i.state === 'in' && i.slug && p.flowith.state !== 'in') Object.assign(p.flowith, { state: 'in', slug: i.slug });
    p.flowith.alike = [...new Set([...(i.alike || []), ...(p.flowith.alike || [])])];
  }
} else problems.push(`board read failed (${board.status}); kept the old list`);

const slugs = new Set();
for (const p of data.projects) {
  const f = p.flowith || {};
  for (const s of [f.slug, f.remake?.slug, ...(f.alike || [])]) if (s) slugs.add(s);
}
const community = {};
for (const s of [...slugs].sort()) {
  const r = await getJson(`${EDGE}/hub/projects/${encodeURIComponent(s)}`);
  const w = r.body?.project;
  if (r.status !== 200 || !w || w.visibility !== 'public') { problems.push(`community work "${s}" not found or not public (${r.status})`); continue; }
  community[s] = { title: { en: w.title, zh: w.i18n?.zh?.title || w.title }, uses: w.uses ?? 0, checkedAt: now() };
}
data.community = community;

saveData(data);
const count = (f) => data.projects.filter((p) => p.flags.includes(f)).length;
const xs = [...status.values()];
console.log(`refreshed: ${data.projects.length} projects (X read ${xs.filter((s) => s.x === 'ok').length}, gone ${xs.filter((s) => s.x === 'gone').length}, failed ${xs.filter((s) => s.x === 'failed').length}), ${Object.keys(community).length} community works, on the board now: [${data.board.live.join(', ')}]`);
const res = data.resources || [];
if (res.length) console.log(`resources: ${res.length} (${['below-bar', 'link-broken', 'post-unavailable'].map((f) => `${f} ${res.filter((r) => r.flags.includes(f)).length}`).join(', ')})`);
console.log(`flags: pre-release ${count('pre-release')}, below-bar ${count('below-bar')}, post-unavailable ${count('post-unavailable')}, stats-unverified ${count('stats-unverified')}, link-broken ${count('link-broken')}`);
if (problems.length) { console.error(problems.map((s) => '! ' + s).join('\n')); process.exitCode = 1; }
