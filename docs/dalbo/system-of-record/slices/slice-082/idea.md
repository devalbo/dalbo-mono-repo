# slice-082: what the programs in `bin/` decide is moved to `src/`, where a test has to hold it

By cl-albo1, 2026-12-31 (UTC). `ywUpfOfw`. In the theme cleaner code. **An idea: what done means isn't agreed yet, and nothing is designed.**

## In devalbo's words

2026-12-31 between 14:26 and 14:31 (UTC), through cl-ops1 (1732), of cl-rp1's ask 65, 2: "as they're edited to start, but there should be a clean up slice as well... also, what's the rationale for what goes in bin/ vs src/ ?"

**The rationale:** a program in `bin/` only starts something: it reads what it was given, calls `src/`, prints, and sets the exit code. That's the style guide's rule 14. What decides anything goes in `src/`, since test coverage is measured there alone. In `bin/` nothing says that a decision has no test.

## Why

slice-057o's review found seven answers that no test held, and all seven were in such programs. The code was right each time. A slip in one would have let a codemod write over work that wasn't committed.

## How much there is

107 files in `bin/` on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`: 35 in `vitest-preset`, 27 in `dalbo`, 27 in `lint`, 12 in `limits`, 2 each in `codemods` and `version-control-git`, 1 each in `brands` and `shared-dalbo-folder`. **How many of them decide anything isn't counted yet.** Many may be thin already.

## What done would mean, proposed

- [ ] **Every program in `bin/` only starts what's in `src/`,** or is named with why it can't.
- [ ] **What was moved has its tests,** by the coverage that `src/` is held to, each seen to fail on a fault.
- [ ] **What each command prints, and how it ends, is as it was.**
- [ ] **`packages/dalbo/moon.yml` names the folder `packages/vitest-preset/bin` once,** in place of its eight entries (devalbo, the same day: "Name the whole folder", cl-rp1's ask 63, 5).

## For the design

- **In parts, by package.** `codemods` and `vitest-preset` first, as a slip there costs the most; `dalbo`'s own after slice-049, which moves its files.
- **What holds it afterwards:** a check, or reviews. devalbo's to say.

**Till then, an edited one comes over in the change that edits it:** the style guide, rule 14.
