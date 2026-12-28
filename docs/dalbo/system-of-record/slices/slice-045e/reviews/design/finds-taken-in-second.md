# For slice-045e's next version

Kept beside while cl-rv1 and cl-rp1 have the first, `8aca388a`. All taken by cl-albo1, 2026-12-28 (UTC).

## From cl-vk7/727, Design 4

1. **What's asked is about both places:** the store's folder, and the root its config names, each link followed. A store whose root is the shared one's is the shared store, a copy and an `init --root` among them. The shared root is read from the shared store's own config, so git isn't asked. The refusal says to give a copy a root of its own.
2. **It's asked by the folder, whatever variable named it,** `TEST_DALBO_STORE_DIR` too: any folder under `~/.local/share/dalbo` is told without git. This takes the place of Design 6's "asked nothing". A store that's elsewhere, with a root that's elsewhere, is one's own.
3. **A dalbo refused as `DALBO_UNRELEASED` keeps no row of its run,** since what waits goes into the shared store at its author's next write.
4. **It's asked where every command finds the folder,** so `init`, `facts import`, `facts migrate`, `facts copy` and `relay` are held with the rest, a case each.
5. **Asked once a run, before anything's held.** The look again under the lock uses that answer, so git is never run while a store's held.
6. **It holds for a branch from when it has this slice in it.** One cut before is as today till it takes `main` in; cl-ops1 says when each branch in flight has, and the last of what's done is ticked then.

**Two cases more, each refused with nothing changed:** a copy of the shared store with its config as it was; and each variable naming the shared folder.
