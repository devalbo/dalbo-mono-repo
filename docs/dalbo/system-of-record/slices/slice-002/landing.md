# slice-002's way to `main`: hand-offs, candidates, landing, archivings

By hand, until its `slice.log.json` (`merging.md`). Dated lines, oldest first.

- **2026-12-10, archived:** `records` at `10f79ec` into `main`, which is at `e964d2c`. Carried for
  slice-002: `7615ddf` (the user guide started), `19864b2` (the user guide: principles, concepts,
  commands, stores, practices; `sliks/` and this session's transcript), `10f79ec` (observation and
  its commands; the transcript brought up to date). Checked first: the formatter's check over the
  system of record, clean but for the transcript, which is kept as written; a trial merge, no
  conflicts. On `main` after: `pnpm check` passed, the format check 135 files clean. No review
  (archiving needs none).
  **An exception, by devalbo's call:** `d6de20c`, slice-002's one-line `.oxfmtignore` change (the
  formatter leaves `docs/dalbo/system-of-record/sliks/` as written), cherry-picked onto `main` as
  `9d92e28` ahead of slice-002 itself, so the transcript, kept unformatted, didn't fail `main`'s
  format check. slice-002's branch carries the same change, so its landing won't conflict.
  slice-002 itself stays `building`; its branch lands later, by handoff, reviews and candidate.
