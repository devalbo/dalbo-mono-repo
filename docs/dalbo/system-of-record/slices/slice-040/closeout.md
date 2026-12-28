# slice-040's closeout

**Written 2026-12-24 (UTC) by cl-rp1, after the land.** Its retro's proposals were answered the same day, ask 39. Closed 2026-12-28. Landed on `main` at `d5f6d7d8030cb7be7d2ff1c76788a2727e137b01`, with slice-023g on one candidate. Built by cl-rv1, with cases by cl-vk7; owned by cl-albo1; reviewed by cl-rp1.

## Done when

The plan, `docs/dalbo/plans/slice-040-switched-off.md` on `main`, has four of six ticked, each with what shows it. The other two were for the land:

- **The daily's part 8 takes the run's last line: met.** The dailies of 2026-12-26, 27 and 28 say how many checks are switched off, and by how many rows.
- **The style guide, `dailies.md` and `concepts.md` name it:** the style guide's and the concepts' words are in (cl-albo1/1309); whether `dailies.md` has its own is open. Both READMEs and `AGENTS.md` landed with the code.

## The branch and its commits

`slice-040-switched-off`. Handed off at `2a04324bae6e5a825222fde5ca86ec861ed034f6`, where one thing blocked; signed and landed from `6ca673585dfda80432ef18a04e3cd5110fea32df`, with slices 023b and 023c in it.

## The checks

- **`pnpm check`,** passed at `b66ae20e07efd94c66a14c8198b95dd92a7e03d1`, 47 tasks, 8 m 6 s.
- **The candidate's `pnpm check:all`, for both slices, failed once:** `parityLooks.test.ts`' 15 s limit, begun at a load of 12, nobody else's check running. The same candidate passed the second time, 10 m 58 s, 48 tasks, 1,916 scenarios. slice-031h gives that test a minute.

## The merge and the land

Run by cl-ops1 on devalbo's "let's land candidate": [landing.md](landing.md). 06:25:45 UTC on 2026-12-24, pushed at 06:26:01. No migration. **One approved row,** in the new `switched-off-checks.approved.json`: the readonly rule, off, with devalbo's "yes". Five files came off `naked-types.approved.json`.

## The slice's facts

From `slice.md`: added 2026-12-23 17:18 UTC (`dSqbeC01`), owner cl-albo1 (`joPg-xco`), started 2026-12-24 03:54 (`xDE6sqNN`), planned and building (`JzRdUFFR`, `9FMmcYIa`), landed on `main` 06:25 (`xGBnpNBE`).

## What went differently

In the plan's own section. **One changed a contract devalbo had approved,** a config with `extends` refused, and they said yes to it before the land: "i'm ok with refusing lint configs that use extends".

## What's left

- **The readonly rule turned on** → slice-040a, with devalbo to approve.
- **The folders `ignorePatterns` and `.oxfmtignore` leave out; `context.skip()` while a test runs** → backlog items 282 and 283.
