# slice-038a: cl-albo1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

## As it went

- **2026-12-23, why a candidate's check takes minutes: to be gone into at the retro,** at devalbo's word: "don't stop, but include investigation as part of retro". They'd asked "won't check go quick due to moon caches?", and then "i am wondering why it's taking more than a minute".
  - **What was seen:** the candidate, `32870b7d`, is the code `pnpm check:all` had passed at, `72fd0ccd`, and two lines of the plan. `check:all`'s own tasks, without `--force`, at 22:12 UTC: 44 of 45 came from moon's cache in seconds, from cl-vk7's worktree. **`dalbo:scenarios-whole` alone ran,** being `cache: false` in `packages/dalbo/moon.yml`.
  - **Why it is:** slice-031d, "never from the cache, so an ordinary pass is never taken for one", and its contract's table, from cl-rp1/254#5. **By reading, its key already keeps the two apart:** `DALBO_TEST_RUN` is an input, and `DALBO_SCENARIOS` is in its `env`. Not tried.
  - **Plain `pnpm check` is worse on such a candidate, not better:** its scenarios are another task, and `DALBO_TEST_RUN` differs, so its unit, integration, property and seams tests run again too. I started that one first, and stopped it after a minute.
  - **To answer at the retro:** is there a reason for `cache: false` that the key doesn't cover, as the report it writes, which a cached run would have to put back? Does moon keep a `--force`d pass of it for the next run? What would a candidate's check take then? And which other task runs again with nothing changed?
  - **What it leads to:** backlog item 252, `pnpm check:candidate`.
- **2026-12-23, I'd have landed it with no check on the candidate,** by merging.md's "run again only where the candidate's tree isn't the one that passed". devalbo asked "did candidates run for slice 38a?", and it's now a rule that one always does: "for cleanliness of process, we should always run a candidate check, but i'm ok leveraging caches for prior results".
- **2026-12-23, its land waited while I mended designs.** Both had signed at 22:00 UTC and cl-ops1 asked at 22:05. devalbo: "those need to be your highest priority... unblocking others is paramount".

## Faults I found myself that no message has

none

## Checks run again

- `pnpm check` on the candidate, `32870b7d`, 22:11 UTC, stopped by me after about a minute: the wrong command, above.
