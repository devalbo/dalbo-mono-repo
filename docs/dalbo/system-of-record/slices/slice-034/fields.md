# What the net needs recorded

For the spike in [plan-draft.md](plan-draft.md). devalbo, 2026-12-22: "for petrinet spike, we should make a list of useful fields for the modeling to make sure they're recorded in store before we implement (or we could fake for the stuff that's too hard)".

Read in dalbo's row definitions on `main` at `f125945f` (`packages/dalbo/src/facts/kinds/`), by cl-albo1. **Written** says whether any command writes the row today, found by a search of the code for what makes one.

**In short:** most of it has a row designed already, and nothing writes it. What has no field at all is marked **new**.

## Where a slice is: the tokens

| The net needs                                                 | Row and field                                                                              | Written | In the spike                        |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------- | ----------------------------------- |
| which slice, and its parent                                   | `sliceAdded`: its id, `parentSliceId`                                                      | yes     | real                                |
| the slice's state                                             | `sliceStateSet.sliceState`                                                                 | yes     | real                                |
| who takes a step                                              | `sliceOwnerSet.sliceOwner`, on each half's own subslice; the reviewer isn't kept           | partly  | real, the reviewer faked            |
| a request put to someone                                      | `slikWritten`, `slikAddressedTo`, its `request` label, `slikHighlighted.aboutId` the slice | yes     | real                                |
| the request answered                                          | `slikRelatesTo`                                                                            | yes     | real                                |
| when it was seen                                              | `slikSeen.atTime`                                                                          | yes     | real                                |
| **which step a request asks for**                             | **new**                                                                                    | no      | faked: tagged by hand for one slice |
| **which step an answer took** ("signed off", "changes asked") | **new** for a request; the rows below for the big steps                                    | no      | faked, the same way                 |

## Which step was taken

| Step                             | Row                                                                                                                | Written        | In the spike                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------- | --------------------------- |
| started                          | `sliceStartedOnBranch`                                                                                             | yes            | real                        |
| design written, or amended       | `planPartWritten`, `design`                                                                                        | no: slice-002c | faked from the plan's story |
| **contract written**             | `planPartWritten` has no `contract` among its parts: **new**, one word in a list                                   | no             | faked                       |
| agreed, approved                 | `planApproved`, one for each who approves                                                                          | no: slice-002c | faked                       |
| **refused, with what to change** | **new** for a design or a contract; `mergeReviewed` has it for a landing                                           | no             | faked                       |
| a half handed off                | `workDone`: `workPart` `build` or `checks`, `atCommit`, `checkRunId`, and `saidInSlikId`, the message that said it | no             | faked from messages         |
| signed off                       | `workAccepted`                                                                                                     | no             | faked                       |
| rework                           | nothing of its own: a second `workDone` for the same part                                                          | no             | faked                       |
| handed off to land, reviewed     | `mergeRequested`, `mergeReviewAsked`, `mergeReviewed`                                                              | no: slice-003b | faked from `landing.md`     |
| a candidate, and its check       | `candidateProposed`, `candidateReadyToLand.runId`                                                                  | no: slice-003c | faked from `landing.md`     |
| landed                           | `sliceStateSet`                                                                                                    | yes            | real                        |

## How long a step takes: checks

devalbo, the same day: "checks might also be elements since they take time (in theory, they can also be estimated from data/historical runs)"; "we might need to add the concept of a check to the store, along with fields like duration, load at start, etc...".

**The check is there already, as a run of kind `check`** ([runs](../../../../guide/data/runs.md)); `dalbo check`, slice-003a4, is what will write it: design approved, not built.

| The net needs                                    | Row and field                                                                                       | Written                              | In the spike                           |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------- | ------------------------------------ | -------------------------------------- |
| a check began, at which commit, on which machine | `runStarted`: `atTime`, `atCommit`, `machineName`, `worktreeName`                                   | for a `dalbo cmd` block, not a check | `timings.md`'s candidates              |
| how long, and how it ended                       | `runEnded`: `durationMs`, `runOutcome`, `failedAtStage`                                             | the same                             | `timings.md`                           |
| each part of it, and how long                    | `runStageReached`, started then passed or failed                                                    | the same                             | `timings.md`, four parts               |
| what the cache saved                             | `runEnded.savedByCacheMs`; a stage `stage-skipped-not-needed`                                       | the same                             | "cached" in `timings.md`               |
| **the load as it began**                         | **new** on `runStarted`: the load, and the machine's cores, since a load means nothing without them | no                                   | faked; `timings.md` has a few in words |
| what else was running                            | worked out: other runs on that machine whose times overlap                                          | once runs are kept                   | left out                               |
| how many tests                                   | `measured`, about the run                                                                           | no                                   | left out                               |

**An estimate** is worked out from these: the same check's past runs, on that machine, at a like load, runs from the cache apart; said as a range with how many runs it's from, and "not enough runs" when it's few.

