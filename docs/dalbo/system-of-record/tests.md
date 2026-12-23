# Tests, by kind

Every integration, e2e and property test on `main`, by name, and each kind's count, a row a daily
([the dailies](../../guide/processes/dailies.md), part 12). Started by cl-ops1 at the 2026-12-13
daily (cl-albo1 msg 141). By hand until `dalbo tests` (backlog item 79): counted from a vitest run's
JSON report at `main`'s head, since `vitest list` finds no tests in a contract suite's file.

The kinds: **unit**, `packages/*/tests/unit/` (and `packages/brands/tests/`, which has no `unit/`
folder: its tests call its functions directly, so counted as unit); **integration**,
`tests/integration/`, and each feature scenario not tagged `@e2e`, once, not once a set;
**e2e**, a scenario tagged `@e2e` (skipped by `pnpm check` until slice-002e); **property**,
`tests/property/`.

## Counts

| Daily      | `main`    | Unit | Integration | E2e | Property | All  |
| ---------- | --------- | ---- | ----------- | --- | -------- | ---- |
| 2026-12-13 | `985df99` | 354  | 93          | 23  | 0        | 470  |
| 2026-12-14 | `e9bb5ea` | 1073 | 211         | 28  | 10       | 1322 |
| 2026-12-15 | `e0763d2` | 1362 | 236         | 28  | 12       | 1638 |
| 2026-12-16 | `93f9ebc` | 1545 | 249         | 28  | 54       | 1876 |
| 2026-12-17 | `969801a` | 1575 | 250         | 28  | 54       | 1907 |
| 2026-12-20 | `8676f09` | 1650 | 335         | 28  | 54       | 2067 |
| 2026-12-21 | `197d35f` | 1829 | 425         | 28  | 58       | 2340 |
| 2026-12-22 | `c7c8363` | 2451 | 724         | 28  | 85       | 3288 |

Unit: dalbo 299, brands 55. Integration: `bin.test.ts` 7, scenarios 86. The first count, so every
test is new since the last daily (2026-12-12 counted no kinds; dalbo had 142 tests on `main` then).

2026-12-14: unit dalbo 1002 (1001 passed, 1 expected fail), brands 55, vitest-preset 16 (new on `main` since slice-014); integration 78 tests under `tests/integration/` and 133 scenarios; counted from `candidate-ops1-13`'s reports at `e9bb5ea` (`.check/numbers/<kind>-tests.json`), each scenario once by name, an outline by its name, as the first count. Since the last: 144 integration, 5 e2e and 10 property tests by name new, 26 names gone or renamed (most given a tag, `@parity` or `@fails`, or reworded); unit +719.

2026-12-15: unit dalbo 1291 (1290 passed, 1 expected fail), brands 55, vitest-preset 16; integration 99 tests under `tests/integration/` and 137 scenarios; counted from `candidate-ops1-15`'s reports at `e0763d2`, as before. Since the last: 26 integration and 2 property tests by name new, no e2e; 1 name gone (`@refusals`' outline for a `DALBO_STORE` it can't read, reworded); unit +289. All from slice-003a3; slice-015 added none.

2026-12-16: unit dalbo 1407 (1406 passed, 1 expected fail), brands 55, vitest-preset 34, limits 49 (new on `main` since slice-017); integration 103 tests under `tests/integration/` and 146 scenarios; counted from `candidate-ops1-22`'s reports at `f2491d9`, whose tests are `main`'s (`93f9ebc` adds AGENTS.md alone), by the scratch `tests.py`. New since the last daily: 26 integration (slice-012a's scrubbed checks, 012b's relay port, 022b's old-name refusals), 42 property (012b's reader, 012a's and 022c's secrets), no e2e. Unit counts each package's unit run, limits' new to the column.

