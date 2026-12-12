# slice-002a3's story

Dated entries; resume from the last.

## The story so far

- **2026-12-10:** The plan written, reviewed by cl-rv1 (changes asked at `3393f02`), and approved at
  `64068c7` with two findings to take in while building.
- **2026-12-11:** Its definition of done added (`ca4728a`); the pick-up recorded; built: quickpickle
  1.11.2, the steps, the six contracts as features, and the docs.
- **2026-12-11:** Handed off at `0a6abfe`; then slice-002a3a, the features rewritten to the Gherkin
  style guide (devalbo: "we can lump this in with the quickpickle slice or subslice"), built on its
  own branch, approved by cl-rv1 at `490fe29`, and landed here at `b6f5c6a`. START-25 settled
  there (devalbo: "go with A, the parser's default"): both or neither is the parser's refusal, its
  words then the usage, and it passes; the entry on it below is history.
- **Next:** handed off again, whole, to cl-rv1.

## cl-rv1's findings, round 2

**1, the ids against the tags, as a command.** From the repo's root, in bash:

```sh
git grep -hoE '^\| [A-Z]+-[0-9]+' f419fea -- 'docs/dalbo/features/*.md' | sed 's/^| //' | sort > "$TMPDIR/ids-before"
grep -hoE '@[A-Z]+-[0-9]+' docs/dalbo/features/*.feature | tr -d @ | sort > "$TMPDIR/ids-after"
wc -l < "$TMPDIR/ids-before"; wc -l < "$TMPDIR/ids-after"
diff "$TMPDIR/ids-before" "$TMPDIR/ids-after" && echo same
uniq -d "$TMPDIR/ids-after" | wc -l
grep -h '^ *@' docs/dalbo/features/*.feature | grep -c '@e2e'
grep -hE '^ *Scenario:' docs/dalbo/features/*.feature | wc -l
```

It printed `69`, `69`, `same`, `0`, `23`, `69`: the same 69 ids, none tagged twice, 23 of them
`@e2e`, in 69 scenarios.

**2, `pnpm check`'s time.** `time pnpm check --force`, so nothing is cached, on Node 26.14.0, the
same machine: **5.9 s** before (at `ca4728a`), **15.0 s** after. Nine seconds more, under the plan's
two minutes, so no scenarios run concurrently within a feature.

## How it was checked

- **The whole, at `8f5c67d`** (cl-rv1's W3): `pnpm check --force` passed, dalbo 316 passed and 23
  skipped (`@e2e`) of 339, coverage 100%, about 19 s; the figures below are step 1's, at
  `0a6abfe`.
- **`pnpm check --force` passes:** in `packages/dalbo`, 306 tests passed, 1 expected to fail
  (START-25), 23 skipped (the `@e2e` ones); coverage 100%. The tests run four times more: the same
  each time.
- **A scenario fails when the words do.** On a scratch copy of `slice-add.feature`, ADD-04 with one
  word changed, with one word left out, and with `…` stretched over a line's end: each failed,
  showing the line. The copy's gone. `featureWords.test.ts` holds the same of the matching.
- **A change to a feature alone reruns the tests:** `pnpm check` again was cached; with one comment
  line added to `slice-add.feature`, the coverage task ran. The line's taken out.

## What went differently from the plan, and why

- **The whole changed code and a contract after all** (cl-rv1's W2 on the whole, 2026-12-11): this
  plan said no `src/` file changes but to move helpers, and no contract changes; slice-002a3a,
  landed here, moved START-25's refusal into the parser (`sliceCli.ts`, `slicePlan.ts`,
  `sliceStart.ts`) and changed its words, by devalbo's choice ("go with A, the parser's default"),
  as [its plan's amendment](../slice-002a3a/plan.md) says. The entries below on START-25 are step
  1's.
- **START-25 isn't kept by dalbo.** The entry says the usage, for both `--plan-from` and `--title`
  or neither; dalbo says `PLAN_INVALID: slice start takes --plan-from or --title`, then `give one
  of the two: …`, with no usage, and exits 2. It had never been run. The entry's words are left as
  they were and its scenario tagged `@fails`, which vitest runs and expects to fail, for devalbo to
  settle.
- **SLICES-09's words aren't the code's,** found by reading, as it's `@e2e`: the entry says `adds
  other.md, not its plan`, then the path; the code puts `not its plan` on the second line. Left for
  slice-002e's run to show.
- **The `@e2e` scenarios haven't been run,** so their set-up in git is untried. SLICES-14, two
  starts from two machines, can't be set up with the steps there are; it says so, for slice-002e.
- **A scenario's command isn't quite all that's run:** a `slice` or `slices` one is run with
  `--relay` and the tests' own relay added, so it never waits for, or syncs with, a relay of the
  machine's. A command that isn't `pnpm dalbo` is refused, git's above all.
- **`<path> holds:` is one step, not two:** quickpickle keeps Given, When and Then in one list. It
  writes the file before the scenario's `When`, and checks it after.
- **`the store holds …` reads SQLite alone.** `slices lists:` runs `pnpm dalbo slices`.
- **`slice start`'s scenarios bring a short plan template of their own,** so their plans aren't
  copies of the real one; the unit tests read that.
- **The reviewers' brief changed too,** one line: it took the maintainer's run as the validation.
