// Shared by every script. No dependencies: Node 20+ only.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const DATA = path.join(ROOT, 'data/projects.json');

// Every link back to Flowith carries these, plus utm_content = the project id (or the spot on the page).
export const UTM = { utm_source: 'github', utm_medium: 'awesome', utm_campaign: 'awesome-gpt-6-3-astra' };

export const TYPES = [
  { id: '3d', icon: '🧊', en: '3D: Blender & three.js', zh: '3D：Blender 与 three.js' },
  { id: 'video', icon: '🎬', en: 'Code video & vibe video', zh: '代码视频 / vibe video' },
  { id: 'game', icon: '🎮', en: 'Games & simulations', zh: '游戏与模拟' },
  { id: 'explainer', icon: '🧠', en: 'Watch a video, explain it', zh: '看懂视频，做成解说' },
  { id: 'demo', icon: '💾', en: 'Demoscene & tiny code', zh: 'Demoscene 与极小代码' },
  { id: 'more', icon: '✨', en: 'More', zh: '更多' },
];

export const loadData = () => JSON.parse(fs.readFileSync(DATA, 'utf8'));
export const saveData = (d) => fs.writeFileSync(DATA, JSON.stringify(d, null, 2) + '\n');

export function flowithUrl(pathname, content) {
  const u = new URL(pathname, 'https://flowith.io');
  for (const [k, v] of Object.entries(UTM)) u.searchParams.set(k, v);
  if (content) u.searchParams.set('utm_content', content);
  return u.toString();
}

// Where a project sends people on Flowith, best first (see CONTRIBUTING.md, "Links back to Flowith"):
//   1. our own open-source remake, or the community work it already is (state "in"): permanent page
//   2. similar community works ("alike"): permanent pages, labelled as similar, not the same
//   3. its card on the "Trending on X" board, only while it is on the board (the page goes blank after)
//   4. nothing yet: the project is marked "remake wanted"
export function flowithLinks(p, data) {
  const f = p.flowith || {};
  const out = { own: null, alike: [], board: null };
  const own = f.remake?.status === 'done' ? f.remake.slug : f.state === 'in' ? f.slug : null;
  if (own) out.own = { slug: own, url: flowithUrl(`/community/${own}`, p.id), title: data.community?.[own]?.title };
  out.alike = (f.alike || []).filter((s) => s !== own).map((s) => ({ slug: s, url: flowithUrl(`/community/${s}`, p.id), title: data.community?.[s]?.title }));
  if ((data.board?.live || []).includes(p.id)) out.board = { url: flowithUrl(`/community/x/${p.id}`, p.id) };
  out.wanted = !out.own && !out.alike.length && !out.board;
  return out;
}

export const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36';

// One retry on a network error or a 5xx/429; never throws (status 0 = could not connect).
export async function getJson(url, tries = 2) {
  let last = { status: 0, body: null };
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
      let body = null;
      try { body = await r.json(); } catch { /* not JSON */ }
      last = { status: r.status, body };
      if (r.status < 500 && r.status !== 429) return last;
    } catch (e) { last = { status: 0, body: null, error: e.message }; }
    await new Promise((res) => setTimeout(res, 1500));
  }
  return last;
}

// What X says about a post right now, through the public fxtwitter API (no sign-in).
export async function xPost(url) {
  const id = String(url).match(/status\/(\d+)/)?.[1] || url;
  const { status, body } = await getJson(`https://api.fxtwitter.com/status/${id}`);
  const t = body?.tweet;
  if (status !== 200 || !t) return { id, error: status };
  const v = (t.media?.videos || [])[0];
  return {
    id,
    url: `https://x.com/${t.author.screen_name}/status/${id}`,
    handle: '@' + t.author.screen_name,
    name: t.author.name,
    posted: new Date(t.created_timestamp * 1000).toISOString().replace('.000Z', 'Z'),
    views: t.views, likes: t.likes, reposts: t.retweets,
    video: v ? { seconds: Math.round(v.duration * 10) / 10, width: v.width, height: v.height } : null,
    text: t.text,
  };
}
