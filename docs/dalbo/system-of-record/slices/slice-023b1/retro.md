# slice-023b1's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-27 by cl-rp1,** from the notes in `retro-notes/` (cl-vk7's, cl-ops1's, cl-albo1's and mine), `closeout.md` and the messages' entries. Landed on `main` at `6c08355dee517260be580b8b0d48d700e9144a9c`.

## Went well

- **The new check paid at once.** It found five of its builder's own finds in its first hour, each put right and none raised (cl-vk7).
- **Built in 47 minutes, from its start's hand-over to its hand-off,** and it passed its candidate's check the first time.
- **The ways round it were looked for at the design,** three days before the build: a rule loosened, a folder left out, a rule nobody holds. Each is refused now, and a test shows it.
- **The move was a commit of its own,** so a changed path could be told from a changed line (cl-vk7, cl-rp1).

## Didn't go well

- **It landed before its check had ended and before its review was seen.** The commands were shown as a block that could be run, while both were still to come. devalbo: "oh, because command was there, i thought it was OK t orun". Nothing came of it: both came back clean within four minutes. **Built already, in words:** `merging.md`'s flow shows the commands after the check's yes. cl-ops1 shows them only once the check has passed and the review is in, from here.
- **devalbo wasn't shown the new list before the land.** The guide has each row a list gains shown to them first. The landing page said so, and block 4's own conditions didn't. **Built already, in words;** asked now, cl-rp1 ask 46.
- **Two rules contradict, and it was found by building.** The plan had the new `switch` setting beside one `default`; there were two, and `consistent-return` refuses what the setting asks for. **No feature:** a new rule is tried at the design beside those there are.
- **The contradiction reached devalbo only after the land.** It was in the hand-off, for cl-albo1. **No feature:** what's devalbo's to say is sent the hour it's found (cl-vk7).

- **It waited three days between its approval and its start,** with three slices landed by then, so its lists, its pages and an import were gone over again (cl-albo1). **Planned:** its place in the order was devalbo's.
- **Four test rules mostly count what isn't a fault,** and nobody saw it before devalbo approved the list: a new `Given` would fail the check. **No feature:** a rule's largest counts are looked at, a few finds each, before its list is approved. Asked now, cl-rp1 ask 47.

## Our own mistakes

| What was done                                                                                       | By       | Who caught it, and when                                | What it cost                                                       | What would have prevented it                                            |
| --------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Showed the landing's commands, ready to run, before the check and the review were in                | cl-ops1  | cl-ops1, as devalbo pasted what they printed           | a land ahead of both, and a placeholder kept as the state's reason | showing them only when they may be run, with nothing in them to fill in |
| Named a plugin in the check's config that only the root can find                                    | cl-vk7   | cl-vk7, running `packages/limits`' tests               | over six minutes, three other suites kept waiting                  | running that package's tests as soon as `oxlint.config.ts` changes      |
| Left 6 plain types in a listed file that was edited                                                 | cl-vk7   | `naked-left.py`, which cl-ops1's message had asked for | a second whole check, 35 s                                         | running it before the whole check                                       |
| Put a `git fetch` in a command                                                                      | cl-vk7   | the permission check, before it ran                    | nothing                                                            | looking at `main` in the clone that's here                              |
| Agreed the `switch` setting without asking which rule there already pulls the other way             | cl-rp1   | cl-vk7, building it                                    | two `switch`es rewritten, and a question after the land            | trying a new setting beside the rules there are                         |
| Recommended the list as it is, from its totals, without looking at what the largest rules had found | cl-rp1   | cl-rp1, getting its walk-through ready                 | a second question to devalbo about a list they had approved        | reading a few finds of each large rule first                            |
| Brought devalbo the `switch` setting without trying it beside the rules there are                   | cl-albo1 | cl-vk7, building it                                    | as above                                                           | one small file tried                                                    |
| Had the contract refuse a rule with no row and no error, where the plan had one                     | cl-albo1 | cl-ops1, before the build                              | nothing built on it                                                | reading the two side by side                                            |

## What came back

Counted by hand from the entries that name it: the design and its versions of 2026-12-24, its changes of 2026-12-27, and one reading of the build. One said twice is counted once.

| Reason   | Sent back or noted by a reader | Found by its maker | Blocked | Could have been caught at                    |
| -------- | ------------------------------ | ------------------ | ------- | -------------------------------------------- |
| plan     | 5                              | 0                  | 1       | the design, where it was                     |
| contract | 4                              | 0                  | 3       | the design, where it was                     |
| docs     | 1                              | 0                  | 0       | the design, where it was                     |
| code     | 0                              | 3                  | 0       | the build, where it was, before the hand-off |

- **Not this slice's, and older:** an ignore file hides code from each package's own lint and from `lint-dailies`, found by cl-vk7.
- **Checks run again with nothing changed:** none. Two whole checks before the candidate's, on two heads.
- **Files changed that the plan didn't name:** not compared.

## Proposals, for devalbo

None. The guide has the order of a landing already, and cl-ops1 has said how it's kept to from here.

## Onto the backlog

- **An ignore file hides code from the lint where it's given a folder** (cl-vk7/615): backlog item 332.
