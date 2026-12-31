# slice-057o: version control gives its failures back as answers

By cl-albo1, 2026-12-31 (UTC), for devalbo's answer to cl-rv1's ask 10. **Not approved yet:** it changes slice-066's contract, so it's devalbo's to say yes to before it's built. Read against slice-057o's branch at `fbf24691055fa7bf8ac630dd78c8ff870fa5f651`.

- **The contract:** `answers.contract.ts`. **What it changes in code that's there:** `answers.needs.patch`, which is version control's five contracts, its index, `readAt.ts` with its tests, and the README; the two error classes go.
- devalbo was asked, by cl-ops1: "Can the six throws in `version-control-git` stay for now, with a slice of their own later?" devalbo, 2026-12-31T03:26:17.503Z: "1 - no".

## What changes

Today a question git can't answer is thrown, and whoever wants to go on catches it. From here each of the 36 questions gives back one of these, and the compiler makes whoever asks say what it does with each:

| It gives back    | When                                                 | It has                                           |
| ---------------- | ---------------------------------------------------- | ------------------------------------------------ |
| `answered`       | git answered, "there's none" included                | the answer, as today                             |
| `failed`         | git failed, isn't there, or said what can't be read  | the words the error has today, letter for letter |
| `commit-unknown` | `textsAt` and `filesAt` alone: the commit isn't here | the commit                                       |

## Done when

- [ ] `packages/version-control-git/src` throws nothing but what can't happen, and its row in `lint-counts.approved.json` is gone. No other row has risen.
- [ ] What each command and check prints, and how it ends, is as it was wherever it caught the failure before, but for the error's name in a checker's `--json`.
- [ ] A program of the checks that caught nothing before ends as a failure, git's words printed. It never goes on as if nothing had changed.
- [ ] No `catch` is left whose only work was one of the two errors.

## Who asks, and what each does

1. **The eight places that catch the error today** read `is` instead, and give what they give now: `nodePorts.ts` and `onBranch.ts` in `limits`; `daily/command.ts`, `held/history.ts`, `keepCommand.ts` and `imports/command.ts` in `lint`; `commits.ts` and `checkRun.ts` in `vitest-preset`. `askedOr` and `saidOr` get shorter, and the `try` goes. `tests/tags/listed.ts` in `dalbo` is a ninth.
2. **The checks' programs that catch nothing today,** `pnpm quick`'s, `pnpm tests:kept`'s and the codemods', end with a stack. The compiler names each. It prints the words and ends as its own failures do.
3. **dalbo's own commands keep today's behaviour, by one throw in one place.** About 50 questions in 21 files of `packages/dalbo/src` let a failure end the command, exit 2. Where dalbo puts version control together with git, `adapters/git/`, each part is handed on as `ValuesOf<…>`: its value, or that throw, in today's words. So those 21 files change by a type at most, and dalbo's fakes stay as they are. `folderFilesAt` in `committedFiles.ts` gives `commit-unknown` back, and its own throw goes, so **dalbo's count stays at 32.**

**That third one leaves something, and it's said here so nobody takes it for hidden:** the six are really gone from `version-control-git`, and dalbo still throws in one place. Threading an answer through those 21 files belongs with dalbo's other 31, in the slice that clears dalbo. `ValuesOf` goes then.

## For the builder

- **The compiler doesn't see everything.** A `.catch(() => null)` or a bare `try` round a question compiles as before, and stops catching once the failure is a value. Two in dalbo go on working only if what they're given is `ValuesOf`: `bin/run/commitMsg.ts`, which asks `gitAsked` itself, so `gitAsked` has to give `ValuesOf`; and `adapters/node/kept/checksLook.ts`. Search the rest.
- **`if (answer)` is always true.** `no-unnecessary-condition` fails it.
- **Inside git's package,** `Runner`'s `run` and `git` give an `Answer` too. A question made of several gives back the first failure. How is yours.
- **A throw marked `can't happen` stays,** and so does a schema that refuses what git printed.
- **The scenarios stay as they're written:** VCS-10, 13, 24, 30 and 34. `attempts.ts`, which reads what came, reads `is`. `errors.test.ts` goes with the two classes, and `readAt.test.ts` has one test more.
- **`SaysReadAt`, in `packages/brands/src/checks/checkPrinted.ts`, changes with it.** Today it rejects where the commit can't be told, and `toldAt` catches that. It gives `{ is: "answered", answer: ReadAt }` or `{ is: "failed", said: ShownWords }`, written out there: that's `Answer`'s own shape, so `readAt` fits and `brands` still imports nothing of version control's. The compiler names it.
  - `toldAt` keeps its `catch` for a commit that isn't a whole one, which the schema refuses.
  - **One change in what's printed:** after "so there's no result:" come git's words alone, without the error's name before them.

## Tried

- The contract check passed with the patch on: it compiles, and the lint, the counted rules and the naked types find nothing.
- `ValuesOf` was tried over the real parts, nine type tests, all true: null, a list, a boolean, `filesAt`, and `startSlice` and `atByFiles` left alone.
- **Not tried:** any caller changed, and no test was run.
