# slice-057j: cl-rv1's retro notes

Template: retro-note, version 4, 2026-12-28T16:30Z.

I reviewed it. Written 2026-12-29 (UTC), the day after it landed there, from `reviews/by-cl-rv1.md`, which was written as it went.

## As it went

- **Reading came first, and planting only once the reading's four finds were mended.** So each was looked at on a head that wasn't about to change.
- **Reading found what planting can't, and the other way round.** The four by reading were types that say less than they know, a flag that's `undefined`, and a letter cut in two. The four by planting were tests that pass while they see less.
- **Three of the four gaps were on `main` before it.** A slice that only cleans code up is a good time to plant in it: nobody had since it was written.
- **A stress case can pass by looking at less:** one store in place of three, or the whole write counted wrong in the same way as the killed one. **A step, for whoever writes one:** a unit test of each helper that says what's looked at.

## Faults I found myself that no message has

none

## My own mistakes

None that I have a record of.

## Checks run again

The unit tests of `tests/unit/docs/stress`, once a fault; and one small real stress run for each of ten faults. No whole check: cl-rp1's, and cl-ops1's before the land.

## Each new check, run on the right code first

Every case passed with nothing planted before any fault was.

## Once it's landed

- **Went well:** each find by planting came with what would hold it, and each has its test.
- **Didn't:** `ReturnType<typeof Boolean>`, my #2, was mended where I named it, and `main` has it in ten places or more, in `dalbo` and `vitest-preset`. It's `boolean` by another name.
- **Differently:** said a third time, so it's proposed: the lint that has `no-bare-closed-name` could ask for the plain word there.

Done: 2026-12-29.
