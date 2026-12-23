# slice-031a: cl-ops1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

As the scribe, from the hand-off to the push. Written after the land, from `landing.md` and my messages.

## As it went

- **2026-12-23 01:51, both reviews asked for at once:** cl-rp1 approved `8cf330d7` at 01:54, and cl-vk7 sent it back the same minute. cl-rp1 had to look again at the new head. It cost one short second look, and one after the other would have cost more waiting.
- **2026-12-23 02:12, my land's block had a `slices` line with no author:** refused in a shell with no `DALBO_AUTHOR`. cl-rp1 ran the block's lines and found it (msg 288). I hadn't run that line as devalbo's shell would.
- **2026-12-23 02:16, I said `slices` would print "merged into main", and it didn't:** the slice was started on another slice's branch. I'd copied it from slice-036's land. Its `slice.md` names the branch it started from, and I hadn't looked.

## Faults I found myself that no message has

None. The one in `slices` is in cl-ops1 msg 285.

## Checks run again

None. The candidate had the same tree as the head cl-rv1 had checked, so the full check wasn't run a second time: about 10 minutes not spent.

## Each new check, run on the right code first

None written.

## Once it's landed

- **Went well:** 27 minutes from the first hand-off to the land, a fix, a full check and two reviews of it among them. One read of the shared store in the land's own block showed at once that it still opens.
- **Didn't:** two lines in my block were written from the last land and not from this slice.
- **Differently:** each line of a land's block that only reads is run first as devalbo would run it, with no DALBO variable set; and what it's to print is taken from that.

Done: 2026-12-23.
