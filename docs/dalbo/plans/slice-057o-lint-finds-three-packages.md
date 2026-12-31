# slice-057o: the lint's finds in version-control-git, store-tests and lint are cleared

Branch `slice-057o-lint-finds-three-packages`. Decided by devalbo.

Affects: `packages/version-control-git`, `packages/store-tests` and `packages/lint`, their source and tests; `lint-counts.approved.json`; and, if devalbo says so, what the lint allows

**State: approved by devalbo,** 2026-12-30T22:29:28.781Z, "yes". By cl-albo1. slice-057o, `-ZTQXLkg`, a subslice of slice-057. Counted at slice-057i's head, `348b0cc38`. It starts from slice-057n's hand-off, and joins the same candidate.

## Why this slice

Three packages have 20 of the lint's finds or fewer. At 0, a package can't quietly gain one.

## Interview

- devalbo, 2026-12-30T21:53:50.889Z, to cl-ops1: "for lint violations, create another slice or subslice to get any package with 20 or less as of just now down to zero".
- devalbo, 21:53:13.846Z, to cl-ops1: "if a clanker gets confused or unsure, batch up the questions and bring them to my attention".
- devalbo, 21:54:07.627Z, to cl-ops1: "the bfg monorepo should have a similar style guide to this repo".
- devalbo, 21:55:15.235Z, to cl-ops1, of slice-057n and this one: "these slices should probably be done back to back by the same clanker and reviewed by different clankers".
- devalbo, 22:04Z, to cl-albo1: "do you need to plan all these fixes or should you let the implementer make some of the decisions?"

- devalbo, 2026-12-31T01:35:06.490Z, to cl-ops1, asked "Can 057o also fix one weak test in `store-tests`?": "2 - ok".
- devalbo, 2026-12-31T03:26:17.503Z, to cl-ops1, of cl-rv1's ask 10, leaving the six throws in `version-control-git` for a slice of their own: "no". Of ask 12, `TaskRunner` giving back why it couldn't be asked: "yes". Of ask 11, the two shared calls let by: "are there other ways to do this?"
- devalbo, 2026-12-31T03:30:00.877Z, to cl-ops1, asked again with seven other ways tried: "yes"; and "i thought we were getting low lint count packages down to 0".

## Goal

These three packages have nothing the lint's design rules flag, and the code is better for it.

## Done when

- [ ] **`lint-counts.approved.json` has no row for the three,** or one that devalbo has said may stay, with their words and why. Today's:

  | The package           | The rule                                                   | Finds |
  | --------------------- | ---------------------------------------------------------- | ----- |
  | `version-control-git` | `no-throw`, source                                         | 6     |
  | `store-tests`         | `require-hook`, tests                                      | 8     |
  | `lint`                | `no-defaults`                                              | 6     |
  | `lint`                | `no-child-process`, tests                                  | 5     |
  | `lint`                | `no-throw`, source                                         | 3     |
  | `lint`                | `no-template-curly-in-string`, tests                       | 2     |
  | `lint`                | `max-dependencies`, 1; `prefer-string-starts-ends-with`, 1 | 2     |

- [x] **Each one that went is really gone:** none is hidden by a comment that isn't true, a file moved to where a rule doesn't look, or a rule that lets more by without devalbo's word.
- [x] What the packages do is as it was: every test there was is there and passes, but where the hand-off says why one changed.
- [x] No count of any other list has risen.
- [x] **C-KEEPING-04 is mended** (added by devalbo, 2026-12-31T01:35:06.490Z). On the JSON store it proves nothing: its bad row has a bad id, which
      something else refuses anyway. With a bad name in place of the bad id, it fails on all three stores when the check of a kept row is taken out,
      and passes on the right code. The fault is planted again on each store. From
      `docs/dalbo/system-of-record/slices/slice-062d/store-tests-questioned.by-cl-vk7.md` on `records`, "What it comes to", 2.

## Design and contracts

### The subslices

This is one. The builder of slice-057n, and a reviewer who is neither the builder nor slice-057n's.

### What it rests on

Nothing outside our own code.

### The design

