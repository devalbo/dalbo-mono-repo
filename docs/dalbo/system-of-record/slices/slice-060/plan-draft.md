# slice-060: a command that only reads needs no name

Branch `slice-060-public-reads`. Decided by devalbo.

Affects: `packages/dalbo/src/commands/publicRead/` (new), `commands/storeAccess.ts`, `commands/storeChoice.ts`, `adapters/facts.ts`, `facts/parity/`, the reads named in Design 1, `packages/store-evolu/src/`, `catalog/`, the features

**State: approved by devalbo,** 2026-12-28 (UTC), "yes" (ask 155). By cl-albo1: all four say yes to the fourth version (cl-vk7/678, cl-rp1/756, cl-ops1/981, cl-rv1/793), and their two last lines are in. Up to date with `main` at `b88865925e03b0319a24fc75af69b17600cd131b`, slice-033c in it, against which its contract passes the contract check. It can start now. A run by no one leaves no trouble report either (slice-033d).

## Why this slice

devalbo asked a session with no clanker name to query slices. dalbo refused, `AUTHOR_REQUIRED`, and the only way past was to borrow a name, which would have recorded the run as somebody else's.

## Interview

- devalbo, 2026-12-27: "maybe we should support "public reads" as a dalbo feature". What happened, what's done when, and four things to settle came with it, each with a suggestion; they're answered in the design.
- devalbo, the same day, of the first draft: "reads with side effects shouldn't be part of the "public reads"".
- devalbo, the same day: "maybe we should tag commands that can be public reads as such with some kind of metadata"; and of a list of kinds of side effect, "i don't know that i want to build an ontology for side effects"; then "yes" to a yes or no, with a reason.
- devalbo, earlier, of the refusal: "if no author is set, let's refuse for now and see if there's friction". This is the friction.
- The guide's principles: "Public reads: as watching costs less, secret planning gets harder."

## Goal

Anybody at this computer can ask dalbo what it knows, without saying who they are.

## Done when

- [ ] **With no author set, each public read prints what it prints with one,** the stores being on one computer.
- [ ] **A public read has no side effects:** run by no one, it leaves every file as it was, in the store, in git and anywhere else, and holds nobody up. One that tries to write to the store doesn't compile.
- [ ] **A write with no author is still refused,** `AUTHOR_REQUIRED`, and so is `poll`.
- [ ] **Nobody's name is made up or borrowed,** on screen or in the record.
- [ ] **The catalog says of each command whether it's a public read,** and why where it isn't, and `dalbo help <command>` says it.

## Design and contracts

### The subslices

This is one. A builder, another for its tests, and a reviewer.

### The design

1. **A public read has no side effects, and that's what decides which are** (devalbo's 1, and their word on the draft). **Each command's entry in the catalog says yes, or no and why in words:** `"publicRead": { "is": "no", "why": "marks messages seen" }`. It's never left out, so a new command can't be added till somebody has said. **A yes is held by a test and not by the tag:** each one is run by no one, and fails if a file has changed.

   | Command                                                                                                             | Public | Why                                                                                                                                           |
   | ------------------------------------------------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
   | `slices`, `slices --changed <agent>`, `view roadmap`, `view clankers`, `status`, `usage`, `inbox --unread`, `sliks` | yes    | they read, and leave nothing                                                                                                                  |
   | `sliks owed <agent>`, `sliks receipts <agent>`                                                                      | yes    | the same; the author is used only to check that `--self` is you                                                                               |
   | `view`, `view questions`, `config`, `help`                                                                          | yes    | already so; now they say it                                                                                                                   |
   | `poll`, `sliks rx`                                                                                                  | no     | they mark messages seen                                                                                                                       |
   | `poll --check`                                                                                                      | no     | it's an agent asking for itself                                                                                                               |
   | `view conflicts`                                                                                                    | no     | git writes the merges it tries into the repo's own objects. It can be public once they go to a folder that's thrown away: a change of its own |
   | `pages render --check`                                                                                              | no     | it holds writers off while it looks, and finishes a write that was stopped                                                                    |
   | `facts export`                                                                                                      | no     | it makes a file                                                                                                                               |
   | `relay`                                                                                                             | no     | it runs till it's stopped; it needs no name, now as before                                                                                    |
   | `init`                                                                                                              | no     | it makes a store                                                                                                                              |

   **The command's own word stands for every option,** so `pages render --check` and `poll --check`, which do less than without it, need a name as their commands do. `--keep-output`, which any command takes, is Design 9's.

   **Kinds of side effect aren't listed.** A closed set of eight was drafted and taken out: whether a name is needed is all anything asks today.

   **`--self` with no author** is `DALBO_CLANKER`, as it is now. With neither, it's refused as now.

