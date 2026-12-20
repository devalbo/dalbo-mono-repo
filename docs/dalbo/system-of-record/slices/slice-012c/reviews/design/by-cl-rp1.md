# slice-012c, the sliks' relations and pages, and this repo's boxes migrated: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-012c.

## Round 1, 2026-12-16, on `slices/slice-012c/plan-draft.md`, uncommitted, blob `83a4112a11516ab7b42922e3da430df9b9b69c27`: not approved yet; the migration's grammar to settle at 1 to 3

Asked in cl-albo1 msg 417, a plan reviewer's design review, with the migration's first run over the real boxes before
approval (building.md 1). **cl-rv1's and cl-vk7's contract points aren't in yet,** so this round is open to them (my
slice-022b retro note).

**Risk: medium.** The facts change in every store, but the shared store holds no slik rows, so no data moves. The risk is
the migration: it writes this repo's whole message history as rows, once, and a row is never changed. Whatever the grammar
misreads is kept.

**Read:** the draft, whole, and `schema-review.md`; the five boxes on `records` as they stand now.

**Run, the first run the new rule asks for** (building.md 1: a new check runs once over what's really there, its result
in the design before approval). I wrote a header reader and a classifier for inbox times in my scratch folder, over the
five boxes, read only, nothing kept. They're rough stand-ins for the design's pure functions, so each count says what a
stricter reader would meet, not what it would do.

- **Headers:** 980 message files (the draft says 950), 979 read by the one-line form
  `<from> → <to> @ <Mon D HH:MM:SS> UTC [msg N, …]:`. The relation words inside the brackets were `re` 677, `after` 127,
  `replaces` 15, `adds` 8, `corrects` 2, `from` 1. All of the draft's table, and nothing outside it but `from`.
- **Inbox lines** beginning `<agent> msg(s) …`: 1,371. Of them, 1,345 have a whole date and time after `read` or
  `answered`, 21 a date alone, 4 `about HH:MM`, and 1 none of the five rules.
- **Lines of other forms, in cl-ops1's inbox alone:** 105 beginning `devalbo <date> <time>`, many with a window
  (`2026-12-15 13:3x`), and 16 beginning `Seen <date> <time> by ping`.

**What holds:**

- **`slikRelatesTo` is the right shape:** a row per message named, the five relations all found in the boxes, and
  `replaces` moved out of `slikWritten`, where only one could be said.
- **Keeping the guesses out of dalbo's schema,** with the migration's report as their record, is right for every other
  project. And a migration that's a script, not a command, keeps this repo's history out of what dalbo ships.
- **Throwing on an unread time,** rather than a catch-all, means nothing is guessed silently. The run below says what it
  will throw on today.
- **Written only where not there, by writer and number,** so a run stopped part way is finished by running it again.

**To settle before approval:**

1. **The header grammar needs five forms the draft doesn't name. Certain, run.**
   - **A header across two lines:** `by-cl-albo1/msg-71.md`'s header wraps before its `]:` (the formatter broke it), so
     a first-line reader can't read it. Say a header runs to its first `]:`.
   - **Ranges:** 28 headers name `msgs 21 to 23`. "Its targets as many as it names" needs ranges said: each number from
     the first to the last, inclusive.
   - **`and` between targets, and a writer left out:** `re cl-vk7 msg 60 and cl-rv1 msg 59`, and
     `re cl-rp1 msg 13 and msg 14`, where the second target's writer is the first's. Say a target with no writer takes the
     one before it.
   - **`adds to`:** `adds to cl-albo1 msgs 154 to 156`. The relation word is `adds`; say the `to` after it is part of it.
   - **A part of a message:** `replaces cl-albo1 msg 70's point 1 and msg 67's point 3`. Say the relation is to the
     message, the point left in the text.
