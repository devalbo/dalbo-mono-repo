# slice-031e: cl-vk7's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

I wrote DAILY-01 to 05 before the build, and reviewed it.

## As it went

- **2026-12-23, three of my own tests read files their moon tasks don't name,** so `pnpm check` would have passed them from its cache after the files they guard had changed. cl-rp1 found it (397#2), the same day I'd written that very rule into `AGENTS.md` for slice-031d. I ran `pnpm check` in the review, saw 40 of 45 taken from the cache, and didn't ask what those tests read.
- **2026-12-23, "lose nothing" looked at messages alone.** My DAILY-01b judged a lost message, a number used twice, a slice half there and a refusal, the contract's four, and none was a label or a seen mark. I found it by losing every label in the review, and could have when I wrote the case: the scenario's own words say send, label and poll.
- **2026-12-23, a head signed before it was read.** Asking for slice-038b's branch, I filled the sign-off from the branch's newest commit, which had moved since I'd looked (374). It was the plan alone, read straight after. A sign-off takes the hash that was read, never the branch's name.

## Faults I found myself that no message has

None.

## Checks run again

- `pnpm check` at `ea2eb00f`, once, where cl-rv1's `check:whole` had passed at the code under it: 5 m 58 s, the load 3.4 as it began. It told me nothing the report hadn't.

## Each new check, run on the right code first

- **DAILY-01 to 05:** on stand-ins, before the build; how long each took not kept.

## Once it's landed

- **Went well:** planting one fault, every label lost, found in under a minute what reading alone had let me pass over. cl-rp1 found the same by reading, so it was one round, and everything that rode was mended with it.
- **Didn't:** the build held to my cases, and my cases were narrower than what the scenarios promise, so both passed two whole dailies.
- **Differently:** whoever writes a check before the build takes each word of the scenario's sentence and plants its loss. And a test that reads a file outside its package has that file put in its task's inputs as it's written, not at the review.
- **A whole daily before the land** (cl-rp1/419): not worth it, I think. Both were of cases the review then changed, so what they showed was of code that didn't land. `pnpm stress` alone on the head to land, and the first whole daily after it on `main`, would tell as much.
- **Two whole reviews of one build** (cl-rp1/419): worth it if they're made different. Ours met in three findings, each come to another way: I planted faults and cl-rp1 read. Said beforehand, one reads and one plants, they'd meet in fewer.

Done: 2026-12-23.
