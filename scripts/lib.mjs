// Shared by every script. No dependencies: Node 20+ only.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const DATA = path.join(ROOT, 'data/projects.json');

// Every link back to Flowith carries these, plus utm_content = the project id (or the spot on the page).
export const UTM = { utm_source: 'github', utm_medium: 'awesome', utm_campaign: 'awesome-gpt-6-3-astra' };
export const BAR = { views: 1000, likes: 50 };

export const loadData = () => JSON.parse(fs.readFileSync(DATA, 'utf8'));
export const saveData = (d) => fs.writeFileSync(DATA, JSON.stringify(d, null, 2) + '\n');
export const postId = (url) => String(url).match(/status\/(\d+)/)?.[1];
export const categoryOf = (data, id) => data.categories.find((c) => c.id === id);

export function flowithUrl(pathname, content) {
  const u = new URL(pathname, 'https://flowith.io');
  for (const [k, v] of Object.entries(UTM)) u.searchParams.set(k, v);
  if (content) u.searchParams.set('utm_content', content);
  return u.toString();
}

// Where a project sends people on Flowith (see CONTRIBUTING.md, "Links back to Flowith"), or nowhere:
//   1. our own open-source remake, or the community work it already is (state "in"): "Make the same"
//   2. a community work paired with it ("alike"): "Make one like it". refresh.mjs adds the pairs the Trending on X
//      board makes, so a card and its board entry point to the same work.
export function flowithLinks(p, data) {
  const f = p.flowith || {};
  const out = { own: null, alike: [] };
  const own = f.remake?.status === 'done' ? f.remake.slug : f.state === 'in' ? f.slug : null;
  const title = (s) => data.community?.[s]?.title;
  if (own) out.own = { slug: own, url: flowithUrl(`/community/${own}`, p.id), title: title(own) };
  // Only public community works we checked (data.community): a link never lands on a page that is gone.
  out.alike = (f.alike || []).filter((s) => s !== own && data.community?.[s]).map((s) => ({ slug: s, url: flowithUrl(`/community/${s}`, p.id), title: title(s) }));
  // The one link a card shows, and only when Flowith has a matching work: our own remake ("Make the same"), or one
  // the Trending on X board or our own pick pairs with it ("Make one like it"). No category default and no board
  // card: a default sent people to unrelated work, and a board card only links back to X and expires with the week.
  out.best = out.own ? { kind: 'own', ...out.own } : out.alike.length ? { kind: 'alike', ...out.alike[0] } : null;
  return out;
}

// Resources (docs, style libraries, code, tools, guides, benchmarks, reading) have their own bar:
// what people save or star, since a resource is something you use rather than watch.
export const RBAR = { stars: 50, bookmarks: 200, likes: 500 };
// Quotes from other people's text (evidence, prompts) stay short: at most this many words.
export const QUOTE_WORDS = 25;
export const words = (s) => {
  const t = String(s || '').trim();
  const cjk = (t.match(/[぀-ヿ㐀-鿿가-힯]/g) || []).length;
  return t.replace(/[぀-ヿ㐀-鿿가-힯]/g, ' ').split(/\s+/).filter(Boolean).length + Math.ceil(cjk / 2);
};

// Where a resource sends people on Flowith: its own target if set, else its category's.
export function resourceUse(r, data) {
  const cat = (data.resourceCategories || []).find((c) => c.id === r.category) || {};
  const use = r.flowith?.path ? r.flowith : cat.use || { path: '/' };
  return { url: flowithUrl(use.path, r.id), en: use.en, zh: use.zh };
}

// Turn a post's text into a short quote: no t.co links, one line, cut on a word.
export function excerpt(text, max) {
  const clean = String(text || '').replace(/https?:\/\/t\.co\/\S+/g, '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  // Never end on half of an emoji: a lone surrogate is not valid text, and JSON readers such as jq reject it.
  const cut = clean.slice(0, max - 1).replace(/[\uD800-\uDBFF]$/, '');
  const at = Math.max(cut.lastIndexOf(' '), cut.lastIndexOf('，'), cut.lastIndexOf('。'));
  return (at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,.;:，。、]+$/, '') + '…';
}
export function firstSentence(text, max) {
  const clean = String(text || '').replace(/https?:\/\/t\.co\/\S+/g, '').replace(/\s+/g, ' ').trim();
  const m = clean.match(/^(.{12,}?[.!?。！？])(\s|$)/);
  return excerpt(m ? m[1] : clean, max);
}

