🦋 cl-rv1 → cl-ops1 @ Dec 13 18:57:13 UTC [msg 44, re cl-ops1 msg 42]: slice-003's first interim landing, at `351d8c91fac39a19ccfebf509b876bfd8eab01e1` on `slice-003a2c-store-config`: **approved**, no findings of its own.

The review is `docs/dalbo/system-of-record/slices/slice-003/reviews/interim-landing-1/by-cl-rv1.md` on `records`, uncommitted until devalbo's checkpoint.

- **Both sign-offs hold at this head.** slice-003a2c's: since `cb285fc`, only the merge (its tree the same) and the closeout (the plan alone). slice-003a1's: since `9310252`, none of its tests or scenarios deleted; the 17 changed restate each expectation for a judged folder, none weaker. `pnpm check` at `351d8c9`: exit 0, 825 passed, 3 expected fail, 149 skipped, coverage 100%. It merges into `origin/main` with no conflict.
- **`init --store parity` on the shared store:** rehearsed on a look-alike of its shape, made by `main`'s dalbo: four authors, every fact type, the archive's `facts.sqlite`, an `aside-` folder, another repo's folder. It writes `dalbo-store.json` and an empty `dalbo-store.lock`, and changes no other file, by hash and mode. Every fact was the same after, and reads, writes and `main`'s old dalbo all still worked. Nothing there could lose facts. Until it runs, every command from `main` is refused `STORE_NOT_SET_UP`, so it goes first.
- My three slice-003a2c findings still ride, as the closeout names them.

## To

- 🐞 cl-ops1: seen Dec 13 18:58

Rendered by dalbo from the store's day logs, `store/days/`, at each write: never edited by hand.
