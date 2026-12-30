# What StrykerJS left in `subject-uses`

slice-049c's new code, `packages/limits/src/partRules/subjects/` whole, at `0c3f5bdc56042c9ec72cc17d13bec6356a98ee8f`, 2026-12-30, by cl-vk7. By the package's unit tests alone.

**657 faults in about eight minutes: 560 caught, 62 left, and 35 that couldn't be tried,** since with the fault in it the file can't be loaded at all. That was the third go: the first two ended before any fault was tried (`trial.md`).

The 62 are sorted by reading. The tests are on `slice-049c.held`.

**Again with those tests, at `5ea20f0bfbaa2cb187cbdd406f25bc73633a6d78`:** 599 caught, 23 left, the same 35 not tried. Each of the 23 was left before too, and is under "What's left to be". The code was right in every place.

## The gaps

| Where                                            | What no unit test held                                                                        | What it would have let by                                                    |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `judged.ts:30`                                   | a pair is held to its own row, where there are others of either part                          | a part goes over its number, and passes by another's                         |
| `report.ts:30`                                   | the number that's said is that row's                                                          | the wrong number said                                                        |
| `report.ts:58`                                   | a file that's nobody's and one given on, as many of each, stop the counting                   | the two cancel out, it counts all the same, and a row may be lowered wrongly |
| `looked.ts:16-18`                                | a file that's nobody's, that uses another or is used                                          | it ends by an error of its own, and never says which file                    |
| `looked.ts:25-26`                                | imports are put by file, then line                                                            | lines in the lint's order, which changes from run to run                     |
| `listing.ts:13`, `:19-20`                        | a pair with two files: how many, and who uses each                                            | each file listed with every import of the pair                               |
| `lookedIn.ts:29`                                 | why it ends, where git can't list the files                                                   | another reason said                                                          |
| `lookedIn.ts:13`                                 | a file whose name ends in `.mts`                                                              | never read, so its imports go uncounted                                      |
| `found.ts:46`                                    | what the other rule finds in the same run is let be                                           | the check can't be used once a file names a store                            |
| `found.ts:44`, `report.ts:9-10`, `command.ts:14` | which check it is, where to put it right, and the usage                                       | those words gone                                                             |
| `reached.ts:43`                                  | the longest name first, however package.json has them                                         | an import taken for another file                                             |
| `reached.ts:22`                                  | a path is from the repo's root                                                                | a copy of dalbo's folder elsewhere, counted too                              |
| `list.ts:13`                                     | a row's approval has to be one                                                                | anything at all taken for an approval                                        |
| `subjects.contract.ts:69`, `:86`, `:96`          | what the contract refuses: a path held twice, a use that's let by, a row of a part and itself | each of them taken                                                           |

## What's left to be

- **`holds.ts`, seven:** a part's paths all taken away. The check itself catches that, over the real repo: each of their files is nobody's then.
- **Words inside a refusal by the contract or the list,** as "a path is there once": that it's refused is held, and not the reason's words.
- **Changes nothing anybody could see, or can't happen by its types:** the rest.
