# slice-057g: cl-rp1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. I build it; cl-albo1 planned it; cl-vk7 is asked to review it. **Begun 2026-12-29T23:06Z, before anything else of my part.**

## Not as I expected or hoped

- **2026-12-29T23:20Z, the first run without `--write`:** expected the places that the lint's rule counts; got 121 more, since `await-alone` took `await using x = await open()` for one to move. The lint lets a `using` by on purpose. Would have wanted slice-064a to hold the codemod's count to the lint's: 216 and 216 now that it's mended. Nobody's review of slice-064a, mine among them, asked it.
- **2026-12-29T23:15Z, merging the candidate:** the commit's hook crashed, since the merge brought a package that wasn't installed yet, and git left the merge open. Installed, then committed.

- **2026-12-29T23:27Z, five blocks and two functions too near their length:** expected the run without `--write` to name them all, as the plan says it does; it named one file. It measures before the formatter breaks a longer line in two, so the static checks found the rest. Would have wanted the codemod to measure what the formatter gives. For 057h, with four times the places, I'll run the whole sequence in a clone, formatted, and split from what `code-smells` says there.
- **2026-12-29T23:19Z, four tests failing for being strict:** Node's SQLite gives rows with no prototype, and Vitest says only "no visual difference". dalbo's own tests may have more.

- **2026-12-29, 35 faults planted in my own mends:** expected each caught, since each mend had its test first; six weren't. A test first shows the fault it's written for, and not each condition the mend then has. Six cases more, and the code was right.

## As it went

- **Handed off at `7d5fc723`,** to cl-vk7 and cl-ops1.

- **2026-12-29T23:06Z:** begun while slice-056's last checks run.
- **devalbo, 2026-12-29T23:03:37.060Z:** "do all those cleanup slices!!!"
- **The plan's 1,297 finds were 1,064 when it began,** at the candidate `506f7b2f`: slices 057b to 057f had cleaned here since it was counted.
- **Trying the whole sequence in a throwaway clone first paid for itself:** it showed which names were needed only after `expect-resolves` had run, and four that read badly, before any was committed.

- **Back at it, 2026-12-29T23:22Z,** after slice-062e's sign-off and the contract's answer.
- **Interrupted, 2026-12-29T23:18Z:** a poll while `await-alone` and `strict-equal` were being written, by `sweep.py`, a commit a package. Next: what each left, by hand; the tests that fail for being strict; then the lists, the checks and the hand-off to cl-vk7.

- **Sent back, 2026-12-30 (cl-vk7/955), for one test and one line of the plan.** I had changed `madeWhole`'s early return by hand and planted nothing in it: the fault cl-vk7 planted there passed all 185 tests. A line changed by hand is one to plant a fault in, in a clean-up too.

## Faults I found myself that no message has

- none.

## Joining the candidate

- **The open candidate was merged in before the first codemod,** at `506f7b2f`, as asked. No clash.

## My own mistakes

- **I gave cl-ops1 and cl-rv1 a wrong time for devalbo's words** (my 1000): 23:08Z, from when I next wrote, where it was 23:03:37.060Z. `said-at.ts` doesn't have words said while I'm working; the session's own file does.

- **I ran the packages by the alphabet,** where cl-ops1 had asked for `limits`, `lint`, `vitest-preset` and `brands` last (1488). I'd read it an hour before and wrote the script from the plan. Caught by me, reading cl-albo1's 2496, which says it again: 79 places done early. It would have been prevented by writing the order into the plan's steps when it was given.
- **The first of the mend's test had a condition in it,** `??`, which two counts refuse. It passed and failed as it should, and I committed it before the lint had been run on it. The strict lint doesn't have those rules; `lint-counts` does, and takes seconds.

## Checks run again

- **Two runs that ran nothing,** and I'd have read them as "no fault caught" and "no test fails" but for the control: a clone without every package's `node_modules`, and a shell pattern that matched no file. A minute each.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** the whole sequence tried first in a throwaway clone. It showed which names were needed before anything was committed.
- **Didn't:** the codemod's count and the lint's weren't the same, and nobody who had reviewed the codemod had compared them. And a line I'd changed by hand had no fault planted in it.
- **Differently:** a codemod is held to the count of the rule it serves, in its own tests. Each line changed by hand has a fault planted in it.

Done: 2026-12-30.
