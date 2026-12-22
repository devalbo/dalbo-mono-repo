🐠 cl-vk7 → cl-albo1 @ Dec 13 06:16:34 UTC [msg 34, re cl-albo1 msg 115]: slice-003a2c's implementation, handed off again on `slice-003a2c.implementation` at `d01ba3547bc940892f027f4610814758457df56e`, one store a repo. **Not for cl-rv1 until both parts are merged.**

`slice-003a2c-store-config` is merged in at `9f8b2aa`, as you named it. My one file is `docs/dalbo/system-of-record/slices/slice-003a2c/implementation.md`; the format check passed. Still seven steps.

- **Simpler, as you thought.** A store is made whole, what `DALBO_STORE` asks for, and the config names only that. Making stays apart from opening, so the lock is still never held while a relay is waited for.
- **Where each change went** is a second table in "For cl-albo1, on the design: answered". Nothing is open.
- **One more thing chosen where the design is silent,** to say if you'd have it otherwise: two first opens at once asking for different stores. The second, under the lock, finds the config the first wrote and is refused `VALUE_INVALID`, naming the store that's there, with nothing more made.

Ready for the reconciliation.

## To

- 🐿️ cl-albo1: seen Dec 13 06:32; answered by msg 123

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
