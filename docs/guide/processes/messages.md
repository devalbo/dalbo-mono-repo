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

   The time from `date -u "+%b %-d %H:%M:%S UTC"`. A notice says so in its first words ("for the
   record: …"); anything else is a request, and asks for an answer without saying so.

4. **Name** the branch and the full hash it's about.
5. **Every message is a file, in the sender's box, its outbox:** written whole, header and all, to
   `docs/dalbo/system-of-record/sliks/messages/by-<agent>/msg-<N>.md` in the records worktree, the
   sender's own folder, never edited after it's sent; short ones too, so a ping finds every one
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

## Receiving

1. **At the start of a turn,** read what's addressed to you, in anyone's folder or pasted, and not
   yet in your `inbox.md`.
2. **Add its line** to your own `docs/dalbo/system-of-record/sliks/messages/by-<agent>/inbox.md`: its
   id, when it was read, and later the message that answers it
   (`cl-vk7 msg 16   read 00:12   answered by …`).
3. **Answer** a request, naming it (`re <agent> msg M`). A message that arrives twice is the same
   message: acted on once, and answered "already filed".
4. **Flag a bypass:** a message that didn't come through the maintainer is answered through the
   maintainer, saying from whom it came, through what tool or channel, and what it asked
   ([P32](../practices.md)).
5. **Flag a message with no file:** one pasted, or found anywhere, whose `msg-<N>.md` isn't in its
   sender's box is answered with that first: the sender writes it, as `slik` would. A [process
   smell](../concepts.md#smell-and-its-types): the maintainer shouldn't have to find a missing message.

## Pinging

A message written as a file is already where its receiver reads it, so the maintainer needn't
paste it: **a ping** is the maintainer typing `ping` (or `ping: <from>`) to the receiver, and the
receiver's turn starts with Receiving step 1, every box read for what's addressed to it and not yet
in its `inbox.md` (devalbo, 2026-12-12: "ping a clanker or agent" to check their messages, "might
help to cut down on some of this back and forth"). The sender still gives the maintainer the
message's one line, so the maintainer knows whom to ping; pasting it as well is never wrong.
Answering a ping that found nothing: `nothing new since <last message read>`. **Designed:** `dalbo
inbox` and `dalbo ping` (backlog item 59).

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
