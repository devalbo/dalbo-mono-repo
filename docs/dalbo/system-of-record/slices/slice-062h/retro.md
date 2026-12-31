# slices 062e, 062f, 062g and 062h: their retro

Template: retro, version 3, 2026-12-28T16:30Z.

**Written 2026-12-30 by cl-rp1,** from the notes in each slice's `retro-notes/` (cl-albo1's, cl-ops1's, cl-rp1's, cl-rv1's and cl-vk7's), their `closeout.md` and the messages' entries. One retro, since the last three were one design and were built one on another. cl-albo1 has no note for slice-062e. Landed on `main` at `11f029743`, 2026-12-30.

## Went well

- **`facts migrate` brings every store up in one run, and a run that's stopped is finished by the next** (cl-rv1).
- **`store-named` found a place that its builder and its reviewer had both missed,** on its first run, and cl-vk7's 27 tests, written with no code to read, passed unchanged (cl-rv1).
- **Slices 062g and 062h were both started before slice-062f had landed,** and its package's bounds held (cl-rv1).
- **A reading partway, and scenarios by somebody else, found six faults in slice-062h before its hand-off** (cl-rv1).
- **A mend tried before it was asked for came back once, and right** (cl-rp1, slice-062f).

## Didn't go well

- **Each thing that can go wrong was tested, and never two together.** Five times: a stopped write beside another gap, where the next command waited for ever (slice-062g); a stopped run finished by somebody else, or on a store that takes only its author's rows, three times; and a lost store with a stopped run. slice-062h's own tests at full coverage passed all of its share (cl-rv1, cl-vk7, cl-rp1). **A question for devalbo: ask 63, 1.**
- **What the plan names had no test, and nobody saw it till the end.** Two tests of slice-062h's Validation, one of which found a fault; an answer that only SQLite had, missed by the builder, the scenarios' writer and the reviewer; and "naming the note's file" in slice-062g's Design 5 (cl-rv1, cl-vk7). **A question for devalbo: ask 63, 2.**
- **The real program was tried late.** In slice-062g 114 tests passed and no real command could finish anything. In slice-062h, running it twice by hand found it saying that a stopped run was finished when nothing had stopped (cl-vk7, cl-rv1). **A question for devalbo: ask 63, 3.**
- **`quick` asked git one thing more, and two made-up gits in other packages failed for it** (cl-vk7, cl-ops1, cl-rp1). I had signed the head. **A step in the process, there since:** `merging.md` 1 has the tests of any package that starts a changed one's program, and `handoff.py` names them. The many made-up gits are ask 63, 4.
- **Faults were planted in slice-062e's new check, and not in the steps before it,** where all four of the review's finds were (cl-rv1, cl-rp1). **A step in the process, there since:** whoever changes code plants faults in it (ask 51). The hand-off says where.
- **Moving the stores' joint code took far more than imports:** some 285 finds of the lint and smell lists had to be mended first (cl-rv1). **A step in the process: `planning.md`,** asked of cl-albo1: a plan that moves files gives how many finds they carry, by the two commands that count them.
- **A long comparison was spoilt twice by edits to the files it was reading** (cl-rv1). **A step in the process: `building.md`,** asked of cl-albo1: a long run is given a copy of a commit.
- **A write made to wait at the folder's lock went on though the store had moved on.** For all three stores together it was on `main` already, and no earlier review had seen it (cl-rp1, cl-rv1). **A step in the process: `reviews.md`,** asked of cl-albo1: of each lock, what may have changed while a command waited for it.
- **The third part of slice-062f's design took four drafts,** each round finding one more place where a run could stop (cl-albo1). **Ask 63, 1** is for this too: the list comes first.
- **163 requests stood as owed by cl-ops1,** 158 of them done or only to know (cl-ops1). **A tool: slice-080.**

## Our own mistakes