// A collected summary looks like 「GPT-6.3 Astra 3D/物理仿真案例（使用Blender；对比Opus 5.6；耗时/成本：12分钟，$4.20）：「…」」.
// Only the part in brackets says something the post's own quote does not; turn it into fields, keeping a tool,
// a compared model or "one shot" only when the post's own text names it. Times and costs are not kept: in
// comparison posts they were often the other model's, or a plan's price; the quote shows them in context.
export function fromSummary(summary, text) {
  const out = { tools: [], vs: [], authorSays: [], dropped: [] };
  const m = String(summary || '').match(/^(?:@\S+\s*的\s*)?GPT-6\.3 Astra .+?案例(?:（(.+?)）)?：「/);
  const flat = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const raw = String(text || ''), body = flat(raw);
  // "Claude Fable" is often just "Fable 5.2"; "GPT-6.2" is often "6.2 Astra".
  const says = (s) => body.includes(flat(s))
    || (/^claude /i.test(s) && body.includes(flat(s.replace(/^claude /i, ''))))
    || (/^GPT-\d+\.\d+$/i.test(s) && new RegExp(`(^|[^\\d.])${s.slice(4).replace('.', '\\.')}(?![\\d])`).test(raw));
  const named = (list, into, tag) => {
    for (const s of list.split('/').map((x) => x.trim()).filter(Boolean)) {
      if (says(s)) into.push(s); else out.dropped.push(`${tag} (${s})`);
    }
  };
  for (const tag of (m?.[1] || '').split('；').filter(Boolean)) {
    let t;
    if ((t = tag.match(/^使用(.+)$/))) named(t[1], out.tools, tag);
    else if ((t = tag.match(/^对比(.+)$/))) named(t[1], out.vs, tag);
    else if (tag === '一次性生成' && /one[\s-]?shot|一次直出|一次生成|一次做|ワンショット|一発/i.test(raw)) out.authorSays.push({ en: 'Made in one go', zh: '一次做成' });
    else out.dropped.push(tag);
  }
  return out;
}

export const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36';
export const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// One retry (more if asked) on a network error or a 5xx/429; never throws (status 0 = could not connect).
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
    await sleep(1500 * (i + 1));
  }
  return last;
}

// Does a URL answer? HEAD first, then a ranged GET for servers that refuse HEAD.
export async function opens(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(url, { method, headers: { 'User-Agent': UA, ...(method === 'GET' ? { Range: 'bytes=0-1023' } : {}) }, redirect: 'follow', signal: AbortSignal.timeout(20000) });
      if (r.body) r.body.cancel().catch(() => {});
      if (r.status < 400) return true;
      if (method === 'GET') return `HTTP ${r.status}`;
    } catch (e) { if (method === 'GET') return e.message; }
  }
  return 'no answer';
}

// Run fn over items, a few at a time, with a pause between starts (to stay under rate limits).
export async function pool(items, n, gapMs, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
      if (gapMs) await sleep(gapMs);
    }
  }));
  return out;
}

// What X says about a post right now, through the public fxtwitter API (no sign-in).
// cover: the thumbnail of the video the data already names (matched by its media id), else the first video's.
export async function xPost(url, { mp4 } = {}) {
  const id = postId(url) || url;
  const { status, body } = await getJson(`https://api.fxtwitter.com/status/${id}`, 3);
  const t = body?.tweet;
  if (status !== 200 || !t) return { id, error: status || 'no answer' };
  const vids = [...(t.media?.videos || []), ...(t.quote?.media?.videos || [])];
  const want = String(mp4 || '').match(/_video\/(\d+)\//)?.[1];
  const v = vids.find((x) => want && String(x.url || '').includes(`/${want}/`)) || vids[0];
  const best = v ? [...(v.formats || [])].filter((f) => f.container === 'mp4').sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0]?.url || v.url : null;
  return {
    id,
    url: `https://x.com/${t.author.screen_name}/status/${id}`,
    handle: '@' + t.author.screen_name,
    name: t.author.name,
    bio: t.author.description || '',
    posted: new Date(t.created_timestamp * 1000).toISOString().replace('.000Z', 'Z'),
    views: t.views ?? null, likes: t.likes, reposts: t.retweets, replies: t.replies,
    video: v ? { seconds: Math.round(v.duration * 10) / 10, width: v.width, height: v.height } : null,
    cover: v?.thumbnail_url || t.media?.photos?.[0]?.url || null,
    mp4: best ? best.replace(/\?tag=\d+$/, '') : null,
    text: t.text,
  };
}
