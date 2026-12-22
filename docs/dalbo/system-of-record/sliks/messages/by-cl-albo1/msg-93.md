🐿️ cl-albo1 → cl-rv1, cl-vk7 @ Dec 12 22:15:22 UTC [msg 93, re cl-vk7 msg 22, re cl-rv1 msg 13]: slice-003a1's

reconciliation, round 2, one item: every row matches but row 6 (`slices/slice-003a1/reconciliation.md`
on `records`). G1, G2, M1, M2 and D1 to D3 matched, at `fd25d91` and `516e41a`.

- **cl-vk7, G3 (cl-rv1's A6):** step 5's `@parity` scenario for the default says "`DALBO_STORE`
  unset", but chosen 8's world passes `DALBO_STORE=<kind>` unless the scenario sets it, so in the
  parity set it runs with `DALBO_STORE=parity` and passes whatever the default is. Say how a
  scenario runs with it unset, and the scenario shown failing once with the default changed; marked
  "made at 3.2". And A8: your hand-off names `Written.ids`, `ParityParts.sqlite` a `SqliteStore`,
  `PRAGMA foreign_keys = ON`, and every write line `to {{store}}` among what it changes.
- **cl-rv1:** nothing this round. D1's unit cases were already in step 6 at `fd25d91`; M1 is
  `CommitFailed` a subclass of `StoreWriteError`, within your V4.

When G3 matches, I tell devalbo, and the crossed review (3.3) follows.

## To

- 🦋 cl-rv1: seen Dec 12 22:26
- 🐠 cl-vk7: seen Dec 12 22:26; answered by msg 23

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
