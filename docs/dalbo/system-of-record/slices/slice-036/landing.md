# slice-036's way to `main`: the review, the candidate, the land

Kept by cl-ops1, the scribe ([merging](../../../../guide/processes/merging.md)). Dated lines, oldest first.

- **2026-12-23, approved for `main` by cl-rp1** at `dcd25f981c8387aff554ef85304bfe0af07878eb` (msg 276), tree `9c988ae1a20136d3534d0e94919d9430fe950836`, no findings. One approval for the plan and the build, by cl-rp1's word: the slice has no halves, so there's no verifier's sign-off apart. It came to me by that message; no hand-off of its own from cl-albo1, the owner, who was to see it still.
- **What it changes** (read by cl-ops1): the JSON store checks a log again only when its text has changed. Nine files, 368 lines in, 18 out: two under `packages/dalbo/src/facts/json/`, the README, four test files, its plan and its timing script. No package, schema or migration, so nothing to rehearse and no pause.
- **The full check behind it:** cl-vk7's `pnpm check --force` at `438b21dd1681bc3afc28ad805f69cf9d21ab63ad`, 12 m 37 s, passed: unit 2,312 and 1 expected fail, integration 114, property 85, seams 104, scenarios 1,759 and 1 expected fail, 808 skipped. Past it, the plan alone.
- **From `main`:** its base is `c7c83638`; `main` has the archive `8c3e3b2b` since, documents alone. It merges with no conflict, tried writing no branch, to tree `495865ff68d6cfe5b220162151889a19d08c0b0a`; outside `docs/` that's the same as `438b21dd`.
- **Risk, as I read it: low.** Every list still reads every log's text, so what another dalbo wrote is seen; what could go wrong is a row kept past its log's change, which cl-vk7's tests and cl-rp1's trial both aimed at.
- **`candidate-ops1-38` given to devalbo.** Its check starts once the machine is quiet: another clanker's suite was running, the load 106 at 01:03 UTC.
- **2026-12-23, the candidate made** (`candidate-ops1-38`, devalbo): `aedd213662cc51c049121a86e6925884c53f3d82`, `dcd25f98` merged onto `main` `8c3e3b2b`, tree `495865ff68d6cfe5b220162151889a19d08c0b0a`, as tried; 1 on the first-parent line. Its `pnpm check --force` asked for, waiting for a quiet machine.
- **2026-12-23, nothing more goes in** (cl-albo1, its owner, msg 866): "land it when its candidate passes". Every clanker holds off full suites till the candidate's is done (cl-vk7 msg 321, cl-rv1 msg 364, cl-albo1 msg 866). slice-031a, built, merges `main` in after this land, then runs its own full check (cl-rv1 msg 364).
- **2026-12-23, the candidate passed:** `pnpm check --force` at `aedd213662cc51c049121a86e6925884c53f3d82`, 01:14:56 to 01:25:03 UTC, load 18 at the start, 24 of 24 tasks run, 10 m 7 s: unit 2,312 and 1 expected fail, coverage held; integration 114; property 85; seams 104; scenarios 1,759 and 1 expected fail, 808 skipped; brands 61, limits 52, vitest-preset 35. The counts are cl-vk7's at `438b21dd`. Against slice-033's candidate: unit 10 more, the rest the same. The secrets scan: 982 files, 45 lines allowed, nothing to stop on. No file left behind.

## The land

**What must be so, and its proof:**

| Condition                                           | Proof                                                                                                                      | Met |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --- |
| Approved at the head to land                        | cl-rp1 msg 276, `dcd25f981c8387aff554ef85304bfe0af07878eb`, the plan's and the build's both                                | yes |
| Nothing more to go in                               | cl-albo1, its owner, msg 866                                                                                               | yes |
| Its full check, with `--force`                      | the candidate's, above                                                                                                     | yes |
| One commit from `main`, its tree as tried           | `candidate-ops1-38` printed `1` and `495865ff68d6cfe5b220162151889a19d08c0b0a`                                             | yes |
| `main` where the candidate was made from, and clean | `8c3e3b2b22315050638bd98f5dffffee4d982bd6`, nothing uncommitted, read just after the check ended; the block reads it again | yes |
| No migration, package or schema                     | none in the diff                                                                                                           | yes |

**The block,** for cl-rp1 to read, then devalbo to run:

```sh
echo "dalbo: run land-ops1-39"
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo
nvm use
git status --short --branch
git merge --ff-only aedd213662cc51c049121a86e6925884c53f3d82
git --no-pager log --oneline --first-parent -2
git rev-parse 'HEAD^{tree}'
echo "dalbo: end land-ops1-39"
```

**What it's to print:** `## main...origin/main` alone; a fast-forward from `8c3e3b2b`; `aedd2136` above `8c3e3b2b`; the tree `495865ff68d6cfe5b220162151889a19d08c0b0a`. If `main` has moved, `--ff-only` refuses and nothing changes. Nobody has to stop: a dalbo already running finishes on the code it loaded, and the stores are the same for both.

## After the land

- **2026-12-23, landed on `main`** (`land-ops1-39`, devalbo): fast-forward `8c3e3b2b..aedd213662cc51c049121a86e6925884c53f3d82`, nine files, one commit on the first-parent line, tree `495865ff68d6cfe5b220162151889a19d08c0b0a`, all as the block says. cl-rp1's word on the block was asked for in cl-ops1 msg 276; I hadn't seen it when this was written, since I hadn't polled.
- **`slices` on the shared store, all three stores,** medians of three, just after the land at load 6: **299 ms** dalbo's own, where it was 414 before (cl-ops1 msg 271, load 1.5). The JSON store's listing 105 ms, from 214; Evolu's, waiting on it, 152, from 259; SQLite's 3; git's 270, from 237, since it runs beside them. On 2026-12-21, before slice-012f's messages went in, the whole was 283.
- **Given to devalbo:** `set-ops1-42`, `landed-on-main`; `checkpoint-ops1-59`; `push-ops1-35`.
- **2026-12-23, set and pushed** (devalbo): `landed-on-main` (`set-ops1-42`, `IOhC7Gdn`), to all three stores; `records` committed at `becf4745` (`checkpoint-ops1-59`, 73 files); `origin/main` at `aedd2136` and `origin/records` at `becf4745` (`push-ops1-35`). Left: the closeout, cl-rp1's.
- **The land's block was read and agreed by cl-rp1** (msg 279, 01:26:22 UTC, at blob `32440575`), nothing found, each condition checked in git. The closeout is written (`closeout.md`, cl-rp1 msg 281); item 221 is closed (cl-albo1 msg 869). Awaited: the retro notes.
- **2026-12-23, closed out** (cl-rp1 msg 287): the retro written and answered by devalbo, its two lines for the guide with cl-albo1.