**One that was shown is kept, with what then came:** **new**, or nobody can say how good the estimates are (devalbo, 2026-12-22: "based on accuracy of estimates for checks that are running/how long they will take").

## How long a step waits

Usually longer than the check, and the times are kept already: from `slikWritten` to `slikSeen` is the wait for a poll; from `slikSeen` to its answer is the work. **What isn't kept is a question to devalbo:** an ask is a line in a file with a day and no time. Left out of the spike, and said so in its finding.

## Who's busy, and who's free

| The net needs                              | Row and field                                                                                 | Written                          | In the spike                             |
| ------------------------------------------ | --------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------- |
| a clanker at work, from when, for how long | `workSpent`: `startedAt`, `durationMs`, `turnKind`, `answeringSlikId`                         | no: a hook at a turn's end would | faked from messages: seen, then answered |
| what it's working on                       | through `answeringSlikId`, to the message and its slice                                       | no                               | the same                                 |
| at work now                                | nothing says so until the turn ends: **new**, or taken as "seen and not answered"             | no                               | "seen and not answered"                  |
| what it could start                        | worked out from the net                                                                       | -                                | real                                     |
| who can take which step                    | the owner, for a half; roles are by agreement ([roles](../../../../guide/processes/roles.md)) | partly                           | a list by hand                           |
| the machine busy                           | a run begun and not ended                                                                     | for a `dalbo cmd` block          | faked                                    |
| what comes first                           | the roadmap's order, in a document                                                            | no                               | a list by hand                           |

## Keeping many slices moving, with the checks in place

devalbo, 2026-12-22: "can you think of anything else we could record to be useful for keeping a stream of slices going through and being merged to parents and main with checks in place?" cl-albo1's, proposed, none agreed yet. Each is here for a decision it would help with; one that helps with none isn't worth keeping.

