# slice-NNN: the sliks' relations and pages, and this repo's hand-written boxes migrated into rows

Branch `slice-NNN-<short>`. Built by <to decide>, signing as `<short form>`; verified by <to decide>, apart, then reconciled; reviewed by cl-rp1 (design). Designed by cl-albo1. Decided by devalbo.

Affects: `packages/dalbo`: the sliks' facts (`facts/kinds/sliks.ts`, `slikRelatesTo` in place of `slikAnswers` and `slikWritten.replacesSlikId`), their tables in SQLite, Evolu and the JSON store, one migration; then the pages rendered from the rows by one route table (TanStack Router's core, `@tanstack/router-core` 1.172.0, templates by reference, the fact types that re-render each), which also checks that dalbo writes only the files it rendered; `Code`'s port gaining a folder's files at a commit; the guide's data page `sliks.md`, the concepts. And this repo's own: a one-time migration of the hand-written boxes into rows, a script, not a command dalbo ships.

**State: its data schemas approved by devalbo (`schema-review.md`: "i approve schema for 12c"); its design approved by
cl-rp1 (round 2, msg 105, once its 4 to 6 were in) and by devalbo, 2026-12-16, after walking through it ("i'm ok with
design"); its builder and verifier named when it's picked up (devalbo: "we can figure out who builds/verifies when we
pick it up").**

**Waits on:** nothing now: with the import a script, no command of this slice's is born in slice-016a's catalog.

## Why this slice

The message boxes are kept by hand: some 980 messages in five boxes (2026-12-16, growing until the migration runs) on `records`, each clanker's `inbox.md` and `to-<agent>.md`
indexes, every line written, numbered and indexed by the clanker that sends or reads it, and `by-hand.md` a line for each
poll. slice-012 moves them into dalbo (items 13, 59), and this is its first part: the history into rows, and the boxes
rendered from the rows, so `sliks tx` (slice-012d) has a box to write into (slice-012's Design 2: a writer whose box isn't
imported is refused).

## Interview

| When       | Asked                                        | Answered, in their words                                                                                                                       | Where it's written |
| ---------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| 2026-12-13 | The first version of the message tool        | "As facts, with the JSON store"                                                                                                                | Design 1.          |
| 2026-12-13 | Threads                                      | "Replies only, threads later (Recommended)"                                                                                                    | Design 1.          |
| 2026-12-15 | Split slice-012                              | 012c, 012d, 012e and the hook's part (slice-012's story)                                                                                       | The head.          |
| 2026-12-16 | The header's relation words (R4)             | "B: slikRelatesTo (Recommended)"                                                                                                               | Design 1.          |
| 2026-12-16 | The `to-<agent>.md` indexes (R6)             | "yes, this is goal, with JSON type backing"                                                                                                    | Design 4.          |
| 2026-12-16 | An inbox line's time that can't be read (R5) | "how about agree, it's unreadable, but here's our best guess based on how [it] might be possible"; then "A field on slikSeen (Recommended)"    | Designs 1, 3.      |
| 2026-12-16 | Rendered pages and the formatter (R8)        | "Agree (Recommended)"                                                                                                                          | Design 4.          |
| 2026-12-16 | Where the code goes (R3)                     | "Agree, builder's choice (Recommended)"                                                                                                        | Design 5.          |
| 2026-12-16 | Halves?                                      | "Halves"                                                                                                                                       | The head.          |
| 2026-12-16 | Who builds and verifies?                     | "decide later"                                                                                                                                 | The head.          |
| 2026-12-16 | Inexact times placed how?                    | "we should implement that rather than ad hoc figure stuff out"; "ok, let's throw an exception for the unclassified cases then"                 | Design 3.          |
| 2026-12-16 | The guess fields in dalbo's schema?          | "other projects shouldn't even need this schema since they'd all have sliks with real times"                                                   | Design 1: none.    |
| 2026-12-16 | The import a command, or this repo's script? | "so with 2, we'd treat those estimated times as "official", but the migration step is the record that they're actually guesses, right?"; "yes" | Design 3.          |

## Goal

Every message written by hand, and every read an inbox records, is a row in the shared store, each relation its header
names kept as one; the boxes, inboxes and indexes on `records` are pages dalbo renders from the rows; and what only this
repo's history needed, the guessed times among them, is kept in the migration's own record, not in dalbo's schema.

## Done when

- [ ] **The facts changed once,** `slikRelatesTo` in place of `slikAnswers` and `slikWritten.replacesSlikId`, by one
      migration in every store, approved by devalbo in `schema-review.md`; `slikSeen` unchanged. _Why:_ every relation a
      message names, for every project.
