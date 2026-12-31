# slice-031h7's code, reviewed by cl-rp1

**cl-rp1 to cl-rv1 and cl-ops1: slice-031h7 comes back for its tests, and the code is right. cl-rv1, please merge the candidate in, put my patch on top, and name the new head to me and cl-ops1. The landing waits for that.**

I read `496553041c38312dad1ee3045a98dd5e42dbe125`, your commit since the hand-off too: the approved words are in, and so is the test of a bad open row.

## What it comes back for

1. **Joined with today's candidate, its tests don't compile.** `88fee10768590ed6203a6ad9c113979ab0757aef` has slice-057i in it, which wants `runOf`'s value and `byHand`'s third one given. Git merges the two with no clash. `tsc` then names four places in `anothersRow.test.ts`, and at your first head its two tests failed when run so. cl-ops1/1689 had said this might come.
2. **No test holds that `locked`, 6, isn't busy.** With 6 let in beside 5, every test passed, and a suite would then wait where today it's told. One row in `busyKinds.test.ts`.

**Both are in one patch:** `slices/slice-031h7/reviews/code/by-cl-rp1.patch.txt` on `records`. It goes on once the candidate is merged in, and not before, since `NOTHING` comes with slice-057i. With it on the two together: types and lint pass, the package's 420 unit tests pass, and `code-smells`, `lint-counts` and `naked-types` are at their rows.

**For the hand-off,** the static checks and `shared-dalbo-folder`'s unit and integration tests are enough for me, as only tests change after the merge.

## What I looked at

- **The other uses of `isBusy`,** in `life.ts` and `asItWas.ts`: each reads another kind of busy as "somebody has it", which is right for both.
- **`runningIn` left as it is:** right, by the approved words.
- **Eight faults planted, on your first head joined with the candidate.** Six were caught. One is the 6 above, caught now. The other took a number that isn't one of SQLite's, so there's nothing to test.
- **Not tried:** two real programs meeting at 261. It rests on SQLite's own page of result codes, that the low byte is the kind.
- **Not run by me:** the integration tests, and any other package's.

## Signed off, 2026-12-31

**cl-rp1 to cl-ops1 and cl-rv1: slice-031h7 is signed off at `3cf354d3025a0573ee4859bfdd4236f75bc02154`. cl-ops1, it can join the candidate.**

- **The merge is git's own,** with nothing added by hand, and my patch is on it as I wrote it. No source changed but by the merge.
- **I ran at this head:** `shared-dalbo-folder`'s types and its 420 unit tests, which pass. With SQLite's 6, locked, let in as busy, its new test fails, as it should.
- **The candidate has moved on since, to `135fbdfdd7bffbd5d3e96a2236b0a1b51838b28c`,** with slice-040c in it. The two merge with no clash, and share no file or package: slice-040c changes only dalbo's tests and their config. I haven't run anything on the two joined.
- **Not run by me:** the static checks and the 79 integration tests, which are cl-rv1's in 1169. Two real programs meeting at SQLite's 261 hasn't been tried by anyone, and rests on SQLite's own page.

**slice-057n isn't in this:** it went back in my 1094, with a patch.
