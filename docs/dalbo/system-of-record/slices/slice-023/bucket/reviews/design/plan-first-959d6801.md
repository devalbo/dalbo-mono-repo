# slice-023k: what a check finds can go in a bucket, counted for later

Branch `slice-023k-bucket`. Decided by devalbo.

Affects: `packages/lint`: `src/codeSmells/bucket/`, new, `lintRatchet/`, `check.ts` and `command.ts` there, `src/lintCounts/`, a bin, the README; `lint-counts.approved.json`, `code-smells.approved.json`; the root's `package.json`

**State: the first version, for its readers,** 2026-12-27 (UTC), by cl-albo1, read against `main` at `6e0ce49cd105ac777d863c486d7b90b274a9fe69`. Its definition of done is agreed by devalbo. slice-023k, `HL864iVe`.

## Why this slice

Four lint rules of slice-023b1's list count every `Given`, `When` and `Then`, each `expect` inside one, and each message given to `expect`. A count can only go down, so a slice that adds a scenario step fails its check for adding it.

## Interview

- devalbo, 2026-12-27, to cl-rp1, of its ask 47: "i think gherkin/features/steps haven't really been considered for these rules before, so i'm OK with considering them differently... i don't want typescript code styles to really be different, but i think the patterns you've listed make sense".
- devalbo, right after: "but don't turn the rules off, just put them into a different bucket for later analysis".
- devalbo, the same day, to [the definition of done](idea.md), shown as five points: "yes".

## Goal

A find that hasn't been judged yet is seen and counted, and stops nobody.

## Done when

- [ ] A new `Given`, `When` or `Then`, an `expect` in one, or a message given to `expect`, passes `pnpm check`, and the bucket is one more.
- [ ] Whatever else those four rules find fails as it does today: a function of ours called with a capital, for one. No folder is let off.
- [ ] `pnpm counts:for-later` says what's in the bucket: how many, by which rule, in which files, and why.
- [ ] Each day's and each landing's history has it, by name.
- [ ] Nothing is in it that a list doesn't name, with devalbo's words.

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

2. **Every find is in one of the two, held or for later.** They're told apart by file and by where in it, as a line can have two.
3. **The four are named in `lint-counts.approved.json`, under `measured`,** with their options, why, and devalbo's words. So adding one, or letting more by, is refused without `--raise --approved-by`, as anything measured is today. The second run's config is made from that list, so they can't differ.
4. **A smell can be put there whole,** in `code-smells.approved.json`. None is, as this lands. slice-051 puts `folder-reach` there, which is brought to devalbo with that slice.
5. **`--json` has it beside the rule's own,** `for-later/eslint/new-cap`, with `needsApproval` false. So `counts:keep` and `counts:trend` have it with nothing changed in them, and the shape's `format` stays 1. A rule's own count is what's held.
6. **`pnpm counts:for-later`** shows it, `--of <rule>` with each line. The two checks' last lines say how many are for later, and that command.
7. **`pnpm lint-dailies` goes on as it is,** every find of every rule, so its trend isn't broken.
8. **A rule of the four with none held** is named in `atNone.ts` as any other, and is then an error with its option. `valid-expect` has one held today.
9. **The contract:** [bucket.contract.ts](bucket.contract.ts).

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
- **Reworks:** `measured` in the list, and how a rule's finds are told apart; the four rules' rows, which all fall. **Takes out:** nothing. No test goes.
- **The guide's pages, and their words:** `style-guide.md`: "**A scenario's steps, and a message given to `expect`, are counted for later and fail nothing** (slice-023k). `pnpm counts:for-later` shows them." `commands.md`: the command's row. `gherkin.md`: "How a step's code is written isn't settled yet (item 333)."
- **On `main`:** `packages/lint/README.md`; `AGENTS.md`, the command.
- **Crosses:** slice-023j, whose rule goes in the same lists; whichever lands second runs `--today`.
- **Not here:** whether what's in it is a fault (item 333).

## Implementation steps

1. The contract; finds told apart; the list, with the four.
2. `--json`, the command, the docs.

## Validation

- **Each of the four:** what it lets by, for later; the nearest thing to it, held: a function of ours with a capital, a call outside a test that isn't a step, an `expect` outside both, an `expect` with three arguments.
- **One line with both:** one held and one for later.
- **Added up:** over the repo, held and for later make what the plain run finds.
- **The list:** a rule put in it, or an option widened, with no words, is refused. A smell put in whole counts for later, and its rows are asked to come out.
- **Seen once by hand, by the builder:** a `Given` added to a step file here passes `lint-counts`, and the bucket is one more.
- `pnpm check`.

## Timings

Asked for: `lint-counts` before and after, once. More than 2 s added is too slow.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo through cl-rp1; what done means agreed; added; tried; drafted.
- **Next:** its readers; then devalbo's approval. Before slice-051.
