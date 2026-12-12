// Refresh what can go stale in data/projects.json, then rebuild with `node scripts/build.mjs`:
//   - each post's views, likes and reposts from X (via fxtwitter), stamped with the time they were read
//   - which projects are on Flowith's "Trending on X" board right now (public GET /hub/remix)
//   - title and remix count of every Flowith community work a project links to
// Reads only public endpoints; needs no sign-in and writes nothing outside this repo.
//   node scripts/refresh.mjs            refresh everything
//   node scripts/refresh.mjs --no-x     skip X (board and community only)
import { loadData, saveData, getJson, xPost } from './lib.mjs';

const EDGE = process.env.FLOWITH_EDGE || 'https://edge.flowith.io';
const data = loadData();
const now = () => new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
const problems = [];

if (!process.argv.includes('--no-x')) {
  for (const p of data.projects) {
    const x = await xPost(p.x.url);
    if (x.error) { problems.push(`${p.id}: X read failed (${x.error}); kept the old numbers`); continue; }
    if (x.handle.toLowerCase() !== p.x.handle.toLowerCase()) problems.push(`${p.id}: X says the author is ${x.handle}, data says ${p.x.handle}`);
    p.stats = { views: x.views, likes: x.likes, reposts: x.reposts, at: now() };
    if (x.video && !p.video) p.video = x.video;
  }
}

const board = await getJson(`${EDGE}/hub/remix`);
if (board.status === 200 && board.body?.trends) {
  data.board = { checkedAt: now(), live: board.body.trends.items.map((i) => i.id).filter((id) => data.projects.some((p) => p.id === id)) };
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
console.log(`refreshed: ${data.projects.length} projects, ${Object.keys(community).length} community works, on the board now: [${data.board.live.join(', ')}]`);
if (problems.length) { console.error(problems.map((s) => '! ' + s).join('\n')); process.exitCode = 1; }
