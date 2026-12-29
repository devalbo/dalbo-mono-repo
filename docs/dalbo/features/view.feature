@command:view @command:view-roadmap
Feature: dalbo view

  ```text
  dalbo view
  dalbo view roadmap [short|full|plan] [--owner <agent>] [--state <state>] [--all] [--format table|markdown] [--show-grid] [--author <agent>]
  ```

  **Designed by slice-039.** Its scenarios were written before it by cl-rv1, from its design alone, and read by cl-vk7.

  A view is one question answered from the facts. `roadmap` is every open slice, in an order to read in: what's
  building, what's planned, what has no state, the backlog; in each, the one added first; a slice's open parts under it.
  A column dalbo can't fill yet says `not built` in every row, and under the table what brings it. `-` is dalbo knowing
  there's nothing. It reads the rows alone, asks git nothing and writes nothing. [Every command](common.feature) holds
  too.

  The slices that bring a column are dalbo's own, known by their rows' ids: none is in a scenario's store, so each is
  printed by its name alone. ROAD-04, a unit test, has them landed and dropped.

  Three flavors, a word after the view's name: `short`, what's meant when none is given, is what's being built, and what
  has an owner and isn't in the backlog; `full` is every open slice and every column; `plan` is the order, which no row
  has yet. All but ROAD-07 and ROAD-08 are of `full`.

  Background:
    Given the store is the set's

  Rule: The open slices, in an order to read in

    @slice:039 @test-id:ROAD-01a @store-setup:each
    Scenario: each with its state, its owner, its open parts and its name
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-002  | second |           |
        | slice-002a | a part | slice-002 |
        | slice-002b | ended  | slice-002 |
        | slice-003  | third  |           |
        | slice-004  | fourth |           |
      And slice-001 is backlog
      And slice-002 is building
      And slice-003 is planned
      And slice-002b is landed-on-parent
      And slice-002 is assigned to cl-albo1
      And slice-002a is assigned to cl-rv1
      And slice-004 is assigned to cl-rv1
      When I run "pnpm dalbo view roadmap full --author devalbo"
      Then it prints:
        """
        SLICE         STATE     OWNER     PARTS   WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-002     building  cl-albo1  1 open  not built  not built  not built  not built  not built     second
          slice-002a  -         cl-rv1    -       not built  not built  not built  not built  not built     a part
        slice-003     planned   -         -       not built  not built  not built  not built  not built     third
        slice-004     -         cl-rv1    -       not built  not built  not built  not built  not built     fourth
        slice-001     backlog   -         -       not built  not built  not built  not built  not built     first

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

    @slice:039 @test-id:ROAD-01b
    Scenario: one that has ended isn't there, and a slice says when all its parts have
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-002  | second |           |
        | slice-003  | third  |           |
        | slice-003a | a part | slice-003 |
      And slice-001 is landed-on-main
      And slice-002 is dropped
      And slice-003a is landed-on-parent
      When I run "pnpm dalbo view roadmap full --author devalbo"
      Then it prints:
        """
        SLICE      STATE  OWNER  PARTS      WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-003  -      -      all ended  not built  not built  not built  not built  not built     third

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

    @slice:039 @test-id:ROAD-01c
    Scenario: --all: those that have ended too, after the open ones
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-002  | second |           |
        | slice-003  | third  |           |
        | slice-003a | a part | slice-003 |
      And slice-001 is landed-on-main
      And slice-002 is dropped
      And slice-003a is landed-on-parent
      When I run "pnpm dalbo view roadmap full --all --author devalbo"
      Then it prints:
        """
        SLICE         STATE             OWNER  PARTS      WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-003     -                 -      all ended  not built  not built  not built  not built  not built     third
          slice-003a  landed-on-parent  -      -          not built  not built  not built  not built  not built     a part
        slice-001     landed-on-main    -      -          not built  not built  not built  not built  not built     first
        slice-002     dropped           -      -          not built  not built  not built  not built  not built     second

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

    @slice:039 @test-id:ROAD-01d
    Scenario: built in halves: the slice is there, and its halves aren't counted
      Given these slices have been added:
        | slice                    | name  | parent    |
        | slice-001                | first |           |
        | slice-001.implementation | built | slice-001 |
        | slice-001.verification   | tried | slice-001 |
      And slice-001 is building
      When I run "pnpm dalbo view roadmap full --author devalbo"
      Then it prints:
        """
        SLICE      STATE     OWNER  PARTS  WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-001  building  -      -      not built  not built  not built  not built  not built     first

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

    @slice:039 @test-id:ROAD-01l
    Scenario: built in halves, with --all: they're there too, and still aren't counted
      Given these slices have been added:
        | slice | name | parent |
        | slice-001 | first |  |
        | slice-001.implementation | built | slice-001 |
      And slice-001 is building
      When I run "pnpm dalbo view roadmap full --all --author devalbo"
      Then it prints:
        """
        SLICE                       STATE     OWNER  PARTS  WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-001                   building  -      -      not built  not built  not built  not built  not built     first
          slice-001.implementation  -         -      -      not built  not built  not built  not built  not built     built

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

    @slice:039 @test-id:ROAD-01e
    Scenario: no slices
      When I run "pnpm dalbo view roadmap full --author devalbo"
      Then it prints:
        """
        nothing open
        """
      And it exits 0

    @slice:039 @test-id:ROAD-01f
    Scenario: none open
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is landed-on-main
      When I run "pnpm dalbo view roadmap full --author devalbo"
      Then it prints:
        """
        nothing open
        """
      And it exits 0

  Rule: Fewer of them, asked last, of the rows there'd be

    @slice:039 @test-id:ROAD-01g
    Scenario: of an owner: a part whose parent isn't theirs is at the left
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-002  | second |           |
        | slice-002a | a part | slice-002 |
        | slice-003  | third  |           |
        | slice-004  | fourth |           |
      And slice-001 is backlog
      And slice-002 is building
      And slice-003 is planned
      And slice-002 is assigned to cl-albo1
      And slice-002a is assigned to cl-rv1
      And slice-004 is assigned to cl-rv1
      When I run "pnpm dalbo view roadmap full --owner cl-rv1 --author devalbo"
      Then it prints:
        """
        SLICE       STATE  OWNER   PARTS  WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-002a  -      cl-rv1  -      not built  not built  not built  not built  not built     a part
        slice-004   -      cl-rv1  -      not built  not built  not built  not built  not built     fourth

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

    @slice:039 @test-id:ROAD-01h
    Scenario: of an owner: a slice still says how many parts are open, though none is theirs
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-002  | second |           |
        | slice-002a | a part | slice-002 |
        | slice-003  | third  |           |
        | slice-004  | fourth |           |
      And slice-001 is backlog
      And slice-002 is building
      And slice-003 is planned
      And slice-002 is assigned to cl-albo1
      And slice-002a is assigned to cl-rv1
      And slice-004 is assigned to cl-rv1
      When I run "pnpm dalbo view roadmap full --owner cl-albo1 --author devalbo"
      Then it prints:
        """
        SLICE      STATE     OWNER     PARTS   WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-002  building  cl-albo1  1 open  not built  not built  not built  not built  not built     second

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

    @slice:039 @test-id:ROAD-01i
    Scenario: of a state
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-002  | second |           |
        | slice-002a | a part | slice-002 |
        | slice-003  | third  |           |
        | slice-004  | fourth |           |
      And slice-001 is backlog
      And slice-002 is building
      And slice-003 is planned
      And slice-002 is assigned to cl-albo1
      And slice-002a is assigned to cl-rv1
      And slice-004 is assigned to cl-rv1
      When I run "pnpm dalbo view roadmap full --state planned --author devalbo"
      Then it prints:
        """
        SLICE      STATE    OWNER  PARTS  WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-003  planned  -      -      not built  not built  not built  not built  not built     third

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

    @slice:039 @test-id:ROAD-01j
    Scenario: of a state that has ended, with no --all
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-002  | second |           |
        | slice-003  | third  |           |
        | slice-003a | a part | slice-003 |
      And slice-001 is landed-on-main
      And slice-002 is dropped
      And slice-003a is landed-on-parent
      When I run "pnpm dalbo view roadmap full --state landed-on-main --author devalbo"
      Then it prints:
        """
        SLICE      STATE           OWNER  PARTS  WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-001  landed-on-main  -      -      not built  not built  not built  not built  not built     first

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

    @slice:039 @test-id:ROAD-01k
    Scenario: of an owner who has none
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-002  | second |           |
        | slice-002a | a part | slice-002 |
        | slice-003  | third  |           |
        | slice-004  | fourth |           |
      And slice-001 is backlog
      And slice-002 is building
      And slice-003 is planned
      And slice-002 is assigned to cl-albo1
      And slice-002a is assigned to cl-rv1
      And slice-004 is assigned to cl-rv1
      When I run "pnpm dalbo view roadmap full --owner cl-ops1 --author devalbo"
      Then it prints:
        """
        nothing open for that
        """
      And it exits 0

  Rule: What dalbo can't fill is said, in the table and under it

    @slice:039 @test-id:ROAD-03
    Scenario: not built in every row, and what brings each column; a dash for no state and no owner
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
      When I run "pnpm dalbo view roadmap full --author devalbo"
      Then it prints:
        """
        SLICE      STATE  OWNER  PARTS  WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-001  -      -      -      not built  not built  not built  not built  not built     first
        slice-002  -      -      -      not built  not built  not built  not built  not built     second

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

  Rule: The same rows and columns, for a page

    @slice:039 @test-id:ROAD-05
    Scenario: --format markdown, a part set in and a bar in a name escaped
      Given these slices have been added:
        | slice      | name         | parent    |
        | slice-001  | this \| that |           |
        | slice-001a | a part       | slice-001 |
      When I run "pnpm dalbo view roadmap full --format markdown --author devalbo"
      Then it prints:
        """
        | SLICE | STATE | OWNER | PARTS | WAITS FOR | ORDER | APPROVED | BUILT BY | WHAT YOU GET | NAME |
        | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
        | slice-001 | - | - | 1 open | not built | not built | not built | not built | not built | this \| that |
        | ↳ slice-001a | - | - | - | not built | not built | not built | not built | not built | a part |

        not built yet, in dalbo:

        - WAITS FOR: slice-020
        - ORDER: no slice yet: item 101
        - APPROVED: slice-002c
        - BUILT BY: no slice yet: item 101
        - WHAT YOU GET: no slice yet: item 101
        """
      And it exits 0

    @slice:039 @test-id:ROAD-05c
    Scenario: short as markdown
      Given these slices have been added:
        | slice | name |
        | slice-001 | first |
        | slice-002 | second |
      And slice-001 is building
      When I run "pnpm dalbo view roadmap --format markdown --author devalbo"
      Then it prints:
        """
        | SLICE | STATE | NAME |
        | --- | --- | --- |
        | slice-001 | building | first |

        - 1 more open: view roadmap full
        - not built yet: waits for, order, approved, built by, what you get
        """
      And it exits 0

    @slice:039 @test-id:ROAD-05b
    Scenario: --format table is what there is when it's left out
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run "pnpm dalbo view roadmap full --format table --author devalbo"
      Then it prints:
        """
        SLICE      STATE  OWNER  PARTS  WAITS FOR  ORDER      APPROVED   BUILT BY   WHAT YOU GET  NAME
        slice-001  -      -      -      not built  not built  not built  not built  not built     first

        not built yet, in dalbo:
          WAITS FOR     slice-020
          ORDER         no slice yet: item 101
          APPROVED      slice-002c
          BUILT BY      no slice yet: item 101
          WHAT YOU GET  no slice yet: item 101
        """
      And it exits 0

  Rule: Which views there are

    @slice:039 @test-id:ROAD-06
    Scenario: dalbo view alone lists them, a line each
      When I run "pnpm dalbo view --author devalbo"
      Then it prints:
        """
        roadmap    …
        conflicts  …
        questions  …
        clankers   …
        checks     who has this computer's workers now, and who's waiting
        """
      And it exits 0

    @slice:039 @test-id:ROAD-06b
    Scenario: a view nobody has planned
      When I run "pnpm dalbo view weather --author devalbo"
      Then what it prints names weather
      And it exits 2
      And nothing was written

  Rule: How much of it is shown, a word after its name

    @slice:039 @test-id:ROAD-07a @test-phase:quick+
    Scenario: with no flavor: what's being built, and what has an owner outside the backlog
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
        | slice-004 | fourth |
        | slice-005 | fifth  |
      And slice-001 is building
      And slice-002 is planned
      And slice-002 is assigned to cl-albo1
      And slice-003 is backlog
      And slice-003 is assigned to cl-albo1
      And slice-005 is assigned to cl-rv1
      When I run "pnpm dalbo view roadmap --author devalbo"
      Then it prints:
        """
        SLICE      STATE     NAME
        slice-001  building  first
        slice-002  planned   second
        slice-005  -         fifth

        2 more open: view roadmap full
        not built yet: waits for, order, approved, built by, what you get
        """
      And it exits 0

    @slice:039 @test-id:ROAD-07b
    Scenario: short, given, is the same
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
        | slice-004 | fourth |
        | slice-005 | fifth  |
      And slice-001 is building
      And slice-002 is planned
      And slice-002 is assigned to cl-albo1
      And slice-003 is backlog
      And slice-003 is assigned to cl-albo1
      And slice-005 is assigned to cl-rv1
      When I run "pnpm dalbo view roadmap short --author devalbo"
      Then it prints:
        """
        SLICE      STATE     NAME
        slice-001  building  first
        slice-002  planned   second
        slice-005  -         fifth

        2 more open: view roadmap full
        not built yet: waits for, order, approved, built by, what you get
        """
      And it exits 0

    @slice:039 @test-id:ROAD-07c
    Scenario: every open slice in the backlog, or with no owner: how many, and never that nothing is open
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
      And slice-001 is backlog
      And slice-002 is backlog
      And slice-002 is assigned to cl-albo1
      When I run "pnpm dalbo view roadmap --author devalbo"
      Then it prints:
        """
        nothing being built or owned; 3 more open: view roadmap full
        """
      And it exits 0

    @slice:039 @test-id:ROAD-07d
    Scenario: short of the backlog alone: how many of those
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
      And slice-001 is backlog
      And slice-002 is backlog
      And slice-002 is assigned to cl-albo1
      When I run "pnpm dalbo view roadmap --state backlog --author devalbo"
      Then it prints:
        """
        nothing being built or owned; 2 more open: view roadmap full
        """
      And it exits 0

    @slice:039 @test-id:ROAD-07e
    Scenario: short of one owner: how many more of theirs, and nobody else's
      Given these slices have been added:
        | slice     | name   |
        | slice-001 | first  |
        | slice-002 | second |
        | slice-003 | third  |
        | slice-004 | fourth |
        | slice-005 | fifth  |
      And slice-001 is building
      And slice-002 is planned
      And slice-002 is assigned to cl-albo1
      And slice-003 is backlog
      And slice-003 is assigned to cl-albo1
      And slice-005 is assigned to cl-rv1
      When I run "pnpm dalbo view roadmap --owner cl-albo1 --author devalbo"
      Then it prints:
        """
        SLICE      STATE    NAME
        slice-002  planned  second

        1 more open: view roadmap full
        not built yet: waits for, order, approved, built by, what you get
        """
      And it exits 0

    @slice:039 @test-id:ROAD-07f
    Scenario: nothing open at all, and then it says so
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 is dropped
      When I run "pnpm dalbo view roadmap --author devalbo"
      Then it prints:
        """
        nothing open
        """
      And it exits 0

    @slice:039 @test-id:ROAD-07h
    Scenario: short of a state that has ended: those with an owner
      Given these slices have been added:
        | slice | name |
        | slice-001 | first |
        | slice-002 | second |
        | slice-003 | third |
      And slice-001 is assigned to cl-rv1
      And slice-001 is landed-on-main
      And slice-002 is landed-on-main
      When I run "pnpm dalbo view roadmap --state landed-on-main --author devalbo"
      Then it prints:
        """
        SLICE      STATE           NAME
        slice-001  landed-on-main  first

        not built yet: waits for, order, approved, built by, what you get
        """
      And it exits 0

    @slice:039 @test-id:ROAD-07i
    Scenario: short with parts: at the left where its parent isn't shown, under it where it is, and more open counts them
      Given these slices have been added:
        | slice | name | parent |
        | slice-001 | first |  |
        | slice-001a | a part | slice-001 |
        | slice-001b | another | slice-001 |
        | slice-002 | second |  |
        | slice-002a | within | slice-002 |
      And slice-001a is assigned to cl-rv1
      And slice-002 is building
      And slice-002a is assigned to cl-rv1
      When I run "pnpm dalbo view roadmap --author devalbo"
      Then it prints:
        """
        SLICE         STATE     NAME
        slice-002     building  second
          slice-002a  -         within
        slice-001a    -         a part

        2 more open: view roadmap full
        not built yet: waits for, order, approved, built by, what you get
        """
      And it exits 0

    @slice:039 @test-id:ROAD-07j
    Scenario: short of an owner who has none at all
      Given these slices have been added:
        | slice | name |
        | slice-001 | first |
      And slice-001 is building
      When I run "pnpm dalbo view roadmap --owner cl-ops1 --author devalbo"
      Then it prints:
        """
        nothing open for that
        """
      And it exits 0

    @slice:039 @test-id:ROAD-07g
    Scenario: --all goes with full alone
      When I run "pnpm dalbo view roadmap --all --author devalbo"
      Then what it prints names --all
      And it exits 2
      And nothing was written

    @slice:039 @test-id:ROAD-08c
    Scenario: --show-grid draws lines, for a person
      Given these slices have been added:
        | slice | name |
        | slice-001 | first |
        | slice-002 | second |
      And slice-001 is building
      And slice-002 is building
      When I run "pnpm dalbo view roadmap --show-grid --author devalbo"
      Then it prints:
        """
        ┌───────────┬──────────┬────────┐
        │ SLICE     │ STATE    │ NAME   │
        ├───────────┼──────────┼────────┤
        │ slice-001 │ building │ first  │
        ├───────────┼──────────┼────────┤
        │ slice-002 │ building │ second │
        └───────────┴──────────┴────────┘

        not built yet: waits for, order, approved, built by, what you get
        """
      And it exits 0

    @slice:039 @test-id:ROAD-08d
    Scenario: --show-grid is for a table, and not for markdown
      When I run "pnpm dalbo view roadmap --show-grid --format markdown --author devalbo"
      Then what it prints names --show-grid
      And it exits 2
      And nothing was written

    @slice:039 @test-id:ROAD-08a
    Scenario: plan isn't built, and says what brings it
      When I run "pnpm dalbo view roadmap plan --author devalbo"
      Then it prints:
        """
        dalbo: NOT_BUILT: view roadmap plan isn't built yet: no slice yet: item 101
        """
      And it exits 2
      And nothing was written

    @slice:039 @test-id:ROAD-08b
    Scenario: a flavor there isn't
      When I run "pnpm dalbo view roadmap tall --author devalbo"
      Then what it prints names tall
      And it exits 2
      And nothing was written
