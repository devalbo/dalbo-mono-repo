# Building a slice

From approved implementation and verification plans to a slice's branch built, checked and signed off: the build and its checks, made
apart and at once, then brought together. By kind of work, never by clanker ([processes](README.md)). Split
out of [planning](planning.md) on 2026-12-13, where these were its steps 3.4 to 3.7 (devalbo: "yes, split it
into planning, building and merging and they should refer to each other where they couple/enter/exit").
**By hand.**

**The commands** that take these steps, and whose role each is: [commands](../commands.md#the-commands-by-process-and-role).

## Where it starts, and where it goes

- **In, from [planning](planning.md#3-brought-together):** the implementation and verification plans approved and merged into the slice's branch
  (its 3.3), or a slice too small for multiple subslices (its 1.4).
- **In again, from [merging](merging.md#3-the-candidate-slice-003c-dalbo-candidate-build):** a fix made there that changes
  what the slice or subslice does, to be signed off again (3).
- **Out, to [merging](merging.md#1-hand-off-slice-003b-dalbo-handoff):** signed off and merged into the slice's branch (4),
  ready to hand off.
- **Back, to [planning](planning.md#1-the-design):** a design found wrong, for an amendment (its 1.4).

## The flow

The steps below, drawn; each box names its step and, in parentheses,
who does it, or that [nobody's named](README.md#where-nobodys-named); a rounded end names another process. Where the two
disagree, the one that's wrong is fixed in the same change.

```mermaid
flowchart TD
  planned(["From planning: implementation and verification plans approved"]) --> fresh["1. main merged in, installed, the contract checked<br/>(builder, named by the build coordinator)"]
  fresh --> build["1. Build and its unit tests<br/>(builder)"]
  fresh --> checks["1. Integration, e2e and property tests<br/>(verifier)"]
  build -->|"the branch freed, done said unasked"| together["2. Both brought onto the reconciliation branch,<br/>reviewed, every check run<br/>(reconciler)"]
  checks -->|"marks off, done said unasked"| together
  together --> holds{"2. Does what the design says?<br/>(reconciler)"}
  holds -->|"the code is wrong"| build
  holds -->|"a check is wrong"| checks
  holds -->|"the design is wrong"| amend(["To planning: an amendment"])
  holds -->|"only a check's wording is off"| words["2. The check takes the code's words,<br/>listed for the verifier<br/>(reconciler)"]
  words --> signoff{"3. Signed off?<br/>(verifier)"}
  holds -->|"yes"| signoff
  signoff -->|"changes asked, of the code"| build
  signoff -->|"changes asked, of a check"| checks
  signoff -->|"yes"| into["4. Merged into the slice's branch<br/>(reconciler)"]
  into --> merging(["To merging: the hand-off"])
  fixed(["From merging: a fix that changes what the slice or subslice does"]) --> again{"3. Signed off again?<br/>(verifier)"}
  again -->|"yes"| merging
  again -->|"changes asked"| build
  small(["From planning: too small for multiple subslices"]) --> fresh1["1. main merged in, installed, the contract checked<br/>(builder, named by the build coordinator)"]
  fresh1 --> alone["Exceptions: built, with no reconciliation<br/>(builder; its scenarios by somebody else)"]
  alone --> merging
```

**The build as a stage** ([a slice's stages](README.md#a-slices-stages)). Its reading is [merging](merging.md) 1 and 2:

```mermaid
stateDiagram-v2
  direction LR
  [*] --> queued: approved, and handed over with no branch
  queued --> building: a builder is named and free, and the build coordinator starts it from main
  building --> waiting_reviewer: handed off at a head, its checks passed
  waiting_reviewer --> in_review: a reviewer begins
  in_review --> building: sent back, with why
  in_review --> [*]: signed off, then the landing's start
  building --> design: the design is wrong
  state "in the build queue" as queued
  state "being built" as building
  state "waiting for a reviewer" as waiting_reviewer
  state "being reviewed" as in_review
  state "back to its design" as design
```

**Builds first; the design queue only when they're blocked** (devalbo, 2026-12-23: "builds first, design queue only when they're blocked."). In order: a review, a check or a mend that a land waits on; your own build; then, blocked or between things, **the conflicts of your own branches** (devalbo, 2026-12-24: "part of queue maintenance can be to resolve conflicts in downtime"): `main` merged in and what met it resolved, by [merging](merging.md)'s rules for a conflict; then the design queue. A message asking for a design to be read waits till then.

## 1. Built, and the checks written, apart and at once

**Before the first line of it: `main` as it is now, merged into the slice's branch** (devalbo, 2026-12-24: "whenever a slice starts, it should update to current main first... i thought this could go unsaid"), or its parent's where the slice has one that's started. However new the branch is, `git merge main` is the first thing run, and it says so when there's nothing to bring in. Then `pnpm install`, since a slice that landed may have added a library, and the contract check, on what that gave. The same whenever work is taken up again after something has landed. Where slice-051 comes in with it: `pnpm imports:by-name --settle`, before any conflict is settled by hand.

**Then your retro notes, begun as you begin** (devalbo, 2026-12-29T18:38:55.032Z: "do we tell clankrs at the start of working on a slice to keep a doc for retro notes that they can update if something doesn't work as they expected or hoped it would?"; then "because we should"). Whoever starts a part of a slice, its design, build, checks or review, copies [the template](../../dalbo/system-of-record/templates/retro-note.md) to `slices/<slice>/retro-notes/by-<you>.md` on `records` before anything else of it. **Whenever something doesn't work as you expected or hoped,** a tool, a command, a page, a plan or a step, add a line then: what you expected, what happened, and what you'd have wanted. It needn't be a fault, or anyone's, and one line is enough. How it's finished: [merging](merging.md#5-close-out-the-closeout-and-the-retro) 5.1.

**What goes in a retro note is told at once, too, to whoever it touches** (devalbo, 2026-12-29, to cl-vk7, 951: "if stuff is going to become a retro note, that doesn't mean withhold it"). The note keeps it for the retro, which is where the clankers see whether they agree on it; it's never a reason to wait.

**Look back over them before each hand-off, and before you send each review** (devalbo, 2026-12-29T18:43:07.800Z: "you can add rule to guide now, but i don't want it to be mechanical yet"): was there anything since the last time that didn't go as you expected or hoped? Write it down while you still have it. **It's a habit, and nothing checks it:** no command asks, no hand-off or review waits for it, and "nothing this time" needn't be written.

**The builder ticks each box of the plan's Done when as they hand off, with its proof beside it,** in a slice with no halves too, which has no reconciler to do it: [merging](merging.md#1-hand-off-slice-003b-dalbo-handoff) 1.1 (slice-023b's were missed).

**A file in `naked-types.approved.json` that you edit at all is cleared of naked types, and its row taken off,** before the hand-off.

**A file, a function or a block that would pass its size limit is split, and nobody is asked** (devalbo, 2026-12-27: "why do you need approval to split files up? as long as the functionality is the same and code doesn't get too long, i think clankers should be able to clank"). What it does stays the same, no limit is raised, and what moved is named at the hand-off.

**Code that moves and changes does it in two commits,** one of them the move alone, so the change can be read. slice-066 cut 236 files up as they went (its retro, cl-rp1/1090).

**The real thing is tried first** (devalbo, 2026-12-31T05:40:34.092Z: "yes", cl-rp1's ask 63, 3): a step that changes what's kept, or that stands in front of another program, is run for real, by hand or by a scenario, before its smaller tests are written. In slice-062g 114 tests passed while no real command could finish a stopped write.

**Who calls a thing is looked at before anything is built for it.** A made-up git was taught two things, and one was needed (slice-040c's retro, cl-rp1/1106).

**A "can't happen" that rests on another program is tried once,** by whoever writes it. One was written over a throw in slice-057o, agreed to by reading, and it could happen (its retro, cl-rp1/1105).

**A verifier plants faults first, once the builder's tests can be read, and writes what those miss.** In slice-049c 46 tests were written to keep three (its retro, cl-rp1/1106). Where the two halves are written apart, that's at the reconciliation.

**As each step ends, the plan's list of tests is read line by line,** and each line has its test, or is said to have none yet (devalbo, 2026-12-31T05:40:34.092Z: "yes", cl-rp1's ask 63, 2). Four things that plans named had no test, and one hid a fault. [The review](reviews.md#the-review) reads the list again.

**A long run is given a copy of a commit,** and never the folder being worked in, where the next edit spoils it: twice in slice-062e, and once in slice-056 (their retros, the same).

**A plan that says its commits can be made again has its commands run once, as they're written, before the hand-off.** Slices 057g and 057h were sent back for it, both in a day (their retro, the same).

**A tool meant for every package is tried in every package before it lands.** StrykerJS stopped in every store's (slice-069a's retro, the same).

**A slice that changes hands is committed first:** whoever has it commits what's there and names the hash, and the other starts from that (cl-rp1, slice-062d's retro, 2026-12-29).

**Each step starts by reading the slice's row in the store** (devalbo, 2026-12-15, slice-003a3's retro proposal 2): `pnpm
dalbo slices`, its state and owners, as a hand-off does ([merging](merging.md#1-hand-off-slice-003b-dalbo-handoff) 1, step 0);
what isn't so goes to the user to set right before the step goes on.

**Each half starts its build from the reconciled plans** (devalbo, 2026-12-21: "before implementation/verification build starts, clankers should rebase against reconciliation branch"): before its first build commit, the builder and the
verifier each bring the reconciliation branch's head, where both plans were reconciled and approved, into its own
purpose branch, so both build from one agreed base, each with the other's plan and every amendment. Brought in by a
merge, never a rebase: this repo's rule (AGENTS.md: "never a rebase"), so no shared commit is rewritten; the head named
in the message that says the plans are reconciled. **Why:** it holds the most up-to-date contract, step sentences and the rest (devalbo,
2026-12-21: "since it would have the most up to date contracts, feature steps, etc"), where a purpose branch holds them
as they were at its own start.

**The verifier starts at the go-ahead, not at the hand-over** (devalbo, 2026-12-23, slice-031f's retro proposal 1: "Take it"): every check that needs the contract alone is written before the build is seen. **A turn that ends with work left says what's undone,** and "nothing to do" is said only after going down what's been promised, with what each waits on. Why: in slice-031f its checks waited half an hour unwritten, and devalbo asked twice.

**A renaming is written down, old and new, where a later reader finds it; older documents keep their words** (devalbo, the same retro, 3: "i don't think we should rewrite historic documents to update terms... the change should be documented and discoverable during a review/archival exercise"). The list goes in the slice's folder, and the guide's page on what was renamed links to it. Pages that say how we work now are kept right, as any docs a slice changes.

**A new check runs once over the whole repo as it is** (devalbo, 2026-12-16, slice-022c's retro proposal 1: "yes, checks
are generally good"): a check a slice adds over the repo or a push is run over everything it will meet, its result in the
design before approval and again in the record at the build, so its exclusions are measured, not listed from memory, and
its first stop isn't at a land (slice-022c's scan stopped its own land on its plan's prose).

**Whoever writes a scenario tries it on a stand-in that's wrong in just the way it's meant to catch, and its builder plants that fault as its steps are written** (cl-rp1, slice-062d's retro, 2026-12-29): six of that slice's let a fault by, and were found only at the end.

**New tests go through `static-checks.sh` before they're handed over,** the checks of their tags with them (the same retro).

**A check is trusted once it's been seen to fail on the fault it's there for** (devalbo, 2026-12-20, slice-016a's retro
proposals 1, 2, 3 and 8 as one: "is it fair to summarize those as a check should first be run against a failing test case
or be developed first against the absence of the feature (in the spirit of test driven development)?"; then, to cl-vk7's
wording, "yes, record that wording"): for a new feature, write it first and see it fail without the feature; then break
the feature in the way the check is meant to catch, and see it fail again. Do it again when what the check compares
against moves. A finding that asks for a test gives the fault to try. Both halves, from slice-016a: Done when 5's
substring match would have failed with no feature there and still passed a longer, wrong line; and the catalog's test
was sound until the catalog became the only source of the scrubber's marks, then compared it with itself.

**A mend has its test first, seen to fail before the mend is made** (devalbo, 2026-12-29, of slice-033d2's retro, cl-rp1's ask 57, 1: "yes, this is like TDD, is it not?"), wherever one can be written first. **Then whoever made it breaks each condition the mend added,** one at a time in a throwaway copy, and sees a test fail, before handing it back: that's for what the first test didn't cover. In slice-033d2 the mends went back with four conditions that no test held, which cost another round and a second whole check of 31 minutes.

**A fault on `main` that can lose data is told to the build coordinator as soon as it's found,** as something that could land by itself, and not only with the slice it was found in (devalbo, the same day, ask 57, 4: "in principle, yes"). Whether it does land by itself is settled each time, by devalbo's go. In slice-033d2 two such faults waited just under 4 hours for the whole slice.

**Whoever builds a new check switches it off once, and something has to fail** ([test design](../test-design.md)).
**On trial: a new check is run on the right code first, where it must pass, then on its fault, where it must fail** (devalbo, 2026-12-23,
slice-036's retro, cl-rp1's ask 24, 1: "we can try it, but we should record how much time it adds"). slice-036's first test of the rows' order
failed on both, so it showed nothing. For a new feature the run on the right code comes once it's built. A comparison by random tries says how
often it met what it's about. **Its time is kept:** whoever writes the check notes in their retro note what the run on the right code took,
or "not kept"; each retro adds them up, and the user decides from those whether it stays.

**On trial: faults are planted in all of a slice's new code,** each seen to fail a check and taken out, and the reviewer plants one wherever the
slice promises that faults are caught (devalbo, 2026-12-23, slice-031a's retro, cl-rp1's ask 25, 3: "take it, timed, and ideally, we're writing
tests that expect failure cases as part of normal test-writing"). So the tests of what goes wrong, each refusal and fault, are written with the
others; that's not a test marked as expected to fail, which is refused. **Its time is kept,** as above, in the retro note.

**All of them by hand: StrykerJS is out of building and reviewing for now** (devalbo, 2026-12-31T06:35:36.326Z: "yes, we need to take it out for now"). That includes the small ones it was to take over, where you think one matters. Nobody runs it till slice-069b is started ([planted faults](../planted-faults.md)).

**A clean-up plants faults too, in what it cleans, before it's handed over** (devalbo, 2026-12-28, "yes", slice-057c's retro, cl-rp1's ask 51), and not
only the review after it. By the same yes, so that none can be left in:

1. **Everything is committed first.**
2. **Faults are planted only in a throwaway copy** that nothing is ever committed from, and never in the slice's folder. **What a reviewer does with tests found missing:** [the decision guide](decision-guides/missing-tests.md). The tests can't say that one was
   left, since a fault that got past them once does so again.
3. **The hand-off names the commit it was copied from,** with nothing uncommitted in the slice's folder. The reviewer reads what the source has changed since.

**Code cleaned or moved is asked the same questions as the old** (devalbo, 2026-12-29, "yes", cl-rp1's ask 54): before the review, a script puts them to the old code and the new, side by side, wherever the code can be asked without a store or a screen. **And where code was moved, its builder looks for the old comments in the new files** (the same), since no check says that one was lost.

**Do the same for any slice's new code:** devalbo was asked of clean-ups, and the danger is the same. In `packages/shared-dalbo-folder`, `HOME` is a new
folder too, since its code works on everybody's worker record.

**The builder of a new check plants two kinds more before the hand-off:** whatever switches off each thing the check leans on, and another way of
writing each file it reads by hand (devalbo, 2026-12-26: "1 - a; 2 - a; 3 - a; 4 - a"; cl-rp1's ask 45, slice-023f's retro). Its review holds it.

**A new command starts as its catalog entry** (devalbo, 2026-12-16: "one of the benefits of all this deliberate command
construction is that unit testing/design should be easier for new commands and integration tests should be stringing
together commands (using gherkin) for "known use cases""; asked whether this is the default for new commands, "yeah").
By default, in this order:

- **Its entry** in the catalog of built commands (`packages/dalbo/src/catalog/`, slice-016a): its words, its line and
  longer words, its options and arguments, each option's mark. The design's contract for its words is this entry.
- **Its parser from the entry,** by id (`optionOf`, `flagOf`, `argumentOf`, `commandOf`). The catalog's tests then hold
  it without a test of its own: its words against the entry both ways, no word spelled elsewhere, its `--help` page,
  its line in `dalbo help`. Its unit tests are its body's. **A unit test of something read back from the store
  builds it as the store keeps it,** through the store's port, never by hand (devalbo, 2026-12-21, slice-012d's retro, cl-rp1's ask 13, 4: "yes, definitely, this is
  the point of interfaces and injecting the interface to the consumer!!!!").
- **Its scenarios, in Gherkin:** each `When` the new command, its `Given`s driving to the state it's tested in through
  dalbo's own commands, as a known use case reaches it ([Gherkin](../gherkin.md), rule 12).

**Integration tests are scenarios, not TypeScript** (devalbo, 2026-12-16: "i'd rather avoid typescript based integration
tests... those can be abused more easily, IMO"): a new command's integration tests are its features' scenarios, read by
those deciding what dalbo does and held to the Gherkin guide's rules; a test in `tests/integration/` is for what a
scenario can't say (the binary's own exit, a store's files), and its plan says why.

The build and its unit tests by the builder, on `<slice>.implementation` (the slice's branch holding the design and
the contract alone, [planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once) 2, from the
slice after slice-012c); the integration, e2e and property tests
by the verifier, on the verification branch ([planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once) 2.1).

**Apart till each says done, the contract talked over** (devalbo, 2026-12-14: "clankers should not communicate details of their planning with their opposite (verifier vs implementer) until the design is complete on their own side. questions about contract ARE allowed and encouraged, however!"). As in planning: neither tells the other how it's
building its half, nor reads the other's branch, before its own done; a question about the contract (a port, a kind,
a command's words, what a scenario may rely on) is welcome at any time, through the user, as the contract, and its
answer goes to both, and into the design when it changes it. **Why:** checks written against the build test what
was built; written against the contract, they test what was asked, so where the two meet is the slice's evidence.

**What the build comes to rest on, and the plan hadn't, is a row in the hand-off** (devalbo, 2026-12-28, "yes"): what it relies on of a library or a tool, the source's
own words, where, and what's done by it, as the plan's table "What it rests on". What was only tried has a test.

**The verifier tries its checks on a small stand-in written from the contract,** before its hand-off (devalbo, 2026-12-22,
slice-012's retro proposal 2: "Take it (Recommended)"): enough code to run each check, made from the contract and never
from the build, and never handed over. In slice-012f's last part it was done, and every check passed on the real build
the first time.

**Try what you're writing with `pnpm dalbo:dev`** (slice-045d): your worktree's source, on a store of its own. `pnpm dalbo` there is your own source on the shared store, unless the built one is switched on for you: don't try with it. `dalbo:dev` writes to real git all the same: try `slice start` in a scratch clone.

**A prototype, a trial by hand or a rehearsal says what it doesn't try** (devalbo, 2026-12-23, slice-033's retro, cl-rp1's ask 23, 5: "Take it (Recommended)"), in the message or page that gives its result: what was left out, and what real use has that it hadn't. slice-033's prototype only read, so a new author's first write failed 24 times of 24 on the build; its rehearsal had no land in it, so `slices` came back different at the sitting.

**What each half runs before it's handed off is the quick run,** and it has every static check in it: types, lint, format, sizes and the rest (devalbo,
2026-12-23, slice-031a's retro, cl-rp1's ask 25, 4: "static checks should be part of the quick run, which is really what should be run at
non-candidate handoffs by default"; asked which, "All but joined"). A small fix, the same. **A slice with no halves, and a joined one, runs what [merging](merging.md#1-hand-off-slice-003b-dalbo-handoff) 1 lists,** with a whole `pnpm check` only where someone else would lose work by its being broken (devalbo, 2026-12-29). **Two halves joined for a landing have one full check,** which serves
for the candidate too where the code is identical ([merging](merging.md#1-hand-off-slice-003b-dalbo-handoff) 1). **The message says which ran. Go by the exit code, not by a word in the output:** a message's text can have `STORE_LOCKED` in it (slice-033d1).

**Where the plan says "every", the builder runs its search again,** before the hand-off, and goes down what it finds ([planning](planning.md#1-the-design); devalbo, 2026-12-29, ask 57, 2).

**The tests a plan says its change reaches are run before the hand-off, by name, and not the slice's own scenarios alone** (cl-albo1, 2026-12-24, from slice-048: its first two candidates failed on `view.feature`'s ROAD-06, which the plan named and nobody opened, and on `commandsRecorded.test.ts`). A plan's Validation lists them by file.

**What a hand-over needs is written before it** (devalbo, 2026-12-24, slices 040 and 023g's retros: "it seems obvious that if instructions are needed for a handover, they should be written _before_ the handover"): the guide's words for the slice, for one, are in its plan by then, and cl-albo1 copies them in as it lands.

**A hand-off that makes a smell count worse isn't made** (devalbo, 2026-12-24, slices 040 and 023g's retros: "yes, stuff should fail handoff if they make smells worse"), the code's or the checks'. **Checks written ahead of the code** pass the lint, the format and the secrets scan before they're handed over, by hand where they're files on `records`; and `code-smells` once slice-023a is on `main`, tried with the checks in the folder they're for. For the code, `pnpm check` holds it from then.

**Done is said, never asked for** (devalbo, 2026-12-13: "if they think they're done their work, they should
ping the reconciler... we need to make that explicit in the process"): each tells the reconciler at once,
through the user, `<from> → <reconciler> @ <time> UTC [msg N]: done, <branch> at <full head>; what ran
there (<its summary line>); <what's open, or nothing>`. **It's an attestation,** the message and the record one
act: the builder that its build is good at that commit, the verifier that its checks are (devalbo, 2026-12-13:
"the message alerting them the work is ready should be the same as the attestation"). A commit after that head
is a new one. Before saying it (both: devalbo, 2026-12-13, asked of it: "yeah"):

- **The builder** frees the slice's branch from its worktree, `git switch --detach`, nothing uncommitted: a
  branch is checked out in one place, and the reconciler merges into it at 4. The builder takes it up again
  if the code comes back.
- **The verifier's checks carry no mark while they wait on the code** (devalbo, 2026-12-21: "i don't know that it makes sense to mark tests to fail until merged"; "we know they're going to fail until reconciliation is complete"; "process docs should be updated with this as well"): they
  fail on the verification branch until the halves are reconciled, and a check run there with them. That's expected,
  and the done message says so, naming each check failing and the part of the design it waits on, never a summary
  line alone. Once the build is merged in, one that still fails is named, with why,
  never marked as expected to fail: the check refuses it (slice-031a).

**No code or test relies on an order it didn't ask for** (devalbo, 2026-12-21, slice-012e's retro, cl-rp1's ask 14, 3): "hoping for a certain sorting is bad
news". Where order matters, sort by a key of the rows' own; where it doesn't, compare without order ([Gherkin rule
16](../gherkin.md)).

**A full check, `pnpm daily` and `pnpm stress` each need their worktree left alone till they end, and no other whole check or stress run beside the last two, as it could fail a case** (devalbo, 2026-12-21, slice-012e's retro, cl-rp1's ask 14, 4): no edit, checkout or format in the
worktree while `pnpm check:all` or `pnpm check` runs there; a change mid-run makes its result say nothing about either state.

**A hand-off names its runs, from `dalbo runs --commit`** (slice-003a4). One that was stopped by hand shows there as failed, so the hand-off says that too.

**A slice that changes the stress tests makes a short run of them before its hand-off,** every case, a try or two each; the next daily makes the whole one, and is set beside the last (devalbo, 2026-12-28: "can't we take advantage of the next time the stress tests are run rather than monopolize workers in the normal course of development"). One that mends a fault only a stress case shows still runs that case.

**A new command goes in the usage text too,** `docs/dalbo/features/texts/usage.txt`: `common.feature` run by itself says so before a whole check does (slice-039's retro, cl-rv1's).

## 2. Brought together

**The reconciler merges the halves; the verifier signs off after** (devalbo, 2026-12-20, slice-024's retro proposal 6,
cl-rv1's: written in the verification template's rule 9 and section 1, and kept): a verifier's sign-off before the merge
is of its half alone, and is asked again at the reconciled head.

By the reconciler, on the reconciliation branch, its git writes its own
([planning](planning.md#3-brought-together)), when both have said done; with one in, it says who it waits on. **It gives
the parts' states as each half says done** (devalbo, 2026-12-21, slice-012e's retro, cl-rp1's ask 14, 6): which parts are in, which merged, which wait, in its
message and in `landing.md`.

1. Both merged onto the reconciliation branch, and what came in reviewed: each as it says done and whenever it moves, and
   both in one merge once both have, as in [planning](planning.md#3-brought-together) 3 (devalbo, 2026-12-14: "actively merge in
   the implementation and verification branches together/in parallel").
   **The faults each check names are planted on the real build here,** one at a time, each seen to fail its check and then taken out (devalbo, 2026-12-23, slice-033's retro, cl-rp1's ask 23, 4: "Take it (Recommended)"), not first at the sign-off.
   **Before the joined halves' full check, each half's newest commit is looked for, and the slice's own scenarios are run alone** (devalbo, the same day, 8: "i'm inclined to say yes, but "good faith" implementation required, not just wait for the answers in the commit"). Each half is finished on its own first, from the contract; the other's commit is looked for only to join them, never to build from its answers.
2. `pnpm check:all`, every test on every store set, the result held against the design, and what ran and what came back
   recorded in `reconciliation.md`. **The reconciler's own runs are the first and the last** (devalbo, 2026-12-21, after
   slice-012d's reconciler ran it at five heads, its runs adding to the load that timed tests out: "yes, you should do
   first and last reconciliation run, but you can rely on other clankers to report their run results in between"):
   the first once both halves are merged, the last at the head it hands off; between, a half's reworked head is held
   by the run its done names, recorded as theirs. **The last run is the candidate's:** the build's reconciler is the scribe, cl-ops1, on trial (devalbo,
   2026-12-21: "should you do check or let the candidate run do it?", "i don't need you tied up", then "yes, let's try
   cl-ops1 running reconciliation for now"); it merges `main` into the reconciliation branch, and its `pnpm check:all` there
   is the reconciliation's last run and the candidate's, once ([roles](roles.md#reconciler)). **The docs held against it too** (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work"): the command catalog, each command
   built, changed or replaced, and the data pages, README and features; one left behind goes back to the builder as
   code does.
3. Where it isn't what the design says, the code goes back to the builder or the check to the verifier, and
   done is said again. **Each is reworked on its own branch** (devalbo, 2026-12-20: "the implementation and
   verification branches are there for rework if necessary"; asked whether the reconciliation branch should land in
   place of the slice's branch, "Keep the slice's branch"): the builder on the implementation's, the verifier on the
   verification's, never with the other half merged in there; the reconciler merges the reworked head onto the
   reconciliation branch again. **A final, minor change is the reconciler's own** (devalbo, the same day: "i'd be OK with reconciler doing final,
   minor changes and just asking implementer/verifier to review changes rather than do extra coordination effort"): a
   merge conflict between the halves, a step renamed, a mark taken off, a wording, **and a check's fault whose fix keeps
   its meaning, however many there are** (devalbo, 2026-12-21, slice-012c's retro proposal 4: "Take it"; slice-012c's
   G1 to G9, nine, each reviewed by the verifier as it would have fixed them); made on the reconciliation branch,
   each listed in `reconciliation.md`, and the builder and verifier each asked to review the changes to their half
   rather than redo them. What changes behaviour, or the design, still goes back as above. **The reviews are asked while the checks
   run** (devalbo, the same day: "you can get feedback from other clankers while checks are running, too, so if checks
   are good and changes approved, merge can go quicker"): the reconciler commits, asks, and runs `pnpm check:all` at once. Where it's the design that's wrong, it goes to the [slice owner](roles.md#slice-owner), who gets an amendment agreed
   ([planning](planning.md#1-the-design) 1.4), which may move it out to another slice or subslice (planning 3.2).
   **A rule worded "only X" gets a test that puts something other than X there,** and **a check of what keeps a value is
   generated over every place the code declares,** never hand-listed (devalbo, 2026-12-16, at the interview on the unanswered items, slice-012a's retro proposals 2 and 3: "Take
   both"; slice-012a's leak was a place no hand-written list named).
4. **A doubt about coverage becomes a test case, never a run by hand,** in a contract and at every review too, not only here (devalbo, 2026-12-23, slice-031b's retro proposal 2: "ok"): a reviewer who tries something by hand asks for the test (devalbo, 2026-12-15, after cl-albo1 put secrets
   into slice-012a's merged build by hand, duplicating the tests that already held them: "why are you doing hand probes if
   it's just duplicative?"; then "test review like this should lead to test cases, not just speculative one off tests"):
   the reconciler reads the checks for whether they reach each place the design names, a value kept, a field, a form, and
   where one doesn't, names the case, and the verifier adds it to its checks, where `pnpm check` holds it from then on. A
   case already covered is said so, with the test that covers it, **and may still be added at another level** (devalbo:
   "it's OK to have extra test coverage and some duplication at different levels... it's a multi-layer defensive
   strategy"): a unit test, a property test, an integration test and a scenario each catch what the others miss, so a
   case held at one is worth holding at another where it guards something different. What's never kept is a run by hand,
   which holds nothing after it. Unit coverage says every line was reached; whether the parts behave together is the integration tests', so
   the reconciler reads them hardest (devalbo: "integration is where the real interactions can get interesting";
   [concepts](../concepts.md#the-kinds-of-test-and-coverage), "What each kind is for"). **A case tried by hand is converted, not thrown away** (devalbo: "the intention behind the hand cases was good, but
   they are easy enough to convert to integration/regression cases once they've been developed, so let's do that!"):
   each becomes an integration case, the verifier's, so what was worked out is held after. **And the count of tests is
   watched:** "too many tests can be a later analysis problem and maybe lead to a review and/or rethink of the
   system/code architecture", so a slice whose tests grow much faster than its code is a smell the dailies note, a sign
   the design may want a rethink (item 118's view of what's grown).
5. **A check that fails only on wording,** the behaviour being the design's, takes the code's words, fixed by
   the reconciler on its branch and listed for the verifier; it isn't a round ([P42](../practices.md)).

**A hole in the existing tests noticed while building** is a decision of its own, the slice owner's or who it goes up to, as in
[planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once) 2.1. It holds the slice only if
they say so.

**In a slice built in halves, the builder reviews the verification once its own half is handed off** (devalbo,
2026-12-20, through cl-rv1's msg 225: "it seems like vk7 is doing some level of checks/assessment on code changes
itself, so it should review your verifications using that context and info"): from what its build's checks know,
where the verification guesses the build's names, which would pass on its build for the wrong reason, and
cases one half holds that the other misses; findings to the reconciler, by case, the verifier taking each in. Never
before its hand-off, so the halves stay apart till then (planning.md 2).

## 3. Signed off

**A first round with only small findings starts the landing review** (devalbo, 2026-12-21, after slice-012d's landing review was first asked at its hand-off: "i feel like we could have rp1 reviewing a little earlier, once we knew we were settling down on reconciliation fixes"; then "yes" to these words): the reconciler tells the plan reviewer the
head it's at, and the plan reviewer reads from there ([merging](merging.md#2-review-slice-003b-dalbo-review) 2).

By the verifier, at the reconciliation branch's head: a second attestation, of what was brought together, since
"work might be done in reconciliation that should be checked for alignment by verifier" (devalbo, 2026-12-13).
It reads what the reconciler changed, and that the result still does what the design says. Changes asked go back to 1, to whoever's they are, and
through 2 again. **A fix made while [merging](merging.md#3-the-candidate-slice-003c-dalbo-candidate-build)** that changes what
the slice or subslice does is signed off again, at the fixed head of the slice's branch, before its new hand-off.

## 4. Merged into the slice's branch

By the reconciler (devalbo, 2026-12-13: "actually, the reconciler should "do" the merge, but be notified by
implementor and verifier"). Then it decides whether the slice is done enough to land, and hands it off:
[merging](merging.md#1-hand-off-slice-003b-dalbo-handoff) 1, written there and only there.

## Exceptions

**A slice too small for multiple subslices** ([planning](planning.md#exceptions)) has no reconciliation: built by its
builder on the slice's branch, and handed off by its builder
([merging](merging.md#1-hand-off-slice-003b-dalbo-handoff)).

## Smells

**A branch that can't be checked out in the worktree whose turn it is,** because the hand-off before it
was janky: a [process smell](../concepts.md#smell-and-its-types), or someone's understanding of the
process needs bringing up to date (devalbo, 2026-12-13: "if a branch can't be checked out into "correct"
worktree because handoff is janked, that's a process smell or someone might need their process
understanding updated"). It isn't worked around: whoever meets it says so, names the hand-off it came
from, and the hand-off, or the process's words, is put right.
