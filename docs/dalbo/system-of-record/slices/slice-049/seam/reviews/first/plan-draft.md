# slice-NNN: messages gets its own edge, where it is

Branch `slice-NNN-<short>`. Decided by devalbo.

Affects: `packages/facts`: a write that's handed over, and three small functions; `packages/dalbo`: messages' files, gathered in `src/messages/`, and what calls them; `oxlint.config.ts` and `packages/limits`: a fence and its test.

**State: the first draft, 2026-12-29 (UTC), by cl-albo1,** with its four contracts, read against slices 033d2 and 049a's candidate, `9232221b`, which has since landed on `main` as it was. The contracts compile there and over slice-062's branch at `b3c4ac7b`. The second of slice-049's three steps for messages ([its design](../design-draft.md), 6). A subslice of slice-049, not added yet, so it has no id. What done means is agreed (devalbo, 2026-12-29: "yes", ask 246). **Not approved.** Built after slices 062, 063, 062b, 062c and 062d, and read again once they're on `main`.

## Why this slice

slice-049 takes `dalbo` apart, messages first. This makes the edge between messages and the rest while its files stay in the package, so that the next step, making them a package, is a move and nothing else.

## Interview

- devalbo, 2026-12-27, of slice-049's definition of done: "yes", with its third and fourth: libraries can't import the top level, and every command behaves as it does today.
- devalbo, 2026-12-28, asked whether each part is cleaned as it moves out: "yes".
- devalbo, 2026-12-29, of what to read it against: "you can try assuming the candidate lands successfully and use its branch", "as a starting point".

- devalbo, 2026-12-29, of what done means: "why does it need 2 entry files? everything else seems good"; it doesn't, that was the design's choice, so the second point says what has to be so, with no number: "yes" (ask 246).

## Goal

What messages does is in one folder that knows nothing of the command line, the store it's written to, or slices.

## Done when

- [ ] **Messages' working code is in one folder,** `packages/dalbo/src/messages/`, and imports `dalbo-brands`, `dalbo-facts` and zod alone. A check fails if it takes anything else.
- [ ] **The rest of dalbo uses messages only through what it makes public, and only one place in dalbo sets it up.** A check enforces both.
- [ ] **Each refusal leaves it as data,** and the words are put on by the top. One with no words doesn't compile.
- [ ] **Everything printed is the same, to the byte,** and so is every exit code, but for the four refusals that name our own numbers. They're reworded last, in a commit of their own.
- [ ] **The folder has no smell, no lint find and no plain type.**

## Design and contracts

### The subslices

This is one. A builder, a verifier and a reviewer, none of them another.

### The design

The contracts: [handedWrite](handedWrite.contract.ts), [refusals](refusals.contract.ts), [messages](messages.contract.ts), and [saying](saying.contract.ts), the top's half.

1. **15 of the 21 files are messages', and six aren't.** The third draft had all 21 go. Read one by one, six are where messages meets something else, and they stay at the top:

   | Stays                            | Because it knows                                      |
   | -------------------------------- | ----------------------------------------------------- |
   | `poll/poll.ts`                   | messages and slices both: it's what joins them        |
   | `queries/changed.ts`             | slices alone: it's `slices --changed`                 |
   | `reads/looks.ts`, `pollWords.ts` | how a command line is read back, to say who looked    |
   | `poll/hook.ts`                   | Claude Code's prompt, and commands by name            |
   | `reads/boxes.ts`, its listing    | the config, and files. Its refusal goes with messages |

   `pages/marks.ts`, an agent's icon and colour, goes with the 15: messages' pages are all that use it. So 16 files, about 1,700 lines.

2. **They're gathered into `src/messages/` first, in a commit of its own, nothing else in it.** `src/sliks/` is at the most a folder may hold, 12, so the entry has no room there; one folder is what a fence can name; and the third step is then that folder made a package.
3. **A signed write is handed over, and never made by messages.** `HandedWrite` in `facts` has what `dalbo`'s `SignedCommand` has: the kinds it reads, what's read before, what's shown or refused with no lock, and what's made under it. `SignedCommand` becomes a name for it with `dalbo`'s refusal, so there's one shape and not two. **A message's number is made in `decide`, under the lock.**
   - **`dalbo` runs it, by `runHanded`,** through the `runSigned` there is. A refusal of the store's never passes through messages, so its fault, its row and its `partly` reach the trouble report as they do now. That's simpler than the draft's result with two owners.
   - **Marks not made since the lock was held** are messages' refusal, `shown-not-marked`, with the store's own word of who had it, unread.
