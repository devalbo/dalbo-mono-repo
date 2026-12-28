# slice-023k: what a check finds can go in a bucket, counted for later

Branch `slice-023k-bucket`. Decided by devalbo.

Affects: `packages/lint`: `src/codeSmells/bucket/`, new, `lintRatchet/`, `check.ts` and `command.ts` there, `src/lintCounts/`, a bin, the README; `lint-counts.approved.json`, `code-smells.approved.json`; the root's `package.json`

**State: approved by devalbo, the third version,** 2026-12-27 (UTC), by cl-albo1: the first, which cl-rp1 (729) and cl-ops1 (869) said yes to, with what rode, read against `main` at `6e0ce49cd105ac777d863c486d7b90b274a9fe69`. Its definition of done is agreed by devalbo. slice-023k, `HL864iVe`.

## Why this slice

Four lint rules of slice-023b1's list count every `Given`, `When` and `Then`, each `expect` inside one, and each message given to `expect`. A count can only go down, so a slice that adds a scenario step fails its check for adding it.

## Interview

- devalbo, 2026-12-27, to cl-rp1, of its ask 47: "i think gherkin/features/steps haven't really been considered for these rules before, so i'm OK with considering them differently... i don't want typescript code styles to really be different, but i think the patterns you've listed make sense".
- devalbo, right after: "but don't turn the rules off, just put them into a different bucket for later analysis".
- devalbo, the same day, to [the definition of done](idea.md), shown as five points: "yes".

- devalbo, the same day, asked whether a rule test's `tester.run` may go in too: "should we come up with a specific syntax that wraps tester.run to avoid this situation?", and of the form that needs no bucket, "yes, let's use this". So it isn't in.

## Goal

A find that hasn't been judged yet is seen and counted, and stops nobody.

## Done when

- [x] A new `Given`, `When` or `Then`, an `expect` in one, or a message given to `expect`, passes `pnpm check`, and the bucket goes up, by each rule that counts it: a `Given` is two.
      _Shown by:_ a `Given` added by hand to `packages/dalbo/tests/integration/steps/steps.ts`: `lint-counts` passed, and the bucket was two more.
- [x] Whatever else those four rules find fails as it does today: a function of ours called with a capital, for one. No folder is let off.
      _Shown by:_ in the same file by hand, `Make()` failed, with a `Given` on its line one was held and one for later; and three arguments to `expect` failed.
- [x] `pnpm counts:for-later` says what's in the bucket: how many, by which rule, in which files, and why.
      _Shown by:_ the command run here: 1,063, by the four rules, each with its why and its files; `--of` with each line.
- [x] Each day's and each landing's history has it, by name.
      _Shown by:_ `lintRatchet.ts --json`, which is what `counts:keep` keeps: `for-later/eslint/new-cap` and the other three, by package file, none needing approval.
- [x] Nothing is in it that a list doesn't name, with devalbo's words.
      _Shown by:_ by hand, each refused: an option widened in the list alone and in the code alone, a rule out of either, one there twice, one with no words, and the list with none.

## Design and contracts

### The subslices

One slice, whole: a builder, and a reviewer who isn't the builder, who writes its tests from this plan.

### The design

1. **A rule's own options say which of its finds are for later.** oxlint is run a second time, on the four rules alone, with these; what the first run finds and the second doesn't is the bucket. No parser of ours, and no second reading of what a step is.

   | The rule                      | Its option                     | What it lets by                                        |
   | ----------------------------- | ------------------------------ | ------------------------------------------------------ |
   | `eslint/new-cap`              | `capIsNewExceptions`           | a call of `Given`, `When`, `Then`, `Before` or `After` |
   | `vitest/require-hook`         | `allowedFunctionCalls`         | the same five, outside a test                          |
   | `vitest/no-standalone-expect` | `additionalTestBlockFunctions` | an `expect` inside one of the five                     |
   | `vitest/valid-expect`         | `maxArgs: 2`                   | `expect(value, "what it means")`, in any test          |

   **They go by name:** a function of ours called `Then` is let by too, and the options can't tell it apart. Each line's why, in the list, says so.

2. **Every find is in one of the two, held or for later.** They're told apart by file and by where in it, as a line can have two.
3. **The four are named in `lint-counts.approved.json`, under `measured`,** with their options, why, and devalbo's words. So adding one, or letting more by, is refused without `--raise --approved-by`, as anything measured is today. The second run's config is made from that list, so they can't differ.
   **Each says what it's for later for,** `laterFor` (devalbo, 2026-12-27, the contract's fourth version): `scenario-style`, or `junk-drawer` with what's to be looked at. The first three are the one, `valid-expect` the other.
4. **A smell can be put there whole,** in `code-smells.approved.json`. None is, as this lands. slice-051 puts `folder-reach` there, which is brought to devalbo with that slice.
5. **`--json` has it beside the rule's own,** `for-later/eslint/new-cap`, with `needsApproval` false. So `counts:keep` and `counts:trend` have it with nothing changed in them, and the shape's `format` stays 1. A rule's own count is what's held.
6. **`pnpm counts:for-later`** shows it by what each is for, the junk drawer last, `--of <rule>` with each line. The two checks' last lines say how many are for later, and that command.
7. **`pnpm lint-dailies` goes on as it is,** every find of every rule, so its trend isn't broken.
8. **A rule comes out of the bucket** by its option being taken away. Its finds go back over the rows, which go up by devalbo's words. A line in the README says so, for whoever settles the style for scenario code (item 333).
9. **A rule of the four with none held** is named in `atNone.ts` as any other, and is then an error with its option. `valid-expect` has one held today.
10. **The contract:** [bucket.contract.ts](bucket.contract.ts).

