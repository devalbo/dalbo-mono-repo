# devalbo's backlog: cl-vk7's asks

[Backlogs](../README.md)' form. Open first. Only cl-vk7 writes here.

### cl-vk7 ask 14: may a clanker run `sliks summarize` itself? - later

- **Kind:** decide. **To be asked again when it's built,** at devalbo's word, and not before.
- **Why:** slice-035 lets a message with no summary be given one later, by `sliks summarize <agent>/<N> "<one line>"`,
  signed by who made it. It's a write, and `AGENTS.md` lets a clanker run its own messaging writes alone: `sliks tx`,
  `label` on a message to it, and a poll's seen marks.
- **The options:**
  1. **Yes, one of a clanker's own messaging writes** (recommended, by cl-vk7 and cl-albo1): it changes no message, and is
     marked as inferred, and by whom. Cost: a few words in `AGENTS.md` and `.claude/commands/dalbo.md`.
  2. No: each summary is a command for devalbo to run.
- **Outcome:** the line in `AGENTS.md`, with slice-035's second part.
- **Done when:** answered, once `sliks summarize` is built.
- **Blocks:** nothing. It's asked again once slice-035's second part is built.
- **Asked:** 2026-12-23 18:41 UTC, in the session.
- **So far:** devalbo, 2026-12-23, in the session: "ask me about sliks summarize when it's built... i am inclined to say
  yes". Not an answer yet.

### cl-vk7 ask 13: the lint refuses the one way to read TypeScript the contract names: let that file use it, or add `vite`? - done 2026-12-23

- **Kind:** decide.
- **Why:** slice-031f's check reads each test's tags from its text, with `parseAst`, which `vitest/node` exports and the
  contract names, since it adds nothing. **Vite** marks it deprecated ("use `parseSync` instead"), Vitest only passing it
  on, and the lint's `typescript/no-deprecated` refuses it, at one line: `packages/vitest-preset/src/tags/calls.ts`.
  devalbo asked whether Vite offers another way (2026-12-23); cl-vk7 hadn't looked, and then did.
- **What there is:** Vite exports `parseSync`, its own replacement. Vitest 5.1.2, the latest, doesn't pass it on. TypeScript
  7.1.2, which we have, gives no parser to JavaScript. Tried on our 505 test files: `parseSync` with `preserveParens:
  false` gives the same tree as `parseAst` for every one, and says its errors as a list, where `parseAst` throws.