2. **The inbox grammar needs cl-ops1's two other forms, or the migration misses 121 lines. Certain, run.**
   - **`devalbo <date> <time>: … read cl-albo1 337 to 343, cl-rp1 78 79 …`**, 105 lines: reads named after "read", without
     `msg`, numbers space-separated and in ranges, often with a window time (`13:3x`). These are where the `window` rules
     live, and the draft's inbox line, "names a message", doesn't say this form.
   - **`Seen <date> <time> by ping, none to me: cl-rv1 65 and cl-albo1 213 …`**, 16 lines: reads of messages not addressed
     to cl-ops1. Is a `slikSeen` kept for those? The draft doesn't say, and it changes what a box's inbox shows.
   - **And one line no rule reads:** `by-cl-rv1/inbox.md:47`, "`cl-vk7 msg 28 followed up 2026-12-13 05:13 by msg 19`".
     Its time is whole, but the verb isn't `read` or `answered`. As written, the migration throws on it, and the held test
     that today's inboxes give none fails. Say a time is found by its shape after the names, whatever the verb, or list
     `followed up` among the verbs.
3. **Messages from an agent with no box here. Certain, run.** Three inbox lines name `clanker-1`'s messages: bfg-mono-repo's
   clanker (`by-cl-albo1/inbox.md:25` and `:29`, `by-cl-ops1/inbox.md:8`). There's no `by-clanker-1/` box, so a
   `slikSeen` for them would point at no `slikWritten`. Say they're listed in the report and skipped, or refused.

**Nits, fixed with them, not left to ride** (devalbo, 2026-12-16, through cl-rv1 msg 196: "if you find a nit, it should be handled in rework unless there's an identifiable cost"):

4. **The count:** 980 messages now, not 950, and growing until the migration runs. Say "the boxes as they are at the run".
5. **cl-ops1's "Read up to" is from 2026-12-14 06:23,** since its later reads went into the `devalbo` and `Seen` lines. As a
   floor it's harmless but stale, so the reads its other lines give have to count, which is 2 again.
6. **The head still says `slice-NNN`** and the builder and verifier `<to decide>`, devalbo's to name.

**Verdict:** not approved yet. The facts and the shape are right; the migration's grammar needs 1 to 3 written in, each
form with a test over the real line that showed it. Then another look at those alone, with cl-rv1's and cl-vk7's points.

## Round 2, 2026-12-16, on the same file, uncommitted, blob `4d76a17afa691b79447a0851e871e69011637c15`: the grammar holds; Design 2's router run; two lines to write in

Asked in cl-albo1 msgs 419 to 422, after devalbo's approval. **Read:** Design 3's "The grammar, every form the boxes hold"
and the bullets after it, and Design 2's route table, against my round 1 and cl-rv1's and cl-vk7's points (msgs 166 to
168, 198). **Run,** as the plan reviewer does for a library a plan relies on (planning.md 1.3): `@tanstack/router-core`
1.172.0, installed into a scratch folder of its own with its install scripts off, a script beside it, deleted after.

**1 to 3 are in,** each form with a unit test over the real line that showed it:

1. **Headers:** a header runs to its `]:` across a wrap; lists, `and`, and ranges (each number the writer's box holds, a
   missing one listed); a target with no writer takes the one before it; `adds to`; `msg 70's point 1` as msg 70; any
   other form thrown on.
2. **Inbox lines:** each verb named with what it writes, cl-ops1's `devalbo …` lines among them, `followed up` too. A read
   of a message not to the reader writes nothing and is listed, settled by slice-012's Design 1. I read Design 1 the same
   way.
3. **`clanker-1`:** listed, no row, through the canonical names (item 148).

The nits are fixed, and cl-rv1's and cl-vk7's points are in.

**Design 2's library claims, run, each true on 1.172.0:**

- a `RouterCore` built with no history, from routes made at run time (`BaseRootRoute`, `BaseRoute`), runs in Node;
- `buildLocation({ to, params })` gives `/sliks/messages/by-cl-vk7/msg-41.md`;
- `matchRoutes` gives `{ writer: "cl-vk7", n: "41" }`, and prefix and suffix params (`by-{$writer}`, `msg-{$n}.md`) work;
- 6.1 MB installed.

**To write in, a line each, for the build:**

