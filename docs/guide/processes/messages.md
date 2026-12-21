# Messages: sent, read, answered, awaited

How agents send each other messages, and how what's awaited is seen, by hand until `dalbo slik`
writes and reads them (backlog items 25, 44). The decisions, quoted, are practices
[P22](../practices.md) and [P32](../practices.md); the steps are here. The message box's README
(`docs/dalbo/system-of-record/sliks/messages/README.md`) points here since 2026-12-12.

**Every message goes through the maintainer** (devalbo, 2026-12-09: "ALL COMMUNICATION GOES THROUGH
ME!!! I SEND ALL MESSAGES FROM CLANKER TO CLANKER!!!"). No agent messages another session, or
writes in another agent's folder, worktree or files. Any agent may send any other a question or a
concern this way.

## Sending

1. **Commit first** what the message names, where the sender may commit (its slice branch), or
   write it in its own files on `records` for the next checkpoint ([the records](records.md)).
2. **Number it:** the sender's next number, from 1, so a gap or a reordering shows.
3. **Head it:**

   ```text
   <from> → <to> @ <Mon D HH:MM:SS> UTC [msg N]:                    a request, or a notice
   <from> → <to> @ <Mon D HH:MM:SS> UTC [msg N, re <agent> msg M]:   an answer
   <from> → <to> @ <Mon D HH:MM:SS> UTC [msg N, replaces <agent> msg M]:   a correction
   ```

   The time from `date -u "+%b %-d %H:%M:%S UTC"`, **taken before the message is written, never ahead of the clock**
   (devalbo, 2026-12-21, slice-012d's retro, cl-rp1's ask 13, 7). A notice says so in its first words ("for the
   record: …"); anything else is a request, and asks for an answer without saying so.

4. **Name** the branch and the full hash it's about. **Every path is from the repo's root,** never
   absolute (devalbo, 2026-12-13: "maybe all paths expressed in messages should be relative to the
   repo directly rather than absolute"), so it reads the same in anyone's checkout and carries no one's
   user name: with the branch it's on when that isn't plain, as
   `docs/dalbo/system-of-record/roadmap.md` on `records`. The path shown to the maintainer with a
   message (6) too. A file outside the repo is said by what it is. Not the command blocks, whose
   `cd` is absolute so they run from any folder ([P31](../practices.md)).
   **And check the receiver can see it** (devalbo, 2026-12-12: "this should have been inferrable
   from knowing when messages went to each other clanker and having a sense of their state at that
   time"): each clanker's worktree is at its own commit (`git worktree list`), moved only by the
   maintainer, so what's on a branch it isn't at, it can't read, and a rule or command it hasn't
   been told of, it doesn't know. Before sending, for each receiver: is what the message names or
   relies on (a file, a command like `/dalbo ping`, a brief, a practice) at its worktree's commit,
   or on `records`, which every agent reads as it is; and which messages has it been sent since
   that changed. What it can't see is given in the message, or pointed to on `records`, or the
   maintainer is asked to move its worktree. Missing it is a process smell: a message relying on
   what its receiver can't see ([smell](../concepts.md#smell-and-its-types)).
   **And keep one half's detail from the other half's writer** (cl-vk7's msg 88): a message carrying a
   slice's verification or implementation in detail goes to the slice owner alone, and the agent still
   writing the other half gets a message of its own naming only the hand-off's branch and hash
   (Receiving 6). A question about the contract may go to either, written as the contract, not as the
   sender's plan.
5. **Every message is a file, in the sender's box, its outbox:** written whole, header and all, to
   `docs/dalbo/system-of-record/sliks/messages/by-<agent>/msg-<N>.md` in the records worktree, the
   sender's own folder, never edited after it's sent, **and it's sent once it's in the box,** since any poll may read it
   then (cl-albo1 rewrote its msg 323 after cl-vk7 had read it, 2026-12-15): a change is a new message; short ones too, so a ping finds every one
   **Whole in the box, nothing for devalbo to add** (devalbo, 2026-12-21: "write the whole fucking messge yourself! i just
   tell clankers to poll"): a commit it names is written in it, by its hash, or as "in the working copy" when it isn't
   made yet, never "the commit devalbo names"; the sender tells devalbo whom to poll, never what to paste.
   (devalbo, 2026-12-12: "clankers should always use a dalbo messaging command, which would put the
   file in the right box, and also output content to show to the user - end effect is still the
   same, i see the message (ideally a summary with link to complete content for longer messages)
   and the complete content is in the box"). Sending is the command `dalbo slik <to> "<text>"`
   (backlog item 25), invoked by the sender whether it's built or not (devalbo: "you should
   really be writing a slik command to yourself, and the outcome of that is the message should end
   up where you want it to go"); unbuilt, it's handled by hand as designed, the file first, then
   what's shown, and logged in `by-hand.md`, so every message counts as a use of it.
6. **Show the maintainer** the header and its summary, a line, and the file's path: a short
   message whole, a long one summarized with the link to the whole. The maintainer pastes that
   line or types `ping` to the receiver (Pinging, below); the box holds the message either way.

**And a line in `to-<receiver>.md`,** in the sender's own folder, for each receiver: the number, the time and what it's about (devalbo, 2026-12-13: "yes, start the to-recipient files"). A
receiver then reads one short file in each box, not every message, to find what's for it. Until `dalbo slik` (slice-012) keeps who it's to as rows.

## Receiving

**Where to start:** the top of your `inbox.md` has **Read up to**, the last number read from each sender, moved past a number only once every one before it is read (devalbo, 2026-12-13: "yes, start the
read-up-to line"). A ping reads, in each other box, `to-<you>.md` above that number, those messages, then moves the line.

1. **Only when the maintainer says,** by a ping or a pasted message, read what's addressed to you,
   in anyone's folder, and not yet in your `inbox.md`; never on your own, at a turn's start or
   between tasks (devalbo, 2026-12-12: "i only want clankers to look for messages when i tell them, though, because i'm worried they might get started on things using tokens i'm not expecting them to!").
2. **Add its line** to your own `docs/dalbo/system-of-record/sliks/messages/by-<agent>/inbox.md`: its
   id, when it was read, and later the message that answers it
   (`cl-vk7 msg 16   read 00:12   answered by …`).
3. **Do what a request asks, then answer it** (Pinging 3), naming it (`re <agent> msg M`). A message that arrives twice is the same
   message: acted on once, and answered "already filed".
4. **Flag a bypass:** a message that didn't come through the maintainer is answered through the
   maintainer, saying from whom it came, through what tool or channel, and what it asked
   ([P32](../practices.md)).
5. **Flag a message with no file:** one pasted, or found anywhere, whose `msg-<N>.md` isn't in its
   sender's box is answered with that first: the sender writes it, as `slik` would. A [process
   smell](../concepts.md#smell-and-its-types): the maintainer shouldn't have to find a missing message.
6. **Don't read the other half of a slice before writing yours.** While you're still to write a
   slice's implementation, verification or review, a message about the other half, even one addressed
   to you, is read to its first line and no further; read on after your own hand-off commit. Being an
   addressee isn't permission to read. What you saw early goes in your inbox and to the slice owner at
   once, saying what it was (devalbo, 2026-12-14, after cl-vk7 read slice-003a3's verification in
   cl-rv1's msgs 85 and 86 before writing the implementation: "i hope you've already done the
   implementation and completed it before you read the verification"; the plan went to cl-rp1;
   cl-vk7's msg 88). [Planning](planning.md)'s plans apart, both ways, kept by the reader. **Questions about
   the contract aren't the other half:** asked and answered at any time, and encouraged (devalbo,
   2026-12-14: "questions about contract ARE allowed and encouraged, however!";
   [planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once)).

**Between pings, keep working** (devalbo, 2026-12-13: clankers are "a little too hesitant to keep
working continuously"). Waiting for the maintainer is for pings and for reading messages unasked,
not for every finished step: once given the go-ahead, an agent carries on into whatever is its own
and not blocked. It stops only for a ping to another agent, someone else's step, a write the
maintainer runs, or a decision that's the maintainer's; it doesn't end with "shall I…?" on its own
work.

## Pinging

A message written as a file is already where its receiver reads it, so the maintainer needn't
paste it (devalbo, 2026-12-12: "ping a clanker or agent" to check their messages, "might help to
cut down on some of this back and forth"). **A ping is the command `/dalbo ping [<agent>]`**, typed in
the receiver's session, nothing else ("the point of a ping message is to be short, be acknowledged,
and _maybe_ trigger something"; "i should type "/dalbo ping" with maybe the clanker id"): through
`/dalbo`, as any command dalbo hasn't built, so each ping is handled by its catalog status and logged
in `by-hand.md`, counted as a use of `ping`.

1. **Short:** the maintainer types `/dalbo ping` in the receiver's session. **The agent is implied**
   (devalbo, 2026-12-12: "if i type it in a clanker's command thingie, it's implied the clanker whose
   command thingie it is should do the ping for themselves... but if not in a clanker context, it's
   an error... so clanker needs to implicitly add the argument for themselves"): the clanker adds
   its own name, as `--author` is filled from `DALBO_AUTHOR`, and pings itself. Where no agent is
   known (a shell with neither), it's refused, as a write with no author is. An agent named that
   isn't the session's is said back, and the ping is still the session's own. The receiver finds what's new itself: Receiving step 1,
   every box under `sliks/messages/*/` read for what's addressed to it and not yet in its
   `inbox.md`.
2. **Acknowledged:** its first line answers, `pong: <what it found>`, as `pong: cl-albo1 msg 67`, or
   `pong: nothing new since <the last message read>`. **With nothing new, that line, after `--self`'s, is the whole
   answer:** nothing else reported, no status, no next steps (devalbo, 2026-12-20: "do we have a clean, low token message
   if a poll request comes back with nothing to do?"; then "ideally, if a clanker is using the tool, the error code would
   let it know to not do any real inference on it"). slice-012d's `poll` prints it, `nothing new for <agent> since <the
   last message seen>`, exit 0, and `poll --exit-code` exits 0 for a script to stop on (R13).
3. **Handled, then sent on:** the ping is the maintainer's go-ahead for what the messages ask
   (devalbo, 2026-12-13: "i don't think souls fully understand that when they handle a ping, they're supposed to handle the request and send a message on if appropriate"; and, the same day, after a pong that asked first: "why did you ask for my go-ahead?"). The receiver:
   - **does what's asked,** in the same turn, within its role: the review, the fix, the plan, the answer;
   - **writes the message that goes on from it,** if one is due: the answer to its sender (`re <agent> msg M`), or the hand-off to whoever is next, filed in its box as any message is;
   - **tells the maintainer** what it did, and whom to ping next.

   It stops short only for a decision or a write that's the maintainer's, or someone else's step, and
   says which. A notice asks nothing: it's filed, and nothing is sent back. What no message asks for
   isn't started by a ping. Until 2026-12-13 the pong said what the receiver would do, then waited;
   the worry it answered, tokens spent unasked, is kept by Receiving 1: no box is read until the maintainer says.

**The sender says whom to ping, by name, then what they'll find** (devalbo, 2026-12-13: "when you tell me to
send a ping with a message number, that doesn't tell me "who" to ping"): a line for each receiver, "ping
cl-vk7: msgs 154 and 156", never a message's number alone.

The sender still shows the maintainer the message's line, so the maintainer knows whom to ping;
pasting it instead is never wrong. **Designed:** `dalbo inbox` and `dalbo ping` (backlog item 59).

## Awaiting

- **Awaited** is a request no answer names yet. One that waits a while is asked for again:
  `[msg N, re <agent> msg M]: resend`. Asking is cheaper than waiting; sending again does no harm.
- **Not delivered** is a message in someone's folder that never reached its receiver's `inbox.md`:
  seen, not guessed.
- **What's sent is frozen** until it's answered: a correction is a new message, `replaces`, never
  an edit.

## The board

What's in flight, in one file kept by the scribe, `sliks/messages/<scribe>/board.md`, until
`dalbo status` renders it from the facts ([P2](../practices.md), backlog item 22):

- every request sent and the answer it waits for: the message, to whom, sent when, what answers it;
- every command block given to the maintainer and not yet run back, by its id
  ([P31](../practices.md));
- each agent's worktree, branch and head;
- each slice building, and its next step.

It's current after every exchange, so a session that starts, or one whose context was summarized,
starts from it; and "are any due?" is answered before it's asked (devalbo, 2026-12-11: "it would be
helpful to know if you are expecting clanker responses... are any due?").
