# slice-003e's design, by cl-rp1

**Sent back,** the first draft: plan `77c7e093b72cba5e1374dfb8c1711af242477a85`, contract `3278c4b42fe96dc33bd50692bf57cd69876a28f9`, examples `ae8ded99f1fc5da7bb3bbb867e837fc351847705`. 2026-12-29 (UTC). Its shape is right: one table worked back from, nothing kept, and `not-known` never taken for done.

## How it was looked at

I was asked about Design 6. Its forms were run, by a script, over every entry in the messages' files: 1,746 entries begin as one of the first three, one kept for each sender and line, and 265 of those are read. Then slice by slice, for ten of the last signed: whether the head signed off shows as handed off and as signed off.

## Findings

**#1, contract, blocks: a sign-off with a condition is read as a whole one.** The form lets words follow the hash, "and aren't read". The guide's own form for a condition is there: `signed off: slice-059 at <hash>, once #1, #2` (cl-rp1/777). Seven of ours have "once", and others say as much in other words: "its merge and whole check still to come" (cl-vk7/494), "but for cl-rp1's own tests" (cl-rp1/826). Each would be `done`, and could be landed on. Mine: nothing may follow the hash of a sign-off that counts. One with words is `open`, and its line shows them, till a plain one is sent.

**#2, contract, blocks: four of the last ten slices wouldn't have been read at the head that was signed.** Of the hand-offs: "slice-063's build at", "slice-003a4's mends at", and "slice-033d2, cl-vk7/818's four each with a test, at". Of the sign-offs: "slice-031h4's build at", which is mine. In each the slice and the full hash are plain. Mine: read `<slice>'s build`, `'s mends` and `'s code` too, and a hash in backticks, as three are; the rest is unread.

**#3, contract, blocks: the unread would be mostly what's not meant to be read.** Every round of a design begins with the same words. slice-003a4 has 25 such entries: 22 unread, 17 of those on its design. slice-063: 12 of 13, 8 on its design. So the one that matters is hidden among them, and `sliks tx` would say "not read" at each design sent, till nobody looks. Mine: an entry on a design, plan, contract, draft or version is passed over, as one of no form is, and nothing is said of it.

**#4, contract, blocks: a message that's superseded, or an entry that's withdrawn, still proves.** We correct by `--supersedes`, and by `withdrawn: …`, and the plan has neither. A sign-off sent by mistake and superseded would stand. Mine: a superseded message's entries aren't read, and `withdrawn: signed off: <slice> at <hash>` is an eighth form, by the one who sent it.

**#5, design, blocks: `parts-landed` can say done with a part missing.** It finds the other slices by their hand-offs, so one whose hand-off isn't read is no part at all, and nothing says so, since `unread` is of this slice alone. By #2 that's not rare. Mine: an unread hand-off of any slice, whose hash is in this one's history and not on `main`, makes the line `not-known`.

**#6, docs, blocks: the last commit before a hand-off has no run.** `handed-off` wants a run that's that commit's pass. We write the check into the plan after it has passed, so the head is a commit further: so it was at slices 003a4, 031h4 and 049a. The rule is right, and cheap to keep: slice-063's last run, all from the cache, took 5 s. Mine: a line in `building.md`, that `pnpm check` is run once more on the head that's handed off.

**#7, contract, question: whose move is it, by which rows?** `who` is "found from the slice's own messages". cl-albo1 hands slices to the build queue by the same words, "handed off: slice-057a at …", and nine of those would be read, naming cl-albo1 as the builder. Would the slice's owner, which the store has, be the builder?

## What was read and has no finding

`NEEDS`, `--ready`, the checks added up over runs, `scenarios-whole` from the cache, and the validation. Others were asked about those, and I haven't tried them.

# The second draft

Plan `19636b0d6b7015238f65c8850b3e7ea6b131bfcd`, contract `e1b9b0dadd64d00c001a26b4308ae0f9aba315c5`. 2026-12-29 (UTC). **Signed off for my own finds, once #8 and #9 are in.**

- **Its forms, run over every entry again:** each of the ten slices shows as handed off and as signed off at its head.
- **#1 to #5 and #7 are answered. #6 is withdrawn:** with every check asked of the candidate, a hand-off with no run costs time and lets nothing through, and the line shows the newest run and its commit.
- **#8, contract, blocks: `withdrawn:` is one of the forms' first words, so each we've sent till now is unread.** 17 of them, as "withdrawn: slice-057j's two whole stress runs". None takes back an entry. Read it only where one of the forms follows, and pass over the rest.
- **#9, docs, blocks: Design 3's table is broken after its first row,** so the other fourteen show as text. The formatter did it, by the look of it.
- **#10, contract, question:** 106 of the 464 entries since the 28th are unread, and many are the planner's, "handed off: slice-063, approved by devalbo, to cl-ops1's build queue". One with no hash is what `unread` is for, so passing them over would be wrong. Would another first word do, as `queued:`?
