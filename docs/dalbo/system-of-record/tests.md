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

| Daily      | `main`    | Unit | Integration | E2e | Property | All |
| ---------- | --------- | ---- | ----------- | --- | -------- | --- |
| 2026-12-13 | `985df99` | 354  | 93          | 23  | 0        | 470 |

Unit: dalbo 299, brands 55. Integration: `bin.test.ts` 7, scenarios 86. The first count, so every
test is new since the last daily (2026-12-12 counted no kinds; dalbo had 142 tests on `main` then).

## Integration, by name (93)

**`docs/dalbo/features/common.feature`**

- Rule: Help > Scenario: help on an older Node (@ALL-05)
- Rule: Help > Scenario: help (@ALL-06)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: DALBO_AUTHOR names who writes (@ALL-02a)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: DALBO_AUTHOR names who reads (@ALL-02b)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: --author over DALBO_AUTHOR, kept in what it suggests (@ALL-11)
- Rule: The author, from --author or DALBO_AUTHOR > Scenario: a suggestion after DALBO_AUTHOR named the author, without --author (@ALL-13)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: the timings, each store's apart (@ALL-18)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: SQLite alone (@ALL-15a)
- Rule: The stores, both unless DALBO_STORE picks one > Scenario: Evolu alone (@ALL-15b)
- Rule: Refused, nothing written > Scenario Outline: refused: a write with no author (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a read with no author (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a value that isn't one of a list (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a value that breaks its rule (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a DALBO_AUTHOR that isn't an agent (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a DALBO_STORE it can't read (@refusals)
- Rule: Refused, nothing written > Scenario: run outside the repo (@ALL-03)
- Rule: Refused, nothing written > Scenario: a Node older than the repo's .nvmrc asks for (@ALL-04)
- Rule: Refused, nothing written > Scenario: a command dalbo doesn't have (@ALL-07)
- Rule: Refused, nothing written > Scenario: --store given (@ALL-17)
- Rule: Refused, what one store took kept > Scenario: Evolu refuses a write SQLite took (@ALL-09a)
- Rule: Refused, what one store took kept > Scenario: SQLite refuses a write (@ALL-09b)
- Rule: Refused, what one store took kept > Scenario: run again, as SQLite's refusal says (@ALL-09c @fails)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slices (@ALL-14)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slice add (@ALL-14)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slice set (@ALL-14)
- Rule: Refused while the stores differ > Scenario Outline: refused while the stores differ: slice assign (@ALL-14)
- Rule: Refused while the stores differ > Scenario: another author's gap, theirs to copy (@ALL-14e)
- Rule: Refused while the stores differ > Scenario: one fact under two authors (@ALL-14f)
- Rule: Refused while the stores differ > Scenario: the stores started again (@ALL-14g)
- Rule: Nothing new, nothing written > Scenario: a command that sets nothing new (SET-09) (@ALL-10)

**`docs/dalbo/features/facts-copy.feature`**

- Rule: Copied, each fact as its own author > Scenario: a fact in Evolu alone, copied to SQLite (@COPY-02)
- Rule: Copied, each fact as its own author > Scenario: the running author's fact in SQLite alone, copied to their Evolu database (@COPY-03a)
- Rule: Copied, each fact as its own author > Scenario: another author's fact in SQLite alone, copied by them (@COPY-03b)
- Rule: Copied, each fact as its own author > Scenario Outline: after a copy, every store lists the same: parity (@COPY-06)
- Rule: Copied, each fact as its own author > Scenario Outline: after a copy, every store lists the same: sqlite (@COPY-06)
- Rule: Copied, each fact as its own author > Scenario Outline: after a copy, every store lists the same: evolu (@COPY-06)
- Rule: Nothing to copy > Scenario: the stores agree (@COPY-01)
- Rule: Left for whoever can copy it, nothing written > Scenario: another author's fact in SQLite alone (@COPY-04)
- Rule: Left for whoever can copy it, nothing written > Scenario: a fact with no author in SQLite alone (@COPY-05)
- Rule: Refused, nothing written > Scenario: no author (ALL-01) (@COPY-07)

**`docs/dalbo/features/slice-add.feature`**

- Rule: Added, with the next id > Scenario: a name and an author, no slices yet (@ADD-01)
- Rule: Added, with the next id > Scenario: another at the top (@ADD-02)
- Rule: Added, with the next id > Scenario: the first part under a parent (@ADD-03a)
- Rule: Added, with the next id > Scenario: the next part under the same parent (@ADD-03b)
- Rule: Added, with the next id > Scenario: with a plan's path (@ADD-07)
- Rule: Refused, nothing written > Scenario Outline: refused: under a slice not added (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: no author (ALL-01) (@refusals)
- Rule: Refused, nothing written > Scenario: under a slice with every child id taken (@ADD-05)

**`docs/dalbo/features/slice-assign.feature`**

- Rule: Assigned > Scenario: the agent after the slice (@ASSIGN-01)
- Rule: Assigned > Scenario: the agent as --owner, with a note (@ASSIGN-02)
- Rule: Refused, nothing written > Scenario Outline: refused: no agent (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: the agent both ways (@refusals)
- Rule: Refused, nothing written > Scenario Outline: refused: a slice not added (@refusals)

**`docs/dalbo/features/slice-set.feature`**

- Rule: Set > Scenario: a move the lifecycle allows (@SET-01)
- Rule: Set > Scenario: the owner alone (@SET-02a)
- Rule: Set > Scenario: a note alone (@SET-02b)
- Rule: Set > Scenario: back to planned from building (@SET-04a)
- Rule: Set > Scenario: back to backlog from dropped (@SET-04b)
- Rule: Set, and warned about > Scenario: a landing from backlog (@SET-03a)
- Rule: Set, and warned about > Scenario: a landing from planned (@SET-03b)
- Rule: Nothing new, nothing written > Scenario: the state it's in already (@SET-09)
- Rule: Refused, nothing written > Scenario: nothing given (@SET-05)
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

**`docs/dalbo/features/slices.feature`**

- Rule: Listed > Scenario: no slices (@SLICES-01)
- Rule: Listed > Scenario: slices, some parts (@SLICES-02)
- Rule: Listed > Scenario: of a state (@SLICES-03a)
- Rule: Listed > Scenario: of an owner (@SLICES-03b)
- Rule: Listed > Scenario: a slice landed or dropped (@SLICES-13)

**`packages/dalbo/tests/integration/bin.test.ts`**

- bin/dalbo.ts > prints its usage for help and exits 0; exits 2 for a command it doesn't know
- bin/dalbo.ts > keeps stderr clean when the shell running the tests sets FORCE_COLOR
- bin/dalbo.ts: validation's commands > runs validation's commands, writing both stores and reading each
- bin/dalbo.ts: its own timings > prints them on stderr after the output, with DALBO_TIMINGS, the output unchanged
- bin/dalbo.ts: refusals > refuses what validation expects it to, on stdout, with exit code 2
- bin/dalbo.ts: stores that differ (slice-002a2, Design 1) > refuses every command once a fact is in SQLite alone, naming it and facts copy
- bin/dalbo.ts: facts copy (slice-002a2, Design 5) > copies what each store is missing, another author's Evolu fact too, and parity holds

## E2e, by name (23)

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

## Property

None yet.
