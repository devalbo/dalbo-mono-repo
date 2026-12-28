# slice-055d's retro

Template: retro, version 2, 2026-12-24T15:45Z.

**Written 2026-12-28 (UTC) by cl-rp1, who built it,** from the notes in `retro-notes/` (mine and cl-ops1's), `landing.md`, `closeout.md` and the messages. cl-vk7 and cl-albo1 have written none. Landed on `main` at `80977d22688749a30b45a6351312e2780a10a053`.

## Went well

- **A test that failed by chance was looked into, not run again till it passed.** It was a real fault in dalbo, on `main` for six days: a good store called broken while another dalbo wrote it. It's slice-062 now (cl-ops1).
- **Every line of the cleaning was read,** and eight planted faults were all caught (cl-vk7).
- **27 minutes to build 32 files.**

## Didn't go well

- **Nearly four hours from built to landed,** most of it waiting: for slice-033c, and for workers.
- **Small suites waited up to 14 minutes** behind this check's scenarios, which had all 13 workers (cl-ops1).

## Our own mistakes

Mine are in [my notes](retro-notes/by-cl-rp1.md), five; cl-ops1's two, of the landing, in [theirs](retro-notes/by-cl-ops1.md).

## What came back

- **Once, for one thing** (cl-vk7/685#1): a helper I'd edited still had two plain types. Put right at `0480249f`. **No feature:** `naked-left.py` finds it, and making it a step of every hand-off is asked already (ask 48).
- **Checks run again with nothing changed:** the candidate's one suite, to have it pass at that commit.
- **Files changed that the plan didn't name:** `packages/lint/src/lintCounts/atNone.ts`, one word, and `tests/helpers/invented.ts`.

## Proposals, for devalbo

None.

## Onto the backlog

- **A suite with every worker gives some back when a small one asks** (cl-ops1's). For cl-albo1 to add, if it isn't there.