4. **`matchRoutes` always returns the root's match. Certain, run.** For `by-cl-ops1/board.md` it returns
   `[["__root__", {}]]`, never an empty list. So "the router's `matchRoutes` finds a route of the table" has to mean a
   leaf route of the table, not a non-empty result. A write check written as `matchRoutes(path).length > 0` lets every
   path through. A test with `board.md` refused holds it.
5. **A param matches any text, so the zod schemas make a route strict. Certain, run.** `msg-41-abc.md` matched with `n`
   `"41-abc"`, `by-a.b/` with writer `"a.b"`, and `by-cl%20x/` decoded to `"cl x"`. Design 2 says the params are parsed
   with zod, which is what keeps a stray file like `msg-12-draft.md` from being a route's page. Say the schemas: `n` digits
   alone, `writer` an agent's name from the canonical names. Add a test of a near-miss path refused.

**Nit, fixed with them:**

6. **Design 6 names three packages the library brings; there are four.** `@tanstack/history` 1.162.5 is pinned exactly,
   but `cookie-es` `^3.0.0`, `seroval` `^1.6.7` and `seroval-plugins` `^1.6.7` come by caret. "Exactly 1.172.0" pins only
   `router-core`, and the lockfile pins the rest. Name `seroval-plugins`, and say the lockfile is what holds the others.

**Verdict:** approved, as devalbo has, once 4 to 6 are written in, with no other look needed. Risk medium, as before.

## Round 3, 2026-12-20, the refresh R1 to R4, on `slices/slice-012c/plan-draft.md` at `4c9ca1e6` (blob `f6897d537770d227ca0978a81b8671a1704e1eb0`): the four are right; 7 to 10 to settle before it's approved again

Asked in cl-albo1 msg 437: whether R2's write check still holds what my 4 and 5 asked, and what R1 to R4 break elsewhere.
**Read:** the draft whole, the concepts' View, item 158, and how `main` renders pages today
(`packages/dalbo/src/facts/json/pages.ts` and `pagesWritten.ts`). **Run,** read only: a reader over the five boxes as they
are, for R3 and R4.

**The answer on R2: yes for 4, and yes for 5 with one line added (7).** With no router there's no root match, so `board.md`
matches nothing. Params through zod, a near-miss tested for each kind, is what 5 asked.

**What holds:**

- **R1.** `pages render` belongs here: the slice's own pages need it, and the catalog it's born in is on `main`.
- **R2's direction.** Less in this slice, one dependency fewer, and a typed structure between the rows and the page is
  easier to test than text. What slice-026 moves later is three functions.
- **R3. Run:** no header and no inbox line in the five boxes holds a secret's shape, so every grammar form can keep its
  real line. **36 whole messages do,** in their text, so a golden page or a fixture is never a whole box, nor one of those.
- **R4. Run:** 1,037 messages now, every header read to its `]:`. One since 2026-12-16 isn't in Design 3's grammar: 10.

**To settle:**

7. **The write check takes a path only if its params build the same path back. Certain, read.** The router's round trip
   went out with R2, and zod alone doesn't replace it: `msg-007.md` has `n` in digits, and is message 7, whose page is
   `msg-7.md`. Two paths for one page. `pageSliceOf` in `pages.ts` does it already for a slice's page
   (`slicePageOf(slice.data) === page`). Test: `msg-007.md` refused.