4. **It's given two things:** the files in the boxes; and what a message may be about that isn't a message. `about` says which kinds it reads, and is asked under the same reading: there, not there, or not a name of its form. So `tx --about slice-049` works, and messages has no word for a slice. `inbox --unread`'s owners of slices are given as agents.
5. **17 cases, for 19 of the 22 codes.** The other three are `agentAsked.ts`'s, which stays. Each case has what its sentence needs and names no flag. `SaysOf` is the top's table, a row a case. **`label-rule` alone has a sentence in it,** made in `facts`, where `facts import` says it too; a test holds it to be the only one.
6. **Everything else is a function of rows:** no clock, no file, no environment. `messageReads` has them, for pages, `poll`, `view clankers` and the reads.
7. **Three small functions go to `facts`,** since messages and the rest both use them: `timeSaid`, `ofKind` and `once`. `shortHolds.ts` goes in a folder with `handedWrite`, as `stores/` has 12 entries already.
8. **The fence** is in `oxlint.config.ts`, beside the others: `src/messages/` may import nothing by `#src/` but its own folder, no Optique, no `node:*` and no other package of ours. A second, the other way: only `src/sliks/messagesMade.ts` imports `made.ts`, and the rest take the shapes alone. **Two files, so that a fence can go by the file and not by the name taken from it.**

### What it rests on

Nothing outside our own code.

### What it changes, and what that reaches

- **Adds:** `HandedWrite`, the two entries, the table of words, `runHanded`, two fences. **Reworks:** `tx`, `rx`, `label`, `marks`, `txRefusals`, and the files that call them; `poll`, which takes its parts from `messageReads`. **Takes out:** Optique from messages; `BoxFiles` and `BoxFilesRefusal` from `facts/storeHolding.contract.ts`.
- **Tests:** messages' unit tests rest on the part's contract, with a given of their own, and no longer on `dalbo`'s whole context; their titles stay. What tests the words goes to the table's.
- **Crosses:** slice-062c, which changes pages, `boxes.ts`' config read and `PageRow`: on `main` first. slice-063: `src/messages/` gets its row in `PART_TABLE`, which devalbo approves with this. slice-062, which changes `boxes.ts` in one line.
- **The guide's pages, and their words:** `docs/guide/style-guide.md`: "**A part answers with data, and the top puts it in words:** a refusal is a case, with what its sentence needs, never a sentence, a code or a flag. **A part that writes hands the write over,** as a `HandedWrite`, and whoever has the store runs it." `packages/dalbo/README.md`: what's in `src/messages/`, and its two entries.

## Implementation steps

1. The files gathered, and the three functions moved: moves alone, a commit each.
2. `HandedWrite`, and `SignedCommand` a name for it.
3. The refusals as data, and the table: `label`, then `tx`, then `rx`.
4. What's given, `messageReads`, and those who call them.
5. The two fences, and the folder's smells, lint and plain types to none.
6. **The four refusals that name our own numbers** (backlog item 379; devalbo, through cl-ops1/1289: they wait for this step), last, in a commit of their own: each says what can be done now. It's the one change to what's printed, and it's made once the comparison with the old dalbo has passed.
7. The docs.

## Validation

- **Every refusal, and each command that isn't refused, by `main`'s dalbo and the branch's,** on two copies of one made-up store: what's printed and the exit code compared to the byte. Each at three: no terminal, one 60 wide, and `NO_COLOR`.
- **slice-049a's scenarios pass unchanged,** till the last commit, which changes the lines of those four refusals and no other.
- **Two sends by one writer at once** take two numbers; **two polls of one agent at once** mark each message once. Whole dalbos, on a throwaway store.
- **A store's fault made while a message is sent, and one while it's marked:** both dalbos' trouble reports name the same store, problem and row.
- **Faults planted, each caught:** two sentences swapped; a line break lost; a value made plain; the number made in `before`; a case with no row in the table, which mustn't compile.
- **The fences:** an import of Optique, of `#src/commands/`, and of `dalbo-store-json`, each planted in `src/messages/`; and one of `made.ts` from a command: each refused.
- `pnpm check`, and `pnpm tests:kept` with each title there or named.

## Timings

`DALBO_TIMINGS=1` on `poll --check` and `sliks tx`, before and after, on a copy of a store as large as ours, made up. No slower is what's wanted; said at the hand-off.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-29 (UTC):** drafted from slice-049's third design draft, against the candidate. A throwaway sketch of sending, of what's given, and of `runHanded` over today's `runSigned` compiled on it; nothing was run.
- **2026-12-29:** what done means agreed by devalbo, its second point with no number of files.
- **Next:** its readers, then again against `main` once slices 062 to 062d are there.
