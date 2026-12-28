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

**`checkpoint-ops1-45`** (devalbo): `records` at `ac89fd541c9f43149d1ef10505d5f23ac35c43b4`, not pushed: the commit the
stagings read. Every inbox's newest lines read first: cl-albo1's `23:3x` placed by `window` (cl-rp1 msg 199), cl-rp1's
box staged whole ahead (msg 198), cl-ops1's filled from `by-hand.md`, dates only.

**Round 1, `stage-ops1-1`:** the five at `ac89fd54`, staged to `/Users/ajb/Projects/devalbo.com/dalbo-012f-staging-1`,
made by the script.
`stage-ops1-1` ran: no refusal, no `unmapped` line; each box's counts in msg 229. Waiting falls down the order
(cl-albo1 689, cl-vk7 0), as the second round expects. Q23 to cl-albo1: 149 of 1,642 seens placed before their
message's time, 53 of them cl-ops1's date-only lines at midnight. The folder and commit to cl-rp1 (msg 229).
**Answer 77** (cl-albo1 msg 679): Q23 (a), a seen before its message stays as placed; no build. **cl-rp1's set 1**
(msg 200, `rehearsals/by-cl-rp1.md`, seed 20261222): 37 messages and the inbox's kinds read right but **S1-1**: a
writer-less target takes the writer of the target before it, so cl-albo1's msgs 210 and 216 wait on cl-rv1's 209 and
214, where they mean cl-albo1's own. cl-albo1's to settle (answer 76); round 2 waits on it.
**Answer 78** (cl-albo1 msg 680): a writer-less target takes its writer within its own clause, the header's writer
first; built and landed before round 2, then round 1 again on the new `main`, then round 2. cl-rv1's C1f at `e3ddb2d9`
(msg 308). The reconciliation: `main` at `e6e641b7` taken in by fast-forward, `af6e78b4` merges `e3ddb2d9`; cl-vk7's
`772d34a1` on its branch, not handed off yet. cl-rp1's gate line for a target later than its message: a leftover
(answer 76), left, as round 1's four are clock skew.
cl-vk7's `772d34a1` (msg 272) merged at `b5f1d53d`: 7 files from `e6e641b7`; format, lint, typecheck, the migration's
unit tests 242 and `migrate-boxes.feature` 128 pass. Head to all (msg 230); `candidate-ops1-36` given.
**`candidate-ops1-36`** (devalbo): `b5f1d53d` onto `main` at `e6e641b7`, `7b3bb61a`, tree `ff77de98`, the head's;
exit 0, 24 tasks (14 cached), 12 m 47 s, load 3.9: unit 2,207 (+1 expected fail), property 80, integration 103, seams
24, scenarios 1,723 (+1 expected fail, 780 skipped), the secrets scan 917 files. `land-ops1-36` given, no `slice set`.
**`land-ops1-36`** (devalbo): `main` fast-forwarded `e6e641b7..7b3bb61a`, 7 files; not pushed. `stage-ops1-2` given.
**`stage-ops1-2`:** round 1 again, at `ac89fd54` with `main`'s `7b3bb61a`, in
`/Users/ajb/Projects/devalbo.com/dalbo-012f-staging-2`. Against round 1, only cl-albo1's differs: two `after` relation
rows (msgs 210, 216 to its own 209, 214) and two `waiting` lines gone. S1-1 closed (msg 231). `stage-ops1-3` given:
round 2 and devalbo's box, into the same folder.
**`stage-ops1-3`:** round 2 and devalbo's, into `dalbo-012f-staging-2`. Waiting 0 in every box; relation rows
839, 238, 305, 498, 426 of 842, 241, 305, 499, 427 named, the rest listed `target-not-found` or `no-box-here`; seens
837, 406, 429, 572, 619; no `unmapped` line. devalbo's: no box, one seen, cl-vk7 msg 21, at the run's time, `path`
null. 6,790 staged rows in all. `gate-ops1-1` given.
**cl-rv1 msg 309** (`rehearsals/by-cl-rv1.md`): its box reads clean at `ac89fd54`. **An exception, owned:** cl-rv1 ran
a staging of its own box into its scratchpad, unasked, from `main`'s checkout; its one `commandRan`, `scripts
migrate-boxes`, cl-rv1, failed, is in the shared store's usage, a write devalbo didn't run. Nothing else written. At the
sitting, of cl-rv1's four runs in `usage`, the three passing are the stagings. Its crash in place of a refusal
(`stage/rows.ts`:70, a folder naming an author with no rows file) is cl-vk7's leftover (answer 76).
**`gate-ops1-1`** (devalbo, signed cl-ops1), over `dalbo-012f-staging-2`: all eight held, the eighth `held:
rows-as-staged, nothing written yet`. The rehearsals pass at `ac89fd54`. **Not the sitting's commit:** answer 3 has one
clean `records` commit for the whole sitting, no message written from it till the switch-over, and answer 68 has the
last staging at it; messages since `ac89fd54` (msgs 229 to 232, cl-rp1's 200, 201, cl-rv1's 309) aren't in it. So the
sitting begins with the boxes closed, a checkpoint, and a last staging there.

## The sitting, as drafted (cl-ops1)

**devalbo runs the real runs, in one block** (devalbo, 2026-12-22, asked who runs them: "devalbo, one block
(Recommended)"), each line signed as its clanker as the stagings were: amends answer 5's "Each at its next poll", for
cl-albo1 to take into the contract.

- **0. The flags file, before anything is imported:** `config/feature-flags.json`, `{"sliksPages": false}`, written by
  cl-ops1 in the records working copy on 2026-12-22. It wasn't there, and absent, `sliksPages` is `true`: every import
  write would have rendered the slik pages over the hand-written boxes. Committed at the checkpoint below.
- **1. The boxes close:** once the last messages before the sitting are answered, no message or inbox line is written
  by hand till the switch-over; devalbo polls no one for messages meanwhile.
- **2. `checkpoint-ops1-46`:** `records` committed, the sitting's one commit.
- **3. The last staging there:** both rounds and devalbo's into `dalbo-012f-staging-3`, then `--gate --stage` over it,
  signed cl-ops1; cl-rp1's set 3 over it, kept out of `records` till the switch-over commit; devalbo reads one set
  (answer 50).
- **4. Before the runs:** dalbo stopped; the store's folder `~/.local/share/dalbo/a5e9d7879587` copied whole to
  `a5e9d7879587.before-012f`, named here; the relay's `"relay"` section taken out of `dalbo-store.json` and printed.
- **5. The runs:** the stagings' lines without `--stage`, at that commit, in the same order: the five, the five again,
  devalbo's. The JSON store writes its logs under `store/` in the records worktree; nothing else there changes.
- **6. The gate:** `--gate --stage dalbo-012f-staging-3`, signed cl-ops1; all eight held, `rows-as-staged` over every
  row. Its eighth line quoted here (answer 73).
- **7. The reads over the store:** cl-rp1's (`facts export`, `sliks`), and devalbo's of one set.
- **8. The switch-over,** devalbo's one block: `sliksPages` on; `pages render --check` read, then `pages render`; the
  poll hook in `settings.json` (slice-012d's R13b); the relay's section back; `records` committed. From then no box is
  written by hand.

A restart: the copy put back, `records` at the commit, the flags file as committed.

**Ready, the boxes closed** (each the last in its box till the switch-over): cl-albo1 msg 681, answer 79 (answer 5
amended, devalbo's runs; the flags file cl-ops1's, kept; "clean" is HEAD at the commit and nothing changed outside
`store/` and dalbo's pages); cl-rp1 msg 202 (set 2 passes, 38 messages, seed 20261223; set 3 in its scratch till the
switch-over); cl-rv1 msg 310; cl-vk7 msg 273. cl-ops1's box closed at msg 233, its inbox at these reads. From
`checkpoint-ops1-46` till the switch-over, cl-ops1 keeps its notes in its scratch folder, brought here at the
switch-over's commit, as nothing outside `store/` may change.

## The sitting, as it went (cl-ops1's notes, kept in its scratch from `checkpoint-ops1-46` till this commit)

- `checkpoint-ops1-46` (devalbo): `records` at `63a1782e1318bb3cd1e6beb0df67cc58e677d525`, clean after; the sitting's one commit. `stage-ops1-4` and `gate-ops1-2` given: both rounds and devalbo's into `/Users/ajb/Projects/devalbo.com/dalbo-012f-staging-3`, then the gate over it.
- `stage-ops1-4` (devalbo): both rounds and devalbo's at `63a1782e` into `dalbo-012f-staging-3`; the gate, signed cl-ops1, all eight held, the eighth `nothing written yet`. Against staging-2: no row gone; new rows 19, 24, 19, 15, 16 for the five, the messages since `ac89fd54`; changed rows: cl-vk7's 23 seens from its `Read up to` line, rewritten at 01:47 from 00:12, so their time moved (answer 77 keeps a seen as placed; a lesson: a summary line rewritten moves every seen it gives), and devalbo's one seen, at its run's time. No `unmapped` line. Final round 2 counts: relation rows 844/847, 246/249, 311/311, 505/506, 433/434; seens 848, 417, 439, 577, 626; devalbo 1.
- `sit-ops1-1` given: the store's folder copied to `a5e9d7879587.before-012f`, the relay's section out by a prepared config (`dalbo-store.sitting.json` in cl-ops1's scratch, the original less `"relay"`).
- `sit-ops1-1` (devalbo): no dalbo running; the store's folder copied whole to `/Users/ajb/.local/share/dalbo/a5e9d7879587.before-012f` (the restart point, with `records` at `63a1782e`: the JSON store's logs are committed there, and no `store/journal.jsonl` was present); the config printed before and after, the `"relay"` section (`{"folder": "dalbo-db-relay"}`) out for the sitting.
- cl-rp1 msg 203 (relayed by devalbo, its file to `records` at the switch-over's commit): set 3 passes over `dalbo-012f-staging-3`, seed 20261224, 43 messages field by field, all 6,883 rows; the 24 changed rows from staging-2 as cl-ops1 read them, not a finding. `sit-ops1-2` to run.
- `sit-ops1-2` (devalbo): **refused, every line, `STORE_CONFIG_INVALID`: `relay: missing, and should be an object`.** cl-ops1's miss: the config's schema wasn't read before taking the section out. `"relay"` is required, `{"folder": "dalbo-db-relay"}` alone (`src/facts/layout/config.ts`:124), the relay's data folder's name, which starts nothing; that folder isn't there, nothing listens, `DALBO_RELAY` unset, and the script's own guard refuses a relay that answers. So answer 37's "the relay out of the config" has nothing to take out. Nothing written: the SQLite file and Evolu's folder the same as the copy's, `records` clean. `sit-ops1-3` given: the config put back from the copy, the runs again.
- `sit-ops1-3` (devalbo): the config put back from the copy; `records` clean at `63a1782e`; the ten runs and devalbo's, each line's counts the same as `stage-ops1-4`'s; the reports in `sliks/migration/` in the JSON root. **The gate, signed cl-ops1, `--gate --stage dalbo-012f-staging-3`: all eight held, the eighth `held: rows-as-staged`** (answer 73's line, quoted). `records` changed only under `store/days/` and `sliks/migration/`.
- cl-rp1 msg 204 (relayed, its file at the switch-over's commit): the sitting passes, read from the shared store (`facts export`, `sliks`) against set 3: 1,636 messages, 2,339 relations, 2,969 addressees, 2,908 seens, each fact its staged row's, devalbo's one seen at the run's time (01:55:19, answer 70). Its two questions: the 01:53 refusals were `sit-ops1-2`'s, the relay section taken out (above); `commandTyped` kept whole for the sitting's eleven and `<withheld> …` for the stagings and the refused: not by length (177 and 116 characters, the brand holds 8,000), cause not found by cl-ops1; a record's wording, not a message's data, so a leftover (answer 76), to cl-vk7 with part 12, which removes the script.
- **The switch-over** (devalbo): `sw-ops1-1`, `sliksPages` on, `pages render --check`: 1 missing (devalbo's inbox), 1,664 stale, 67 current. `sw-ops1-2`, `pages render`: devalbo's inbox written, the 1,664 left, dalbo's guard (`mayWrite`: a page without its "Rendered by dalbo" line is kept by hand, never written over; no option past it), named in `store/pages-stale.jsonl`. `sw-ops1-3`: the 1,664 removed from cl-ops1's list (each a message, inbox or index page, `board.md` not among them), then `pages render`: 1,664 written, 68 current. Read by cl-ops1 against `63a1782e`: of 1,636 message pages, 1,635 differ in the header line alone (the writer's mark, `to` in order, each `re` spelled out, `follows` as `after`) and gain a `## To` list (each reader's seen, what answered) and the generated line; msg-71's body is the same, its header had been wrapped. 58 headers' `;` notes (`in place of …`, `merge … in place of …`) aren't on the page: by design, the header kept whole in the report (`sliks/migration/`), the hand-written pages in git at `63a1782e`. The 5 inboxes and 23 indexes are rendered from the rows, their prose in git at `63a1782e` (answer 22).
- `sw-ops1-4` (devalbo): `records` at `606f2518`, the switch-over; `main` at `cad2af2d`, the poll hook in `.claude/settings.json`. Not pushed. **cl-rp1's msgs 203 to 205 came in as hand-written files in its box, with no rows,** so its next `tx` would be msg 203 and meet the file (dalbo won't render over it). devalbo, asked: "Move out of the box (Recommended)": cl-rp1 moves them to `rehearsals/`, kept as written, before it sends. The first message through `tx`: cl-ops1's, the switch-over to all.
- `tx-ops1-1` refused, `BOX_NOT_IMPORTED`, naming cl-rp1's msg-203.md: `tx` refuses everyone while any box holds a message with no row. `move-ops1-1` (devalbo): the three to `rehearsals/by-cl-rp1-sitting/`, `records` at `01b0c5af`; then **the first message through dalbo, cl-ops1 msg 234**, Dec 22 02:12:54 UTC, to all four, its page rendered on `records`.
- cl-ops1's first poll through dalbo (`poll --self`): `DALBO_AUTHOR` unset in its session, refused `AUTHOR_REQUIRED`, run again with `--author cl-ops1`. New: cl-albo1 msg 682, the switch-over's docs at `25312621` on `slice-012f-boxes-migrated` (to land with part 12), and its `records` guide changes uncommitted, for `checkpoint-ops1-47`.
- **cl-ops1's session restarted here (devalbo: "prepare to restart").** Where it stood: `checkpoint-ops1-47` given, not run: it sends cl-ops1's answer to msg 682 (its text kept, unsent, in cl-ops1's worktree `dalbo-mono-repo-ops1-012fr`, `msg-re-682.draft.md`, untracked) and commits `records`. Next: poll cl-rv1 (msg 234 not yet seen); cl-vk7's part 12 from `25312621` merged; cl-rp1's landing review, a candidate, the third land; delete `dalbo-012f-staging-1` to `-3`; pushes of `main` (`cad2af2d`) and `records` held by devalbo. The session to start with `DALBO_CLANKER=cl-ops1 DALBO_AUTHOR=cl-ops1 claude`.
- `checkpoint-ops1-47` (devalbo, after cl-ops1's restart): cl-ops1 msg 235 sent through dalbo, Dec 22 04:08:39 UTC, answering cl-albo1 msg 682; `records` at `da113868`. Next: cl-rv1 polled for msg 234, then cl-vk7 for part 12.
- **Part 12, not taken yet** (cl-ops1, 2026-12-22 13:1x UTC, by a poll): cl-vk7 msg 275 hands off the retirement at `31b8d8ff` on `slice-012f.implementation`, `main` its ancestor, in place of msg 274's `7574e5b9`. After it, answer 80 (cl-albo1 msg 686; devalbo: "let's keep the hook, but can we have it print a line that it's firing whenever it fires?") adds the hook's line to part 12, cl-vk7's build and cl-rv1's scenarios, and the docs move to `d12251db`. So both halves hand off again, to cl-ops1, who reconciles; then cl-rp1's landing review at that head, devalbo's look at the line in a real session, the candidate, the third land.
- **The lessons closed,** each with its proof, in `rehearsals/lessons.md`; they should have been before the sitting (cl-rp1 msg 204). The staged folder isn't kept on `records` (answer 81): cl-ops1 had copied `dalbo-012f-staging-3` in by answer 71's words, and took the copy out, uncommitted, before any checkpoint. `checkpoint-ops1-48` was given and not run, and is withdrawn.
- **devalbo's word on the listed lines (answer 34),** 2026-12-22, in cl-rp1's session, after the switch-over: "listed lines look right, and i accept the false link" (cl-rp1 msg 204). The false link: cl-ops1 msg 201's `re cl-rp1 msg 147, 3`, read as msgs 147 and 3 where 3 is a point; the only one (S3-1, `rehearsals/by-cl-rp1.md`). **On a spot-check set (answer 50),** the same day: "messages look OK" (cl-rp1 msg 209), shown 25 of set 3's messages, file against store, five in full. Both came after the switch-over, where the plan had them before it.
- **The trial of the hook's line** (answer 80; cl-rp1 msg 210): seen by devalbo in a scratch session, Claude Code 2.1.355, `UserPromptSubmit says: poll hook fired: something to do, passed to cl-rp1`, the prompt going through. Met before the land; answer 82 asks nothing more. The trial: `reviews/landing/by-cl-rp1.md`, 15.
- **Part 12 reconciled by cl-ops1** (2026-12-22): `slice-012f.reconciliation` brought up to `main` `cad2af2d`; the verification `d4d09f7b` merged first (`b920e1ef`), then the implementation `82b49d08` (`347aac42`), no conflict; the 11 `@fails` tags and their comment taken off, as cl-rv1 msg 311 asks, at `2199d081`. Read against answers 71, 72 and 80 to 82: the hook's five lines and three silences are the contract's, each with a scenario; the script, its tests and its tooling are gone, and nothing outside the records and plans names them but the software principles' example. The lockfile is unchanged.
- **`pnpm check` at `2199d081`, first run: failed** (1 m 55 s, load up to 159), on `txNumbers.test.ts` alone, TX-05 on the trio; integration and scenarios were cut short by it. Saved: `checks/2199d081-property.log`. **Two bugs found, both in `main`'s code, neither touched by part 12,** each shown by cl-ops1 on throwaway stores with `main`'s code (`7b3bb61a`):
  - **`STORE_PARITY` for another author's first write:** Evolu's open lists the authors' databases (`openEveryEvolu`, `src/adapters/facts.ts`) before any lock is held. A store opened before an author's first write ever, and read after it, has that row in SQLite and no database of theirs open, so it says a gap where there is none. Shown without timing: opened, the other author's first `tx` run, then listed: `STORE_PARITY`; their second write, the same way: agreed. It takes a new author's first write at the same moment, so the five clankers and devalbo, once each has written, don't meet it.
  - **`database is locked`, an uncaught crash:** `connectedTo` (`src/facts/sqliteStore.ts`:154) runs `PRAGMA journal_mode = WAL` before `PRAGMA busy_timeout`, so the first statement doesn't wait (errcode 261, `SQLITE_BUSY_RECOVERY`, and 5). Two sends started at the same instant: 9 of 32 crashed; 15 ms or more apart, none of 160. The store read whole after each. With the timeout set first, 0 of 120 opens refused, against 4 of 120 as it is. **The shared store can meet this one:** the command run is lost with a stack trace, and is run again.
- **Second run at `2199d081`,** only what had failed or been cut short: property 76 passed, TX-05 with them, and integration 103 passed; stopped by cl-ops1 in the scenarios, as both halves had moved. **Merged again** (by a poll, 13:37 UTC; cl-albo1 msg 688, cl-rv1 msg 312, cl-vk7 msg 277): the verification at `0d690d64` (`47f0dedd`: HOOK-05d, any other prompt with `DALBO_AUTHOR` unset silent), and the plan's copy as amended, `a003c12b`. **The reconciled head: `f125945f10182028ad348b5dc8bfe1f2068642ba`,** holding `main` `cad2af2d`, `82b49d08`, `0d690d64` and `a003c12b`; past `2199d081`, the one scenario and the plans alone.
- **`pnpm check` at `f125945f`: passed,** exit 0, 24 tasks (20 cached), 8 m 56 s, load 47 to 55; cl-ops1 had said about 12 minutes. `main` `cad2af2d` is its ancestor, so it's the candidate's check too (cl-ops1's soul, "once"). Unit 2,105 (+1 expected fail; 1,963 of them dalbo's), property 76, integration 103, seams 19, scenarios 1,615 (+1 expected fail, 652 skipped), the secrets scan clean. Against `candidate-ops1-36`'s, above: unit 2,207, property 80, integration 103, seams 24, all of what's gone the retired script's tests. **Property is the second run's pass, cached:** TX-05 failed once at `2199d081` on `main`'s bug and passed on the rerun; its inputs didn't change after.
- `checkpoint-ops1-49` (devalbo): cl-ops1 msg 236 sent, Dec 22 13:47:42 UTC, asking cl-rv1's retirement checks and sign-off and cl-rp1's landing review at `f125945f`; `records` at `4f130f12`. `checkpoint-ops1-48` never ran. Next: both verdicts, reconciled by cl-ops1, then the third land.
- **The two store bugs, a slice of their own, now** (devalbo, 2026-12-22: "we should fix these now"): beside part 12, so `f125945f` doesn't move under its reviews, and started from `main` after its land. cl-albo1 plans it. cl-ops1's reproductions, run on throwaway stores alone, are in `checks/`: `parity-first-write.mjs`, `two-sends-at-once.mjs`, `pragma-order.mjs` with `pragma-order-one.mjs`.
- `fix-ops1-1` (devalbo): **slice-033** added (`q4TH-NVj`), owner cl-albo1 (`hts3gSez`); cl-ops1 msg 237 sent, 13:49:25 UTC; `records` at `1973ee8d`.
- **Part 12's two reviews reconciled by cl-ops1** (by a poll, 14:02 UTC), both at `f125945f10182028ad348b5dc8bfe1f2068642ba`: cl-rv1 signed off (msg 313, `reviews/sign-off/by-cl-rv1.md`), cl-rp1 approved for landing (msg 213, `reviews/landing/by-cl-rp1.md`, "Part 12"). They agree: the script gone whole, one naming example left on purpose, the hook's lines as answer 80 has them; nothing blocks. **Riding:** D1, two guide pages behind what's built, to cl-albo1; D2, no sign-off was asked at the first two lands, `e6e641b7` and `7b3bb61a`, cl-ops1's to have asked, for the retro; 16, a crashed `poll` exits 1 and is said as "something to do", to slice-033; 17, `Code.filesAt` without a caller, to slice-023b. `pnpm check` at that head stands as the candidate's, `main` still at `cad2af2d`. `land-ops1-37` given.
- **Correction to the false `STORE_PARITY` above:** cl-ops1 wrote that authors who have written before don't meet it. They do. cl-vk7 (msg 278) lands another author's write between the read of SQLite and the read of Evolu, both databases there already, and gets it; cl-albo1 (msg 695) finds a third cause, Evolu's cached reads. So the shared store can meet it. In slice-033.
- **Landed whole.** `land-ops1-37` (devalbo): `main` fast-forwarded `cad2af2d..f125945f`, 98 files, the slice's third and last land. `set-ops1-40`: slice-012f.implementation `landed-on-parent` (`nHFwUIfo`), slice-012f `landed-on-main` (`fPI655wA`), both by cl-ops1; cl-ops1 msg 238 to all, 14:04:06 UTC; `records` at `697d6c1d`. Not pushed. Next: cl-rp1's closeout and the retros; the staging folders and the store's copy deleted, devalbo's.
- `push-ops1-33` (devalbo): `main` pushed `a276e910..f125945f`, `records` `06d397e8..697d6c1d`. `clean-ops1-1` given: the three staging folders and the store's copy, the copy devalbo's to keep till slice-033 lands.
- **The deletions wait** (devalbo, 2026-12-22: "i'll do clean command later... remind me after cleanup and we're comfortable with migration"): the three staging folders and the store's copy are kept; cl-ops1 reminds devalbo, from its board, once this slice is closed out and slice-033 has landed.
- **Part 12 went onto `main` as five commits, not one** (cl-rp1 msg 218): not meant, cl-ops1's miss. `land-ops1-37` fast-forwarded to the reconciliation's head, with no `--no-ff` candidate merge (`merging.md` 3); its tree would have been the same. On `main`'s first-parent line past `cad2af2d`: `b920e1ef`, `347aac42`, `2199d081` (`pnpm check` failed there), `47f0dedd`, then `f125945f`, which passed. Pushed, so it stays. cl-ops1's two retro notes are done.
- **The retro written** by cl-rp1, from all five notes (msg 226): `retro.md` here, and slice-012's own, `slices/slice-012/retro.md`. Read by cl-ops1: right about its part. Their proposals wait on devalbo, cl-rp1's asks 19 and 20. **Closed out** with the retro's commit, `checkpoint-ops1-53`, `records` `76820836`, 2026-12-22 (50 to 52 given, not run).
- **2026-12-23, archived:** `records` at `1c250d6b43b656fe06ce3a5828c30081c511c2a9` onto `main`, `8c3e3b2b22315050638bd98f5dffffee4d982bd6` (`archive-ops1-15`, devalbo), the 2026-12-22 daily's; pushed.
