# slice-049: the steps from here to done

By cl-albo1, 2026-12-30 (UTC), at devalbo's word: "we probably need to make progress on 49's design/planning". Counted at `8e638f1f01488a343e95a75f825af0778501216c`, slice-062f's branch, the nearest there is to what slice-049b will start from. **An outline: only the first two steps are approved,** and each of the others gets a done of its own from devalbo, then a plan.

| Step | What                                                                                             | Which of slice-049's five it serves | Where it is                                                           |
| ---- | ------------------------------------------------------------------------------------------------ | ----------------------------------- | --------------------------------------------------------------------- |
| 1    | the scenarios say each refusal's words in full, slice-049a                                       | 4                                   | on `main`                                                             |
| 2    | messages gets its own edge, where it is, slice-049b                                              | 3, 4                                | approved; waits for the slices before it                              |
| 3    | messages is moved to a package of its own                                                        | 3                                   | its done agreed (ask 302), and [its first draft](move/plan-draft.md)  |
| 4    | every part's scenarios are a suite of their own, all in one slice                                | 4                                   | partway through step 8, once a few parts are out (ask 309)            |
| 5    | in the ground, each function says which of dalbo's outside things it needs                       | 3                                   | its done agreed (ask 303), and [its first draft](needs/plan-draft.md) |
| 6    | each part has its own ports, and its own file that puts it together                              | 3                                   | in [the proposal](parts/proposal.md)                                  |
| 7    | the ground's own sections come apart, secrets and pages first                                    | 3                                   | the same                                                              |
| 8    | `runs`, then the other parts, one at a time: its refusals as data, held by rows, then a package  | 1, 3, 5                             | the same; what's learnt from messages first                           |
| 9    | what's left is the top level: a package, the only one with Optique, each command registered once | 1, 2, 5                             | not designed                                                          |

**What can be designed now, with nothing built first: 3 and 5.** Step 3's start is step 2's contract, which is approved. Step 5 touches the rest of dalbo, and little of messages.

**Before them all, slice-049c:** what the parts use of each other is counted, and only goes down, [its plan](between/plan-draft.md). 78 files used that may not be, by 107 imports, on slice-062g's branch, and 86 on `main` at `fb5da3f1` (devalbo, 2026-12-30T04:44:31.237Z: "yes, build it and let's get it measuring smells"). So step 3 is slice-049d, and step 5 slice-049e, or whatever is next as each is added.

## Step 3: what done means

Agreed: devalbo, 2026-12-30T02:49:13.671Z: "yes" (ask 302).

1. Messages' code and its unit tests are in `packages/messages`, which uses only `dalbo-brands`, `dalbo-facts` and zod. It never opens a store: it's given rows, and hands back writes for `dalbo` to run.
2. It's a move and nothing else: slice-064b's command does it, and what's done by hand is only what sets up a package.
3. Everything printed is the same, to the byte, and so is every exit code.
4. Every rule that holds those files today holds them there, and no approved list goes up.
5. Every test that ran before still runs, counted before and after.

**Its scenarios stay where they are, and are step 4, which is later.** There are 122 of the 724, in nine files, and `poll`'s 49 stay with what joins messages and slices. In a step of its own, a fault in how they're cut can't be taken for one in the move.

## Step 4: what was found

By cl-albo1, 2026-12-30 (UTC). **It would save nothing yet, so it's done partway through step 8, and for every part at once** (devalbo, 2026-12-30T04:26:02.506Z: "would we reorganize all the test suites in one slice?", then, 2026-12-30T04:26:55.860Z: "yes").

- **One slice for all the scenarios:** a table of which part each feature file is of, by its `@command:` tag, and a task a part. No feature file is moved or rewritten. `tests:kept` says "gone" of them once, and not once a part.
- **Those that cross parts stay together,** as `poll`, `common` and `store-held`, in a suite of the whole program.
- **Unit tests aren't in it:** they go with their code, in the slice that moves each part, as in step 3.
- **When: after about three parts, which is a guess.** The count below is made again first. A part that leaves after that changes its own row.

- **What it was for:** a landing that doesn't touch messages takes its scenarios from the cache, and one that touches only messages runs those alone.
- **Messages' scenarios run the whole program,** so they're kept by everything it's made of. With messages alone moved out, that's still all of `dalbo`.
- **Counted, by [suite-reach.py.txt](parts/suite-reach.py.txt),** over the last 60 changes on `main`: 36 change what both suites are kept by, so both run; 23 change neither, so today's one suite is cached already; 1 changed messages' features alone. **So a suite apart would have helped 1 of 60.**
- **It's by file names, not by a run,** and it takes today's list of what the scenarios are kept by.
- **Nothing waits for it:** no later step uses it, and messages' scenarios can be run by themselves today, by naming their files.

## Step 5: what was found

- **A function in dalbo is nearly always handed everything dalbo touches outside itself:** the clock, files, other programs, the stores, the terminal, the lot, as one `Context`. 208 places take it whole, and 26 name the parts they use.
- **So nobody can see what a part needs,** and `ports.ts` can't be split: whatever takes the whole takes every part's shapes with it. That's why "this computer" leans on the parts above it. It comes before step 6 for that reason.
- **It's work for a program, and that's tried,** on `main` at `fb5da3f1`, by [context-tried.ts.txt](needs/context-tried.ts.txt), which only reads. There 204 places take the whole. What each needs, itself and through what it calls, was worked out for 192. The other 12 are for a person: they copy it, or put it whole in something else, or call one that does.
- **Most need little:** 128 of the 192 use three of its parts or fewer, and 9 of those use none. 40 use six or more. Files are used most, by 103; then the stores, the clock and the environment.
- **And written, in memory,** 2026-12-30, by [needs-written.ts.txt](needs/needs-written.ts.txt): 185 of the 204 given what they use, and dalbo with its tests compiled with 4 errors, each where one that was written is handed to one that wasn't.

