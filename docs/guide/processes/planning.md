# Planning a slice

From an idea, and what done means for it, to a plan approved whole, ready to build: its design first,
then its implementation and its verification, written apart and at once, then brought together
(devalbo, 2026-12-12: "i guess with independent implementation and verification, each of those
sets of changes could be done on their own branches"; then "we should define process first, then
refer clankers to it, then integrate it into dev process rather than ad hoc"). By kind of work,
never by clanker ([processes](README.md)). **By hand,** with `slice start`, built, for the
branches.

A plan has three parts ([concepts: plan, and its parts](../concepts.md#plan-and-its-parts)), **one
file each** (formats.md's answer 3, "One file per part", each approved by its own blob; devalbo,
2026-12-12: "i'm good with different subplan files"), from the templates in
`docs/dalbo/system-of-record/templates/`: its **design** (Goal, Done when, Design and contracts),
its **implementation** (the steps that build it), and its **verification** (what shows it holds),
in `docs/dalbo/system-of-record/slices/<slice>/` as `design.md`, `implementation.md`,
`verification.md`. Each has one writer; the user approves the design before the other two
are written. A slice planned before this, with one plan file (slice-003a1), keeps its design and
story there and takes the other two as files of their own.

**Planned to land at good enough** ([P42](../practices.md), devalbo, 2026-12-13): the design settles
what's dear to change later, a fact's fields, what's written to disk, what could lose facts, and leaves
the rest to the build. A design question that's neither goes to the backlog, not to another round.

**The commands** that take these steps, and whose role each is: [commands](../commands.md#the-commands-by-process-and-role).

## Where it starts, and where it goes

- **In:** an idea, from anybody; a slice taken off the backlog, its definition of done agreed; or, from [building](building.md#2-brought-together), a design found
  wrong as it's built, back to 1.4 for an amendment.
- **How big: "how simple is it to verify?"** (devalbo, 2026-12-23: "unrelated tasks in a slice complicate verification, so prefer lots of smaller pieces and organize them up later"). **What belongs together is one change in how the work goes, checked together,** wherever in the repo it is: "coherent/related verifications in the same parts of the work process, not necessarily repo... updating agent/process docs because of a change in behavior is part of same "change set" or release notes you'd want to send" (devalbo, the same day).
  - **The test: would it be one note to those it touches?** The code, its tests, `AGENTS.md`, the guide and the catalog for one change in behaviour are one slice, and splitting them off is as wrong as adding something else.
  - **What would be a note of its own is a slice of its own,** never carried because this one lands next. The pieces are grouped after, under a parent slice.
  - **A parent has the goal, in words somebody could be told; each distinct thing to check is a subslice of it.** A small fix that tags along is one too, never a line in another's plan: "fixing nits to tagalong is understandable, but they should probably be denoted as a subslice to show it's a distinct thing to check/consider/reason about" (devalbo, 2026-12-23).
  - **A part that's signed off apart is a subslice, with an id, and is always called by it:** never "slice-042's first part" (devalbo, 2026-12-23: "i'd rather be explicit about a subslice"). They're made once the design is agreed, and before it's approved (1.4).
  - **Work that goes two ways from one slice: "can the parent be done without it?"** (devalbo's question; devalbo, 2026-12-31T05:40:34.092Z: "a", cl-rp1's ask 63, 6). If it can, it's a subslice. If it can't, the boxes of Done when that need it move to the subslice, or it isn't split.
- **Out, to another slice or subslice:** a design question too big to settle here (3.2), planned on its own.
- **Out, to [building](building.md):** the implementation and verification plans approved and merged into the slice's branch (3.3). A slice too
  small for multiple subslices goes there from 1.4 ([Exceptions](#exceptions)).

## The flow

The steps below, drawn; each box names its step and, in parentheses,
who does it, or that [nobody's named](README.md#where-nobodys-named); a rounded end names another process. Where the two
disagree, the one that's wrong is fixed in the same change (devalbo, 2026-12-13: "this process flow should
really be included as a mermaid diagram and make sure the text and the flows agree").

```mermaid
flowchart TD
  said(["An idea, from anybody"]) --> defined["0.1 What done means, drafted from the user's words<br/>(user, helped by the design coordinator)"]
  defined --> agreed{"0.2 Is that what done means?<br/>(user)"}
  agreed -->|"not yet"| defined
  agreed -->|"put off, or dropped"| off(["The backlog, or dropped"])
  agreed -->|"yes"| backlog(["Added, and waiting in the backlog"])
  backlog --> taken["1.1 Taken up: its design's owner named, its draft on records<br/>(design coordinator)"]
  taken --> design["1.2 Interviewed and designed<br/>(planner)"]
  design -->|"what done means has to change"| defined
  design --> reviewed["1.3 Design reviewed<br/>(plan reviewer)"]
  reviewed --> contract["1.4 Contract written, and agreed by its readers<br/>(planner)"]
  contract --> phases["1.4 Each phase tied to a subslice,<br/>or a step of one<br/>(planner)"]
  phases --> approved{"1.4 Approved?<br/>(user)"}
  reviewed -->|"too small for multiple subslices: no contract"| approved
  back(["From building: the design is wrong"]) -->|"an amendment"| approved
  approved -->|"no"| design
  approved -->|"yes"| queued["1.5 Handed to the build queue, with no branch<br/>(design coordinator)"]
  queued -->|"a builder is free"| started["1.6 The build's start: a branch from main as it is<br/>(build coordinator, at the user's go)"]
  started -->|"too small for multiple subslices"| small(["To building, with no reconciliation"])
  started --> sweep["2. Docs swept: notes since approval,<br/>taken in or left with why<br/>(slice owner)"]
  sweep --> align{"2.1 Aligned with the code at hand:<br/>soul, capability, understanding?<br/>(builder)"}
  align -->|"no: a gap named"| gap["2.1 Gap closed, or another builder named<br/>(slice owner, or who it goes up to)"]
  gap --> align
  align -->|"yes"| impl["2.1 Implementation plan written<br/>(builder)"]
  sweep --> analysis["2.1 Analysis: what existing tests cover,<br/>what's new, and where to test it<br/>(verifier)"]
  analysis -->|"a hole in the existing tests"| hole{"2.1 What to do about the hole?<br/>(slice owner, or who it goes up to)"}
  hole -->|"covered here, or left, with why"| ver
  hole -->|"covered on its own"| elsewhere
  analysis --> ver["2.1 Verification plan written<br/>(verifier)"]
  impl -->|"handed off, 2.3"| merged["3.1 Implementation and verification plans merged onto the reconciliation branch<br/>(reconciler)"]
  ver -->|"handed off, first or at once, 2.3"| merged
  merged --> rows{"3.2 Every row matches?<br/>(reconciler)"}
  rows -->|"gap or mismatch: to its writer, in rounds"| rows
  rows -->|"two rounds unsettled, or a gap in the design"| question{"3.2 Design question: answered here?<br/>(slice owner, or who it goes up to)"}
  question -->|"yes: the design amended"| rows
  question -->|"no: moved out, the design amended to say where"| rows
  question -->|"what's moved out"| elsewhere(["Another slice or subslice, planned on its own,<br/>or the backlog"])
  rows -->|"yes"| crossed{"3.3 Each approves the other's plan?<br/>(builder and verifier)"}
  crossed -->|"changes asked"| rows
  crossed -->|"yes"| into["3.3 Merged into the slice's branch<br/>(reconciler)"]
  into --> building(["To building"])
```

**The idea as a stage** ([a slice's stages](README.md#a-slices-stages)), 0:

```mermaid
stateDiagram-v2
  direction LR
  [*] --> said: anybody says it
  said --> defining: the user takes it up
  defining --> waiting_yes: the three questions answered
  waiting_yes --> defining: changes asked
  waiting_yes --> [*]: agreed
  said --> put_off: not now
  waiting_yes --> put_off: not now
  put_off --> defining: taken up again
  said --> dropped
  waiting_yes --> dropped
  dropped --> [*]
  state "being defined" as defining
  state "waiting for the user's yes" as waiting_yes
  state "put off" as put_off
```

**The design as a stage** ([a slice's stages](README.md#a-slices-stages)), 1.1 to 1.5, its hand-over:

```mermaid
stateDiagram-v2
  direction LR
  [*] --> waiting: what done means is agreed
  waiting --> drafting: taken up by the planner
  drafting --> waiting_readers: contract checked, handed to its readers
  waiting_readers --> being_read: a reader begins
  being_read --> drafting: sent back, with why
  being_read --> waiting_approval: every reader's yes
  waiting_approval --> drafting: changes asked
  waiting_approval --> [*]: approved, and handed to the build queue
  state "waiting for a planner" as waiting
  state "waiting for its readers" as waiting_readers
  state "being read" as being_read
  state "waiting for the user's approval" as waiting_approval
```

A design found wrong as it's built comes back in at `drafting`.

## 0. The idea

**One question: what's the definition of done?** (devalbo, 2026-12-26). **The user owns this stage; the design coordinator helps administer and track it** (devalbo, the same day: "and me, devalbo, i owns the idea phase, but you help me administer and track it").

1. **Drafted from the user's words,** kept whole and dated, on [its template](../../dalbo/system-of-record/templates/idea.md): what somebody can do then that they can't now; how we'd see that it's so; and what isn't part of it. In words anybody can read, a page at most. What's missing is asked, one question at a time. **No design in it:** no contract, no plan, no code, and nobody is assigned anything.
2. **Agreed by the user, and by nobody for them.** Then it's a slice, added to dalbo if it isn't yet, and waits in the backlog or its design starts. Or it's put off, or dropped, with why.

**The list of them, and where each stands, is [ideas.md](../../dalbo/system-of-record/ideas.md).** An idea said in the middle of something else goes on it in the same turn.

**What's agreed is held to.** The design turns it into the plan's "Done when", each box one that can be checked, and says where a line of it isn't there. A change to the definition is the user's, whenever it comes, and is kept with why. The closeout says whether what was agreed is so, and not only whether the boxes are ticked.

**Still asked of the user:** whether a small fix, or a day's clearing, needs a yes of its own, or has its definition in one line, agreed with the design. A slice designed before 2026-12-26 isn't sent back for one.

## 1. The design

**The listed files a slice will edit are counted as it's planned,** with their naked types, since each comes down to none: it's work, and can be more than the change itself.

**A plan names the areas of code it will change, and what those reach** (devalbo, 2026-12-24: "yes, step 1 with next plans"), a few lines under its design: **Changes,** each package, and within `dalbo` each folder of `src/`; **Reaches,** what uses those and could be changed by it, or "nothing outside"; **Crosses,** each slice under way that names the same area. The review holds the change to them.

**A plan that changes what a command leaves behind, or says, names the stress cases that expect it, and they're run once before its hand-off.** No landing runs them: slice-062g ended what STRESS-04 expected, and the daily found it a landing later (cl-ops1/1746).

**What a plan leaves for later has its slice's name, or says that it has none.** A clean-up left 16 throws to "another design", and there was no such design (slice-057f's retro, cl-rp1/1106).

**A plan that clears a lint rule says first which places need a contract changed,** since those are questions for devalbo. slice-057o's was left for the build, and held the landing (its retro, cl-rp1/1105).

**It says too what's added, what's reworked and what's taken out,** the tests that go with it among them (devalbo, 2026-12-26: "decisions about adding code vs deleting/reworking should be handled in design (at least the bulk of the changes); if it's a surprise at implementation, that's a design/review smell"): **Adds, Reworks, Takes out,** a line each, "nothing" where there's none. The bulk of it, not every line. **Where a test's case goes, the plan names the test that still holds it** (slice-040c's retro, cl-rp1/1106).

**And which pages of the guide it changes, by name, with their words written beside the plan,** in `slices/slice-031/for-the-landing.md`, or that it changes none. A plan that adds a check has a line in the concepts to write. Slices 047c, 023f and 031h2 all landed on 2026-12-26 with a page not written, and one of the plans had named none (cl-rp1/641, 649, 653). The design's reviewer asks what's missing from Takes out: what the new thing replaces, and the tests of that. The build's hand-off is read against it ([merging](merging.md) 1), and what's a surprise there is a [process smell](../concepts.md#smell-and-its-types).

**A plan that adds a setting says what its value is to be in this repo, and who asks devalbo for it before the land** (devalbo, 2026-12-26: "1 - a; 2 - a; 3 - a; 4 - a"; cl-rp1's ask 44, slice-044's retro).

**What a new check finds is cleared by a slice right after it, and never left to the backlog** (devalbo, 2026-12-24: "we should work through it while we're bring over the checks functionality"). It's done when the check finds nothing, no other check is impacted, and `pnpm check` holds it. Where it can, it lands with the check.

**A new rule of devalbo's that doesn't say how it's held is asked about, before anything is designed:** "should a check fail on this, or do reviews catch it?" (devalbo, 2026-12-24: "i'm fine with being asked about stuff forgotten (e.g. should there be check or should reviews catch this)").

**A plan is read against `main` on the day it starts,** its source, tests and callers, by the build coordinator as it hands the slice to its builder; what's out of date comes to the planner before the start (devalbo, the same day; [roles](roles.md)).

1. **Taken up,** once the user has agreed what done means (0). **Whoever writes or reviews a design begins `retro-notes/by-<you>.md` first,** as [building](building.md) 1 has it, and a message that asks for a design's review says so, as a build's start does (devalbo, 2026-12-30, through cl-rp1/1082: "the missing reminder to create the retro note should go into the retro"). It's in dalbo with no owner (`slice add`, and no `--owner`), since nothing is assigned until its design is complete
   (devalbo, 2026-12-26: "we shouldn't be assigning ANYTHING until design is complete"); its owner there is set once it is. Its draft is made from the
   template in its folder on `records`, `docs/dalbo/system-of-record/slices/<slice>/`. No branch yet: that's the build's start, 6.
   - **A subslice for work found on the way is added by the planner, unasked** (devalbo, 2026-12-29T22:33:11.915Z: "if you need to create subslices because of discovered work, do so, just link it back to the source slice and reference/decision docs and messages"). Its page in its folder links the slice it came from, the documents and asks that decided it, and the messages, by number; the user is told. New work that isn't part of a slice already agreed is an idea still, and theirs (0).
2. **Interviewed and designed** by the planner, in that draft: every answer that decides it
   a row in its Interview, quoted and dated; the concept sweep run
   ([reviews](reviews.md#before-its-asked)). **A word that counts says per what** (devalbo, 2026-12-15, taking
   slice-003a3's retro proposal 3: "this can't hurt"): "once a command", "each write", "per read", never "once" alone;
   slice-003a3's Design 3 said a torn line "once a read", and one `slices` said it four times.
   **Where, how and when data persists is decided at design** (devalbo, 2026-12-21: "as a general rule, where/how/when data persists (if there aren't established patterns already) are some of the most important decisions to handle in DESIGN PHASE... once patterns are there, builder should leverage those, but shouldn't be pioneering new methods without design feedback"): each new thing kept (a file, a row kind,
   a config, a log, a page) says where it lives, in what form, under which schema, written when and by whom, read
   when, and committed or not; where the repo already has a pattern for it, the design names the pattern and the
   builder follows it; a new way of persisting, found needed at the build, goes back to the design as a question,
   never pioneered in the code. slice-012f's feature flag was left "the builder's" and put back.
   **What the builder will know better is left to the builder** (devalbo, 2026-12-30T22:04Z: "do you need to plan all these fixes or should you let the implementer make some of the decisions?"; "since that's where/when the research will be most timely and useful"): before looking into a question, the planner asks who will know most when it has to be answered. Contracts, what's kept and what done means are the design's; how each fix or piece of code is made is the builder's. The plan then names the question, what the builder may not decide alone, and any leads, marked as not tried.
   **A feature flag's design says what ends it,** and what goes with it then, the code, tests and docs of the way not taken; taking it out is a Done when line, or a backlog item where that comes after the slice. The daily asks of each one whether it can go ([dailies](dailies.md), part 23; devalbo, 2026-12-23).
   **A design that changes many files says what's there when it's killed partway, and what running it again does.** Nor had the codemod `move`'s design a word on two at once (slice-064b's retro, cl-rp1/1106).
   **A design that prints something lists every name it prints, once,** so one job hasn't three names. **And a number about a command is tried on a `dalbo cmd` block too,** whose lines share one process (slice-033d3's retro, the same).
   **A plan that says "nothing uses this any more" says what will keep it so,** or why nothing does (devalbo, 2026-12-29, "yes", cl-rp1's ask 54).
   **The design names each check's kind** (devalbo, 2026-12-20, slice-024's retro proposal 5, cl-rv1's): for each case
   the verification will hold, whether it's a scenario, a unit test, a property test or by hand, before the verifier
   builds, **and one by hand says why it can't be a test** (devalbo, 2026-12-23, slice-031b's retro proposal 2: "ok"); slice-024's `--row` cases were "a scenario each" for a bin no scenario could run, and the runner had to grow.
   **A shared test runner widened is the verifier's, by the contract** (devalbo, 2026-12-20, slice-024's retro proposal
   7, cl-rv1's): where both halves' cases need a step the runner lacks, the verifier writes it, as its scenarios are its
   own, and the build's scenarios use its steps, named in the contract; slice-024's halves each widened it their own
   way, two run steps and two stand-in gits to reconcile.
   **Its step sentences are contract, its code isn't** (cl-vk7, 2026-12-20, msg 200, finding rule 7 against "apart": to
   use the verifier's steps, the builder has to know what they say): the reconciler passes the builder each step's
   words and what it takes, never its code or the scenarios that use it; a step the verifier adds or rewords is said to
   the reconciler and passed on.
   **And what it waits on, asked as early as it's known** (devalbo, 2026-12-15: "whenever we start a slice or planning via
   interview, we should try to track it ASAP"): each slice it needs, and each blocker, to monitor or to be triggered, with
   how it's known cleared ([concepts](../concepts.md#slice), "Why a slice can't start"). Written in the plan's "Waits on",
   under its State line, and in the roadmap's "Needs first"; asked again at `slice start`, and said there if anything's
   still waiting.
   **A design that names a secret says where it's kept, everywhere a command's words can put it** (devalbo, 2026-12-15,
   taking slice-012b's retro proposals 1 and 2, interviewed by cl-ops1, msg 115: "yes, at least for now... and maybe
   command catalog should put this info as doc/help text for each command where there's a reasonable risk of a secret
   being used, and temper this all with your suggestion and best practices"): for a command read and one not; before and
   after `--`; as `--x v` and `--x=v`. What the record keeps is only what's known safe (slice-012a's A2), and the property
   test puts the secret on either side of `--`, alone and with `=`. The catalog says, for each command a secret could
   reach, which options take one and what's kept (backlog item 112).
3. **Reviewed:** the design alone, by the plan reviewer, then as the user wishes, a fresh
   reader walking the user through it ([reviews](reviews.md)).
   **A check the design adds over the repo or a push is run once over the whole repo as it is,** its result, and so its
   exclusions, in the design before approval ([building](building.md) 1; devalbo, 2026-12-16, slice-022c's retro proposal
   1: "yes, checks are generally good"); slice-022c's scan, designed from a list, stopped its own land on its plan.
   **A ratchet or an approved list says what makes it well formed:** each key once, what a shrink does, what a row that
   matches nothing does, the design review asking each by name (devalbo, 2026-12-16, at the interview on the unanswered items, slice-017's retro proposal 1: "Take it"; slice-017's
   two amendments at its landing were these).
   **An answer given while a build waits goes to the plan reviewer in the same turn as to the builder** (devalbo,
   2026-12-21, slice-012c's retro proposal 1: "Routing + item"): whoever takes it, the slice owner or the maintainer,
   sends it to both at once, so the reviewer reads the design as changed before it's built; slice-012c's R7 and R10 to
   R12, and slice-030's Design 2, each reached the builder first. Backlog item 176 has `dalbo handoff` flag one missed.
   **An amendment that keeps something the design withheld goes back to the design reviewer,** and is named to the leak
   test's author, before it's built (devalbo, 2026-12-16, at the interview on the unanswered items, slice-012a's retro proposal 1: "Take it"; slice-012a's leak came from one).
   **A speed-up is given as a number only after a rough run, timed by the clock.** Untried, it's a range, called a guess, with the reason it rests on (devalbo, 2026-12-23, slice-031d's retro, 1: "for a range/guess, give a reason/justification for estimate to verify against"). What's measured after is held against that reason, and not the number alone.
   **A count the plan leans on is taken again the day its slice starts** (devalbo, 2026-12-23, slice-031b's retro proposal 4: "yes"),
   on the code it starts from: slice-031b's imports to turn round were 23 when drafted, and 44.
   **A slice that adds a package, or a dependency from outside, says in its plan what each checkout runs after the merge** (devalbo, 2026-12-23, slice-031b's retro
   proposal 3: "yes, and dependencies added should be approved by someone other than builder as well"): the install, in the main checkout and in
   every worktree that merges it in. **Each dependency it adds, one between our own packages too, is approved by a reviewer who isn't its builder,** beside
   devalbo's own word on a library from outside.
   **A contract that names an outside library's function has run it,** on a real file of ours, and says the dependency it needs (devalbo, 2026-12-23, slice-031f's retro proposal 2: "this really only makes sense for outside dependencies, doesn't it?"). Our own code is typechecked with the contract. Slice-031f's named a function that turned out deprecated, so devalbo was asked for `vite` in the middle of the build.
   **What a contract leaves to the scribe or the planner is ready before the land,** so it goes in with it (devalbo, the same retro, 5: "Take it"): the guide's pages, a daily's part, a script on `records`. **The tests already waiting for the slice are looked for,** `blocked-by:` or `not-built:` its id, and the design says what becomes of each ([test design](../test-design.md); devalbo, 2026-12-23).
   **Done when has only what can be true at the hand-off** (cl-rp1/342 and cl-ops1/314, 2026-12-23). "Reviewed and approved at its head; `pnpm check` passes" isn't in it: the review is what the hand-off asks for, so its box is ticked before it's so or left open. The review, the approval and the check are each asked for by themselves, at the hand-off and in `landing.md`.
   **A premise put to the user is checked by what wires it,** never by a search for its name: who extends, imports,
   calls or registers the thing, read in the code, before it shapes a question the user answers (devalbo, 2026-12-16,
   of slice-022a's retro, proposal 4: taken; cl-rp1's round 1 found `FolderPorts` "used by nothing" by a grep for its
   name, missing `Facts` extending it, and devalbo's first answer on that slice rested on it). **So is a fault's place:** a plan that names where a fault is says what calls that code. **And a slice's branch is looked at before devalbo is asked to drop it:** slice-031h1's had 2,000 lines, built and reviewed (slice-031h7's retro, cl-rp1/1105).
   **The plan reviewer runs what the design claims of its libraries,** as standard: a claim about how SQLite, Evolu,
   a parser or any library behaves is tried in a scratch folder, not taken from reading (devalbo, 2026-12-14, of the retros' proposal 4: "yes"); in
   slice-003a2c's design review it found three things that would have broken the build. **What a plan expects of a program of ours, or of old scenarios, its writer tries once on the real code before writing it,** and the plan says what the program leaves: a codemod was taken to do more than it can, and 48 defaults were left (the retros of slices 057i and 040c, cl-rp1/1106). **And names the slice's
   risk,** low, medium or high, **with its rationale** (devalbo, 2026-12-14, of the retros' proposal 6: "can't hurt, but should include rationale").
   **And by the builder and the verifier, on its contracts and how it's tested** (devalbo, 2026-12-14: "verifier and builder should have HUGE input on contracts/interaction and test accessibility and points of access for test code against system under test... and IF IT'S HARD TO TEST, REWRITE IT TO BE EASIER TO TEST!"; [principles](../principles.md#hard-to-test-is-a-design-fault-rewrite-it)):
   each reads the design's contracts, how its parts meet, and where a test reaches the system under
   test, and says what would be hard to build or hard to test, with what would make it easy: a port, a
   pure function, a seam named in the contract. What they say goes into the design before it's
   approved, the slice owner taking it in, or to the user where it's a choice. Neither writes its plan
   yet; the plans start at 2, from the design as approved. **Hard to test, found later,** is the same:
   a design matter for the slice owner, and the code rewritten to be easy to test, never the check bent
   around it.
   **A slice that changes what's stored has its data schemas reviewed too,** with the user, before 1.4 (devalbo, 2026-12-13: "we should review data schemas as part of pre-migration review"):
   every new or changed fact, field by field, what a null means, what it's named, and what it can't say; since
   nothing is dearer to change once facts are written. Kept as `schema-review.md` in the slice's folder.
   **A migration's contract starts from a count of every form in the real data** (devalbo, 2026-12-22, slice-012f's retro
   proposal 3: "Take it (Recommended)"): each shape the rows or files really have and how many of each, counted by a
   scan before approval, and its checks' fixtures taken from those forms. It would have saved many of slice-012f's 37
   answers after its plans.
   **A migration's rehearsal runs several agents' commands at once,** and its design says what each command prints the
   first time after it (devalbo, 2026-12-22, slice-012f's retro proposal 5: "Take it (Recommended)").
   **A dependency slice's design names the guide's lines that name a version** (devalbo, 2026-12-20, slice-027's retro
   proposal 3, cl-albo1's: "Take it"), and its Done when has them, its own docs work, written with it, not after the
   land by another.
   **A design for a fault names its cause, then every case that shares it** (devalbo, 2026-12-20, slice-029's retro
   proposal 1, all three peers': "Take it"): for a git hook, every state git can be in when it runs (a merge, a
   cherry-pick, a revert, a rebase); slice-029 fixed a merge's body and found a cherry-pick's and a revert's at its
   landing review.
   **Grep the code for each file the design changes, a good habit, not a rule** (devalbo, 2026-12-20, slice-029's retro
   proposal 2, cl-ops1's: "it's a nice to have, but it might not be accurate or could get out of date"; then "A
   suggestion, not a rule"): the tests holding a file are found by its path; Affects needn't list them.
   **A design whose commands interact carries a state machine and a flow diagram,** mermaid, before its design review,
   its text and drawings agreeing, a change to one changing the other in the same commit (devalbo, 2026-12-20, to
   cl-rp1 at slice-012d's design: "as part of this planning, we should have a flow diagram and state machine for these
   different interaction cases (and other diagrams that might be useful/illuminating)"; "if these diagrams reveal gaps,
   we should resolve them"; then "Yes, a planning.md rule"). slice-012d's drawings showed eight gaps its text hadn't.
   **A design changed at the build, above low risk, is read by a plan reviewer before it's built** (devalbo,
   2026-12-20, slice-027's retro proposal 5, cl-rp1's, only above low risk: "2 seems fine... as long as work can be
   checked afterwards, i think that outweighs "process" benefits"): an amendment at medium or high risk, even in a
   slice with no plan reviewer named; a low-risk one is checked afterwards, at the landing review.
4. **Each phase tied to a subslice, then approved.** Once the design and its contract are agreed, and before approval is asked, the
   planner takes the plan's phases and ties each to what it's verified and signed off by (devalbo, 2026-12-23: "maybe post planning of a slice, it should be to take phases and tie them out to subslices for verificatoin/sign off"):
   - **A subslice,** where somebody would verify and sign it by itself. It's added to dalbo then, so it has its id before the user approves, and is
     started, signed and landed by it.
   - **A part that lands by itself is a subslice from the day it's split off,** and not only when it lands (cl-rp1, the retro of slices 062d and 041, 2026-12-29).
   - **A step of a subslice,** where it means nothing until the rest is there. It's a commit, and signed with the rest.
   - **How it's verified decides.** Two phases verified the same way, by the same people, at the same time, are one subslice. With one phase
     to sign, the slice stays whole, and the plan says so.

   **Until `docs/dalbo/plans/TEMPLATE.md` on `main` has the section, it goes under "Design and contracts" as a `###`,** since `slice start` refuses a heading the template hasn't (`PLAN_INVALID`, met at slice-043). The plan has them in a table, "The subslices" ([the design template](../../dalbo/system-of-record/templates/design.md)): what each gives, how it's verified, who
   signs, and what it waits for. **The user approves the split with the design;** a change to it after is an amendment. By hand, till `slice start` can
   refuse a slice with a phase tied to nothing (backlog item 256).

   **Brought up to date with `main`, once its readers have agreed and before the user is asked** (devalbo, 2026-12-24: "before a plan is
   brought to me for review (after other clankers have approved) make sure it's up to date with main"). The planner, the same day it's shown:
   - **reads what has landed since the plan was last read against `main`,** and tries its claims again there: its counts, its files, what it says is
     or isn't there; and runs the contract check;
   - **looks at the slices being built** for what they'd change under it (`dalbo view conflicts` names them);
   - **changes the plan itself, not only the message that shows it,** what it waited for that has landed among them, and names the commit of `main` in
     its State line;
   - **sends it back to its readers first** where what they agreed to has changed: the design, the contract or a "Done when". A count or a date put right isn't
     that, and the user is told what changed.

   **Approved** by the user: the design, quoted in the plan's State line. **With its contract, written and agreed first**
   (devalbo, 2026-12-22, asked which comes first, slice-033a having gone one way and slice-031a the other: "Approve after contract (Recommended)"): the planner writes the
   contract and its stubs (2, "The contract is code and a file"), the plan reviewer and its other readers agree it (who builds and who verifies is named at the kickoff: [roles](roles.md), "Two coordinators"), and the
   user approves the two once, so what's approved is what's built. A slice too small for multiple subslices has no contract to wait for. **An approval names the version it covers,**
   the plan's commit or blob, the user's and each reviewer's alike, so an amendment after it shows as unread (devalbo,
   2026-12-16, of slice-022a's retro, proposal 3: taken). **And the slice it's for, by its id and a link to its record** (devalbo,
   2026-12-20, at slice-024's approval: "slice ID/link should be part of approval record"), so the approval is found
   from the slice and the slice from the approval. **What rides on the approval is made before it, and named in it**
   (devalbo, the same day: "as general process, if things ride on approval, those things should be created/established,
   and recorded as part of the approval record"): a backlog item the design says comes "with its approval", a rule, a
   note, is written first, and the approval names each, where it is, so nothing promised at approval is left to memory
   (slice-024's records' scan, item 155, was asked for by devalbo before approving, having been left "at the land"). **Settled whole before approval is
   asked,** not reviewed as it grows. From here it changes only by amendments agreed with the user, and **amending is
   fine for what's newly learned:** new information, experience or a finding, each amendment saying what was learned
   (devalbo, 2026-12-14, of the retros' proposal 5: "pretty much, and it's ok to amend because of new learnings, information, or experience").

**A change to the catalog's shape is a contract change, decided at the design** (devalbo, 2026-12-21, slice-012e's retro, cl-rp1's ask 14, 2): a command's
words, its options, what it prints, its refusals and their order are the contract's, so a change to any of them is
asked and answered as a contract question, never made at the build.

5. **Handed to the build queue, with no branch yet** (devalbo, 2026-12-28: "maybe the git branches shouldn't be cut until the build starts, not at the handoff between design and build", then "yes"). Approved, the design coordinator hands it to the build coordinator, never to a builder, in one message: the plan, the contract and its examples on `records`, each by its blob, which stay as they were approved; the roles it needs; what it waits for, and what it meets. **Nothing's started: no branch, no folder, no `building`.** One that waits would fall behind `main`, and dalbo would call it under way with nobody on it.

   **Builds that don't need each other go side by side where there's capacity, in whichever order suits,** and that isn't asked of devalbo (devalbo, 2026-12-29T21:13:49.587Z: "i don't care about order of build if there's capacity"). **Capacity is clankers getting through what they have,** and not the computer's alone (devalbo, 2026-12-29T21:14:39.044Z: "but capacity is related to clankers working through stuff"): a build starts when its builder and its reviewer can each take it up now, and what's in hand is finished before more is begun, reviews first. What one needs of another still comes first, and so does the order devalbo has given where there aren't clankers enough for all.

6. **The build's start, once its builder is free to begin, from `main` as it is that minute** (devalbo, 2026-12-24: "whenever a slice starts, it should update to current main first... i thought this could go unsaid"). **The build coordinator's:** it holds the plan and its contract to `main` first ([roles](roles.md#build-coordinator)), shows the user the commands, and runs them at their go, asked a little before the builder is free so nobody waits on it. A folder from `main`, never from a hash written in when they were shown, or from its parent's branch; `slice start --in <folder>`, which makes the folder and the branch, installs, commits the plan, and records the start and `building`, in one (slice-044); then the contract as approved, copied in and committed by hand (backlog item 302). A subslice whose parent has landed still starts on the parent's branch unless told `--onto main` (item 284). `git merge main` is still the builder's first step ([building](building.md) 1). **Slices 055e to 055i, 060 and 061 were started before this, and stay as they are.**

**Before a start is written, look whether its parent was started** (`pnpm dalbo slices` gives a started slice its plan): if it was, landed or not, leave `--onto` out, since the start is made on the parent's branch and `main` is merged in after; if it wasn't, `--onto main`. Three starts were refused for this, slices 040a, 031h2 and 031h1. **And the start is a block by itself, looked at before the next is run,** whose git lines each name their folder, `git -C <folder>`: on 2026-12-26 a refused start's block went on, and committed on the local `main`. **From a parent's old branch, the merge of `main` is `--no-commit`, then the install, then its commit:** the hook runs from the packages `main` brought (slice-033c, 2026-12-27).

- **Where a slice changes what runs in which folder,** the plan's first version has a table of it: each kind of folder, the main checkout, a worktree, a scratch folder, another repo, and what runs there (slice-045d's retro, 2026-12-28: it was settled one answer at a time, over eight versions).
- **Where a slice puts a file in a folder that's there already,** the plan names what else reads that folder, and "Done when" has that run with the file in it (cl-rp1/982: slice-031i's times made `counts:trend` refuse the whole folder).
- **Where a slice only watches something,** the plan says that when the watching fails, what's watched goes on, with a test of it (cl-vk7/910).
- **Where a slice rewrites files that are there,** each has been opened before the plan's first version, and the plan says so (cl-rp1/982: slice-047d opened three lists of nine, and devalbo was asked again).
- **Where code comes from another repo,** its tests' own helpers are read before the plan, since they may lean on what isn't coming (slice-064a's retro: bfg's tests had to be written again, found in the build).

**A plan that changes how something is written looks for every check that reads it as text,** and says what each will see after (slice-051's retro, cl-vk7, 2026-12-28).

**A plan that says "every" gives the search that finds them all,** the command itself, and what it found (devalbo, 2026-12-29, of slice-049a's retro, cl-rp1's ask 57, 2: "this can't hurt and eliminates guessing"). slice-049a's list of every refusal was made by reading, and missed two commands.

**A plan that moves files gives how many finds they carry,** by `codeSmells.ts --json` and `lintRatchet.ts --json`. slice-062f's move was planned as a change of imports alone, and had some 285 to mend first (its retro, cl-rp1/1090).

**Each scenario is set against the step that builds what it asks,** as the plan is read. slice-066's step 4 leaned on its step 5 (its retro, the same).

**What dalbo tells people is prototyped before its design is agreed** (devalbo, the same day, ask 57, 3: "i think this is like UX prototyping, but at a word/text/semantics level"). Two ways, since they find different faults:

- **An example of a report or a refusal is read by somebody who doesn't know the answer,** who says what they take it to mean and what they'd do. In slice-033d2 a report misled its first reader, after the design was agreed.
- **Advice that moves, changes or deletes a file is followed on a throwaway one,** and what's left is looked at. In slice-033d2 the advice for a spoilt database could have lost rows.

The plan says who read it or what was tried, and what came of it.

**What a library promises is looked up before a trial of it is written** (devalbo, 2026-12-28: "do you check the documentation/expected behavior before you write
trial code?"), in its own docs at our version, and then in its code where they're silent. A trial shows what one version did once.

- **Each new plan has a table, "What it rests on"** (devalbo, the same day: "yes"): what it relies on, the source's own words, where, and what the design does by it.
  **It says too what the library already offers for the job,** a row for each that isn't used, beginning "not used:", which says why not and what was tried; or, under the table, "Nothing more is offered for this job, by" and what was read (cl-rv1/1000, 2026-12-29). Slice-062b set Evolu's own export aside in a line, untried, and its reason was the wrong one.
  **Whoever decides by it quotes it.** What was only tried says so, and has a test. In a plan that `slice start` takes, it's a `###` under "Design and contracts".
- **The plan check refuses a plan without it,** or without what's already offered (devalbo, 2026-12-29: "yes"; new plans alone): from the main checkout,
  `node ../dalbo-mono-repo-records/docs/dalbo/system-of-record/plan-check/check-plan.ts <plan>`. It's run before a plan goes to its readers. Plans approved
  before this are left alone.
- **A trial script opens with what the docs say,** by [its template](../../dalbo/system-of-record/templates/trial.md).
- **A reader judges the reasoning,** and looks for what has no row; the source is opened only where a quote doesn't seem to fit.

**A plan about a rule or a tool that came from bfg says what bfg has done with it since** (slice-051's retro, cl-albo1, 2026-12-28): slice-065 was added to
bring down a rule that bfg had already decided to retire.

## 2. The implementation and the verification, apart and at once

**A contract is roughed in early, even while what it builds on still moves** (devalbo, 2026-12-23, slice-033's retro, cl-rp1's ask 23, 3: "i think this really just emphasizes benefit of roughing in contract earlier"; then "Yes, rough in early (Recommended)"): it says which parts may still change, and updates are merged in as they come. A slice built on another needn't wait for that one's sign-off.

**It's read against the code by the reviewer and both planners at the same time** (devalbo, the same day, 1: "why not have reviewer read it when planners look?"; "Yes, same time (Recommended)"). A plan may be started while they read, and is finished from the revised contract, so a little of what's started may change. Every caller of what it changes is searched for, never listed from memory. **Those three are one round, and a round makes one revision** (2: "Take it (Recommended)"): its owner waits till all have answered, then sends one new head. A finding that could lose data goes in at once. slice-033b's contract changed six times in 26 minutes, one finding at a time.

**The contract is code and a file, on the slice's branch, before either starts** (devalbo, 2026-12-21: "ideally,
the contracts would be commits to the shared/starting branch"): the zod schemas, the types inferred from them, the exposed functions' types and the step
sentences as code (devalbo, 2026-12-21: "zod schemas should be part of design/contract phase, and defining types in terms of those
schemas as well"), the
meanings and cases in `contract.md`, as the template says; the interactions and data exact, the words rough ("for UI
elements and text (e.g. CLI wording) rough agreement is OK, but the interactions and data are important to get right
early in process"; why: "not much other work _directly_ depends on that other than user opinion and it shouldn't be
risky or impactful workwise to make tweaks at that level"). Done well, neither changes; each may, as the halves learn.
**The contract puts the [software principles](../software-principles.md) to work** (devalbo, 2026-12-21: "all of
the stuff we've been doing should be framed in the context of that"). **The contract names its seams:** each port injected, the exposed functions that take it, and the fake that stands
in for it, so each subsystem can be verified on its own (devalbo, 2026-12-21: "as part of contracts, maybe we need to
be explicit about what will be injected where, so subsystems can be verified more piecemeal"). The seams are chosen at design by the planner, builder and verifier together, for a system that's composable
and two-way door friendly (devalbo, 2026-12-21: "the seams should really be a design and testability mutual decision... they should be such
that the system is composable and can be re-organized/two-way door friendly"). The checks at the seams are the verifier's, from that table ("yes, i love the idea of "the seams"!"), in
`tests/integration/pairs/`, each naming its pair.
**An answer that changes what a command prints changes the contract's examples in the same commit** (devalbo, 2026-12-21, slice-012d's retro, cl-rp1's ask 13, 2).
**The contract check passes before the design is handed off, and again when the contract changes** ([concepts](../concepts.md#contract-check); devalbo, 2026-12-23): it's there as code, compiles, lints, has no naked type, and each shape's examples are tried. Whoever designs it runs it, and the hand-off says it passed, at which blobs.
A contract commit needs to compile, not a full `pnpm check` (devalbo, 2026-12-21, of slice-012e's: "we just need to
make sure it'll compile"): `tsc`, and the scenarios of one feature to see a new step load. Each new step is a stub (devalbo, 2026-12-21: "stub implementations of gherkin steps helpful (they match on expected data, but throw
exceptions because they're not implemented or chained together)... we should do this going forward as well"),
its captures parsed into their branded types, so the contract's data compiles.
**The stubs are code the steps can run against, and each sentence is defined once, both ways** (devalbo, 2026-12-22: "contracts should
provide stubs for feature steps to execute against", "as part of design"; "this is where stub implementation can catch that relevant
words can map to defined data structures"; "regexes/parsing should have converters to and from branded values inside contracts"):

- **Each exposed function is a stub too,** in the file it will be in, typed by its contract, its body `notBuilt("<its name>")`; a new command is wired, its catalog entry and parser with it. None is left at a landing.
- **Each step sentence and each printed line is one definition,** `sentence("it lists {command…} on the {lock} lock", {…})` or `tableRow({…})` (`packages/brands`): its pattern, its words read into branded data, and that data said in the same words. No pattern is written by hand. A brand's own word comes from its schema, `wordOf`, so nothing is added to a brand to have one ("ideally, these converters might already be part of library or factories just by virtue of how they were constructed as branded types").
- **The command prints with the definition its test reads,** so the two can't drift.
- **The contract's commit shows it:** it compiles; every sentence and line is read and said again the same; one scenario stops at `not built yet`, and one with a wrong value is refused by its brand. A word with no type to map to is a gap in the contract, found here.

These come with slice-033a. Until it lands, a contract takes `packages/brands/src/words.ts` and `notBuilt.ts` beside it from its stubs.

**A plan written a while ago is refreshed first** (devalbo, 2026-12-15: "if it's planned but in backlog, the first thing
to do is refresh the plan to make sure it's up to date since it was written"): picked up from the backlog, its design is
swept by the planner against everything since its approval (notes, decisions, what landed, the code as it is now), and what
changed under it is said in its story, taken in as an amendment or left with why, before either part is written
([concepts](../concepts.md#where-work-stands-and-the-backlog)). **It asks the user, a line each, whether the design's own
choices still stand** (devalbo, 2026-12-20, slice-016a's retro proposal 7, cl-albo1's: "i agree"), only those costly to
change mid-build: a refresh that checks only the code misses a choice the user has moved on from (slice-016a's catalog
changed shape at the build, R11 and R12).

**First, a docs sweep by the slice owner** (devalbo, 2026-12-13: "right before build, there should be a docs sweep by the slice owner when handing off work to builder and verifier for planning (builder and verifier can also do their own, and raise unaddressed post-initial design notes)"), when the design goes to the builder and the verifier: the slice's `notes.md`, its parent's,
and anything written about it since the design was approved. Each is taken into the design as an amendment, with the user's word, or left with why, said where the builder and the verifier
read it. **They sweep too,** and raise any note nobody has taken up, to the slice owner. A note found only after the build has started is a finding. **It's a clanker's judgement, not a check** (devalbo: "doesn't need to be mechanical so much as clanker assisted"): what bears on the design, and how, is read, not counted. What dalbo can do is hand it the list: what's been written about the slice since its design's approval. **And a reminder where the clanker will see it** (devalbo: "or start command output can add literal reminder that clanker would see"): `slice start` and `slice pick-up` end with a line, "notes about this slice since its design was approved: <path>; sweep them before the plans", a nudge, never a refusal. **Designed;** whichever slice next touches those commands adds it.

**Why apart:** a verification written from the implementation checks what the builder chose to
build; one written from the design alone checks what was asked for, so a step that misses a
done-when line is found, not designed away ([principles: susfactor](../principles.md#susfactor);
the one relation, not the author validates the author). **Why at once:** neither waits on the
other.

**Apart till each half is done, but the contract is talked over** (devalbo, 2026-12-14: "clankers should not communicate
details of their planning with their opposite (verifier vs implementer) until the design is complete on their own side.
questions about contract ARE allowed and encouraged, however!"). Until its own hand-off commit, neither the builder nor
the verifier tells the other how it plans its half (its steps, its checks, what it chose), nor reads the other's
([messages](messages.md), Receiving 6). **A question about the contract is welcome at any time,** through the maintainer:
what the design's contracts, ports, kinds and words mean, what a command promises, where a contract seems to have a gap,
asked of the other, or of the slice owner, with the answer taken into the design when it changes it. It's said as the
contract, never as "in my plan I…".

- **Why the plans are kept from each other:** two plans that agree because each was written from the design are
  evidence the design is clear; two that agree because one saw the other are evidence of nothing. A detail read early
  pulls the reader's half toward the other's choices, and the reconciliation then finds no gap where the design had one.
  Independence can't be put back once it's lost, so an early read is said at once, and the slice owner decides
  whether the half is rewritten by someone who hasn't read it (slice-003a3, 2026-12-14: its implementation plan moved
  from cl-vk7 to cl-rp1, cl-vk7's msgs 87 and 88).
- **Why contract questions are wanted:** the contract is what both halves are written against, so a question about
  it is a question about the design, not about either plan. Asked early, its answer reaches both halves and the
  design, and they meet the same contract; left unasked, each half guesses, and the guesses become the reconciliation's
  mismatches. A contract that needs a question is a finding about the design ("hard to test is a design fault", 1.3).
- **A contract that reverses a behaviour names it, and lists the tests that assert it** (devalbo, 2026-12-21, slice-030's
  retro proposal 1: "yes"): the behaviour reversed said in words, and the tests holding the old one found by a search
  of the tests before the build, each listed in the contract for the builder to change. slice-030's item 175 reversed
  "Evolu alone reads its reader's own rows", and the four tests holding it were found one `pnpm check` at a time.

**Ahead, when free** (devalbo, 2026-12-14: "if clankers have availability, it's good for them to work ahead of slices"):
a builder or verifier with nothing of its own waiting writes its plan for a slice further on, one whose design is
approved, while the slices before it are built or land. The slice owner names which, in the roadmap's order, and sends
it as at any other start. Only the plans go ahead: a build still waits for what its slice needs first, and its plan is
read again against that code before the build begins.

**The slice's branch holds the design and the contract, and nothing built** (devalbo, 2026-12-20, asked whether a
contract branch was wanted so the temptation to peek is less: "Slice branch = design + contract"): only the planner and
the reconciler write it, the plan, its amendments and `contract.md` beside the plan (each answer given the halves, the
refusals' codes, the output's words, a shared runner's step sentences). Both halves build on their purpose branches,
never on the slice's; a contract change is one commit there, each half merging the slice's branch in to have it, so
neither needs the other's branch to know what it builds to. **A contract says what the parts promise each other, and never which runs are made, or how often** (devalbo, 2026-12-23: "contract asking for certain test runs seems an overuse of what my understanding a "contract" is... if we need info on stress tests, put it in notes/todo for tomorrow's daily"). A run that's wanted goes in the plan's Validation, with what it would tell us that nothing else has. **The contract holds the tests' words and data, not
their scenarios** (devalbo, 2026-12-20, asked how much of the tests goes into it, after "as part of contract design, the
gherkin/scenarios can be written, right, since there should be agreement on steps and data?": "Steps, data, cases"):
the step sentences every scenario is written in, the shared fixtures and the exact output and refusal words, and each
case named with its kind; the verifier writes the scenarios from them, apart, so two readings of the design are still
made, and a step or case its reading finds is added to the contract, so the builder has it. **A step's meaning is contract; its implementation is the verifier's** (devalbo, the same
day: "implementation of gherkin sentences becomes a verification item, but not the meaning of it"): each sentence in the
contract says what it sets up, does or holds (`Given the store holds these messages:`: those rows, put in by `facts
import`), so builder and verifier read it the same; the code behind it is written and owned by the verifier, and a
reading of a step's meaning that two halves differ on is the contract's to settle, not either half's. **And such a difference is welcome** (devalbo, the same day: "and
missed/conflicting expectations about implementation of gherkin steps is actually a good conversation to have"): a
step whose implementation surprises the builder, or a meaning the two read apart, is the halves working, a gap in the
design found before it's built around; it's raised as a contract question as soon as it's seen, never worked around
quietly on either side. From the slice after slice-012c, whose branches are left
as they were begun.

**A plan that asks for a test run says what the run would tell us that we don't already know** (devalbo, 2026-12-23, agreeing to cl-rv1's words). Whoever is asked to make one with no reason beside it asks first.

1. **Two purpose subslices, onto the slice's branch** ([concepts: subslice](../concepts.md#subslice)),
   each its own branch, one writer, one file:
   - **`<slice>.implementation`,** the builder's: `implementation.md`, its steps, Timings,
     and what the design left to the builder to design (said what was chosen, and why).
   - **`<slice>.verification`,** the verifier's: `verification.md`, a step per done-when
     line, what each shows, the scenarios' tags. From the template's version 6 (devalbo, 2026-12-13): the existing
     tests read for what they already cover; integration weighed, the store and the system as they
     run; e2e weighed, several commands to an objective; and no check of the implementation's shape,
     only what's seen from outside, as good Gherkin says it. Property weighed with them (version 7).
     **Its integration, e2e and property tests are the verifier's to build** (devalbo, 2026-12-13:
     "the integration tests and e2e tests, and property tests... will ideally all be written in the
     implementation branch/effort"; then "rv1 should build the checks, shouldn't they?"): during the
     build, on the verification branch, brought together with the build in
     [building](building.md#2-brought-together), when both are done
     (devalbo, 2026-12-13: at reconciliation, "not between steps"), each failing
     until the code it checks is there. The unit tests are the builder's, with its code.

   **The builder's alignment comes before the implementation plan** (devalbo, 2026-12-13: "pre "implementaiton plan written" should have some alignment of soul/capability/understanding with the code at hand"): the builder, with the approved
   design and the code it affects, read, says in a few lines how it stands to that code:
   - **Soul:** the regions of code the design affects, which its soul names, and the concerns it'll hold to
     in each ([code regions](../../dalbo/system-of-record/code-regions.md)).
   - **Capability:** anything the work needs that it can't do, run or reach.
   - **Understanding:** how the code works now where the design changes it, and anything that surprised it
     or that the design seems to have wrong.

   It opens `implementation.md`. A gap goes to the [slice owner](roles.md#slice-owner) before any step is written, who has it closed
   (a question answered by the region's principal or the planner, a soul brought up to date) or names
   another builder. It's the builder's own account, not a guard: any technical clanker may build in any
   region (devalbo, 2026-12-13: "we'll assume all technical clankers have technical competence").

   **The analysis comes before the verification plan** (devalbo, 2026-12-13: "before "Verification plan written verifier" should come an existing test coverage analysis/new features and where to test analysis"): the verifier, from the approved design and the
   code as it is, says what the tests already in the area cover, read by file; what the design adds or
   changes that they don't; and, for each of those, where it's best tested: unit, integration, e2e or
   property. It opens `verification.md`, and the plan's checks follow from it.

   **Each check names the fault it's to catch, and what's printed with that fault in** (devalbo, 2026-12-23, slice-033's retro, cl-rp1's ask 23, 4: "Take it (Recommended)"): where that's the same as what's printed without it, the check can't fail, and its set-up is wrong. Three of slice-033's checks passed with their fault planted, and reading them again hadn't shown it.

   **Advice, and not a rule: where a check has to match what another tool accepts, its variations are tried on the real tool first,** and listed in the design (devalbo, 2026-12-24: "this is an experience thing and is part of what reviews are... you can document it into the process, but can't rely on it being in the documentation"). Nothing is sent back for lacking the list, and a reviewer goes on looking for what it missed. **A check that reads what another tool reads is held against that tool from its first round,** by files a script changes and not a list of ours; and the script is kept, to ask the tool again when it's upgraded (slice-038a's retro, 2).

   **A check is designed for any repo, and not this one alone** (devalbo, 2026-12-24: "i want to be able to run these smell checks and other types of checks in projects that import dalbo for usage"): it's given the repo's folder, what's a repo's own is in that repo's settings or list and never in the check's code, and where a repo has no list yet, the check can make its first.

   **A slice about speed says two things with its times** (devalbo, 2026-12-24, slice-031g's retro, 1: "i don't think it can hurt"): what ran, beside what should have, and what the slice itself adds to a whole check.

   **Three questions a design answers, where they come up** (the retros of slices 062, 063, 046f1, 062b and 062c; cl-rp1/936 and 937):

   - **It mends something: what is that for, and is it needed at all?** Asked first. slice-063's plan took eight versions in a day, and the first two mended how a list was read before anybody asked whether the list had to be.
   - **It adds a check with a list that the next slices will empty: should it wait for them?** slice-063's list took two approvals, and changed at each join.
   - **Another slice, built beside it, changes the same interface: what does each hand the other?** Each plan says so, and one's contract examples are tried on the other's schemas. `facts migrate` would have failed on any store with old rows, once 062b and 062c were joined.

   **The plan's Validation names each check that runs before the hand-off,** and whoever reads the plan agrees to them (devalbo, 2026-12-29T14:17:30.357Z; [merging](merging.md) 1 has the list they start from).

   **Where work can stop partway, or is left for later, the design has a test with two callers at once** (devalbo, 2026-12-28: "yes to "two-callers test required in every design where work can stop partway""): two commands arrive together, and the plan's Validation says what each is to find ([test design](../test-design.md)).

   **Where a command can stop partway, the plan lists what can go wrong before it lists its tests,** and says which test holds each pair of those (devalbo, 2026-12-31T05:40:34.092Z: "yes", cl-rp1's ask 63, 1; [test design](../test-design.md)).

   **A plan sets no timing limit, unless making something faster, or keeping it fast, is what the slice is for** (devalbo, 2026-12-29T17:42:15.252Z: "as a rule, let's not set timing limits in the planning cycle unless we are doing explicity time senstive work";
   and of test suites, 17:38:22.569Z: "we SHOULD NOT be setting timing expectations for how long test suites run from the
   outset!!!!"). What a thing takes is seen as it runs, and kept; where that shows a trouble, it's looked into then. Nothing
   is held up by it. A plan's Timings says what's kept, and names no number to be under. Reviews send a limit back. **It
   takes the place of "the plan of a new view says how slow is too slow"** (2026-12-26).
   **A limit that stops a runaway is another thing, and is welcome** (devalbo, 2026-12-30T14:11:56.018Z: "ok, if you're setting a time limit for safety/to prevent a runaway, that's different... that's not performance necessarily"). It's for something that may never end, or hold what others need. It says what it guards against, it's far above what the work takes, and reaching it means that something's wrong, never that it's slow.

   **A tool that reports what happened is designed with its feature file,** each outcome a row, on trial: [test design](../test-design.md#a-scenario-is-for-a-person).

   **Found once the slice is being built or tested, it's closed in that slice** (devalbo, 2026-12-28; [merging](merging.md), "No leftovers by default"). What follows is for one noticed while planning.

   **A hole in the existing tests is a decision of its own, the slice owner's** (devalbo, 2026-12-13: "if a test hold/coverage gap is noticed, that should become its own decision for maintainer"): something the code already
   does that no test holds, as against what's new, which the plan covers anyway. Whoever notices one, here or
   at any later step, names it by itself: what isn't held, where, and what could go wrong unseen. The
   slice owner, or who it takes it up to, decides: covered in this slice, in another slice or subslice, put in the backlog, or left,
   with why. The answer is recorded beside the hole, in the analysis; the rest of the plan needn't wait.

   Each writes its own file only: the slice's plan, its story and its State line, are the
   planner's, written as each part merges and through the reconciliation (cl-rp1's finding 2 on
   this process: a story entry on each side conflicts; the plan is the planner's file, never the
   scribe's). Either may be split, its writer proposing and the user approving, each piece the
   same purpose. **By hand until 003a2:** the user makes the two branches from the slice's
   branch head, named as their ids, with no slice facts, and logs each in `by-hand.md` with what
   its recording will need: id, parent, branch, base commit, owner (who it's assigned to). **At 003a2's release** the
   user records each from that line (devalbo, 2026-12-12: "At the release"), as formats.md's
   answer 16 does for slices started before the workflows. **After it** (built on slice-003a2a's
   branch), dalbo does both: `slice add --purpose <purpose> --parent <slice>`, then
   `slice start <slice>.<purpose>`, which takes no plan and prints the branch's one git command.

   **Both openings are checked when a plan is approved** (devalbo, 2026-12-13: "Check the section is there"): one
   whose alignment, or whose analysis, is missing or empty isn't approved. By hand, by the one approving; then
   `dalbo slice approve`'s to refuse (slice-002c). What they say is the approver's to judge.

2. **Neither reads the other's part, nor any message about it, until its own is handed off,**
   committed (3) (devalbo, 2026-12-12: "Rule + no redo"; 2026-12-14: "contract and design are
   supposed to be the only inputs to verification", then, of the builder, "i want the line... all
   implementation and verification planning, ideally, comes from the design/contract discussion and
   review"). Each is written from the approved design and the code as it is; a matter of the other
   part goes to its author alone, and one the design doesn't settle to the slice owner. Only then
   does each read the other's, to approve it, and nothing in its own changes for what it reads
   there: a difference between them is the reconciliation's.
   **The verifier asks the design for every format its checks read** (devalbo, 2026-12-15, taking slice-003a3's retro
   proposal 4: "yes"): a file's lines, a journal's form, a refusal's words, a code. Each is a contract question, asked
   before the checks are written, so no check assumes one; slice-003a3's J3 assumed the journal's last line.
3. **Each part handed off** when written: committed, the format check passed, the reconciler told, naming the commit, through the
   user ([messages](messages.md)). **That commit is what shows, later, that it was written before
   the other was read;** which is handed off first doesn't matter.

## 3. Brought together

By **the reconciler**, twice: the implementation and verification plans here, then the build and the checks, in
[building](building.md#2-brought-together). The planner does the plans' reconciliation, and that alone (the build's is the build's reconciler's, [roles](roles.md), Reconciler) (devalbo, 2026-12-12: "yes, planner acts as reconciler"), in its own worktree, on a third
purpose subslice, **`<slice>.reconciliation`** (devalbo, 2026-12-13: "maybe there should be a slice purpose
integration to bring together the implementation and verification branches"; the name, "reconciliation";
then "this can be the branch that gets integrated into parent, also"). **Its git writes are the
reconciler's own:** the branch, the merges onto it, and its merge into the slice's branch (devalbo,
2026-12-13: "reconciler should create the branch and bring in the work, review changes, and run tests and
validate them as part of the process"; then "actually, the reconciler should "do" the merge, but be
notified by implementor and verifier"). Never a rebase, never forced. First for slice-003a2c.

**Forked where planning was done, and both brought in together** (devalbo, 2026-12-14: "ideally, the reconciliation branch would be forked from the branch where planning for that slice was complete and actively merge in the implementation and verification branches together/in parallel"). The reconciliation branch is
made from the commit of the slice's branch that the implementation and verification branches were made from, the design
approved and the docs swept, at the same time as they are, not after. Each purpose branch is merged in **as its
hand-off is said, and again whenever it moves**, the reconciler pulling, not waiting for both to be finished; once both
are handed off, **both in one merge** (`git merge <slice>.implementation <slice>.verification`), or, where git can't,
one straight after the other with nothing between. An amendment made on the slice's branch meanwhile is merged in with
them. **Why:** the three start from one design, so what each adds is read against the same base, and a mismatch
shows as the work comes in, not at the end; neither half is brought in first, so neither is the one the other is read
against. The reconciliation branch holds both halves, so neither writer reads it before its own hand-off
(2, apart).

1. **The implementation and verification plans merged** by the reconciler onto the reconciliation branch, made
   where planning was done (above), each as it's handed off and both together once both are; docs only, so the
   format check on the files changed and no full check (devalbo, 2026-12-12: "Format check only"). **The
   order checked** (devalbo: "Order + mark"): the reconciler confirms each part's hand-off commit
   came before its author's review of the other part (2), and that neither author read the other's plan, or a
   message carrying it, before then; an early read is named, with what was seen, and the rows it touches are said not
   to be independent. It tells the scribe, who records it in the slice's
   `landing.md` with the two commits; the planner carries it into the slice's story. The reconciling may
   begin before the merges (devalbo, 2026-12-12: "Allow, and amend 3.1"): they change neither file.
2. **Reconciled, the planner running point** (devalbo, 2026-12-12: "there should be a little bit of
   ceremony bring the implementation and verification branches together and some clanker should
   run point to work through back and forth in case of mismatches in expectations"; then "yes,
   planner acts as reconciler"). The planner wrote the design, so what it meant is the planner's
   to say; it wrote neither part. **It isn't impartial** (cl-rp1's msg 22, 1): explaining the design
   is its author reading its own work. What holds it is that both parts' writers must say settled,
   and two rounds unsettled go to the slice owner. By hand until `dalbo
   reconcile` ([concepts: reconciliation](../concepts.md#reconciliation)):
   1. **The table:** `reconciliation.md` in the slice's folder, a row per done-when line: the
      implementation step that builds it, the verification step that proves it, and **match**,
      **gap** (one is missing) or **mismatch** (the two read the line differently).
   2. **A gap** goes to the part's writer, who adds the step; **a gap in the design itself**, a
      done-when line neither part can build or prove, goes to the slice owner as a design question (cl-rp1's msg 22, 4). **A mismatch** is a thread: in
      rounds through the user, each side saying what it reads the line as, the planner what
      the design meant, until both say settled. A fix made here is marked "made at 3.2, after
      reading the other part". **This is the trial of the planning** (devalbo: "reconciliation will be where the real trial of
      how well the planning was done/contracts were specified"): the two parts, written apart, agree as
      far as the design's contracts were specified, and every gap and mismatch is a place they weren't.
      "What it took" names, for each, the contract it shows was underspecified and what the design
      should have said, for the next design to learn from. **A mismatch about how something behaves is tried, not read** (devalbo, 2026-12-13, asked
      whether a reconciliation runs tests: "yes, add it"): when the two parts disagree on what code,
      a library or a store does, rather than on what the design means, the planner settles it by
      running it, on scratch stores and copies, never the shared store, and the reconciliation records
      what was run and what came back. What the run settles becomes a test case, the verifier's, so it's held after (devalbo, 2026-12-15: "test
      review like this should lead to test cases, not just speculative one off tests"). Reconciling the implementation and verification plans runs no tests otherwise: there's no code yet, and
      they're run in [building](building.md). **A settled mismatch is written into the design** (cl-rp1's msg 22,
      2): a dated clarification by the planner, beside the line it clarifies, linked to its row,
      so a later reader of the design meets it; a change of meaning is an amendment, quoted.
   3. **Two rounds unsettled** goes to the [slice owner](roles.md#slice-owner) as a design question, as a gap in the
      design does, who gets it answered, taking it up to the parent's slice owner or the user. The
      answer is an amendment to the design, quoted, and both parts follow it: either it settles the question
      here, or **it moves it out, to another slice or subslice** (devalbo, 2026-12-13: "could end up in another
      slice or subslice"). Moved out, its done-when line leaves this design, which names where it went; its
      row in the table says the same, and counts as settled; and the new slice is taken up at 1.1, or waits in the
      backlog, with a link back. The rest of this slice goes on without it, unless it needs it first.
   4. **What it took,** kept at the table's end, every time (devalbo: "we should keep notes about
      what it takes to get reconciliation complete (best case is everything works with no
      issue)"): the rows matched first time, the gaps and mismatches, the rounds each took, any
      design amendment, and the time from the second hand-off to the last row matched (cl-rp1's
      msg 22, 3: the merges may come after). A
      reconciliation with nothing to do says so: that's the best case, and the count of them is
      how the process is judged.
   5. **Done** when every row matches; the planner says so to the slice owner.
3. **Approved, each by the other's author** (formats.md's `each-plan-approved-by-the-others-author`;
   devalbo, 2026-12-12: "i'm ok with builder approving validation and vice versa"), at the
   reconciliation branch's head: the verifier approves the implementation, the builder the verification;
   the user may too. Changes asked go back to 2. Recorded in the slice's story and State line, by
   the planner. Then the reconciler merges the reconciliation branch into the slice's branch.

What's next is [building](building.md). **Planning is over when the plans' reconciliation is merged into the slice's
branch and the slice is set `building`.** The build's reconciler is assigned `<slice>.reconciliation` (`slice assign`);
the plans' reconciler leaves the branch (`git checkout --detach` in its own worktree) and says so in the hand-off
message, so the build's reconciler can take it (devalbo, 2026-12-21, cl-rp1's ask 15, (a): "i think (a) with a clanker
managing its workbranches would hopefully cover it"; slice-012f's `.reconciliation` stayed checked out in cl-albo1's
worktree till devalbo removed it).

**The planner's entries,** while the slice's branch is in the builder's worktree, are written in a file of its
own in the slice's folder on `records`, and the builder commits them verbatim, `plan: <planner>'s entries`
(devalbo, 2026-12-12, slice-003a1's: "cl-vk7 commits my text").

## Exceptions

A slice too small for multiple subslices: the user's call, recorded in the plan's story, with the
verifier still writing its verification before reading the implementation. It's built with no reconciliation
([building](building.md#exceptions)).

**What decides it is what could go wrong, not size alone** (devalbo, 2026-12-14, of slice-012a and the fixes beside it:
"since 12a is for security, we should do that with the 2 halves... other stuff is more maintenance-y and we have regression
coverage, so we are just trying to do that as cleanly as feasible without too much ceremony"):

- **Security, however small: both halves.** What keeps a secret in, or someone out, is checked by someone who hasn't seen
  how it's built.
- **Maintenance the tests already cover: no halves,** built by its builder and reviewed, as cleanly as can be.
- **A new check or rule has its tests written by someone other than its builder, from the contract and before it's built, even in a slice with no halves** (devalbo, 2026-12-23, slice-031b's retro proposal 1: "ok... is this reviewer/planner?", answered: the verifier, who in such a slice is the build's reviewer). The planner's contract lists what's refused and what's let by; the verifier writes that as tests; the plan reviewer checks the contract asks for it. Moved code still needs none. slice-031b's lint fences went in as if they were moved code.
- **Anything between** is still the user's call, asked in the interview.

## Smells

A builder or a verifier whose part was written after reading the other's, or a message about it:
**anchored validation**, a [process smell](../concepts.md#smell-and-its-types). Silent: git doesn't
record what anyone reads, so it's shown by order (3.1), declared by the verifier, and named in the
review, back to step 2.2. First seen in this process's own first use: cl-albo1's msg 79 told the
verifier the builder's first step (cl-rp1's finding 3).

**A test that isn't simple to write** (devalbo, 2026-12-14: "tests should be simple to write, and if
they aren't, that's a smell!!!!"): a long setup, a real git or clock or network, a check reaching past
a contract, a fixture copied from test to test. A [test smell](../concepts.md#smell-and-its-types),
said by whoever writes the test, the builder's unit tests or the verifier's checks: to the slice owner,
and the code rewritten to be easy to test, never the test made to cope
([principles](../principles.md#hard-to-test-is-a-design-fault-rewrite-it)).
