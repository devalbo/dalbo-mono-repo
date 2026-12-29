# dalbo-codemods

One change made all across the code by a program that reads it as TypeScript, in place of a person making it hundreds of times. Copied from bfg-mono-repo's `tooling/codemods` at `7ce6e0de0`, then fitted to this repo (slice-064a). Nothing of dalbo's uses it, so `ts-morph` is in no build of dalbo.

```sh
pnpm codemod strict-equal --under packages/brands
pnpm codemod strict-equal --under packages/brands --write
pnpm codemod await-alone --under packages/brands --longest-function 50,49 --longest-file 300,294
```

**Without `--write` nothing's changed:** it says what it would do. `--under` is a folder it may change, given once for each; every package is read whatever they are, so a call elsewhere is seen. The report's first line is the command that makes the run again. It ends 0 with a report, whatever it left, and 2 where it couldn't.

## What each does, and what it leaves for a person

Run them in this order: the first clears awaits that would otherwise need a name and a line.

| Codemod              | What it does                                                                                         | What it leaves                                                                                                                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `expect-resolves`    | `expect(await x).toBe(1)` becomes `await expect(x).resolves.toBe(1)`                                 | where the matcher or the message has something that mustn't be worked out sooner, and where `x` isn't always a promise                                                                                                          |
| `await-alone`        | an await inside something else goes to a `const` before its statement, and a `using`'s own is let be | where it would run before something it follows now, or when it mightn't have; and where it has no good name                                                                                                                     |
| `strict-equal`       | `toEqual` becomes `toStrictEqual`                                                                    | after `.not`, where strict is easier to pass                                                                                                                                                                                    |
| `required-parameter` | a parameter's default is dropped, and given at each call that left it out                            | where a call can't be seen, or is in a file `--under` hasn't; where the default isn't a literal, or its parameter is taken apart or may be given `undefined`, as one typed `void` or by a `T` may; and any after one that stays |

**What mustn't be worked out sooner:** a call that isn't `pure`, a `new`, another await that stays, a field that's read, by a spread or an `in` too, an object put into words, by a template or a `+`, and a name that's a `let`, or a parameter that's given a new value.

## `codemods.json`, at the root

What's the repo's own, committed with what it changed, so a run can be made again.

- **`names`:** what to call what a function gives, where its own name won't do: `{ "called": "cli", "gives": "ran" }`. `await-alone` tries it first, then the key it's the value of, then what the function's name says. A name that's taken leaves the place. **Read the names in the report before `--write`:** a poor one passes every check.
- **`pure`:** functions that only work a value out **and never throw,** each with where it's defined and why. A wrong row moves an await past what it should follow, and nothing says so.

## A codemod's change

- **A commit of its own,** with nothing done by hand in it. `--write` refuses a file with changes not committed, so what it did can be read, and undone, by itself.
- **It's never merged by hand:** where it's in conflict, the file is taken from `main` and the command run again.
- **`await-alone` adds a line for each.** What comes to `--longest-function` or `--longest-file`, by the second number of each, is listed: split it in a commit before. It's counted before the formatter runs.
- **Then run `lint-counts` and `code-smells`,** whichever codemod it was: a longer line is wrapped, and `lint-counts` holds a function to fewer lines than the caps do. What rose is split in a commit before, and the command run again.
- **Then run the tests.** Types can't see an order that changed, nor a test that's stricter: a row from SQLite has no prototype, so it isn't strictly the object it's compared with.
- **On a branch in flight, run it there before merging a `main` that has had it.** Tried on one with 36 test files changed: as many files were in conflict either way, 3, but then only over what the branch itself had changed.

`ts-morph` has TypeScript 6.0.3 inside, and ours is 7.1: it reads and writes, and `pnpm check` judges. It asks about names from packages, so run it where `pnpm install` has been.
