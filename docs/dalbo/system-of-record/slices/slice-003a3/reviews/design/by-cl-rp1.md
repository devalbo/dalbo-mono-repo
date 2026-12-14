# slice-003a3, the JSON store's design: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-003a3, under slice-003a.

## Round 1, 2026-12-13, on `docs/dalbo/system-of-record/slices/slice-003a3/plan-draft.md` on `records`, uncommitted (blob `1d727ae`): approved, with findings, another look asked

**Read:** the draft, whole. `formats.md` at `slice-003a2c-store-config` `0011960`: 21, 22, the JSON store's table and the lines after it. slice-003a2c's design there: the store's version, `missing`, the lock, `facts copy`. The pair's code at `slice-003a1-own-stores`. Nothing was run.

**What holds:**

- **A store that's only a folder, with no git and no commit.** That's cleaner than `formats.md`'s commit a write, and leaves the commit with whoever keeps the folder.
- **A line is the fact's canonical form with its id and author,** valid by slice-003a2a's JSON Schema of a stored line.
- **The journal's shape.** The facts are written whole and flushed before any log is touched, so a torn journal means nothing was kept.
- **A store added by hand, then filled by `facts copy`,** follows slice-003a2c's path: listed, then `missing`, refused, `facts copy` named. JSON lines carry their author, so `facts copy` can write every author's fact, which Evolu can't.
- **No default root,** devalbo's answer, kept through `init`.

**Findings, blocking:**

1. **Opening the store replays the journal, but a reader doesn't take the lock, so it can replay a live write. Certain, from the two designs.** "On open, a journal there is a write stopped partway". slice-003a2c says "an open that changes nothing doesn't take" the lock. A reader opening while another process is mid-write finds the writer's journal and treats it as stopped. It appends the facts and removes the journal while the writer is still appending the same facts. The facts can be doubled (two processes, each checking by id, then appending) and lines interleaved. **Ask:** a journal found on open is replayed only under the writer's lock, looked at again once the lock is held. A reader that can't take the lock at once reads without replaying, the logs as they are, optimistic as item 72 has it.

2. **A torn last line must be cut off before anything is appended after it. Certain, from the text.** "A log's torn last line is dropped on read and said, and the journal's replay writes it again." A torn line has no newline at its end, so the replay's append joins it. The torn half and the whole fact make one line that doesn't parse, and it's no longer the last line. It's then a bad line in the middle of a log, which is never rewritten. **Ask:** before any append, a log whose last byte isn't a newline is cut back to its last newline, under the lock, and said. A bad line anywhere but last is refused in words, as slice-003a2a has a stored fact its schema refuses.

**Findings, not blocking:**

3. **What "there" and "version" mean for a JSON store, for slice-003a2c's judging. Certain, from the text.**
   - `missing` is "a version, and no file". Say which file for this type: `<root>/store/`, I'd think.
   - A version is a migration's name and hash, and the JSON store has no migrations. Say its version is dalbo's newest migration, a claim from the config as Evolu's is, and why that's safe: every change so far adds a fact type, and an old log has nothing the new schemas refuse.
   - slice-003a2c's refinement, "the `parity` entry names one `sqlite` and one `evolu`", widens to three.
   - `facts copy` fills a missing store "in a folder of its own, then renames it into place". Here that's `<root>/store/`, inside a git worktree.

4. **The store's files are in a git worktree, where git can change them. Likely.** The logs are "never rewritten", but a checkout, a stash or a merge on `records` can. The checkpoints that commit them can also catch a write halfway: a `journal.jsonl`, or a log ahead of its pages. Say:
   - nothing but the checkpoints touches `store/` with git;
   - a checkpoint is made with no dalbo command running, or takes the writer's lock;
   - `journal.jsonl` is in `.gitignore`.

   The version is a claim from the per-machine config, while the logs travel in git. Another clone of `records` holds logs that config never judged. Name that, even if this repo has one machine.

5. **A page that can't be written stays wrong until the slice's next write. Likely.** "A page that can't be written is said, the facts kept." Nothing says how it's put right, and `slices.md` is written by every write but only right after the last. Say how a page is made again: the next write to the slice, or every open of the store checking its pages. And say what the test holds when it fails.

6. **Durability.** "Flushed" should say fsync of the file, and of the folder when a log or the journal is made or removed, so the journal isn't gone while a new log's name isn't yet kept.

7. **`formats.md`'s other lines that assume a commit a write (msg 138's question 5). Certain, from `formats.md`.** Besides 9b, the chart and 003a1's line, Design 9 should also amend:
   - `dalbo/branches.json` "names the branches dalbo keeps its record on … and where the store sits on it" (line 922), and "`dalbo/branches.json` points here" (950). With the root in the per-machine config, say what's left of `branches.json`, or drop it.
   - "once slice-003a is built, dalbo commits its own writes under the lock" (949). That's now later, outside the store, as Design 1 says.
   - 21's "the default once it's built". `init` offers it first; it's no longer a default.

**The sniff test:** 1 is a race found by reading two designs side by side. 2 is the kind of corruption that only shows long after, in a file that's never rewritten.

**Verdict on blob `1d727ae`: approved, with findings, another look asked** at 1 and 2. 3 to 7 can be taken with them. The verdict names a commit once the draft is checkpointed.

## Round 2, 2026-12-13, at `records` `2d0e130` (blob `60248c3`), on 1 and 2: approved

**Read:** Designs 1 to 3, 6 and 7 as changed. Nothing was run.

**1 is made:** a reader finding a journal takes the lock and looks again, and replays only under it. **2 is made:** the log is cut back to its last newline before the replay appends. 3 to 7 are in: `<root>/store/` is the store being there, the version is the config's claim, the refinement names two or three, the journal is in `.gitignore` with checkpoints taken with no dalbo running, stale pages are named and rewritten, the folder is synced, and `formats.md`'s three lines are amended.

**Not blocking:**

- **Design 2 says "Nothing else is in the folder but the journal (3)",** and `store/pages-stale.jsonl` is there now too. Unlike the logs, it's rewritten. Name it in Design 2, and say whether the checkpoints commit it.
- **A reader that finds a journal waits for the lock,** so a read during a long write waits, and is refused as `STORE_LOCKED` after 10 seconds. That's acceptable for writes this small. Say it, so `slices` refused mid-write isn't taken for a fault.

**Verdict at `2d0e130`: approved.** No other look needed.

## Back and forth
