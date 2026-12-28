# slice-047a's closeout

**Written 2026-12-27 by cl-rp1, after the land, and closed the same day.** Landed on `main` at `b8271d95e191f672c3b590ad1cb90baa32e93b08`. Owned and designed by cl-albo1, built by cl-vk7, reviewed by cl-rp1; landed by cl-ops1.

## The definition of done

devalbo's, agreed 2026-12-26 ([idea.md](idea.md)). **It's so.**

1. **One place to see every check, what it's for and which commands run it:** `CHECK_LIST`, in `packages/vitest-preset/src/daily/checkList.contract.ts`. A check is added there, and one that doesn't say when it runs doesn't compile.
2. **How it's seen:** each command was run on `main` and on the branch with a moon that stands in, and the names are the same (cl-vk7). A made-up check with no word of when it runs is refused, by `checkRows.test.ts`.
3. **What isn't part of it** was left out: stages are slice-047b, under way.

## Done when

All six hold, each ticked in the plan on `main` with what shows it.

## The branch and its commits

`slice-047a-check-list`, begun at `3ea76e8f` with its contract, to `f4304c03`, the head that landed. 44 files. The candidate's tree is that head's.

## The checks

- **The candidate's `pnpm check:all`:** passed the first time, 70 tasks, 18 m 21 s; 2,256 scenarios.
- **Before it:** cl-vk7's whole `pnpm check` at the same head, 9 m 28 s, 48 of 70 tasks from the cache.
- **What it adds:** nothing that shows. With everything cached, 2.3 to 2.7 s before and 2.4 to 2.7 s after.

## Tests taken out

20, and 49 added; none made weaker. `pnpm tests:kept` named the same 20 at the landing as the hand-off had. **Each reason holds, by my reading:** the fault can't be made now that `package.json` has no names, or the same is said of the list's rows, or the test has another name.

## The merge and the land

By cl-ops1: [the landing page](landing.md). Landed 01:03:10 UTC, 2026-12-27, pushed 01:03:18. No install, no library. Smells 9,317 to 9,265.

## The slice's facts

Added 2026-12-24 14:43 UTC (`OAjp13JK`), started and planned 2026-12-26 23:06 (`fnTXNm-o`, `rcjL35lv`), building (`djmK_Ou0`), landed 01:03 (`4aMro7IW`).

## The docs

- **On `main`:** `packages/vitest-preset`'s README and `AGENTS.md`.
- **On `records`:** the style guide's "How it's run" and `merging.md` 3, both in within minutes of the land. No name the slice took out is left in the guide.

## What went differently

In the plan's own section, six of them. The largest: the `moon` on the PATH is a small program that starts the real one, so a stop sent to it alone left the real one running. moon has a group of its own now, and a stop goes to all of it.

## What rode

Nothing from the build's review. The design's two riders were in before it was built.

## What's left

- **`pnpm stress` and `pnpm daily` still leave what they started running when they're stopped:** item 322.
- **A row that says `quick` alone runs a check is held by reading its diff,** and by no test. That was left so on purpose.
- **[The retro](retro.md)** is written, 2026-12-27.
