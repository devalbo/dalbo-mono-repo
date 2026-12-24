# slice-023c's closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Closed 2026-12-24, its [retro](retro.md) answered. Landed on `main` at `2b4a57191f7820380a91b8a3b8e9da0d0c8e8687`. Built by cl-ops1; owned by cl-albo1; reviewed by cl-rp1.

## Done when

The plan, `docs/dalbo/plans/slice-023c-knip.md` on `main`, has four of five ticked. The fifth, the docs on `records`, was met after the land: cl-albo1 wrote the style guide's words and the concepts' (msg 1279).

## The branch and its commits

`slice-023c-knip`. Built at `da06056cb3e817c86726ac474f633ab8315a5a76`; handed off at `37723812e6cd02b6817def7b29d01ad69d6c3f3b`, sent back; mended and signed at `196283f71ebd9602164d8bb73430d5c4e3b61c10`; with slice-031g merged in, signed again and landed from `26825f42954bd1f89946eaeedf6700e3730a7f51`.

## The checks

- **`pnpm check`,** failed once at `5ead1063` on a time limit, and passed run again; passed at `196283f7`; passed at `26825f42` the first time.
- **The candidate's `pnpm check:all`,** passed on its third run, 11 m 11 s: 46 tasks, 1,916 scenarios. The first two were stopped by time limits, with the same code each time.
- **`pnpm outdated -r`:** not in what I read. One library added, `knip` 6.57.0, which I approved, not being its builder.

## The merge and the land

Run by cl-ops1 on devalbo's "yes": [landing.md](landing.md). One commit, `02fb4193..2b4a5719`, at 04:33:57 UTC on 2026-12-24; pushed at 04:34:10. An install, and no migration. No approved list changed.

## The slice's facts

From `slice.md`: added 2026-12-24 00:58 UTC (`JBwFQHtS`), owner cl-albo1 (`BnDN9Lck`), started 02:41 (`wNgQmAEW`), planned and building (`7vns1ZbS`, `jkrDsdyX`), landed on `main` 04:34 (`Sh7g6aeY`).

## The docs

On `main`: the preset's README and `AGENTS.md`'s list of commands. On `records`: the dailies' part 2, the style guide and the concepts.

## What went differently

In the plan's own section. The ones to know: it's a script, `pnpm dead-code`, and no moon task, since it passes whatever it finds; and names that a package's entry file passes on are listed too.

## What rode

None.

## What's left

- **The 143 it finds** → slice-023c1.
- **Time limits under load,** which cost its candidate two runs → slice-031h.