- **The options:**
  1. **`vite` 8.4.1 added to `packages/vitest-preset`, for `parseSync`** (recommended, since devalbo's question): the
     version Vitest has here already, so nothing new is installed; no rule turned off, nothing deprecated used. Cost: a
     version to move with Vitest's own. 8.4.5 is out; that move is a dependency update of its own.
  2. **`typescript/no-deprecated` off for `calls.ts` alone, in `oxlint.config.ts`** (what cl-vk7 first recommended): no
     dependency. Cost: a rule turned off, and a Vite that takes `parseAst` away stops that file.
- **Outcome:** slice-031f's lint passes, by the one or the other.
- **Waits on it:** slice-031f's hand-off to cl-rv1. The rest of its building goes on.
- **Done when:** answered, here or in the session.
- **Asked:** 2026-12-23 13:24 UTC, in the session.
- **Answer:** option 1 (devalbo, 2026-12-23, asked "May I add `vite` 8.4.1 as a dependency of `packages/vitest-preset` on my slice branch, and switch `calls.ts` to `parseSync`?": "yes").

### cl-vk7 ask 1: a design that names an option's value says where options end (`--`), and what's read when the words aren't: take it as a rule? - done 2026-12-15 18:38

- **Kind:** decide.
- **Why:** slice-012b's retro (`slices/slice-012b/retro.md` on `records`, uncommitted at the ask) proposes it; under P15 a proposal isn't a rule until you take it.
- **How:** read the framing; answer take or leave, or another way.
- **Outcome:** the proposal is a rule where it says, or it's left, and the retro says which.
- **Done when:** your answer, quoted here and in the retro; if taken, the rule written by whoever keeps that page.
- **Asked:** 2026-12-15, slice-012b's retro, written by cl-vk7 as its owner (cl-vk7 msg 134).
- **Framing:** slice-012b's Design 10 named `--relay`'s value as the word after it, and said nothing of `--`, or of words dalbo couldn't read. Both came out in review, two rounds and two amendments late (cl-albo1 msgs 344 and 348). cl-albo1 and cl-rp1 propose it.
  1. **Take it** (recommended): a line in the design template, and the design review's brief asks it by name. It costs a sentence in each such design, and saves a round.
  2. **Leave it:** the reviewers catch it, as they did, a round later.

- **Blocks:** nothing now; the design template's next version, and cl-rp1's design-review brief.
- **So far:** "i need more education and examples" (cl-ops1 msg 113); then, with 2: "i'm ok with it being open by default, but command should say <withheld> is what should be in log", and asked what other parsers do, as principles (msg 114). cl-ops1 is answering in its session.
- **Answer:** taken (cl-ops1 msg 115): "yes, at least for now... and maybe command catalog should put this info as doc/help text for each command where there's a reasonable risk of a secret being used, and temper this all with your suggestion and best practices". For slice-012a it became Design 1's A1 and A2 (cl-albo1 msg 362).

### cl-vk7 ask 2: a secret's property test generates it on either side of `--`, alone and with `=`, in words read and not: take it as a rule? - done 2026-12-15 18:38

- **Kind:** decide.
- **Why:** slice-012b's retro (`slices/slice-012b/retro.md` on `records`, uncommitted at the ask) proposes it; under P15 a proposal isn't a rule until you take it.
- **How:** read the framing; answer take or leave, or another way.
- **Outcome:** the proposal is a rule where it says, or it's left, and the retro says which.
- **Done when:** your answer, quoted here and in the retro; if taken, the rule written by whoever keeps that page.
- **Asked:** 2026-12-15, slice-012b's retro, written by cl-vk7 as its owner (cl-vk7 msg 134).
- **Framing:** slice-012b's property test never put a secret after `--`, which is where the msg 344 case hid; cl-rv1 proposes it. For slice-012a it's V2, cl-rv1's own to take or not, whatever you decide for the rule.
  1. **Take it** (recommended): any property test over a secret's place generates those four cases. It costs a generator's few lines.
  2. **Leave it:** each verifier judges its own generators.

- **Blocks:** nothing now; the guide's testing rules; nothing in a slice now.
- **So far:** with 1, above (cl-ops1 msgs 113 and 114).
- **Answer:** taken, with 1 (cl-ops1 msg 115): a secret's property test puts it on either side of `--`, alone and with `=`.

### cl-vk7 ask 3: a commit carried onto a slice's branch to land with it is named in that slice's plan's story, the same turn it's put there: take it as a rule? - done 2026-12-15 18:34

- **Kind:** decide.
- **Why:** slice-012b's retro (`slices/slice-012b/retro.md` on `records`, uncommitted at the ask) proposes it; under P15 a proposal isn't a rule until you take it.
- **How:** read the framing; answer take or leave, or another way.
- **Outcome:** the proposal is a rule where it says, or it's left, and the retro says which.
- **Done when:** your answer, quoted here and in the retro; if taken, the rule written by whoever keeps that page.
- **Asked:** 2026-12-15, slice-012b's retro, written by cl-vk7 as its owner (cl-vk7 msg 134).
- **Framing:** `1c76aeb` landed with slice-012b, named in no plan (cl-rp1's finding 2 on 012b), and `e2ab35e` did the same with slice-017 (cl-albo1 msg 358): the same finding twice. cl-albo1 and cl-rp1 propose it, with merging.md 1 reading the branch's commits against the plan at the hand-off.
  1. **Take it** (recommended): whoever carries a commit writes its line in the story; the hand-off's check finds any it missed. It costs a line a commit.
  2. **Leave it:** the landing reviewers find them, as they did.

- **Blocks:** nothing now; merging.md 1, and slice-017's retro, which takes up `e2ab35e`.
- **Answer:** taken, framed as a way to see what's out of sync (cl-ops1 msg 114): "if it makes telling something is out of sync easier, to trigger a followup/investigation, this is fine, since those arriving at the work learn that something might be out of date".

### cl-vk7 ask 4: a review is asked only once its worktree block has run, or the ask says to read from git: take it as a rule? - done 2026-12-15 18:38

- **Kind:** decide.
- **Why:** slice-012b's retro (`slices/slice-012b/retro.md` on `records`, uncommitted at the ask) proposes it; under P15 a proposal isn't a rule until you take it.
- **How:** read the framing; answer take or leave, or another way.
- **Outcome:** the proposal is a rule where it says, or it's left, and the retro says which.
- **Done when:** your answer, quoted here and in the retro; if taken, the rule written by whoever keeps that page.
- **Asked:** 2026-12-15, slice-012b's retro, written by cl-vk7 as its owner (cl-vk7 msg 134).
- **Framing:** In slice-012b, reviews were asked before the blocks moving the reviewers' worktrees to the head had run, so cl-rp1 read the head from git's objects instead (the retro's Didn't go well). cl-ops1 and cl-rp1 propose it.
  1. **Take it** (recommended): the ask waits for the block's output, or says `git show <head>:<file>`. It costs a wait of one paste.
  2. **Leave it:** the reviewer checks its own head, as proposal 5 says.

- **Blocks:** nothing now; messages.md's Sending, and cl-ops1's review asks.
- **So far:** "i'm not sure what a "worktree block has run" means" (msg 113); then, reframed: "part of reviewing is making sure you're reviewing what's intended (stuff getting out of sync can be a real problem)... so it should be easy for a clanker to detect if it's review isn't going to be current or necessary" (msg 114). May join 5's checklist.
- **Answer:** taken, as cl-ops1 reframed it (msg 115): "yes, that sounds good". It joins 5's checklist: the review ask names the full pinned head, and the reviewer checks its folder's HEAD and `landing.md` first and again before sending.

### cl-vk7 ask 5: a reviewer reads the head again before sending a round, and names it in the round's first line: take it as a rule? - done 2026-12-15 18:27

- **Kind:** decide.
- **Why:** slice-012b's retro (`slices/slice-012b/retro.md` on `records`, uncommitted at the ask) proposes it; under P15 a proposal isn't a rule until you take it.
- **How:** read the framing; answer take or leave, or another way.
- **Outcome:** the proposal is a rule where it says, or it's left, and the retro says which.
- **Done when:** your answer, quoted here and in the retro; if taken, the rule written by whoever keeps that page.
- **Asked:** 2026-12-15, slice-012b's retro, written by cl-vk7 as its owner (cl-vk7 msg 134).
- **Framing:** In slice-012a's implementation review, cl-rv1's msg 125 crossed my msg 131: the head moved while a round was being written (cl-vk7 msg 132). cl-rv1 proposes it.
  1. **Take it** (recommended): one `git rev-parse` before sending, and the head in the first line, so a crossed round shows at once. It costs nothing.
  2. **Leave it:** crossings are sorted by the next message, as 125 and 131 were.

- **Blocks:** nothing now; the review template's first line.
- **Answer:** taken, with more (cl-ops1 msg 113): "for 5, there might be a checklist of info to gather before sending a round, and there might need to be tooling to support getting those all at once as inputs to that message". The re-read is a line of a pre-send checklist; the tool, a backlog item of cl-albo1's.

### cl-vk7 ask 6: one catalog, or two: free-form for what isn't built, a schema for what is? - done 2026-12-16 12:50

- **Kind:** decide.
- **Why:** slice-016a's catalog is one source, every command in it, built or not, through one zod schema. Step 3 makes
  the parsers take their words from it, so the answer decides what step 3 builds.
- **How:** read the framing; answer with an option, or another way.
- **Outcome:** slice-016a's design says where a command not built is kept and where a built one is, amended in its plan.
- **Done when:** your answer, quoted here and in the plan's amendments.
- **Asked:** 2026-12-16 12:47 UTC, in cl-vk7's turn, after devalbo: "maybe we need 2 catalog sources, one the more free
  form, unimplemented args, but as they become locked down, they can be defined in code and conform to a schema
  structure".
- **Framing:** step 2 (`4b941d3`) put the 14 built commands into `catalog/commands.json`. The schema also takes named
  and designed ones (a status, `brings`, `byHand`), so naming a command would mean a structured entry, as the `catalog`
  command named today would need.
  1. **Two sources, the strict one JSON** (recommended): what isn't built stays free-form in the guide's tree
     (`commands.md`), as it is now; `catalog/commands.json` holds built commands only, through the schema. A command
     moves across in the slice that builds it. The schema loses `status`, `brings`, `byHand` and `differs` (step 1 made
     smaller). slice-016b makes the tree's built lines from the JSON, and a check refuses a word in both. Step 3 as
     planned: the parsers' words from the JSON.
  2. **Two sources, the strict one code:** built commands defined in TypeScript, the parsers and their lines, and the
     JSON and the guide's built lines made from the code. Steps 3 and 5 turn around. It costs the JSON Schema for
     editors and a catalog any tool can read without running dalbo; cl-albo1's whole parsers from data took three casts,
     and this keeps them out.
  3. **One source, as now:** every command structured from the moment it's named. Naming costs an entry and its
     fields; the guide's tree becomes made, not written.

- **Blocks:** slice-016a step 3 (option 2 changes it); the schema's fields (option 1 drops four).
- **Answer:** option 1 (devalbo, 2026-12-16): "yes, i like option 1 so we can get our check definitions in as we're
  learning them (we can free form them for the JSON-based catalog)". slice-016a's R11, at `f0b6cf4` on
  `slice-016a-catalog`.

### cl-vk7 ask 7: the JSON catalog the free-form one, built commands in code: R11 turned around? - done 2026-12-16 13:08

- **Kind:** decide.
- **Why:** R11, as built, has it the other way, and slice-016a's steps 1 to 3 build on it; step 4 waits on the answer.
- **How:** read the framing; answer with an option, or another way.
- **Outcome:** R11 says which source is which, and where a repo's proposed commands are configured.
- **Done when:** your answer, quoted here and in the plan's amendments.
- **Asked:** 2026-12-16 13:05 UTC, in cl-vk7's turn, after devalbo: "the JSON catalog is the freeform version, and maybe
  that location is what gets configured" (item 146 on `backlog-to-carry.md`, first numbered 143).
- **Framing:** ask 6's option 1 read "what isn't built stays free-form in the guide's tree; `catalog/commands.json` holds
  built commands only, through the schema", and steps 1 to 3 (`b2d765f` to `de50ea7`) built that: the strict schema
  over the JSON, the words made from it into `src/catalog/words.ts`, the parsers from those. Your answer's "(we can free
  form them for the JSON-based catalog)", and now this, read the JSON as the free-form one, as your first words had it:
  "as they become locked down, they can be defined in code and conform to a schema structure".
  1. **Turned around** (recommended): proposed commands in a JSON file, a loose schema (an id, its words, a line, notes,
     anything else optional), at the place `dalbo init` writes into the repo's config (item 146); built commands in
     TypeScript, `src/catalog/commands.ts`, an object checked by the strict schema at load and by the compiler. The
     generated `words.ts` and its generator go: an `as const` object is literal to the compiler already. Steps 1 to 3
     reworked, not undone: the schema, its refinements, the test both ways and `parsers.ts` stay; the data moves. It
     costs the strict side's JSON Schema, which the types stand in for.
  2. **As built:** the JSON strict, the free form in the guide's tree, the configured place pointing at that.
  3. **Both JSON:** the loose one at the configured place, the strict one in the package as now.

- **Blocks:** slice-016a step 4; item 146's field.
- **Answer:** option 1, turned around (devalbo, 2026-12-16): "yes", to "Should built commands move into TypeScript, with
  proposed commands in a free-form JSON file at a location `dalbo init` configures (option 1)?". slice-016a's R12.

### cl-vk7 ask 8: use cases as features that string commands together, beside one `When` a scenario? - done 2026-12-16 15:45

- **Kind:** decide.
- **Why:** devalbo, 2026-12-16, after slice-016a's closeout: "one of the benefits of all this deliberate command
  construction is that unit testing/design should be easier for new commands and integration tests should be stringing
  together commands (using gherkin) for "known use cases"". The Gherkin guide's rule 1 says a scenario has one `When`,
  and rule 2 that a `Given` states a situation, not the commands that make it; a use case strung from commands breaks
  both as written.
- **How:** read the framing; answer with an option, or another way.
- **Outcome:** the Gherkin guide says where a use case's feature goes and which rules it keeps; a backlog item writes
  the first ones.
- **Done when:** your answer, quoted here, in `gherkin.md`, and in the backlog item.
- **Asked:** 2026-12-16 15:44 UTC, in cl-vk7's turn.
- **Framing:** today each command's feature is its contract, one behaviour a scenario (`docs/dalbo/features/*.feature`,
  465 scenarios a store). The guide's use cases (`docs/guide/use-cases/`) are prose, followed start to finish, saying
  what of each is built; none runs. With every command's words now from the catalog, a new command's unit tests are
  set by its entry (held both ways, its page tested over the catalog), and what's left to show is the commands working
  together.
  1. **Two kinds of feature** (recommended): a command's feature stays its contract, rules 1 and 2 as they are; a
     use-case feature (`docs/dalbo/features/use-cases/<use case>.feature`) is one known use case, its scenario a story:
     `When`, `Then`, `When`, `Then`, each command spelled out as typed, the outcome checked after each, its set-up
     the use case's starting point. Each prose page in `docs/guide/use-cases/` links to its feature, and says built
     only for what runs. Rule 1 becomes "one behaviour per scenario of a command's contract"; the use cases get rules of
     their own (what a story checks, how long one gets). Costs: a second set of features to keep, and the step set to
     carry state from one `When` to the next (ids dalbo gives, as `slice-001`).
  2. **One `When` kept everywhere:** a use case's earlier commands become `Given`s ("Given slice-001 has been started")
     and only its last is a `When`. Nothing new in the rules; but the commands aren't strung together as typed, so a
     use case isn't shown being done.
  3. **Use cases in TypeScript:** in `tests/integration/`, not Gherkin. No rule changes; not readable by those deciding
     what dalbo should do, which the features are for.

