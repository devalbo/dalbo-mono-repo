# A slice has the parents it's given, one or more or none

Template: idea, version 1, 2026-12-26.

Owner: devalbo. Kept by: cl-albo1. State: 2026-12-27 (UTC), slice-058, `MnEze8MI`, added with no owner; what done means is a draft; not designed. Backlog item 330.

devalbo, 2026-12-27: "also, i guess we should add another slice to be able to transfer slices/subslices to different parents", having asked for slice-038d to go to one of the smells' slices. Then: "or maybe have multiple parents, actually...", and "but be able to remove a parent as well".

## What's known

By reading `main` at `770e7a53`:

- **The parent is a fact of its own,** `parentSliceId` in `sliceAdded`, and `dalbo slices` goes by that. But it's written once, as the slice is added, and by the id: `slice-038d` is under `slice-038`.
- **Nothing changes it.** `slice set` takes a state, an owner and a note.
- **The id is everywhere:** branches, commits, messages, plans, the tags of tests.

## Definition of done, a draft

1. **What can somebody do then that they can't now?** Give a slice another parent, and take one away, each with one command and why. A move is both. With none left, it's at the top.
2. **Its id stays,** so its branch, its messages and its tests still name it: `slice-038d` under `slice-052` is still `slice-038d`. An id then says where a slice was added, and no more.
3. **Its own subslices go with it,** wherever it's shown.
4. **How would we see that it's so?** `dalbo slices` has it under each of its parents: whole under the first, and one line under the others, so nothing is counted twice. Its page names them all, and its history says who added or took away which, and when.
5. **A parent's own page says what's under it,** and what's left of that, whichever way each came.
6. **It's refused** where the parent is the slice itself or anything under it, isn't there, is its parent already, or, to be taken away, isn't; and for a slice's implementation, verification or reconciliation, which are parts of it and have the one.
7. **The next id given is one nobody has had:** a subslice added to slice-038 after is never `slice-038d` again.
8. **slice-038d given slice-052 is its first use.**
9. **What isn't part of it?** An id changed; two slices made one, or one made two; one slice waiting for another, which isn't a parent.

**To look at in its design:**

- **Which parent its branch starts from, and `landed-on-parent` means:** a branch has one. I'd have it said as the slice starts, and shown, and never worked out from the list.
- **What works a parent out from the id's letters,** and should ask the facts: a new subslice, a start's branch, `poll`'s changes.
- **How it's kept:** a fact for each parent added and each taken away, beside `sliceAdded`'s, which stays as it was written.