### What was tried, 2026-12-27, by cl-albo1

The four rules alone over 1,495 files of `packages/` at `6c08355d`, with and without: 1,223 finds; 160 held and **1,063 for later**; none that only the second run made; none of the bucket in `src/` or `bin/`. The second run took 0.3 s.

|                        | Held | For later |
| ---------------------- | ---- | --------- |
| `new-cap`              | 27   | 344       |
| `require-hook`         | 130  | 344       |
| `no-standalone-expect` | 2    | 186       |
| `valid-expect`         | 1    | 189       |

### What it changes, and what that reaches

- **Adds:** the bucket; one command; one run of oxlint in `lint-counts`.
- **Reworks:** `measured` in the list, and how a rule's finds are told apart; the four rules' rows, which all fall. **Takes out:** nothing. No test goes. **Four counts fall by 1,063 with nothing put right,** and the landing's words and that day's report say so, or the trend reads as a clearing (cl-ops1/869#1).
- **The guide's pages, and their words:** `style-guide.md`: "**A scenario's steps, and a message given to `expect`, are counted for later and fail nothing** (slice-023k). `pnpm counts:for-later` shows them." `commands.md`: the command's row. `gherkin.md`: "How a step's code is written isn't settled yet (item 333)."
- **On `main`:** `packages/lint/README.md`; `AGENTS.md`, the command.
- **Crosses:** slice-023j, whose rule goes in the same lists; whichever lands second runs `--today`. Neither waits for the other.
- **Not here:** whether what's in it is a fault (item 333).

## Implementation steps

1. The contract; finds told apart; the list, with the four.
2. `--json`, the command, the docs.

## Validation

- **Each of the four:** what it lets by, for later; the nearest thing to it, held: a function of ours with a capital, a call outside a test that isn't a step, `tester.run` among them, an `expect` outside both, an `expect` with three arguments.
- **One line with both:** one held and one for later.
- **Added up:** over the repo, held and for later make what the plain run finds.
- **The list:** a rule put in it, or an option widened, with no words, is refused. A smell put in whole counts for later, and its rows are asked to come out.
- **Seen once by hand, by the builder:** a `Given` added to a step file here passes `lint-counts`, and the bucket is two more.
- `pnpm check`.

## Timings

Asked for: `lint-counts` before and after, once. More than 2 s added is too slow. **Before 3.7 s, after 4.7 s.**

## Verification record

| Step | Commit     | Verified by | Came back                                                                                                                                                                                                                                                                                                                     |
| ---- | ---------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `37802097` | cl-vk7      | `lint-counts` 10,583 held and 1,063 for later; the other static checks pass; of the unit tests 1,092 passed and one failed, which said a find without where it is in its file, mended since. The right code, then nine edits by hand, each as it should be                                                                    |
| 1, 2 | `15433db2` | cl-vk7      | `main` merged, with slice-023j. `pnpm check`: every static check passes, and every test; `lint`'s coverage is 97.6% of lines, where 100% is asked, since its new code's tests are the verification's. Fourteen more edits by hand, each as it should be                                                                       |
| 5, 6 | `dcf0d0ad` | cl-vk7      | the halves joined at `31414f91`, `laterFor` built, and the bucket's unit tests: 1,148 pass, `lint`'s coverage 100%. The counts are as they were, 10,580 held and 1,063 for later. Five edits by hand to `laterFor` in the list, each refused. Of cl-rv1's 18 integration tests 15 fail, as their lists have no `laterFor` yet |

## What went differently from the plan, and why

- **The second run is one a rule, each over the files the first found it in,** and not one of all four. oxlint reads a config's patterns of files from where the config is, and this one is in a folder of its own, so it has none. A run that reads a file fewer than it was given, or hasn't the rule on, throws: what it missed would be counted for later.
- **The two lists call it `forLater`,** as the command does: `measured.forLater` in one, `forLater` in the other (cl-rv1/751). A rule named there twice is refused.
- **The list is compared with the code's own,** `bucket/bucketed.ts`, as the rest of `measured` is. So the second run is made from the code, and a list that says otherwise fails.
- **`--of` a rule with nothing for later says so and ends 0;** a name that's no rule and no smell ends 2, with the usage.
- **`lintRatchet/looked.ts` is new,** what the lint finds held apart from what's for later, since the command needs it as the check does.
- **`commands.md` has no row for it:** that catalog is dalbo's own commands, and no other `pnpm` one is in it. `AGENTS.md` and the package's README have it.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo through cl-rp1; what done means agreed; added; tried; drafted.
- **2026-12-27 (UTC), the second version:** what rode, and `tester.run`, since slice-023j waits for it.
- **2026-12-27 (UTC), the third version:** `tester.run` is out again, as devalbo asked for a form that needs no bucket, and there is one.
- **2026-12-27 (UTC), the contract's second version:** each option has its own type, since `z.json()` took one lint count past its row and let a misspelt option by (cl-vk7/638#1). Tried in the tree: `lint-counts`, `code-smells` and the types pass.
- **2026-12-27 (UTC):** a yes from cl-vk7, cl-rp1, cl-ops1 and cl-rv1; approved by devalbo, with the contract at `bb7c99d5`.
- **Next:** started; built; reviewed. Before slice-051.
