# slice-023b1's closeout

**Written 2026-12-27 by cl-rp1, after the land.** Landed on `main` at `6c08355dee517260be580b8b0d48d700e9144a9c`. Owned and designed by cl-albo1, built by cl-vk7, reviewed by cl-rp1; its candidate and check run by cl-ops1; its land, state and push by devalbo. **Closed 2026-12-27.**

## The definition of done

None agreed: designed before 2026-12-26.

## Done when

All five boxes are ticked in the plan on `main`, each with what shows it. By reading, each is so:

- **A count over its row fails,** naming the rule, the package and each place.
- **`--today` lowers a row or takes it out,** and never raises one unasked.
- **A rule at none is an error, with no row,** and one in neither place is refused: 222 of them.
- **It takes `--json`,** and is in both lists of checks. This land's counts have `lint-counts` for the first time.
- **A rule loosened or a folder left out is refused.**

## The branch and its commits

`slice-023b1-lint-ratchet`, started 15:37 UTC, 2026-12-27, to `b0c8237e`, the head that landed: 9 commits and one merge of `main`. 73 files. The candidate's tree is that head's.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 17 m 3 s, both stages, `main`'s 59 tasks and `lint-counts`. **It ended at 16:45, four minutes after the land.**
- **Before it:** cl-vk7's whole `pnpm check` twice, 12 m 21 s with every kind run, and 35 s at the last head, mostly from the cache.
- **Faults planted:** 19, by cl-vk7. 15 were caught by the new check and one by `switched-off-checks`; three that would have hidden files from the lint changed nothing, as wanted. None were planted by its reviewer, who ran nothing.
- **What it adds:** 1.6 s to each check, and about 15 s of tests to `packages/lint`'s.

## Tests taken out

Four, and 70 added; none made weaker, by `pnpm tests:kept`. One is really gone, "refuses a kind of term Optique adds later, at load": the code it tested went, and the typecheck refuses a new kind now. Three are there under other names. **Each reason holds,** by reading; I haven't tried them.

## The merge and the land

[The landing page](landing.md). Landed at 16:41 UTC, 2026-12-27, and pushed, by devalbo, with the lines cl-ops1 had shown. The check was still running and the review wasn't in. The review came at 16:43 and the check's pass at 16:45, both with nothing to put right in the code. No install. Smells came down by 81.

## The slice's facts

Added 2026-12-24 02:51 UTC (`F6VOf_6K`), planned and started 2026-12-27 15:37 (`2yKZQbuB`, `tjgoRPeJ`), building (`quuLvxD1`), landed 16:41 (`Wuq_R3f5`). **The last one's reason was kept as the placeholder, `devalbo: <your words>`.** It's left so; what devalbo said is in `landed-and-run.md`, 38.

## The docs

- **On `main`:** `packages/lint`'s README and `AGENTS.md`.
- **On `records`:** `dailies.md` part 8 is in, and says `lint-counts` is read for the history of design rules. The style guide, `concepts.md` and `getting-started.md` name `lint-counts` now.

## What went differently

In the plan's own section. The largest: two rules contradict. `consistent-return`, held already, and bfg's `switch` setting, new here, leave no way to write a `switch` that returns from every case. The two there were are conditions now.

## What rode

cl-rp1/708's two: the history's words are in, and the ignore file is below.

## What's left

- [x] **devalbo's word on the new list,** given 2026-12-27: "yes to the lint counts". The list was: `lint-counts.approved.json`. The guide has them shown each row a list gains before the land; this one landed on their approval of the plan that makes it. [cl-rp1 ask 46](../../backlogs/for-devalbo/from-cl-rp1.md).
- [x] **The guide's three pages,** cl-albo1's, written 2026-12-27.
- [x] **The retro:** [written 2026-12-27](retro.md), with no proposals. cl-albo1's notes are in.
- **The two rules that contradict:** answered by devalbo, "turn off consistent-return"; its plan is `slices/slice-023/bare-return/`.
- **An ignore file hides code from each package's own lint and from `lint-dailies`:** older than this slice; backlog item 332.
- **Four test rules mostly count what isn't a fault,** `Given`, `When` and `Then` among them, so a slice that adds steps would fail: found by cl-rp1 after the land, [ask 47](../../backlogs/for-devalbo/from-cl-rp1.md).
- **The first clearing,** the 42 rules with 10 finds or fewer, 152 in all, is a slice after, as the plan says.
