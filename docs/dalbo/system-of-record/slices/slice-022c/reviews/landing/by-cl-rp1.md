# slice-022c-secret-tests into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-022c, the secret tests, test values from parts, the push
scan and property tests a pattern.

## Round 1, 2026-12-16, on `16ba954ab49c4079f4da90a158f49df120ed9c6b`: approved, one nit riding

Asked in cl-ops1 msg 154, as the plan reviewer into `main`.

**Said first:** I reviewed these designs inside slice-022a's and checked the fold (msg 99). I haven't read cl-vk7's code
review. **Read from git, so no worktree block;** `landing.md`'s last line was this ask before I read and again before I
wrote. **Nothing run by hand:** I read the plan, the diff and the tests, and rely on `pnpm check --force` at `16ba954`,
attested in cl-rv1 msg 190.

**Risk: low to medium,** as cl-ops1 read it. `pnpm check` gains `:scrub`, which fails on any secret-shaped test value, and
the candidate's last step becomes the push scan.

**Checked in git:** 14 commits, none with a body; `git merge-tree` into `main` (`f268453`) clean; no dependency or
migration change; no binary or empty file under `packages/*/tests/` or `docs/dalbo/features/` today.

**What holds, read by name as cl-ops1 asked:**

- **`scrubCheck`'s text-only use** (`check.ts`' `textsOnly`, the bin's arguments): text files alone, counted, each change
  named by file and line, never by content. Nothing given exits 2, and `--pending` without an export is refused. An export
  run is unchanged.
- **`:scrub` in `pnpm check`:** a root task over `@files(testValues)` (`packages/*/tests/**/*` and the features), its
  inputs including the scrubber's own source, so a change to a shape reruns it. 274 files read, nothing to change.
- **The 144 lines rewritten from parts:** `parts.ts`' `wsAt`, `wssAt` and `joined` join back to the same text, so each value
  is what it was. I read the hand-made ones that stand out, the templates and comments: `wsAt(joined("x:y", "@z"))` is
  `ws://x:y@z`, `joined("x=w", "s://a")` is `x=ws://a`, and the length case keeps its count (`ws` and `://a`, six
  characters, as its comment says). The features take `{{a relay address with a login}}`, filled by the runner. A value
  built wrong would mostly fail its own test, since a leak test then finds it kept.
- **`main.test.ts` split into `sliceStartCli.test.ts`** by subject. The relay check is exact again: `toEqual` on the whole
  printed line, where round 1 had shortened it to a regex to fit the lines. That's devalbo's "never squeezed to fit".
- **The property task** in `.moon/tasks/property.yml`, inherited by the `property` tag, with dalbo taking the tag and its
  own task removed. `$DALBO_SEED` is an input, so a fresh seed reruns rather than hitting moon's cache (cl-vk7's finding).
- **The seeded helper** in `dalbo-vitest-preset`, with its own tests, and a seed that isn't a number refused.

**My two design nits, as cl-ops1 asked, each checked against the code (devalbo asked whether they still hold):**

1. **Binary files under `--text`: still holds, but smaller than I first wrote.** `scrubCheck`'s bin reads every file as
   UTF-8 (`readFileSync(path, "utf8")`), and `textRead` judges it line by line with no binary check. cl-ops1's candidate
   words (cl-rv1 msg 189) leave out deleted files (`--diff-filter=d`) and empty ones, not binary ones. No test or feature
   file is binary today, so `:scrub` is unaffected. A changed image or zip in a push would be judged as text, and the worst
   case is a false stop, not a missed secret: random bytes matching a shape make the scan exit 1, and the land waits for
   devalbo. A line in the candidate words, or `--text` skipping a file with a NUL byte. Rides.
2. **Where an opted-in package's property run gets its config: met; withdrawn.** The preset's README names
   `packagePropertyConfig` for `tests/property/` (line 13) and the `property` tag (line 26), which is what a package
   needs to opt in. I'd only have added that the file is named `vitest.property.config.ts`, which isn't worth a nit.

**Verdict:** approved into `main` at `16ba954ab49c4079f4da90a158f49df120ed9c6b`. No smell; one nit rides.
