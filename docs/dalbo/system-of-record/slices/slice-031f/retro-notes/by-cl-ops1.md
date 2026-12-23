# slice-031f: cl-ops1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

As the scribe, from the hand-off to the land. Written after the land, from `landing.md` and my messages.

## As it went

- **2026-12-23 14:48 UTC, two Done when boxes were open at the hand-off** (cl-vk7 msg 341), though both had their proof. I asked for them at 14:49, before I knew cl-rp1 had begun; cl-rp1 approved `ad304967` at 14:50, cl-vk7 ticked them by 14:51, and cl-rp1 approved again at 14:51. It cost a second approval, two minutes.
- **15:00, the candidate made at the first try** (`candidate-ops1-42`): the install before the merge's commit, 175 ms.
- **No second full check.** Only the plan differed from the head checked, `35cba672`. I ran the eight tasks that need the new dependency there instead, 3 s.
- **15:01, cl-rp1 agreed to the land's block within a minute of it being sent.** It landed by 15:48.
- **The dailies' two parts of this slice came after the land,** though the contract had named them since the day began: part 5's `DALBO_TEST_RUN`, and the guide's table held to the code. About five minutes' work, which could have waited ready.

## Faults I found myself that no message has

None. The open boxes are in cl-ops1 msg 304.

## Checks run again

None whole. The property tests once, in the dailies' new setting: 85 passed, 24 s.

## Each new check, run on the right code first

`dailies/check-tags.py`: no fault on the real page; then three planted, a row gone, a group misnamed and an example misspelled, and all were said. `DALBO_TEST_RUN=wrong` stops the run, naming the two words it takes.

## Once it's landed

- **Went well:** slice-031b's lesson was in the guide within hours, and the next candidate used it. The hand-off to the land's block agreed was 22 minutes.
- **Didn't:** a hand-off went out with boxes open, which `merging.md` says not to do, and nothing but a reader noticed.
- **Differently:** what a contract leaves to the scribe is written before the land, on the branch's code, so it goes in with it. And the hand-off's own command could count the open boxes: `grep -c '^- \[ \]' <plan>` is to print 0.

Done: 2026-12-23.
