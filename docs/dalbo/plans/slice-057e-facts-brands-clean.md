# slice-057e: the facts and brands packages are cleaned of all but what a script clears

Branch `slice-057e-facts-brands-clean`. Decided by devalbo.

Affects: `packages/facts`, source, tests and shared test cases; `packages/brands`, source and tests; `code-smells.approved.json`, `lint-counts.approved.json`, `naked-types.approved.json`

**State: approved by devalbo,** 2026-12-28 (UTC), "yes"; the first version, by cl-albo1, counted on `main` at `3a37a16d`. slice-057e, `F8ZtrZ6m`, a subslice of slice-057. It's built after slice-033d lands. Its branch is cut from `main` when its build starts.

## Why this slice

448 finds in the two packages every other one is built on. Their unit tests were cleaned by an earlier slice; their source, and the cases every store is run through, weren't.

## Interview

- devalbo, 2026-12-28: "what's not accounted for, design-wise, for smell reduction slices?". Told that about 4,700 finds have no slice, 929 of them in the small packages, and that three slices for those come next.
- devalbo, 2026-12-27: "yes", that what a script can do goes by type over the whole repo, and what has to be read goes by section.

## Goal

Whoever opens one of these files finds nothing in it that somebody has to think about to clean. What's left, a script does.

## Done when

- [ ] **None of these is left,** but one named at the hand-off with why it stays:

  | What                                              | Here now                                                                                              |
  | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
  | code smells, but the imports                      | 155: `no-aaa` 35, all in the shared cases; `unknown` 45; `as-const` 35; `loose-shape` 20; the rest 20 |
  | what the lint's design rules flag, but Design 4's | 174: `consistent-test-it` 35, `no-throw` 21, schemas of plain leaves 19, the rest 99                  |
  | plain types                                       | 119, in 29 files                                                                                      |

- [ ] **A fact is what it was:** the same rows are taken and refused, each with the same id, and nothing in any store is written otherwise.
- [ ] **No test says anything else than it did:** no expected value or title is changed, and `same-tests.mjs`, slice-055a's, finds each the same.
- [ ] No count of any list has risen, and none is loosened.

## Design and contracts

### The subslices

This is one. A builder, and a reviewer who isn't the builder.

### The design

1. **Source and tests in commits of their own, never mixed.** The source first, with the tests as they were: they pass unchanged, but for a type's name. Then the tests.
2. **A find that needs a design is left and named,** with what it would take: another way to say that something failed, in place of a `throw`; a name other packages import that would have to change; a `@ts-expect-error` that is itself what's tested. A file or a function past its length is split, without asking.
3. **A shape that's wide on purpose is made narrow where it's read:** an `unknown` from a file, a row or a program goes through a schema at the door, once, and is typed from there.
4. **Left, as each is done over the whole repo at once:** the imports and `entry-exported-in-tests`, slice-051's and what follows it; `prefer-strict-equal`, `await-stands-alone`, `prefer-expect-resolves`, `no-await-expression-member` and `no-defaults`, slice-064a's codemods. A line changed for another reason has them put right where it's changed.
5. **The counts are taken again as it's begun,** on the day's `main`.
6. **The cases every store passes are laid out in their three parts,** each case's title and what it expects as they were, since three packages run them.
7. **A new brand's name is looked for in `packages/brands` first;** brands' own words, `src/words.ts` with 23, may be the ones that can't be branded, being what brands are made of. Those are named, for `forGood`, which is devalbo's to approve.

### What it changes, and what that reaches

- **Adds:** nothing. **Reworks:** the inside of these files; no name another package imports is changed. **Takes out:** its rows of plain types; rows of the other two lists are lowered, by `--today`.
- **Crosses:** slice-033d, which changes 11 files of `facts`: this one after it. slice-062a and a slice to come move the store's own code out of `facts`: this one before that.
- **The guide's pages, and their words:** none; `style-guide.md` says it already.

## Implementation steps

1. `packages/brands`.
2. `packages/facts`, its source, a folder at a time.
3. Its shared cases, then its tests.

## Validation

- **Every example row of every kind gives the same id and the same verdict** by the code before and the code after.
- **All three stores pass the shared cases,** as many as before.
- `same-tests.mjs` over the test files, shown failing on one changed value here too.
- As many tests pass as before, by their own titles; those in a split `describe` are named at the hand-off (item 334).
- `pnpm check`.

## Timings

By slices 055c to 055f a section took minutes to clean and longer to check. Said again at the hand-off.

## Verification record

