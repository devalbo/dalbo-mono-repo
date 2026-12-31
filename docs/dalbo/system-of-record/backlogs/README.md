# Backlogs: every agent's asks, the user's among them

What one agent needs another to do, each thrown on by any agent with everything needed to do it
(devalbo, 2026-12-12: "we might need the concept of a "user backlog", which any agent can throw
stuff onto, with clear instructions how to process it, desired outcome, know when it's complete,
etc"; then "reviews would be one of these items, when assigned to an agent"). An ask is of anyone,
a person or a clanker: the **user backlog** is the open asks of a person (devalbo's now); a
clanker's backlog is its open asks, a review asked of it among them. The concept: [the guide's
concepts](../../../guide/concepts.md#ask-and-an-agents-backlog). By hand until `dalbo ask` and
`dalbo asks` (backlog item 63).

**A folder per agent, its backlog** (devalbo, 2026-12-12: "do a backlog per agent, from a content
organization perspective"): `backlogs/for-<agent>/`, the asks of that agent, a person's or a clanker's;
`backlogs/for-devalbo/` is the user backlog. In it, **a file per asker**, `from-<asker>.md`: only the
asker writes it (no two writers in one file), everyone reads it. An agent's backlog is every file in
its folder, the open asks oldest first. The folder is named `for-<agent>`, never the agent's bare name,
since a folder named for an agent is its own area elsewhere (its message box, its worktree), and this
one it doesn't write (devalbo, 2026-12-12: "should folder name be for-devalbo instead of just
devalbo?").

**Each ask** is a numbered entry, never renumbered:

```text
### <agent> ask N: <what, in a line>          - open | - done <when> | - dropped <when>
Turn:       while it's open: who has to speak next, the one asked or the asker
Read as:    once it's done: what the asker took the answer to mean, beside the words quoted
Kind:       do, decide, read, review (a review asked: the hand-off, the head, the brief)
Why:        what it unblocks, and what waits on it
How:        the steps or the framed command block to run (P31), or what to read and decide
Outcome:    what's true when it's done
Done when:  how the agent will know: the output pasted back, a commit, a fact, an answer
Asked:      when, the day and the time in UTC, and where it came from (a message, a review, a turn)
Framing:    for a question (kind decide): how it came up, the background, the options and what each
            costs, a recommendation and why; enough to answer it from here alone; where the same owner starts the
            next slice at once, the options name its first steps (devalbo, 2026-12-21, cl-rp1's ask 13, 8)
Blocks:     for a question: each slice, step or ask that waits on its answer
Given to:   when it's handed to another agent to answer: who, by whom, when, and why
```

**A clanker puts each question it needs answered here, one by one** (devalbo, 2026-12-15: "yes, clankers can put their
questions in that directory for me, one by one"), as an ask of kind decide in its own `from-<clanker>.md`, framed whole,
as well as asking in its turn: so every question waiting on devalbo is in one place, `dalbo view questions`, and the answer closes it, quoted.

**`dalbo view questions` reads these files** (slice-046b). An ask is closed by its heading ending, after a dash or in
brackets, in `done`, `closed`, `answered` or `dropped`, with a day after it or nothing; or by a line of its body that begins
`Answered`, `Answer` or `Closed`. `Answered in part`, or `Answered, 1`, leaves it open. A heading ending `open` keeps it open
whatever its body says, and `later` puts it by, to be asked another day. `Kind`, `Asked` and `Blocks` are each needed;
`Blocks` is what waits on the answer, and what the ask itself waits for goes on a `Waits for` line. A go that has waited an
hour is filed as well, of kind `do`; a landing's isn't, before that.

**Whoever asked marks whether it's answered** (devalbo, 2026-12-26: "shouldn't the asker decide if the question was answered?"; "there
might be follow up questions or the question might be misinterpreted"). So every heading has its mark, from the day it's asked. A question
back leaves it `open`, with `Turn:` the asker's. An answer that was misread opens it again, under the same number. The `Answered` lines
above are how today's `view questions` reads asks with no mark, until it reads the marks alone (backlog item 312).

**The mark is all that's read** (slice-050a, from its landing): `open`, `later`, or one that closes it, `done`, `closed`, `answered`,
`dropped` or `withdrawn`, with a day or a whole time after it. What the body says closes nothing. **`Blocks: nothing`** where nothing
waits, with no more, or a full stop or a `;` and why; anything else puts it among those that hold up work.

**Closed by the agent that asked,** when it sees "Done when" met (whoever's asked needn't
edit anything): marked `done <time>` with what showed it, or `dropped <time>` with why, the time in UTC, as `Asked` is (devalbo, 2026-12-22: "we should update our retros and messaging to better capture those items"), so how long it waited can be read. An ask that's
waited a while is raised again in the agent's next reply; one the person answers differently than
asked is closed with the answer, and a new one made if more is needed.
