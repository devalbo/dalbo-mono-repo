# slice-049d: each function in dalbo says what it needs

Branch `slice-049d-named-needs`. Decided by devalbo.

Affects: `packages/dalbo/src`: the type of one parameter in some 200 places; `packages/codemods`: one codemod; `oxlint.config.ts` and `packages/limits`: a fence and its test

**State: the second draft, by cl-albo1, 2026-12-30 (UTC), with what cl-rv1 (1111) and cl-ops1 (1531) found, read and tried against `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`.** It isn't added yet, and `slice-049d` is what it's expected to be called. The fifth of slice-049's steps ([all of them](../steps.md)). It's built after messages is out, and the counts are taken again then.

## Why this slice

Nearly every function in dalbo is handed one `Context`: files, the clock, the stores, the terminal, all of it. So nobody can see what a part needs, a test makes up the whole to try a corner, and `ports.ts`, which names every part's shapes, can't be taken apart.

## Interview

- devalbo, 2026-12-30: "we probably need to make progress on 49's design/planning".
- 2026-12-30T02:55:15.867Z, asked whether the four points under "Done when" are what done means (ask 303): "yes... is our lint/style checker to limit functions to 3 arguments in place, though?" It is, as a count for each package that only goes down. So what's needed stays one argument, Design 2.

## Goal

What a function touches outside itself is in its first line.

## Done when

- [ ] **Every function says which outside things it needs, and is given no others.**
- [ ] **A check refuses a new one that takes the whole,** except where dalbo is put together.
- [ ] **A command makes the change wherever it can,** and only types change.
- [ ] **Everything dalbo prints stays the same.**

## Design and contracts

Contract: [needs.contract.ts](needs.contract.ts), beside slice-064a's.

### The subslices

One slice, whole: a builder, another for the codemod's tests, and a reviewer.

### The design

1. **It's been tried whole, in memory, and works.** By [needs-written.ts.txt](needs-written.ts.txt), nothing saved: of 204 places that take the whole, 185 were written with what they use, themselves and through what they call. Dalbo and its tests, with no error before, had 4 after, all where one that was written is handed to one that wasn't. So the tests need no change: one that makes up the whole may still give it.
2. **`Needs<"files" | "now">`, one argument, never several.** A type of a line in `ports.ts`, the parts of `Context` that are named. 121 of the 185 name three or fewer, and the most is 11. **No function gets another argument by this,** so none goes over the limit of three.
   - **What a caller needs has all that what it calls needs,** so a long list is a function that does a lot, or passes on a lot: that's shown now, and isn't mended here. 40 of the 185 name six or more.
3. **The change is a codemod that's kept, `name-needs`,** and not a script used once:
   - **with `--write`, it makes the change;** and in a conflict it's run again, and nothing is merged by hand;
   - **without it, on code that's done, it says which name more than they use.** Nothing else would: what a function no longer needs stays in its list, and all compiles. It's run in the dailies, as `pnpm dead-code` is: a list, never a failure, since it reads all of `dalbo`'s types. **It exits 0 with a list or with none, and 2 where it couldn't look,** so one that didn't run is never read as one that found nothing (cl-ops1/1531#1);
   - step 6 runs it again, when each part has ports of its own.
4. **What it leaves, it says why, and a person writes:** about 20 places, by today's count. **It compiles what it would write before it saves,** and one that couldn't be given to what it calls is left too, so what it saves always compiles.

   | Why                                                    | Today | What's done                                                                     |
   | ------------------------------------------------------ | ----- | ------------------------------------------------------------------------------- |
   | it's copied or passed on whole, or calls one that does | 12    | by hand; those that start a command keep the whole, by 5                        |
   | a function's type, with no body                        | 7     | by hand: it names what all it stands for need                                   |
   | it uses none of it                                     | 2     | the parameter goes, and its callers' with it, before the run, in its own commit |
   | it hands it to one that's left                         | 3     | the run again, once those are written                                           |

5. **The check is a fence of the lint's, in `oxlint.config.ts`, with no new check:** `Context` may be imported from `ports.ts` only by the files that put dalbo together or start a command. Which they are is a list there, each with its reason: `adapters/node.ts`, which makes it; `cli/commands.ts` and `cli/args.ts`, which hand it to whichever command was typed; and `recording/run.ts` and `commands/cmd/runBlock.ts`, which run one. **The list is to be as short as the build finds it can be,** and a file goes on it by a reviewer's yes.
   - Tried on throwaway files with oxlint 1.98.0: it refuses `Context` imported, by another name, by `* as` and given onward. **It lets by one form, `import("…/ports.ts").Context`,** and `typescript/consistent-type-imports` refuses that one, tried the same way. It's put on for `packages/dalbo/src`; what it finds there now is put right in the same commit.
   - Today's 14 `Context["now"]` and the like become the type itself, or `Needs`.
