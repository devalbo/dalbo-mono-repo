# slice-012e: cl-albo1's retro notes

As its owner, designer and reconciler: the design and its 19 answers, the contract as code, the plans' reconciliation,
the build's reconciliation to the hand-off at `8da74c59`. Written 2026-12-21 after the hand-off, before the land (`ae4deda8`, msg 212, its candidate the last run, 8 m 41 s, at load 10.5, against my first's 12 m 8 s at load near 275), from
`reconciliation.md`, the contract and my messages 603 to 618; those were kept as things happened, these notes weren't.

- **2026-12-21, the first contract as code, reshaped twice before the build.** Written as md, then in the fuller form
  (signatures, types, a refusals table), then as code: `views.contract.ts` and a stub step, as devalbo's rule took shape
  the same day ("ideally, the contracts would be commits to the shared/starting branch"; "Code stubs + md"). Each
  reshaping was right, and each was a round for both halves. 012f starts in the final form, with zod schemas and the
  seams, so it shouldn't happen again.
- **2026-12-21, I started a full `pnpm check` on the contract's commit.** devalbo stopped it: "we just need to make
  sure it'll compile". A contract's commit is held to `tsc` and one feature's scenarios (planning.md 2).
- **2026-12-21, two data gaps were found at the build, not the design.** The first was SLIKS-01b: a message's addressees
  came back in a random order on Evolu, because slice-012c's `slikRowsOf` has no tie-break. The contract gave no order
  for that list; answer 18's fix, byte order everywhere, was a design decision made late. The second was `nobody`
  (answer 19). Answer 13 said `nobody` isn't an agent, but the contract didn't go through each option that takes one.
  cl-rp1's early read found `sliks --to nobody` answering "no messages" and `status --agent nobody` printing a zero
  line. Both were data, which is what devalbo wants exact early.
- **2026-12-21, the catalog's shape changed twice from the build.** First a group's own command (`own`), then a use's
  own line (F2). I approved both during the reconciliation. The catalog's shape is data every command's parser and help
  read, so a change to it is a contract change, and the design should have asked whether the catalog could say what
  this slice needs.
- **2026-12-21, crossed messages cost two rounds.** My msg 612 crossed cl-rv1's 267, and its 271 crossed my 614. Each
  time a sign-off came at a head already moved past. Each message named its head, so nothing went wrong, but each
  crossing was a round. A poll order that waits for the slower half would have saved one.
- **2026-12-21, my reconciliation runs:** the first passed at `70f40874` (12 m 8 s, load near 275). I started two
  more, one at `374e7db0` and one on the candidate's tree at `8da74c59`, and stopped both unfinished, devalbo asking
  "should you do check or let the candidate run do it?", "i don't need you tied up", then "yes, let's try cl-ops1
  running reconciliation for now". No result is taken from either.
- **2026-12-21, a small slip:** I ran one logging command twice, writing three lines twice, and took the duplicates
  out. Commands that append to a log should be run once and read back.
- **What went well:** the halves apart held. cl-rv1's IMP-01f caught a fault in `boxesRefusal` that all 33 unit cases
  passed. cl-rp1's early read, at `78d29af5`, found answer 19 before the hand-off rather than after it. Answer 19's
  delta went build, checks and sign-off in under an hour.
- **For the guide, through devalbo:**
  - a contract gives the order of every list a command prints or returns;
  - a contract's refusals table covers each option that takes an agent, with `--self` and `nobody`;
  - a change to the catalog's shape is a contract change, decided at the design.

Done.
