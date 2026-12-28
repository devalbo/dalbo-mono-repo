# slice-067, the design, by cl-rp1

Read 2026-12-28 (UTC): the plan at `93e09868cc2e2d25807997afaf3f3a5cefab3356`, its contract at `4ef2c11bc2a4c6bf316c877a30c2f64a62cf3741` and the examples at `d2e3a34443f94da14836a8483aa560481a02be73`, against its definition of done, slice-058's idea, and `view queue` and `view clankers` in the catalog. By reading alone: nothing was run. What cl-vk7 and cl-ops1 found, in `for-the-next-version.md`, isn't said again.

**Sent back for two, each a field that would need a migration of its own later.** The rest of it holds: rows of their own, so no id changes; the workspace's words never in the store's rules; and a way back that's tried.

1. **Contract, certain, blocks: a pause can't say whom it waits for.** What it waits for is a row or only words. The commonest pause is for somebody's decision, as slice-031h1's is for devalbo, and an ask is a heading in a file, so no row names it. Then `view clankers` can't say whose move it is, and `view queue` can't put it with what that person owes. **One way:** `waitsForAgent`, an agent's name or null, beside the row and by itself.
2. **Contract, certain, blocks: a piece of work can be done and never dropped.** `queuePieceDone` is the only end it has, so one that's no longer wanted is told as done, or stays for good. Asks have both. **One way:** `queuePieceEnded`, with `pieceWas`, `done` or `dropped`, and why, always there when it's dropped.
3. **Contract, likely, rides: "the later wins" has no answer for two at the same time.** Two agents may write in the same thousandth of a second, and each store must work out the same one. Say what settles it, as the greater id.
4. **Plan, likely, rides: a pause that waits for a slice that's then dropped never ends.** Only its landing ends it. Say whether dropped ends it, or whether it's shown as waiting for nothing.
5. **Contract, question, rides: a question can't be put in order.** `questions` is one of `view queue`'s, and what's moved is named by a row. If asks become rows in slice-050, say here that their order waits for that.
6. **Contract, question, rides: a parent and a pause say why in the row; a role and a place don't.** If a command's own `--because` is enough for those two, one line saying so would do.
7. **Contract, nit: `agent` is the store's word,** in `agentsOwn`, though the comment gives it as one the workspace may change. Say it can't be renamed.

**Each kind, by what its command would need:** a slice moved to another parent is a row added and one removed, and slice-058's "whole under the first" is by when each was added: enough. A role: enough, one part of a slice at a time by that part's id. A run of the checks: enough, with what's in `for-the-next-version.md`. A pause: with 1 and 4. A queue: with 2, 3 and 5.

## The second version

Read 2026-12-28 (UTC), what changed: the plan at `3035df90730dbe12b47b6db8c5e06f80ba84facb`, the contract at `0776a1c82377d74e4568cc587172826465036858`.

**Yes: all seven are put right, and nothing here needs a field more.** One line rides:

8. **Contract, likely, rides: a pause that waits for a slice and an agent both is over once the slice comes,** though the agent hasn't spoken. Say that one of both kinds is ended by hand, or that it's two pauses, each ending by itself. Words alone: the row is the same either way.
