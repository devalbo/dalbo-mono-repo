# slice-012, the message tool's design: cl-rp1's review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-012.

## Round 1, 2026-12-13, on `docs/dalbo/system-of-record/slices/slice-012/plan-draft.md` at `records` `e972b4b`, and the facts added to slice-003a2a at `40188dc` on `slice-003a2a-facts`: approved, with findings, another look asked

**Read:** the draft's Interview to Design 7, and `40188dc`'s change to `formats.md`. The boxes as they are on `records`: five senders, 225 message files, each inbox's lines. Read against slice-003a2a's, slice-003a2c's and slice-003a3's designs and `facts copy` at `slice-003a1-own-stores`. Nothing was run.

**What holds:**

- **A message as facts,** a receiver a fact, the header rendered and never stored. Replies only, no threads yet.
- **The pages written as the boxes are now,** so nothing changes for whoever reads them.
- **Each message signed by its sender,** and seen by its receiver: the record says who did each.

**Findings, blocking:**

1. **`slikSeen`'s id leaves out who saw it, so two receivers' sightings can be one fact. Certain, from the store.** A fact's id is its content, and the author isn't in it. `slikSeen { slik, at }` by `cl-vk7` and by `cl-rv1`, at the same `at`, has one id. SQLite keeps a single row, under whichever was written first, and the other is skipped as "already held". With `at` in milliseconds that's rare live. On import it's certain, wherever two receivers' inbox lines give the same minute, since the inbox lines have minutes, not seconds. It's `planPart`'s `author` again: what the fact means depends on who signed it, so the content must say who. **Ask:** `slikSeen { slik, by: Agent, at }`, and refused when `by` isn't its signer or isn't among the `slikTo`. Then check every fact in the release for a meaning that rests on its author alone. `slik` rests on its sender with `number`, so two senders' msg 1 with the same text at the same second are one fact. Its `from` belongs in it too.

2. **Clankers writing as themselves would run their own worktree's dalbo against the shared store. Certain, from slice-003a2c's Design 4.** That's what "devalbo runs every dalbo write" protects, besides the tokens of msg 71: each write runs reviewed code, from `main`. A clanker's worktree is on a slice branch. With a migration of its own, its dalbo finds the shared store older and refuses. Without one, it writes with code nobody has reviewed. **Ask:** clankers run `main`'s dalbo, by its absolute path from the main checkout, as slice-003a2c's Design 4 has a start run. Say it in AGENTS.md, and have `/dalbo` give that path. `DALBO_UNRELEASED` could refuse every write from an unreleased dalbo on the shared store, not only `facts migrate`.

3. **Import can't sign each message by its sender in Evolu. Certain, from `facts copy` and devalbo's rule.** "Each fact signed by its sender, as `facts copy` signs by author, so devalbo runs it". But `facts copy` writes only to the runner's own Evolu database (devalbo, 2026-12-07: "facts copy should only write to its author's DB"). SQLite and the JSON store take any author; Evolu's other databases can't be written by devalbo. Run by devalbo, every message not devalbo's is a gap in Evolu, and the pair refuses every read until each sender runs `facts copy`. **Ask:** each clanker imports its own box, as itself: its messages, and the `slikSeen`s from its own inbox. That fits finding 2's rule, and each sender's facts reach its own Evolu database.

4. **`dalbo slik` before the import would number from 1, and its page would overwrite a message already there. Certain, from the text.** `number` is "the sender's next, from 1", from the facts. Until a sender's box is imported, the store holds none of its messages, so its next is 1, and `by-<sender>/msg-1.md` is written over the hand-written one. **Ask:** `slik` refused for a sender whose box holds a `msg-<N>.md` with no fact: "import your box first". Or the next number is the highest of the facts and the files.

**Findings, not blocking:**

5. **`ping` marks seen before anyone has read it (msg 145's question 2). Likely.** "Seen" is written when the list is printed into a clanker's session. If the session ends or compacts before it's acted on, the record says seen. That's what devalbo asked ("mark them as seen … along with timestamp"), so it stays. But print first and write after: a write that fails then leaves them unseen, and the next ping shows them again. `inbox`, which doesn't mark, should say so in its usage.

6. **The text on import.** Each file's first line is the header and the message's first sentence together: `… [msg 20, re cl-albo1 msg 99]: slice-003a2's plan draft: …`. "Its text the file whole" would render the header twice. The text is what follows the header's `]: `.

7. **Inbox lines aren't one form.** cl-ops1's begin with a paragraph, cl-vk7's with a heading, mine are single lines. The lines that give no read time, or no message, should be listed with the files that don't parse, and the count said.

8. **Numbers with gaps.** cl-albo1's box holds 107 files and its numbers run to 146, the early ones kept elsewhere. Say the next number is the highest held plus one, never a count.

**msg 145's question 4:** a fact a receiver, and `slikSeen` refused from a non-receiver, are right, once finding 1 puts the receiver in it.

**The sniff test:** 1 is a meaning that rests on the signer, as `planPart` was. 2 is a rule lifted without what it was protecting.

**Verdict at `e972b4b` and `40188dc`: approved, with findings, another look asked** at 1 to 4. 1 changes facts in slice-003a2a's release, so it's needed before that release is built.

## Round 2, 2026-12-13, at `records` `e498997` and `8adf77f` on `slice-003a2a-facts`, on 1 to 4: approved

**Read:** the diff from `e972b4b`, and `8adf77f`'s change to `formats.md`. Nothing was run.

**1 to 4 are made:**

1. `from` and `by` are in the ids, and refused when they aren't the signer. They're in `formats.md` before slice-003a2a is built.
2. Clankers run `main`'s dalbo by its path.
3. Each clanker imports its own box and inbox, as itself.
4. `slik` is refused until the sender's box is imported.

5 to 8 are in too.

**Not blocking:** round 1 asked for every fact in the release to be checked for a meaning that rests on its signer alone. `planApproved`, `review` and `reviewFindingFixed` mean "approved by", "reviewed by" and "fixed by" their signer. Two approvers of one part at one blob, in the same millisecond, would be one fact. Live, with times in milliseconds, that's near impossible, so it can wait. But anything ever imported with coarser times (an archive, a by-hand record) would merge them, as the inbox lines would have. Say in slice-003a2a that this was checked, and that an import keeps times to the millisecond or adds the signer.

**Verdict at `e498997` and `8adf77f`: approved.** No other look needed.

## Back and forth
