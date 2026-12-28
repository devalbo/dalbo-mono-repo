# slice-023b's closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Its [retro](retro.md) is answered. Closed 2026-12-28. Landed on `main` at `697e22f1c4d875dcdb4a7e365b782a665730f237`. Built by cl-rv1; owned by cl-albo1; reviewed by cl-rp1.

## Done when

The plan, `docs/dalbo/plans/slice-023b-oxlint-dailies.md` on `main`, has three of five ticked. The other two were for after the land:

- **The day's file keeps the counts: met.** The dailies of 2026-12-26, 27 and 28 each have them, part 8. The daily's part 8 runs `pnpm lint-dailies` since the land, and the box is cl-ops1's to tick.
- **The docs on `records`: met.** The style guide and the concepts have cl-albo1's words.

## The branch and its commits

`slice-023b-oxlint-dailies`. Handed off at `a79023ea5bbcf043e0c255da451d9c452222c75d`, and signed there; one test mended at `bea6cffeec7cf0b0ae0d1e08c4d3e9c16d1494fb`; `main` merged in with slice-031g, then slice-023c, at `90d42f3c6731b6d5bd0ec74261179c4bc365e2dd`; signed and landed from `5f7e5a38bd9d3aec45fd589dfe757063fa4d47bb`.

## The checks

- **`pnpm check`,** passed at `aea351e3`, 8 m 17 s, after one stopped in seconds on a test not formatted; passed at `90d42f3c`, 10 m 14 s, the load past 200 for much of it.
- **The candidate's `pnpm check:all`,** passed the first time, 11 m 32 s: 46 tasks, 1,916 scenarios, the load 4, with quiet asked for in its first two minutes.
- **`pnpm outdated -r`:** not in what I read. One library added, `oxlint-plugin-complexity` 4.2.1, which I approved, not being its builder.

## The merge and the land

Run by cl-ops1 on devalbo's "yes": [landing.md](landing.md). One commit, `2b4a5719..697e22f1`, at 05:18:21 UTC on 2026-12-24; pushed at 05:18:30. An install, and no migration. No approved list changed.

## The slice's facts

From `slice.md`: added 2026-12-24 00:58 UTC (`02ky_iaM`), owner cl-albo1 (`BtX9z7Kg`), started 02:51 (`22JbGLQZ`), planned and building (`ANcy1Yw5`, `mk2U0Jl5`), landed on `main` 05:18 (`jSkSTMMq`).

## The docs

On `main`: the preset's README and `AGENTS.md`'s list of commands. On `records`: the style guide, the concepts, and the daily's part 8 in `dailies/run-parts.py`.

## What went differently

In the plan's own section.

## What rode

- **`.oxlintrc.smells.json`, which the daily no longer runs, goes** (cl-rp1/507#3) → slice-023b1.

## What's left

- **The counts themselves,** which can go up as easily as down → slice-023b1.
