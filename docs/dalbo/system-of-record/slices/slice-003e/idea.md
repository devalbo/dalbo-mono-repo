# A landing as a list of checks

An idea, by cl-albo1, 2026-12-28 (UTC). slice-003e, added that day; after slice-003a4, which keeps each check's result. **What done means is agreed** (devalbo, 2026-12-28: "yes").

## devalbo's words

To cl-ops1, 2026-12-28 (cl-ops1/1128):

- As slice-052a's check was stopped at nine minutes, and had to start over: "if we're breaking things down into verifiable checks, can we describe a landing as a series of check assertions that needs to be tracked, not as a single run that has to be done?"
- On hearing that a pass would mean it really ran: "we can still benefit from moon caches, too... yes, have albo1 do that".

And to cl-albo1, 2026-12-23, of a candidate's check: "for cleanliness of process, we should always run a candidate check, but i'm ok leveraging caches for prior results"; "we should design our processes towards this".

## Done when

1. **One command shows a landing's list:** each check for `main`, the review, the landing page read, `main` not moved, and devalbo's go; each with its proof, or what's missing.
2. **A check that has passed stays passed** while all that could change its result is the same (slice-003d), whichever run it was in, as moon's cache has it till slice-003d is built. A stopped run loses nothing that had finished.
3. **What changes unticks itself:** a check whose files changed, as when `main` came in, is to run again, and only that.
4. **A failure stays on the list.** One that failed and then passed over the same files shows both, and somebody says why.
5. **Nothing lands with a line open.**

## A pass from the cache

**A landing uses it from now, and the daily runs everything afresh** (devalbo, 2026-12-28, to cl-ops1: "let's have landing checks use cached results, then dailies can do everything afresh"; and, an hour before: "yes, we should rely on doing cache well/correctly... if we aren't, that's something to fix"). Once slice-003d is built, it's a pass from a clean room, by a check whose list of files is proven (devalbo, the same day, "yes" to slice-003d's definition of done).

**It could be told a check at a time, and not as a run at all** (devalbo, 2026-12-28, to cl-rp1: "in theory, ideally, running pnpm check on the whole repo at a certain commit, could be decomposed into a run per check/snapshot, and be ascertained that way, right?"). So the list's rows are made from the commit's own tasks, and one with no result is said (cl-rp1/834).

## Known

- **`scenarios-whole` is never from the cache,** by choice (slice-031d), so that an ordinary pass is never taken for one. For a landing to rely on the cache, this slice makes it one that can be, with a mark no ordinary pass has.

- **The scenarios are one check, and 16 of the 19 minutes.** Nearly any change to dalbo's source runs them all, so the list saves little till they're in parts (slices 031j and 049).
- **slice-068's checklist is much the same thing for a hand-off:** one kind of list for both, if it fits.