- [ ] **The pages rendered by one route table:** each `msg-<N>.md`, each `inbox.md` and each `to-<agent>.md` from the
      rows, passing `oxfmt --check`, held to golden pages; a path built and matched back by every route; a write
      changing exactly its routes' pages; a path no route matches, or a file without the generated line, never written.
      _Why:_ the boxes no one keeps by hand, and nothing else touched.
- [ ] **The migration,** this repo's: a header read by a pure function, held over every header in the five boxes; each
      inbox time placed by a rule of its library, anything else thrown on; run by each clanker as itself, its own box
      and inbox; run again, nothing written; its report on `records`, each guessed time and each difference from the
      hand-written pages listed, read by devalbo before the rendered pages replace the boxes.
- [ ] **The halves reconciled:** the verification's cases, written from this design apart from the build, run against
      it; each difference settled.
- [ ] **The docs:** the guide's `data/sliks.md` (the relations), the concepts, the migration's own page; the plan's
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
2. **The pages rendered, by one route table** (devalbo, 2026-12-16: "we're essentially doing routing like in a web
   server/client framework", then "let's leverage good ideas from those and re-use what we can"). The JSON store's pages
   (slice-003a3, Design 7; R6; R8): each message's `by-<writer>/msg-<N>.md`, each agent's `inbox.md` from its
   `slikSeen`s, each `to-<agent>.md` from the rows (devalbo: "with JSON type backing"); never edited by hand after; every
   page passing `oxfmt --check` as written, held by golden pages, none in `.oxfmtignore`. cl-ops1's `board.md` stays by
   hand until `status` (slice-012e). What a web framework splits into routes, reverse routing, views and invalidation is
   here one table, as data under a zod schema, its types inferred, parsed as it's loaded (devalbo: "typescript types can
   be inferred from zod schema, and parsed/validated on ingest"), as slice-016a's catalog is. **A route** is:
   - **its pattern,** a path in TanStack Router's syntax, `/sliks/messages/by-{$writer}/msg-{$n}.md`, its params parsed
     with zod as TanStack validates them (devalbo, 2026-12-16: "i think tanstack handles a lot of the DX, so i'd be OK
     with leveraging tanstack's take"; **`@tanstack/router-core` at exactly 1.172.0, approved by devalbo: "yes"**). Tried
     headless in a scratch folder, 2026-12-16: a router with no history, its route tree built at run time from data,
     `buildLocation` and `matchRoutes` on the sliks' paths (a path the table hasn't still matches the root; below);
   - **its template, by reference** (devalbo: "design 2 can even leverage the referencability string/URL-like thing we
     talked about"; item 27, `concepts.md`, "Every reference is scoped, and resolved by walking up"): `template:slik-page`,
     resolved by walking up its contexts, the workspace's first, dalbo's defaults last; a template's location a doc's (a
     URI, relative or in full) with the blob of its text, so what's rendered from is pinned. Templates as data in the
     package, the defaults (devalbo: "let's use template for these renders", "i am fine with templates being data"),
     imported as the catalog is, since dalbo runs in browsers; their placeholders typed by the rows that fill them. Built
     here with one context, dalbo's; item 149 adds the workspace's (devalbo: "templates (long term) should be
     configurable per project/repo/workspace"), with no change to the renderer;
   - **the fact types that re-render it,** its invalidation (devalbo, of a render per write: "yes, will a schema help
     enforce this?"; cl-vk7 msg 166, 6): a `slikWritten` its message's page and each `to-<agent>.md` it's addressed to;
     a `slikSeen` the reader's `inbox.md`; a `slikRelatesTo` the pages of both messages. A fact type no route names is
     refused at load, and a test over each write holds that the files changed are exactly its routes'.

   **The one table does three things:**
   - **reverse routing,** a row to its page's path, by the router's `buildLocation`; a round-trip test holds it (a path
     built from params is matched back to the same params);
   - **forward routing, the write check** (devalbo: "do we have rules about how to classify a file "it did write"?",
     then "can we stub one in for now, or at least a validator to implement later?"; cl-vk7's 3), built here: dalbo
     writes or deletes a path only if the router's `matchRoutes` finds a leaf route of the table for it, its params
     parsing, and the file is absent or carries the "Rendered by dalbo …
     never edited by hand" line, the generated-file marker; anything else under the root is refused. The hand-written
     boxes carry no such line, so they're refused until the switch-over (Design 3) is run on purpose. Said in the guide's
     `stores.md`;
   - **which pages a write renders,** from the routes' fact types.

   **Two things the router's own behaviour asks of it** (cl-rp1's round 2, run on 1.172.0):
   - **A match is a leaf route of the table, never the root's** (cl-rp1's round 2, 4, run on 1.172.0): `matchRoutes`
     always returns the root's match, so `board.md` gives `[["__root__", {}]]`, never an empty list; the check looks for a
     leaf route of the table, a test holding `board.md` refused.
   - **A route is as strict as its params' zod schemas** (cl-rp1's 5, run): a param matches any text (`msg-41-abc.md`
     gives `n` `"41-abc"`, `by-a.b` a writer `"a.b"`, `%20` decodes), so each route's params are parsed by zod, `n`
     digits and `writer` a canonical name, and a path whose params don't parse matches no route; a near-miss path's test
     for each.

   **The three templates, written, not reverse engineered per box** (devalbo, 2026-12-16: "do we also have to
   develop/reverse engineer templates?"):
   - **a message's page** from the template there is, `templates/message.md` (version 1, 2026-12-14): its header line
     (`<sender> → <receivers> @ <time> UTC [msg N, <relations>]: <first line>`) rendered from the rows, its relations
     now every word of `slikRelatesTo`, its body the `slikText`; the template moved into the package as data, its
     version kept;
   - **an `inbox.md`** and **a `to-<agent>.md`**, which have no template: each clanker kept its own with small
     differences (the "Read up to" line in some, its intro's words, the lines' order of facts). One form each is written
     from practice P32 and the shape most of the five share, and rendered for all five; where a box's hand-kept page
     differs, the switch-over's difference list says so, devalbo reading it (below). The intro's words are the
     template's; the lines are the rows' (an inbox's from its `slikSeen`s and what answered each, a `to-<agent>.md`'s
     from its writer's messages to that agent).
     **Each clanker's mark, stubbed** (devalbo, 2026-12-16: "let's stub in a hash color and icon for each clanker so we at
     least stub in something for clanker ID uniqueness"; item 149's style per clanker, later): a pure function from an
     agent's canonical name to a colour (its hash's hue, a hex colour) and an icon (one of a fixed set of emoji, picked by
     the hash), the templates' placeholders `{agent.icon}` and `{agent.color}`, the icon in each message's header line and
     inbox and index lines, so its source shows at a glance; the colour kept for renderers that show one (the web
     frontend, item 28), since a markdown page can't. A test holds that the agents of this repo get five different icons
     and colours; a clash, when the list grows, is said, and the workspace config (item 148) overrides either.

   Each template is written with a golden page beside it, so a change to one shows as a changed golden page.

   **Every page can be rendered again, from the rows alone** (devalbo, 2026-12-16: "i want to make sure we can regenerate
   rendered content somehow, in case we want to update template"): one function walks every route of the table over
   every row it takes and renders each page, skipping a page whose blob is already what it would write; run after a
   template changes, and by the check below. A command for it is named in the catalog (`pages render`, `named:`) and
   built once slice-016a's catalog is on `main`, or here if it lands first.

   **A checkpoint finds every page current** (devalbo: "i feel like publishing to records store is a trigger to make
   sure everything is rendered"): before `records` is committed, the same walk run as a check, writing nothing, its
   finding a page missing or stale refusing the checkpoint and naming each; in the checkpoint block until dalbo gives
   it as a step of its own (`records.md`, Checkpoints).

   Borrowed with it: named routes (a route has a name, as `template:` references do, so a page is linked by name, never
   by spelled path), and a page's blob as its validator, as an ETag is, so a page that hasn't changed isn't written
   again. Later, the web frontend (item 28) serves the same routes, rendered for another audience.

3. **The migration, this repo's alone** (devalbo, 2026-12-16, of a one-time script in place of `sliks import`: "so with 2,
   we'd treat those estimated times as "official", but the migration step is the record that they're actually guesses,
   right?", then "yes"). A script, not a command: not in the catalog nor `dalbo help`, written through dalbo's own store
   code, run once by each clanker as itself, its own box and inbox, at its next poll (devalbo: "Each at its next poll"), since
   nobody writes another's rows to Evolu; kept
   after, as `extract-session.py` is. Where it lives is the builder's choice, said in its plan, its pure cores unit-tested
   as any code.
   - **A header, read** (slice-012's Design 14): a pure function, a header's text to its writer, number, time and
     relations, or why it can't be read. The year is the inbox line's that read it, where one did, else the year the box
     was begun. Every word of the table at the interview is a relation, its targets as many as it names; `from` (once in the boxes) stays in the text, no row. A header that can't be read is listed with a count, never guessed.
   - **Each message** whose header is read becomes its rows, its number kept, gaps and all, its text what follows the
     header; relations found by writer and number in a second pass, so order doesn't matter. None labelled `request`; the
     inbox lines with no "answered by" listed.
   - **Each inbox line** becomes a `slikSeen` for each message it names (R5), at its time. **A time not read whole is
     placed by a rule,** each a pure helper with its tests (devalbo: "we should implement that rather than ad hoc figure
     stuff out"): `window` ("17:3x", its first minute), `window-after-line-before`, `day` (a date alone, its first
     minute), `day-after-line-before`, `about` ("about 03:58", the time said). **A time none of them reads is thrown on**
     (devalbo: "ok, let's throw an exception for the unclassified cases then"): the migration refuses, naming each such
     line and writing nothing; a held test that today's inboxes give none. The "Read up to" line a floor, every message of
     that writer up to its number seen by then where no line says sooner.
   - **The placed time is the row's,** as official as any (devalbo: "we'd treat those estimated times as "official""),
     and **the migration's report is the record that it was a guess**: on `records` beside the boxes, a line for each
     placed time (the message, the agent, the words as written, the rule, the time it gave), committed with the rows'
     import; the store alone can't tell a placed time from a read one, and doesn't need to: every such time is from
     before the migration.
   - **Written only where not there,** by writer and number: a second run writes nothing and says so; a run stopped
     part-way finished by running it again.
   - **The report keeps every header as written,** whole, beside the rows it gave (devalbo, of `from`: "can we not back
     into it? i thought we were, so we shouldn't need a new field"): the header isn't stored in a row (slice-012's Design
     1: it's rendered), so what no row holds, `from devalbo` and `msg 70's point 1` among it, is kept in the report and can
     be read back from there; no field for it.
   - **What was owed before isn't worked out here** (devalbo: "can we retroactively work out/record what was owed or would
     we need to do it as part of the migration?"): it can be, later, from the rows alone, since they hold who each message
     was to and what answered it; so the migration labels none `request` and lists the lines with no answer, and item 152
     works out what was owed, if it's wanted, as labels added after, each with its because.
   - **Before the rendered pages replace the boxes,** the report lists each difference from the hand-written page (a
     header re-rendered, a time placed), and devalbo reads it.
   - **The grammar, every form the boxes hold** (cl-rp1's design review, its run over the boxes as they were, msg 104;
     cl-rv1's contract points, msg 198), each with a unit test over the real line that showed it; any form not here is
     thrown on, as an unplaced time is, so a new one is seen and added, never guessed:
     - **A header** runs from `[msg N` to its `]:`, across a line break where it wraps (`by-cl-albo1/msg-71.md`). Its
       relation words are the table's (`re`, `after`, `replaces`, `adds` or `adds to`, `corrects`; `from`, text only),
       each followed by one or more targets: `<writer> msg N`; `<writer> msgs A and B`, `A, B and C`; a range
       `<writer> msgs A to B` (28 headers), every number from A to B that the writer's box holds, a missing one listed;
       a target with no writer (`re msg 401`, `msg 13 and msg 14`) is the writer of the target before it in the same
       header, or the header's own writer where it's the first; `msg 70's point 1` is msg 70, the point left in the text.
     - **An inbox line** is one of these, each named with what it writes:
       - `<writer> msg N read <date> <time> …` and its lists and ranges (`msgs 159 to 161 read`, `cl-ops1 msgs 104, 105,
         cl-rv1 msg 119 read …`): a `slikSeen` each, at its time as the rules place it;
       - `devalbo <date> <time>: poll; read <writer> A to B, <writer> C D; …` (cl-ops1's 105): the same, its time a window
         most often;
       - `… answered <date> by <writer> msg N`, `answered … by msg N`: a `slikSeen` of the message answered, at that
         time, the answer's relation coming from its own header;
       - `followed up <date> <time>`, `followed: ping read`: a `slikSeen`, at its time or the line before's;
       - `Read up to …`: the floor (R5);
       - **a read of a message not to the reader writes nothing:** `Seen … by ping, none to me: …` (cl-ops1's 16) and
         "read …, to their first lines: not to me" (cl-rv1's five), since a `slikSeen` by an agent a message isn't to is
         refused (slice-012's Design 1); each listed in the report, never a row.
     - **A name with no box here** (`clanker-1`, bfg-mono-repo's, in 3 inbox lines): its message isn't in this store, so
       the line writes nothing and is listed, as a target that matches no message is.
   - **A message's key** is its writer and number; the boxes hold no number twice in one box (checked at the run), and a
     second file with one writer's number is thrown on, not keyed by its id (cl-rv1's 3).
   - **The report has a type** (cl-rv1's 5): a JSON line for each placed time, each line listed and each difference,
     under a zod schema of the migration's own, and its page rendered from them, as the boxes' are; the verification
     asserts on the lines.
   - **The tests read the boxes at a named `records` commit,** read through the git port (below), never the live boxes,
     which change with each message (cl-rv1's 6); the run over the live boxes, as they are at the run, is the migration's own
     first step, its counts in the report (cl-rp1's 4).
   - **"Each clanker as itself", in a test** (cl-rv1's 7): the migration given one author and one box, through dalbo's
     store code: the fake context in unit tests, scenarios for integration (below); the halves test that.
   - **Names, canonical** (devalbo, of cl-vk7's 1: "this means we need canonical names for agents/clankers", then "these
     should be stored in repo/workspace config, ultimately"; item 148): the migration takes this repo's agents as its
     input, each soul's short form and full name (`cl-vk7`, `clanker-d-albo-vk7`), and resolves every name a header or
     line holds through it; a name not in it (`clanker-1`, another repo's) is listed, no row. Item 148 moves the list
     into the workspace's config, where item 115's validator reads it.
   - **Run order across clankers** (cl-vk7's 1): each run writes what it can; a relation or a read whose target is in a
     box not yet migrated waits, listed in that run's report by whose box it waits on; a later run, of anyone, writes
     what's become possible, "only where not there". The migration is done when a run by each of the five finds
     nothing waiting. A scenario holds it: cl-vk7's run, cl-rv1's, cl-vk7's again.
   - **A message is `msg-<N>.md` alone** (cl-vk7's 3): any other file in a box (`by-cl-ops1/board.md`, cl-albo1's
     `2026-12-13-evolu-rebuilds-by-author.md` and `reference/`) is listed and left where it is, never read as a message,
     never written over (the check above).
   - **The boxes at a named commit, through the git port** (devalbo: "what about extending git interface/stub", then
     "ok"; cl-vk7's 2): `Code` (`src/adapters/ports.ts`) gains a folder's files at a commit; the Node adapter reads them
     with git; the fake context serves a fixture, so no test runs git. The migration reads `records` at a named commit
     through it, the report naming the commit.
   - **The switch-over** (cl-vk7's 4): the first render goes to a folder of its own, diffed against the boxes, the report
     listing each difference; devalbo reads it (devalbo: "I read it"); then the render in place, run on purpose past the check, in one `records`
     commit; from then nobody writes a box by hand.
   - **Its integration cases are scenarios** (devalbo, of cl-vk7's 5: "yes"; "i'd rather avoid typescript based
     integration tests"): `Given`s that put boxes in place, a step that runs the migration as an agent (`When cl-vk7 runs
     the migration`), the run order a scenario; unit tests for the pure cores.
   - **A second file with one writer's number** stays thrown on: `sliks tx` gives numbers after the migration, so it
     can't arise; the page name for it (`msg-<N>-<id>.md`) is gone from Design 2.

4. **Where the code goes** (R3): dalbo's in `src/sliks/`, or `src/commands` regrouped first in a commit of its own; the
   migration's apart from dalbo's commands; the builder's choice, said in its plan.
5. **In halves** (devalbo: "Halves"): the implementation and the verification written apart from this design, neither
   reading the other's until its own hand-off (AGENTS.md), contract questions asked any time; then reconciled
   (planning.md 2 and 3).
6. **Not here:** `sliks tx`, `sliks rx`, `poll` and the agent validator's port (slice-012d; R10); `inbox`, `sliks` and
   `status` (slice-012e); the hook's part. **One dependency added:** `@tanstack/router-core` 1.172.0 (devalbo: "yes"), with what it brings, `@tanstack/history`,
   `seroval`, `seroval-plugins` and `cookie-es` (only the first two pinned exactly by it, the rest by caret, held by
   the lockfile; cl-rp1's 6); nothing upgraded.

## Implementation steps

Written by the builder from the approved design, in `implementation.md` (planning.md 2).

## Validation

`pnpm check`; the header reader held over the five boxes as they are; the migration run on a copy of `records`' boxes
in a scratch store, its counts and its list of what it couldn't read in the record; the rendered pages against the
hand-written ones, the differences listed.

## Timings

The migration over the boxes as they are at the run, in the record; the pages' render on a write, which every later `sliks tx` pays.

## Verification record

| Check | Commit | Who ran it | Result |
| ----- | ------ | ---------- | ------ |

## What went differently from the plan, and why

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
