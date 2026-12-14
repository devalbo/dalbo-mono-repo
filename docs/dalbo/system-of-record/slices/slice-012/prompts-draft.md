# What devalbo types to a clanker, kept as sliks: a draft

Taken out of slice-012's design, 2026-12-14, after cl-rp1's round 3 (its 1, 2, 3 and 8), to be a slice of its own after the message tool. Nothing else waits for it.

**Why:** a chain of who asked for what ends at "devalbo asked", since what devalbo types isn't a row (`docs/guide/data/commands-run.md`). devalbo, 2026-12-13: "i think it's in the works to have my messages become sliks, too"; then, told pasted text would be left out: "yes, i'm fine with my prompts being recorded as messages for records".

**That was told wrong, by cl-albo1.** Claude Code marks only long pastes. cl-rp1 counted this repo's session logs: 420 pastes marked, and 115 prompts that begin with a message's header, so were pasted, not. A key is one short line, just what isn't marked. So devalbo is asked again.

## Proposed

1. **Held, then looked at** (not settled: To decide, below)**:** a prompt hook writes each prompt to a file outside any repo, `~/.local/share/dalbo/agents/<clanker>/prompts-held`, never to a store. devalbo looks at what's held when making a checkpoint, strikes any, and only what's left becomes `slikWritten`, to that clanker.
2. **Left out before then:** a paste Claude Code marks; a prompt beginning with a message's header, which is its sender's slik already; a `/dalbo` command, a `commandRan` already; one beginning `off the record`; and anything that looks like a secret, by the rule `commandRan` has.
3. **Only what a person typed:** by a summary of Claude Code's hooks page, the hook also runs on scheduled turns, a background agent's report and another session's message, with nothing to tell them apart. To be tried on a real session first; in doubt, nothing is written.
4. **Seen as it's typed:** each gets its `slikSeen` with it, so `ping`, `inbox` and `status` leave it out, and no `request` label.
5. **Signed as devalbo,** whose act typing is; the hook is the pen. A second exception to "the maintainer runs every dalbo write", for the hook alone, said in AGENTS.md. The hook's `commandRan` is signed by the clanker whose session it was. Nobody's approval rests on such a row alone.
6. **It never stops a prompt:** always exits 0, since 2 stops it; prints nothing; a short timeout. With `DALBO_CLANKER` unset, nothing is written.

## To decide

- **Whether prompts are held outside git until devalbo has looked at them** (1). Asked 2026-12-14, told that short pastes can't be told from typing and that a pushed commit can't reliably be taken back, devalbo: "not necessarily". So holding isn't a requirement, and it isn't ruled out. Settled when this is designed, with what else would keep a secret out if they aren't held.
