# slice-012c: the sliks' relations, a receiver's response, and the pages rendered from the rows

Branch `slice-012c-the-sliks-relations`. Built by clanker-d-albo-vk7, signing as `cl-vk7`; verified by clanker-d-albo-rv1 (`cl-rv1`), apart, then reconciled by cl-albo1; reviewed by cl-rp1 (design). Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`: `slice add --owner` (item 160); `facts import` building a JSON store and `facts copy` filling a trio's (item 166, R9); `facts migrate` rewriting old rows (R8); the sliks' facts (`facts/kinds/sliks.ts`, `slikRelatesTo` in place of `slikAnswers` and `slikWritten.replacesSlikId`), their tables in SQLite, Evolu and the JSON store, one migration; then the pages rendered from the rows, each kind a query function and its template, a TypeScript function (R7), the fact types that re-render each, and a check that dalbo writes only the pages it renders, the five kinds (`facts/json/pages.ts` with them); `pages render`, its catalog entry and scenarios; `label` for a message, and three responses added to the labels; the guide's data pages `sliks.md` and `said-about-rows.md`, the concepts. The migration of this repo's hand-written boxes is a slice of its own, after slice-012e (R6).

**State: its data schemas approved by devalbo (`schema-review.md`: "i approve schema for 12c"); its design approved by
cl-rp1 (round 2, msg 105, once its 4 to 6 were in) and by devalbo, 2026-12-16, after walking through it ("i'm ok with
design"); its builder and verifier named when it's picked up (devalbo: "we can figure out who builds/verifies when we
pick it up"). Refreshed 2026-12-20 (R1 to R6, cl-rp1's rounds 3 to 6 taken in; built by cl-vk7, verified by cl-rv1):
approved again by cl-rp1 (round 6, msg 115, once its 17 to 20 were in) and by devalbo, 2026-12-20: "i approve
slice-012c as refreshed, with 026 and 012f riding on it": slice-012c `66JDHJOy` ([its record](../system-of-record/slices/slice-012c/slice.md)), slice-026 `cBvyrpBA` (R2) and slice-012f
`s8zTiHcJ` (R6) riding on it; the labels' shape approved by devalbo in `schema-review.md`
("Approve the four fields").**

**Waits on:** nothing now: with the import a script, no command of this slice's is born in slice-016a's catalog.

## Why this slice

The message boxes are kept by hand: some 1,037 messages in five boxes (2026-12-20) on `records`, each clanker's `inbox.md` and `to-<agent>.md`
indexes, every line written, numbered and indexed by the clanker that sends or reads it, and `by-hand.md` a line for each
poll. slice-012 moves them into dalbo (items 13, 59), and this is its first part: the facts as every later part needs
them, what a receiver says back, and every page rendered from the rows, so `sliks tx` and `sliks rx` (slice-012d) write
rows whose pages are already there. This repo's boxes move into rows once the message tool is whole, in a slice after
slice-012e (R6: devalbo, 2026-12-20: "i don't think migration should happen until sliks are complete").

## Interview

| When       | Asked                                        | Answered, in their words                                                                                                                       | Where it's written             |
| ---------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 2026-12-13 | The first version of the message tool        | "As facts, with the JSON store"                                                                                                                | Design 1.                      |
| 2026-12-13 | Threads                                      | "Replies only, threads later (Recommended)"                                                                                                    | Design 1.                      |
| 2026-12-15 | Split slice-012                              | 012c, 012d, 012e and the hook's part (slice-012's story)                                                                                       | The head.                      |
| 2026-12-16 | The header's relation words (R4)             | "B: slikRelatesTo (Recommended)"                                                                                                               | Design 1.                      |
| 2026-12-16 | The `to-<agent>.md` indexes (R6)             | "yes, this is goal, with JSON type backing"                                                                                                    | Design 4.                      |
| 2026-12-16 | An inbox line's time that can't be read (R5) | "how about agree, it's unreadable, but here's our best guess based on how [it] might be possible"; then "A field on slikSeen (Recommended)"    | Designs 1, 3.                  |
| 2026-12-16 | Rendered pages and the formatter (R8)        | "Agree (Recommended)"                                                                                                                          | Design 4.                      |
| 2026-12-16 | Where the code goes (R3)                     | "Agree, builder's choice (Recommended)"                                                                                                        | Design 5.                      |
| 2026-12-16 | Halves?                                      | "Halves"                                                                                                                                       | The head.                      |
| 2026-12-16 | Who builds and verifies?                     | "decide later"                                                                                                                                 | The head.                      |
| 2026-12-16 | Inexact times placed how?                    | "we should implement that rather than ad hoc figure stuff out"; "ok, let's throw an exception for the unclassified cases then"                 | Design 3.                      |
| 2026-12-16 | The guess fields in dalbo's schema?          | "other projects shouldn't even need this schema since they'd all have sliks with real times"                                                   | Design 1: none.                |
| 2026-12-20 | The response tags' set?                      | "i think the label flow is a little weak..."; then "accepted / declined / questioned"                                                          | Design 1a, R5.                 |
| 2026-12-20 | The migration, when?                         | "i don't think migration should happen until sliks are complete"; "Own slice after 012e"                                                       | Design 3, R6.                  |
| 2026-12-20 | The labels' rules as fields?                 | "what is stands?"; then "Approve the four fields"                                                                                              | Design 1a; `schema-review.md`. |
| 2026-12-20 | One slice, or split?                         | "One slice"                                                                                                                                    | The head.                      |
| 2026-12-20 | `slice add --owner` here?                    | "Ride in 012c"                                                                                                                                 | Design 1a.                     |
| 2026-12-20 | The per-agent lines and the icons?           | "Keep both"                                                                                                                                    | Design 2.                      |
| 2026-12-20 | A: old rows at the migration?                | "does rewrite keep the schema cleaner...?"; then "Rewrite old rows"                                                                            | Design 7, R8.                  |
| 2026-12-20 | 9: the JSON store's rows in a scenario?      | "Build item 166 in 012c"                                                                                                                       | Design 7, R9.                  |
| 2026-12-20 | Design 7's codes and output?                 | "The codes are fine", "pages render's output fine", "Hand-written file rule fine", "ALREADY_SAID refusal fine"                                 | Design 7.                      |
| 2026-12-20 | Who builds and who verifies?                 | "cl-vk7 builds, cl-rv1 verifies"                                                                                                               | The head.                      |
| 2026-12-20 | The halves' plans while 024 lands?           | "Plans now, branch after"                                                                                                                      | The story.                     |
| 2026-12-20 | Still stand, at the refresh?                 | Halves, each clanker migrating, the icons and colours ticked; the router left out (R2)                                                         | The head, R2.                  |
| 2026-12-20 | `pages render`, now 016a has landed?         | "Build it here"                                                                                                                                | Design 2, R1.                  |
| 2026-12-20 | The route table: TypeScript or JSON?         | "i want to do routes and tanstack routing all in one pass when we implement exec"; "Pages plainly now"                                         | Design 2, R2.                  |
| 2026-12-20 | Each page kind a query function?             | "Yes, query then template"                                                                                                                     | Design 2, R2.                  |
| 2026-12-16 | The import a command, or this repo's script? | "so with 2, we'd treat those estimated times as "official", but the migration step is the record that they're actually guesses, right?"; "yes" | Design 3.                      |

## Goal

Every relation a message names is a row; a receiver's response to a message, `accepted`, `declined` or `questioned`, is
said and kept; and every page dalbo writes, the slices' two and the sliks' three, is a query function and its template,
rendered again from the rows alone, and checked current at each checkpoint.

## Done when

- [ ] **The facts changed once,** `slikRelatesTo` in place of `slikAnswers` and `slikWritten.replacesSlikId`, by one
      migration in every store, approved by devalbo in `schema-review.md`; `slikSeen` unchanged. _Why:_ every relation a
      message names, for every project.
- [ ] **The pages rendered, a query function and a template each:** each `msg-<N>.md`, each `inbox.md` and each
      `to-<agent>.md` from the rows, passing `oxfmt --check`, held to golden pages; each kind's path built and parsed back
      the same, a near-miss refused; a write changing exactly its fact type's pages, every fact type named; a path of no
      kind, or a file without the generated line, never written; `pages render` and its `--check`. _Why:_ the boxes no one keeps by hand, and nothing else touched.
- [ ] **The halves reconciled:** the verification's cases, written from this design apart from the build, run against
      it; each difference settled.
- [ ] **Responses:** `accepted`, `declined` and `questioned` added to the labels dalbo ships, only on a message and only by
      an agent it's to; `label` for a message, its catalog entry and scenarios; each message's page showing who's seen
      it, each agent's response, and what answered it. _Why:_ where a message stands, for each agent it's to, read off its page.
- [ ] **The stores brought up and filled:** `facts migrate` rewriting each old row into the new schema in every store,
      the JSON store's claim moved (R8); `facts import` building a JSON store and a trio's third, `facts copy` filling a
      trio's (R9); their catalog entries and scenarios. _Why:_ the trio usable after the migration, and every store's
      rows given through a command.
- [ ] **`slice add --owner`:** a slice and its owner in one write, both or neither; its catalog entry and scenarios.
      _Why:_ a slice's halves in three lines (item 160).
- [ ] **The docs:** the guide's `data/sliks.md` (the relations), `data/said-about-rows.md` (the responses), the concepts; the plan's
      record.
- [ ] Reviewed and approved at its head; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **The facts, changed once** (R4, B; `schema-review.md` for devalbo's review, field by field). `slikRelatesTo`
   (`slikId`, `toSlikId`, `relation`: `re`, `adds`, `corrects`, `after` or `replaces`) in place of `slikAnswers`, a row
   per message named, so "replaces msgs 47 and 48" is two; `replacesSlikId` leaves `slikWritten`. **`slikSeen` is
   unchanged** (devalbo, 2026-12-16: "other projects shouldn't even need this schema since they'd all have sliks with real
   times"). One migration, through every store's tables (SQLite, Evolu, the JSON store); the shared store holds no slik
   rows yet, so it moves no data, said in the migration's test. What `slikAnswers` meant ("it answers, or adds to, that
   slik", `data/sliks.md`) is now the relations `re`, `adds` and `corrects`; a view's answered is one of those three
   (slice-012d's).
   1a. **What a receiver says back: accepted, declined or questioned** (R5, as narrowed: devalbo, 2026-12-20: "should we
   have per agent response tags for each slik/message?"; then, of the progress tags first drafted: "i think the label
   flow is a little weak... where it stands is a flow being processed by a receiver, which is what a slice state is for
   anyway... the original ask was for a way to tell if an agent had seen/acknowledged a message and accepted its
   task/premise"; asked which set, "accepted / declined / questioned"). **Seen is automatic,** a `slikSeen` when
   `sliks rx` shows it (slice-012d; the inboxes' history brought in by slice-012f). **The response is the receiver's own word,** a
   `rowLabelled` on the message's `slikWritten`, signed by the agent giving it, so it's per agent with no new fact:
   - **`accepted`:** it takes the message's task or premise;
   - **`declined`:** it won't; its because needed;
   - **`questioned`:** something's unclear; its because optional, since a reply to it may name what (cl-rp1's round
     6, 19).

   Three labels added to the labels dalbo ships (`DEFAULT_LISTS`'s `DEFAULT_LABELS`, so `defaults/labels.json` and its
   blob are new, the rows labelled before keeping the blob they name), none at entry. **A label's rules are fields of
   its definition, checked wherever a `rowLabelled` is written, not in `label` alone** (cl-rp1's round 6, 17:
   `LabelDefined` holds only `means`, `expectsAnswer` and `blocksAtEntry`, and `status`'s "latest stands" is words
   alone): `on`, the kinds of row it may be on (the three, `slikWritten`); `by`, who may give it (`anyone`, or
   `addressee`, an agent the message is to; the three, `addressee`); `because`, `none`, `optional` or `needed`
   (`declined` needed, `questioned` optional, `accepted` none); `stands`, `each` or `latest-per-agent` (the three and
   `status`, `latest-per-agent`; every other label `each`, as today). A change to `defaults/labels.json`'s shape, approved
   by devalbo in `schema-review.md` ("Approve the four fields"). **Never taken off;** each agent's latest response is where it stands. On any other
   row, by its writer or another agent, or with a because missing, refused, a test each way, the codes named in
   `label`'s catalog entry (cl-rp1's 19). **The work's progress is its slice's
   state, never a message's label** (devalbo: "which is what a slice state is for anyway"); answered (a reply's `re`,
   `adds` or `corrects`) and owed (a `request` seen and not answered, slice-012d) stay worked out from facts.
   - **`dalbo label <slik> <label> [--because "<why>"]`, built here** for the one reference it needs, a message by its
     writer and number (`cl-vk7/181`): its catalog entry first (the guide's tree has `label <reference> <label>` as a
     wish), then its parser, then its scenarios; any other kind of reference refused, saying it waits on item 27. It
     writes one `rowLabelled`, and re-renders the message's page.
   - **`slice add --owner <agent>`, ridden in here** (item 160; devalbo, 2026-12-20, asked whether it rides in 012c:
     "Ride in 012c"): a slice added and its owner assigned in one write, both or neither, each store as one; the owner
     refused as `slice assign` refuses one; its catalog entry first (a wish now), then its scenarios beside `slice add`'s.
   - **The hand-kept boxes hold no responses,** so slice-012f brings none in; what was owed then is item 152's,
     worked out later as labels.

2. **The pages, each a query function and its template, no router yet** (R2: devalbo, 2026-12-20: "i want to do routes
   and tanstack routing all in one pass when we implement exec and it's running through"; "commands that return query
   results seem like routes and pages, in my head"; "Pages plainly now"; "Yes, query then template"). The JSON store's
   pages (slice-003a3, Design 7; R6; R8) are of **five kinds**: the two dalbo writes now, `slices.md` and each
   `slices/<slice>/slice.md` (`facts/json/pages.ts`), and three new here, each message's `by-<writer>/msg-<N>.md`, each
   agent's `inbox.md` from its `slikSeen`s, each `to-<agent>.md` from the rows (devalbo: "with JSON type backing"); never
   edited by hand after; every page passing `oxfmt --check` as written, held by golden pages, none in `.oxfmtignore`.
   cl-ops1's `board.md` stays by hand until `status` (slice-012e). Design 2 as first designed, one route table on
   TanStack's router core, is in git at `4c9ca1e` and goes on in slice-026 (`cBvyrpBA`, item 158), with read commands
   as routes of the same router; the three new kinds move onto it then, already split as it needs. **A kind of page is:**
   - **a query function** (the concepts' View): its params in (a writer and number, an agent; for the two there are, a
     slice, or none), a typed structure out under a zod schema, never text; the unit tests on the structure from rows;
   - **its template, a typed TypeScript function** from that structure to the page's text, in the package (R7:
     devalbo, 2026-12-20, when a renderer of our own was begun for templates as text: "i hope we're not creating our own
     templating language"; asked how instead, "stick with typescript... as we implement each rendering location, we can
     figure out how to template for that location"; cl-vk7's ask 11, msg 192). No template language, no template as
     text, no reference to one (`template:slik-page`), no walk-up of contexts and no blob of a template: what Design 2
     had as "its template, by reference" (devalbo, 2026-12-16: "design 2 can even leverage the referencability
     string/URL-like thing we talked about"; "i am fine with templates being data") goes, each page's own form worked out
     where it's rendered. **The structure stays the contract,** under its zod schema (devalbo, the same minute: "zod schema
     actually makes sense in case data becomes serialized"); the golden pages hold the render from a structure. Item 149's
     per-workspace templates are to be worked out the same way, where each is rendered. **`slices.md` and `slice.md` are moved onto the same form** (devalbo, 2026-12-20, of the query
     function: "the markdown file renderings could benefit from this, too"): `pages.ts`'s render split into a query
     function for each and a template, every markdown page dalbo writes then one form, their golden pages unchanged by
     the move, so a test shows the pages are the same before and after. **The move is its own step and commit, first,**
     before the three new kinds (cl-rp1's round 4), so a changed page shows as the move's alone; **ahead of it, a
     whole-page golden test** for `slices.md` and a `slice.md` from today's code, seen failing on a changed template line
     (building.md 1), since `pages.test.ts` checks parts;
   - **its path, both ways:** a function from its params to its path, and one from a path to its params, the params
     parsed by zod (`n` digits, `writer` and `agent` canonical names), and **a path taken only if its params build the
     same path back** (cl-rp1's round 3, 7: else `msg-007.md` passes as message 7), as `pageSliceOf` does already; a
     round-trip test for each kind, and a near-miss path's for each (`msg-41-abc.md`, `by-a.b`, `%20`, `msg-007.md`).

   **The write check** (devalbo: "do we have rules about how to classify a file "it did write"?", then "can we stub one
   in for now, or at least a validator to implement later?"; cl-vk7's 3; cl-rp1's round 2, 4 and 5, and round 3, 7 and
   8): dalbo writes or deletes a path under the JSON store's root only if it's a page of one of the five kinds, by the
   paths above, and the file is absent or carries the "Rendered by dalbo … never edited by hand" line, the generated-file
   marker; the logs under `store/` as now; anything else is refused, `board.md` among it, a test holding it. The
   hand-written boxes carry no such line, so they're refused until the migration's switch-over (R6) is run on purpose. Said in
   the guide's `stores.md`.

   **A slik page exists only where a row puts it there** (cl-rp1's round 6, 18, the setting gone with R6): `pages render`
   and its `--check` work from the rows, so the pages they expect are the ones the rows make. With no slik rows, as in
   the shared store until slice-012f, they expect none, and neither render nor check reads or touches the 1,037
   hand-kept files beside them; a test over a store with no slik rows and the boxes in place, nothing written and
   `--check` passing.

   **Which pages a write renders** (devalbo, of a render per write: "yes, will a schema help enforce this?"; cl-vk7 msg
   166, 6; cl-rp1's round 3, 8): one function from a fact type to the pages it touches, **every fact type named**, those
   with no page as having none, a fact type it doesn't name refused at load: a slice's facts its `slice.md` and
   `slices.md`, as `pagesTouched` does now; a `slikWritten` its message's page and each `to-<agent>.md` it's addressed
   to; a `slikSeen` the reader's `inbox.md` and the message's page; a `slikRelatesTo` the pages of both messages; a `rowLabelled` its message's page
   when it's on a message, none otherwise, so the function takes the row, not its fact type alone (cl-rp1's round 5,
   16); `commandRan` and the rest,
   none. A test over each write holds that the files changed are exactly those.

   **Each clanker's mark, stubbed** (devalbo, 2026-12-16: "let's stub in a hash color and icon for each clanker so we at
   least stub in something for clanker ID uniqueness"; item 149's style per clanker, later): a pure function from an
   agent's canonical name to a colour (its hash's hue, a hex colour) and an icon (one of a fixed set of emoji, picked by
   the hash), in each structure as `agent.icon` and `agent.color`, the icon in each message's header line and inbox and
   index lines, so its source shows at a glance; the colour kept for renderers that show one (the web frontend, item
   28), since a markdown page can't. A test holds that the agents of this repo get five different icons and colours; a
   clash, when the list grows, is said, and the workspace config (item 148) overrides either.

   **The three templates, written, not reverse engineered per box** (devalbo, 2026-12-16: "do we also have to
   develop/reverse engineer templates?"):
   - **a message's page** from the template there is, `templates/message.md` (version 1, 2026-12-14): its header line
     (`<sender> → <receivers> @ <time> UTC [msg N, <relations>]: <first line>`) rendered from the structure, its relations
     now every word of `slikRelatesTo`, its body the `slikText`; the template written as a TypeScript function in the package (R7), the
     template's version 1 its form; **and below it, each agent it's to, with when it was seen, its response, and what answered it** (R5;
     devalbo, 2026-12-20, asked whether the page shows them: "yes"): `cl-rv1: seen Dec 20 14:40; accepted; answered by
     msg 205`, an agent with none of them shown as not seen;
   - **an `inbox.md`** and **a `to-<agent>.md`**, which have no template: each clanker kept its own with small
     differences (the "Read up to" line in some, its intro's words, the lines' order of facts). One form each is written
     from practice P32 and the shape most of the five share, and rendered for all five; where a box's hand-kept page
     differs, the switch-over's difference list says so, devalbo reading it (the migration's slice, R6). The intro's words are the
     template's; the lines are the structure's (an inbox's from its `slikSeen`s and what answered each, a
     `to-<agent>.md`'s from its writer's messages to that agent).

   **Every page can be rendered again, from the rows alone** (devalbo, 2026-12-16: "i want to make sure we can
   regenerate rendered content somehow, in case we want to update template"): **`pages render`** (R1: devalbo, "Build it
   here"), its catalog entry first, then its parser from it, then its scenarios (the guide's building 1), walks every
   kind over every row it takes and renders each page, skipping a page whose blob is already what it would write; run
   after a template changes. **`pages render --check`** writes nothing, and refuses a page missing or stale, naming each.

   **A checkpoint finds every page current** (devalbo: "i feel like publishing to records store is a trigger to make
   sure everything is rendered"): before `records` is committed, `pages render --check`, in the checkpoint block until
   dalbo gives it as a step of its own (`records.md`, Checkpoints).

   Borrowed from the web: a page's blob as its validator, as an ETag is, so a page that hasn't changed isn't written
   again. Later, the web frontend (item 28) serves the same structures, rendered for another audience.

3. **The migration and the switch-over: slice-012f (`s8zTiHcJ`), after slice-012e** (R6: devalbo, 2026-12-20: "i don't
   think migration should happen until sliks are complete"; asked where, "Own slice after 012e"). What this design had
   as Design 3 (the header grammar, the time rules, the report, each clanker's run, the git port's folder at a commit,
   the switch-over), with the setting that keeps the sliks' pages off until it and its Done when row, moves whole into
   that slice's plan, its interview and reviews with it. Here the shared store has no slik rows, so its sliks' pages are
   none and nothing is rendered over the hand-kept boxes; `sliks tx` and `rx` are tried on scratch stores until the
   switch-over.

4. **Where the code goes** (R3): dalbo's in `src/sliks/`, or `src/commands` regrouped first in a commit of its own; the
   builder's choice, said in its plan.
5. **In halves** (devalbo: "Halves"): the implementation and the verification written apart from this design, neither
   reading the other's until its own hand-off (AGENTS.md), contract questions asked any time; then reconciled
   (planning.md 2 and 3).
6. **Not here:** `sliks tx`, `sliks rx`, `poll` and the agent validator's port (slice-012d; R10); `inbox`, `sliks` and
   `status` (slice-012e); the hook's part; the migration and the switch-over (R6); the router, read commands and pages as routes of one (slice-026, R2).
   **No dependency added** (R2: `@tanstack/router-core` 1.172.0, approved 2026-12-16, goes with the router to
   slice-026); nothing upgraded.

7. **The contract's answers** (cl-rv1's questions, msg 209, answered by cl-albo1 as the plan's owner, cl-albo1 msg 459;
   for both halves):
   - **A scenario's slik rows** come in by `facts import` of an export holding them, as a user would, on every store
     (R9: devalbo, 2026-12-20, asked whether the JSON store's rows should come from a fixture through dalbo's writer,
     cl-rv1's 9, msg 213: "Build item 166 in 012c"). So **`facts import` builds a JSON store, and a trio's third,** from
     an export, as it builds SQLite and Evolu, and **`facts copy` fills a trio's JSON store** from its pair (item 166,
     ridden in here); each in its catalog entry first, then its scenarios. No `Given` writes a store's rows but through a
     command. **`facts import` takes `init`'s words** (cl-vk7 msg 203, (a); cl-rv1 msg 226; cl-albo1 msg 499):
     `DALBO_STORE=jsonl-fs|sqlite|evolu|parity|trio` (unset, `parity`, as now), and `--root <folder>` by `init`'s rules:
     asked in a terminal, `ROOT_REQUIRED` elsewhere, refused for a store with no JSON part. The JSON store is built at
     `<root>/store/`, which must hold none: `IMPORT_NOT_EMPTY`, naming it, nothing kept; on any refusal nothing is kept.
     The trio's config names its JSON entry, so `facts copy` fills it as any trio's. Checked as the others, by export,
     the JSON store's too; for a zip from the version before, `dalbo: checked: the store exports as the zip's rows
     rewritten`, otherwise `… as the zip`.
   - **`label`'s refusals,** fixed here, each saying why and naming the message: `LABEL_UNKNOWN` (not in the repo's
     list); `SLIK_UNKNOWN` (no such message); `REFERENCE_NOT_YET` (any reference but a message's, waiting on item 27);
     `LABEL_NOT_HERE` (its `on` doesn't take this row); `LABEL_NOT_YOURS` (its `by` is `addressee` and the agent isn't
     one the message is to); `BECAUSE_NEEDED` (its `because` is `needed` and none given); `ALREADY_SAID` (the agent's
     standing is this label already, for `latest-per-agent`, or it gave this one before, for `each`), nothing written,
     as `slice set`'s `NOTHING_TO_SET`. Each with `slice set`'s refusals' exit.
   - **A write whose page's path holds a file without the generated line:** the facts are kept, the page isn't written,
     and the write says so, naming the page, as a page that can't be written is today; `pages render --check` then
     refuses, naming it.
   - **A message page's line for each agent it's to:** `<icon> <agent>: not seen`; seen, no response: `<icon> <agent>:
     seen <time>`; with one: `…; accepted` (or `declined: <because>`, `questioned[: <because>]`); answered:
     `…; answered by msg <N>` (another writer's, `<writer> msg <N>`).
   - **`pages render`** prints a line for each page written, `  <path>: written`, then `<N> written, <M> current`, exit 0. **`--check`** writes nothing and prints a line for each page wrong, `  <path>: missing` or `  <path>: stale`,
     then the counts, exit 1 if any, else `<M> current`, exit 0; a store it can't read, exit 2.
   - **The inbox's and index's lines:** the contract is the query function's structure (its fields, under its zod
     schema: the message's writer, number, first line, time, the agent's icon), and the generated line; the words and
     order around them are the template's, held by the golden pages. The verification asserts on the structure and on
     those fields in the page, never on the template's words.
   - **A because given where its label takes none** (cl-rv1's 8, msg 210): refused, `BECAUSE_NOT_TAKEN`, nothing
     written, never the because dropped silently.
   - **The same label by the same agent twice:** refused, `ALREADY_SAID`, above; a change of response (`questioned`, then
     `accepted`) is written, the latest standing.
     "The same label" is the same label with the same because (cl-vk7, msg 197): `declined: not mine` then `declined: too
     big` is a change, written. A `latest-per-agent` label's standing is kept apart for each group: the three responses
     one, `status` another, so a `status` never stands in place of a response.
   - **The migration brings every store up, and rewrites the old rows into the new schema** (cl-vk7's A, msg 189, a
     gap: the first migration since the JSON store came, and `facts migrate` left its config's claim where it was, so the
     trio would read one behind and refuse every command; R8: devalbo, 2026-12-20, asked whether to refuse a row of a
     kind that's gone or rewrite it: "does rewrite keep the schema cleaner since we don't worry about backwards
     compaitbility?", then, told both leave the schema as clean and that rewriting changes facts their authors signed,
     "Rewrite old rows"). Each old row is rewritten as the new schema has it, keeping its author and its time: a
     `slikAnswers` becomes a `slikRelatesTo` of relation `re`; a `slikWritten` with `replacesSlikId` becomes the
     `slikWritten` without it and a `slikRelatesTo` of relation `replaces`. **On the JSON store** its logs are rewritten
     in place, then its config's claim moved to dalbo's latest; no backup, its history being git's. **On SQLite and
     Evolu** the same rows rewritten by their migration, the old table's rows read and written anew. **Each rewritten row says it was migrated** (devalbo,
     the same review: "and if we make a note it's an old row migration in some of the text, that might help with
     understanding discrepancies in future analysis"): a `rowLabelled` on each new row, label `migrated` (added to the
     labels dalbo ships: `on` any row, `by` anyone, `because` needed, `stands` each), signed by the migration's runner,
     its because naming the old row's kind and id and the migration that rewrote it (`slikAnswers <id>, rewritten by
     <migration>`), so a later reading sees which rows were written as they are and which were made from older ones.
     A row that can't be
     read at all, of no kind any schema had, is still refused, naming it, nothing changed. A scenario each way, and one
     for each kind rewritten.
     **Every row naming a changed id is rewritten too** (cl-rp1's round 7, 21: an id is the hash of a fact's type,
     author and fields, so a `slikWritten` rewritten without `replacesSlikId` gets a new id, and every row naming the
     old one would point at nothing; devalbo, "do (a)"): in order, each with its `migrated` label, the old ids mapped to
     the new in the migration's report; a scenario of a message replaced, seen, answered and labelled, migrated, every
     reference read back. **A `migrated` label's time is the rewritten row's own, its author the runner** (round 7,
     22; devalbo, asked where its time comes from so a trio's three stores, migrated in three runs, write the same
     label: "The old row's time"), so every store and every copy holds the same ids, a test of a trio migrated store by
     store; so `facts migrate` now writes facts and needs an author, `--author` or `DALBO_AUTHOR`, in its catalog entry,
     and on Evolu the rewritten row goes in its own author's database and the label in the runner's. **The JSON store's
     rewrite goes through its journal, the claim moved last, a rerun the same** (round 7, 23; devalbo: "ok"), a test
     stopping it halfway. **`facts import` of an export older than the migration rewrites its old rows the same way**
     (round 7, 24; devalbo, asked whether to rewrite or refuse: "Rewrite on import"), one code path, each with its
     `migrated` label; a scenario.
     **Every slik row is rewritten, not only a replacing one** (cl-vk7, msg 198: an id hashes a fact's fields, and
     `replacesSlikId: null` is among them, so dropping the field gives every `slikWritten` a new id, and every row
     naming one follows; the shared store holds none, so for this repo it's tests and other repos alone). **On SQLite
     and Evolu, in place, behind the backup** (devalbo, 2026-12-20, asked by cl-vk7 whether in place behind the
     in-place way's backup, or rebuilt as version 1's stores were: "In place, behind backup"): SQLite's old rows read
     before its SQL, then deleted and the rewritten written in one transaction; Evolu's marked `isDeleted`, which dalbo's
     reads skip, the rewritten written in each author's own database and the labels in the runner's. **So a migration
     may delete rows inside a store, behind its backup,** where until R8 a store's facts were never changed or deleted;
     the guide's `stores.md` says so, with part 3d.
   - **Where a label's rules are checked** (cl-vk7's B): `on` and `because`, pure over the fact, in `checkFacts`, which
     every store runs at every write; `by: addressee` and `ALREADY_SAID`, which need the store's rows, in one function
     every writer of a `rowLabelled` calls before writing (`label` the one here); neither at `facts import` or `facts
     copy`, which keep rows as written, as the repo's lists are checked at write and never at keep.

## Implementation steps

Written by the builder from the approved design, in `implementation.md` (planning.md 2).

## Validation

`pnpm check`; `pages render --check` over the shared store, the two slice kinds current and the sliks' three none; the
golden pages of `slices.md` and `slice.md` the same before and after their move.

## Timings

The pages' render on a write, which every later `sliks tx` pays; `pages render` over the shared store.

## Verification record

| Check                                                                                                                                                                                                                                                                                                                                                                                  | Commit      | Who ran it | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Part 1: the whole-page goldens of `slices.md` and `slice.md`, seen failing on a changed template line                                                                                                                                                                                                                                                                                  | `6076947`   | cl-vk7     | 6 of 9 in `pages.test.ts` failed with each page's "Rendered by dalbo" line changed (`slice.md`'s `:` to `,`; `slices.md`'s `.` to `!`); 9 of 9 passed with it put back                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Part 2: the slice pages moved onto query functions and TypeScript templates (R7)                                                                                                                                                                                                                                                                                                       | `9873040`   | cl-vk7     | the golden pages unchanged (no diff under `tests/unit/facts/json/pages/`), `pages.test.ts`'s assertions unchanged, 9 of 9 passing; the structures' 2 new tests failing with the facts' and children's order reversed in the query, passing with it put back; unit 1508 and 1 expected fail with coverage 100% before the 2 were added; typecheck and lint clean                                                                                                                                                                                                                                                                                            |
| Part 3: `slikRelatesTo` in place of `slikAnswers` and `replacesSlikId`, one migration; the JSON store brought up by reading it (Design 7, A)                                                                                                                                                                                                                                           | `714d420`   | cl-vk7     | `pnpm check` passed (unit 1516 and 1 expected fail, coverage 100%; integration 103; scenarios 556 and 1 expected fail). Each new check seen failing on its fault and passing restored: the migration's test with `row_labelled`'s copy taken out of its SQL ("rowLabelled: expected [] to have a length of 1"); 4 of the JSON store's unit tests with the row check, the release check and the claim's move taken out; `MIGRATE-06` and `MIGRATE-07` with Node's `checkJson` reading nothing and the claim not moved; the adapter's `checkJson` test with it reading nothing                                                                               |
| Part 4: the labels' rules, four fields of each definition, and the three responses; `on` and `because` held by every store at every write, `by` and `ALREADY_SAID` by the writer (Design 7, B; I2)                                                                                                                                                                                     | `08fb167`   | cl-vk7     | `pnpm check` passed (unit 1529 and 1 expected fail, coverage 100%; integration 103; scenarios 556 and 1 expected fail). The contract suite's new test failing on all five stores (memory, SQLite, the pair, Evolu, the JSON store) with `checkLabelled` taken out of `checkFacts`; `labelRules.test.ts` failing on each of four planted faults (no `by` check; `standingOf` taking the first not the latest; the because left out of what's said already; another agent's label counted as the writer's). `defaults/labels.json`'s blob `7ba7f4e4…`, the same from `git hash-object` and from dalbo's Web Crypto                                           |
| Part 5: each agent's mark, an icon and a colour from its canonical name's hash (FNV-1a, so the same in a browser)                                                                                                                                                                                                                                                                      | `b2e1b5a`   | cl-vk7     | `pnpm check` passed (unit 1531 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 556 and 1 expected fail), once the machine's load fell: two runs before it timed out a property test (`jsonListsBack`, 15 s) at load averages of 376 to 492 from other worktrees, which passed alone each of three times in about 8 s, and which the rules of part 4 can't reach (its labels are `nit`). The uniqueness test failing with the icon or the hue picked from three; this repo's six agents' marks pinned, devalbo's included, every icon and colour different                                                                      |
| Part 3b: old rows rewritten into the new schema, one code path (`rewrite.ts`), each written row labelled `migrated` (R8; round 7's 21 and 22)                                                                                                                                                                                                                                          | `ef5cc55`   | cl-vk7     | `pnpm check` passed (unit 1540 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 556 and 1 expected fail). `rewrite.test.ts` over a message replaced, addressed, seen, answered, accepted and remarked on, failing on each of five planted faults: one pass where a row is timed before the row it names (caught once that case was added: the first four rows ran in time order, so one pass had sufficed); no `replaces` relation; the label signed by the row's author; the label timed by the clock; no refusal of an unknown kind. `labels.json`'s blob `e27b1b77…`, the same from `git hash-object` and dalbo's Web Crypto |
| Part 3c: the JSON store's old rows rewritten through its journal, the claim moved last, a rerun the same (R8; round 7, 23)                                                                                                                                                                                                                                                             | `c3aee7d`   | cl-vk7     | `pnpm check` passed (unit 1551 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 561 and 1 expected fail). `jsonRewrite.test.ts` stops the run after each of its file operations and finishes it with the next, to the same files; it failed with the journal skipped and with the replay not writing whole logs. MIGRATE-07 to 11 (a row each kind) failed with the rewrite skipped and the naming pass skipped, and at their own steps with references left old and old rows left; MIGRATE-12 with a row of no kind let through                                                                                                |
| Part 3d, SQLite: an older dalbo's rows rewritten in place, behind the backup (R8; devalbo, "In place, behind backup")                                                                                                                                                                                                                                                                  | `453fe95`   | cl-vk7     | `pnpm check` passed (unit 1562 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 561 and 1 expected fail). `sqliteRewrite.test.ts` over a store at the sixth migration holding a message replaced, seen, answered and accepted, written raw; failing with the rewrite's transaction taken away, the rewrite skipped, and the rows read after the SQL instead of before. `oldKinds.test.ts`'s label on an answer failing with its kind left `slikAnswers`                                                                                                                                                                         |
| Part 3d, Evolu: an older dalbo's rows rewritten in place, each author's in their own database (R8; devalbo, "In place, behind backup")                                                                                                                                                                                                                                                 | `c088244`   | cl-vk7     | `pnpm check` passed (unit 1566 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 561 and 1 expected fail). `evoluRewrite.test.ts` over databases an older dalbo made in a process of its own, each author's own rows or every author's as a sync leaves them; failing with the deletes skipped, the runner's database left out, an absent author's row let through, and this dalbo's messages read as old                                                                                                                                                                                                                        |
| Part 3e: `facts import` of an export from the version before slice-012c's, its old rows rewritten, one code path (R8; round 7, 24: "Rewrite on import")                                                                                                                                                                                                                                | `b5c0dd4`   | cl-vk7     | `pnpm check` passed (unit 1571 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 564 and 1 expected fail). IMPORT-04 on SQLite, Evolu and the pair, the same new ids on each, printed; failing with the check made against the zip's own files (`IMPORT_CHECK_FAILED`) and with the version before not recognised (`IMPORT_OLDER`). `importRows.test.ts` and `import.test.ts` over the same old messages as the stores' tests                                                                                                                                                                                                    |
| Part 6: the sliks' three pages, a query function and a TypeScript template each (I1, R7), and which pages each fact type's rows touch, every type named                                                                                                                                                                                                                                | `a567c3c5`  | cl-vk7     | `pnpm check` passed (unit 1612 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 564 and 1 expected fail). Six golden pages passing `oxfmt --check`; each path back the same, nine near misses refused (`msg-007.md`, `msg-41-abc.md`, `by-a.b`, `%20`); failing with the first label standing, a seen twice listed twice, read up to one past, `msg-007.md` taken, a seen not touching its inbox, and the held rows read at every row                                                                                                                                                                                           |
| Part 7: the write check, a page written only at a path of the five kinds over no file or one with the generated line (`mayWrite`)                                                                                                                                                                                                                                                      | `219c8875`  | cl-vk7     | `pnpm check` passed (unit 1622 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 564 and 1 expected fail). A hand-kept message page left as it is, said, named stale; a page dalbo wrote written over; `board.md`, `msg-007.md` and `roadmap.md` refused; failing with the check skipped, the marker taken mid-line, and a path of no kind let through                                                                                                                                                                                                                                                                           |
| Part 8a: every page rendered again from a JSON store's rows, or checked, writing nothing (`everyPage`, `JsonStore.everyPage`), for `pages render` and the import (R1; msg 504)                                                                                                                                                                                                         | `84754228`  | cl-vk7     | `pnpm check` passed (unit 1626 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 564 and 1 expected fail), at the second run: the first, P1 over its 15 s (item 169). Failing with each page found not current, the check writing, and a stopped write's journal not replayed. The Evolu rewrite tests given 60 s each: 12.8 s of their 15 s in an earlier full check, over it in this one                                                                                                                                                                                                                                       |
| Part 3f: `facts import` into `jsonl-fs` and the trio, `--root` by `init`'s rules, the JSON store built apart, checked by export with the others, moved to `<root>/store/`, its pages rendered (item 166, R9; msgs 499, 501 and 504)                                                                                                                                                    | `b7b1845c`  | cl-vk7     | `pnpm check` passed (unit 1636 and 1 expected fail, coverage 100%; property 54; integration 103; scenarios 569 and 1 expected fail), at the second run: the first, the scenarios' usage text without `--root`. Failing with the JSON store left out of the build, `<root>/store/` not looked at, no pages rendered (unit and IMPORT-05), and the JSON store left out of the export check. Part 8b's first edits were begun in the worktree during the second run, none of them in this commit; the catalog tests, which fail with them, passed in it                                                                                                       |
| Part 8b: `pages render` and `--check`, from its catalog entry, the JSON store opened alone (`withOpened`), `JSON_STORE_REQUIRED` for a store with none, the lines by path (R1; Design 7)                                                                                                                                                                                               | `f2bff18a`  | cl-vk7     | `pnpm check` passed (unit 1644 and 1 expected fail, coverage 100%; property 56; integration 103; scenarios 583 and 1 expected fail). Failing with `--check` exiting 0, `--check` writing, and no refusal for a store with no JSON store; the catalog tests failing on the entry before the command, as they should                                                                                                                                                                                                                                                                                                                                         |
| Part 10: `slice add --owner`, the slice and its owner in one write, both or neither, each said as `slice add` and `slice assign` say it (item 160; "Ride in 012c")                                                                                                                                                                                                                     | `369e3bab`  | cl-vk7     | `pnpm check` passed (unit 1648 and 1 expected fail, coverage 100%; property 56; integration 103; scenarios 591 and 1 expected fail), at the second run: the first, the CLI's assigned line run by a scenario alone. Failing with the owner's fact left out of the write; a write of two facts refused at the second keeping neither                                                                                                                                                                                                                                                                                                                        |
| Part 9a: `label`'s core, a message by its writer and number labelled after every rule of its definition (Design 1 and 7)                                                                                                                                                                                                                                                               | `cebec370`  | cl-vk7     | `pnpm check` passed (unit 1655 and 1 expected fail, coverage 100%; property 56; integration 103; scenarios 591 and 1 expected fail). Failing with the writer's rules skipped and the list unchecked; with the message found by its writer alone, failing once a test asked for msg 182 beside 181                                                                                                                                                                                                                                                                                                                                                          |
| Part 9b: `label` as a command, `--reason` the label's (R10), the codes `REASON_NEEDED` and `REASON_NOT_TAKEN`, Evolu alone read with every author's database; `label.feature`                                                                                                                                                                                                          | `1143b0f2`  | cl-vk7     | `pnpm check` passed (unit 1658 and 1 expected fail, coverage 100%; property 58; integration 103; scenarios 629 and 1 expected fail), at the second run: the first, the CLI's no-reason path run by no unit test. The Evolu set's six scenarios failing until `label` read every author's database                                                                                                                                                                                                                                                                                                                                                          |
| Part 11: the docs (the features README here; on `records`, concepts' pages and responses, `processes/records.md` Checkpoints' `pages render --check`, the catalog's `label`), and the timings                                                                                                                                                                                          | this commit | cl-vk7     | On a scratch JSON store of 30 slices: a `slice add`'s write 63 ms, its pages rendered again in it; `pages render` 34 ms over 31 pages current (`everyPage` 25 ms); `--check`, the whole run, 0.29 s. `pages render` over the shared store not timed: this branch's dalbo is refused there until it's released, so it's for after landing. `pnpm check` passed at step 9b; this commit is docs alone                                                                                                                                                                                                                                                        |
| Merge: `main` at `29b82963` into the slice's branch; `tests/unit/helpers/featureWords.test.ts` into `docs/`, the folder back to 12                                                                                                                                                                                                                                                     | `145cfa53`  | cl-vk7     | `pnpm check --force` passed under Node 26.15.1 (unit 1663; property 58; integration 103; scenarios 636), at the second run: the first, `tests/unit` at 13 entries, main's `commits` beside this slice's `pages` and `sliks`. One conflict, `onTheTree.ts`, both sides kept                                                                                                                                                                                                                                                                                                                                                                                 |
| The step `Then it refuses, <CODE>[, naming <thing>]` (cl-albo1 msg 514), used in LABEL-10                                                                                                                                                                                                                                                                                              | `3e20faf1`  | cl-vk7     | `pnpm check` passed (scenarios 636). Failing on another code, a name not printed, a run that succeeds; its short form broken, found at step 12                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Step 12: R11, `stands`' `once-per-agent` for the three responses, a second `ALREADY_SAID`; R12, `supersedes` in place of `replaces`, in the slice's own migration, the rewrite and the page (`superseded by`); the step `Then it says "<line>"` (cl-albo1 msg 521); `it refuses`' short form fixed                                                                                     | `0f993c5d`  | cl-vk7     | `pnpm check` passed (unit 1665 and 1 expected fail, coverage 100%; property 58; integration 103; scenarios 636 and 1 expected fail), at the third run: the first, a `describe` 51 lines; the second, LABEL-03 on `it refuses, ALREADY_SAID`. Failing with the responses `latest-per-agent`; with any relation counted superseding; LABEL-03 with another code, a line not printed, another agent                                                                                                                                                                                                                                                           |
| Fixes from cl-vk7's review of the verification: an older export's `slikWritten` columns in its order, `replacesSlikId` before `slikText` (IMPORT-R8); `facts migrate` on a JSON store alone brought up in place, not read as version 1's (MIGRATE-J1); `LABEL_UNKNOWN` naming the message (LABEL-06). `jsonCommands.test.ts` split into `json/init.test.ts` and `json/migrate.test.ts` | `acc7cad5`  | cl-vk7     | With `12cd14a3`, `pnpm check` passed. Each new test failing on the code before it: the old column order; a JSON store alone read as version 1's; the old words                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Rework M1, C1 and the nit (cl-albo1 msg 527): M1 held as built, tests of an `re` by the agent itself; C1, under `once-per-agent` the first response stands; `ALREADY_SAID` naming the response given and the way on                                                                                                                                                                    | `12cd14a3`  | cl-vk7     | `pnpm check` passed (unit 1679 and 1 expected fail, coverage 100%; property 58; integration 103; scenarios 636 and 1 expected fail), at the second run: the first, a JSON store's property test past its 15 s under the run's load, 6.4 s alone. M1's failing with `adds` and `corrects` answering, and with any agent's `re`; C1's and the nit's before the change                                                                                                                                                                                                                                                                                        |
| Rework M5 (cl-albo1 msg 530): a label's `on` and `because` held at every keep (`checkKept`), every store, and at import before anything is kept, this dalbo's zip and the one before slice-012c's, refused `IMPORT_INVALID` naming the row                                                                                                                                             | `3f27c05b`  | cl-vk7     | `pnpm check` passed (unit 1688 and 1 expected fail, coverage 100%; property 58; integration 103; scenarios 636 and 1 expected fail). Each new test failing before: the keep in five stores, the zip's three cases, the older zip's without its check                                                                                                                                                                                                                                                                                                                                                                                                       |

## What went differently from the plan, and why

- **Part 1, the whole-page golden test, was there already** (cl-vk7): `tests/unit/facts/json/pages.test.ts` holds
  `slices.md` and three `slice.md` pages whole (`toBe` against `pages/*.md`), where Design 2 had it checking parts. So no test
  was added; it was seen failing on a changed template line instead (the verification record's row).
- **Part 3's migration test is SQLite's** (cl-vk7): a store at the sixth migration, a row in each of the eight tables the
  seventh rebuilds, brought up with every row kept and a `slikRelatesTo` then written. Evolu has no migration to test:
  its tables are made as an author's database is opened and never dropped, so `slik_answers` is left there unread, as
  "Evolu brought up" already holds (facts kept, no table made for another). No slik rows are in the shared store, so
  none is moved.
- **`MIGRATE-07` names the row's kind, not its line** (cl-vk7): the line a `slikAnswers` row lands on in the day's log
  depends on what `init` and `slice add` wrote before it (it was 4), so the scenario names `MIGRATE_ROW_INVALID` and
  "slikAnswers isn't a kind this dalbo knows"; the unit test pins the log and line as said.
- **Said already is the same label and because** (cl-vk7, part 4): Design 7's `ALREADY_SAID` is "this label already",
  but `status`, `latest-per-agent` too, is said in its because, and so is `declined`; so a label is said already when
  the label and its because are both the same, as the agent's standing (`latest-per-agent`) or among its labels on the
  row (`each`). `declined: not mine` then `declined: too big` is written, a change. Told cl-albo1 as contract (msg 197).
- **Standing is over every `latest-per-agent` label on the row** (cl-vk7, part 4): the three responses and `status`
  alike, so a `status` on a message would stand in place of a response. No `status` is put on a message today.
- **`defaults/labels.json` lays an array of words on one line** (cl-vk7, part 4): `JSON.stringify` puts each of `on`'s
  words on a line, the formatter one line, and the file's blob must be of the text as the formatter leaves it;
  `labelsJson()` now lays them out as the formatter does.
- **`src/pages/` had no row in the package README's table** (cl-vk7): missed in part 2, added with `src/sliks/` in
  part 4.
- **A row naming `slikAnswers` by kind is rewritten to name `slikRelatesTo`** (cl-vk7, part 3d): a label on an answer
  has `aboutKind: slikAnswers`, which this dalbo's kinds don't take, so `aboutKind`, `blockedKind` and `blockedByKind`
  are mapped with the id; one check of a row for every store's rewrite (`rowWhy`), the JSON store's included.
- **A row with no author the rewrite would write is refused** (cl-vk7, part 3d): no store keeps a row without one.
- **The sixth migration's every message is an older dalbo's** (cl-vk7, part 3d): its `slik_written` has
  `replaces_slik_id`, so the seventh migration's test now finds its message rewritten and a `migrated` label beside it.
- **SQLite's old rows read raw** (cl-vk7, part 3d): from its tables, a column by its field's name, so the older kinds
  read before the SQL runs; in `readOld.ts`, the lint rule keeping Node there. The store's `rewrite` deletes and keeps in
  one transaction, `exclusive` and it sharing one locked transaction.
- **Evolu read and written with both forms of the kinds** (cl-vk7, part 3d): Evolu drops no table or column, so
  every database is opened with the older kinds beside these (`OLD_EVOLU`), the schema a database first gets in a
  process holding all the bring-up needs. A `slikWritten` with `replacesSlikId` null is this dalbo's when its id is
  the one made without the field.
- **A row whose author's Evolu database isn't here is refused** (cl-vk7, part 3d): each author's rows are written in
  their own database alone (Evolu's writer signs as the database's author), so such a rewrite is refused, nothing
  written. The runner's database is made for its labels if it has none.
- **Evolu's databases rewritten one at a time** (cl-vk7, part 3d): each in one batch, not all in one; a run stopped
  between two is run again to the same end, every database read again and the ids their content.
- **An imported older export is checked against its rows rewritten** (cl-vk7, part 3e): Design 5 compares the built
  store's export with the zip, which a rewrite can't match; the zip's rows rewritten are exported as a store holding
  them would (`kindFilesOf`) and compared with that instead, and the check's line says so ("the zip's rows rewritten").
  Only the version just before is rewritten; an older one still is `IMPORT_OLDER`.
- **A message page's answers are the agent's own, so no other writer's form** (cl-vk7, part 6): Design 2's agent line
  has `answered by msg <N>`, "(another writer's, `<writer> msg <N>`)"; but an agent's line shows the `re` messages
  that agent wrote, so its answers are never another writer's, and that form isn't written. The inbox's lines name
  the writer, `answered by cl-rv1 msg 5`, as the hand-kept inboxes do.
- **`facts migrate` already took an author** (cl-vk7, part 3c): its parser has had `author` since slice-003a2c, every
  store command saying who runs it, so 3c changed only its catalog entry's words: the runner signs the `migrated`
  labels.
- **The rewrite's journal holds each log's whole new text** (cl-vk7, part 3c): a second form beside the rows' journal,
  `{log, text}` lines then `{logs: n}`, replayed by writing each log whole, so a replay or a rerun writes the same; and a
  journal's replay now reads the logs unchecked (`readLogs`), since a rewrite's may meet rows of an older kind.
- **MIGRATE-07 is an outline, a row for each kind rewritten** (cl-vk7, part 3c): MIGRATE-07 to 11, the refusal moved to
  MIGRATE-12; the claim's and the logs' steps in cl-rv1's sentences (msg 485), defined in my files until the
  reconciliation takes theirs; one of my own, `the old <kind> <row> is now a <kind>[ of relation <r>], labelled migrated
  by devalbo`, in `oldRowsSteps.ts`.
- **Files moved for the limits** (cl-vk7, part 3c): `migrateFailed` and `oneAtATime` to `rebuildRefusals.ts`; the JSON
  store's migrate tests in with its init tests, `initJson.test.ts` renamed `jsonCommands.test.ts`; both folders full.
- **A `migrated` label is `labelledAtEntry`** (cl-vk7, part 3b): the migration writes the row and its label together, so
  the label is put on at the row's entry, as a `nit` entered as one is. Told cl-albo1 as contract (msg 201).
- **A rewritten answer's old id maps to its relation** (cl-vk7, part 3b): a `slikAnswers` has no row of its kind after,
  so the migration's report maps its id to the `slikRelatesTo` made from it; a `slikWritten` with `replacesSlikId` maps
  to the new `slikWritten`, its `replaces` relation a row of its own.
- **One set of fields names a row, across every kind** (cl-vk7, part 3b): the ten fields branded `SlikId` or `RowId`
  are each so branded wherever they're a field, held by a test, so the rewrite reads a row's fields by name.
- **The tests' pinned migrations gained `VERSION_3`** (cl-vk7): `tests/helpers/storeConfigs.ts`, the seventh by name
  and hash, used wherever a real store is made at dalbo's newest; the fakes stay at version 1's.
- **`slice add --owner` writes two facts, not three** (cl-vk7, part 10): the implementation's part 10 says "the three facts in one write"; the plan's Done when has "a slice and its owner in one write", and `slice add` writes `sliceAdded` alone (no `sliceStateSet`, though the guide's "What each command writes" names one), so `--owner` adds its `sliceOwnerSet`: two.
- **`label` reads Evolu alone with every author's database** (cl-vk7, part 9): run as an addressee, it opened only its runner's, and a message is its writer's, so on Evolu alone it found none (`SLIK_UNKNOWN`); it reads as `facts export` and the pair's Evolu side do (`everyEvoluOver`), writing in the runner's own.
- **`Then it refuses, <CODE>` without `naming` never passed at `3e20faf1`** (cl-vk7, step 12): quickpickle gives an absent group as null, and the step took it for a name, so it asked the output to hold null. Its plants all used `naming`; the short form's first use, LABEL-03 under R11, found it. Fixed at `0f993c5d`, both forms planted.
- **Three bugs found only by running the verification against the build** (cl-vk7, reviewing it at `2fd9fe62`, then `4a6bd20a`): an older export's columns read in this dalbo's order, as the build's own old zips were made from the same schema and so agreed with it; a JSON store alone never migrated, the trio's case the only one tested; `LABEL_UNKNOWN` without the message Design 7 names. Fixed at `acc7cad5`.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-15:** split out of slice-012 by devalbo, added `66JDHJOy` (slice-012's story).
- **2026-12-16:** devalbo's interview (R4 B, R5's best guess as a field, halves, the builder later); drafted by
  cl-albo1, with `schema-review.md` for devalbo.
- **2026-12-16:** devalbo, of `atTimeGuessedBecause`: "a branded free text, capped at 50 characters?", taken:
  `TimeGuessedFreeText`, at most 50 (`schema-review.md`).
- **2026-12-16:** devalbo, shown the inexact times in the inboxes: "we should implement that rather than ad hoc figure stuff
  out": a rule each, `atTimeWrittenAs` and `atTimeGuessedBy` in place of the free text (`schema-review.md`).
- **2026-12-16:** devalbo: "ok, let's throw an exception for the unclassified cases then": no catch-all rule; a time
  none of the five rules reads is thrown on, and `sliks import` refuses, writing nothing.
- **2026-12-16:** devalbo: "so we can store a short time string of 11 characters, a reason enum, and throw for stuff we
  don't recognize": `atTimeWrittenAs` at most 11 (`schema-review.md`).
- **2026-12-16:** **Reshaped** at devalbo's "yes": `slikSeen` unchanged, the guessed times kept in the migration's report, not
  the schema (devalbo: "other projects shouldn't even need this schema since they'd all have sliks with real times"); the
  import a one-time migration script of this repo's, not a command; so it no longer waits on slice-016a.
- **2026-12-16:** the schema **approved** by devalbo: "i approve schema for 12c". Next: cl-rp1's design review.
- **2026-12-16:** cl-rp1's design review (msg 104: not approved yet, the grammar short of what the boxes hold) and cl-rv1's
  contract points (msg 198) taken into Design 3's grammar, key, report type, tests' fixture and "as itself"; a read of a
  message not to its reader writes nothing, by slice-012's Design 1.
- **2026-12-16:** cl-vk7's six contract points (msg 166) and devalbo's answers to them (cl-vk7 msgs 167, 168) taken in:
  canonical names (item 148), run order, a message file, the git port, the switch-over, scenarios; templates as data, the
  render table under a zod schema, the write check built here.
- **2026-12-16:** devalbo: "templates (long term) should be configurable per project/repo/workspace": item 149; Design 2's
  templates looked up by name, the package's the defaults.
- **2026-12-16:** devalbo: "design 2 can even leverage the referencability string/URL-like thing we talked about": a
  template named by a reference (item 27), resolved by walking up, defaults last; one context built here.
- **2026-12-16:** **Design 2 folded into one route table** (devalbo: "we're essentially doing routing like in a web
  server/client framework", then "let's leverage good ideas from those and re-use what we can"): `URLPattern` for the
  patterns, our reverse function, templates by reference, invalidation by fact type, the write check as forward routing.
- **2026-12-16:** **TanStack's router core** in place of `URLPattern` and our own reverse function (devalbo: "i think tanstack
  handles a lot of the DX, so i'd be OK with leveraging tanstack's take"); `@tanstack/router-core` at exactly 1.172.0
  approved as a dependency: "yes".
- **2026-12-16:** devalbo: "we might have to expose some tanstack concepts if client workspaces want template/route
  customizability, but that's OK": in item 149, for the workspace's own routes; nothing changes here, where the table is
  dalbo's alone.
- **2026-12-16:** cl-rp1's round 2 (msg 105), the router run on 1.172.0: a match a leaf route, never the root's (4); a
  route as strict as its params' zod schemas (5); four packages it brings (6). Approved by cl-rp1 once these are in.
- **2026-12-16:** the walkthrough with devalbo, part 1: every page rendered again from the rows, and a checkpoint finding
  every page current; the report keeping every header whole, so `from` needs no field; what was owed worked out later
  (item 152); content collections a spike (item 150); doc types tracked as candidates for structure (item 151).
- **2026-12-16:** the walkthrough, part 2: each clanker runs the migration at its next poll; devalbo reads the switch-over's
  differences; the three templates written (the message's from `templates/message.md`, the inbox's and the
  index's one form each from P32), not reverse engineered per box (devalbo: "do we also have to develop/reverse
  engineer templates?").
- **2026-12-16:** devalbo, of one inbox and index form for all five: "oh, i like the idea of some customizability per
  clanker (different styles, maybe) to make it easy to identify the source of a message visually": an agent's context in
  the templates' walk-up (item 149); here, the walk-up built, dalbo's defaults its one context.
- **2026-12-16:** **Design approved** by devalbo: "i'm ok with design"; the builder and verifier "when we pick it up".
- **2026-12-16:** a colour and an icon for each clanker, from its name's hash, stubbed here (devalbo: "let's stub in a hash
  color and icon for each clanker so we at least stub in something for clanker ID uniqueness").
- **2026-12-20: refreshed** by cl-albo1 against everything since its approval (planning.md 2, "A plan written a while ago
  is refreshed first", and its line asking devalbo whether the design's own choices still stand), for its start once
  slice-024 lands (devalbo: "i'm ok with building one slice at a time"):
  - **R1, `pages render` built here** (devalbo: "Build it here"): slice-016a landed first, as Design 2 allowed; its
    catalog entry first, then its parser from it, then its scenarios (the guide's building 1); the checkpoint's "every
    page current" runs `pages render --check`. The catalog's `named:` is `wish:` now (msg 424).
  - **R2, no route table or TanStack here: the pages rendered plainly, routing later in one pass for read commands
    and pages together** (devalbo, 2026-12-20: "i want to do routes and tanstack routing all in one pass when we
    implement exec and it's running through... does that make sense?"; "commands that return query results seem like
    routes and pages, in my head"; then, asked what 012c does meanwhile, "Pages plainly now"). Design 2 changes so:
    - **Out:** the route table as data, TanStack's patterns, `buildLocation` and `matchRoutes`, named routes, and the
      dependency `@tanstack/router-core` (Design 6); Design 2's "Two things the router's own behaviour asks of it" go
      with it.
    - **In, plainly, as query functions** (devalbo, the same day, of a "query function" concept, "whose inputs can be
      processed both by CLI rendering and pages data/output (not raw HTML, but as structure to be consumed)"; asked
      whether 012c's pages are built so, "Yes, query then template"; the concepts' View): each of the three page kinds
      (a message's page, an `inbox.md`, a `to-<agent>.md`) a query function, its params in (a writer and number, an
      agent), a typed structure out under a zod schema, never text; its template a renderer of that structure; the unit
      tests on the structure from rows, the golden pages on the render from a structure; its path made by a function
      from its params; **the write check kept**, as a
      function: dalbo writes or deletes a path only if it parses as one of the three kinds' paths, its params through zod
      (`n` digits, `writer` a canonical name), and the file is absent or carries the generated line, a near-miss path's
      test for each and `board.md` refused; **which pages a write renders** kept, as a function from a fact type to the
      pages, a fact type it doesn't name refused at load and a test over each write that the files changed are exactly
      those; `pages render` and its `--check` (R1) over the three kinds.
    - **Unchanged:** the templates as data in the package, by reference with the walk-up (item 27, 149); the icons and
      colours; the golden pages; every page rendered again from the rows.
    - **Later, its own slice:** read commands and rendered pages as routes of one TanStack router, built in one pass
      (backlog item 158; slice-026, `cBvyrpBA`, added 2026-12-20), 012c's three page kinds, query functions already,
      moved onto it then.
  - **R3, the tests' boxes hold no secret's shape** (slice-024, approved 2026-12-20, scans `tests/` at every check, and a
    test value's file can have no allow row): the fixtures of real headers and inbox lines are chosen with none of the
    scrubber's shapes, each grammar form by such a line, or a made-up line where every real one has a shape; the golden
    pages the same. The migration's report and the rendered pages are under `docs/dalbo/system-of-record/`, which
    slice-024 leaves out and slice-025 (`K1K-pJwQ`) will scan at the records' checkpoint.
  - **R4, the boxes now:** 1,033 messages (cl-albo1 396, cl-rv1 198, cl-ops1 168, cl-vk7 164, cl-rp1 107); every header
    written since 2026-12-16 is of a form Design 3's grammar reads (cl-albo1, 2026-12-20). The JSON store's type is
    `jsonl-fs` since slice-022b.
  - **Still standing** (devalbo, 2026-12-20, ticked): halves; each clanker migrating its own box at its next poll; the
    icons and colours. **`@tanstack/router-core` 1.172.0 not ticked:** out of this slice, R2.
  - **The process since:** a check seen to fail first (building.md 1); a reviewer runs as well as reads (reviews.md);
    the approval naming the slice (`66JDHJOy`) and what rides on it (planning.md 1.4), at its re-approval.
- **2026-12-20:** cl-rp1's round 3 (msg 112): R1 to R4 right; its 7 to 12 taken into the body: a path taken only if its
  params build it back (7); five kinds of page, `slices.md` and `slice.md` among them, and every fact type named (8);
  the sliks' pages off until the switch-over (9); a header's `;` and what follows it (10); R1 to R4 into Affects, Done
  when, Design 2 and Design 6, Design 2 as first designed left at `4c9ca1e` and in item 158 (11); the count (12).
- **2026-12-20:** devalbo, of the query function: "the markdown file renderings could benefit from this, too": `slices.md`
  and `slice.md` moved onto query functions and templates here as well, rendered the same before and after (Design 2).
- **2026-12-20:** cl-rp1's round 4 (msg 113): approved once 13 and 14 are in, no other look needed: the setting in
  `dalbo-store.json`, outside git, so the switch-over is one block, setting on, render, commit (13); on by default, this
  store's set off by devalbo's block before the first migration (14); the slice pages' move its own step and commit,
  first, a whole-page golden test from today's code ahead of it. Taken in. Next: devalbo's approval, naming `66JDHJOy`
  and slice-026 (`cBvyrpBA`).
- **2026-12-20:** **R5, response tags, from the start** (devalbo: "should we have per agent response tags for each
  slik/message? ... (e.g. multiple tags instead of formal state machine)"; "shouldn't we bake it into 12c from the get
  go?"; "if we need to add the enums, do it"; and of the page showing seen by, answered by and tags, "yes"): Design 1a,
  the eight tags added to `DEFAULT_LABELS`, `label` built for a message; the message page's lines for each agent it's
  to; Done when's row. cl-rp1 approved before R5 (round 4): R5 is for its look.
- **2026-12-20:** cl-rp1's round 5 (msg 114): R5 right in shape; 15 to devalbo, answered "Two kinds": where a message
  stands (`taken`, `working`, `waiting`, `done`), each agent's latest alone; what's true of it (`declined`, `passed-on`,
  `needs-decision`, `fyi`), each standing; 16, a `rowLabelled` renders a page only when it's on a message, the function
  taking the row. Approved by cl-rp1 with no other look; next, devalbo's approval.
- **2026-12-20:** devalbo names the builder and verifier, "cl-vk7 builds, cl-rv1 verifies", and, asked whether the halves'
  plans may start while slice-024 lands, "Plans now, branch after": each written from this design at its `records`
  commit, apart, and committed once the slice's branch is made from `main` after slice-024 lands. Tried through `slice start` on a scratch store by cl-albo1: taken. Its branch is named from the plan's title, `slice-012c-the-sliks-relations` (tried again
  on `main` at `e101642`; an earlier line here had it from the slice's recorded name, wrongly).
- **2026-12-20:** its halves in dalbo: `slice-012c.implementation` (`lNOND1JS`, cl-vk7), `slice-012c.verification`
  (`AOmxLQKb`, cl-rv1), `slice-012c.reconciliation` (`q5XuetcK`, cl-albo1); the slice's owner cl-albo1 (`qLZ3zi_0`).
- **2026-12-20:** **R5 narrowed** (devalbo, walked through the design: "i think the label flow is a little weak... where it
  stands is a flow being processed by a receiver, which is what a slice state is for anyway... the original ask was for
  a way to tell if an agent had seen/acknowledged a message and accepted its task/premise"; then "accepted / declined /
  questioned"): the eight tags and their two kinds (round 5's 15) give way to three responses, by an agent the message
  is to, its latest standing; the work's progress its slice's state. For cl-rp1's look before devalbo's approval.
- **2026-12-20:** **R6, the migration out, to a slice after slice-012e** (devalbo, walked through the design: "i don't
  think migration should happen until sliks are complete"; asked where, "Own slice after 012e"): Design 3, the setting
  that keeps the sliks' pages off, and the migration's Done when row move whole into that slice's plan; the title,
  Affects, Why, Goal, Validation and Timings with it. For cl-rp1's look with R5's narrowing.
- **2026-12-20:** cl-rp1's round 6 (msg 115): the narrowing right, its 15 gone; 17 to 20 taken in: a label's rules as
  fields of its definition, checked at every write (`on`, `by`, `because`, `stands`), a line for devalbo in
  `schema-review.md` (17); a slik page only where a row puts it, `--check` from the rows, a test with the boxes beside
  an empty store (18); `questioned`'s because optional, the refusals' codes in the catalog entry (19); the nits (20).
  Approved by cl-rp1 with no other look; next, devalbo's approval and their line on 17.
- **2026-12-20:** devalbo's interview on the refreshed design: the labels' four fields approved, after "what is stands?"
  ("Approve the four fields"); "One slice"; `slice add --owner` (item 160) "Ride in 012c"; the per-agent lines and the
  icons, "Keep both".
- **2026-12-20:** **Approved** by devalbo: "i approve slice-012c as refreshed, with 026 and 012f riding on it": R1 to
  R6, the schema's two approvals in `schema-review.md`; slice-026 (`cBvyrpBA`) and slice-012f (`s8zTiHcJ`) made before
  it and named in it (planning.md 1.4). Next: the halves' plans, from this draft at the checkpoint's commit; the branch
  after slice-024 lands.
- **2026-12-20:** cl-rv1's seven contract questions (msg 209) answered as Design 7, for both halves (cl-albo1 msg 459).
- **2026-12-20:** cl-rv1's eighth contract question (msg 210): a because given to `accepted`, refused, `BECAUSE_NOT_TAKEN`
  (Design 7; cl-albo1 msg 461).
- **2026-12-20:** cl-vk7's two contract points (msg 189) taken into Design 7: the JSON store's claim moved by `facts migrate`
  when its rows read under the new schema (A, a gap); where a label's rules are checked (B) (cl-albo1 msg 463).
- **2026-12-20:** **started** by devalbo from `main` at `e101642`, in `dalbo-mono-repo-vk7-012c`, on
  `slice-012c-the-sliks-relations` (`--onto main`, its parent slice-012 never started; the first try refused
  `ONTO_INVALID`), facts `Nlfwe-wj` and `GaNn5j-l`.
- **2026-12-20:** **R7, the templates TypeScript functions, no template language** (devalbo, when cl-vk7 had begun a
  renderer of its own for templates as text: "i hope we're not creating our own templating language"; then "stick with
  typescript... as we implement each rendering location, we can figure out how to template for that location"; "zod
  schema actually makes sense in case data becomes serialized"; cl-vk7 msg 192): Design 2's template by reference, its
  walk-up and its blob go; each structure keeps its zod schema; the renderer begun was removed, never committed.
- **2026-12-20:** cl-rv1's ninth contract question (msg 213): the JSON store's slik rows in a scenario by a fixture written
  through dalbo's JSON store code; `facts import` into a JSON store item 166 (Design 7; cl-albo1 msg 472).
- **2026-12-20:** Design 7, the contract's answers given by cl-albo1 as the plan's owner, sent to cl-rp1 for review, round 7
  (devalbo: "yes, ask rp1 to review design 7"; cl-albo1 msg 476); the build goes on meanwhile.
- **2026-12-20:** devalbo's review of Design 7, before cl-rp1's: **R8,** `facts migrate` rewrites old rows into the new
  schema, not refuse them ("Rewrite old rows"); **R9,** item 166 built here, `facts import` building a JSON store and a
  trio's third and `facts copy` filling a trio's, so scenarios give every store its rows through a command ("Build item
  166 in 012c"); the rest of Design 7 as answered ("The codes are fine", "pages render's output fine", "Hand-written file
  rule fine", "ALREADY_SAID refusal fine").
- **2026-12-20:** devalbo, of R8: "and if we make a note it's an old row migration in some of the text, that might help with
  understanding discrepancies in future analysis": each rewritten row labelled `migrated`, its because naming the old
  row and the migration.
- **2026-12-20:** devalbo, asked whether the note is a label, a field or the log alone: "A `migrated` label".
- **2026-12-20:** cl-rp1's round 7 (msgs 122, 123): Design 7 holds, R9 settles the fixture; R8's 21 to 24, devalbo's
  answers taken in: every row naming a changed id rewritten too, the ids mapped in the report ("do (a)"); a `migrated`
  label's time the old row's, its author the runner, `facts migrate` taking an author ("The old row's time"); the JSON
  store's rewrite through its journal ("ok"); an old export's rows rewritten at `facts import` ("Rewrite on import").
  No other look from cl-rp1 once these are in.
- **2026-12-20:** cl-vk7's reading of `ALREADY_SAID` (msg 197) confirmed by cl-albo1: the same label with the same because;
  standing kept apart for each group of `latest-per-agent` labels, the three responses one, `status` another (msg 480).
- **2026-12-20:** R8 reaches every slik row (cl-vk7, msg 198); on SQLite and Evolu in place, behind the backup (devalbo, in
  cl-vk7's session: "In place, behind backup"; msg 199), a migration now deleting rows inside a store behind its backup.
- **2026-12-20:** item 166's `facts import` takes `init`'s words, `DALBO_STORE` and `--root`, its JSON store at
  `<root>/store/` or `IMPORT_NOT_EMPTY`; 3e's check line confirmed as contract (cl-vk7 msg 203, (a); cl-rv1 msg 226;
  cl-albo1 msg 499).
- **2026-12-20:** the import's JSON store built apart in `dalbo-store-importing/`, checked by export with the others,
  then moved to `<root>/store/`, its pages rendered once in place by `pages render`'s function through the write check;
  refused, nothing reaches the root (cl-vk7 msg 206; cl-albo1 msg 504).
