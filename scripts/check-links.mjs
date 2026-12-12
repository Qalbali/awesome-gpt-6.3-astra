// Open every link in both READMEs and CONTRIBUTING.md and say which ones fail.
//   node scripts/check-links.mjs
// Rules on top of "it opens":
//   - every flowith.io link carries utm_source=github, utm_medium=awesome, utm_campaign=awesome-gpt-6-3-astra
//   - /community/<slug> must be a public community work (checked through the community API, since the page
//     itself is an app shell that answers 200 for anything)
//   - /community/x/<id> must be on the Trending on X board right now (the page goes blank once it drops off)
//   - x.com status links must exist (checked through fxtwitter; x.com refuses scripts)
//   - #anchors and repo-relative files must exist
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, UTM, UA, getJson } from './lib.mjs';

const EDGE = process.env.FLOWITH_EDGE || 'https://edge.flowith.io';
const FILES = ['README.md', 'README.zh-CN.md', 'CONTRIBUTING.md'];
const fails = [];
const cache = new Map();
const authors = new Set(); // accounts confirmed by a status link; fxtwitter's profile endpoint is unreliable
let board;

async function opens(url) {
  if (cache.has(url)) return cache.get(url);
  const p = (async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const r = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
        if (r.status < 400) return true;
        if (attempt) return `HTTP ${r.status}`;
      } catch (e) { if (attempt) return e.message; }
    }
  })();
  cache.set(url, p);
  return p;
}

async function check(file, url, anchors) {
  const fail = (why) => fails.push(`${file}: ${url} → ${why}`);
  if (url.startsWith('#')) { if (!anchors.has(url.slice(1))) fail('no such anchor'); return; }
  if (!/^https?:/.test(url)) { if (!fs.existsSync(path.join(ROOT, url.split('#')[0]))) fail('no such file'); return; }
  const u = new URL(url);
  if (u.hostname === 'flowith.io') {
    for (const [k, v] of Object.entries(UTM)) if (u.searchParams.get(k) !== v) fail(`missing ${k}=${v}`);
    const m = u.pathname.match(/^\/community\/(x\/)?([^/]+)$/);
    if (m && m[1]) {
      board ??= (await getJson(`${EDGE}/hub/remix`)).body?.trends?.items?.map((i) => i.id) || [];
      if (!board.includes(m[2])) fail('not on the Trending on X board now');
    } else if (m) {
      const r = await getJson(`${EDGE}/hub/projects/${m[2]}`);
      if (r.status !== 200 || r.body?.project?.visibility !== 'public') fail(`community work not found (${r.status})`);
    } else { const ok = await opens(url); if (ok !== true) fail(ok); }
    return;
  }
  if (u.hostname === 'x.com') {
    const id = u.pathname.match(/status\/(\d+)/)?.[1];
    if (id) {
      const r = await getJson(`https://api.fxtwitter.com/status/${id}`);
      if (r.status !== 200 || !r.body?.tweet) fail(`post not found (${r.status})`);
      else if (r.body.tweet.author.screen_name.toLowerCase() !== u.pathname.split('/')[1].toLowerCase()) fail('post belongs to another account');
      else authors.add(r.body.tweet.author.screen_name.toLowerCase());
    } else if (!authors.has(u.pathname.split('/')[1].toLowerCase())) {
      const r = await getJson(`https://api.fxtwitter.com/${u.pathname.split('/')[1]}`);
      if (r.status !== 200 || !r.body?.user) fail(`account not confirmed (no post of theirs checked; profile lookup ${r.status})`);
    }
    return;
  }
  const ok = await opens(url);
  if (ok !== true) fail(ok);
}

let total = 0;
for (const file of FILES) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const anchors = new Set([...text.matchAll(/<a id="([^"]+)"><\/a>/g)].map((m) => m[1]));
  const urls = new Set([...text.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]));
  // GitHub-hosted forms and pages of this repo are checked by GitHub itself; skip them while it is private.
  const todo = [...urls].filter((u) => !u.startsWith('https://github.com/flowith-ai/awesome-gpt-6.3-astra'));
  total += todo.length;
  const profile = (u) => /^https:\/\/x\.com\/[^/]+$/.test(u);
  await Promise.all(todo.filter((u) => !profile(u)).map((u) => check(file, u, anchors)));
  await Promise.all(todo.filter(profile).map((u) => check(file, u, anchors)));
}
if (fails.length) console.error(fails.map((f) => '✗ ' + f).join('\n'));
console.log(`links: ${total} checked across ${FILES.length} files, ${fails.length} failed`);
process.exit(fails.length ? 1 : 0);
