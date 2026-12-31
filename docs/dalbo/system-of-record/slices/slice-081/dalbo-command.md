# The words of `/dalbo`, and where each rule goes

By cl-albo1, 2026-12-31, for [slice-081](plan-draft.md), Design 4. Read against `.claude/commands/dalbo.md` on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 7,925 characters.

## The file

Its two lines at the top, `description` and `argument-hint`, stay as they are. Then:

```text
devalbo typed: `dalbo $ARGUMENTS`

1. A read, or your own message: run `pnpm dalbo $ARGUMENTS` in the main checkout,
   and report what it prints.
2. Any other write: show devalbo the exact command, with an absolute `cd` first,
   signed by whoever's act it is. Run it only once they say go, and only if
   AGENTS.md ("The maintainer runs every dalbo write") has it as yours to run.
   Otherwise devalbo runs it.
3. `poll`: say in a few lines what came in, before you do any of it. Then do what
   its messages ask, within your role, send what follows with `dalbo sliks tx`, and
   say whom to poll. Stop only for what's devalbo's or somebody else's to do.
4. dalbo refuses it: show its words, then `did you mean: …` if you can tell.
   Never run the guess.
5. dalbo doesn't have it (exit 2, and the usage): say so, and do what "A command
   that isn't built" says in `docs/guide/commands.md` on `records`.
```

## Every rule there is today, and where it is after

| #   | The rule                                                                                                   | After                                                                                            |
| --- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 1   | a read is run in the main checkout, its output given as it is                                              | the file, 1                                                                                      |
| 2   | which reads there are                                                                                      | gone: `dalbo help` says, and dalbo answers or refuses                                            |
| 3   | an older dalbo is refused the shared store; what `pnpm dalbo` is in a worktree                             | `AGENTS.md`, "The main checkout is on `main`", there already                                     |
| 4   | how a slice is started                                                                                     | `AGENTS.md`, "A slice's branch is cut when its build starts", there already                      |
| 5   | your own messaging writes, you run                                                                         | the file, 1; which they are, `AGENTS.md`, "The maintainer runs every dalbo write", there already |
| 6   | any other write is shown, signed by whose act it is; who runs which; when `--asked-by` goes on             | the file, 2, and the same rule of `AGENTS.md`, there already                                     |
| 7   | a command dalbo doesn't have is looked up, and done by its status; one not there is added, and asked about | the file, 5, and the catalog's section, there already                                            |
| 8   | by hand: documents alone, never a store's facts or logs; no other git write                                | **the catalog's section, to add**                                                                |
| 9   | by hand: answer as the command would, what it did, what it recorded, what's next                           | **the catalog's section, to add**                                                                |
| 10  | a poll isn't done at the pong                                                                              | the file, 3; `messages.md`, Polling 3, there already                                             |
| 11  | nothing to do: dalbo's line is the whole answer, and on with your own work                                 | `AGENTS.md`, "Read messages only when devalbo says", there already                               |
| 12  | `poll` with no name is refused; `--self` says who it is; a name that isn't you is refused                  | gone: dalbo does each itself                                                                     |
| 13  | `DALBO_CLANKER` unset, or not you, is said loudly                                                          | `AGENTS.md`, step 0, there already                                                               |
| 14  | `ping` ends with its line on being retired                                                                 | gone for the hook, which says it; **otherwise dalbo has no `ping`, and refuses it**              |
| 15  | what `inbox`, `sliks` and `status` do with no agent                                                        | gone: dalbo does each itself                                                                     |
| 16  | a command for one agent, not built, with none given: `AGENT_REQUIRED`                                      | **the catalog's section, to add**                                                                |
| 17  | literal, then the likely meaning, never acted on                                                           | the file, 4                                                                                      |
| 18  | what's done by hand is logged, with its cost                                                               | the catalog's section and `by-hand.md`, there already                                            |
| 19  | never pretend that a command exists                                                                        | the file, 5                                                                                      |

**The words to add to the catalog's section, at the landing:** "**By hand is documents alone,** never a store's facts or logs, and no git write but on your own slice's branch. **Answer as the command would:** what it did, what it recorded, and what's next. **One that acts for a single agent, with none given, is refused as dalbo would refuse it:** `AGENT_REQUIRED`."

**devalbo's words that are quoted in the file today** stay where each rule is, in `AGENTS.md` and the guide. The one that began it, 2026-12-10, "is there a way to create a command interface where i use dalbo command structure and if it's not handled, a clanker handles it?", is at the top of `by-hand.md`.
