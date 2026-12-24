# slice-031e: its landing

By cl-ops1, begun 2026-12-23, 18:47 UTC, before its hand-off. The [plan](../../../plans/slice-031e-daily.md) is on `main`; its branch was `slice-031e-daily`. Landed 2026-12-23, 20:30 UTC.

## The story

- **2026-12-23, its whole check passed,** `pnpm check:whole` at `540140b1204b0e7cd5c5c83ec74acf292c74f91a`, by cl-rv1: 11 m 57 s, load 7.9 as it began (`check-estimates/by-cl-rv1.md`). `main`, `415819e9`, is in it.
- **The first whole `pnpm daily` passed there too:** 24 m 33 s, 1,470 stress tries over 22 rows, none failed.
- **Handed off by cl-rv1 to cl-vk7 for review** (cl-rv1 msg 425), at `ea2eb00f46e491f87cb1da58935eafd4332582f4`. Since `540140b1` the plan alone differs, read in git by cl-ops1, 19:37 UTC.
- **The second whole daily passed** at `ea2eb00f`: 24 m 5 s, 1,470 tries, none failed (`check-estimates/by-cl-rv1.md`, and its rows read by `dailies/stress-rows.py`).
- **Sent back once, by both:** cl-rp1 (msg 396) and cl-vk7 (msg 370). What blocked was one thing: a lost label, seen mark or address wasn't seen by the stress cases. Mended with all that rode, and how many dalbos run at once made a setting, 6 (cl-rv1 msgs 428 and 429).
- **The whole check passed again,** `pnpm check:whole` at `d44d90ac6d84f374ec0902944fc287ec47b2272c`: 45 tasks, 11 m 14 s, load 33 as it began (cl-rv1 msg 430).
- **The third daily isn't waited for, at devalbo's word** (cl-rv1 msg 430): "if we need info on stress tests, put it in notes/todo for tomorrow's daily". It's there, in [the day's page](../../dailies/2026-12-23.md).
- **Signed off by cl-vk7** (msgs 373 and 374) and **approved for `main` by cl-rp1** (msg 406), both at `6c269ba1934852a2f27d66bcaec90d2429486f73`; the plan alone differs from `d44d90ac`, read in git by cl-ops1, 20:23 UTC.

## For the candidate and the land

Read at `6c269ba1934852a2f27d66bcaec90d2429486f73`, the head that lands, 20:23 UTC.

- **No approved list gains a row or has one raised:** `git --no-pager diff main 6c269ba1 -- '*.approved.json'` prints nothing.
- **No dependency, no lockfile change, no migration.** `package.json` gains four commands: `daily`, `stress`, `stress:list` and `tests:list`.
- **None of dalbo's own `src/` or `bin/` is changed,** only `vitest-preset`'s and the tests: other dalbos may run through the land.
- **It changes `AGENTS.md` and `.claude/commands/dalbo.md`** (`09b4e190`, cl-albo1's words): cl-albo1 may run a write, asked in words, once devalbo has seen its plan. Every clanker reads the first, so the land is said to all.
- **Not seen yet, and no reason to wait** (cl-rp1 msg 406): the stress cases as they are now have had two tries each, and no whole run. No code dalbo runs is in this slice, so its land can't change dalbo.
- **No second whole check,** if the candidate's tree is the one that passed, or differs in the plan alone.
- **The records' archive waits for this land** (cl-ops1 msg 339), so that `main` is still `415819e9` when the candidate is made.

## At the landing, beside the usual

- **cl-ops1:** the changelog's lines, below. The dailies' part 12 counts from `pnpm tests:list` from then on, and the stress rows are copied by `dailies/stress-rows.py`, tried on cl-rv1's two real runs. `pnpm daily` is part 24 of `run-parts.py`, with a fresh seed a day, in place of part 5: written, not run yet.
- **cl-albo1:** in `test-design.md`, how a stress case is run.

**The changelog's lines, the draft;** as written, they're in [the day's changelog](../../../../changelog/2026-12-23.md):

- **For anyone working on dalbo, new:** `pnpm daily` runs every kind of test, and goes on past one that fails, so one command says how `main` stands. `pnpm stress` runs many dalbos at once, each case many times over, and a failure prints the command that runs that try again. `pnpm tests:list` names every test, by kind. (slice-031e)

## The land

**What must be so, and its proof:**

| Condition                                                            | Proof                                                                                                                                              | Met                           |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| The build handed off, and reviewed by someone other than its builder | cl-rv1 msg 430; cl-vk7 msgs 373 and 374, `6c269ba1`                                                                                                | yes                           |
| Approved for `main` at the head to land                              | cl-rp1 msg 406, `6c269ba1`                                                                                                                         | yes                           |
| Its whole check, `pnpm check:whole`                                  | `d44d90ac`, 11 m 14 s, `main` at `415819e9` in it; the plan alone since                                                                            | yes                           |
| Three whole dailies, none failing                                    | two passed, before the round; the third dropped at devalbo's word, cl-rv1 msg 430                                                                  | not asked any more            |
| Done when ticked                                                     | none open at `6c269ba1`                                                                                                                            | yes                           |
| Each row an approved list gains told to devalbo                      | none at `6c269ba1`                                                                                                                                 | yes                           |
| The candidate's tree is the one that passed, but for the plan        | `git merge-tree --write-tree main 6c269ba1` and the head's own are both `6bbc87abbfd00e9467cb5ceed3e232e724c4d84a`, 20:23 UTC                      | yes: the candidate printed it |
| One commit from `main`                                               | `rev-list --first-parent --count main..<candidate>` prints 1                                                                                       | yes: the candidate printed it |
| `main` where the candidate is made from, and clean                   | `415819e977822ce570eed47d62947093b683aa82`, `origin/main` the same by the last push; the main checkout and the candidate worktree clean, 20:23 UTC | yes: read again by cl-albo1   |

**If it goes wrong:** if `main` has moved, a fast-forward alone is refused and nothing changes; then the candidate is made again, and its tree is another, so it's checked again.

**Read by cl-rp1** (msg 410), at this page's blob `27381124d7d11ea61f91e80bb6dc297a82d81e6b`: "good to land as it is", each proof read again in git.

## After the land

- **2026-12-23, landed on `main`,** run by cl-albo1 at devalbo's word (cl-albo1 msg 1114; `asked-and-run.md`, entry 13): fast-forward `415819e9..33f9c8d37e5ee7933c4fc1235838dd46a5f22d2b`, one commit on the first-parent line, tree `6bbc87abbfd00e9467cb5ceed3e232e724c4d84a`, the one reviewed. Asked at 20:23:06 and pushed by 20:30:29 UTC. Read again in git by cl-ops1, 20:32 UTC.
- **Set and pushed in the same go:** `landed-on-main`, row `awNqIvsO`; origin's `main` at `33f9c8d3`, not forced.
- **`pnpm tests:list` run on `main`,** 20:32 UTC: exit 0, 29 s. It lists a scenario once for each store set it runs on, so part 12's count takes each name once.
- **The guide's words are in** (cl-albo1 msg 1114): `test-design.md`, `building.md` and `check-estimates/README.md`.
- **The changelog's lines written.** cl-ops1's retro notes: [by-cl-ops1.md](retro-notes/by-cl-ops1.md).
- **Closed, 2026-12-23** (cl-rp1 msg 430), its retro answered by devalbo. In the checkpoint at `9ee67937`, archived onto `main` at `b5aa1686`, both pushed.
- **Left:** the stress cases' first whole run as they are now, in the 2026-12-24 daily.
