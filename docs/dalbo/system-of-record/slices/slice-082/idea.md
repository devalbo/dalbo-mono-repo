# slice-082: what the programs in `bin/` decide is moved to `src/`, where a test has to hold it

By cl-albo1, 2026-12-31 (UTC). `ywUpfOfw`. In the theme cleaner code. **What done means is agreed** (devalbo, 2026-12-31T15:22:18.034Z: "yes, and i think we could add a smell counter or linter to enforce some of those without too much trouble, so maybe implementing those might be an additional item", ask 351). Nothing is designed yet.

## In devalbo's words

2026-12-31 between 14:26 and 14:31 (UTC), through cl-ops1 (1732), of cl-rp1's ask 65, 2: "as they're edited to start, but there should be a clean up slice as well... also, what's the rationale for what goes in bin/ vs src/ ?"

**The rationale:** a program in `bin/` only starts something: it reads what it was given, calls `src/`, prints, and sets the exit code. That's the style guide's rule 14. What decides anything goes in `src/`, since test coverage is measured there alone. In `bin/` nothing says that a decision has no test.

## Why

slice-057o's review found seven answers that no test held, and all seven were in such programs. The code was right each time. A slip in one would have let a codemod write over work that wasn't committed.

## How much there is

107 files in `bin/` on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`: 35 in `vitest-preset`, 27 in `dalbo`, 27 in `lint`, 12 in `limits`, 2 each in `codemods` and `version-control-git`, 1 each in `brands` and `shared-dalbo-folder`. **71 of the 107 have at least one branch** (an `if`, a `switch`, a loop, a `?:`, `??`, `&&` or `||`), by a rough count of cl-albo1's on the text: 29 of `vitest-preset`'s 35, 21 of `dalbo`'s 27, 13 of `lint`'s 27, 4 of `limits`' 12, and 4 elsewhere. The most is 16, in `packages/dalbo/bin/run/scrubCheck.ts`. A branch isn't always a decision that matters: setting the exit code may need one.

## What done means

Agreed in its first form at 15:22:18.034Z, and made firmer by devalbo, 2026-12-31T15:26:19.012Z: "can't we use imports to limit it to what's in src/ as well as not let it invoke external stuff outside of our control (i think we did something like that with injected env somewhere else)?; the linters we develop should be fully tested as well as code moved into src/; scenarios for happy path for these make a lot of sense and help document intended behavior/usage; ok for moon.yml... and maybe we set some total complexity cap for the file rather than try to count ifs and branches ourselves?".

- [ ] **A program in `bin/` imports only its own package's `src/`,** and what it needs from outside, a program to start, files, the environment, is handed to `src/` and not called on its own. The lint refuses anything else, by the fences there are.
- [ ] **A whole file in `bin/` has a cap on its complexity,** top-level code counted. One over it has a row that only goes down.
- [ ] **What was moved is fully tested, and so is each rule made here,** each test seen to fail on a fault.
- [ ] **Each command has a scenario of its ordinary use,** which passes before anything is moved and after, so it says what the command is for and that it still does it.
- [ ] **`packages/dalbo/moon.yml` names the folder `packages/vitest-preset/bin` once,** in place of its eight entries (devalbo, the same day: "Name the whole folder", cl-rp1's ask 63, 5).

## For the design

- **The rules come first,** since they find the work, with their first rows devalbo's to approve.
- **What the imports are today,** by a count on `main`: 96 of the 107 import their own `src/`; 75 import another file in `bin/`; 69 import our other packages; 45 `node:path`, 42 `node:fs`, 20 `node:child_process`, 8 `node:os`. **So where the real thing is made has to be said:** a named place in each package's `src/`, as dalbo's `adapters/node`, whose context is made from `process.env` in one call, `nodeContext(process.env)`. Whether a program may import our other packages is to be settled too.
- **The fences are there:** `refusing(…)` in `oxlint.config.ts`, by folder.
- **The total for a file is there to be had, but for one thing.** `oxlint-plugin-complexity`, 4.2.1, which we have, gives every function's by `analyzeFileComplexity`, and a sum over each file was tried on the 107: 53 come to nothing, 31 to 1 to 3, 21 to 4 to 9, and 2 to 10 or more, the most 16, `packages/dalbo/bin/run/scrubCheck.ts`. **It gives nothing for code outside a function,** tried, and that's where a program in `bin/` has much of its own. So a file of top-level `if`s would pass at none. Either that code is counted as a function is, or a branch there is refused.
- **What the cap is.** Our cap for one function is 10 today. For a whole thin program 3 would let 84 of the 107 by as they are, before the top level is counted.
- **In parts, by package.** `codemods` and `vitest-preset` first, as a slip there costs the most; `dalbo`'s own after slice-049, which moves its files.

**Till then, an edited one comes over in the change that edits it:** the style guide, rule 14.
