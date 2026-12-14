# A backlog item, waiting to go in: ids given out under the lock

**In the backlog, 2026-12-13:** `docs/requirements.md` on `slice-003a2a-facts`, items 80 and 81, to be 82 and 83 once `main` is merged in, as `main` has an 80 and 81 of its own; this file was its draft.

To go into `docs/requirements.md` with the stubs item, once a branch with the backlog is next touched.

**Ids given out by one factory, under the store's lock.** devalbo, 2026-12-13: "we might need an ID generator/factory based on lock sometime soonish". Seen that day: a slice was planned in notes as
slice-013 before it was added, and adding another first would have taken its number. Today `slice add` works out the next free id from what's stored, and two adds at once could give the same one.

- **One place gives out ids,** for every kind that has a short one (slices, and later anything numbered), under `dalbo-store.lock`, the one writer's lock (slice-003a2c), so two can't take the same.
- **A number can be reserved before what it's for is added,** so notes, a plan or a message can name it: `dalbo slice reserve --name "<name>"`, the reservation a row, given up if never used.
- **Sliks' numbers too:** each sender's next, given out the same way, not counted from a folder.

Near: slice-003a2a's ids (worked out once, carried); slice-012, sliks' numbers; item 43, the lock.