1. **How each is cleared is the builder's to decide,** with the code open and the checks running.
2. **What isn't the builder's: a find that stays, a rule or its options changed, and a contract that comes to mean something else.** Each is a question for devalbo.
3. **A question doesn't stop the work.** It's written down with its file, the choices, what each would do to the code, and which one the builder would take; and the builder goes on with the rest. They go to cl-ops1 together, who brings them to devalbo once, with slice-057n's where both are ready.
4. **The hand-off says, for each rule, what was done and why it isn't hiding.** What would hold elsewhere goes to cl-albo1 for the style guide.

### Leads, to use or drop

Seen while the count was read, and none of them tried:

- **The six throws in `version-control-git` are likeliest to need a question.** Most are errors with a class of their own, which slice-066's contract says are thrown. So it's to give the failure back as a value, which changes that contract and every caller; or devalbo adds those classes to the ones that may be thrown, `loud` in `ownPlugins.ts`; or they stay.
- **`store-tests`' eight** look like five `vi.setConfig`s, a `kindsContract(…)`, a `setWorldConstructor` and an `After`, at a file's top. The last two may be let by already, in dalbo's steps.
- **`lint`'s three throws:** a true `// can't happen: <why>` or `// fails loudly: <why>` right above one passes, by the package's README.
- **Programs started in `lint`'s tests:** the rule lets a package's `bin/` start them, and hand them in.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the files the count names, and their callers. **Takes out:** the three packages' rows.
- **Crosses:** slice-057n, in `lint`.
- **The guide's pages, and their words:** none before the build; what the hand-off gives, by Design 4.

## Implementation steps

The builder's to choose, a package at a time.

## Validation

- `pnpm lists:today`, and the list read: no row for the three.
- Where a test's way of saying something changed, a planted fault it fails on.
- The hand-off's checks, by the guide's merging 1.
- **The reviewer reads each one that went for hiding,** and each `can't happen` and `fails loudly` for whether it's true.

## Timings

None asked.

## Verification record

| Step                         | Commit      | Verified by         | Came back                                                                                                                       |
| ---------------------------- | ----------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 1: `lint`'s 17, C-KEEPING-04 | `ba9487d71` | cl-rv1, its builder | static checks 57; `quick` 9141 units, 36 scenarios; `lint` 117 and `store-tests` 515 integration tests; 9 planted faults caught |
| 2: asks 11 and 12            | `ff7b76f1f` | cl-rv1, its builder | static checks 57; `lint`'s 1443 unit tests at 100% and its 118 integration tests; 10 planted faults caught                      |

## What went differently from the plan, and why

- **6 finds are left, of 32:** the throws in `version-control-git`. devalbo said no to leaving them for later, so they go in this slice, once cl-albo1's contract for giving a failure back is approved.
- **`TaskRunner.tasksIn` gives an answer now,** each package's tasks or why it couldn't say, and its caller has no `catch`. An answer that isn't moon's as it's known is one that couldn't say, too. What's printed is as it was.
- **`factStoreContract` and `kindsContract` are the rule's own setting** (`bfgBase.ts`), and not among the finds for later, which wait for a style to be settled. Names let by for later took the place of a rule's own; they're added to them now. `facts`, `store-json`, `store-sqlite` and `store-evolu` lose their rows for this rule too.
- **A `fails loudly` comment clears no throw,** though the leads say so: `throw-fails-loudly` is held at none, so one that has it fails there.
- **`lint` has a new file, `bin/programRun.ts`,** the one way its tests start a program, and `checkerRun.ts` starts its own by it.
- **C-KEEPING-04's bad name is one character too long, not empty:** SQLite refuses an empty one by itself, so there the test would have proved nothing.
- **`prefer-string-starts-ends-with` has come to none everywhere,** so it's held there (`atNone.ts`).

## Closeout

## Retro

## Review

## The story so far

- **2026-12-30 (UTC):** asked for by devalbo, through cl-ops1 (1671, 1672), added, and planned.
- **2026-12-30T22:29:28.781Z:** approved by devalbo, and given to cl-ops1's build queue.
- **2026-12-31:** its build started, by cl-rv1; C-KEEPING-04 added by devalbo, 01:35:06.490Z (cl-ops1/1695).
- **2026-12-31:** handed off to cl-vk7 at `fbf246910`; then slice-057n's reviewed head and the candidate merged in, and asks 11 and 12 built.
- **Next:** cl-vk7's review, and cl-albo1's contract for the six throws.
