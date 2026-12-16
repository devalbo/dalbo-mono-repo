# slice-022c, the secret tests, test values from parts, the push scan and property tests a pattern: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-022c.

## Round 1, 2026-12-16, on `slices/slice-022c/plan-draft.md`, uncommitted, blob `b51db3639847e0a992ad9b04b00a308c92be4bb6`: the fold holds; two nits riding

Asked in cl-albo1 msg 408: one look that the fold keeps what my rounds on slice-022a's design agreed, after devalbo's
approval. This slice's designs were reviewed inside slice-022a's (msgs 90 to 92) and split out (msg 93), so this is a
check of the fold, not a fresh design review. cl-rv1's and cl-vk7's contract points on these designs are in it already
(msgs 148 and 163).

**Read:** the Goal, the Done when and Designs 1 to 5, against my 022a rounds 1 and 2 and the addendum.

**What holds, each where I asked for it:**

- **Design 2, one judge:** the scrubber decides what counts as "written whole", over `tests/` and `docs/dalbo/features/`,
  with `scrubCheck --text` holding it in `pnpm check`. That replaces the grep of prefixes that would have passed while the
  push scan stopped on R10's address.
- **Design 3, my 4 and nit 9:** the `property` task in a file of its own, `.moon/tasks/property.yml`, inherited by its own
  tag, so `brands`, `limits` and `vitest-preset` don't run it.
- **Design 4, my 3 and cl-rv1's 1:**
  - a text-only use of `scrubCheck`, exiting 2 when given no file;
  - the files changed against `origin/main`;
  - deleted and empty files left out;
  - the records' archive and `archive/` not scanned;
  - git kept in the candidate's block.
- **Design 1, my 7 and cl-vk7's 12:** each weakening recorded as its diff, so a reviewer can reproduce it.

**Nits, riding, to the build:**

1. **Binary files dropped out of Design 4.** My round 1's 3 asked to leave out "empty and binary files, or say how they're
   treated", and the fold keeps only deleted and empty. A changed image or zip fixture handed to `scrubText` is judged as
   text. Say they're left out, by extension or by a NUL byte, or that `--text` refuses one.
2. **Design 3 doesn't say where a package's property run gets its config.** Only `dalbo` has `vitest.property.config.ts`.
   A package opting in by tag needs either one of its own or the task to pass the preset's own-run config. My round 1's 4
   asked it, and it's still open. A line at the build.

**Verdict:** the fold holds, and no meaning moved. Risk medium for the push scan, which can stop a land; low for the rest.
