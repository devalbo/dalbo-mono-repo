# The commands of slices 035, 002c and 003b

**A slice's work, in the order it's handed on:** `build`, the builder's; `checks`, the verifier's; `joined`, the two brought together, handed off by the reconciler and signed off by the verifier; `landing`, the same head read for `main` by the plan's reviewer, and never handed off by itself.

Each as its entry in the [catalog](../../../../../guide/commands.md), where it goes in the commit that builds it. Options, what's printed, and refusals are the contract's: a change to one is asked as a contract question. Hashes are shortened here; dalbo prints and takes them whole. Every one is a write but `findings`, and takes `--author`.

**What they share:**

- **Each write sends a message** and prints its name. `--to <agent>[,<agent>]` says to whom; without it, to the slice's owner; and where that's the author, or the slice has no owner, it's a usage error that asks for `--to`. `finding` alone needs nobody. **The message's text is the first line the command prints,** and what `--say` gives after it.
- **Whom it asks:** `slice plan` and `slice handoff` ask each in `--for`, which has to be given where `--to` has several, `--for everybody` for them all, so it's in each one's `owed`; anybody else in `--to` only hears of it. `slice review` asks whoever it goes to where a finding blocks, and `slice approve` nobody. The slice's owner needn't be named to hear: `poll` shows them their slices' changes.
- **`--re <agent>/<N>`,** once each, on all four `slice` commands: the messages it answers, so they stop being owed. A review answers the hand-off it reads without it.
- **`--say` or `--say-file`, and `--entry`,** on `slice plan`, `slice handoff` and `slice review`: what else there is to say, in the same message, as `sliks tx` takes them.
- **An entry is held to its command's refusals,** once that command is built: a text's `handed off`, `signed off` and `approved` given to `sliks tx` are refused as `slice plan`, `slice review` and `slice approve` would. **Work's `handed off` is `slice handoff`'s alone,** `HAND_OFF_BY_COMMAND`, since only there can git be asked (cl-ops1/287#2).
- **Several designs in one review:** a command each, or entries in one `sliks tx`.
- **The refusals' order** and what each means are in [contract.md](contract.md).
- **A line that asks** comes after what was done, and stops nothing.

## `dalbo sliks tx`: entries with a message

```sh
pnpm dalbo sliks tx (<text>|--file <path>) … [--asks [--for <agents>|everybody]] [--summary "<one line>"] [--entry "<line>"]… [--check]
pnpm dalbo sliks summarize <agent>/<N> "<one line>"
```

- **`--for <agents>|everybody`,** with `--asks`: who has to answer. Required where it goes to several; the rest are only told.
- **`--entry`,** once a line: a head, or a line under the head before it when it begins `- `. The same lines may be under `## Entries` in the text; given both ways, the text's come first.
- **`--summary`,** what a list shows for it in place of its first line; where the message is whole, so is its text. **`sliks summarize`** gives one to a message sent without, kept as `inferred` and signed by who made it; on one whose writer gave it, it's kept, and the writer's is still shown. Both refuse words that begin as an entry does, and a secret. `SLIK_UNKNOWN` for a message that isn't there.
- **`--check`** reads and checks the message, prints what it would, and sends nothing.

```text
$ pnpm dalbo sliks tx "It's in." --to cl-rp1 --re cl-rp1/289 --entry "answered: cl-rp1/289#1 fixed at 7e857372…" --author cl-albo1
cl-albo1 → cl-rp1 @ Dec 23 02:22:04 UTC [msg 875, re cl-rp1 msg 289]: It's in.
  answered: cl-rp1/289#1 fixed at 7e857372…
  1 answer
$ pnpm dalbo sliks tx --check --file r.md --to cl-albo1 --author cl-rp1
dalbo: ENTRY_WRONG: "signed off: slice-036 at 7e857372…": a slice has its part: signed off: slice-036 joined at <commit>
```

With no entries it prints `no entries`. A finding is printed by its full name, a line each. **Asks:** a `checked` on a half's own branch; a `tried` on a slice's own branch, once its `joined` is handed off and stands; a finding given before in the same words; a slice, file or agent dalbo doesn't know; a blob git hasn't got; a `checked` whose target isn't on the slice's target, naming that.

**Refused:** `ENTRY_WRONG`, `STEP_UNKNOWN`, `HAND_OFF_BY_COMMAND`, `HASH_UNKNOWN`, `FINDING_UNKNOWN`, `HAND_OFF_UNKNOWN`, and its own.

**An answer to a message that asked says its kind:** `pnpm dalbo sliks tx "It's on main." --to cl-ops1 --entry "answered: cl-ops1/359 done" --author cl-albo1`; or `later:`, `question:`, `declined:`, `unwarranted:`, `other:` and what. A `--re` to one that asked, with none: `ANSWER_KIND_REQUIRED`.

**A finding is placed with it:** `pnpm dalbo sliks tx "For the backlog." --to nobody --entry "answered: cl-vk7/330#1 placed on item 225, code" --author cl-albo1`. Entries need a text beside them, as any message does: `TEXT_REQUIRED`.

## `dalbo slice plan`: a text handed off

```sh
pnpm dalbo slice plan <slice> <part> <file>… [--say "<text>"|--say-file <path>] [--entry "<line>"]… [--re <agent>/<N>]… [--to <agents>] [--for <agents>|everybody] [--then <agents>] [--still-open "<what>"] --author <agent>
```

- **`<part>`:** a text of the slice's workflow: `design`, `contract`, `implementation` or `verification` in ours.
- **`<file>…`:** every file of the part, the unchanged too. It may be uncommitted, and its slice not started.

```text
$ pnpm dalbo slice plan slice-040 design docs/…/plan.md --to cl-rp1 --author cl-albo1
dalbo: slice-040 design handed off as cl-albo1/900: docs/…/plan.md at blob 675027db…, not in git yet
```

Where a file of the last hand-off isn't named, it says so: `no longer in it: docs/…/old.ts`. **Refused:** `SLICE_NOT_FOUND`, `TEXT_REQUIRED`, `STEP_UNKNOWN`, `SECTION_MISSING`.

## `dalbo slice start` and `dalbo slice set`: which workflow

```sh
pnpm dalbo slice start <slice> --workflow <name> …
pnpm dalbo slice set <slice> --workflow <name> [--note "<why>"] --author <agent>
```

- **`--workflow`:** one of those in `config.json`: `three-part` or `small` here. A purpose subslice has its parent's, and is given none: there, a usage error. **Left out in a terminal, dalbo asks,** a menu of them, each with what it's `about` (devalbo, 2026-12-23: "if workflow isn't supplied, it'd be good to (hopefully leverage Optique for this) ask me to pick one from a CLI menu"). Left out with no terminal, as for an agent or in a block, it's refused. The menu is `ctx.ask.choose`, as `dalbo init`'s is; whether it's drawn by Optique's own prompts is ask 67.
- **`slice set --workflow`** changes it, and then needs `--note`; or gives one to a slice that started before this, and doesn't.

```text
$ pnpm dalbo slice start slice-040 --plan-from docs/…/plan.md --author devalbo
which workflow does slice-040 follow?
  1. three-part: built and checked apart by two agents, then joined
  2. small: built whole by one agent, reviewed by another
which, 1 to 2? 2
$ pnpm dalbo slice start slice-040 --plan-from docs/…/plan.md --author devalbo   # no terminal
dalbo: WORKFLOW_UNKNOWN: a slice starts on a workflow, --workflow <name>: three-part, small
$ pnpm dalbo slice set slice-040 --workflow small --author devalbo
dalbo: WORKFLOW_LACKS_PART: small has no implementation, handed off in cl-vk7/340
```

**`dalbo init`** writes the `sliceWorkflows` of `config.json` from dalbo's default where the repo has none, and says to commit it; one that's there is left as it is.

```text
dalbo: wrote workflows in config.json, dalbo's default: three-part and small. Commit it
```

**Refused:** as now, then `CONFIG_INVALID`, `WORKFLOWS_MISSING`, `WORKFLOWS_NOT_COMMITTED`, `WORKFLOWS_INVALID`, `WORKFLOW_UNKNOWN`, `WORKFLOW_LACKS_PART`.

## `dalbo slice approve`: the next step may start

```sh
pnpm dalbo slice approve <slice> <part>… [--re <agent>/<N>]… [--to <agents>] [--note "<words>"] --author <agent>
```

- **`<part>…`:** one or more of the same four. Always `approved`: to say you read it and it's right is `slice review`.
- **`--note`:** the approver's own words.

```text
$ pnpm dalbo slice approve slice-040 design contract --note "yes" --author devalbo
dalbo: slice-040 design approved as devalbo/12: docs/…/plan.md at blob 675027db…
dalbo: slice-040 contract approved as devalbo/12: 2 files
$ pnpm dalbo slice approve slice-040 design --author devalbo
dalbo: PART_CHANGED: slice-040's design isn't what was handed off in cl-albo1/900: Goal, Validation
```

Given again for the same text, `slice-040 design is approved already, as devalbo/12`, exit 0, nothing written. The three a person meets most, in words:

```text
dalbo: PART_NOT_WRITTEN: slice-040's design was never handed off
dalbo: HAND_OFF_UNKNOWN: slice-040's design was taken back in cl-albo1/902
dalbo: PART_CHANGED: slice-040's contract isn't what was handed off in cl-albo1/900: docs/…/rows.contract.ts isn't there
```

**Refused:** `SLICE_NOT_FOUND`, `STEP_UNKNOWN`, `HAND_OFF_UNKNOWN`, `SECTION_MISSING`, `PART_NOT_WRITTEN`, `APPROVE_OWN_PART`, `PART_CHANGED`.

## `dalbo slice handoff`: work in git, ready for the next step

```sh
pnpm dalbo slice handoff <slice> <part> [--say "<text>"|--say-file <path>] [--entry "<line>"]… [--re <agent>/<N>]… [--to <agents>] [--for <agents>|everybody] [--then <agents>] [--risk low|medium|high] [--still-open "<what>"] [--behind-because "<why>"] [--unchecked-because "<why>"] --author <agent>
pnpm dalbo slice handoff <slice> <part> --take-back [--because "<why>"] [--to <agents>] --author <agent>
```

- **Run it in the slice's worktree, with `main`'s dalbo,** as `slice start` is, since the shared store refuses a branch's own:

  ```sh
  cd <the worktree>
  node <the main checkout>/packages/dalbo/bin/dalbo.ts slice handoff <slice> <part> …
  ```

- **The commit checked out has to be the head of the slice's branch,** or of its half's: `NOT_ITS_BRANCH`. So one given in the main checkout hands off nothing.
- **`<part>`:** work of the slice's workflow, at that commit: `build`, `checks` or `joined` in `three-part`; `joined`, and `checks` where it has a verification, in `small`. With `--take-back`, any part that's handed off, a text's too, every file of it.
- The two forms' options aren't mixed: a usage error.

```text
$ pnpm dalbo slice handoff slice-040 joined --to cl-rp1 --risk low --author cl-ops1
dalbo: slice-040 joined handed off as cl-ops1/300, at dcd25f98… on slice-040-example
  signed off at 8cf330d7… in cl-rv1/366, clean merges since: 956e2367…
  checked at 5ac8477f…: pnpm check --force, passed; only its plan's record changed since
  main at 8c3e3b2b… is in it
$ pnpm dalbo slice handoff slice-040 joined --take-back --because "one more fix" --to cl-rp1 --author cl-ops1
dalbo: slice-040 joined taken back as cl-ops1/301: handed off in cl-ops1/300
```

In place of the third line, where the check was at this very head: `checked here: pnpm check --force, passed`. In place of the second line, where it's so: `signed off at 8cf330d7… in cl-rv1/366; to be signed again for: 1a2b3c4d…`, or `not signed off yet`. Blocking findings still open are listed, and any approval that's out of date, by its part and file: it's given again once, before `joined` is read, and nothing waits on it here. For `build` and `checks`, the third shows what was `tried`. The last line names the target: the branch the slice began on, or `main` once that has landed.

```text
dalbo: NOT_ITS_BRANCH: slice-040 joined is handed off from slice-040-example or slice-040.reconciliation, at its head; checked out here: main
```

```text
dalbo: DONE_WHEN_OPEN: slice-040's plan has 2 boxes open under Done when, at dcd25f98…:
  - the docs, in the same commits
  - the timings, taken again
  tick each with its proof and commit it, or say what's left with --still-open "<what>"
```

**Refused:** `SLICE_NOT_FOUND`, `STEP_UNKNOWN`, `NOT_ITS_BRANCH`, `WORK_UNCOMMITTED`, `SIGNED_HEAD_GONE`, `BRANCH_BEHIND`, `NOT_CHECKED`, `DONE_WHEN_OPEN`; with `--take-back`, `SLICE_NOT_FOUND`, `STEP_UNKNOWN`, `HAND_OFF_UNKNOWN`.

## `dalbo slice review`: what came of reading it

```sh
pnpm dalbo slice review <slice> <part> [--say "<text>"|--say-file <path>] [--finding "<line>"]… [--entry "<line>"]… [--re <agent>/<N>]… [--once <finding>[,<finding>]] [--of <agent>/<N>] [--to <agents>] --author <agent>
```

- **`--finding`,** once each, as under `sent back`: `"#1 code, blocks: the words"`. In a file, the same lines are under `## Findings`.
- **What's written:** the findings; and where none blocks, `signed off`, for a part that has it. **Where one blocks, no sign-off,** unless `--once` names each that does.
- **`--of`:** the hand-off reviewed; without it, the one that stands. **`--to`,** without it, is whoever handed it off.
- **`--once` with a text's part** counts when the finding is `fixed at blob …` and a newer hand-off of the part has that blob.
- For a document, which is no slice's: `sliks tx`, with its entry.

```text
$ pnpm dalbo slice review slice-040 design --author cl-rp1
dalbo: slice-040 design signed off as cl-rp1/310, handed off in cl-albo1/900
$ pnpm dalbo slice review slice-040 joined --say-file review.md --author cl-rp1
dalbo: slice-040 joined sent back as cl-rp1/311, handed off in cl-ops1/300
  cl-rp1/311#1 code, blocks: the port is left open
  cl-rp1/311#2 docs, rides: the README's old name
```

For `implementation` and `verification`, with nothing that blocks: `nothing blocks; slice approve is what this part takes`. A `landing` with no `joined` handed off is signed, and says `joined was never handed off`. **A text is signed as it was handed off,** whatever its file holds now; where they differ, it adds `docs/…/plan.md has changed since: Goal`. **Refused:** `SLICE_NOT_FOUND`, `ENTRY_WRONG`, `STEP_UNKNOWN`, `HASH_UNKNOWN`, `FINDING_UNKNOWN`, `HAND_OFF_UNKNOWN`.

## `dalbo finding`: something noticed

```sh
pnpm dalbo finding "<words>" [--about <slice>] [--blocks] [--to <agents>] --author <agent>
```

Only the words are needed. Its slice is `--about`'s, or that of the branch checked out, or none. It rides unless `--blocks`. It's sent to nobody unless `--to`, and is on `findings` either way, not placed.

```text
$ pnpm dalbo finding "the relay's port isn't in the README" --author cl-vk7
dalbo: cl-vk7/330#1 noted, not placed yet
```

**Refused:** `ENTRY_WRONG`, for words on two lines; `SLICE_NOT_FOUND`.

## `dalbo findings`: what's open

```sh
pnpm dalbo findings [--about <slice>|--on-item <N>] [--for <agent>|--self|nobody] [--by <agent>] [--all]
pnpm dalbo findings --about <slice> --by-reason
```

Every finding not settled, those not placed first. `--all` has the settled too. It writes nothing.

```text
$ pnpm dalbo findings
  cl-vk7/330#1  not placed  rides   -          -       the relay's port isn't in the README
  cl-rv1/374#4  design      blocks  slice-035  cl-rv1   a finding disputed counts as settled; cl-albo1 says it's docs
  cl-rp1/311#1  code        blocks  slice-040  cl-ops1  the port is left open
$ pnpm dalbo findings --about slice-033 --by-reason
  reason    sent back  found myself  noticed  blocked
  contract         14             5        1        9
```

The fifth column is whose turn it is. (Made up, the numbers too.) None: `no findings open`, exit 0. **Refused:** `SLICE_NOT_FOUND`.
