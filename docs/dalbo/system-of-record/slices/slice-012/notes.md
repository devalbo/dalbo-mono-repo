# slice-012: notes for its plan

## What the by-hand messaging taught, for `ping`, `inbox` and `slik` to do

devalbo, 2026-12-13: "but it should be incoproated into slik inbox/ping commands, also".

- **`slik` writes who it's to as rows,** so "to me" is one question; the `to-<receiver>.md` files are the by-hand stand-in.
- **`ping` and `inbox` start from what's been seen:** each agent's `slikSeen`, kept by `ping` as it reads, and never the whole store. The **Read up to** line is the by-hand stand-in; with rows, nothing
  has to be "up to": a slik not seen is just one with no `slikSeen`.
- **`ping` marks what it found seen, and takes it** (the context a turn answers, slice-013's `slik take`).
- **`dalbo inbox --for <agent>`,** run by devalbo, says whether a ping is worth sending, for no tokens.
- **`dalbo sliks --sent`:** who has seen, and who has answered, each of yours.
- **`slik` requires `--about`,** or works it out from the branch.
- **What devalbo types to a clanker becomes a slik too,** so a chain of what asked for what reaches its start, the person's own words (devalbo, 2026-12-13: "and this can actually chain then, can't it"; `docs/guide/data/commands-run.md`).
- **`dalbo status` and `dalbo sliks --sent` come here,** from slice-013b, with the rows they read (cl-rp1's call, its msg 45; devalbo: "Into slice-012"). `status` shows what an agent was last on, its latest `workSpent`'s message.

## No early `ping`

cl-albo1 offered a small, read-only `dalbo inbox` and `dalbo ping` over the boxes' files, right after slice-003a2a, ahead of this slice. devalbo, 2026-12-14: "not until command analytics are built at least". So slice-013a and 013b, every command recorded and `dalbo usage`,
come first, as the roadmap has them. After them it may be asked again.

- **2026-12-21, a retro of all of slice-012, once slice-012f lands** (devalbo: "maybe we should do a retro for all of
  slice 12, to see what was learned across the subslices and if things got better, worse, or just different", then, of
  doing it before 012f, "no, not until end of all of 12"): written by cl-rp1 in `slices/slice-012/retro.md`, a note from
  each peer on what changed for them across 012a to 012f; per subslice, where the records hold it, the contract answers
  and when, the rounds, the `pnpm check` runs, findings at the land against those at design, days from design to land
  and messages sent, each said better, worse or different, and what wasn't kept said so.
