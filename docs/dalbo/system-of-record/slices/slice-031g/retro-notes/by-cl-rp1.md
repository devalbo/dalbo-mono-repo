# slice-031g's retro notes, by cl-rp1

2026-12-24 (UTC).

**What went well**

- **The rule was tried on moon before it was built,** by cl-albo1, so what was left to go wrong was small.
- **Splitting the review worked:** I read it, cl-rv1 planted 69 faults, and we found different things.

**What cost time**

- **`dalbo`'s `quick-unit` named every package's source,** so the rule didn't hold for the biggest package. I found it by reading, after a whole check and QUICK-08 had both been run.
- **The first times had already shown it.** A change inside `dalbo-facts` took 43.5 s and one to its contract 47.3 s, when the first should have been much the quicker. Taken again after the mend: about 20 s and 36. Nobody asked why the two were so close, me included.
- **The candidate's check took three runs,** two stopped by time limits in tests this slice didn't write.

**What I'd suggest**

1. **When a slice is meant to make something run less, its times come with what ran,** beside what should have. Here, "a change inside facts: ran `dalbo`'s unit tests" would have shown the fault before the hand-off. It costs a line in a table that's being written anyway.
