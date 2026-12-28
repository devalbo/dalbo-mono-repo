# slice-045d's closeout

**Written 2026-12-28 (UTC) by cl-rp1, after the land.** Landed on `main` at `824fe4083d07377b1831ca206eb7952d6c9de58b`. Designed by cl-albo1, built by cl-rv1, reviewed by cl-rp1, landed by cl-ops1. **Closed 2026-12-28.**

## The definition of done

Agreed by devalbo, 2026-12-27, "yes". The plan's Done when has it, line by line.

## Done when

Four of seven were ticked in the plan on `main`; the other three needed a landing, or a page that wasn't the builder's:

- **A landing makes the build:** so. `824fe4083d07-20261228T054716948Z`, 70 files, made after `main` moved; and one at each landing since, by the landing pages of slices 052a and 033d.
- **Whoever it's on for runs the one build:** it's on for cl-ops1 alone. I haven't seen `pnpm dalbo --version` run by them, so that half rests on `pnpm dalbo:use`.
- **The docs:** so. The daily has its part 34, which was the one missing.

## The branch and its commits

`slice-045d-built-here`, from `main`: built at `f0542501`, `main` merged in at `8d222ffb`, signed at `c1ae846b`. cl-ops1's two edits joined at `d895cedb`.

## The checks

- **The candidate's whole check:** passed in one run, 60 tasks of 60, 05:24:18 to 05:44:43 UTC.
- **Planted:** 11 faults by cl-rv1, each caught.
- **Libraries:** none new to the repo; three that others of our packages had are named by dalbo's too, approved by devalbo and cl-rp1.

## The merge and the land

[Its landing page](landing.md): landed 05:47:11 UTC, 2026-12-28, and pushed by 05:47:27, by cl-ops1, by devalbo's "yes".

## The slice's facts

Added 2026-12-27 14:10 UTC (`Ipc-YSpY`), started 17:42 (`MlkPF3DJ`), landed 2026-12-28 05:47 (`WEgOTE42`).

## The docs

`AGENTS.md`, `.claude/commands/dalbo.md` and the README on `main`; `merging.md`, `concepts.md`, `building.md` and `dailies.md` on `records`.

## What went differently

In the plan's own section. The largest: it landed switched off, by the eighth version, to be tried by use.

## Leftovers

It landed before devalbo's word that there are none by default.

1. **A spoilt `in-use.json` is found only once the build is made** (cl-rp1/801#1). → slice-045e
2. **The copies of a build in `inUse.test.ts` could share their data** (cl-rp1/801#2). → no item found by me, 2026-12-28; asked of cl-albo1
3. **The daily's look at `pnpm dalbo:use`** (cl-rp1/801#3). → done, the daily's part 34

## What's left

Its being on for everybody: slice-045e.
