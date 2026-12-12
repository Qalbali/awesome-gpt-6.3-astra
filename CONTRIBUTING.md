# Contributing

[中文说明在下面](#中文)

## What gets in

A project is listed when all of these hold. `scripts/lint.mjs` checks each one, so this page and the checks cannot drift apart.

| # | Rule | Field it is checked on |
|---|---|---|
| 1 | Made with **GPT‑6.3 Astra**, and the post or the author's own reply says so. GPT‑6, 6.1, 6.2 or an unnamed model do not count. | `proof` quotes the words that say 6.3 |
| 2 | Posted on or after the release: 2026-12-11 19:11 UTC. | `x.posted` |
| 3 | At least **50,000 views or 1,000 likes** on X when we read it. The list is for work that took off, and the bar keeps it short. | `stats` |
| 4 | Something to see: a video, a playable link or a repository. A claim without the work does not count. | `video`, `links` |
| 5 | The author is credited and the original post is linked. | `x.url`, `x.handle`, `x.name` |
| 6 | Nobody's video or screenshots are copied into this repo, and none are hotlinked. Pictures here come only from our own finished remakes, under `assets/remakes/<id>/`. | `media` |
| 7 | Numbers are X's, with the time we read them. What the author says about their own work (hours, shots, prompts, "one shot") goes in `authorSays` and is shown as their claim. | `stats.at`, `authorSays` |
| 8 | Context that matters is shown: when the author's X bio says they work at OpenAI, or they had the model before launch, the entry says so. | `note` |
| 9 | Plain words. Say what it is; no slogans ("insane", "game-changer", 炸裂, 王炸 …). Quotes from authors are left as they wrote them. | `title`, `hook`, `what` |

## Suggest a project

The easy way: open an issue with the **Suggest a project** form and paste the post link.

As a pull request:

1. Add an object to `projects` in [`data/projects.json`](data/projects.json). Copy an existing one. `id` is lowercase with dashes; it is also the id on Flowith's Trending on X board, so do not change it later.
2. Run, with Node 20 or later (no install needed):

   ```sh
   node scripts/refresh.mjs      # reads views and likes from X, and checks the Flowith links
   node scripts/lint.mjs         # the rules above
   node scripts/build.mjs        # rebuilds README.md and README.zh-CN.md
   node scripts/check-links.mjs  # opens every link
   ```

3. Open the pull request. Do not edit either README by hand: `node scripts/build.mjs --check` fails when they do not match the data.

## Take my post down

If you made something listed here and want it out, open an issue with the **Take my post down** form, or email support@flowith.cc with the post link. We may ask you to confirm from the X account that posted it. We remove the entry, and its card on Flowith's Trending on X board if it is there, within 48 hours of seeing the request. No reason needed.

## Links back to Flowith

Each project sends people to Flowith to make one themselves. The link is chosen in this order (`flowithLinks` in `scripts/lib.mjs`):

1. **Our remake, or the community work it already is** (`flowith.remake` done, or `flowith.state: in`): a permanent page, `flowith.io/community/<slug>`.
2. **Similar community works** (`flowith.alike`): permanent pages, labelled "similar", never presented as the same piece.
3. **Its card on the Trending on X board**, `flowith.io/community/x/<id>`, only while it is on the board. The card page goes blank once a post drops off, so `refresh.mjs` reads the board and the link disappears with it.
4. **Nothing yet**: the project is marked "remake wanted".

Every flowith.io link carries `utm_source=github&utm_medium=awesome&utm_campaign=awesome-gpt-6-3-astra` and `utm_content=<id>`, so we can tell which project brought whom. `check-links.mjs` fails on any flowith.io link without them.

## One data file, two places

`data/projects.json` feeds this repo and Flowith's **Trending on X** board. The `id`, `title`, `hook`, `state`, `slug` and `alike` fields are the board's own fields. For maintainers:

```sh
node scripts/build.mjs --batch --out batch.json          # projects with board.export: true, newest first
node scripts/build.mjs --batch --ids a,b --out batch.json  # or just these
python3 tools/trends.py plan batch.json                    # in x-trend-hourly: dry run of the board
```

Projects built on someone's likeness, broadcast footage or a franchise stay off the board (`board.export: false`).

---

<a id="中文"></a>

## 中文

### 收录标准

全部写在 `scripts/lint.mjs` 里自动检查，这里只是说明。

1. 是用 **GPT‑6.3 Astra** 做的，并且原帖或作者自己的回复里这么说了。GPT‑6、6.1、6.2 或没说模型的都不算。`proof` 字段原样引用说 6.3 的那句话。
2. 发布时间不早于模型发布（2026-12-11 19:11 UTC，北京时间 12-12 03:11）。
3. 查数据时 X 上至少 **5 万播放或 1,000 赞**。
4. 有东西可看：视频、能玩的链接或代码仓库。只有说法没有作品的不收。
5. 写明作者，附原帖链接。
6. 不把任何人的视频或截图拷进仓库，也不盗链。仓库里的画面只来自我们自己做完的复刻，放在 `assets/remakes/<id>/`。
7. 数据用 X 的数，写明查的时间。作者自己说的数字（花了几小时、几个镜头、几句提示词、「一次做成」）放进 `authorSays`，页面上标「作者自述」。
8. 作者的 X 简介写着在 OpenAI 工作，或者发布前就拿到了模型，条目里用 `note` 写明。
9. 写人话，说清楚是什么，不写口号（炸裂、王炸、颠覆、insane……）。引用作者原话时保留原样。

### 投稿

开一个 issue，选 **Suggest a project** 表单，贴上帖子链接就行。也可以直接改 `data/projects.json` 提 PR，然后依次跑 `refresh.mjs`、`lint.mjs`、`build.mjs`、`check-links.mjs`（Node 20 以上，不用装依赖）。两份 README 都是生成的，不要手改。

### 撤下

作者不想被收录的，用 **Take my post down** 表单开 issue，或者把帖子链接发到 support@flowith.cc。我们可能请你用发帖的那个 X 账号确认一下。看到后 48 小时内删掉这一条；如果它也在 Flowith「X 上正火」板块上，一起撤下。不需要理由。

### 怎么带回 Flowith

按这个顺序挑链接：我们自己的复刻或社区里已有的作品（永久页）→ 社区里玩法相近的作品（标明「类似」）→ 还在「X 上正火」板块上的，链板块详情页（下榜后自动去掉）→ 都没有的标「待复刻」。所有 flowith.io 链接都带 `utm_source=github&utm_medium=awesome&utm_campaign=awesome-gpt-6-3-astra`，外加 `utm_content=<id>`。

### 和板块共用一份数据

`data/projects.json` 里的 `id`、`title`、`hook`、`state`、`slug`、`alike` 就是板块的字段。`node scripts/build.mjs --batch --out batch.json` 导出板块批次，交给 x-trend-hourly 的 `trends.py`。涉及真人肖像、比赛转播画面或他人 IP 的不上板块（`board.export: false`）。
