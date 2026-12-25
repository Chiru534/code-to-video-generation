# How AI Gets Small — the channel's single-lane production rule

**Adopted:** 25 December 2026.
**Owner's instruction:** "ok then add rule that we made like that and go with it".
**Status:** ACTIVE. Where this rule conflicts with an older plan in this repo
(six extra videos, a Shorts batch, the networking Shorts, the 15-minute Blender
film, the fusion-ignition render), **this rule wins**. Nothing in this file
changes the publish gate: no upload, publish, schedule, or
visibility/metadata change without the owner's explicit per-file approval
(see section 8).

---

## 1. Why this rule exists — measured baseline

Pulled 25 Dec 2026, 10:52 IST, from YouTube Data + Analytics APIs
(`reach_history.jsonl`, snapshot 8).

| Measure | Value |
|---|---|
| Channel | 7 subscribers, 1,435 views, 50 videos (51 uploads in 33 days) |
| Lifetime, 1 Nov – 25 Dec | 1,434 views, 495 min (8 h 15 m) watched, 31 likes, 1 comment, 1 share |
| Last 28 days (27 Nov – 25 Dec) | 476 views, 179 min, avg 78 s / 27.17 %, +1 sub, 3 likes |
| Prior 28 days | 958 views, 316 min, avg 35.15 %, +7 / −1 subs, 28 likes |
| Last 7 days (18 – 25 Dec) | 38 views, 27 min, avg 103 s / 42.14 %, 0 subs, 0 likes |
| Prior 7 days (11 – 17 Dec) | 111 views, 21 min, avg 39 s / 11.79 %, +1 sub |

Traffic sources, lifetime (1 Nov – 25 Dec): YT_SEARCH 539, SHORTS 514,
SUBSCRIBER 271, YT_CHANNEL 34, YT_OTHER_PAGE 19, RELATED_VIDEO 15,
NOTIFICATION 15, NO_LINK_OTHER 11, PLAYLIST 11, EXT_URL 5.

Video distribution: 4 videos carry 76 % of lifetime views (best 543 views in
43 days); 26 of 50 videos have fewer than 5 views; median 4; December's 21
uploads earned 58 views in total. The most recent pair produced **0 views**
(film, `iaCg3YC1qCQ`) and **13 views** (Short, `HumpGuIYE88`) in the 20 h
after upload.

Baseline for comparison (10 Dec report): ~6 subs, ~42 views/day, 1,180 views /
393 watch-min in the prior 28 days, 1,271 lifetime views.

**Diagnosis accepted by the owner:** volume-first failed. More uploads did
not grow the channel. Relevance first: one search-led series, one film at a
time, packaged before it is rendered, measured against gates.

Impressions and CTR are not available from the API (`Unknown identifier`);
the owner reads them in YouTube Studio → Analytics → Reach. Everything else
is in the reach snapshots.

---

## 2. The freeze (effective 25 Dec 2026, until the owner lifts it)

- **No fusion render.** The fusion-ignition film and Short stay parked.
- **No six extra videos, no Shorts batches, no standalone Shorts.**
- **No more "Your X isn't Y. It's Z." everyday-tech films** (batteries, fans,
  screens, SSDs, earbuds, …).
- **No big-channel-dominated generic topics** (topics where the first page is
  owned by 1M+ channels with no gap for this channel).
- **No networking Shorts.**
- **No 15-minute Blender film** (the dual-T4 documentary lane stays parked).
- **Nothing renders in parallel with the active lane.** One film, its one
  Short, its packaging — in that order — and nothing else.

Completed uploads that are already public (the quantum-teleportation pair, the
4 November films) are not touched or re-rendered under this freeze.

---

## 3. The one lane: "How AI Gets Small"

A three-film mini-series on the same search-led question: *how does an AI
model get small enough to run on the hardware in front of you?* Films ship
**strictly one at a time**, at most one every 2–3 weeks.

| # | Film | Working title | Length | Status |
|---|---|---|---|---|
| 1 | BitNet b1.58 | **BitNet b1.58: The AI That Only Knows −1, 0 and +1** | 6–8 min | **ACTIVE — this cycle** |
| 2 | 4-bit AI | **4-Bit AI: How a 7-Billion-Parameter Model Fits in 4 GB** | 6–8 min | queued — starts only after film 1 ships and passes its check |
| 3 | LittleBit-2 | **LittleBit-2: The Fix for 0.1-Bit AI** | 6–8 min | queued |

Each film ships with **exactly one** 35–55 s Short. The Short is linked to the
film via YouTube **Related Video** and a **pinned comment** on the Short.

Film 2 starts only after film 1 has rendered, been reviewed, and had its
day-7 reach logged (or the owner explicitly says to start it).

---

## 4. Per-film package — built before the full render

Every film must have all of these in place **before** the full render is
dispatched:

1. **Demand sheet** — YouTube autocomplete queries for the topic, the top 5
   competing videos with channel and view counts, and the gap this film fills.
2. **Title** — the exact search phrase plus a concrete number or surprise.
3. **Thumbnail** — one number or one visual contradiction, 3–5 words. Built
   and lookdev'd before the full render.
4. **Film** — hook in the first 15 s, the mechanism, the proof, and an honest
   caveat act. Every figure carries its on-screen qualifier (`PAPER FIGURE`,
   `POTENTIAL · PAPER ESTIMATE`, `OUR ARITHMETIC`).
