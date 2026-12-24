@command:slice-add
Feature: dalbo slice add

  ```text
  dalbo slice add --name "<name>" [--parent <slice>] [--owner <agent>] [--author <agent>]
  ```

  **On `main`:** built by slice-001; the cases here are slice-002a's, which reach `main` when
  slice-002 lands ([where they stand](README.md#where-they-stand)).

  Adds a slice: a `sliceAdded` fact with its name and its parent. Its plan is recorded by its start
  since slice-003a2a, so `--plan` is refused (ADD-07). The id
  is never given: dalbo takes the next by the scheme (`slice-001`, `slice-002`; under `slice-001`,
  `slice-001a`, then `slice-001b`; under `slice-001a`, `slice-001a1`). It's written to both stores.
  [Every command](common.feature) holds too.

  ADD-04 and ADD-05 say what to do on a line of their own since slice-002a1's Design 22 (devalbo,
  2026-12-07: "get them into 2a1").

  Background:
    Given the store is the set's

  Rule: Added, with the next id

    The id follows the slices already there, so each scenario says which are.

    @slice:002a @test-id:ADD-01 @store-setup:each
    Scenario: a name and an author, no slices yet
      When I run:
        """
        pnpm dalbo slice add --name "first" --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001 added … to {{store}}
        """
      And it exits 0
      And the stores hold 1 sliceAdded facts

    @slice:002a @test-id:ADD-02
    Scenario: another at the top
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        pnpm dalbo slice add --name "second" --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-002 added … to {{store}}
        """
      And it exits 0

    @slice:002a @test-id:ADD-03a
    Scenario: the first part under a parent
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        pnpm dalbo slice add --name "a part" --parent slice-001 --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001a added … to {{store}}
        """
      And it exits 0

    @slice:002a @test-id:ADD-03b
    Scenario: the next part under the same parent
      Given these slices have been added:
        | slice      | name   | parent    |
        | slice-001  | first  |           |
        | slice-001a | a part | slice-001 |
      When I run:
        """
        pnpm dalbo slice add --name "another" --parent slice-001 --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001b added … to {{store}}
        """
      And it exits 0

  Rule: Refused, nothing written

    A slice that can't be placed, or a write that doesn't say who, adds nothing.

    # sliceAdd.test.ts holds ADD-04 too.
    Scenario Outline: refused: <case>
      When I run:
        """
        <command>
        """
      Then it prints:
        """
        dalbo: <says>
          <todo>
        """
      And it exits 2
      And nothing was written

      Examples:
        | id     | case                    | command                                                                  | says                                                 | todo                                                       |
        | ADD-04 | under a slice not added | pnpm dalbo slice add --name "a part" --parent slice-009 --author devalbo | SLICE_NOT_FOUND: no slice slice-009 to be the parent | add it first, or leave out --parent for a slice at the top |
        | ADD-06 | no author (ALL-01)      | pnpm dalbo slice add --name "first"                                      | AUTHOR_REQUIRED: no author: neither --author nor DALBO_AUTHOR names one | set DALBO_AUTHOR for this shell: export DALBO_AUTHOR=<you> |

    # slice-003a2a takes the plan out of slice add: the slice's start records it (sliceAdd.test.ts
    # holds it too).
    @slice:002a @test-id:ADD-07
    Scenario: with a plan's path
      When I run:
        """
        pnpm dalbo slice add --name "first" --plan docs/dalbo/plans/slice-001-first.md --author devalbo
        """
      Then it prints:
        """
        dalbo: VALUE_INVALID: --plan is taken out: a slice's plan, docs/dalbo/plans/slice-001-first.md, is recorded by its start
          add it without --plan, then start it: pnpm dalbo slice start <slice> --plan-from docs/dalbo/plans/slice-001-first.md
        """
      And it exits 2
      And nothing was written

    # sliceAdd.test.ts holds it too.
    @slice:002a @test-id:ADD-05
    Scenario: under a slice with every child id taken
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      And slice-001 has every child id taken
      When I run:
        """
        pnpm dalbo slice add --name "one more" --parent slice-001 --author devalbo
        """
      Then it prints:
        """
        dalbo: SLICE_INVALID: … has all its children already
          add it at the top, or under another slice with --parent
        """
      And it exits 2
      And nothing was written


  Rule: Added and assigned in one write (slice-012c, item 160)

    `--owner` writes the slice's owner with it, as `slice assign` would after: one write, so both are
    kept or neither (devalbo, 2026-12-20: "Ride in 012c"). The owner is read as `slice assign` reads
    one.

    @slice:012c @test-id:ADD-18 @test-phase:quick+
    Scenario: a slice and its owner
      When I run:
        """
        pnpm dalbo slice add --name "first" --owner cl-vk7 --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001 added … to {{store}}
        dalbo: slice-001 assigned … to {{store}}
        """
      And it exits 0
      And the stores hold 1 sliceAdded facts
      And the stores hold 1 sliceOwnerSet facts
      And slices lists:
        """
        slice-001  -  cl-vk7  first
        """

    @slice:012c @test-id:ADD-19
    Scenario: an owner that isn't an agent, refused, and no slice added
      When I run:
        """
        pnpm dalbo slice add --name "first" --owner "Not An Agent" --author devalbo
        """
      Then it prints:
        """
        dalbo: VALUE_INVALID: --owner: Not An Agent can't be read as AGENT
          an agent is lowercase letters, digits and dashes
        """
      And it exits 2
      And nothing was written

  Rule: A purpose subslice (slice-003a2a, Design 6)

    `--purpose implementation|verification|reconciliation`, only with `--parent`: the subslice its
    builder, verifier or reconciler writes its part of the plan on, one of each under a slice. Named
    from its parent when `--name` is left out (cl-rv1's verification of slice-003a2a, V20; built at
    its part 6).

    @slice:003a2 @test-id:ADD-08
    Scenario: named from its parent
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        pnpm dalbo slice add --purpose verification --parent slice-001 --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001.verification … to {{store}}
        """
      And it exits 0
      And slices lists:
        """
        slice-001  -  -  first
          slice-001.verification  -  -  verification: first  part of slice-001
        """

    @slice:003a2 @test-id:ADD-09
    Scenario: given a name
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        pnpm dalbo slice add --purpose implementation --parent slice-001 --name "the build" --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001.implementation … to {{store}}
        """
      And it exits 0

    # A purpose subslice's first child: `.a`, with a dot, then levels as any slice's (cl-albo1 msg 182;
    # devalbo: "sounds good").
    @slice:003a2 @test-id:ADD-14
    Scenario: the first part under a purpose subslice
      Given these slices have been added:
        | slice                  | name                | parent    |
        | slice-001              | first               |           |
        | slice-001.verification | verification: first | slice-001 |
      When I run:
        """
        pnpm dalbo slice add --name "a check" --parent slice-001.verification --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001.verification.a … to {{store}}
        """
      And it exits 0

    Scenario Outline: a purpose refused: <case>
      Given these slices have been added:
        | slice                  | name                | parent    |
        | slice-001              | first               |           |
        | slice-001.verification | verification: first | slice-001 |
      When I run:
        """
        <command>
        """
      Then it prints:
        """
        dalbo: …
          …
        """
      And it exits 2
      And nothing was written

      Examples:
        | id     | case                  | command                                                                                  |
        | ADD-10 | with no parent        | pnpm dalbo slice add --purpose verification --name "checks" --author devalbo             |
        | ADD-11 | under a slice not added | pnpm dalbo slice add --purpose verification --parent slice-009 --author devalbo        |
        | ADD-12 | under a purpose       | pnpm dalbo slice add --purpose implementation --parent slice-001.verification --author devalbo |
        | ADD-13 | that purpose there    | pnpm dalbo slice add --purpose verification --parent slice-001 --author devalbo          |

  Rule: Added with its owner, both or neither (slice-012c, item 160)

    `--owner` assigns the slice as it's added, in one write; an owner `slice assign` would refuse is refused here, and no
    slice is added. Written from slice-012c's design by its verifier.

    @slice:012c @test-id:ADD-15
    Scenario: a slice and its owner in one write
      When I run:
        """
        pnpm dalbo slice add --name "first" --owner cl-vk7 --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001 added … to {{store}}
        dalbo: slice-001 assigned … to {{store}}
        """
      And it exits 0
      And the stores hold 1 sliceAdded facts
      And the stores hold 1 sliceOwnerSet facts
      And slices lists:
        """
        slice-001  -  cl-vk7  first
        """

    @slice:012c @test-id:ADD-16
    Scenario: a purpose subslice and its owner in one write
      Given these slices have been added:
        | slice     | name  |
        | slice-001 | first |
      When I run:
        """
        pnpm dalbo slice add --purpose verification --parent slice-001 --owner cl-rv1 --author devalbo
        """
      Then it prints:
        """
        dalbo: slice-001.verification added … to {{store}}
        dalbo: slice-001.verification assigned … to {{store}}
        """
      And it exits 0
      And the stores hold 1 sliceOwnerSet facts
      And slices lists:
        """
        slice-001  -  -  first
          slice-001.verification  -  cl-rv1  verification: first  part of slice-001
        """

    @slice:012c @test-id:ADD-17
    Scenario: an owner that can't be one: no slice added
      When I run:
        """
        pnpm dalbo slice add --name "first" --owner "not an agent" --author devalbo
        """
      Then it prints:
        """
        dalbo: VALUE_INVALID: --owner: not an agent can't be read as AGENT
          an agent is lowercase letters, digits and dashes
        """
      And it exits 2
      And nothing was written