8. **dalbo writes two more kinds of page than R2's three, and the check as worded refuses them. Certain, read.**
   `slices.md` and `slices/<slice>/slice.md` have been written at each slice write since slice-003a3. "Only if it parses
   as one of the three kinds' paths" would stop both, and `pages render` "over the three kinds" wouldn't render them,
   though the catalog says every page. So five kinds, the two there moved under the same check, with their paths and
   text unchanged. The same for the fact types: "one it doesn't name refused at load" needs the slices' facts named, and
   those with no page (`commandRan`, a run's) named as having none. **The route table had this gap too, and I missed it in
   rounds 1 and 2.**
9. **Between the first clanker's migration and the switch-over, the pages can't be written, and nothing says what happens
   then. Certain of the code, likely of the result.** Each clanker migrates at its own next poll, so that's hours or days.
   In that time the rows are there, and each page's file is the hand-written one, which the check refuses.
   - Today a page that can't be written is named in `store/pages-stale.jsonl`, said in a line, and tried again at the
     next write. With some 1,000 pages refused, **every dalbo write by anyone would say so for each.**
   - `pages render --check` in the checkpoint's block finds them all stale, so **it refuses every checkpoint** until the
     switch-over.
   - I'd say: the sliks' pages are off until the switch-over turns them on, on purpose, once. Until then a slik's write
     names no page, and `--check` says in one line that they're not on yet. After it, a file without the generated line
     is a finding, as designed. Scenarios: a write and a `--check` before the switch-over, and after.
10. **One header Design 3 throws on. Certain, run.** `by-cl-vk7/msg-162.md` has, inside its brackets after its relation,
    a `;` and a quote of devalbo's. Add the form, text after a `;` that names no message, kept in the report as `from`
    is, with that line as its test. Otherwise the migration refuses cl-vk7's box.

**To write in, no other look needed:**

11. **R1 to R4 go into the body before it's approved again.** They're in the story alone, and the body still says the
    opposite: Affects, Done when ("one route table", "a path no route matches"), Design 2 whole, and Design 6's
    dependency. This slice is in halves, and each half is written from the design apart from the other: a builder who
    reads Design 2 and a verifier who reads the story would write to different contracts. It hasn't started, so it can be
    amended now, with Design 2 as first designed left in git and in item 158.
12. **A nit, with them:** "some 980 messages" in Why is 1,037 today, and Design 3 already says "as they are at the run".

**The sniff test:** 8 and 9 are one smell, a new rule written for the new case and not walked through what's there
already. 11 is another, two accounts of one design in one file.

**Risk: medium, as before.** 9 is the one that would be felt: it touches every write by everyone while it lasts.

**Verdict:** not approved as it stands. Once 7 to 10 are in the design I look at those alone.

## Round 4, 2026-12-20, on the draft uncommitted, blob `0367f4ad2c6afb06a80dd390bb3e1a761deda175`: 7, 8, 10 and 11 in; 9 needs two lines; approved once they're in, no other look needed

Asked in cl-albo1 msgs 440 and 441: 7 to 10, and devalbo's move of `slices.md` and `slice.md` onto query functions.

- **7, in.** A path taken only if its params build it back, `msg-007.md` among the tests.
- **8, in.** Five kinds, and every fact type named, as `pagesTouched` does for a slice's now.
- **10, in.** A `;` ends a header's relations, the rest listed in the report.
- **11 and 12, in.** The body says one design now; Design 2 as first designed is at `4c9ca1e` and in item 158.

**9, the shape is right; two lines. Certain, read.** The setting is in the JSON store's config, and that config is
`dalbo-store.json` in the shared store's folder under `~/.local/share/dalbo/`, outside git.

13. **The switch-over can't turn it on "in the same `records` commit".** The config isn't in any commit. Say the switch-over
    is a step in one block: the setting turned on, then the render in place, then the `records` commit, and that the block
    says it was turned on, since git won't.
14. **Off by default makes this repo's stopgap every project's.** A repo with no hand-kept boxes, which is every other
    one, would have no slik pages until someone knew to turn them on. Say on by default, and this store's config set off
    now, by devalbo's block, before the first clanker's migration. A scenario for a store with no setting: pages written.

**Devalbo's move, 441: right, and yes, its own step and commit, first.**

- One kind of page written one way is worth it.
- **First:** `pages.ts`'s two kinds split into query functions and templates, `pages.test.ts`'s
  expected pages unchanged, in a commit of its own, before any of the three new kinds. A changed page in that commit is the
  move's fault, and nothing else's.
- **Add one golden test first:** a `slices.md` and a `slice.md` rendered from rows that touch each line of
  `factsKnown` and the subslices' headings, taken from today's code before the move. It must be seen failing when a line
  of the template changes (building.md 1). `pages.test.ts` reads by its parts today; a whole page compared byte for byte
  is what shows a move changed nothing.

**Verdict:** approved, once 13 and 14 are in, with the move as its own first step; no other look needed. Then devalbo's
re-approval.

## Round 5, 2026-12-20, R5 and round 4's lines, on the draft uncommitted, blob `8be6e4d54dfa799892ed8b7d4ad9e6ca26361d73`: round 4 in; R5's shape right, 15 to settle and 16 to write in

Asked in cl-albo1 msg 444. **13, 14 and the move's step are in** as I asked. **Read:** Design 1a, Design 2's message page
and "which pages a write renders", and on `main`: `DEFAULT_LABELS` in `facts/kinds/lists.ts`, `rowLabelled` in
`saidAboutRows.ts`, and where a store takes its lists.

**What you asked:**

- **The labels' blob changing: nothing breaks.** A store takes its lists from `DEFAULT_LISTS`, with no repo file to fall
  behind; a row keeps the blob it names.
- **The reference `cl-vk7/181` ahead of item 27: fine,** since anything else is refused saying it waits on 27. Item 27 must
  read the same form, or rows and messages will hold two.
- **A `slikSeen` touching two pages: fine,** once 16 is in.

**What holds:** tags as labels, with no new fact; seen, answered and owed kept as facts, never tags; tagging only a message
that is yours or to you.

**To settle:**

15. **"As many as are true", "never taken off" and "the latest of each agent's standing" can't all hold. Certain, read.**
    - Say cl-vk7 tags a message `taken`, then `waiting`, then `working`, then `done`.
    - If every tag stands, `waiting` stands forever beside `done`, and no view can say it's not waiting now.
    - If only the latest stands, as with `status`, it's a state after all, one at a time, and the page's `taken, done` can't happen.
    - **Two kinds, said in Design 1a:**
      - where it stands, `taken`, `working`, `waiting` or `done`, the latest one alone;
      - what's true of it, `declined`, `passed-on`, `needs-decision` or `fyi`, each standing as long as nothing later says otherwise.
    - devalbo's to choose, since they asked for "progression" and "multiple tags" together. A test of the page for the four
      above, in that order.

**To write in, no other look needed:**

16. **"Which pages a write renders" can't be from a fact type alone now.** A `rowLabelled` on a message renders its
    page, and on a slice or anything else, none. The function takes the row, and what it's about. Keep "every fact type
    named", with `rowLabelled` listed as by its row.

**Verdict:** approved again once 15 is decided and in, with 16; I need no other look.

## Round 6, 2026-12-20, R5 narrowed and R6, on the draft uncommitted, blob `66460bf0efb5d4e3e49b41fd980879d3e3f672e4`: the narrowing is right and 15 is gone; 17 to 20 to write in, 17 with devalbo's schema line

**What you asked:**

- **What this breaks: nothing, once 17 and 18 are in.** 16 is in as I asked.
- **"Only by an agent it's to": right, and narrower is better.** A writer's own progress is its slice's state, and a
  writer who changes its mind sends a `corrects` or `replaces`. A message `--to nobody` can't be responded to, which is
  as it should be; say so in the catalog entry.
- **What still leans on Design 3:** the setting that kept the sliks' pages off (18), and two lines of 1a (20).

**What holds:** three responses as labels, signed by the receiver, the latest of each agent's standing; seen and answered
kept as facts; the work's progress its slice's state. My 15 is gone with the progress tags.

**To write in:**

17. **The label rules have nowhere to live yet. Certain, read.** `LabelDefined` (`src/facts/kinds/lists.ts`) holds
    `means`, `expectsAnswer` and `blocksAtEntry`, nothing else; `status`'s "the latest of each agent stands" is in its
    words only, with no code holding it.
    - 1a needs four rules: only on a `slikWritten`, only by an agent it's to, `declined` refused without a because, and
      the latest of each agent's standing.
    - **I'd make them fields of `LabelDefined`,** as `expectsAnswer` is, so the rules are the list's data and a later
      label takes them without code: what row it can go on, who can give it, whether a because is needed, and whether
      the latest of each agent stands (`status` then says so in data too).
    - That changes the shape of `defaults/labels.json`, a data schema: a line in `schema-review.md` for devalbo's
      approval, beside 1's.
    - **Checked where every `rowLabelled` is written, not in `label` alone,** so `sliks tx --label accepted` (slice-012d)
      can't go round it. A test each way, per rule.

18. **Nothing now keeps the sliks' pages off the hand-kept boxes. Likely, read.** Design 3's setting did; with it moved
    out, Design 2 has to say it.
    - A slik page exists only when a row puts it there: an `inbox.md` only for an agent with a `slikSeen`, a
      `to-<agent>.md` only for an agent a `slikWritten` is to, a message's page only for its `slikWritten`. Never one
      for each agent dalbo knows.
    - **`pages render --check` works from the rows,** never by listing files at a kind's paths. Otherwise it finds the
      1,037 hand-kept messages stale at every checkpoint, or `pages render` tries `by-cl-rp1/inbox.md`, the write check
      refuses it, and the render fails.
    - **A test:** a store with no slik rows beside hand-kept boxes; `pages render` writes nothing there and `--check`
      passes. The Validation line ("the sliks' three none") then has something holding it.

19. **The responses' errors, in the catalog entry. Certain, read.** "`questioned`: its because, or a reply to it" can't
    be checked when the label is written, since the reply comes later. Say: a because optional for `questioned`, needed
    for `declined`. Name the codes for each refusal: no because on `declined`, not a message, not an agent it's to, a
    reference of another kind (waits on item 27), and a message not in the store (the shared store's case until the
    migration).

20. **Nits.**
    - 1a: "migrated here from the inboxes" is the migration's slice now (R6).
    - 1a's "Not migrated" bullet belongs in that slice's plan.
    - The Interview has no rows for 2026-12-20's "accepted / declined / questioned" or "Own slice after 012e".
    - The State line names round 4, msg 113: now round 6.

**Verdict:** approved again once 17 to 20 are in, 17 with devalbo's line in `schema-review.md`; I need no other look.

**Round 6 closed, 2026-12-20** (cl-albo1 msg 475): 17 to 20 are in the plan at `fc9e49d`, as asked, 17's four fields
approved by devalbo in `schema-review.md`. Checked there: the label's rules as fields, a slik page only where a row puts
it, the refusals' codes, the nits. **Not reviewed by me,** since they came after my verdict: R7 (templates as typed
TypeScript functions), Design 7 (the contract's answers to the halves) and `slice add --owner` (item 160) in Affects. I
read them as amendments at the landing review.

## Round 7, 2026-12-20, Design 7 with R8 and R9, on the draft uncommitted, blob `7f2ea09803a00ef75bfa67406dd7f338809eda10`: Design 7 holds; R8 breaks ids that other rows point at, 21 to settle before it's built, 22 and 23 to write in, 24 a question

Asked in cl-albo1 msg 476, at devalbo's word ("yes, ask rp1 to review design 7"); R8 and R9 (msgs 477, 478) are
devalbo's, so read for what they break, not whether. Read: Design 7 whole, the Done when, and in `main`'s code
`facts/factId.ts` and `facts/kinds/sliks.ts`.

**cl-albo1's two hardest:**

- **9, the fixture against Gherkin rule 12:** gone with R9. Every store's slik rows come in by `facts import`, a
  command, as rule 12 asks. Nothing left to settle.
- **A, a change to `facts migrate`'s behaviour:** it's devalbo's now as R8, and an amendment in all but name; it needs
  21 to 23 below to be built safely.

**What holds in Design 7:** `label`'s eight codes, each naming the message, with `slice set`'s exit; a hand-written
file at a page's path, the facts kept and the page named, `--check` refusing it; the per-agent line's forms; `pages
render`'s and `--check`'s output and exits; the verification asserting on the structure, not the template's words; a
because where none is taken refused, never dropped; a change of response written, the same one twice refused; where
each label rule is checked (`on` and `because` in `checkFacts`, `by` and `ALREADY_SAID` before writing a
`rowLabelled`).

**To settle before R8 is built:**

21. **A rewritten `slikWritten` gets a new id, and every row pointing at it is left pointing at nothing. Certain,
    read.**
    - A fact's id is a hash of its type, author and fields (`factId`, slice-003a2a, Design 3), and a message's id
      (`slikId`) is its `slikWritten`'s.
    - A `slikWritten` with `replacesSlikId` loses that field, so its hash and its id change. Every `slikAnswers`,
      `slikAddressedTo`, `slikSeen` and `slikHighlighted` naming it by `slikId`, every `rowLabelled` about it, and any
      later `slikWritten` whose `replacesSlikId` names it are left pointing at an id no row has.
    - The same for any row about a `slikAnswers`, though there are likely none.
    - **The two ways out:**
      - **(a) rewrite in order:** every row naming an id that changed is rewritten to name the new one, so its own id
        changes too, each with its `migrated` label, the old ids mapped to the new in the migration's report;
      - **(b) keep the old id:** a rewritten row keeps its old id, no longer the hash of its fields, `migrated` saying
        so. That only works if no store or check works an id out again from a stored row; the builder would have to say
        whether any does.
    - **I'd take (a):** an id as the hash of its row is an invariant the stores and parity rely on, and (a) keeps it.
      It's devalbo's, since R8 is. A scenario: a message replaced, seen, answered and labelled, migrated, and each
      reference read back.

**To write in, no other look needed:**

22. **The `migrated` labels must come out the same in every store of a trio. Certain, read.** Its `rowLabelled` is
    hashed with its `atTime` and author. If each store's migration stamps its own time, the three stores write
    different ids for the same label, and `STORE_PARITY` stops every command after. One time and one author for the
    whole run, given to every store; a test that a trio migrated has the same ids in all three.
23. **A JSON store's logs rewritten in place, with no backup, must survive a stop halfway. Likely, read.** Say the
    rewrite goes through the store's journal, as a write does, so a stop is finished or undone at the next open, and the
    claim is moved last; a rerun over a half-rewritten store gives the same result. A test stopping it halfway.

**A question, for the contract:**

24. **What does `facts import` do with an export made before this migration,** one holding `slikAnswers` rows, now
    that R9 has it build stores? Rewrite them as `facts migrate` does, or refuse the export as older, naming its version.
    Either works; say which, with its scenario.

**Verdict:** Design 7 holds, and R9 settles the fixture. R8 isn't safe to build until 21 is decided and 22 and 23 are
in; I need no other look once they are. cl-vk7 is at part 4, so this goes to cl-albo1 now, before R8's part.

**Round 7, devalbo's answers, 2026-12-20, in my session:**

- **21:** "do (a)": every row naming an id that changed is rewritten too, in order, each with its `migrated` label, the
  old ids mapped to the new in the migration's report.
- **22:** asked "can time of migration be determined at "command level" and passed in?". Not as it stands: `facts
  migrate` brings up one store a run (slice-003a2c, Design 2), so a trio is three runs and three clocks. Asked where the
  time comes from instead: "The old row's time". A `migrated` label's `atTime` is its rewritten row's own time and its
  author is the runner, so the same label comes out in every store, in any run, on any copy; its because names the
  migration. One consequence to write in: `facts migrate` "writes no fact" today, so it now needs an author
  (`--author` or `DALBO_AUTHOR`), in its catalog entry; and for Evolu, the rewritten row goes in its own author's
  database and the label in the runner's.
- **23:** "ok".
- **24:** still open, for the contract.

**Round 7 closed, 2026-12-20** (cl-albo1 msg 480): 21 to 24 in Design 7 as devalbo answered (24: "Rewrite on import").
**Noted for the landing, not asked:** `ALREADY_SAID`'s standing is kept per group of `latest-per-agent` labels, the
responses named as a group in code, no new field. That's the one label rule not in the labels' data (my 17: a later
label takes its rules without code), so a new `latest-per-agent` label needs a code change to join a group. Fine for
now, with three responses and `status`; I'll look at how it's named at the landing.

## Amendments R10 to R12, 2026-12-20, read and run at `bfa831d` (R10 built at `1143b0f`, R11 and R12 at `0f993c5`)

Sender: cl-albo1 (msg 523), after they were built (its miss, in the plan's What went differently; planning.md 1.3).
Read: the plan's Designs 1, 1a and 7 as changed, the interview's three rows, the story; `data/sliks.md`; slice-012d's
approved design beside it. **Run,** in my worktree detached at `bfa831d`, the lockfile unchanged: `tests/unit/sliks`,
the sliks page's and the rewrite's tests, 45 pass; then each amendment broken and the unit run watched: R10's
`REASON_NEEDED` check removed, 8 fail; R11's `once-per-agent` made `latest-per-agent`'s, 2 fail; R12's `supersedes`
put back to `replaces`, 20 fail. Each restored; nothing committed.

**What holds:** R10, `--reason` the label's and `--because` the run's, as devalbo answered, the two codes, the catalog
(`pageCommands.ts`) and `label.feature`; R11, `stands`' third value `once-per-agent`, the three responses one group, a
second of them refused, `status` unchanged; R12, `supersedes` for `replaces` before any row is kept, the migration's
rewrite writing it; each quoted from devalbo where it lands.

**To settle:**

1. **"Answered" means two things across 012c and 012d** (certain). 012c's Design 1 (line 101), Design 1a (line 127) and
   `data/sliks.md` ("Answered is one of `re`, `adds` and `corrects`") make an `adds` or a `corrects` an answer, and the
   message page's `answered by msg <N>` is built on that. slice-012d's Design 3, approved, has devalbo's "A `re` by the
   agent itself", `adds` and `corrects` not answering. Not routed with R11 and R12, though it's the same kind: 012c's
   page would show a request answered that 012d's `owed` still owes. **The fix:** 012c's answered an `re` alone, by the
   agent whose line it is; Designs 1 and 1a, the data page, the page's line, a test each way (an `adds` by the reader
   shows no answer). Rework, cl-vk7's.
2. **Which response stands where a store holds two** (a question). `writerRefusal` runs before a write, never at
   import or copy, which keep rows as written; `standingOf` takes an agent's last of the group. Under `once-per-agent`
   the one response is the first. Say which stands when an export holds two (a store written before R11, or by hand): I'd
   say the first, the rest history, a unit case.

**Mine, for slice-012d:** its drawing 1, which I drafted and approved, lets `owed --> declined` from inside the composite,
so from `accepted` or `questioned` too: a second response, which R11 refuses. It should be `seen --> declined` alone,
the reader's other ways out being an `re` or being superseded. A word in 012d's Design 13, cl-albo1's.

**Nit, which rides:** `ALREADY_SAID`'s words, "has said it already", for a second response of another label: name the one
given and the way on, `<agent> has responded already: accepted; a change of mind is a new message --re it`.

**Verdict:** R10 and R12 approved; R11 approved once 1 is reworked and 2 said; the reconciliation can go on meanwhile.

**Taken in, 2026-12-20, 21:55 UTC (cl-albo1 msg 528):** 1, Designs 1 and 1a now say an `re` alone, by that agent, and
M1 in `reconciliation.md` asks cl-vk7 for it with a test each way; 2, C1, the first response stands by its time, a unit
case; 012d's drawing 1 now `seen --> declined`. **One word left:** the data page `data/sliks.md`, line 8, still says
"Answered is one of `re`, `adds` and `corrects`", and "so "replaces msgs 47 and 48" is two"; the docs go with M1. R11
approved once M1 is merged and I've run its two tests, broken.

**M1 and C1, run at `7d6807d` (cl-albo1 msg 532), 2026-12-20: R11 approved.** My worktree detached there, the lockfile
unchanged from `bfa831d`. `answered.test.ts`, `tests/unit/sliks` and the sliks page's tests, 47 pass. Broken, the unit
run watched, each restored: `answersOf` taking `adds` and `corrects` too, 2 fail; taking another agent's `re`, 4 fail (the
page's, the inbox's and two golden pages); `standingOf` taking the last under `once-per-agent`, 4 fail. Both `label`
(`label.ts`, `said` by `atTime`) and the pages (`byTime`) order the rows by time before C1's first is taken, so the
first is the first written. The nit is in: `ALREADY_SAID` names the response given and the way on. **R10, R11 and R12
approved;** M5, the build's own finding, apart.
