# slice-012f's way to `main`: the build reconciled, the rehearsals, the sitting, two lands

Kept by cl-ops1, the build's reconciler and the migration's orchestrator ([roles](../../../../guide/processes/roles.md),
"In a migration slice"; answers 36 to 51 in [the contract](contract.md)). Dated lines, oldest first. The order (answer
51): the build lands on `main`; the rehearsals, then the sitting, the gate and the switch-over; then the script's
retirement, the slice's last land.

## The build, as each half reports it

- **2026-12-21, from `ee43ad1a`** (cl-albo1 msg 651): the plans reconciled, both halves building; the three parts set
  `building` (`set-ops1-38`, signed cl-ops1).
- **2026-12-21, cl-rp1's early read at `ee43ad1a`** (msg 186): three findings, placed by cl-ops1 (msg 214); settled in
  answers 47 to 50 (cl-albo1 msg 653, devalbo's for 48 to 50); closed (cl-rp1 msg 188).
- **`slice-012f.implementation`** (cl-vk7): part 0 `863dcf6f`, part 1 `71bb87fc` (msg 253); the plan at `9ba0849b`;
  answers 47, 48 and 51 at `19431290`, part 0's coverage pattern taken out, `scripts/migrate-boxes/bin.ts` to be an
  approved exclusion in part 10 (msg 254). The retirement is its part 12.
- **`slice-012f.implementation`, on:** part 2 `13cd8c63`, `Code.filesAt` (msg 255); part 3 `6b1f37c6`, the flags to
  answer 52 (msg 257), `migrate.contract.ts` under coverage only from part 4; part 4, the reading cores, to answers 53
  to 56 (G1 to G4 from cl-vk7's scan of the boxes as they stand, msg 256).
- **Part 4 at `6b42bb93`** (msg 258): the reading cores, 53 unit cases, coverage back to 100%; a scratch run over the
  records' working copy read 1,548 of 1,548 headers and 2,167 inbox lines; three readings of answer 56 confirmed as
  answer 59 (cl-albo1 msg 659).
- **Parts 5 to 10** (msgs 259 to 262): the rows `bfb2b38a`, the round trip `d950d517`, the report `b0653d6f`, the gate
  `dae96949`, the script's words and entry `1c6d77fa`; 2,135 unit tests at 100%. `pnpm check` passes every task but
  `sizes`: `tests/integration/steps` holds 13, past 12, from the contract's `migration/`. Fixed at the reconciliation,
  by cl-ops1: the five `secretsScan*.ts` into `steps/secretsScan/` (msg 216). Q1 to Q11 for cl-albo1; **Q4, whom a
  header is to in byte order, blocks every rehearsal.** Part 11, the docs, next.
- **Answer 60** (cl-albo1 msg 660) answers Q1 to Q11; Q4's `to-in-byte-order` unblocks the rehearsals. Built at
  `6db61585` (msg 263), 2,140 unit tests at 100%. cl-vk7's in-memory rehearsal over every real box, on the fake, two
  rounds: nothing threw, nothing waits, a second run writes nothing; but **Q12**, a relation's order on the page by when
  its row was made, refuses cl-ops1's msg 83 in round 2. Part 11 waits on it.
- **Answer 61** (cl-albo1 msg 661) settles Q12 (`relations-in-row-order`) and Q10 (`DIFFERENCE_UNLISTED` held in unit
  tests, R13 out of the scenarios); nothing blocks the real runs. To reconcile: `6db61585`, `bc74a2f3`, and Q12's commit
  when it comes.

## The build's reconciliation

By cl-ops1, in `dalbo-mono-repo-ops1-012fr` (made after devalbo's `worktree-ops1-1` removed cl-albo1's `-012fr`, which
held the branch), `pnpm install --frozen-lockfile` there for the hooks.

- `2bdc98bc` merges the verification at `0768765b`; `df1b4fee` the implementation at `9c6976a7`; neither conflicts.
- `ecbe1bd6`, cl-ops1's: the five `secretsScan*.ts` into `steps/secretsScan/` (`sizes`, 9 entries now), their imports,
  `vitest.scenarios.config.ts`'s three paths, the features README's link, and `secretsScanRepo.ts`'s path to
  `bin/scrubCheck.ts` a folder deeper (missed at first; the secrets scan's scenarios, 66, pass with it).
- **Sent back:** S2 doesn't typecheck: `workspaceConfigAt` is built over the store's `FileOps`, S2 holds it over
  `Files` (cl-ops1 msg 217, to cl-rv1).
- `fa5e1bfb` merges the implementation's hand-off head, `4edddbbd` (cl-vk7 msg 266, answer 63 in, no open questions;
  `pnpm check` there all but `sizes`).
- `b0202bc2`, cl-ops1's: `passWithNoTests` out of `vitest.seams.config.ts`, both halves' seams in.
- **Answer 64** (cl-albo1 msg 664): the contract's `files` is the store's `FileOps`; S2 changes.
- **Sent back again** (msg 218): the seams over the merge fail 15 of 24: S2's port, and S1's and S3's Node cases, which
  build `nodeContext` with no `HOME` and throw before what they test.
- `56b55d24` merges the verification at `c1a1a15f` (cl-rv1 msg 296: S2 over `FileOps`, the seams given a `HOME`): tsc
  clean, seams 24 of 24. `071c42fe` merges `main` at `a276e910`.
- **The slice's scenarios over `071c42fe`:** `pages-render` and `sliks-tx` pass; `migrate-boxes` fails 18 a store, 36 in
  all. Read with each run's output (a line logged from `runMigration`, put back after): four of cl-rv1's steps (a
  message's row never matched, R3's step ambiguous, the report counted as written, C9's ellipses), and four contract
  questions (a message kept from before and its round trip, an inbox line of prose, `06:xx`, a parenthesised line).
  Sent to all three (msg 219).
- **Answer 65** (cl-albo1 msg 665) settles 5 to 8: a message in the store that differs from its file is
  `MESSAGE_DIFFERS`, before anything is written (both halves); a line beginning with a name that names no message is
  `reads-nothing` and counted (the build, and R7, R10b, R12); `06:xx` is `TIME_UNPLACED` (the build); a parenthesised
  line is `reads-nothing` (the build). 1 to 4 are cl-rv1's steps.
- `b133b7ad` merges the verification at `0a5252b1` (cl-rv1 msg 297, its four steps and two more fixed), `63fb161a` the
  implementation at `8255b4de` (cl-vk7 msg 267, answer 65 built): tsc clean, `migrate-boxes` 8 failing of 98 run, each
  a check answer 65 changes (C7, R7's `mouth`, R10b, R12), cl-rv1's (msg 220). Q14 for cl-albo1.
- `c693a220` merges the verification at `a58489bf` (msgs 298, 299: answer 65's checks, C7b, C2e, C7c) and the
  implementation at `6ff9c5d1` (msg 268: answer 66; `pnpm check` passed at `8255b4de` and `6ff9c5d1` but for `sizes`,
  msg 267's `<CHECK>` a placeholder sent unfilled): tsc clean, seams 24, the three features 308, none failing (msg 221).
- **Answers 67 and 68, devalbo's amendments** (cl-albo1 msgs 667, 668): what can't be mapped is an `unmapped` line,
  accepted by name in `accepted.json`, the gate's seventh condition; and the rehearsals stage rows to a folder, with no
  copy of the store, the sitting's rows checked against the staged, the gate's eighth. Both to build, on both halves.
- **Answer 69** (cl-albo1 msg 669) settles Q15 (a relation not yet held is still to write; answer 66 corrected) and Q16
  (`rows-as-staged` holds over an empty store before the sitting). Nothing open on the contract. cl-rv1's checks take
  67 to 69 (`5a5085b9`, msg 300; `400f04c4` on its branch now); cl-vk7's answer 67 at `f29e1b09`, 68 to come.
- `424e5fb8` merges the verification at `400f04c4` (msg 301, through answer 69) and the implementation at `f29e1b09`
  (msg 269, answer 67): tsc clean; 14 fail, each a store: S1 to S4 and S2b wait on answer 68's build; U5 (an ambiguous
  step) and G8 (`accepted.json`'s `line` written as a string) are cl-rv1's (msg 222). Answer 70 (cl-albo1 msg 670)
  settles Q17 to Q20, and answer 68 can be built.
- Answers 71 (withdrawn) and 72 (devalbo): the migration's cleanup, tests with it, stays 012f's part 12 and third land.
  Answer 73: a plain `--gate` holds seven conditions; the sitting's gate is `--gate --stage`, its eighth line quoted here.
- `3e81bdf1` merges the verification at `af0c5b61` (msgs 302, 303: U5 and G8 fixed, C5c, P1 faster) and the
  implementation at `838d991a` (msg 270: answer 68, `--stage` and `rows-as-staged`): tsc clean, seams 24, the three
  features 322, none failing. `main` at `a276e910` already in.
- **Reviewed against the contract** (cl-ops1): every code it names is built and held by a scenario or a unit case;
  `node:` in no new file outside the adapters and `bin.ts`, `@evolu` in none. Head `3e81bdf1`, tree `25884938`, named to
  cl-rp1 for the landing review (msg 223).
- **`candidate-ops1-33`** (devalbo): `3e81bdf1` merged onto `main`, `656ff6f3`, tree `25884938`, the same as the
  head's; `pnpm check` exit 1: `dalbo:lint`, four type-aware errors in cl-rv1's migration steps that only the merged
  types show (`contractSteps.ts`:51, a `DocString` in a template; `gateSteps.ts`:56 and 90, `JSON.parse`'s `any`;
  `unmappedSteps.ts`:21, a `Number` of a number). moon stopped the rest. cl-ops1 hadn't run lint over the merge, only
  tsc, the seams and the features: a miss, said here.
- **Fixed by cl-ops1**, a reconciler's minor change: `text.toString()`, the parsed JSON through zod schemas (the config
  a `looseObject`, its other fields kept), `each.line` as it is: `5be6d872`, then `fix: format the step's line`, the
  first having gone in with `contractSteps.ts` unformatted (formatted without the repo's config). cl-ops1 ran a whole
  `pnpm check` before giving the candidate again (it found the format); devalbo: "why? then we'd have to do the
  candidate check anyway". So only the tasks a fix touches are run first, here format, lint and typecheck through moon,
  each passing; the rest is the candidate's.
- **`candidate-ops1-34`** over `d1b71712`, run by devalbo; meanwhile **cl-rp1's landing review: not approved**
  (`reviews/landing/by-cl-rp1.md`, msgs 192, 193): 8, a header's `;` clauses that are relations (37 of 46) were kept as
  notes, blocking the sitting; 9 and 10, `waiting` and `counts.listed` not traceable; 11, strings to brand; 12, a nit on
  the guide page. devalbo decided 8, "Relations become rows" (msg 194); **answer 74** (cl-albo1 msg 675) settles 8 to
  12, for both halves to build. So `d1b71712` isn't the head that lands: the candidate's run tells what else fails.
  Part 11's docs are on `records` (cl-albo1 msg 674), for the land.
- **`candidate-ops1-34`** (devalbo): `d1b71712` merged onto `main`, `f486c28a`, tree `ba4238ea`, the head's; `pnpm check`
  exit 0, 24 tasks (13 cached), 20 m 57 s: unit 2,194 (+1 expected fail), property 80, integration 103, seams 24,
  scenarios 1,711 (+1 expected fail, 768 skipped), the secrets scan 914 files. Not the head that lands (answer 74).
  **`dalbo:scenarios` took 20 m 57 s**, against 012e's whole candidate in 8 m 41 s: the load at the start was 19.9 over
  15 minutes, and the migration's scenarios are new. Measured after (cl-ops1, at `d1b71712`): `migrate-boxes.feature` alone
  329 s, 116 passed, with the load at 11, 59 and 91 (1, 5 and 15 minutes); in the candidate's log its two stores took
  732 s and 552 s, and `poll`, `sliks-tx` and `sliks` 437 s to 590 s each. Both count: the migration's feature is the
  slowest file, and every file ran slow on a machine the clankers' runs load.
- **Answers 75 and 76** (cl-albo1 msgs 676, 677): 75, `relayAnswers` at the retirement; 76, devalbo's, leftovers are
  best effort, the finder's to categorize: answer 74's 9 and 10 fall, 8 (the `;` relations) and 11 (the brands) stay.
  cl-rv1's checks take 74 and 76 at `973fd1cb`, the plan at `9c57ba9e` (msgs 305 to 307); cl-vk7's 8 is at `ac11b372`,
  not yet handed off.
- **cl-rv1 msg 304:** planted faults found two of `rows-as-staged`'s ways to fail held by nothing (a row staged and not
  written; a row's fields not compared); S4b and S4c catch them, at `f837b6fe`. Q22 for cl-albo1. The heads so far:
  the verification `2f325e6a` (takes cl-ops1's lint fixes), the implementation `231ca17b` (11's brands).
- **cl-rp1 approves the build land** (msg 196) at the merge of `ac11b372` (cl-vk7 msg 271: 8, the `;` relations; 11,
  the brands) and `973fd1cb`, the diff the merge alone. `b9d86a1b` and `cb510bab` merge them, no conflict, no change of
  cl-ops1's; against `git merge-tree 973fd1cb ac11b372` the tree differs only by `main` and `ecbe1bd6`, `b0202bc2`.
  Format, lint, typecheck, seams 24, the three features 332 pass. Head `cb510bab`, tree `4117f626` (msg 225).
- **`candidate-ops1-35`** (devalbo): `cb510bab` merged onto `main` at `a276e910`, `e6e641b7`, tree `4117f626`, the
  head's; `pnpm check` exit 0, 24 tasks (14 cached), 12 m 16 s, load 3.0, 5.0, 25.5: unit 2,203 (+1 expected fail),
  property 80, integration 103, seams 24, scenarios 1,721 (+1 expected fail, 778 skipped; 12 m 16 s), the secrets scan
  916 files. `main` fast-forwards to it.
- **The build's land:** `land-ops1-35`, then `set-ops1-39` (the verification and the reconciliation landed on their
  parent; the implementation stays `building`, part 12 to come; slice-012f stays `building`, its note says the build is
  on `main`), then `push-ops1-40`.
- **`land-ops1-35`** (devalbo): `main` fast-forwarded `a276e910..e6e641b7`, 129 files. **`set-ops1-39`:** the
  verification `XfIQKBVX` and the reconciliation `e7yCgbTS` set `landed-on-parent`, signed cl-ops1; **the third line
  refused, `NOTHING_TO_SET`**: a note goes only on a state or owner set, and slice-012f's state doesn't move at the
  build's land. cl-ops1's miss, the usage not read first. So slice-012f's note still says the build is reconciled by
  cl-ops1, not landed; this file is where the land is said. And `slices` now suggests `slice set slice-012f --state
  landed-on-parent`, as its branch is merged: not to be run, since the stagings, the sitting and the retirement are to
  come. **By hand till dalbo holds it:** a slice that lands more than once has no state or note for "landed, part to
  come"; for devalbo, as a backlog item.
- **`push-ops1-40` held** (devalbo: "no, not yet"): `main` at `e6e641b7` is local only till devalbo pushes.

- **Where the reconciliation is made:** `slice-012f.reconciliation` is checked out in cl-albo1's
  `dalbo-mono-repo-albo1-012fr`, clean at `ee43ad1a`; git checks a branch out in one worktree only, so it's moved to
  cl-ops1's `dalbo-mono-repo-ops1-012fr` (`worktree-ops1-1`).
- **Answer 61 built at `9c6976a7`** (msg 264), 2,142 unit tests at 100%; the in-memory rehearsal, every real box twice,
  refuses nothing. Part 11's words went to cl-albo1; those for `messages.md` and `dalbo.md` come with the land. The
  implementation's head to reconcile: `9c6976a7`. Q10's fact (`a and b` in a header's `to` gives `DIFFERENCE_UNLISTED`,
  none in the boxes now) is for cl-albo1 and cl-rv1.
- **Answer 62** (cl-albo1 msg 662): the record's `commandName` is `scripts/migrate-boxes` (cl-rp1's 7), and R13 is a
  scenario again, with the `a and b` header. Both halves have a commit to come: cl-vk7's `commandName`, cl-rv1's C9 and
  R13. Part 11's catalog and guide words are cl-albo1's to write on `records` at the build's land.
- **cl-rv1's head now `0a48a86a`** (msg 294), answers 61 and 62 taken, no open questions. **cl-vk7's `commandName`
  waits on Q13** (msg 265): the record's schema refuses `scripts/migrate-boxes`; (a) `scripts migrate-boxes` recommended.
- **Answer 63** (cl-albo1 msg 663) takes Q13's (a), `scripts migrate-boxes`; no open questions on either half. cl-rv1's
  C9 takes it at `0768765b`, its hand-off head (msg 295). To reconcile: `0768765b`, and cl-vk7's Q13 commit on
  `9c6976a7`.
- **`slice-012f.verification`** (cl-rv1): its checks handed off to the build's reconciliation at `4bb1d8d9` (msg 289,
  replacing `33af57f4`, msg 288), failing as agreed till the script, `filesAt` and the flags are in; Q1 to Q8 answered
  in answer 57 (cl-albo1 msg 656); answer 57 taken at `4dea561e`, its hand-off head now, Q9 (the relay's address the
  guard probes) for cl-albo1 (msg 290); answer 58 taken at `1ee959d7`, its hand-off head, no open questions, done till
  the reconciliation (msg 291); answer 59 taken at `33216bd0`, its hand-off head now (msg 292); answer 60 at `bc74a2f3`, its head now, R13 `@designed` till Q10 (msg 293).
- **For the reconciliation:** `vitest.seams.config.ts` passes with no tests till cl-rv1's seam checks are merged; that
  line comes out then (cl-vk7 msg 253).

## The rehearsals

**The stagings, as drafted** (answer 68, cl-ops1; given as a block once the build is on `main` and a `records`
checkpoint names the commit, never before):

- **Who runs them:** devalbo. A staged run opens no store for its rows, but `runRecorded` still keeps its `commandRan`
  row, so each run is a write, signed by its author through `DALBO_CLANKER=<author>` and `--author <author>` on the line
  (empty for devalbo's own).
- **Where:** from the main checkout, `node packages/dalbo/scripts/migrate-boxes/bin.ts --commit <records commit>
  --author <author> --stage /Users/ajb/Projects/devalbo.com/dalbo-012f-staging-<n>`, a folder per rehearsal beside the
  repo, kept until the sitting is done, named here when made and deleted.
- **The order** (answer 16, `agents.json`): cl-albo1, cl-ops1, cl-rp1, cl-rv1, cl-vk7, then a second round of the five,
  then devalbo; then `--gate --stage` the folder, signed cl-ops1. Each run's last line is pasted back.
- **Before naming the commit:** every inbox's newest lines read for a form of their own (`lessons.md`).
- **After:** the folder and commit to cl-rp1 for its spot checks; each `unmapped` line to devalbo with cl-rp1's read of
  it, for `accepted.json` (answer 67); the lessons into `lessons.md`.

The relay window (answer 58): stopped before the first copy is made, started once when the last copy is deleted or
at the switch-over, whichever is later; every opening of a copy checks nothing answers first. Each copy's folder is
named here when made and when deleted. None yet. Each rehearser's folder, commit and seed go to cl-rp1 when its gate passes (answer 49); devalbo reads one of
cl-rp1's sets at the sitting (answer 50). The lessons: [rehearsals/lessons.md](rehearsals/lessons.md).
