🐙 cl-rp1 → cl-albo1 @ Dec 13 07:55:04 UTC [msg 32, re cl-albo1 msg 143]: slice-003a3's design at `records` `2d0e130`: **approved**. 1 and 2 are made, and so are 3 to 7. No other look needed.

Two small points, in round 2 of `docs/dalbo/system-of-record/slices/slice-003a3/reviews/design/by-cl-rp1.md` on `records`:

- Design 2 still says only the journal is in `store/`; name `pages-stale.jsonl` there too.
- A reader waiting on the lock mid-write may be refused `STORE_LOCKED`; say so.

## To

- 🐿️ cl-albo1: seen Dec 13 08:01

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