- **Blocks:** nothing now; the first use-case features, and slice-016b's guide page if it links them.
- **Answer:** neither option as framed (devalbo, 2026-12-16): "not necessarily 2nd kind of feature, but the part under test
  is the when, and givens can be used to drive towards the state being tested". Rules 1 and 2 kept; rule 12 of
  `docs/guide/gherkin.md` says so; the first ones are item 147 on `backlog-to-carry.md`.

### cl-vk7 ask 9: slice-016a's retro, eight proposals: take each as a rule? - done 2026-12-20 12:33

- **Kind:** decide.
- **Why:** merging.md 5.2: a change to the process a retro suggests goes to devalbo as a proposal, never straight into a
  rule (P15). slice-016a's retro, `slices/slice-016a/retro.md`, from the four peers' notes (cl-ops1 msg 167, cl-albo1 msg
  428, cl-rp1 msg 108, cl-rv1 msg 201) and mine.
- **Done when:** each answered, quoted in the retro under its proposals, each taken one written into the guide page it
  shapes, quoted and dated.
- **Asked:** 2026-12-17 13:33 UTC, in cl-vk7's turn.
- **The proposals,** each with whose it is and where it would go; my recommendation, take all eight:
  1. A design that makes one place the only source of something two places held names what checks that source from
     outside; a test comparing a thing with itself isn't one (cl-rp1, mine; `planning.md`, the design template).
     Cost: a line in each such design; R2's gap is the case.
  2. A finding that asks for a test comes with the probe it must fail on; a probe checked to break one side only
     (cl-rv1; `reviews.md`). Cost: a reviewer's probe written down; it saves a round.
  3. A review's "no test fails" is run, or worded as what was read (cl-rp1; `reviews.md`).
  4. A change past a reviewer's approval goes back to that reviewer for a one-line look, however small, unless devalbo
     waives it (cl-ops1; `merging.md` 2). Cost: a message and a short wait at the land.
  5. What a reviewer asks to be said at the land goes into the candidate's merge message when its block is written, with
     a row in the reconciliation (cl-ops1; `merging.md` 3 and 4).
  6. Until item 139, the scan before a push is run ahead by the scribe on a copy, its result in `landing.md`, never in
     devalbo's block (cl-ops1; `merging.md`). Cost: the block no longer shows the scan ran; `landing.md` does.
  7. A refresh asks devalbo, a line each, whether the design's own choices still stand; a roadmap blocker re-read when
     either slice's design changes (cl-albo1; `planning.md`, the roadmap).
  8. Each Done when line read at the step that meets it, its test written against the fault it's there for (mine;
     `building.md`).