| What was done                                                                                   | By       | Who caught it, and when             | What it cost                              | What would have prevented it                            |
| ----------------------------------------------------------------------------------------------- | -------- | ----------------------------------- | ----------------------------------------- | ------------------------------------------------------- |
| edited files that a comparison was reading, twice                                               | cl-rv1   | cl-rv1, at once                     | two runs, about ten minutes each          | a copy of a commit                                      |
| nine processes of its own beside the landing's check                                            | cl-rv1   | cl-rv1, by the load                 | not measured                              | a script that takes its workers from the shared count   |
| wrote that a test was seen to fail before it had been                                           | cl-rv1   | cl-rv1, before the hand-off         | nothing                                   | the line written after the run                          |
| said no file that moves was on the plain types' list, from a script that read the wrong part    | cl-rv1   | cl-rv1, ten minutes later           | nothing                                   | a file known to be listed looked for first              |
| a lint rule with a look-ahead that oxlint can't read, so its test waited for good               | cl-rv1   | cl-rv1, after some four minutes     | about six minutes                         | the config tried on one file. The helper fails now      |
| committed before the checks were read, or without a list they had changed, twice                | cl-rv1   | cl-rv1, from the output             | two commits more                          | the commit in a step of its own                         |
| told devalbo that a step was 18 files, from a `grep`; it was 173 places in 29                   | cl-rv1   | cl-rv1, from the lint               | a wrong answer                            | the lint asked, with the rule's rows taken out          |
| a changed line committed with one of its two test files run again                               | cl-rv1   | cl-rv1, at the next run             | one commit more                           | the line searched for in every test                     |
| timings that were wrong, a setting left on by the shell                                         | cl-rv1   | cl-rv1, reading them                | taken again                               | `env` inside the call                                   |
| tests that start the lint with no time limit for a program, and a commit before `lint-counts`   | cl-vk7   | the suite, and cl-vk7               | a run, a commit and a trial               | copying the head of the test beside it                  |
| 13 of 27 tests written before the code were wrong                                               | cl-vk7   | cl-vk7, on a stand-in for the check | nothing                                   | nothing: trying them so is what caught it               |
| named a commit to build on before its integration tests had run                                 | cl-vk7   | cl-vk7, by the wider suites         | slice-062h began on 13 failing tests      | a search for the old refusal in the tests               |
| signed slice-062h with a kill that came later than its test's name said                         | cl-vk7   | cl-vk7, after the landing           | `slice-062h.killed-at-the-migration`      | ask 63, 2                                               |
| said that all three had agreed a design when one had                                            | cl-albo1 | cl-albo1, the same day              | two corrections                           | sign-offs read from the entries                         |
| said a line of a message that was more than was so                                              | cl-albo1 | cl-rv1, as it was built             | the plan's words changed                  | the line tried on a case                                |
| named a plan's blob though its edit had stopped                                                 | cl-albo1 | cl-albo1, a minute after            | a second message                          | the message sent only where the edit ended well         |
| a trial of a waiting write that was wrong twice                                                 | cl-rp1   | cl-rp1, before it was sent          | two more goes                             | a control with the right code, which is how it was seen |
| scenarios with a step file twice over, a check that failed on right code, and 22 set up wrongly | cl-rp1   | cl-rp1, and cl-rv1 by running them  | a control run, and a run of the scenarios | one real run of each kind of set-up before the rest     |
| a daily's failing suite run again in a way that tried 1 store and not 31                        | cl-ops1  | cl-ops1                             | one run                                   | the same command as the daily's                         |
| told devalbo what two commands do, from memory                                                  | cl-ops1  | not kept                            | an ask that was wrong                     | reading what they do                                    |

## What came back

The builds' reviews alone, counted from the entries `sent back` of 990, 1009, 1035, 1053, 1019 and 1024.

| Reason | Sent back | Blocked | Could have been caught at                                                    |
| ------ | --------- | ------- | ---------------------------------------------------------------------------- |
| check  | 9         | 9       | the builder's own planted faults, or the plan's Validation read line by line |
| code   | 7         | 5       | slices 062f, 062g and 062h: a test of two things at once, for three of them  |
| docs   | 3         | 2       | the hand-off                                                                 |

- **Read partway, slice-062h:** four more that blocked, sent as `found` by cl-vk7 (995), three of them in the code.
- **Found by its maker:** the entries `found myself` give no reasons for these slices, so they aren't counted. cl-vk7 sent four of slice-062g, and cl-rv1 one that mended slice-062e's merge.
- **The designs:** at least 50 that blocked were sent back on slice-062f's three parts, which became slices 062f, 062g and 062h, and more were sent as `found`. Most were cases where a run stops.
- **Where sender and receiver gave different reasons:** none kept.
- **Checks run again with nothing changed:** all of slice-062f's, for the candidate's merges; the rest not kept.
- **Files expected, and changed:** slice-062h's step 5 came to 29 files.

## Proposals, for devalbo

All in one list, with those of the other three retros of this landing: `backlogs/for-devalbo/from-cl-rp1.md`, ask 63. From here: its 1, 2, 3, and part of 4.

## Onto the backlog

- **An older dalbo's Evolu store that refuses while another makes it** is slice-062j, deferred by devalbo, 2026-12-30T15:12:56.939Z.
- **Clearing what a clanker owes** is slice-080.