| Step                                   | Commit                 | Verified by                                                                                                       | Came back |
| -------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------- | --------- |
| 1 and 2, the source, brands then facts | `2aaa34f6`, `c1301ed4` | the builder: 73 unit tests of brands and 230 of facts, as they were, passed; its reviewer to come                 |           |
| 3, the shared cases and the tests      | `adcb120f`             | the builder: facts 230, `store-sqlite` 185, `store-json` 334, `store-evolu` 111, all passed; its reviewer to come |           |

## What went differently from the plan, and why

- **What's left, and why.** Nothing below is put off that could be put right without a design:

  | What                               | How many | Where                                                                                                 | Why                                                                                                                                                                          |
  | ---------------------------------- | -------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `no-throw`                         | 21       | `brands` 7; `facts` source 6, shared cases 8                                                          | Design 2. A brand or a sentence made wrong stops the program that makes it; a store's refusal is thrown to every command; and a stand-in for a store refuses as a store does |
  | `custom-error-definition`          | 7        | `CommitFailed`, `StoreLocked`, `ValueUnknown`, `LabelRefused` and `NotBuilt`, two of them found twice | Design 2: names other packages import, and one is a word that's kept in reports                                                                                              |
  | `max-params`                       | 6        | the locks' three functions, `ValueUnknown`, `writerRefusal`, `memoryStore`                            | exported, with callers in every store's package                                                                                                                              |
  | schemas of plain leaves            | 6        | `brands` 5, `textUpTo`                                                                                | what brands are made of: a brand here would be made of itself                                                                                                                |
  | `unknown`                          | 7        | `inferred.ts`, `factId.ts`, `schema.ts`, `oldRows.ts`, `commitFailed.ts`, `storeWriteError.ts` 2      | each is what's really given: what was thrown, another package's object, a row nobody has checked, and a type that asks whether a type is `unknown`                           |
  | `inferred-readonly`                | 3        | `schema.ts` 2, `words.ts`                                                                             | a type made from another it's given, which the rule can't see through                                                                                                        |
  | `hand-narrowing`                   | 2        | `factId.ts`, `fieldKinds.ts`                                                                          | the first is every id's bytes, run for every row written                                                                                                                     |
  | `ts-suppression`                   | 3        | `brandTypes.test.ts`                                                                                  | they're what's tested, as the plan says                                                                                                                                      |
  | `no-child-process`, `require-hook` | 2, 2     | the helpers that start another dalbo; the two files that run the shared cases                         | they start the real program; and running the cases is all the file does                                                                                                      |
  | `max-lines`, `loose-shape`         | 1, 1     | `index.ts`; `idOf.ts`, which takes any row                                                            | the package's list of what it exports; and callers in every store's tests give it rows of theirs                                                                             |

- **No plain type is left:** the 28 rows of the two packages are off the list, and no `forGood` was needed, for brands' own words either.
- **The shared cases are in files by what they're of:** `shared-store/contract/`, `factStoreContract.ts` with its parts beside it; `kinds/`, `kindsContract.ts` the same; `rows/rawOfWork.ts` and `rawOfRuns.ts`, out of `kindRows.ts`; `locks/counter.ts`. In the source, `repoLists/`, out of `kinds/`, with the words a repo's lists are of,, out of `lists.ts`, and `stores/holding/inside.ts`. What the package gives others has the same names.
- **What other packages needed for it:** `runSteps.ts` in `dalbo`, and four tests' helpers in `dalbo` and `store-json`, in their types alone.
- **More is compared than was, and never less:** a shared case that looked at two lists by turns looks at both together, and `toEqual` is `toStrictEqual` where its line was changed.
- **One rule came to none in the whole repo,** `no-conditional-tests`, so `lint` holds it as an error from here.
- **Four gaps that no test held** were found by planting faults in both packages' source, and each has a case, which catches its fault: a sentence whose words are given in another order than its slots; a brand whose schema JSON Schema has no words for; what an agent is told when it gives the same label twice; and what an enum's value written into SQL can't hold.
- **`same-tests.mjs` can't be used of the shared cases,** whose bodies are what changed, as in slices 057c and 057d. In its place: `pnpm tests:list` before and after, 11,996 tests, the same to the letter.

## Closeout

## Retro

## Review

## The story so far

- **2026-12-28 (UTC):** counted and drafted, from what no slice covers (`slices/smells-to-zero/not-covered-2026-12-28.md`).
- **2026-12-28, 04:28 UTC:** approved and added by devalbo's yes, and handed to cl-ops1's build queue.
- **2026-12-28, from 16:53 UTC:** built by cl-rp1, with slice-057d's mending and slice-062a's review between.
- **Next:** its reviewer, who isn't cl-rp1.
