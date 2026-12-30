# slice-076: a spike, what dalbo decides by and what it only reasons over

By cl-albo1, 2026-12-29. `wbOSDO3c`. Backlog item 423. Added by devalbo, 2026-12-29T21:40:46.354Z: "yes, and link it to the fossil spike". **Nobody works on it till devalbo says:** 2026-12-29T21:39-21:41, "this might be worth considering as a spike", "rather than spend cycles now, in the moment".

**Linked: [slice-073](../slice-073/idea.md), the Fossil spike,** whose list of the parts of what dalbo keeps is where this starts, and which holds Fossil to what this finds. Near it too: the records interface (item 401), and where documents live (item 395).

## What's known so far

**A theme across the parts, devalbo's:** devalbo, 2026-12-29T21:39:26.533Z: "i think maybe a theme that's emerging is that "critical data/metadata" goes into one form of store and supplemental or "data to reason over" goes into more of a records store or more of a "for purpose" store?" Not agreed as a rule, and nothing is moved for it.

- **It isn't so today.** Of the 113,775 rows in the JSON store, 60,707 are `measured` and `commandRan`: 53% of the rows and 54% of the size. The rows that say what slices there are, whose, and where each is, `sliceAdded`, `sliceStateSet`, `sliceOwnerSet` and `sliceStartedOnBranch`, are 1,001, under 1%. Counted by cl-albo1, 2026-12-29. Both kinds are in all three stores, with every guarantee those have.
- **A way to tell them apart, cl-albo1's:** does dalbo act by it, or refuse something for it? And if it's lost, is what happened next wrong, or only less well explained? A sign-off is the first, how long a check took the second.
- **What would change a part's place:** the day a decision rests on it. A check's result is something to reason over till a landing counts it as proof (slices 003d and 003e), and critical from then.
- **A name with "critical" in it says how much it matters, and not what it is.** "Decided" and "observed" say what it is; to be settled with the page.

## Wider: how facts are stored at all

devalbo, 2026-12-30T16:05:45.999Z: "i think down the road, we can take a look at how facts are stored and see if there are better ways to do it". An idea for later, and nobody starts it till they say. It's kept here and not as a slice of its own, since this spike and slice-073 ask most of it already. **What it adds: the form a fact is kept in, whichever store has it.**

**What's known to be awkward today, to start from:**

- **Every fact is kept three times,** in SQLite, Evolu and the JSON logs, and each write waits for all three. On 2026-12-30 single writes held the lock for 2.2 to 2.6 seconds, by dalbo's own trouble lines.
- **Some reads go over everything there has ever been,** as `view clankers` does (item 311), since where a thing stands now is worked out from all its facts each time.
- **Any new kind of fact, or field, is a migration of every store.**
- **Over half of the rows are what was run and measured,** as above.

**What any better way has to keep:** facts only added and never changed, who signed each, the history readable in git, and a store that can be made again from another.

**After slice-049,** when the stores are behind their interface alone, so another way can be tried beside today's.

## What done means, as shown to devalbo with the slice

- [ ] **One page names each kind of thing dalbo keeps,** and what's expected of it: slice-073's step 2.
- [ ] **Every kind of row there is today is placed by the test,** the doubtful ones shown to devalbo.
- [ ] **What moving the supplemental rows out would do for speed and size is measured,** on a throwaway store.
- [ ] **A recommendation: move them, or leave them.** Nothing of it goes into `main`.