5. **Upload metadata** — description with chapters, sources, tags.
6. **Captions** — `.srt`, clean, no `[Act X]:` prefixes.
7. **Short** — one 35–55 s portrait Short, one claim, looking-dev'd before
   render.
8. **Playlist** — "How AI Gets Small", both film and Short in it; end screen
   on the previous film links to the new film.
9. **Reach log** — at 24 h, 72 h and 7 days after publish: impressions, CTR,
   views, watch minutes, average view %, subscribers gained.

Workflow (existing gates still apply): demand sheet → narration + scenes →
`npx tsc --noEmit` + `python tools/audit.py --static` → GitHub Actions lookdev
stills → inspect → render in GitHub Actions → `audit.py --video` → package for
the owner → owner watches and explicitly approves that exact file → upload.

---

## 5. Gates and kill rule

Film 1 (BitNet b1.58) is the test of the lane.

| Window | Gate |
|---|---|
| Day 7 after publish | **≥ 5,000 impressions**, **≥ 4 % CTR**, **≥ 30 % average view %** |
| Day 30 after publish | **≥ 1,000 views** and **≥ 30 watch hours** |

Read the result before changing anything:

- **Miss on impressions** → topic / packaging problem. Change the topic or the
  packaging premise for the next film; do not just tweak the title.
- **Impressions present, CTR low** → title / thumbnail fix. Touching a public
  video's title or thumbnail is a metadata edit and needs the owner's explicit
  approval.
- **Two consecutive films below ~100 views in their first week** → stop the
  series and change the premise.
- **Hit the gates** → queue film 2 (4-bit AI) under the same package rules.

24 h is too early to judge anything; it is logged, not graded.

---

## 6. Demand evidence on file (25 Dec 2026)

Autocomplete (YouTube search suggestions):

- `bitnet`, `bitnet 1.58`, `bitnet b1.58`, `bitnet ai`, `bitnet llm`,
  `bitnet microsoft`, `1.58 bit llm`
- `4 bit quantization explained`, `llm quantization techniques`,
  `local llm quantization`
- `run llm locally`, `run llm on usb`, `run llm on raspberry pi`,
  `llm on laptop`

Search results for `bitnet 1.58` (top competitors, as recorded):

| Video | Views | Uploaded |
|---|---|---|
| Bijan Bowen | 38,090 | 2025-04-16 |
| Better Stack | 37,835 | 2025-09-14 |
| Aleksandar Haber | 6,185 | 2025-04-20 |
| AI Mike Labs | 4,197 | 2026-04-26 |
| AI Home | 26 | 2026-12-10 |

Search results for `4 bit quantization explained` (queued film 2):

| Video | Views |
|---|---|
| Alex Ziskind | 137,509 |
| Airtrain AI | 44,489 |
| Adam Lucek | 32,014 |
| ML Guy | 967 |
| (two more) | 259 / 465 |

The gap: the `bitnet 1.58` page is dominated by 2025 explainers and news
coverage, with only a handful of videos; there is no current, mechanism-first
film that starts from "the weights are only −1, 0 and +1" and shows where
1.58 bits comes from, what it buys, and what it costs.

---

## 7. What the BitNet b1.58 film must get right

- Primary sources only: *The Era of 1-bit LLMs* (arXiv 2402.17764), *BitNet
  b1.58 2B4T Technical Report* (arXiv 2504.12285), `bitnet.cpp` (arXiv
  2502.11880), and *BitNet b1.58 Reloaded* (arXiv 2407.09527) for the
  small-model / training caveats.
- Ternary weights are `{-1, 0, +1}`: three values, log2(3) ≈ 1.585 bits per
  weight. Say it as per-weight storage/entropy, not as a claim that a
  hardware cell is 1.58 bits.
- Separate **paper figures** from **our arithmetic** on screen, every time.
- Include the honest caveat act: models are trained 1.58-bit from scratch
  (QAT); you cannot just round a finished model; and the small-model
  evidence (Reloaded) is more mixed than the headline.
- Where the film quotes a speed-up / memory / energy number, quote what the
  paper measured (hardware, baseline, model size) and label it.

---

## 8. Non-negotiables that this rule does not change

- **No agent publishes to YouTube without the owner having watched that
  exact file and explicitly saying to upload it**, per file and per version
  (md5). See the workspace `AGENTS.md` §0. An agent never creates or edits
  `yt_approvals.json` on its own initiative; an agent never uploads "to test
  credentials"; never uploads unattended; never adds YouTube credentials to
  CI.
- No AI video models. Deterministic Remotion code only, never `Math.random`.
- Captions and tags are mandatory on every upload.
- Rendering happens in GitHub Actions, never on the laptop.
- Lookdev stills before any full render.
- Every narration line has a scene, and the scene shows what the line says.
- Qualifiers live on screen next to the numbers.

---

## 9. How to apply it

- **Before starting any video:** read this file. If the video is not the
  active film or its Short, do not start it.
- **Starting the active film's next step:** update the status table in §3 and
  the reach log in §4 (or link a dated demand sheet under `docs/`).
- **After publish:** log reach at 24 h / 72 h / 7 d with impressions, CTR,
  views, watch minutes, average view %, subs — in the reach log and in
  `docs/REACH_MEASUREMENT.md` when it exists in the working copy.