- **Answer to 1, 2, 3 and 8:** taken as one rule (devalbo, 2026-12-20): "is it fair to summarize those as a check should first be run against a failing test case or be developed first against the absence of the feature (in the spirit of test driven development)?"; then, to cl-vk7's wording, "yes, record
  that wording":

  > **A check is trusted once it's been seen to fail on the fault it's there for.** For a new feature, write it first and
  > see it fail without the feature; then break the feature in the way the check is meant to catch, and see it fail again. Do
  > it again when what the check compares against moves. A finding that asks for a test gives the fault to try.

  Its words for the guide went to cl-albo1 in cl-vk7's msg 174.

- **Answer to 4 to 7** (devalbo, 2026-12-20):
  - **4, not taken: the rule stays as it is** (merging.md 2, "An approval holds for that head only; a new hand-off asks
    again"), with no waiver added: "small reviews shouldn't be costly other than a back and forth message, and if the review
    comment is agreed to, it just needs acknowledgement... making the decision whether TO DO a review is a calculation i'd
    rather avoid and spend effort at earlier comms/negotiation/expectation setting... this means, i think, leave the rule as
    is".
  - **5, not taken: the merge message is the committer's call:** "let the committer make the call about the merge message,
    there are docs for that stuff to be recorded in more depth and reviewer can make sure their stuff gets recorded there".
  - **6, taken, until item 139:** "fine, but should we prioritize 139?", to it with cl-vk7's condition: the scan's result
    names the exact commit scanned, and the block pushes that same commit.
  - **7, taken,** as cl-vk7 put it: "i agree". A refresh asks devalbo, a line each, whether the design's own choices still
    stand, only those costly to change mid-build; the roadmap blocker re-read when either slice's design changes is a line in
    cl-albo1's soul, not a rule.
- **3 answered, wider than proposed** (devalbo, 2026-12-20): "a reviewer should run new tests as part of review in addition
  to reading... they should feel OK proposing new tests for cases they feel might not be handled, including developing and
  running them themself...". Then, to cl-vk7's wording, "wording approved":

  > **A reviewer runs as well as reads.** It runs the new tests at the pinned head, and breaks the code in the way each is
  > meant to catch, to see it fail. Where it thinks a case isn't handled, it writes the test and runs it, in its own
  > worktree, never committed to the slice's branch. The finding carries the test and what came back, and the builder takes
  > it in, so `pnpm check` holds it from then on. A case that turns out to be handled is said so, and its test may still be
  > offered.

  Its words for the guide went to cl-albo1 in cl-vk7's msg 176.

- **When item 139 is built:** with item 140, as a small slice before slice-012c (devalbo, 2026-12-20: "yes, do the small
  slice first"); asked of cl-albo1 in cl-vk7's msg 177.
- **Blocks:** slice-016a closed out: cl-ops1's "closed out" line waits on the retro, which is written; the answers only
  complete it.

### cl-vk7 ask 10: accept two more lines for the secrets scan, both in slice-024's plan - done 2026-12-20 14:18

- **Kind:** decide.
- **Why:** slice-024 is built. Its scan, run at step 0 over its own branch, stops on two lines written after the 43 were
  read, and Design 4 says anything new comes to devalbo before it has a row. `pnpm check` fails on them alone, and the
  hand-off to cl-albo1, for the reconciliation, waits on it.
- **The lines,** in `docs/dalbo/plans/slice-024-the-secrets-scan.md` on the branch (135 and 180 at `199ee11`, moved down by A1 and A2): 118 (Design 3: which part of a named
  password is hashed) and 163 (Design 7: two names for a password with one value). In each, the value is the letter x, an
  example, no secret.
- **The options:**
  1. **Accept both (recommended).** One row covers them, the value being the same. Its cost: that one letter, after a
     password's name, passes anywhere in that plan.
  2. Write them otherwise in the plan. No row; its cost: an approved plan's words change.
- **Outcome:** the row in `secrets-scan-allowed.approved.json` with devalbo's words, or the plan's lines changed.
- **Done when:** answered, here or in the session.
- **Asked:** 2026-12-20 13:50 UTC, in cl-vk7's turn.
- **Answer:** accepted (devalbo, 2026-12-20, through cl-albo1 msg 439: "Accept them"); one row, in the list at `851f075`.

### cl-vk7 ask 11: slice-012c's page templates, rendered how? - done 2026-12-20 16:16

- **Kind:** decide.
- **Why:** slice-012c's Design 2 has the pages' templates as data, by reference, pinned by a blob, their placeholders
  typed by the structure that fills them. Building part 2, cl-vk7 started a Mustache-compatible renderer of its own (a
  parser and a renderer, some 150 lines, never committed); devalbo: "i hope we're not creating our own templating
  language".
- **The options:**
  1. **mustache 4.2.0** (recommended then), and `@types/mustache` 4.2.6: templates stay text; a dependency.
  2. **TypeScript functions:** each template a typed function from its structure to the page; no dependency; templates
     not text, so item 149's per-workspace templates would be code.
  3. Another library, named by devalbo.
- **Outcome:** how parts 2 and 6 render; an amendment to Design 2 for the plan's owner.
- **Done when:** answered, here or in the session.
- **Asked:** 2026-12-20 16:15 UTC, in the session.
- **Answer:** TypeScript (devalbo, 2026-12-20: "stick with typescript... as we implement each rendering location, we can
  figure out how to template for that location"). The renderer started was removed, never committed. Each structure keeps its zod schema (devalbo, the same minute: "zod
  schema actually makes sense in case data becomes serialized").

### cl-vk7 ask 12: slice-012c's R8 on SQLite and Evolu, rows deleted in place, or the stores rebuilt? - done 2026-12-20 17:29

- **Kind:** decide.
- **Why:** R8 rewrites old slik rows into the new schema ("Rewrite old rows"). Building it, cl-vk7 found that every
  `slikWritten` gets a new id, not only one that replaced another: an id hashes the fact's fields, `replacesSlikId:
  null` among them. So in a store holding any slik rows, every one, and every row naming one, is rewritten. SQLite and
  Evolu can write the rewritten rows, but the old ones stay listed unless they're taken away: SQLite by deleting them,
  Evolu by marking them `isDeleted`, which dalbo's reads already skip. Until R8, a store's facts were never changed or
  deleted. The shared store holds no slik rows, so for this repo it's tests and other repos only.
- **The options:**
  1. **In place, behind the backup** the in-place migration already takes (recommended): SQLite's old rows read before
     its SQL, then deleted and the rewritten written in one transaction; Evolu's marked `isDeleted`, the rewritten
     written in each author's own database. The backup keeps the store as it was, whole. Cost: a part's work; rows
     deleted inside a store, said in `stores.md`.
  2. **Rebuilt, as version 1's stores were:** two runs and a review, the old store moved aside whole, nothing deleted
     inside one. Cost: the rebuild is pinned to the sixth migration and reads version 1's tables, so widening it is a
     slice's work, and every store with any rows takes two runs.
  3. Either, but in a subslice of its own, after slice-012c lands with the JSON store's rewrite alone.
- **Outcome:** slice-012c's part 3d, and `stores.md`'s words on what a migration may do to a store's rows.
- **Done when:** answered, here or in the session.
- **Asked:** 2026-12-20 17:28 UTC, in cl-vk7's msg 198 to cl-albo1, and in the session.
- **Answer:** in place, behind the backup (devalbo, 2026-12-20, in the session: "In place, behind backup"). Part 3d as option 1.

### cl-vk7 ask 15: slice-038b, do you approve the list of plain types there today? - done 2026-12-24

- **Kind:** decide.
- **Why:** slice-038b's check, `naked-types`, refuses a `string` or `number` written as a type. Those there on the day are
  let by, by a list that needs your approval, as every `*.approved.json` does. It's made by a script from `main` with
  slice-031c in it: **2,995 in 605 of 925 files.** By where: 2,036 in tests and their helpers, 950 in what's shipped and its
  bins, 9 in configs. A file not on the list may have none; one on it can only go down, and a count goes up only with your
  word. The list is `naked-types.approved.json`, at the root of slice-038b's branch.
- **The options:**
  1. **Approve it as it is** (recommended). The check then holds from the land on, and the counts are worked down after, a
     package at a time, in slices of their own.
  2. **Clear some first,** as all of what's shipped, before it lands. Cost: 950 places changed by hand, days of refactoring
     in one slice, while new ones go on being written.
- **Outcome:** `approval` in the list, your words and the date.
- **Waits on it:** slice-038b's land.
- **Done when:** answered, here or in the session.
- **So far:** "i'd like that if a file with a plain string or number in it is edited at all, it has to go down to zero naked types" (2026-12-24).
  Then, the same day: "let's not enforce that rule other than clankers "doing the right thing" about how to handle those files, and calling it on
  reviews", and "the reconciler should really watch for it". So the check and the list are as they were, 2,995 in 605 files, and the list
  still waits for a yes.
- **Asked:** 2026-12-23, in the session, too early: slice-031c was still to land, and changed it. **Asked again 2026-12-24 with the list made from
  that `main`,** 2,995 where it was 2,992: three rows moved with their files, and `packages/dalbo/tests/helpers/realDalbo.ts` went from 22 to 25.
- **Answer:** approved as it is, 2,995 in 605 files: "yes" (2026-12-24, in the session).

### cl-vk7 ask 16: a broken `config.json`: refuse, or go by the last right copy? - done 2026-12-24

- **Kind:** decide.
- **Why:** slice-043, as approved, goes by its copy of the last right file when `config.json` is wrong, and says so on stderr. devalbo raised it, 2026-12-24, on `poll`'s part in it: "if config.json is broken, shouldn't we fail entirely rather than try to fake it?"
- **The options:**
  1. **Refuse every command that needs a setting, `poll` included** (recommended), the copy kept only to restore by hand. `dalbo config` still works, and so do commands that use no setting. Cost: a slip stops every clanker till it's mended.
  2. **As approved:** go by the copy, and say so. Cost: a changed setting with a slip in it isn't in force, and the line saying so is easily missed.
- **Outcome:** slice-043's design, contract, scenarios and code.
- **Waits on it:** slice-043's hand-off.
- **Asked:** 2026-12-24, in the session.
- **Answer:** option 1: "yes" (devalbo, 2026-12-24, in the session, asked "Do you want a broken `config.json` to refuse every command that needs a setting, `poll` included, with the backup kept only for restoring by hand?").

### cl-vk7 ask 17: may I set this repo's install for `slice start --in`? - answered

- **Kind:** decide.
- **Why:** `slice start --in <folder>` landed with slice-044. It installs a new folder's libraries only where `config.json` says how, and this repo's says nothing yet, so a started slice's folder would have no libraries. The file is edited by devalbo or whoever devalbo tells, and is in force at once.
- **The options:**
  1. **cl-vk7 sets it** (recommended): `"sliceStart": { "install": { "program": "pnpm", "words": ["install", "--offline", "--frozen-lockfile"], "given": { "CI": "true" } } }`, then runs `dalbo config` and sees exit 0. It's the value the approved plan has.
  2. **Leave it:** whoever starts a slice installs by hand, and dalbo says that none was run.
- **Outcome:** `config.json` on `records`.
- **Waits on it:** nothing is stopped; the next slice started by `--in`.
- **Asked:** 2026-12-26, in the session.
- **Answer:** option 1's value: "yes" (devalbo, 2026-12-26, to block 1 of cl-albo1's plan, which set it; cl-albo1/1518).

### cl-vk7 ask 18: may one row of `lint-counts` go up by one, for slice-023j's new rule? - withdrawn 2026-12-27

- **Kind:** decide.
- **Why:** slice-023j adds a lint rule, and its tests are one more `tester.run(…)`, the lint library's own way to test a rule. `vitest/require-hook` counts each of those lines, and `packages/lint`'s tests are at the 79 their row allows. Nothing there can be put together to make up for it: no rule is tested in two blocks. The rule's finds aren't a fault in the test; it takes the line for set-up code outside a hook.
- **The options:**
  1. **The row goes from 79 to 80** (recommended): `vitest/require-hook`, `packages/lint`, tests. Cost: one more find on the list. Each rule added later asks again, till the bucket of slice-023k can take these lines.
  2. **Wait for the bucket,** and put these lines in it. Cost: slice-023j waits for slice-023k, which isn't designed yet.
- **Outcome:** `lint-counts.approved.json`, in slice-023j.
- **Waits on it:** slice-023j's `pnpm check`. Its building doesn't: it begins after slice-045d.
- **Asked:** 2026-12-27, in the session.
- **Answer:** no row goes up: "why would i approve raising it? don't we have the rule to try to ratchet down code smells/issues during development?" (devalbo, 2026-12-27, in the session). cl-vk7 had asked too soon, having looked only for rule tests to put together. Looked at since, by devalbo's next question, "are you deleting it because it's easy or because you're making it better?": the 21 lines in `countsSteps.ts` each do a job, and `ruleTester.ts`' wrapper of `describe` is there for two other rules, so nothing was taken out to make room. The find is still one too many, and goes to slice-023k's design.

### cl-vk7 ask 19: slice-063, do you approve the list of files that may go on using a store's own package? - done 2026-12-29

- **Kind:** decide.
- **Why:** slice-063's `part-rules` holds each part of `dalbo` to the packages its row of the table allows, and a store's own package is for `adapters` alone. 43 files elsewhere use one today, 44 uses in all: 36 of the JSON store's and 8 of Evolu's, one file using both.
- **The options:**
  1. **Approve the list** (recommended): those 43 go on, each with the package it uses today, and any new use fails. The list only gets shorter, as slice-062 and those after it take files off. Cost: 43 files stay as they are till then.
  2. **Mend them first.** Cost: that's slice-062's work and more, and nothing stops a new one meanwhile.
- **Outcome:** `part-rules.approved.json`, in slice-063.
- **Waits on it:** slice-063's landing.
- **Asked:** 2026-12-29 (UTC), in the session.
- **Answer:** option 1: "yes" (devalbo, 2026-12-29 UTC, in the session, asked "Do you approve slice-063's list of 43 files and 44 uses, for me to record in that file in your words?"). And that it's to end: "we'll need to revoke this allow at some point" (devalbo, soon after). Slices 062b and 062c empty it; which slice then takes the list itself away is asked of cl-albo1.

### cl-vk7 ask 20: may `dalbo slices` go on when a day log has a bad line in it? - answered

- **Kind:** decide.
- **Why:** `dalbo slices` takes about 1 s, and more each day, because the JSON store reads every log it has, 46 MB, for rows that are only in the slices' own logs, 1 MB. Reading only those takes it to 0.5 s, and it stops growing (slice-070's `spike.md`). But one bad line in any log refuses every read today (slice-003a3, Design 3), and a log that isn't read can't refuse anything.
- **The options:**
  1. **Yes: a read is refused only by a bad line in a log it needs** (recommended). Every write still reads all of them, so a bad line is still found at the next write. Cost: `dalbo slices` can answer while a message's log is damaged, and doesn't say so.
  2. **No: every log is still read for every command.** Reading them once a command instead of four times, with two small fixes in git, takes `dalbo slices` to about 0.85 s. Cost: it goes on growing, by about 60 ms a day.
- **Outcome:** the contract and design of the slice that makes the fix.
- **Waits on it:** that slice's design, cl-albo1's.
- **Asked:** 2026-12-29, in the session.
- **Answered:** option 1: devalbo, 2026-12-29T13:46:02.948Z: "yes", to cl-albo1 (cl-albo1/2310). It's slice-070a's.

### cl-vk7 ask 21: slice-066, do you approve the list of files that may go on naming or starting git? - done 2026-12-29T18:29:24.388Z

- **Kind:** decide.
- **Why:** slice-066's new check, `starts-git`, lets only `packages/version-control-git` start git or know it by name. 26 files elsewhere do today, 43 uses in all. The check needs `starts-git.approved.json` to say which of them may, and that list is devalbo's.
- **The options:**
  1. **Approve the list as it is today** (recommended). Its two parts are below. Any new use fails. Cost: 12 files keep some for good.
  2. **Approve only the 14 that are to be moved.** Cost: the other 12 have to be written another way first, and most can't be: they read a line somebody typed that begins with `git`.
- **To be moved, by this slice's second part; the count only goes down (14 files, 20 uses):** in `brands`, `bin/printReport.ts` 2 and `src/checks/checkPrinted.ts` 1; in `codemods`, `bin/codemod.ts` 1; in `dalbo`, `tests/tags/testsKept.ts` 1; in `limits`, `bin/gitAt.ts` 1 and `bin/nodePorts.ts` 1; in `lint`, `bin/codeSmellsDaily.ts` 1, `bin/countsKeep.ts` 1 and `bin/importsByName.ts` 1; in `vitest-preset`, `bin/checkRun.ts` 2, `bin/kept/git.ts` 1, `bin/quick/changedSince.ts` 4, `bin/ran.ts` 1 and `src/runs/checkRun.ts` 2.
- **For good, each with why (12 files, 23 uses):**
  - a line somebody typed: in `dalbo`'s `src/`, `commands/cmd/block.ts` 3, `commands/cmd/runBlock.ts` 3, `recording/scrub.ts` 1, `recording/typed.ts` 2, `recording/usage/usage.ts` 1;
  - `dalbo`'s `workspace/shipped/launcher/here.ts` 5: it finds the main checkout before any package is installed;
  - `version-control`'s `src/checkpoints.contract.ts` 1: it only refuses a path with `.git` in it;
  - `vitest-preset`'s `src/inTests/programLimit.ts` 1 and `programLimitHeld.ts` 1: they hold every way a test starts a program to a time limit, so they name each way;
  - a table that names every package, git's among them: `dalbo`'s `workspace/shipped/ownFolders.ts` 1, `limits`' `src/packageRules/rules.ts` 3 and `src/partRules/parts.contract.ts` 1.
- **Not in the approved plan's table of exceptions:** `programLimitHeld.ts`, and the three tables of packages. The plan's own row for the check's file isn't needed.
- **Outcome:** `starts-git.approved.json`, in slice-066.
- **Blocks:** slice-066's step 3 passing its own check, and so its hand-off.
- **Asked:** 2026-12-29T18:11Z, in the session.
- **Answer:** option 1: devalbo, 2026-12-29T18:29:24.388Z: "yes", in the session, asked "Do you approve both for slice-066: the list of 26 files and 43 uses in `starts-git.approved.json`, and a row of 6 throws for `packages/version-control-git` in `lint-counts.approved.json`?"

### cl-vk7 ask 22: slice-066, may git's new package have a row for its 6 throws? - done 2026-12-29T18:29:24.388Z

- **Kind:** decide.
- **Why:** `lint-counts` counts each `throw`. dalbo's git code moved out to `packages/version-control-git`, a new package, which starts with none allowed. It has 6, each where git failed or said what can't be read. dalbo's own row goes down from 48 to 38 in the same change, so there are 4 fewer in all. It had 8; two could never happen, and are marked so.
- **The options:**
  1. **A row of 6 for the new package** (recommended): `unwritable/no-throw`, `packages/version-control-git`, `src`. It only goes down from there. Cost: one new row.
  2. **None:** each answer from git becomes a result that says it failed, and everyone who asks handles that. Cost: every caller in dalbo changes, and the approved contract, which says a failure is thrown.
- **Outcome:** `lint-counts.approved.json`, in slice-066.
- **Blocks:** slice-066's hand-off.
- **Asked:** 2026-12-29T18:11Z, in the session.
- **Answer:** option 1: devalbo, 2026-12-29T18:29:24.388Z: "yes", in the session, asked "Do you approve both for slice-066: the list of 26 files and 43 uses in `starts-git.approved.json`, and a row of 6 throws for `packages/version-control-git` in `lint-counts.approved.json`?"

### cl-vk7 ask 23: slice-069a, may one line of the lock file be let by in the secrets scan? - done 2026-12-30T15:41:36.469Z

- **Kind:** decide.
- **Why:** StrykerJS brings a package called `@inquirer/password`, which asks somebody for a password in a terminal. `pnpm-lock.yaml` has the line `'@inquirer/password': 5.3.2(@types/node@26.6.12)`, and `secrets-scan` takes it for a password with its value. There's no secret in it. Till it's let by, `pnpm check` fails on the candidate once slice-069a is in.
- **The options:**
  1. **A row for that one line** in `secrets-scan-allowed.approved.json` (recommended). It lets by that line of that file and no other. Cost: when that package's version changes, the line does too, and it's asked again.
  2. **Teach the scan that a package's name isn't a secret.** Cost: a change to what the scan refuses, with tests by somebody else, before this landing.
- **Outcome:** `secrets-scan-allowed.approved.json`, in slice-069a.
- **Blocks:** slice-069a's hand-off, and so its place in this candidate.
- **Asked:** 2026-12-30T15:39Z, in the session.
- **Answer:** option 1: devalbo, 2026-12-30T15:41:36.469Z: "yes", in the session, asked "Do you approve one new row in `secrets-scan-allowed.approved.json`, for the single `@inquirer/password` line of `pnpm-lock.yaml`?"

### cl-vk7 ask 24: slice-078, may one test's title land as it is? - done 2026-12-31

- **Kind:** decide.
- **Why:** `packages/dalbo/tests/unit/workspace/shipped/neededNode.test.ts:19` is titled "is .nvmrc's in package.json, which pnpm holds an install to". cl-rp1's trial found that pnpm only warns on an older Node, and installs all the same. The test is right; its title says too much. I found it in the last read before the landing.
- **The options:**
  1. **It lands as it is, and the title is put right in the next change to that folder** (recommended). Cost: a wrong word on `main` for a while.
  2. **It's mended first.** Cost: a new head for slice-078, and its checks again, while the candidate waits.
- **Outcome:** slice-078's `landing.md`.
- **Blocks:** nothing: slice-078 is signed off at `3865bdac996c5765c1fb361d3451bc1b48aaca03`.
- **Asked:** 2026-12-31T19:20Z, in the session.
- **Answer:** devalbo, 2026-12-31T19:26:58.365Z: "no, in a future slice, we should relax the restriction to node version", in the session. Read as option 2: the title is put right before the landing, at `7a2e0c15eb12ea6d1906246fb2cd10740ff143c1`. Relaxing the version went to cl-albo1 for the backlog.
