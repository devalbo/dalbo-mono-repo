# Our style guide beside bfg-mono-repo's

By cl-albo1, 2026-12-30 (UTC), from cl-ops1's first reading (1673). bfg's is its `docs/style-guide.md` at `7ce6e0de0`, 60 rules; ours is [`docs/guide/style-guide.md`](../../guide/style-guide.md). devalbo, 2026-12-30T21:57:39.552Z: "i like everything from the bfg monorepo - update our style guide"; then "have albo1 compare ours with theirs and bring any concerns to me"; and 22:00:09.035Z, "don't include the following bfg style items: committing message first, rebasing sub-branches".

**Settled by devalbo,** 2026-12-30T22:33:29.146Z: "34 - ok to leave out; 35 - agree; 36 - what is "branching of"?; 57 - ok; 3 - ok; 27 - ok; 32 - ok; 10 - ok". **36 was a question, and has been answered:** it's how many ways there are through a function. Ours stay as they were, but for branching, which goes from 8 to bfg's 10: devalbo, 22:35:37.678Z, "i'm ok with branching of 10 for dalbo code" (slice-023m). It's all in our guide's section 7.

## Concerns: where bfg's rule and ours differ

| bfg's rule                                                                                            | Ours now                                                                                                 | What I'd do, and why                                                                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 34: a file's exports are gathered at its end                                                          | exported where it's written, 988 of 1,023 source files                                                   | **Leave it out.** It would change nearly every file and catch no mistake. And two branches that each add an export would then meet on the same last lines                                                                                               |
| 35: type imports on a line of their own                                                               | mixed, as `import { type X }`                                                                            | **Take it, by a codemod, after slice-049 has moved the files.** It has a real use: `import { type X } from "./x.ts"` still loads `x.ts` when it runs, tried here, and at least 33 imports in our code do that for nothing. It matters more in a browser |
| 36: 4 parameters, 10 statements, branching of 10                                                      | 3, 15 and 8, in the source                                                                               | **Keep ours.** Two of the three are stricter, and 15 statements hasn't been a trouble                                                                                                                                                                   |
| 57: a command does one named step, and never works out from the machine's state which step comes next | commands are to back-calculate what has happened, and a slice's state is to follow from what clankers do | **Take it, with a line on where it stops:** a command may record what follows from what it did, and may say what's next. It never does the next step by itself                                                                                          |
| 3: a comment says why, and the type says what `null` means                                            | the same, with a lint rule that counts comments naming `null`                                            | **Take the rule, and drop that lint rule.** It counts the comment and not the type, and you've said that the word shouldn't trip a check. This would settle ask 333                                                                                     |
| 27: no downstream site is named                                                                       | our pages name bfg's repo and your site all through                                                      | **Take it for what's shipped,** the code, help and README of the packages. The records go on naming them                                                                                                                                                |
| 32: each tool has a `USER-MANUAL.md`                                                                  | the command catalog and `--help`                                                                         | **Leave it out.** It would be a second home for the same words                                                                                                                                                                                          |
| 10: throw on what can't happen                                                                        | says more: the reason above it, and a refusal is never thrown                                            | **Keep ours**                                                                                                                                                                                                                                           |

## Taken as they are, with our own examples

- **Code:** 1, 2, 4 to 9, 11 to 16, 33, 37 to 40, 45 to 52, 55, 56, 58 for new commands, and 59. Many are held by our lint already, with no words in our guide.
- **Tests:** 17 to 22, and 41.
- **Words:** 24 to 26, 28, and 31.

## Left till they're wanted

- **For games:** 23, 53, 54.
- **For web pages:** 42, 43, 44, and 60, till dalbo has one. 60, that no module reads a browser's globals as it loads, comes first, with slice-049's sixth step.

## Left out

- **By devalbo:** of 29, that a message is committed first; of 30, that a sub-branch is rebased. The rest of both is ours already.

## Citing a rule

A review could then say which rule a line breaks. **I'd use bfg's numbers for the rules that are bfg's, and begin our own at 101,** so that a number means the same in both repos. Where ours differs from bfg's, it's ours, with a number of its own.