2. **Messages are public too** (devalbo's 2): anyone at this computer can read their pages already. **A run by no one asks no relay,** so it reads only what's on this computer, and the question for a store that's shared over one is left to when there is one.
3. **A run by no one keeps no row, as now** (devalbo's 3, (a)). They'd have it kept as run by no one "if a row can be kept without an author". **It can't today:** a run's row waits for its author's next write, which no one never makes, and Evolu keeps each row in its author's own database and refuses one that isn't theirs. The catalog's "every invocation is recorded" gets "but one run by no one". Counting them is a slice of its own, if they're missed.
4. **With an author set, nothing changes** (devalbo's 4), and the run is recorded as theirs. A `DALBO_AUTHOR` that isn't an agent is refused still: a name got wrong isn't no name.
5. **Two ways to open the store, and the type says which.** A public read is given its rows and no way to write, and no `me`. So it can't write, nor use a name it doesn't have. Every other command goes on as it does.
6. **Evolu, where it's the only store, is read with no name** from each author's database, as it is today for every author but the runner, by a copy (8). It makes no database and no secret, and syncs nothing. **So where a relay has rows this computer hasn't got yet, a run by an author fetches them and a run by no one doesn't.** `--relay` given by no one is refused, rather than passed over.
7. **The stores are still compared, SQLite's and the JSON one,** and refused `STORE_PARITY` where they differ. A command dalbo suggests then has `--author <you>` in it, as every one it suggests is a write.
8. **Opened for no one, a store is given no lock at all,** so none can be taken unseen, and nobody's write is finished (cl-rv1/765#1). Five places take one today or will with slice-033c: the JSON store as it opens; a `list` that finds a stopped write; a `list` of the combined store that finds a gap; kinds read together that don't settle in three looks; and a row that's still a gap at the second. **Each then looks again, for as long as any command waits, and is refused `STORE_LOCKED`,** saying that a write was stopped or is still going, and that any command run with a name finishes it. It never shows half of one. **One file isn't counted:** Node's cache of dalbo's own compiled code, in `node_modules/.cache/dalbo`, which any run may write and nothing reads as a record.
   - **`slices --changed` and `sliks receipts` wait for a write under way,** at its lock, since slice-033c. By no one they begin at once (765#2). What that costs is a line about a write still going, not shown that time; the agent's own next look has it, as a run by no one moves no look.
   - **SQLite finishes a killed writer's work by itself, whoever opens the file to write** (cl-vk7/669#1, cl-rv1/776#1, each by a trial), and dalbo opens it to write for a read too, `packages/store-sqlite/src/sqliteStore.ts:99`. No code of ours does it, so `NoLock` can't hold it. **For no one, SQLite's file is opened `readOnly`,** its journal's way not set and the file not asked whether it can be written. A write left whole in `-wal` is read, and stays there. One SQLite would have to undo first, its code 776, is `STORE_LOCKED` as above. **In a folder that can't be written,** closed properly and with no `-shm` there, SQLite refuses the first read, its code 1544 (cl-rv1/866#1, tried): no one is told what an author is today, `STORE_WRITE_FAILED`, "SQLite needs to write there, even to read the store". **`-shm` isn't counted, nor a `-wal` that's empty,** as Node's cache isn't: opening a store that was closed properly makes both (cl-vk7/672#1, cl-rp1/751#1, each tried), and neither holds a row.
   - **An Evolu database is never opened for no one, where SQLite's or the JSON store is there.** Reading one holds up its writer: 2,538 ms, tried by cl-ops1 (963#2). So those two are compared, as slice-033c has it under the lock. **Where Evolu is the only store, a copy is opened,** in the temporary folder and removed after: made with no journal beside the file before it or after, and its change counter, in its header, the same both times (cl-rv1/793), and made again where it isn't, then `STORE_LOCKED`. So nobody's write is undone, and nothing of Evolu's is rewritten.
9. **`--keep-output` with no author is refused,** `AUTHOR_REQUIRED`, as it makes a file. Today it's passed over.
10. **What's left of a run by an author** is what is now: its row, kept as theirs, and what a relay had. Those are dalbo's record of a named run, and not the command's own.
11. **It takes its place in item 64,** the session clanker and the author apart: this is the reads' half. The writes' half is left there.
12. **Reading the config makes no backup copy of it, for anyone** (devalbo, 2026-12-27: "reading the config shouldn't create a backup copy"). Today any command that reads a setting may make it. A command that writes to the store makes it instead, as it writes, where `config.json` is right and has changed: a poll that marks messages does, so it's kept up unasked. An edit that goes wrong before any of those has run falls back to the copy before it, and how old that is is said already. `config` still checks an edit.
13. **The catalog's `writes` and this can't disagree:** `refine.ts` refuses a command that says yes and has a line there. `config`'s line there, of its copy of `config.json`, goes to the commands that write to the store, by Design 12 (cl-rv1/866#3). `publicRead` has no default, unlike the fields beside it. **A command that says no and could be public is nobody's to notice but the review's,** which reads its why (cl-vk7/669#2).
14. **The contract:** [publicReads.contract.ts](publicReads.contract.ts).

### What was tried, 2026-12-27, by cl-albo1

On a store made for it, the trio, with a slice added by each of two authors and nobody named: Evolu's own reader opened both databases, and the two together gave both slices, each with its author. No file of the store changed and none was added, by each file's hash before and after. With no author set, `poll cl-one --check` was refused `AUTHOR_REQUIRED`, as `slices` was. Then ten reads were run by an author, a snapshot of the store and the workspace before and after each: none left a file changed or added there. The one thing each left was its own run's row, beside the store, kept as its author's: what a run by no one doesn't leave. **That can't show what's done only sometimes,** a lock taken or a stopped write finished, nor what's written elsewhere; those are from reading the code.

### What it changes, and what that reaches

- **Adds:** `publicRead/`; opening Evolu with no runner; each command's yes or no in the catalog. **Reworks:** the reads in Design 1, each from `withStore` to the public one, their printing left alone; `ALL-01b`, which says a read with no author is refused, now says it isn't. **Takes out:** the copy made by reading the config; slice-043's scenarios of it say what makes it now.
- **After slice-033c,** whose `readOnly` is the call with no way to write. Every read here is changed by it too, so started before it they'd conflict in each.
- **Crosses:** slice-046a and slice-046i, whose views are public reads as they're built, and say so.
- **The guide's pages, and their words:** `commands.md`, a mark beside each public read, and Design 3's words. `concepts.md`, "The author": "**A read needs neither.** A command the catalog calls a public read runs with no name, and keeps no record of the run."

## Implementation steps

1. Every command's yes or no in the catalog, and who a command runs as.
2. Opening the store with no one named.
3. The reads, each in turn, and `ALL-01b`.

## Validation

- **Each public read, by an author and by no one, prints the same:** one scenario outline, over every command the catalog calls public, so one added later is in it. `status` and `view clankers` show who ran what lately, so they're compared by the same store at the same moment.
- **Each command that isn't public,** with no author, is refused `AUTHOR_REQUIRED`: the same way, over the rest of those that open the store.
- **Nothing is left:** after each public read by no one, every file is what it was. By one scenario outline (cl-vk7/669):
  - **Its rows are held to the catalog by a unit test, both ways:** a public command with no row fails, and so does a row for one that isn't public. That's what puts a command added later in it.
  - **Everywhere it could write is in one folder:** the store, the workspace, the home folder and the temporary one. Each file is compared by its bytes, and each folder by when it last changed, so a file made and taken away is seen. **With Evolu alone the temporary folder's time isn't compared,** as its copy is made there and removed: that nothing's left in it is (cl-vk7/678#5, cl-rp1/756#3).
  - **It runs on each kind of store,** and again with a write stopped halfway, and with a writer killed after its commit.
- **With a writer killed after its commit** (cl-rv1/776), on SQLite: a read by no one has its rows, and the files are what they were but `-shm`. **Killed before it:** on SQLite it answers with the rows before that write, which SQLite passes over (cl-vk7/672#2); on Evolu alone, refused, nothing changed, and a command with a name then finishes it.
- **On a store closed properly,** the usual one: an empty `-wal` and a `-shm` are allowed, and the store folder's own time isn't compared where one was made.
- **With Evolu alone,** a writer's commit takes no longer while a run by no one reads, and the copy is gone after.
- **An older shared store met by a public read:** `.git/index` isn't written. `committedIn` gives git `--no-optional-locks` (cl-rp1/751#2).
- **With a gap between the stores that's still there at the second look** (765#3), each is refused, and no lock was taken.
- **With `config.json` changed and right,** no read makes the copy, by an author or by no one, and the next write does.
- **With a write stopped halfway,** each is refused, and the files are as they were; a command with a name then finishes it, and they answer.
- **With a writer holding the lock,** each still answers, and the writer isn't held up.
- **No name:** nothing printed by a run by no one says a name that isn't in the rows.
- **Broken on purpose, each caught:** a public read that keeps a pending row; one that makes an Evolu database; a wrong `DALBO_AUTHOR` taken as none; `poll` called public; one that takes the lock; SQLite opened to write; an Evolu database itself opened.
- `pnpm check`.

## Timings

`slices` by no one and by an author, on the same store: it should be no slower, as it opens one database the fewer and waits for no relay.

## Verification record

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

## Closeout

## Retro

## Review

## The story so far

- **2026-12-27 (UTC):** asked for by devalbo, tried, drafted. Then changed by their word: a public read has no side effects.
- **2026-12-27 (UTC), the second version:** cl-rv1's three, and the config's copy, by devalbo's word.
- **2026-12-27 (UTC), the third version:** what SQLite does by itself, found by cl-vk7 and cl-rv1 apart; Evolu's looked into by cl-albo1, in its driver's source and its files' headers, not by a trial.
- **2026-12-28 (UTC):** approved by devalbo, "yes".
- **2026-12-28 (UTC):** cl-rv1, writing its checks, found three things not said (866): a folder that can't be written, `relay` and `init`, and `config`'s line. Each is said now, and approved by devalbo, "yes". The contract before is `reviews/publicReads-fourth.ts.txt`.
- **Next:** started, and handed to its builder.