6. **Nothing that runs is changed,** but where one uses none of it and its parameter goes. Types are taken out as dalbo starts, so what's run is the same to the letter: that's checked, and not taken on trust.

**Not here:** `ports.ts` taken apart, and each part's own ports, which are step 6; any function made to need less; the tests' made-up `Context`.

### What it rests on

| It relies on                                      | The source says                                                                                    | Where                                                                              | So                                                                                         |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| the lint can refuse one name from one file        | only tried, by cl-albo1, 2026-12-30: 4 of 5 forms of import refused                                | oxlint 1.98.0, `no-restricted-imports`, `importNames` in a pattern                 | the fence's test plants all five                                                           |
| a parameter's every use is found                  | "Finds the nodes that reference the definition of the node."                                       | `ts-morph.d.ts:1828`, `findReferencesAsNodes`, 29.1.1                              | each use is a part read, one handed on, or one left for a person                           |
| what a call hands it to is found                  | "Gets the resolved signature from a node or returns undefined if the signature can't be resolved." | `ts-morph.d.ts:12289`, `getResolvedSignature`, 29.1.1                              | undefined is left for a person, `goes-on-whole`; and it compiles before it saves, Design 4 |
| the fifth form, `import("…").Context`, is refused | only tried, by cl-albo1: refused, "`import()` type annotations are forbidden"                      | oxlint 1.98.0, `typescript/consistent-type-imports` with `disallowTypeAnnotations` | the fence's test plants it                                                                 |

Nothing more is offered for this job, by `ts-morph.d.ts` 29.1.1 and oxlint 1.98.0's rules for imports and types, searched by cl-albo1: neither says which parts of a type a function uses.

### What it changes, and what that reaches

- **Adds:** `Needs`, a codemod, a fence, a line in the dailies. **Reworks:** the types of some 200 parameters. **Takes out:** the parameter of the two that use nothing.
- **No dependency:** `ts-morph` is in `packages/codemods`.
- **Waits for:** slice-049's third step; and slice-064b, which adds its names to the same list of codemods.
- **Crosses:** whatever changes `dalbo`'s source meanwhile, since it touches nearly every file of it. So it joins last in its candidate, as slice-057i and slice-049's third step do, **and no two of them are in one candidate** (cl-ops1/1531#2). Whoever has a branch open when it lands runs `name-needs --write` on it: a line for the changelog.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`: "**A function says what it needs of what's outside it,** `Needs<\"files\" | \"now\">`, and never takes `Context` whole: only what puts dalbo together does. It's one argument, and isn't split into several. A long list says that the function does too much, or hands on too much." `packages/codemods/README.md` has `name-needs`. `packages/dalbo/README.md`: where it speaks of `Context`. The dailies' page: its line, cl-ops1's to write. AGENTS.md: one line, at the landing.

## Implementation steps

1. `Needs`, and the two that use nothing.
2. The codemod.
3. The places it leaves, by hand, then its run over `packages/dalbo/src`: a commit of its own, nothing by hand in it.
4. The fence, the docs, the dailies' line.

## Validation

- **What runs is the same, from the end of step 1 to the end of step 3,** so the places written by hand are compared too, being the likeliest to go wrong (cl-rv1/1111#1). `pnpm dalbo:build` at each, and the two programs compared with the hashes in their files' names taken out, of the names and of the imports: one line that differs gives its file another name, and so every file that imports it. **Nothing differs.** By cl-rv1's [builds-compared.py.txt](builds-compared.py.txt), tried: a type narrowed shows nothing, and one more parameter, a changed `===` and a reworded comment each show.
  - A comment put right in the same commit shows, which holds the commit to types alone.
  - **Step 1 is compared too, and read:** the two functions and their callers, and nothing else.
  - What's in no build, the tests, `bin/dev.ts` and a few files of shapes, is held by the compiler and the tests.
- **The codemod's tests:** a part read by a dot, taken apart in the parameter and in the body; one handed on, twice deep, and round in a ring; a default; each reason for leaving one; one that names more than it uses, told, and with `--write` put right; run twice, nothing to write the second time.
- **The fence:** each of the five forms planted in a command, refused; and the listed files let by.
- **Every place is accounted for:** those written, those by hand and those let by come to the count taken as it's begun.
- **No list's count goes up,** `max-params` above all.
- **Before the hand-off:** every static check, `pnpm quick`, `pnpm dead-code`, all of `codemods`', `limits`' and `dalbo`'s tests. Every scenario runs in the landing's check.

## Timings

No limit is set. The trial's run over `dalbo`, with two compiles of it, took 29 seconds.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-30 (UTC):** its done agreed by devalbo; the change tried whole in memory, and the fence on throwaway files; this draft.
- **2026-12-30 (UTC), the second draft:** the two builds compared over all of step 3, its hashes taken out; the dailies' exits; and no two that join last in one candidate.
- **Next:** cl-vk7's and cl-rp1's reading, then devalbo's approval.