2026-12-17: unit dalbo 1437 (1436 passed, 1 expected fail), brands 55, vitest-preset 34, limits 49; integration 103 tests under `tests/integration/` and 147 scenarios; counted from `candidate-ops1-23`'s reports at `969801a`, `main`'s head, by `dailies/count-tests.py`. New since the last daily: 1 integration (slice-016a's `Rule: Help > Scenario: a command's help`), no e2e or property; unit +30, all dalbo's (slice-016a's catalog).

2026-12-20: unit dalbo 1509 (1508 passed, 1 expected fail), brands 55, vitest-preset 34, limits 52; integration 103 tests under `tests/integration/` and 232 scenarios; counted from `pnpm check`'s reports at `8676f09`, `main`'s head (20 of 23 tasks cached from `candidate-ops1-24` at `e101642`, the same code), by `dailies/count-tests.py`. New since the last daily: 85 integration, all slice-024's (`secrets-scan.feature` 66, `secrets-scan-repo.feature` 11, `secrets-scan-row.feature` 8), no e2e or property; unit +75 (dalbo +72, limits +3). No daily on 2026-12-18 or 12-19: nothing landed.

2026-12-21: unit dalbo 1688 (1687 passed, 1 expected fail), brands 55, vitest-preset 34, limits 52; integration 103 tests under `tests/integration/` and 322 scenarios, 90 new by name (slice-029's `commit-msg.feature`, slice-012c's `label`, `pages`, `pages-render`, `facts-import` and `facts-migrate` scenarios, slice-030's MIGRATE-13, MIGRATE-14 and SLICES-15); property 58, 4 new (`pages render` and `label` in the reader and scrub tests); e2e 28, none new. From `candidate-ops1-30c`'s reports at `197d35fc`, the property report part 5's.

2026-12-22: unit dalbo 2303 (2302 passed, 1 expected fail), brands 61, vitest-preset 35, limits 52; integration 114 tests under `tests/integration/` and 610 scenarios, 299 new by name (slices 012d, 012e and 033's: `poll` 57, `sliks-tx` 47, `store-held` 32, `sliks` 30, `records-checkpoint` 26 the most); property 85, 27 new; counted from `candidate-ops1-37`'s reports at `c7c83638`, `main`'s head, by `dailies/count-tests.py`. **Not in the table: 104 seam tests** (`tests/seams/`), a kind that came in with slice-012f, 7 files: it has no column yet.

## Integration, by name (724)

**`docs/dalbo/features/cmd.feature`**

- Rule: A block run, a line at a time > Scenario: every line run, each a command of the block (@CMD-01)
- Rule: A push is never run > Scenario: a push refused at its line, no line run (@CMD-02)
- Rule: A push is never run > Scenario Outline: a line it won't run, refused: sh -c git push (@refusals)
- Rule: A push is never run > Scenario Outline: a line it won't run, refused: git -C . push (@refusals)
- Rule: A push is never run > Scenario Outline: a line it won't run, refused: git p (@refusals)
- Rule: A push is never run > Scenario Outline: a line it won't run, refused: git rebase main (@refusals)
- Rule: How far it got > Scenario: the block's lines, by dalbo usage --block (@CMD-07)
- Rule: How far it got > Scenario: a mistyped --relay in a block's line, read back with <withheld> in its place (@CMD-08)

**`docs/dalbo/features/commit-msg.feature`**

- Rule: A merge's message is its subject alone > Scenario: a merge with its subject alone (@MSG-01 @parity)
- Rule: A merge's message is its subject alone > Scenario: a conflicted merge committed with --no-edit, git's conflict lines kept (@MSG-02 @parity)
- Rule: A merge's message is its subject alone > Scenario: a merge with a body of words (@MSG-03 @parity)
- Rule: A merge's message is its subject alone > Scenario: a conflicted cherry-pick committed with --no-edit, git's conflict lines kept (@MSG-06 @parity)
- Rule: A merge's message is its subject alone > Scenario: a revert with a body of words (@MSG-07 @parity)
- Rule: Outside a merge, the message is commitlint's > Scenario: a commit written in the editor, git's help lines in it (@MSG-04 @parity)
- Rule: Outside a merge, the message is commitlint's > Scenario: git can't say (@MSG-05 @parity)

**`docs/dalbo/features/common.feature`**

- Rule: Help > Scenario: help on an older Node (@ALL-05)
- Rule: Help > Scenario: help (@ALL-06)
- Rule: Help > Scenario: a command's help (@ALL-30)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: DALBO_AUTHOR names who writes (@ALL-02a)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: DALBO_AUTHOR names who reads (@ALL-02b)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: --author over DALBO_AUTHOR, kept in what it suggests (@ALL-11)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: a suggestion after DALBO_AUTHOR named the author, without --author (@ALL-13)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: the pair, unless DALBO_STORE picks one (@ALL-19 @parity)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: the timings, each store's apart (@ALL-18 @parity)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: SQLite alone (@ALL-15a @parity)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: Evolu alone (@ALL-15b @parity)
- Rule: Refused, nothing written > Scenario Outline: refused: a write with no author (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a read with no author (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a value that isn't one of a list (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a value that breaks its rule (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a DALBO_AUTHOR that isn't an agent (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a DALBO_STORE that's no id in the config (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: DALBO_STORE as the JSON store's old id … (@refusals)
- Rule: Refused, nothing written > Scenario: run outside the repo (@ALL-03)
- Rule: Refused, nothing written > Scenario: a Node older than the repo's .nvmrc asks for (@ALL-04)
- Rule: Refused, nothing written > Scenario: a command dalbo doesn't have (@ALL-07)
- Rule: Refused, nothing written > Scenario: --store given (@ALL-17 @parity)
- Rule: Refused, none of it kept > Scenario: Evolu refuses a write, and SQLite's is undone (@ALL-09a @parity)
- Rule: Refused, none of it kept > Scenario: run again, as Evolu's refusal says (@ALL-09d @parity)
- Rule: Refused, none of it kept > Scenario: SQLite refuses a write (@ALL-09b @parity)
- Rule: Refused, none of it kept > Scenario: run again, as SQLite's refusal says (@ALL-09c @fails @parity)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slices (@ALL-14 @parity)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slice add (@ALL-14 @parity)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slice set (@ALL-14 @parity)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slice assign (@ALL-14 @parity)
- Rule: Refused while the stores differ > Scenario: another author's gap, theirs to copy (@ALL-14e @parity)
- Rule: Refused while the stores differ > Scenario: one fact under two authors (@ALL-14f @parity)
- Rule: Refused while the stores differ > Scenario: the stores started again (@ALL-14g @parity)
- Rule: Nothing new, nothing written > Scenario: a command that sets nothing new (SET-09) (@ALL-10)
- Rule: Refused while the store isn't this dalbo's > Scenario: a store not set up (@ALL-20)
- Rule: Refused while the store isn't this dalbo's > Scenario: a store version 1 made, not set up (@ALL-21)
- Rule: Refused while the store isn't this dalbo's > Scenario: a store from a dalbo this one doesn't know (@ALL-23)
- Rule: Refused while the store isn't this dalbo's > Scenario: a store its config names, lost (@ALL-24 @parity)
- Rule: Refused while the store isn't this dalbo's > Scenario: a config dalbo can't read (@ALL-25)
- Rule: Refused while the store isn't this dalbo's > Scenario: a config with the JSON store's old type (@ALL-25b)
- Rule: Refused while the store isn't this dalbo's > Scenario: the one store, lost (@ALL-26 @one-store)
- Rule: Refused while the store isn't this dalbo's > Scenario: Evolu's folder lost, with its secrets (@ALL-27 @parity)
- Rule: Refused while the store isn't this dalbo's > Scenario: SQLite's file, not a database (@ALL-28 @parity)
- Rule: Why it was run, said on any command (slice-013a, Design 4) > Scenario: a read with its reason, printed as without (@ALL-29)
- Rule: slice-012d's commands' pages, from the catalog (Design 11) > Scenario: sliks tx's page (@ALL-31)
- Rule: slice-012d's commands' pages, from the catalog (Design 11) > Scenario: sliks rx's page (@ALL-31b)
- Rule: slice-012d's commands' pages, from the catalog (Design 11) > Scenario: sliks owed's page (@ALL-31c)
- Rule: slice-012d's commands' pages, from the catalog (Design 11) > Scenario: sliks receipts's page (@ALL-31d)
- Rule: slice-012d's commands' pages, from the catalog (Design 11) > Scenario: poll's page (@ALL-31e)
- Rule: slice-012e's commands' pages, from the catalog (Design 7) > Scenario: inbox's page (@ALL-32)
- Rule: slice-012e's commands' pages, from the catalog (Design 7) > Scenario: sliks' page: the group's, with its own command, the list (@ALL-32b)
- Rule: slice-012e's commands' pages, from the catalog (Design 7) > Scenario: status' page (@ALL-32c)

**`docs/dalbo/features/facts-copy.feature`**

- Rule: Copied, each fact as its own author > Scenario: a fact in Evolu alone, copied to SQLite (@parity @COPY-02)
- Rule: Copied, each fact as its own author > Scenario: the running author's fact in SQLite alone, copied to their Evolu database (@parity @COPY-03a)
- Rule: Copied, each fact as its own author > Scenario: another author's fact in SQLite alone, copied by them (@parity @COPY-03b)
- Rule: Copied, each fact as its own author > Scenario Outline: after a copy, every store lists the same: parity (@parity @COPY-06)
- Rule: Copied, each fact as its own author > Scenario Outline: after a copy, every store lists the same: sqlite (@parity @COPY-06)
- Rule: Copied, each fact as its own author > Scenario Outline: after a copy, every store lists the same: evolu (@parity @COPY-06)
- Rule: A store lost, filled from the other > Scenario: SQLite's file lost, filled (@parity @COPY-08)
- Rule: Three stores, each filled from the others > Scenario: a fact in SQLite alone, copied to the other two (@parity @COPY-09)
- Rule: Three stores, each filled from the others > Scenario: the JSON store added by hand, then filled (@parity @COPY-10)
- Rule: Nothing to copy > Scenario: the stores agree (@parity @COPY-01)
- Rule: Left for whoever can copy it, nothing written > Scenario: another author's fact in SQLite alone (@parity @COPY-04)
- Rule: Left for whoever can copy it, nothing written > Scenario: a fact with no author in SQLite alone (@parity @COPY-05)
- Rule: Refused, nothing written > Scenario: no author (ALL-01) (@parity @COPY-07)

**`docs/dalbo/features/facts-export.feature`**

- Rule: Every row, out to one zip > Scenario: the store's slices, exported (@EXPORT-01)
- Rule: Refused, nothing written > Scenario: a file already there (@EXPORT-02)

**`docs/dalbo/features/facts-import.feature`**

- Rule: A new store, from a zip, checked > Scenario: the store exported, then built again from its zip (@IMPORT-01)
- Rule: An export from the version before slice-012c's, its old rows rewritten > Scenario: an older dalbo's messages, rewritten on import (@IMPORT-04)
- Rule: A JSON store, at its root > Scenario: the JSON store built from a zip at the root, its pages written (@IMPORT-05 @json-store)
- Rule: A JSON store, at its root > Scenario: a JSON store with no root, and no terminal to ask in (@IMPORT-06)
- Rule: Refused, nothing kept > Scenario: a folder that holds a store (@IMPORT-02)
- Rule: Refused, nothing kept > Scenario: a file that isn't an export (@IMPORT-03)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: a message's rows imported into every store of the set's (@IMPORT-R9a @json-store)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: facts copy fills a trio's JSON store (@IMPORT-R9b @trio)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: a root given for a store with no JSON part: refused, as init refuses it (@IMPORT-R9c)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: a root whose store/ holds a JSON store already: refused, naming it, nothing kept (@IMPORT-R9d @json-store)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: an export older than the migration: its old rows rewritten as migrate does (@IMPORT-R8)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: an old export imported, then facts migrate: already current, nothing rewritten twice (@IMPORT-R8b)
- Rule: Every store of the set built, the JSON store's too (slice-012c, R9) > Scenario: an old export imported into a trio: every store the same ids (@IMPORT-R8c @trio)
- Rule: A label's on and because checked at import, its addressee not (slice-012c, B) > Scenario: a declined with no because: refused, nothing kept (@IMPORT-B1)
- Rule: A label's on and because checked at import, its addressee not (slice-012c, B) > Scenario: an accepted by the message's own writer: taken, as written (@IMPORT-B2)

**`docs/dalbo/features/facts-migrate.feature`**

- Rule: Refused, nothing written > Scenario: a store not set up (@MIGRATE-01)
- Rule: Refused, nothing written > Scenario: a store from a dalbo this one doesn't know (@MIGRATE-02 @parity)
- Rule: Refused, nothing written > Scenario: the trio, refused, naming a run for each of its three stores (@MIGRATE-13 @parity)
- Rule: Refused, nothing written > Scenario: no author (@MIGRATE-04)
- Rule: Brought up, a store at a time > Scenario: the trio's three runs, as the advice names them, each run in turn (@MIGRATE-14 @parity)
- Rule: Brought up, a store at a time > Scenario: a store that's current (@MIGRATE-05 @parity)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario: a JSON store a migration behind, brought up (@MIGRATE-06 @parity)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario Outline: an old row rewritten: a message, without what it replaced (@MIGRATE-07 @parity)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario Outline: an old row rewritten: a message replacing one, its relation (@MIGRATE-07 @parity)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario Outline: an old row rewritten: an answer, a relation (@MIGRATE-07 @parity)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario Outline: an old row rewritten: a row naming a message, its id the new (@MIGRATE-07 @parity)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario Outline: an old row rewritten: a label on one, its id the new (@MIGRATE-07 @parity)
- Rule: The JSON store brought up, every row read, the old ones rewritten > Scenario: a JSON store holding a row of no kind any dalbo had, refused (@MIGRATE-12 @parity)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: no old row: the claim brought up (@MIGRATE-J1 @json-store)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: a slikAnswers rewritten as a slikRelatesTo of relation re (@MIGRATE-J2 @json-store)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: a slikWritten replacing another rewritten, its relation a slikRelatesTo of relation supersedes (@MIGRATE-J3 @json-store)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: a row of no kind any schema had: refused, naming it, nothing changed (@MIGRATE-J4 @json-store)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: a message replaced, seen and answered: every row naming a changed id rewritten, every reference read back (@MIGRATE-J5 @json-store)
- Rule: The JSON store's old rows rewritten, its claim brought up (slice-012c, A as R8 has it) > Scenario: run again, the same: already current, nothing rewritten twice (@MIGRATE-J6 @json-store)

**`docs/dalbo/features/inbox.feature`**

- Rule: A line each agent with unseen messages, by name > Scenario: three agents, each its count and its oldest, in byte order (@INBOX-01)
- Rule: A line each agent with unseen messages, by name > Scenario: an agent that has seen its messages has no line; the others keep theirs (@INBOX-01b)
- Rule: A line each agent with unseen messages, by name > Scenario: seen by all: nothing unseen (@INBOX-01c)
- Rule: A line each agent with unseen messages, by name > Scenario: a new message counted, the oldest unmoved (@INBOX-01d)
- Rule: A line each agent with unseen messages, by name > Scenario: a message to nobody gives nobody a line (@INBOX-01e)
- Rule: --unread is asked for, and nothing is written > Scenario: a bare inbox is a usage error naming --unread (@INBOX-02)
- Rule: --unread is asked for, and nothing is written > Scenario: --unread marks nothing seen: rx after it finds the same news (@INBOX-02b)

**`docs/dalbo/features/init.feature`**

- Scenario: a new store, set up and used (@INIT-01)
- Scenario: a store version 1 made, set up (@INIT-02)
- Scenario: not in a terminal, no store named (@INIT-03)
- Scenario: a JSON store, made at the root given, and used (@INIT-04 @parity)
- Scenario: a JSON store with no root given (@INIT-05 @parity)
- Scenario: the JSON store's old name (@INIT-06)

**`docs/dalbo/features/label-build.feature`**

- Rule: A message labelled > Scenario: a response by an agent the message is to, with its reason (@LABEL-01)
- Rule: A message labelled > Scenario: the run's reason, --because, kept apart from the label's (@LABEL-02)
- Rule: A message labelled > Scenario: one response an agent, a second refused, the same or another (R11) (@LABEL-03)
- Rule: A message labelled > Scenario: the message's page, rendered again, says the response (@LABEL-04 @json-store)
- Rule: Refused, nothing written > Scenario Outline: refused: a reference not a message (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: no such message (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused by its label's rules: a response by another agent (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused by its label's rules: a decline with no reason (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused by its label's rules: an accept with a reason (@refusals)
- Rule: Refused, nothing written > Scenario: a label off the repo's list (@LABEL-10)

**`docs/dalbo/features/label.feature`**

- Rule: A response by an agent the message is to > Scenario: accepted (@LABEL-01)
- Rule: A response by an agent the message is to > Scenario: accepted, with the run's reason (@LABEL-01b)
- Rule: A response by an agent the message is to > Scenario: declined, with why (@LABEL-02)
- Rule: A response by an agent the message is to > Scenario Outline: questioned, with why (@LABEL-03)
- Rule: A response by an agent the message is to > Scenario Outline: questioned, without why (@LABEL-03)
- Rule: A response by an agent the message is to > Scenario: a label of today's on a message, by anyone, as before (@LABEL-05)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused: declined without why (@LABEL-06 @refusals)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused: accepted with why (@LABEL-06 @refusals)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused: by its writer (@LABEL-06 @refusals)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused: by an agent it isn't to (@LABEL-06 @refusals)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused: declined with the run's reason alone (@LABEL-06 @refusals)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused, in words of its own: a message not there (@LABEL-06 @refusals)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused, in words of its own: a label not on the list (@LABEL-06 @refusals)
- Rule: Refused, naming the message, nothing written > Scenario Outline: refused, in words of its own: a reference not a message's (@LABEL-06 @refusals)
- Rule: Refused, naming the message, nothing written > Scenario: the same response twice (@LABEL-07 @refusals)
- Rule: Refused, naming the message, nothing written > Scenario Outline: a second response, another of the three: refused, a change of mind a new message (R11) (@LABEL-04 @refusals)
- Rule: Refused, naming the message, nothing written > Scenario: the same response with the same because: already said (@LABEL-07b @refusals)
- Rule: Refused, naming the message, nothing written > Scenario: the same response with another reason: refused, once is once (R11) (@LABEL-07c @refusals)
- Rule: Refused, naming the message, nothing written > Scenario: a label that stands each, by the same agent twice: already said (@LABEL-07d @refusals)
- Rule: A status, each agent's latest standing, apart from the responses (R11) > Scenario: a status changed: written, both kept (@LABEL-08)
- Rule: A status, each agent's latest standing, apart from the responses (R11) > Scenario: a status the same as the agent's standing: already said (@LABEL-08b @refusals)
- Rule: A status, each agent's latest standing, apart from the responses (R11) > Scenario Outline: a status and a response, never standing for each other: a status, a response after (@LABEL-08c)
- Rule: A status, each agent's latest standing, apart from the responses (R11) > Scenario Outline: a status and a response, never standing for each other: a response, a status after (@LABEL-08c)

**`docs/dalbo/features/pages-render.feature`**

- Rule: Every page rendered again from the rows > Scenario: every page current, after the writes that made them (@PAGES-01 @json-store)
- Rule: Every page rendered again from the rows > Scenario: a page gone, written again (@PAGES-02 @json-store)
- Rule: Every page rendered again from the rows > Scenario: a page an older template wrote, written as this one writes it (@PAGES-03 @json-store)
- Rule: Every page rendered again from the rows > Scenario: a page kept by hand, left as it is (@PAGES-04 @json-store)
- Rule: Every page rendered again from the rows > Scenario: the boxes kept by hand beside a store with no slik rows, left alone (@PAGES-05 @json-store)
- Rule: --check writes nothing, and names each page missing or stale > Scenario: one page missing and one stale, each named, exit 1 (@PAGES-06 @json-store)
- Rule: Refused, nothing written > Scenario: a store with no JSON store (@PAGES-07 @no-json-store)
- Rule: The slik pages behind a feature flag, off from the first import to the switch-over (slice-012f, answer 1) > Scenario: the flag off: a message writes no page of its own, and the slice pages are written as before (@PAGES-F1 @json-store)
- Rule: The slik pages behind a feature flag, off from the first import to the switch-over (slice-012f, answer 1) > Scenario: the flag off: --check names no slik page, even one missing (@PAGES-F1b @json-store)
- Rule: The slik pages behind a feature flag, off from the first import to the switch-over (slice-012f, answer 1) > Scenario: the flag on again: pages render writes the slik pages from the rows (@PAGES-F2 @json-store)
- Rule: A flags file that can't be read refuses where slik pages render, and nowhere else (slice-012f, R11) > Scenario Outline: refused, FLAGS_INVALID, where slik pages render: a message written (@PAGES-F4 @json-store)
- Rule: A flags file that can't be read refuses where slik pages render, and nowhere else (slice-012f, R11) > Scenario Outline: refused, FLAGS_INVALID, where slik pages render: the pages checked (@PAGES-F4 @json-store)
- Rule: A flags file that can't be read refuses where slik pages render, and nowhere else (slice-012f, R11) > Scenario Outline: taken, the flags not read: a write that renders no slik page (@PAGES-F4b @json-store)
- Rule: A flags file that can't be read refuses where slik pages render, and nowhere else (slice-012f, R11) > Scenario Outline: taken, the flags not read: a read (@PAGES-F4b @json-store)

**`docs/dalbo/features/pages.feature`**

- Rule: A message's pages, rendered from its rows > Scenario: a message's page, and its writer's indexes (@PAGES-01 @json-store)
- Rule: A message's pages, rendered from its rows > Scenario: a response shows on the message's page, and touches only it (@PAGES-02 @json-store)
- Rule: A message's pages, rendered from its rows > Scenario: an agent's one response stands on the page, a second refused leaving it (R11) (@PAGES-03 @json-store)
- Rule: A message's pages, rendered from its rows > Scenario: a slice's write touches only the slice's pages (@PAGES-04 @json-store)
- Rule: A message's pages, rendered from its rows > Scenario: a read touches no page (@PAGES-05 @json-store)
- Rule: What dalbo didn't write, it never writes > Scenario: the boxes kept by hand, where no row puts a page, untouched (@PAGES-06 @json-store)
- Rule: What dalbo didn't write, it never writes > Scenario: a page's path holding a file kept by hand: the facts kept, the page not written, said (@PAGES-07 @json-store)
- Rule: Every page rendered again from the rows > Scenario: a page missing, then one changed: checked, rendered, checked again (@PAGES-08 @json-store)
- Rule: A path is a page only when its params build it back > Scenario: near-miss paths beside a message's page: never written, never named (@PAGES-09 @json-store)
- Rule: Only where there's a JSON store > Scenario: a store with no JSON store: refused, both ways, nothing written (@PAGES-10 @no-json-store)

**`docs/dalbo/features/poll.feature`**

- Rule: The four parts, in order, then the seen marks > Scenario: --self, the four parts under their headings (@POLL-01)
- Rule: The four parts, in order, then the seen marks > Scenario: the layout: a blank line between blocks, the --self line one, each part its heading then its lines (@POLL-01b)
- Rule: Who it's for: --self, or the runner's own name > Scenario: by its own name: no --self line (@POLL-02)
- Rule: Who it's for: --self, or the runner's own name > Scenario Outline: refused, AGENT_REQUIRED: neither given (@POLL-02b)
- Rule: Who it's for: --self, or the runner's own name > Scenario Outline: refused, AGENT_NOT_YOU: another agent's name (@POLL-02b)
- Rule: Who it's for: --self, or the runner's own name > Scenario Outline: --self with DALBO_CLANKER empty: CLANKER_REQUIRED, its advice naming both variables (@POLL-11 @CLANKER-03)
- Rule: Who it's for: --self, or the runner's own name > Scenario Outline: --self with DALBO_CLANKER empty, with --exit-code: CLANKER_REQUIRED, its advice naming both variables (@POLL-11 @CLANKER-03)
- Rule: Who it's for: --self, or the runner's own name > Scenario: --self with DALBO_CLANKER not an agent's name: AGENT_INVALID, the same advice (answer 10) (@POLL-11b @CLANKER-03)
- Rule: Nothing to do: one line > Scenario: nothing to do since the last message seen (@POLL-04)
- Rule: Nothing to do: one line > Scenario: nothing ever seen (@POLL-04b)
- Rule: --exit-code, for a script > Scenario Outline: --exit-code 0: nothing to do (@POLL-05)
- Rule: --exit-code, for a script > Scenario Outline: --exit-code 1: something to do (@POLL-05)
- Rule: --exit-code, for a script > Scenario: --exit-code 2: unable, its refusal said (@POLL-05c)
- Rule: --exit-code, for a script > Scenario: without --exit-code, news or not, 0 (@POLL-05b)
- Rule: A request owed is always something to do > Scenario: a request owed, nothing else new: never the one line (@POLL-06)
- Rule: --check writes nothing, and its look doesn't count > Scenario: --check marks nothing seen (@POLL-09)
- Rule: --check writes nothing, and its look doesn't count > Scenario: after a --check, the next poll finds the news as it was (@POLL-09b)
- Rule: --check writes nothing, and its look doesn't count > Scenario: the hook's own command, all three at once: something to do, 1, and nothing marked seen (@POLL-09c)
- Rule: --check writes nothing, and its look doesn't count > Scenario: --exit-code's 1 is a look done, though it writes nothing: it moves receipts' since (@POLL-07)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: DALBO_CLANKER empty: the prompt through, silent (@HOOK-01)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: nothing to do: blocked, the hook's line, then poll's (@HOOK-02)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: typed by poll's old name: blocked, the last line saying so (@HOOK-02b)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: something to do: the prompt through, the news still new (@HOOK-03)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: a request owed, nothing else new: the prompt through (@HOOK-03b)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: DALBO_AUTHOR empty, nothing to do: the prompt through, never a block (answer 30) (@HOOK-01b)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: an agent the store has never seen: blocked, none seen yet, so a misspelt name shows at once (@HOOK-04)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: typed by name, nothing to do: blocked, the hook's line, then what that poll prints, no --self line (answer 14) (@HOOK-06)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: typed by name as ping: the same, then ping's last line (@HOOK-06b)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: a box not imported: poll refused, so the prompt through (@IMP-01h @json-store)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: any other prompt: through, silent (@HOOK-05)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: any other prompt, DALBO_AUTHOR empty: through, silent, the line for a poll alone (@HOOK-05d)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: another clanker's poll, not the session's own: through, silent (@HOOK-05b)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: input the hook can't read: through, silent (@HOOK-05c)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: poll not ended in the hook's time: the prompt through, saying so (@HOOK-07)
- Rule: The hook, as Claude Code runs it: a block when there's nothing to do, else the prompt through (H2) > Scenario: poll ending by a code of no meaning here: said as refused, never as something to do (@HOOK-07b)
- Rule: Each query's since: its own looks, succeeded, kept or pending > Scenario: a succeeded poll moves receipts' since, its run read before any write of its author's (@SINCE-01)
- Rule: Each query's since: its own looks, succeeded, kept or pending > Scenario: a refused poll moves nothing (@SINCE-01b)
- Rule: Each query's since: its own looks, succeeded, kept or pending > Scenario: a read naming another agent leaves that agent's since (@SINCE-02)
- Rule: --self must be the signer (answer 27) > Scenario: DALBO_CLANKER isn't the run's author: AGENT_NOT_YOU, and no since moved (@SELF-01)
- Rule: --self must be the signer (answer 27) > Scenario Outline: the same refusal for sliks rx --self (@SELF-01b)
- Rule: --self must be the signer (answer 27) > Scenario Outline: the same refusal for sliks owed --self (@SELF-01b)
- Rule: --self must be the signer (answer 27) > Scenario Outline: the same refusal for sliks receipts --self (@SELF-01b)
- Rule: --self must be the signer (answer 27) > Scenario Outline: the same refusal for slices --changed --self (@SELF-01b)
- Rule: A request's round trip, as two clankers run it > Scenario: sent, polled, accepted, answered, the answer polled, nothing owed (@TRIP-01)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo sliks rx cl-rv1: refused, naming the box and file, nothing marked seen (@IMP-01 @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo sliks owed cl-rv1: refused, naming the box and file, nothing marked seen (@IMP-01 @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo sliks receipts cl-rv1: refused, naming the box and file, nothing marked seen (@IMP-01 @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo poll cl-rv1: refused, naming the box and file, nothing marked seen (@IMP-01 @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo poll cl-rv1 --check: refused, naming the box and file, nothing marked seen (@IMP-01 @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo inbox --unread: refused, naming the box and file, nothing marked seen (@IMP-01 @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo sliks: refused, naming the box and file, nothing marked seen (@IMP-01 @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario Outline: pnpm dalbo status: refused, naming the box and file, nothing marked seen (@IMP-01 @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario: --self: its line first, the refusal right under it (answer 11) (@IMP-01b @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario: two boxes: the first agent by byte order, its lowest number (@IMP-01c @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario: a row of that number by another writer doesn't count: the box's own agent's is needed (@IMP-01f @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario: every page with its row: taken (@IMP-01d @json-store)
- Rule: Each read refuses a box not imported (Design 0, answer 9) > Scenario: the agent's refusals come first: another's name is AGENT_NOT_YOU, box or not (@IMP-01e @json-store)

**`docs/dalbo/features/records-checkpoint.feature`**

- Rule: One commit, with the store whole and what was asked for > Scenario: a document named, and another that isn't (@CHECK-09 @json-store)
- Rule: One commit, with the store whole and what was asked for > Scenario: a page an older template wrote, rendered, then committed (@CHECK-10 @json-store)
- Rule: One commit, with the store whole and what was asked for > Scenario: a document removed since it was committed (@CHECK-23a @json-store)
- Rule: One commit, with the store whole and what was asked for > Scenario Outline: a name git would read as more than a name: a space in it (@CHECK-23b @json-store)
- Rule: One commit, with the store whole and what was asked for > Scenario Outline: a name git would read as more than a name: a pathspec's (@CHECK-23b @json-store)
- Rule: One commit, with the store whole and what was asked for > Scenario Outline: a name git would read as more than a name: a pattern (@CHECK-23b @json-store)
- Rule: A write at the same time is in the commit whole, or not at all > Scenario: a write held partway as the checkpoint begins (@CHECK-11a @json-store)
- Rule: A write at the same time is in the commit whole, or not at all > Scenario: a slice added between the staging and the commit (@CHECK-11b @json-store)
- Rule: What's never committed > Scenario: the store's own files, and one half written, inside a folder named (@CHECK-22 @json-store)
- Rule: What's never committed > Scenario Outline: one of them by name: records/store/pages-stale.jsonl (@CHECK-22b @json-store)
- Rule: What's never committed > Scenario Outline: one of them by name: records/store/journal.jsonl.writing (@CHECK-22b @json-store)
- Rule: What's never committed > Scenario Outline: one of them by name: records/slices/slice-001/slice.md.writi… (@CHECK-22b @json-store)
- Rule: A page that couldn't be written > Scenario: one a write left named stale, which can be written now (@CHECK-27a @json-store)
- Rule: A page that couldn't be written > Scenario: one that still can't be written: said once, and the rest committed (@CHECK-27b @json-store)
- Rule: A page that couldn't be written > Scenario: one kept by hand is left out, unless it's named by itself (@CHECK-27c @json-store)
- Rule: Refused, with nothing committed > Scenario: a store that keeps no JSON store (@CHECK-12 @no-json-store)
- Rule: Refused, with nothing committed > Scenario Outline: the records aren't checked out: main (@CHECK-13 @json-store)
- Rule: Refused, with nothing committed > Scenario Outline: the records aren't checked out: no branch (@CHECK-13 @json-store)
- Rule: Refused, with nothing committed > Scenario: a merge under way (@CHECK-14 @json-store)
- Rule: Refused, with nothing committed > Scenario: something staged already (@CHECK-15 @json-store)
- Rule: Refused, with nothing committed > Scenario: a path with no change (@CHECK-16 @json-store)
- Rule: Refused, with nothing committed > Scenario: the store's lock held past the wait (@CHECK-17 @json-store)
- Rule: Refused, with nothing committed > Scenario: another git at work in the same repo (@CHECK-18 @json-store)
- Rule: Refused, with nothing committed > Scenario: nothing to commit (@CHECK-19 @json-store)
- Rule: Refused, with nothing committed > Scenario: something else staged between the staging and the commit (@CHECK-20 @json-store)
- Rule: Refused, with nothing committed > Scenario: the repo's hook refuses the commit (@CHECK-21 @json-store)

**`docs/dalbo/features/relay.feature`**

- Rule: Its port, read as digits > Scenario Outline: refused: a port in hex (@RELAY-01)
- Rule: Its port, read as digits > Scenario Outline: refused: a port as a power (@RELAY-01)
- Rule: Its port, read as digits > Scenario: refused: a port with spaces (@RELAY-01c)

**`docs/dalbo/features/secrets-scan-repo.feature`**

- Rule: It passes when there's nothing left to stop on > Scenario: nothing a scanner would take (@SCAN-11 @parity)
- Rule: It passes when there's nothing left to stop on > Scenario: a match devalbo has accepted (@SCAN-12 @parity)
- Rule: It passes when there's nothing left to stop on > Scenario: an empty file and one gone, left out and counted (@SCAN-13 @parity)
- Rule: It stops, exit 1 > Scenario: a match in a file whose name is outside ASCII (@SCAN-14 @parity)
- Rule: It stops, exit 1 > Scenario: the accepted match changed, its row refused and the new one stopped on (@SCAN-15 @parity)
- Rule: Refused, when it can't look, exit 2 > Scenario: git can't list the files (@SCAN-16 @parity)
- Rule: Refused, when it can't look, exit 2 > Scenario: the list isn't there (@SCAN-17 @parity)
- Rule: Refused, when it can't look, exit 2 > Scenario: nothing to read (@SCAN-18 @parity)
- Rule: A link is read as git commits it, its target's path, never followed (A4) > Scenario: a link to a folder and one to a file outside the repo, each read as its path (@SCAN-19 @parity)
- Rule: A link is read as git commits it, its target's path, never followed (A4) > Scenario: a link whose own target path has a secret's shape (@SCAN-20 @parity)
- Rule: A link is read as git commits it, its target's path, never followed (A4) > Scenario: a file under a folder that's become a link, gone as git sees it (@SCAN-21 @parity)

**`docs/dalbo/features/secrets-scan-row.feature`**

- Rule: A row for each different match on the line > Scenario: one match, one row to fill in (@SCAN-01 @parity)
- Rule: A row for each different match on the line > Scenario: two different matches, two rows (@SCAN-02 @parity)
- Rule: A row for each different match on the line > Scenario: a match accepted already, said by its row (@SCAN-03 @parity)
- Rule: No row, saying why > Scenario: nothing on the line the scan would stop on (@SCAN-04 @parity)
- Rule: No row, saying why > Scenario: a private key, never allowed (@SCAN-05 @parity)
- Rule: No row, saying why > Scenario: a test value's file, never allowed (@SCAN-06 @parity)
- Rule: Refused, when it can't look > Scenario: a file that isn't there (@SCAN-07 @parity)
- Rule: Refused, when it can't look > Scenario: without the list (@SCAN-08 @parity)

**`docs/dalbo/features/secrets-scan.feature`**

- Rule: It reads every file git tracks or would add, but the two archives > Scenario: a stop in each file read, by its file, line and kind (@storeless @SCAN-01)
- Rule: It reads every file git tracks or would add, but the two archives > Scenario: neither archive, nor a file git ignores (@storeless @SCAN-02)
- Rule: It reads every file git tracks or would add, but the two archives > Scenario Outline: a name git would quote is read: an accent (@storeless @SCAN-03)
- Rule: It reads every file git tracks or would add, but the two archives > Scenario Outline: a name git would quote is read: its own quotes (@storeless @SCAN-03)
- Rule: It reads every file git tracks or would add, but the two archives > Scenario Outline: a name git would quote is read: in its folders (@storeless @SCAN-03)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: an empty file and one gone, left out and counted (@storeless @SCAN-04)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: bytes that aren't text are read as text (@storeless @SCAN-05)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: refused when git can't list the files (@storeless @SCAN-06a)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: refused when git lists nothing (@storeless @SCAN-06b)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: refused when every file is empty, gone or left out (@storeless @SCAN-06c)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: refused when a file is there and can't be read, by its name (@storeless @SCAN-07)
- Rule: What it leaves out it counts, and an empty read is never a pass > Scenario: refused when git lists a name that isn't UTF-8, never counted gone (@storeless @SCAN-08)
- Rule: A link is read as the path git commits, never followed (A4) > Scenario: a link to a folder passes (@storeless @SCAN-29a)
- Rule: A link is read as the path git commits, never followed (A4) > Scenario: a link's target holding a secret isn't read (@storeless @SCAN-29b)
- Rule: A link is read as the path git commits, never followed (A4) > Scenario: a link whose own path has a secret's shape stops, its target not there (@storeless @SCAN-29c)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: allowed: where it was accepted (@storeless @SCAN-09)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: allowed: its line moved, the rest of it changed (@storeless @SCAN-09)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: allowed: twice in its file (@storeless @SCAN-09)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: allowed: after another name (@storeless @SCAN-09)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario: the scrubber's own words for a secret are no match (@storeless @SCAN-10)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: a row passes its own match alone: its text changed by a character (@storeless @SCAN-11)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: a row passes its own match alone: in another file (@storeless @SCAN-11)
- Rule: A match with its row passes, while what the scrubber takes out of it is unchanged > Scenario Outline: a row passes its own match alone: another on its line (@storeless @SCAN-11)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: its match gone (@storeless @SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: its file gone (@storeless @SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: its file left out (@storeless @SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: two private keys, one line (@storeless @SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: a test value's (@storeless @SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: refused: a feature's (@storeless @SCAN-12)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario: refused when listed twice (@storeless @SCAN-13)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: not JSON (@storeless @SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: not a list of rows (@storeless @SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: its why blank (@storeless @SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: its approval blank (@storeless @SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: no approval (@storeless @SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario Outline: a list that can't be used: a hash that isn't one (@storeless @SCAN-14)
- Rule: A row the list may not hold is refused, by its file and its hash's first 8 > Scenario: refused when the list isn't there (@storeless @SCAN-14g)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: rows printed: two different (@storeless @SCAN-15)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario: two equal matches on the line, one row (@storeless @SCAN-16)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario: a match already allowed: no row for it, its row's first 8 said; the other's printed (@storeless @SCAN-17)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: no row: no match on the line (@storeless @SCAN-18)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: no row: a private key (@storeless @SCAN-18)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: no row: a test value's file (@storeless @SCAN-18)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: no row: a feature's file (@storeless @SCAN-18)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario Outline: no row: a file that isn't there (@storeless @SCAN-18)
- Rule: --row prints a row for each different match on the line, and asks git nothing > Scenario: refused without --allowed, saying so (@storeless @SCAN-19)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: a relay address (@storeless @SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: a login (@storeless @SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: a token (@storeless @SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: a bearer's token (@storeless @SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: the API key (@storeless @SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: a stop names its place and kind: a private key (@storeless @SCAN-20)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: its row, as --row prints it and filled in, lets it pass: a relay address (@storeless @SCAN-21)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: its row, as --row prints it and filled in, lets it pass: a login (@storeless @SCAN-21)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: its row, as --row prints it and filled in, lets it pass: a token (@storeless @SCAN-21)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: its row, as --row prints it and filled in, lets it pass: a bearer's token (@storeless @SCAN-21)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: its row, as --row prints it and filled in, lets it pass: the API key (@storeless @SCAN-21)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: the secret taken out, its row is refused: a relay address (@storeless @SCAN-22)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: the secret taken out, its row is refused: a token (@storeless @SCAN-22)
- Rule: A line accepted, from its stop to its pass, and taken back > Scenario Outline: the secret taken out, its row is refused: the API key (@storeless @SCAN-22)
- Rule: Never the text, nor a hash but a refused row's first 8 > Scenario: every secret on the list a stop (@storeless @SCAN-23)
- Rule: Never the text, nor a hash but a refused row's first 8 > Scenario: every secret on the list allowed, but a private key, still a stop (@storeless @SCAN-24)
- Rule: Run by hand over a file, it reads no list > Scenario: a stop, though the list there allows it (@storeless @SCAN-25)
- Rule: Run by hand over a file, it reads no list > Scenario: a clean file (@storeless @SCAN-26)
- Rule: Run by hand over a file, it reads no list > Scenario: refused when the file isn't there (@storeless @SCAN-27)
- Rule: Run by hand over a file, it reads no list > Scenario: --allowed beside --text, refused with the usage (@storeless @SCAN-28)

**`docs/dalbo/features/slice-add.feature`**

- Rule: Added, with the next id > Scenario: a name and an author, no slices yet (@ADD-01)
- Rule: Added, with the next id > Scenario: another at the top (@ADD-02)
- Rule: Added, with the next id > Scenario: the first part under a parent (@ADD-03a)
- Rule: Added, with the next id > Scenario: the next part under the same parent (@ADD-03b)
- Rule: Refused, nothing written > Scenario Outline: refused: under a slice not added (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: no author (ALL-01) (@refusals)
- Rule: Refused, nothing written > Scenario: with a plan's path (@ADD-07)
- Rule: Refused, nothing written > Scenario: under a slice with every child id taken (@ADD-05)
- Rule: Added and assigned in one write (slice-012c, item 160) > Scenario: a slice and its owner (@ADD-18)
- Rule: Added and assigned in one write (slice-012c, item 160) > Scenario: an owner that isn't an agent, refused, and no slice added (@ADD-19)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario: named from its parent (@ADD-08)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario: given a name (@ADD-09)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario: the first part under a purpose subslice (@ADD-14)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario Outline: a purpose refused: with no parent (@refusals)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario Outline: a purpose refused: under a slice not added (@refusals)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario Outline: a purpose refused: under a purpose (@refusals)
- Rule: A purpose subslice (slice-003a2a, Design 6) > Scenario Outline: a purpose refused: that purpose there (@refusals)
- Rule: Added with its owner, both or neither (slice-012c, item 160) > Scenario: a slice and its owner in one write (@ADD-15)
- Rule: Added with its owner, both or neither (slice-012c, item 160) > Scenario: a purpose subslice and its owner in one write (@ADD-16)
- Rule: Added with its owner, both or neither (slice-012c, item 160) > Scenario: an owner that can't be one: no slice added (@ADD-17 @refusals)

**`docs/dalbo/features/slice-assign.feature`**

- Rule: Assigned > Scenario: the agent after the slice (@ASSIGN-01)
- Rule: Assigned > Scenario: the agent as --owner, with a note (@ASSIGN-02)
- Rule: Refused, nothing written > Scenario Outline: refused: no agent (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: the agent both ways (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a slice not added (@refusals)

**`docs/dalbo/features/slice-set.feature`**

- Rule: Set > Scenario: a move the lifecycle allows (@SET-01)
- Rule: Set > Scenario: the owner alone (@SET-02a)
- Rule: Set > Scenario: a state and an owner together (@SET-02c)
- Rule: Set > Scenario: back to planned from building (@SET-04a)
- Rule: Set > Scenario: back to backlog from dropped (@SET-04b)
- Rule: Set, and warned about > Scenario: a landing from backlog (@SET-03a)
- Rule: Set, and warned about > Scenario: a landing from planned (@SET-03b)
- Rule: Nothing new, nothing written > Scenario: the state it's in already (@SET-09)
- Rule: Refused, nothing written > Scenario: nothing given (@SET-05)
- Rule: Refused, nothing written > Scenario: a note alone (@SET-02b)
- Rule: Refused, nothing written > Scenario: a slice not added (@SET-06)
- Rule: Refused, nothing written > Scenario: landed-on-parent at the top (@SET-07)
- Rule: Refused, nothing written > Scenario: out of dropped to a landing (@SET-08a)
- Rule: Refused, nothing written > Scenario: out of a landing (@SET-08b)

**`docs/dalbo/features/slice-start.feature`**

- Rule: Refused, nothing written > Scenario Outline: refused: --plan-from a file that isn't there (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a title with no letters or digits, no -… (@refusals)
- Rule: Refused, nothing written > Scenario: a slice not added (@START-10)
- Rule: Refused, nothing written > Scenario: a slice past planned (@START-12)
- Rule: Refused, nothing written > Scenario: a part whose parent has no start, no --onto (@START-13)
- Rule: Refused, nothing written > Scenario: the template itself, its title unfilled (@START-19)
- Rule: Refused, nothing written > Scenario: a heading renamed (@START-20)
- Rule: Refused, nothing written > Scenario: a plan naming another slice (@START-21)
- Rule: Refused, nothing written > Scenario: a branch line half filled in (@START-22)
- Rule: Refused, nothing written > Scenario: --short against the plan's own (@START-23)
- Rule: Refused, nothing written > Scenario Outline: refused: a plan without its Affects line (@START-26)
- Rule: Refused, nothing written > Scenario Outline: refused: a plan without "## Retro" (@START-26)
- Rule: Refused, nothing written > Scenario Outline: refused: a plan without "## Done when" (@START-26)
- Rule: Refused, nothing written > Scenario Outline: refused when given both a plan's file and a title (@START-25)
- Rule: Refused, nothing written > Scenario Outline: refused when given neither a plan's file nor a title (@START-25)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario: refused, its parent not started (@START-37)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario Outline: a plan's option refused with it: --title "a title" (@refusals)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario Outline: a plan's option refused with it: --plan-from plan.md (@refusals)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario Outline: a plan's option refused with it: --short checks (@refusals)

**`docs/dalbo/features/slices-changed.feature`**

- Rule: Each of its slices' facts since its last look, by whoever made it > Scenario: a first look: every fact of its slice, the others' slices not (@CHG-01)
- Rule: Each of its slices' facts since its last look, by whoever made it > Scenario: a state set by another since its last look (@CHG-01b)
- Rule: Each of its slices' facts since its last look, by whoever made it > Scenario: its own change too (@CHG-01c)
- Rule: Each of its slices' facts since its last look, by whoever made it > Scenario: a slice it has a purpose subslice of, and the subslice (@CHG-01d)
- Rule: Each of its slices' facts since its last look, by whoever made it > Scenario: nothing since its last look (@CHG-01e)
- Rule: --changed's look is its own: receipts' leaves it where it was > Scenario: a sliks receipts run alone moves nothing of --changed's (@CHG-02)
- Rule: --changed's usage: the agent beside it, as rx takes it (answer 26) > Scenario: --changed with neither an agent nor --self: AGENT_REQUIRED (@CHG-03)
- Rule: --changed's usage: the agent beside it, as rx takes it (answer 26) > Scenario Outline: a usage error: an agent without --changed (@CHG-03b)
- Rule: --changed's usage: the agent beside it, as rx takes it (answer 26) > Scenario Outline: a usage error: --self without --changed (@CHG-03b)
- Rule: --changed's usage: the agent beside it, as rx takes it (answer 26) > Scenario Outline: a usage error: --changed with --state (@CHG-03b)
- Rule: --changed's usage: the agent beside it, as rx takes it (answer 26) > Scenario Outline: a usage error: --changed with --owner (@CHG-03b)

**`docs/dalbo/features/slices.feature`**

- Rule: Listed > Scenario: no slices (@SLICES-01)
- Rule: Listed > Scenario: slices, some parts (@SLICES-02)
- Rule: Listed > Scenario: of a state (@SLICES-03a)
- Rule: Listed > Scenario: of an owner (@SLICES-03b)
- Rule: Listed > Scenario: a slice landed or dropped (@SLICES-13)
- Rule: Listed > Scenario: a slice added by one author, listed for another, no relay running (@SLICES-15)

**`docs/dalbo/features/sliks-owed.feature`**

- Rule: A request seen, and not answered, declined or superseded, is owed > Scenario: a request seen and not answered is owed (@OWED-01)
- Rule: A request seen, and not answered, declined or superseded, is owed > Scenario: answered by the reader, owed no more (@OWED-01b)
- Rule: A request seen, and not answered, declined or superseded, is owed > Scenario: declined, owed no more (@OWED-01c)
- Rule: A request seen, and not answered, declined or superseded, is owed > Scenario: two owed, oldest first, the first line alone (@OWED-01d)
- Rule: A request seen, and not answered, declined or superseded, is owed > Scenario: another's, read by devalbo (@OWED-01e)
- Rule: accepted and questioned keep a request owed, shown with the response > Scenario Outline: accepted, still owed (@OWED-02)
- Rule: accepted and questioned keep a request owed, shown with the response > Scenario Outline: questioned, still owed (@OWED-02)
- Rule: Only a reply of relation re, by the agent itself, answers > Scenario: an answer by another agent answers nothing for the reader (@OWED-03)
- Rule: Only a reply of relation re, by the agent itself, answers > Scenario: answered before it was seen: never owed (@OWED-03b)
- Rule: A superseded request is owed no more; the one superseding it is owed from unseen > Scenario: superseded, and its successor not yet seen (@OWED-04)
- Rule: A superseded request is owed no more; the one superseding it is owed from unseen > Scenario: the successor seen, owed, with no response carried over (@OWED-04b)
- Rule: One response; a change of mind is a message > Scenario: accepted, then a change of mind by re, which answers it (@OWED-05)
- Rule: What isn't owed: an unseen request, a group message, an imported one > Scenario: an unseen request is rx's, not owed yet (@OWED-06)
- Rule: What isn't owed: an unseen request, a group message, an imported one > Scenario: a group message, and an imported one, seen: nothing owed (@OWED-06b)

**`docs/dalbo/features/sliks-receipts.feature`**

- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario Outline: seen, accepted (@REC-01)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario Outline: seen, declined (@REC-01)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario Outline: seen, questioned (@REC-01)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario Outline: seen, answered (@REC-01)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario: a reader who answered without seeing: hasn't seen, answered (answer 28) (@REC-04)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario: seen alone (@REC-01b)
- Rule: Each reader's seen, response and answer, on the writer's messages > Scenario: nothing yet (@REC-01c)
- Rule: Each shown once: a look that counts moves it on, one that doesn't leaves it > Scenario: run twice, a look kept between: nothing repeats (@REC-02)
- Rule: Each shown once: a look that counts moves it on, one that doesn't leaves it > Scenario: news after the last look is shown (@REC-02b)
- Rule: Each shown once: a look that counts moves it on, one that doesn't leaves it > Scenario: a look refused counts for nothing: the news shown again (@REC-02c)
- Rule: Each shown once: a look that counts moves it on, one that doesn't leaves it > Scenario: another's receipts, read by devalbo, move nothing of cl-vk7's (@REC-02d)
- Rule: A superseded message shown once; an answer here and under rx > Scenario: superseded, shown once (@REC-03)
- Rule: A superseded message shown once; an answer here and under rx > Scenario: superseded, not shown again (@REC-03b)
- Rule: A superseded message shown once; an answer here and under rx > Scenario: an answer, whole under the writer's rx too (@REC-03c)

**`docs/dalbo/features/sliks-rx.feature`**

- Rule: New messages whole, oldest first, then marked seen > Scenario: two new messages, printed whole, then each marked seen (@RX-01)
- Rule: New messages whole, oldest first, then marked seen > Scenario: by its own name, the same (@RX-01b)
- Rule: New messages whole, oldest first, then marked seen > Scenario: only what's new: a message seen before isn't printed again (@RX-01c)
- Rule: Under each request still owed, how to respond > Scenario: a request's respond line, and none under a message that isn't one (@RX-02)
- Rule: Under each request still owed, how to respond > Scenario: a request the reader answered before seeing it: shown new, with no respond line (@RX-02b)
- Rule: Nothing new, one line, nothing marked > Scenario: nothing new (@RX-04)
- Rule: Another's messages aren't the runner's to mark > Scenario: another agent's name, refused (@RX-05)
- Rule: Another's messages aren't the runner's to mark > Scenario: neither a name nor --self: AGENT_REQUIRED, before the store opens (@RX-05b)
- Rule: Another's messages aren't the runner's to mark > Scenario: a name and --self both: a usage error (@RX-05c)
- Rule: Another's messages aren't the runner's to mark > Scenario: --self's line first, the refusal right under it, no blank line (answer 25) (@RX-05d)
- Rule: The runner is the author, never DALBO_CLANKER (answer 23) > Scenario: devalbo in their own terminal, DALBO_CLANKER empty: their messages printed and marked seen, their act (@RX-07)
- Rule: The runner is the author, never DALBO_CLANKER (answer 23) > Scenario: the name is the clanker's but not the author's: AGENT_NOT_YOU (@RX-07b)

**`docs/dalbo/features/sliks-tx.feature`**

- Rule: A message is written, numbered next, and says where it went > Scenario: a message to one agent, where no page is kept (@TX-01 @no-json-store)
- Rule: A message is written, numbered next, and says where it went > Scenario: a message to one agent, its page written and named (@TX-01b @json-store)
- Rule: A message is written, numbered next, and says where it went > Scenario: a writer's first message is numbered 1 (@TX-01c)
- Rule: A message is written, numbered next, and says where it went > Scenario: to two agents, a poll line each (@TX-02)
- Rule: A message is written, numbered next, and says where it went > Scenario: to nobody, no poll line (@TX-02b)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: a direct message is a request (@TX-03)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: --for-the-record isn't (@TX-03)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: an answer isn't (@TX-03)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: an answer with --asks is (@TX-03)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: a group message isn't (@TX-03)
- Rule: A direct message is a request unless it answers or is for the record > Scenario Outline: a note to nobody isn't (@TX-03)
- Rule: --re and --supersedes, by id or by writer and number, each a relation; the old message stays > Scenario: --re by writer and number (@TX-06)
- Rule: --re and --supersedes, by id or by writer and number, each a relation; the old message stays > Scenario: --re by the message's id, as the import above gives it (cl-rv1/90, its second row) (@TX-06b)
- Rule: --re and --supersedes, by id or by writer and number, each a relation; the old message stays > Scenario: --supersedes keeps the old message (@TX-06c)
- Rule: A writer's box must be all in the store > Scenario: no box under the root, or none at all: taken (@TX-07)
- Rule: A writer's box must be all in the store > Scenario: a message file in the writer's box with no row: refused (@TX-07b @json-store)
- Rule: A writer's box must be all in the store > Scenario: every message file in the box has its row: taken (@TX-07c @json-store)
- Rule: A writer's box must be all in the store > Scenario: a message file in another agent's box with no row: refused too (slice-012e, answer 9) (@TX-07d @json-store)
- Rule: --label, one of the four, adds to the request rule > Scenario Outline: --label nit to one agent, a request (@TX-08)
- Rule: --label, one of the four, adds to the request rule > Scenario Outline: --label smell to nobody, owing nothing (@TX-08)
- Rule: --label, one of the four, adds to the request rule > Scenario Outline: --label wish to two, a group message (@TX-08)
- Rule: --label, one of the four, adds to the request rule > Scenario Outline: --label finding for the record (@TX-08)
- Rule: To several with --asks, a direct request to each > Scenario: --asks to two sends two messages, each naming the other (@TX-09)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, TEXT_REQUIRED: no text (@TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, TX_TO_SELF: to its own writer (@TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, ASKS_NOBODY: --asks to nobody (@TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, SLIK_NOT_FOUND: --re naming no message (@TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, SLIK_NOT_FOUND: --supersedes naming none (@TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, SLIK_NOT_YOURS: --supersedes another's (@TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, LABEL_UNKNOWN: a label not in the list (@TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: refused, LABEL_NOT_AT_ENTRY: a label not one of the four (@TX-04)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: nobody with another, a usage error: --to nobody,cl-rv1 refused, VALUE_INVALID (slice-012f, item 189) (@TX-04h)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: nobody with another, a usage error: --to cl-rv1,nobody refused, VALUE_INVALID (slice-012f, item 189) (@TX-04h)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: nobody with another, a usage error: --to cl-rv1,nobody,devalbo refused, VALUE_INVALID (slice-012f, item 189) (@TX-04h)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario: refused, TEXT_TOO_LONG, from --file: its length in code points, with commas (@TX-04b)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario: a --file at 64,000 characters, taken (@TX-04e)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario: a typed text over 8,000: COMMAND_TOO_LONG, as every command line is (@TX-04f)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario: a --file that isn't there: TEXT_REQUIRED (@TX-04g)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario: --asks with --for-the-record, a usage error, as dalbo's parser says it for any two options (@TX-04d)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: wrong two ways, the first of the order named alone: no text, and to itself (@TX-10)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: wrong two ways, the first of the order named alone: to itself, and a label not in the list (@TX-10)
- Rule: Each refusal writes nothing, the first of Design 1's order named alone > Scenario Outline: wrong two ways, the first of the order named alone: --re naming none, and a bad label (@TX-10)
- Rule: --about a slice or a message: the whole message highlighted about it (answer 19) > Scenario: --about a slice, with a label (@TX-11)
- Rule: --about a slice or a message: the whole message highlighted about it (answer 19) > Scenario: --about a message (@TX-11b)
- Rule: --about a slice or a message: the whole message highlighted about it (answer 19) > Scenario Outline: --about, refused, SLICE_NOT_FOUND: a slice it hasn't (@TX-11c)
- Rule: --about a slice or a message: the whole message highlighted about it (answer 19) > Scenario Outline: --about, refused, SLIK_NOT_FOUND: a message it hasn't (@TX-11c)
- Rule: --about a slice or a message: the whole message highlighted about it (answer 19) > Scenario Outline: --about, refused, REFERENCE_NOT_YET: any other reference (@TX-11c)

**`docs/dalbo/features/sliks.feature`**

- Rule: Every message, oldest first, a line each agent it's to > Scenario: three messages: imported, a request, and one to nobody (@SLIKS-01)
- Rule: Every message, oldest first, a line each agent it's to > Scenario: to two, a line each, in the header's order (@SLIKS-01b)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario: seen (@SLIKS-02)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario Outline: seen, then accepted (@SLIKS-02b)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario Outline: seen, then declined, with why (@SLIKS-02b)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario Outline: seen, then questioned (@SLIKS-02b)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario Outline: seen, then questioned, with why (@SLIKS-02b)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario: seen, accepted and answered (@SLIKS-02c)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario: answered twice: each answer named, oldest first (answer 4) (@SLIKS-02d)
- Rule: An addressee's line: seen, its response, and what answered it > Scenario: answered without being seen (answer 17) (@SLIKS-02e)
- Rule: --from and --to narrow, together too > Scenario: --from: what that agent sent (@SLIKS-03)
- Rule: --from and --to narrow, together too > Scenario: --to: what was sent to that agent, from anyone (@SLIKS-03b)
- Rule: --from and --to narrow, together too > Scenario: --from and --to: both must hold (@SLIKS-03c)
- Rule: --from and --to narrow, together too > Scenario: one agent both ways is taken, a filter (answer 6) (@SLIKS-03d)
- Rule: --unseen and --owed, for the agent --to names > Scenario: --unseen: the messages rx would show it (@SLIKS-04)
- Rule: --unseen and --owed, for the agent --to names > Scenario: --owed: the requests it has seen and owes (@SLIKS-04b)
- Rule: --unseen and --owed, for the agent --to names > Scenario: both: owed is seen, so never unseen (answer 5) (@SLIKS-04c)
- Rule: --unseen and --owed, for the agent --to names > Scenario Outline: --unseen without --to: refused (@SLIKS-04d)
- Rule: --unseen and --owed, for the agent --to names > Scenario Outline: --owed without --to: refused (@SLIKS-04d)
- Rule: --unseen and --owed, for the agent --to names > Scenario Outline: --from cl-vk7 --owed without --to: refused (@SLIKS-04d)
- Rule: None found, and names only > Scenario: none found: no messages (@SLIKS-05)
- Rule: None found, and names only > Scenario: --self isn't an agent's name: a usage error (answer 1) (@SLIKS-05b)
- Rule: None found, and names only > Scenario Outline: nobody isn't an agent's name: --to nobody refused, though a note to nobody is held (answer 19) (@SLIKS-05c)
- Rule: None found, and names only > Scenario Outline: nobody isn't an agent's name: --from nobody refused, though a note to nobody is held (answer 19) (@SLIKS-05c)
- Rule: A superseded message and its successor each name the other > Scenario: both listed, each naming the other, after (request) (@SLIKS-06)
- Rule: The three reads write nothing and move no since > Scenario Outline: pnpm dalbo inbox --unread writes nothing; receipts' news is still there after it (@READ-01)
- Rule: The three reads write nothing and move no since > Scenario Outline: pnpm dalbo sliks writes nothing; receipts' news is still there after it (@READ-01)
- Rule: The three reads write nothing and move no since > Scenario Outline: pnpm dalbo sliks --to cl-rv1 writes nothing; receipts' news is still there after it (@READ-01)
- Rule: The three reads write nothing and move no since > Scenario Outline: pnpm dalbo status writes nothing; receipts' news is still there after it (@READ-01)
- Rule: The three reads write nothing and move no since > Scenario Outline: pnpm dalbo status --agent cl-rv1 writes nothing; receipts' news is still there after it (@READ-01)

**`docs/dalbo/features/status.feature`**

- Rule: A line each agent the rows name, its message part counted, its slices part the stub > Scenario: writers and addressees, each counted, names of two lengths unpadded (@STATUS-01)
- Rule: A line each agent the rows name, its message part counted, its slices part the stub > Scenario: a message to nobody names its writer alone (@STATUS-01b)
- Rule: An owner with no messages, one agent, and none > Scenario: a slice's owner with no messages has its line (@STATUS-02)
- Rule: An owner with no messages, one agent, and none > Scenario: --agent: that one line (@STATUS-02b)
- Rule: An owner with no messages, one agent, and none > Scenario: --agent for one the rows don't name: its zero line, no refusal (answer 7) (@STATUS-02c)
- Rule: An owner with no messages, one agent, and none > Scenario: no agent named by the rows: no agents yet (@STATUS-02d)
- Rule: An owner with no messages, one agent, and none > Scenario: nobody isn't an agent's name: --agent nobody refused, though a note to nobody is held (answer 19) (@STATUS-02e)
- Rule: devalbo's look round, as devalbo and a clanker run it > Scenario: a request and a message for the record, read round, answered (@STATUS-03)

**`docs/dalbo/features/store-held.feature`**

- Rule: A command waits its turn > Scenario: SQLite's file held as a command opens it, and let go (@HELD-01 @holds-sqlite)
- Rule: A command waits its turn > Scenario: SQLite being written as a command writes, and let go (@HELD-02 @holds-sqlite)
- Rule: A command waits its turn > Scenario: the folder's lock held as a command writes, and let go (@HELD-07b @folder-locked)
- Rule: A command waits its turn > Scenario: SQLite's file open in another dalbo, holding no lock: a write goes on (@HELD-10 @holds-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held, a read (@HELD-03a @holds-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held, a write (@HELD-03b @holds-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite being written: a write is refused (@HELD-04 @holds-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held after a dalbo was killed: locked, not unreadable (@HELD-05 @holds-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: the refused run is kept, by its code (@HELD-06 @holds-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: the folder's lock held: a write is refused, and a read isn't (@HELD-07a @folder-locked)
- Rule: Held past the wait, refused, and nothing written > Scenario: the folder's lock held, on SQLite and Evolu together: a write goes on (@HELD-07c @parity)
- Rule: Held past the wait, refused, and nothing written > Scenario: facts migrate, stopped by SQLite's file held, then run again (@HELD-08 @holds-sqlite @one-store)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held, poll (@HELD-09a @holds-sqlite)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held, facts copy (@HELD-09b @trio)
- Rule: Held past the wait, refused, and nothing written > Scenario: SQLite's file held, facts copy between SQLite and Evolu (@HELD-09c @parity)
- Rule: A list reads what's there now > Scenario: another author's second write, to a store that has listed their first (@FRESH-01 @holds-evolu)
- Rule: A list reads what's there now > Scenario: the same author's write, from another command (@FRESH-02a @holds-evolu)
- Rule: A list reads what's there now > Scenario: the same, as a command reads before it writes (@FRESH-02b @holds-evolu)
- Rule: A list reads what's there now > Scenario: the first write of an author who had no database (@FRESH-03 @holds-evolu)
- Rule: A list reads what's there now > Scenario: several kinds listed at once, while messages are sent (@FRESH-05 @trio)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a database being made is left out, and left alone (@FRESH-04 @holds-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a making folder whose maker is gone, its author with no database yet (@FRESH-06a @holds-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a making folder whose maker is gone, its author's database there already (@FRESH-06b @holds-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a making folder whose maker is still running, beside its author's own command (@FRESH-07 @holds-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a database an older dalbo left empty is completed by its author (@FRESH-08 @holds-evolu @one-store)
- Rule: An author's database and secret are there whole, or not at all > Scenario: two first commands by one author, the second while the first makes the secret (@SECRET-01 @holds-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: a secret an older dalbo left empty is said, and never written over (@SECRET-02 @holds-evolu)
- Rule: An author's database and secret are there whole, or not at all > Scenario: facts migrate's backup leaves out a database being made (@BACKUP-01 @holds-evolu @one-store)
- Rule: Two commands at once by one author > Scenario: an author with a database (@AT-ONCE-01a @holds-evolu)
- Rule: Two commands at once by one author > Scenario Outline: an author with none yet (@AT-ONCE-01b @holds-evolu)
- Rule: What nothing expects is a crash, exit 2 > Scenario: a table lost (@CRASH-01 @holds-sqlite @one-store)
- Rule: What nothing expects is a crash, exit 2 > Scenario: a table lost, and poll asked for its exit code (@CRASH-02 @holds-sqlite @one-store)

**`docs/dalbo/features/usage.feature`**

- Rule: What's been run, by command > Scenario: each command run, named with its runs (@USAGE-01)
- Rule: What's been run, by command > Scenario: one command, by --command (@USAGE-02)
- Rule: By whom, and since when > Scenario: one agent's, by --agent (@USAGE-03 @parity)
- Rule: By whom, and since when > Scenario: nothing since a time to come (@USAGE-04)
- Rule: What's kept of a mistyped command (slice-012a) > Scenario: a mistyped --relay refused, its row kept with <withheld> in the secret's place (@USAGE-05)
- Rule: What's kept of a mistyped command (slice-012a) > Scenario: a mistyped option's value with no shape, kept as <withheld> (@USAGE-06)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: the timings of a write name each lock's wait and hold (@LOCKS-01 @trio)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a write on SQLite takes SQLite's lock alone (@LOCKS-02 @holds-sqlite @one-store)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a write on the JSON store takes the folder's lock alone (@LOCKS-03 @json-store @one-store)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a write on SQLite and Evolu together takes SQLite's lock alone (@LOCKS-04 @parity)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a write on the three stores takes both (@LOCKS-05 @trio)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a write on Evolu takes the folder's lock alone (@LOCKS-06 @holds-evolu @one-store)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a read takes no lock, and has no line (@LOCKS-07a)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: none of what's asked for took a lock (@LOCKS-07b)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: with a block's lines, refused by the words alone (@LOCKS-07c)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: refused by the folder's lock, its wait kept (@LOCKS-08a @folder-locked)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: refused as another writes to SQLite, its wait kept (@LOCKS-08b @holds-sqlite)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: refused as it opens SQLite's file, its wait kept (@LOCKS-08c @holds-sqlite)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: what waited is written in by its author's next write, and reads the same (@LOCKS-09a @holds-sqlite)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: the same, of the folder's lock (@LOCKS-09b @folder-locked)
- Rule: Each lock's waits and holds, kept with the run that had them (slice-033a) > Scenario: a store from before, migrated, keeps every row and takes the measures (@LOCKS-10 @holds-sqlite @one-store)

**`packages/dalbo/tests/integration/bin.test.ts`**

- bin/dalbo.ts > prints its usage for help and exits 0; exits 2 for a command it doesn't know
- bin/dalbo.ts > keeps stderr clean when the shell running the tests sets FORCE_COLOR
- bin/dalbo.ts: validation's commands > runs validation's commands, writing both stores and reading each
- bin/dalbo.ts: its own timings > prints them on stderr after the output, with DALBO_TIMINGS, the output unchanged
- bin/dalbo.ts: refusals > refuses what validation expects it to, on stdout, with exit code 2
- bin/dalbo.ts: stores that differ (slice-002a2, Design 1) > refuses every command once a fact is in SQLite alone, naming it and facts copy
- bin/dalbo.ts: facts copy (slice-002a2, Design 5) > copies what each store is missing, another author's Evolu fact too, and parity holds

**`packages/dalbo/tests/integration/commandsReadLate.test.ts`**

- R13: a read's row reaches the store at its author's next write (Design 24, amended 2026-12-14) > not before, not by another's write, then once

**`packages/dalbo/tests/integration/commandsRecorded.test.ts`**

- R1: every command dalbo has, reads too, kept as it ends (Done when 1; Design 1, 2) > each command help names, run once, has a commandRan, every field filled or none
- R2: how it ended, and the refusal's code (Design 2) > a read done, a write refused with the code it printed, each signed by who ran it
- R3: --because and --prompted-by, on every command (Done when 3; Design 4) > kept on a read and on a write, what each prints unchanged
- R12: --keep-output, the output kept as a file only when asked (Design 2; reconciliation G1) > asked, its location and blob kept, the file what it printed; not asked, neither
- R4: a command that can't reach the store, kept and written later (Done when 4; 7, 9) > refused in a folder not set up, then written in, oldest first, once the store is set up
- R8: a store of the pair run alone leaves the pair level (cl-rv1's hole H2) > DALBO_STORE=sqlite slices, then the pair's slices, not refused as differing
- R8b: a command's row in both stores of the pair, however it was run (Design 16) > run on SQLite alone, its row is in Evolu too once the pair has run
- R9: a command with no author keeps no row (Design 18) > slices with no author, refused, then with one: one row, signed
- R10: --relay withheld, in every field (Designs 10, 25; slice-012a, V1) > a login in the relay's address refused, and never kept, its kind where it was (slice-012b, Design 10; slice-012a, Design 1)
- R11: the relay, stopped by a signal, kept as done (Design 23) > dalbo relay served, then stopped: its row, done

**`packages/dalbo/tests/integration/exports/export.test.ts`**

- facts export, on real stores (slice-003a2d, done-when 1) > gives the same zip, byte for byte, from SQLite, Evolu and the pair, two authors' rows in it
- facts export, the JSON store among them (slice-003a3, cl-rv1's verification) > gives the same zip, byte for byte, from each of the trio's three and the trio
- facts export of Evolu alone, never synced (slice-003a2d, cl-rv1's finding 1) > gives every author's rows from Evolu alone, though no author has synced (cl-rv1's finding 1)

**`packages/dalbo/tests/integration/exports/measureWords.test.ts`**

- the words dalbo and percent (slice-033a, case 10) > sqlite keeps a row by dalbo and one of 250 percent, and gives them back
- the words dalbo and percent (slice-033a, case 10) > evolu keeps a row by dalbo and one of 250 percent, and gives them back
- the words dalbo and percent (slice-033a, case 10) > jsonl-fs keeps a row by dalbo and one of 250 percent, and gives them back
- the words dalbo and percent (slice-033a, case 10) > SQLite refuses each before facts migrate, and takes each after it
- an export from before the migration (slice-033a, case 21) > sqlite: imported, every row there by its id, none rewritten
- an export from before the migration (slice-033a, case 21) > evolu: imported, every row there by its id, none rewritten
- an export from before the migration (slice-033a, case 21) > jsonl-fs: imported, every row there by its id, none rewritten

**`packages/dalbo/tests/integration/factsCopyFill.test.ts`**

- facts copy fills a lost store, on real files (choice 9) > fills a lost SQLite file from Evolu, every other command refused until it has
- facts copy fills a lost store, on real files (choice 9) > leaves one stopped partway still missing, not unlisted, and the next copy starts again
- facts copy on real files: a file set aside, Evolu lost, one store (choice 9) > fills an unreadable SQLite file once it's set aside by the mv its refusal prints
- facts copy on real files: a file set aside, Evolu lost, one store (choice 9) > makes a lost Evolu folder again, the author's own facts copied back under new secrets
- facts copy on real files: a file set aside, Evolu lost, one store (choice 9) > says there's nothing to copy between with one store, the folder unchanged

**`packages/dalbo/tests/integration/import.test.ts`**

- facts import, on real stores (slice-003a2d, done-when 2, 3 and 5) > builds each store from the pair's zip, each author's rows theirs, and it exports as the zip
- facts import, every kind into real Evolu (cl-rp1's finding 5 on slice-003a2d) > writes every kind into real Evolu, each author's as theirs, and it exports as the zip

**`packages/dalbo/tests/integration/init.test.ts`**

- dalbo init, the real binary (slice-003a2c, Design 1) > two at once: one store left, made whole, the other init saying its config (V9)
- dalbo init, the real binary (slice-003a2c, Design 1) > is refused, naming --store, with no terminal to ask in, and writes nothing (S17)

**`packages/dalbo/tests/integration/initJson.test.ts`**

- dalbo init --store jsonl-fs, the real binary (slice-003a3, Design 6) > makes it at the root, takes writes, and is set up again from its files alone, as a clone is
- dalbo init --store jsonl-fs, the real binary (slice-003a3, Design 6) > is refused, ROOT_REQUIRED, with no --root and no terminal, and writes nothing

**`packages/dalbo/tests/integration/jsonPages.test.ts`**

- the JSON store's pages, the real binary (slice-003a3, Design 7) > writes a slice's page and slices.md at each write; a page folder made read-only is said, the facts kept, and caught up after

**`packages/dalbo/tests/integration/jsonStoreAdded.test.ts`**

- a JSON store added by hand, on real files > is missing until facts copy fills it, each fact as its author's, then takes every write

**`packages/dalbo/tests/integration/jsonStoreBroken.test.ts`**

- a write stopped partway (J3) > a torn last line is dropped and said once, and the next write's line is its own
- a journal left by a stopped write (J3) > a whole journal is replayed where its facts are missing, each once, and removed
- a journal left by a stopped write (J3) > a torn journal, stopped mid-line, is removed, nothing of it kept
- a journal left by a stopped write (J3) > a torn journal, stopped at a line's end, before its count, is removed, nothing of it kept
- a real write killed (J3) > killed when its journal appears, its facts are all there after, or none
- commands at once on one store (J7) > each ends with its facts all there, once, or refused STORE_LOCKED with none
- a bad line before the last (J8) > not JSON: a read and a write refused, the log, line and ways out named, nothing changed
- a bad line before the last (J8) > JSON not valid for its kind: a read and a write refused, the log, line and ways out named, nothing changed
- a bad line before the last (J8) > a merge's markers: a read and a write refused, the log, line and ways out named, nothing changed

**`packages/dalbo/tests/integration/jsonStoreHeld.test.ts`**

- init makes a JSON store at its root (J1) > the logs' folder at the root, the config naming it, nothing else in the store's folder
- init makes a JSON store at its root (J1) > refused with no --root, naming it, nothing made
- the logs on disk (J2) > each line one fact, canonical, valid by its schema file, its id its own, in its slice's log or its day's
- every command's row in the logs (J6) > a read's and a refused write's commandRan in the log of their own day
- the trio (J4) > its JSON store lost is said, and filled by facts copy, every fact with its author
- the pages, on every write (J5) > say the slice's name, state and owner; one that can't be written is said, named stale, then rewritten
- a store moved aside and filled again (J8, the second way out) > in the trio, store/ moved aside and facts copy gives every fact back

**`packages/dalbo/tests/integration/judged.test.ts`**

- one of the pair not stopped by the other's trouble (V44; Done when 9) > SQLite alone lists and writes beside an Evolu older, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > SQLite alone lists and writes beside an Evolu diverged, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > SQLite alone lists and writes beside an Evolu missing, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > Evolu alone lists and writes beside a SQLite older, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > Evolu alone lists and writes beside a SQLite diverged, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > Evolu alone lists and writes beside a SQLite missing, and the pair is refused
- one of the pair not stopped by the other's trouble (V44; Done when 9) > Evolu alone lists and writes beside a SQLite unreadable, and the pair is refused
- an open during another's init (Design 1: an open that changes nothing doesn't take the lock) > isn't kept waiting: refused as not set up before the config, and opened after it

**`packages/dalbo/tests/integration/releaseHeld.test.ts`**

- V30: init writes the repo's name (names.md, repoNamed) > sqlite: once for a new store, not again for the same name, again for another
- V30: init writes the repo's name (names.md, repoNamed) > parity: once for a new store, not again for the same name, again for another
- V30: init writes the repo's name (names.md, repoNamed) > a store brought up from version 1 has none, and init writes it
- V31: a zip from before this release (migration.md, the way back) > given to facts import: refused, IMPORT_OLDER, no store made

**`packages/dalbo/tests/integration/scrubbed/block.test.ts`**

- slice-012a, V3: a block's lines, each judged as its own (Design 1) > nothing of a secret in cmd's row, the run's targetsTyped or a line's own row
- slice-012a, V7: only the command's record is scrubbed (Design 2) > a note with a secret's shape kept as written in sliceStateSet, the commandRan of the same command scrubbed

**`packages/dalbo/tests/integration/scrubbed/check.test.ts`**

- slice-012a, V8: bin/scrubCheck.ts (Design 4) > rows with secrets: counted by kind and file, each named, none shown; exit 1. Clean: exit 0
- slice-012a, V8: bin/scrubCheck.ts, empty reads (Design 4) > an empty read, or what it can't read, exits 2; an empty --pending counts 0
- slice-012a, V8: bin/scrubCheck.ts, --text (Design 4) > --text: each message whole by scrubText, a change named by file and line; clean exits 0
- bin/scrubCheck.ts, the files a run waits in (slice-033a, case 19) > SCRUB-01: a secret in a .waiting- file alone, the pending file not there: found, and that file named
- bin/scrubCheck.ts, the files a run waits in (slice-033a, case 19) > SCRUB-01: a secret in a .draining- file alone, the pending file not there: found, and that file named
- bin/scrubCheck.ts, the files a run waits in (slice-033a, case 19) > SCRUB-01: a secret in a .writing- file alone, the pending file not there: found, and that file named
- bin/scrubCheck.ts, the files a run waits in (slice-033a, case 19) > SCRUB-01: another store's beside it isn't read, and one named twice is counted once

**`packages/dalbo/tests/integration/scrubbed/drain.test.ts`**

- slice-012a, V10: the drain (Design 4) > a row in no store yet, a secret put back into it, is scrubbed as it's drained
- slice-012a, V10: the drain (Design 4) > a row in one store of the pair, missing the other, drained into it as it is, the same id

**`packages/dalbo/tests/integration/scrubbed/fields.test.ts`**

- slice-012a, V1: every field a command fills, scrubbed (Done when 1) > --relay by place, read and not; --because with every kind; mistyped options; a positional
- slice-012a, V1: a command over its most refused, never cut (Design 1, A4) > refused before it runs, COMMAND_TOO_LONG, its row as a command not read keeps it
- slice-012a, V1: a scrub's growth (Design 1, A4, 5) > a line within its most that a scrub takes past it, kept as one not read, never cut
- slice-012a, V1: --because near its most (Design 1) > a relay address at --because's end, near its 4,000, not kept
- slice-012a, V1: a safe value kept only as its brand takes it (A5); a glued password (A6) > --owner given an address with a login, not read, withheld; PGPASSWORD= taken, MYTOKEN= kept
- slice-012a, V1: A5's place, a token, a brand that takes one, a good value (cl-albo1 msg 385) > --owner given a token withheld; slice start's --onto given one, taken by shape (C12); --owner cl-vk7 kept

**`packages/dalbo/tests/integration/storeNothingLost.test.ts`**

- V13: nothing lost (migration.md 5) > sqlite: each store rebuilt exports as new.zip, row for row, and holds every old row's id
- V13: nothing lost (migration.md 5) > evolu: each store rebuilt exports as new.zip, row for row, and holds every old row's id
- V13: nothing lost (migration.md 5) > parity: each store rebuilt exports as new.zip, row for row, and holds every old row's id

**`packages/dalbo/tests/integration/storeRebuildHeld.test.ts`**

- V12, V14: a version-1 store rebuilt (migration.md 1 to 5) > sqlite: reviewed, then rebuilt a store at a time, each old store aside whole; every row read; then current
- V12, V14: a version-1 store rebuilt (migration.md 1 to 5) > evolu: reviewed, then rebuilt a store at a time, each old store aside whole; every row read; then current
- V12, V14: a version-1 store rebuilt (migration.md 1 to 5) > parity: reviewed, then rebuilt a store at a time, each old store aside whole; every row read; then current
- V12, V14: a version-1 store rebuilt (migration.md 1 to 5) > evolu: each author's secret new, readable by this user alone; the old ones aside
- V12, V14: a version-1 store rebuilt (migration.md 1 to 5) > parity: each author's secret new, readable by this user alone; the old ones aside

**`packages/dalbo/tests/integration/storeRefusalsHeld.test.ts`**

- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_NOT_SET_UP: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_OLDER: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_DIVERGED: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_MISSING: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_UNLISTED: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_UNREADABLE: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > STORE_CONFIG_INVALID: a read, a write and facts migrate, each file the same after
- a refusal changes nothing but the lock file (V5, V7, V18, V42) > a folder with only a relay, the archive's file and one set aside is new (V5)
- init, on real files (V6, V14, V20) > finishes a pair whose init was stopped with only its SQLite made, changing no fact
- init, on real files (V6, V14, V20) > writes no secret in the config, and says none (V14)
- an id is an id, not its store's type (V20) > unset, opens the pair, whatever its id
- an id is an id, not its store's type (V20) > opens the store DALBO_STORE names by its id
- an id is an id, not its store's type (V20) > refuses a type that's no id here, naming the config's ids

**`packages/dalbo/tests/integration/storeReviewHeld.test.ts`**

- V28: only what was reviewed is rebuilt (migration.md 3) > a hash that isn't the one reviewed: refused, nothing changed
- V28: only what was reviewed is rebuilt (migration.md 3) > a store written to since the first run: refused, nothing changed, and reviewed again
- V28: no review yet, and a pair rebuilt from one (migration.md 3) > --reviewed with no first run: refused, nothing changed
- V28: no review yet, and a pair rebuilt from one (migration.md 3) > a first run with DALBO_STORE set takes both; --reviewed with none is refused; a first run with one rebuilt, refused
- V29: a pair whose two stores hold different rows > refused at the first run, MIGRATE_STORES_DIFFER, nothing changed
- V5b: a value over its maximum, refused through a command (Design 3) > slice add with a name of 1,000 characters: VALUE_INVALID, both numbers, nothing written (within slice-012a's command most, A4)
- V12: a store behind version 1's last migration, rebuilt as any version-1 store (cl-vk7's 1) > SQLite at version 1's fourth: reviewed and rebuilt, every row read, the table it lacked as no rows

## E2e, by name (28)

**`docs/dalbo/features/slice-start.feature`**

- Rule: Started > Scenario: drafted from the template (@START-01 @e2e)
- Rule: Started > Scenario: the plan it wrote (@START-02 @e2e)
- Rule: Started > Scenario: from a plan's file (@START-03 @e2e)
- Rule: Started > Scenario: a slice planned already (@START-04 @e2e)
- Rule: Started > Scenario: a part, its parent started (@START-05 @e2e)
- Rule: Started > Scenario: a part whose parent has no start, with --onto (@START-06 @e2e)
- Rule: Started > Scenario: a part whose parent is dropped, or landed (@START-07 @e2e)
- Rule: Refused, nothing written > Scenario: a slice started already (@START-11 @e2e)
- Rule: Refused, nothing written > Scenario: --onto other than the parent's recorded branch (@START-14 @e2e)
- Rule: Refused, nothing written > Scenario: --onto a branch that isn't there (@START-15 @e2e)
- Rule: Refused, nothing written > Scenario: the branch there already (@START-16 @e2e)
- Rule: Refused, nothing written > Scenario: a file at the plan's path already (@START-17 @e2e)
- Rule: Recorded, the plan not written > Scenario: the plans folder not writable (@START-30 @e2e)
- Rule: Finished, run again > Scenario: refused, the store read-only, nothing written (@START-31a @e2e)
- Rule: Finished, run again > Scenario: run again, the store made writable, and it finishes (@START-31b @e2e @fails-sqlite)
- Rule: Finished, run again > Scenario: run again, the plans folder made writable, and the plan's written (@START-32 @e2e)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario: started, its branch from its parent's (@START-33 @e2e)
- Rule: A purpose subslice, started with no plan (slice-003a2a, Design 6) > Scenario: started, its branch there already, switched to (@START-38 @e2e)

**`docs/dalbo/features/slices.feature`**

- Rule: Started, its branch read from git > Scenario: its branch made with the plan as written (@SLICES-04 @e2e)
- Rule: Started, its branch read from git > Scenario: its branch not made (@SLICES-05 @e2e)
- Rule: Started, its branch read from git > Scenario: its branch made, with no commit of its own (@SLICES-06 @e2e)
- Rule: Started, its branch read from git > Scenario: its plan changed since the start (@SLICES-07 @e2e)
- Rule: Started, its branch read from git > Scenario: its branch not made, the plan not in the working copy (@SLICES-08 @e2e)
- Rule: Started, its branch read from git > Scenario: the branch's first commit doesn't add the plan (@SLICES-09 @e2e)
- Rule: Started, its branch read from git > Scenario: a part merged into its parent's branch (@SLICES-10 @e2e)
- Rule: Started, its branch read from git > Scenario: a slice at the top merged into main (@SLICES-11 @e2e)
- Rule: Started, its branch read from git > Scenario: the branch it started on is gone (@SLICES-12 @e2e)
- Rule: Started, its branch read from git > Scenario: two starts of one slice (@SLICES-14 @e2e)

## Property, by name (85)

**`packages/dalbo/tests/property/classifierAccounts.test.ts`**

- P4: the classifier accounts for every old row (slice-003a2a, migration.md 2) > every old row named in what it became; nothing made twice or from nothing

**`packages/dalbo/tests/property/configReadBack.test.ts`**

- P1, a config read back as written (property) > reads every generated config back equal
- P1, a config read back as written (property) > reads back equal each config written as init writes it, to a file
- P1, a config read back as written (property) > refuses each with one field broken, in dalbo's words, its repo still said
- P1, the trio's parity entry (slice-003a3, property) > refuses a parity entry that leaves a store out, naming it (slice-003a3, Design 6)

**`packages/dalbo/tests/property/importRoundTrip.test.ts`**

- facts import, then facts export, gives back the zip (done-when 2) > on sqlite, for every seed
- facts import, then facts export, gives back the zip (done-when 2) > on evolu, for every seed
- facts import, then facts export, gives back the zip (done-when 2) > on parity, for every seed

**`packages/dalbo/tests/property/json/jsonListsBack.test.ts`**

- P1, a fact kept in a JSON store lists back the same (property) > every kind, any author: the same rows under the same ids, each line canonical

**`packages/dalbo/tests/property/json/pagesMade.test.ts`**

- P-PAGES: the pages made at once are each as it's made alone (property) > every page, the same text, in byte order; none made that a row touches and puts nothing on
- P-PAGES: the pages made at once are each as it's made alone (property) > no rows, no pages

**`packages/dalbo/tests/property/json/renderShares.test.ts`**

- P-RENDER: a render that shares its lock (property) > every page right or named stale, never from fewer rows; whoever waits let in; a newer store left
- P-RENDER: a render that shares its lock (property) > a checkpoint whose store is made newer at any moment its lock is free: refused as an open is, nothing staged

**`packages/dalbo/tests/property/parityLooks.test.ts`**

- P-ORDER: in any order, a list is given, or says what's truly missing, and ends

**`packages/dalbo/tests/property/pendingKept.test.ts`**

- P-PENDING: nothing waiting is lost (slice-033a, case 14) > whatever order the runs go in, and wherever one is stopped
- P-PENDING: nothing waiting is lost (slice-033a, case 14) > a seed gives one order: the same runs end the same

**`packages/dalbo/tests/property/readerFollowsOptique.test.ts`**

- the reader follows Optique (slice-012b, Design 1) > slice add: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > slice assign: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > slice set: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > slice start: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > slices: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > facts copy: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > facts migrate: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > facts export: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > facts import: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > pages render: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > records checkpoint: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > label: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > sliks tx: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > sliks rx: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > sliks owed: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > sliks receipts: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > sliks: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > inbox: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > status: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > poll: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > init: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > relay: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > usage: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > cmd: each word's part is the trace's, and both readings read back
- the reader follows Optique (slice-012b, Design 1) > help: each word's part is the trace's, and both readings read back

**`packages/dalbo/tests/property/rebuildKeepsFacts.test.ts`**

- P3: a version-1 store rebuilt keeps every row (slice-003a2a, migration.md) > every read gives the rows written, and each old store is aside, whole

**`packages/dalbo/tests/property/resolvedReadsBack.test.ts`**

- resolvedToCommand reads back (slice-013a, chosen 4) > gives slice set's options again, from its resolved form
- resolvedToCommand reads back (slice-013a, chosen 4) > gives slice add's options again, from its resolved form

**`packages/dalbo/tests/property/secrets/generated.test.ts`**

- slice-022c, Design 1: a relay address, made from its shape > is never kept at or past its threshold, and kept whole below it, its neighbours kept
- slice-022c, Design 1: a login, made from its shape > is never kept at or past its threshold, and kept whole below it, its neighbours kept
- slice-022c, Design 1: a private key, made from its shape > is never kept at or past its threshold, and kept whole below it, its neighbours kept
- slice-022c, Design 1: a token, made from its shape > is never kept at or past its threshold, and kept whole below it, its neighbours kept
- slice-022c, Design 1: a named secret, made from its shape > is never kept at or past its threshold, and kept whole below it, its neighbours kept
- slice-022c, Design 1: near-misses and several at once > keeps a near-miss among ordinary words whole
- slice-022c, Design 1: near-misses and several at once > keeps none of two or three secrets in a line
- slice-022c, Design 1: near-misses and several at once > keeps none of a token or relay against a closing quote or backtick

**`packages/dalbo/tests/property/secrets/scrubKeeps.test.ts`**

- slice-012a, V4: nothing that isn't a secret is taken > a line of dalbo's ids, hashes, branches and paths, as a command's value it read, by scrubWords
- slice-012a, V4: nothing that isn't a secret is taken > the same, as free text, by scrubText
- slice-012a, V4: nothing that isn't a secret is taken > each of them alone, both ways

**`packages/dalbo/tests/property/secrets/scrubLeaks.test.ts`**

- slice-012a, V2: no secret is kept (cl-rv1's property test) > in a command's words, read or not, at any place, by scrubWords
- slice-012a, V2: no secret is kept (cl-rv1's property test) > in a block's line, by scrubWords
- slice-012a, V2: no secret is kept (cl-rv1's property test) > anywhere in free text, by scrubText

**`packages/dalbo/tests/property/secrets/scrubPlaces.test.ts`**

- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > slice add: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > slice assign: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > slice set: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > slice start: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > slices: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > facts copy: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > facts migrate: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > facts export: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > facts import: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > pages render: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > records checkpoint: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > label: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > sliks tx: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > sliks rx: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > sliks owed: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > sliks receipts: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > sliks: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > inbox: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > status: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > poll: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > init: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > relay: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > usage: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > cmd: no option's value keeps a secret
- slice-012a, V2's place: a secret as any option's value, in a command not read (A5) > help: no option's value keeps a secret

**`packages/dalbo/tests/property/txNumbers.test.ts`**

- TX-05: sliks tx's numbers under sends at once (slice-012d) > on SQLite and the JSON store: each writer's numbers 1 to its count
- TX-05: sliks tx's numbers under sends at once (slice-012d) > on the trio, once: each writer's numbers 1 to its count