- **55 more have the whole and don't write its name,** by cl-vk7 (978), nearly every command's own body among them. The plan's third draft has them.

**What done means,** agreed (ask 303). devalbo, 2026-12-30T02:55:15.867Z: "yes... is our lint/style checker to limit functions to 3 arguments in place, though?"

1. Every function in dalbo says which outside things it needs, and is given no others.
2. A check refuses a new one that takes the whole, but where dalbo is put together.
3. It's done by a command where a command can work it out, and only types change.
4. Everything printed is the same.

**On the limit of three arguments:** it's held, by `lint-counts`, as a count for each package's source that only goes down: 142 are over it in `fb5da3f1`'s list, 109 of them in dalbo's. It isn't an error yet, and tests aren't held to it. **So what a function needs stays one argument, with a type that names its parts,** and is never spread into several. This step puts no function over the limit.

## Step 6: what was found

By cl-albo1, 2026-12-30 (UTC), on `main` at `fb5da3f1d1239750d10ac333ed9410150c78fbe6`, by [ports-used.ts.txt](ports/ports-used.ts.txt), which asks the compiler who uses each, and [ports-by-part.py.txt](ports/ports-by-part.py.txt), with the parts as the proposal has them. The whole of it: [ports-by-part.output.txt](ports/ports-by-part.output.txt).

- **Of 78 outside things, 51 are used by one part alone,** 21 by more than one, and 6 by none but what puts dalbo together. It counts the wide ones, `code`, `facts`, `processes` and `env`, and each thing in them.
- **So most have an owner already.** Of `code`'s 14, slices alone use 7. Of `facts`' 25, the stores' care alone uses 18. `checks`, `checkpoints` and `merges` are one part's each.
- **What's truly shared is small:** files, the clock, the environment, running a program, printing, opening the stores, and what's recorded.
- **`ports.ts` takes its shapes from every part,** which is why nothing under it can be a package.
- **To be counted again as it's designed:** slices 062f to 062h move much of `facts`' into the stores' packages, and step 5 changes how each is taken.

**What done means,** agreed (ask 310). devalbo, 2026-12-30T04:35:07.803Z: "yes...", and what follows it is the next section.

1. Each part says, in a file of its own, which outside things it uses. What only one part uses is that part's, and what several use is the ground's.
2. The ground names nothing of any part's, so it can be tested, and later be a package, without them.
3. Each part has its own file that makes the real ones, and one short file joins them.
4. A check refuses a part that takes another's, and the ground taking any part's.
5. Everything printed is the same.
6. Each part's files are laid out so that it's made a package by a move alone: what its index will give is apart from what makes the real things, which is an entry of its own, for the one file that joins them. (devalbo, 2026-12-30T04:32:46.858Z: "we'd use packages for these splits, so that index files would be used for access, right?")

**How it would go is in [an outline](ports/outline.md);** its plan waits for steps 3 and 5.

## Every split: a dalbo for Node, one for the browser, and a middle that's neither

devalbo, 2026-12-30T04:35:07.803Z: "yes... for all these splits, we need to be able to support a "Node dalbo" vs a "browser dalbo"... and ideally allow as much of the non-Node and non-browser specific dalbo parts to compile down to wasm at some point".

**How cl-albo1 reads it, for each step from here:**

- **A part is up to three things:** its middle, which works on what it's given and hands back what's to be done; what makes the real things for Node; and the same for a browser. The middle is what the index gives, and imports neither of the others.
- **Whatever isn't the language's own is asked for,** and that's more than `node:*`: `crypto`, `TextEncoder` and `URL` are in Node and in browsers, and may not be where wasm runs. AGENTS.md has web APIs allowed in the core today, so that's to be settled as step 6 is designed.
- **What wasm is for: a "build that runs everywhere"** (devalbo, 2026-12-30T04:40:26.999Z, asked whether it's speed, that, or a sandbox). **So the strict way is step 6's to take:** a middle uses the language and what it's given, and nothing else, `crypto` and `URL` among what's given. The way to wasm that carries a JavaScript engine along would then do, with nothing written again. It changes AGENTS.md's line on web APIs in the core, so it comes to devalbo with step 6's plan.
- **What goes in and out of a middle is plain data,** as messages' is by slice-049b: rows in, writes back. Whatever it asks of the outside is a list it names, as step 5 has it.
- **Nothing is built for a browser, or for wasm, by these steps.** They keep the way open. What would make wasm of TypeScript, and whether zod and the rest would run there, is a spike of its own: item 429.

**Where it stands on `main` at `fb5da3f1`:** messages' own code uses no `node:*` and no web API. Of the packages under it, `facts` uses what the language hasn't in four files, and `store-json` in two, by the compiler: [the outline](ports/outline.md) has them. In dalbo's source, 18 files outside `adapters` import `node:*`.

## Step 9: how far off it is

**96 of dalbo's 387 files use Optique.** 57 of them use none of its parser, only its messages, for the words of a refusal. Those go as each part's refusals become data, as messages' do in step 2. The other 39 are mostly the files that read a command line, which are the top level's own.
