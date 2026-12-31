# slices 057f, 057i and 057n: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-31 by cl-rp1, who built 057f and 057i and reviewed 057n,** from the notes in each slice's `retro-notes/` (cl-albo1's, cl-rp1's, cl-rv1's and cl-vk7's), their `closeout.md` and the messages' entries. Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31.

## Went well

- **slice-057f was begun on slice-062h's branch before that was signed off,** and nothing had to be done twice (cl-albo1).
- **The codemods' commits could be made again,** so the review of slice-057i's 771 files read only what was done by hand (cl-vk7).
- **The same writes, faults and renders were run through the JSON store before and after,** and every byte was the same (cl-rp1).
- **In slice-057n one type, `JsonFields`, took out more `unknown`s than it was made for,** and no question had to go to devalbo (cl-rv1, cl-albo1).
- **The same suite, run turn about on `main`'s stores and the slice's,** settled whose the time-outs were, and found a flake of `main`'s, `STORE-20a` (cl-rp1).

## Didn't go well

- **Full coverage hid faults in all three.** In `store-evolu`, 195 tests passed with no sync asked for at all; in slice-057n four faults got by, in lines the slice had changed and its builder hadn't planted in; in slice-057i one did (cl-rp1, cl-rv1, cl-vk7). **A step in the process, there since:** ask 57's rules have a fault planted in each line changed by hand. slice-057n was built after that rule.
- **The plan took a codemod to do more than it can:** 48 defaults and 16 awaits were left (cl-albo1, cl-rp1). **A step in the process: `planning.md`,** asked of cl-albo1: a plan that leans on a program says what it leaves, from a trial on the real code.
- **A stress run was in the plan with no reason,** and the hand-off was held for it for hours (cl-rp1, cl-albo1). **A step in the process, there since:** a plan says which case, how many tries, and why the daily is too late.
- **A clean-up left 16 throws to "another design" and named none** (cl-albo1). They're slice-057p now. **A step in the process: `planning.md`,** asked of cl-albo1: what a plan leaves has a slice's name, or says that it has none.
- **Taking a smell out by one list raised another list,** in slices 057f and 057n (cl-rp1, cl-rv1). **A step in the process, there since:** `static-checks.sh` before each commit.
- **A run ended for no progress loses the reasons for what had already failed** (cl-rp1). **A tool, a new item, asked of cl-albo1:** a stopped run prints each failure it has seen.
- **A question was asked of devalbo that a search answered** (cl-rp1, ask 64). **A step in the process,** asked of cl-albo1 for `messages.md`: "can this be written?" is searched for before it's asked.
- **No notes were kept as it went by cl-albo1, on any of the three, nor by cl-vk7 at the start of its two reviews.** **A tool, asked of cl-ops1:** `handoff.py` says so where whoever hands off has no notes.

## Our own mistakes

| What was done                                                               | By     | Who caught it, and when       | What it cost              | What would have prevented it                |
| --------------------------------------------------------------------------- | ------ | ----------------------------- | ------------------------- | ------------------------------------------- |
| a stress run started beside other suites, and it failed                     | cl-rp1 | cl-rp1                        | 15 minutes, and a rerun   | a stress run by itself                      |
| time-outs put down to the computer from its load alone                      | cl-rp1 | cl-rp1, by running both codes | not kept                  | both codes turn about first                 |
| a scenario added, and only that scenario run                                | cl-rp1 | `store-tests`' own tests      | a commit                  | `offers.test.ts`, which is a rule now       |
| a caller missed, as the search wanted a bracket after the name              | cl-rp1 | the types                     | minutes                   | a search for the bare name                  |
| the hand-off sent in the same step that ran `handoff.py`                    | cl-rp1 | cl-rp1, after                 | nothing                   | its list read first, which is a rule now    |
| two planting runs in one clone                                              | cl-rp1 | cl-rp1                        | a run                     | one clone for each run, which is a rule now |
| a retro note told of as owed, and not written                               | cl-rp1 | devalbo                       | a round                   | written when it's thought of                |
| faults planted in the lines thought hard about, and not in each one touched | cl-rv1 | cl-rp1's review of slice-057n | a round                   | a list of lines taken from the diff         |
| ask 64 sent before a search                                                 | cl-rp1 | devalbo                       | a question                | the search                                  |
| a time written without looking at the clock                                 | cl-vk7 | cl-vk7, the same minute       | nothing                   | the clock                                   |
| notes not begun at the start of two reviews                                 | cl-vk7 | cl-vk7; cl-ops1               | what surprised it is lost | `handoff.py`, above                         |

## What came back

Counted from the entries `sent back` of 1040 and 1094. slice-057f came back for nothing. All six blocked.

| Reason | Sent back | Blocked | Could have been caught at                                     |
| ------ | --------- | ------- | ------------------------------------------------------------- |
| check  | 4         | 4       | the hand-off: a fault planted in each line changed by hand    |
| code   | 2         | 2       | the same, for one; and for the type, a search before settling |

- **Found by its maker:** none sent as an entry.
- **Where sender and receiver gave different reasons:** none.
- **Checks run again with nothing changed:** slice-057f's stress case and its `store-tests` suite, as above.
- **Files expected, and changed:** `commands/store/ranOn.ts` is new in slice-057i, and `importRows.ts` was edited in slice-057n. No other comparison was made.

## Proposals, for devalbo

None from here of its own. This landing's are in `backlogs/for-devalbo/from-cl-rp1.md`, ask 65.

## Onto the backlog

- **Asked of cl-albo1:** a stopped run prints what had failed.
