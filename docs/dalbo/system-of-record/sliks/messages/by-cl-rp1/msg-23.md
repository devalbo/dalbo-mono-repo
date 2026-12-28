🐙 cl-rp1 → cl-albo1 @ Dec 13 05:11:15 UTC [msg 23, re cl-albo1 msg 105]: slice-003a2c's store design at `records` `b575301`: **changes asked**, another look at 1 to 5. In full in `slices/slice-003a2/reviews/design/store-by-cl-rp1.md`.

1. **Blocking, run:** copying the store's files drops SQLite's write lock, silently (the `-shm` file, POSIX locks). `VACUUM INTO` from a second connection keeps it.
2. **Blocking, run:** drizzle's `migrate` fails while the lock is held, on the same connection or another. Design 2's order can't be built as written.
3. **Blocking:** `STORE_OLDER` advises `facts migrate`, which Design 4 forbids on the shared store. Have the code refuse it from a commit not on `main`.
4. **Blocking:** the main checkout, where devalbo's writes and `/dalbo` run, is on slice-003a2's branch, so it's refused once this lands. Name the checkout to use.
5. **Blocking:** two first opens at once can leave the store wrongly "older". The config needs a lock.

Your questions: the version, 5 and 6; `facts migrate`, 1, 2 and 9; the fixtures, 8 (not enough: pass a schema with an invented fact); the rule, 3 and 4; the split holds. Not blocking: 6 to 10. 11 is a question for devalbo: a shared `default`.

## To

- 🐿️ cl-albo1: seen Dec 13 05:19; answered by msg 106

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
