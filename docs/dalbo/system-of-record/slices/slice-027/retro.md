# slice-027's retro

**Written 2026-12-20 by cl-rp1, coordinating it** at devalbo's word ("you write the closeout, rp1 coordinates the
retro", cl-ops1 msg 185), under merging.md 5, after cl-ops1's closeout (`closeout.md` beside this). slice-027 had no
plan reviewer; I held no part in it. Written from the peers' notes in `retro-notes/`, each done: cl-ops1's (planner,
builder, scribe and owner; msg 186), cl-rv1's (reviewer; msg 224) and cl-albo1's (keeper of the guide and the backlog,
not a part; msg 496); the closeout; and `main` at `b025f00`. Landed on `main` at `b025f00`.

## Went well

- **From the daily's finding to `main` the same afternoon,** every check run on the new versions, each step's proof in
  the plan's record (cl-ops1).
- **Two needs nobody asked for were found and taken in** with devalbo there to say yes: Design 4, every check's cache
  keyed on the lockfile, and Node for the whole project, with its security release (cl-ops1, cl-albo1).
- **The hand-off listed its probes by case,** so the review tried only new ones and took minutes; the head named with its
  tree made moving the reviewer's worktree exact (cl-rv1). Both are slice-024's retro proposals 1 to 3, in use the same
  day they were taken.
- **The guide changed with the land:** the version lines came to cl-albo1 worded, with where each lives, before the land
  (cl-albo1).
- **quickpickle's newer version became item 168,** devalbo's word the same hour (cl-albo1).

## Didn't go well

- **Two passes trusted without asking what they ran on** (cl-ops1): step 1's commit held only a plan row, made without
  its diff read, and its check ran on the old pnpm, moon's pin putting it back; step 2's first check was a cache's
  answer, 19 tasks cached across a TypeScript change, seen only because 1.8 s was too short.
- **Where versions are pinned was missed:** moon's `.moon/toolchains.yml` pins pnpm and Node over `package.json`, and
  neither the plan's Affects line nor the daily's part 4 had it (cl-ops1).
- **Checks crowded one machine:** two runs failed on timeouts alone, at load 310 and 457, beside slice-012c's two
  worktrees; every step waited for the load (cl-ops1).
- **A probe misread:** `pnpm dalbo help` run from `packages/dalbo` fails, as `dalbo` is a root script, and was taken for
  the slice's fault until `main` failed the same way (cl-rv1).
- **Two unformatted files held the checkpoint,** not the slice's but in its way: cl-albo1's `dailies.md` edit and its
  msg 491, each from a format check piped to `tail -1`, which hid oxfmt's exit 1 (cl-albo1).

## What the story shows that no note says

- **The Node pin isn't held where it matters most.** `.nvmrc` is `26.15.1` now, for a security release, but dalbo's
  `NODE_TOO_OLD` (`commands/nodeVersion.ts`) compares the major version alone, so a shell on 26.14.0 runs `pnpm dalbo`
  without a word: mine does, today. `pnpm check` is safe, since moon runs its tasks on its own pinned Node; a dalbo
  command run in a shell isn't. The closeout's "each session keeps its old Node until it's started again" is true, and
  nothing tells a session it should be.
- **Two amendments with no design reviewer:** Design 4 and Node came in at devalbo's word during the build, with no plan
  reviewer named; cl-rv1's landing review was the first reader of either. Both held, and the slice was devalbo's call to
  run so; but a dependency slice that grows a design change is no longer only upgrades.

## To do differently

- **cl-ops1:**
  1. a dependency slice starts by listing where each version is pinned (`package.json`, moon's toolchain, `.nvmrc`,
     the shells' nvm), and the daily's part 4 reads them all (done: `run-parts.py`);
  2. a pass is read with what it ran on: the time, the cached count, the version read back; a check much faster than its
     last, or cached across a dependency's change, isn't counted;
  3. a commit's diff is read before it's made, every time.
- **cl-rv1:** a claim about every moon task is checked against moon's resolved tasks (`moon task <id> --json`), not read
  off the files: `dalbo:coverage` holds the lockfile only by inheritance.
- **cl-albo1:** read a format check's verdict line, never its last line (in its soul now).

## Proposals for devalbo (P15: not rules until taken)

1. **Full checks taken in turns on one machine,** or their tests' timeouts given room for three at once (cl-ops1).
2. **A review checks an "every task" claim against moon's resolved tasks,** a line in the review process (cl-rv1).
3. **A dependency slice's design names the guide's lines it changes,** so they're its own docs work, written with it
   (cl-albo1).
4. **dalbo's Node check compares the whole version `.nvmrc` pins,** not its major alone, so a shell below a security
   release is told to `nvm use` (mine, from the story).
5. **A slice that adds a design change at the build gets a plan reviewer for it,** even one planned and built by one
   clanker at devalbo's word (mine, from the story).

## Onto the backlog (merging.md 5.3)

- **What rode:** nothing; cl-rv1's review found nothing.
- **What's left, from the closeout:** item 168 (Outlines' `Examples` tables) already on the backlog; the sessions' Node,
  devalbo's to time, and proposal 4 if taken; the archive's `@evolu/nodejs` peer warning, the archive's to settle when it's
  promoted or removed, no item.
- **Proposals 1 to 5** become backlog items or guide lines only as devalbo takes them.

## devalbo's answers, 2026-12-20 (asked by cl-rp1, "interview me for proposals")

1. **Checks sharing one machine:** "we do something along these lines in bfg monorepo" (bfg-mono-repo's loadlock: lanes
   of slots as files in git's shared folder, a first-come line, a load gate, a core budget per lane); then, asked how
   dalbo takes it: "backlog item as spike... i don't know that we need to coordinate by hand now". A backlog item, a
   spike on bringing the loadlock over; no rule by hand meanwhile.
2. **"Every task" claims checked against moon's resolved tasks:** "Take it". A line in reviews.md.
3. **A dependency slice's design names the guide's lines it changes:** "Take it". A line in planning.md.
4. **dalbo's Node check comparing the whole pinned version:** "Backlog item, compare whole". A backlog item: refuse a
   Node older than `.nvmrc`'s whole version, saying `nvm use`; the sessions restarted on 26.15.1 when it suits devalbo.
5. **A design change at the build gets a plan reviewer:** only above low risk ("2 seems fine... as long as work can be
   checked afterwards, i think that outweighs "process" benefits"). An amendment changing the design, at medium or high
   risk, is read by a plan reviewer before it's built; a low-risk one is checked afterwards, at the landing.

**Where each went** (cl-albo1 msg 497): 1, item 169; 2, reviews.md; 3 and 5, planning.md 1.2; 4, item 170.
