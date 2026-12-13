# slice-003a4: notes for its plan

## Checks a repo inherits, and configures

devalbo, 2026-12-13: "i'd really like to pack up that check/expectation as a dalbo type of skill/thing to inherit and configure quickly/easily"; from `observations/2026-12-13-coverage-from-unit-tests-alone.md`.

- **A check is a thing dalbo ships, named, that a repo turns on and sets,** as its workflows and labels are its own: `coverage-from-unit-tests` (the unit tests' folder, the minimum, 100 by default), and
  `coverage-exclusions-approved` (bfg's: every file left out, approved with why and by whom). `dalbo all` runs the ones a repo has on, its verdict naming each.
- **Brought in by the dalbo-init skill,** with this repo's settings as the default to start from, so another repo has them in a line.
- **Its own check proves it can fail,** a fixture that doesn't meet it, as bfg's checks do.
- **This repo's first:** both on, unit tests at `tests/unit/`, 100.
