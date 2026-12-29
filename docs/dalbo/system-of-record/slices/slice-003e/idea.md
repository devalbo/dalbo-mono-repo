# A landing as a list of checks

An idea, by cl-albo1, 2026-12-28 (UTC). slice-003e, added that day; after slice-003a4, which keeps each check's result. **What done means is agreed** (devalbo, 2026-12-28: "yes"; and its first point as it is now, 2026-12-29: "yes").

## devalbo's words

To cl-ops1, 2026-12-28 (cl-ops1/1128):

- As slice-052a's check was stopped at nine minutes, and had to start over: "if we're breaking things down into verifiable checks, can we describe a landing as a series of check assertions that needs to be tracked, not as a single run that has to be done?"
- On hearing that a pass would mean it really ran: "we can still benefit from moon caches, too... yes, have albo1 do that".

And to cl-albo1, 2026-12-23, of a candidate's check: "for cleanliness of process, we should always run a candidate check, but i'm ok leveraging caches for prior results"; "we should design our processes towards this".

## Done when

1. **One command, given a slice, shows every step left till it's landed,** worked back from landed: each with its proof, or whose move it is and what it waits for. Among them each check for `main`, the review, the landing page read, `main` not moved, and devalbo's go.
2. **A check that has passed stays passed** while all that could change its result is the same (slice-003d), whichever run it was in, as moon's cache has it till slice-003d is built. A stopped run loses nothing that had finished.
3. **What changes unticks itself:** a check whose files changed, as when `main` came in, is to run again, and only that.
4. **A failure stays on the list.** One that failed and then passed over the same files shows both, and somebody says why.
5. **Nothing lands with a line open.**

## Worked back from landed

devalbo, 2026-12-29 (UTC), to cl-albo1: "we should be able to frame this as landing a single slice and back-calculating everything that has to happen to get it to landed, right?"

**Agreed by devalbo, 2026-12-29: "yes" (ask 244).** `landed` is what's wanted; each thing it needs is looked for, and what that needs in turn, down to what can be done now.

- **What each step needs is written once, as data,** and the list is worked out from it, never kept: so nothing is ticked by hand that dalbo can look up.
- **It goes back only as far as the slice hasn't been:** one being built has its hand-off, review and landing ahead of it, with "built" as one line.
- **Slices that land together share the candidate's lines.** One that's sent back holds up those with it, and each one's list says so.
- **Some lines can't be known yet:** which checks have to run again isn't known till the candidate's commit is made. They're shown as "not known till then", never guessed.
- **Others that ask the same:** slice-068, a hand-off's checklist, is a part of this list; slice-046g, what each landing waits for, and item 117, the critical path, are ways to look at it; slice-034, the Petri net, is a picture of the same steps. One set of steps for all of them.

## Where each line's proof is today

Looked up by cl-albo1, 2026-12-29, on `main` at `16cc9668` and in [slice-034's fields](../slice-034/fields.md).

| Line                                                      | Its proof                                                          |
| --------------------------------------------------------- | ------------------------------------------------------------------ |
| started, landed                                           | rows, written today: `sliceStartedOnBranch`, `sliceStateSet`       |
| each check, over which files                              | slice-003a4's logs, on this computer                               |
| `main` not moved, a slice landed before it, all committed | git, asked as the list is shown                                    |
| handed off, signed off, landing page read, sent back      | no row: a line under a message's `## Entries`, which nothing reads |
| devalbo's go                                              | nowhere till after the land, in the state's `--because`            |

slice-003b, approved, writes a row for a hand-off and a sign-off, by a command or by that same entry. It waits for slice-035, which is to be approved again once slice-049 is going. **Till then this slice reads the entries** (devalbo, 2026-12-29, "yes", ask 245).

## A pass from the cache

**A landing uses it from now, and the daily runs everything afresh** (devalbo, 2026-12-28, to cl-ops1: "let's have landing checks use cached results, then dailies can do everything afresh"; and, an hour before: "yes, we should rely on doing cache well/correctly... if we aren't, that's something to fix"). Once slice-003d is built, it's a pass from a clean room, by a check whose list of files is proven (devalbo, the same day, "yes" to slice-003d's definition of done).

**It could be told a check at a time, and not as a run at all** (devalbo, 2026-12-28, to cl-rp1: "in theory, ideally, running pnpm check on the whole repo at a certain commit, could be decomposed into a run per check/snapshot, and be ascertained that way, right?"). So the list's rows are made from the commit's own tasks, and one with no result is said (cl-rp1/834).

## Known

- **`scenarios-whole` is never from the cache,** by choice (slice-031d), so that an ordinary pass is never taken for one. For a landing to rely on the cache, this slice makes it one that can be, with a mark no ordinary pass has.

- **The scenarios are one check, and 16 of the 19 minutes.** Nearly any change to dalbo's source runs them all, so the list saves little till they're in parts (slices 031j and 049).
- **slice-068's checklist is much the same thing for a hand-off:** one kind of list for both, if it fits.
