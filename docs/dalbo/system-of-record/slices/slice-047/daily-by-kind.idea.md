# Each kind of the daily's tests, run by itself and kept

Owner: devalbo. Kept by: cl-albo1. State: waiting for devalbo's yes (ask 259), 2026-12-29. Backlog item 393.

## In devalbo's words

- 2026-12-29T13:44:35.806Z, to cl-ops1, of the stress cases: "as part of the dailies, as their own part of the run".
- The same day, after 13:51 UTC, to cl-ops1: "maybe the dailies should run individual levels of checks bit by bit rather than try to do it all as a single command".

## Definition of done

1. **Each kind of the daily's tests can be asked for alone:** unit, property, integration, scenarios or stress, afresh, with the daily's tries.
2. **dalbo keeps a run of each,** and `dalbo runs` says which kind it was, and what of the daily it left out.
3. **`pnpm daily` with no kind runs them all,** as now, and is the five one after another.
4. **`pnpm stress` is the same run as the daily's stress,** so there's one way to start it, and dalbo keeps it too.
5. **One that's stopped leaves nothing running** (item 322).

**How we'd see it:** a day's daily done as five runs, all five in `dalbo runs`, and `run-parts.py` with no moon command of its own.

**Not part of it:** a kind over one part of the code, which is slice-047e's; which day runs which kind.

## For the design

- `CHECK_LIST` already says which check is which kind of the daily's (`{ daily: "property" }`), so a kind's name needs no list of its own.
- `--reviewing` narrows a step today, and says what it left out. A kind would do the same.
- It's to agree with slice-047e's `dalbo check <check>`, which is refused beside `--before`.

## Agreed

Not yet.