| Worth knowing                                                                                                                               | The decision it helps                                                   | In dalbo now                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **why something was sent back:** the code, a check, the design, the contract, only wording, or a flake; and which step could have caught it | which step to put more care into                                        | **new**                                                                                                                                         |
| **which files a slice expects to change,** then which it did                                                                                | what can be built at once without a conflict, and what lands first      | the plan's "Affects", in words: **new** as a row; what it did change is git's to say                                                            |
| **what a passing check covered:** the exact files (git's tree), and the target's head it was merged with                                    | whether a check still counts once `main` has moved, or has to run again | the commit, `runStarted.atCommit`, and `candidateProposed.targetBaseCommit`, neither written for a check yet; the tree **new**, or asked of git |
| **a landing that stops everyone:** it changes what's stored, or raises Node's version                                                       | when to land it, and what to land with it                               | **new**: a yes or no on the landing's request                                                                                                   |
| **what each slice waits on**                                                                                                                | what to start next                                                      | `rowBlocked`, `rowUnblocked`: designed, not written                                                                                             |
| **a question to devalbo, asked and answered, with times**                                                                                   | what's held up by an answer, longest first                              | **new**: a line in a file today                                                                                                                 |
| **which version an approval or a review was of**                                                                                            | whether it still holds after a change                                   | `planApproved.docBlob`, `mergeReviewed.atCommit`: designed, not written                                                                         |
| **a test that failed, then passed with nothing changed**                                                                                    | which test to fix before it's no longer believed                        | **new**: only by hand                                                                                                                           |
| **a fault found after landing,** the slice it came from, the check that should have held it                                                 | which check is missing                                                  | `rowSettled` says how it ended; where it came from is **new**                                                                                   |
| **how big a slice was expected to be, and was**                                                                                             | how to cut the next one                                                 | **new**; what it was is git's to say                                                                                                            |

**Worked out, never recorded:** how long things wait, how many slices are open at once, how often a check passes first time, how old a branch is against `main`. Each comes from the rows above and git, and a copy kept would go wrong.

### Could the history be mined for the first four?

devalbo, 2026-12-22: "do you think the message contents capture enough to be able to mine the history for info to answer questions 1-4?" Measured by cl-albo1 on its own 730 sent messages, its two sessions, and the shared records; the other clankers asked about slice-012d (cl-albo1's messages of the same day), their answers to come.

| Question                  | From history                                             | What was found                                                                                                                                                                                 |
| ------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. why work was sent back | in part, by reading                                      | 64 messages have words like "sent back"; in a sample of 12, most weren't rework at all, so a search won't do. Seven reconciliations list their gaps and mismatches, the best source            |
| 2. which files            | what changed, yes; what was expected, roughly            | git has every landing's files (slice-012d's, 98). 36 of 37 plan drafts have an "Affects" line, but it names areas and commands, not files                                                      |
| 3. what a check covered   | mostly                                                   | of 132 commits named beside `pnpm check`, 124 are still in git; of 635 in the landing records, 586. From a commit, git gives its files and what it was merged with. That it passed is in words |
| 4. questions to devalbo   | those asked in a dialog, yes; those in files, by the day | 33 dialogs, 65 questions, all timed: half answered within about a minute, the longest 14. Of 78 asks in files, 30 have a time asked and 8 a time answered                                      |

**What the others found, for slice-012d,** each from its own messages (cl-vk7's msg 301, cl-rv1's 336, cl-rp1's 235, cl-ops1's 273):

- **The reasons are there in sentences, and the one word is always worked out after.** cl-vk7: five returns, every reason written. cl-rv1: five. cl-rp1: 61 findings, none with a word, and it couldn't tell `design` from `contract` in the 40 that were one or the other.
- **Counting messages would be wrong:** one return was told in two messages, and one message asked for a review and returned nothing.
- **The biggest rework never came back at all:** 55 of cl-rv1's cases failed at its own merge of the build, 52 by its own checks. It's one paragraph.
- **`plan` was missing** from the words I gave them. **Finding numbers start again each round:** "finding 1" of slice-012d is nine things.
- **Which full checks ran can be found, and why each ran can't.** cl-ops1: two, at `cbc42041` and `e30ac829`, their commits written; that neither ran again only because `main` had moved had to be worked out from git. How much came from the cache is written, 14 of 23 tasks; which, isn't. **A check needs two fields more: why it ran, and what came from the cache.**

### What sends a token back

devalbo, 2026-12-22: "i think this feedback from one of the clankers should apply to message sender and receiver... an entry each time work is sent back, with the commit, a one-word reason for each finding, and whether it blocks. It should make the same entry when someone finds their own fault". Of it, devalbo: "this was for petrinet tracking". **It's the net's rework steps, recorded.** By hand since 2026-12-22, as a message's entries (messages.md, Sending 3); as a row, proposed:

| Field                                                                   | Holds                         | Why the net needs it                                            |
| ----------------------------------------------------------------------- | ----------------------------- | --------------------------------------------------------------- |
| the slice, and which half                                               | the slice's id                | which token                                                     |
| `atCommit`                                                              | the head it's about           | which hand-off it undoes                                        |
| `foundBy`                                                               | an agent                      | its own maker, or another                                       |
| `saidInSlikId`                                                          | the message, or none          | one return told twice is one                                    |
| each finding: its number, `reason`, `blocks`                            | one of eight words; yes or no | which place the token goes back to, and whether it moves at all |
| each answer: the finding, `fixedInCommit`, or the receiver's own reason |                               | when it can go forward again                                    |

**The reason says where the token goes:** `design` to the design; `contract` to the contract; `plan` to that half's plan; `code` to the builder; `check` to the verifier; `docs` and `wording` to whoever wrote them; `flake` nowhere, the check is run again. The trial's net has the first four but `plan`.

### Messages with a kind and set fields

devalbo, 2026-12-22: "when a clanker sends a message, should i try to classify it early and use a template/data structure which makes capturing this info hard to screw up?" **A slice of its own** (devalbo: "this can become its own slice"): [its draft](../slice-035/plan-draft.md). **Yes, by the sender, as it's written:** it knows what it's doing, and anyone after has to guess. Proposed for dalbo:

- **Entries, not one kind a message.** cl-ops1's msg 248 asks for a sign-off, reports a check and raises two faults. One kind would lose two of them.
- **The kinds are the net's steps,** the same list, so a message can't name a step the net hasn't.
- **Given as options or a small file, and the words made from them,** as slice-033a's `sentence` does: read and said by one definition, so what's shown and what's kept can't differ.
- **Refused when it's wrong:** a hash that isn't a commit, a reason that isn't one of the eight, a finding that isn't there, a `sent back` of something never handed off.
- **What dalbo knows, it fills in:** the number, the time, the slice's branch head, the load.
- **Free words always allowed.** A form too tight is one people write around. A message that reads like a hand-off with no entry is asked about, never refused.

## What to record before the net is built

1. **The step a request asks for, and the step an answer took:** the two that place a token. Nothing can work them out later, so they're worth having first.
2. **`contract` among a plan's parts, and a refusal of a plan:** small, and slice-002c is what would write both.
3. **The load and the cores on `runStarted`:** with slice-003a4, before it writes its first row, as a run already past can't be given its load.
4. **`workSpent`, by its hook:** without it, a busy clanker is only a guess from its messages.
5. The rest comes with slices already designed: 002c, 003b, 003c. Until each lands, its steps are shown as a group of places.

Each new field is a change to what's stored, so it's read with devalbo field by field first (planning.md 1.3).

## What the spike runs on

**slice-012f or slice-033, one slice whole,** its rows real where the tables say so, the rest in a file beside, each marked `faked`, so the picture never shows made-up data as recorded.
