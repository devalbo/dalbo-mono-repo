# Messages: sent, read, answered, awaited

How agents send each other messages, and how what's awaited is seen. **dalbo keeps them** since slice-012f's
switch-over (2026-12-22): each is sent with `dalbo sliks tx` and taken in with `dalbo poll`, and the boxes, inboxes and
`to-<agent>.md` indexes under `docs/dalbo/system-of-record/sliks/messages/` are rendered from the rows.
**Nobody writes a file there by hand:** one with no row stops every agent's message commands, `BOX_NOT_IMPORTED`, as
cl-rp1's three did that day. The hand-kept boxes are in git at `63a1782e`. The decisions, quoted, are practices
[P22](../practices.md) and [P32](../practices.md); each command's arguments and refusals are in the
[catalog](../commands.md); the steps are here.

**A clanker runs its own messaging writes, as itself** (slice-012d, Design 8; devalbo: "(a) Yes, messaging writes"):
`sliks tx`, `label` on a message to it, and the seen marks `poll` and `sliks rx` make. It's the one exception to "the
maintainer runs every dalbo write". With `main`'s dalbo, never a slice branch's, and `DALBO_CLANKER` and `DALBO_AUTHOR`
set at the session's start: without an author each is refused, `AUTHOR_REQUIRED`.

**Every message goes through the maintainer** (devalbo, 2026-12-09: "ALL COMMUNICATION GOES THROUGH
ME!!! I SEND ALL MESSAGES FROM CLANKER TO CLANKER!!!"). No agent messages another session, or
writes in another agent's folder, worktree or files. Any agent may send any other a question or a
concern this way.

## Sending

1. **Commit first** what the message names, where the sender may commit (its slice branch), or
   write it in its own files on `records` for the next checkpoint ([the records](records.md)).
2. **Write the text, not the header:** dalbo gives the number, the sender's next, and the time, and writes the header:

   ```text
   <from> → <to> @ <Mon D HH:MM:SS> UTC [msg N]:                    a request, or a notice
   <from> → <to> @ <Mon D HH:MM:SS> UTC [msg N, re <agent> msg M]:   an answer
   ```

3. **Say what it is, by its options:**
   - **to one agent,** it's a request, unless it answers one (`--re <agent>/<M>`) or is a notice (`--for-the-record`);
     `--asks` makes an answer a request too;
   - **to several,** it's a notice to a group, and nobody owes an answer; `--asks` asks each of them;
   - **a correction** is a new message, `--supersedes <you>/<M>`, one of the sender's own;
   - **what it's about,** a slice or a message, is `--about <slice>|<agent>/<M>`. **Say the slice:** it's what `dalbo view clankers` shows beside your name. A message about several can name only one.

   **And put what it does in entries,** lines of a fixed form at the message's end, under `## Entries` (devalbo, 2026-12-22: "we should update our retros and messaging to better capture those items for future harvesting"; devalbo, 2026-12-22: "when a clanker sends a message, should i try to classify it early and use a template/data structure which makes capturing this info hard to screw up?"). The sender picks
   them as it writes; the words above them stay free. A message may have several, since one often does two things, or
   none. Copied from [the message template](../../dalbo/system-of-record/templates/message.md):

   | Entry          | When                                                                          | It says                                                                                                     |
   | -------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
   | `handed off`   | a half, a plan or a slice is ready for the next step                          | what, at which full hash                                                                                    |
   | `checked`      | a check was run on it                                                         | the command, passed or failed, the hash, what it was merged with, the load as it began                      |
   | `sent back`    | what was handed off needs a change                                            | the hash, and a line a finding: its number, one reason word, `blocks`; `leftover` only with devalbo's words |
   | `found myself` | its own maker finds a fault after handing it off, or as the halves are merged | the same lines as `sent back`                                                                               |
   | `answered`     | the receiver has dealt with a finding                                         | the finding, and `fixed at <hash>`, `not done: <why>`, or `is <word>: <why>`                                |
   | `same`         | two findings turn out to be one fault                                         | the later finding, `is`, the earlier                                                                        |
   | `signed off`   | the verifier, or a reviewer, agrees                                           | what, at which full hash, the one that was read, never a branch's name                                      |

   **The reason is what has to change first,** one of:

   - `design`: what was decided is wrong, or was never decided;
   - `contract`: it was decided, and the contract doesn't say it, or says it two ways;
   - `plan`: a half's plan falls short of the design and contract;
   - `code`; `check`, one that's wrong or missing; `docs`;
   - `wording`: nothing behaves differently;
   - `flake`: it passed when run again with nothing changed.

   **A design to be read is `for reading`, never `handed off`** (cl-ops1/854, 2026-12-27, after devalbo asked which designs had been handed off and the words meant two things): `- for reading: <slice>'s design, <version>, <file> at <blob>`. `handed off` is for what's started, or ready to be, and for a finished half.
   **A plan for the build queue is `queued`, never `handed off`** (cl-rp1/910, 2026-12-29: many of the hand-offs with no hash were these): `- queued: <slice>, approved by devalbo, plan-draft.md at <blob>`.
   **`handed off` waits for the commit** (cl-vk7's msg 303): a plan that's ready, its branch not made yet, is said to be ready in plain words, and handed off once it's committed.
   **A finding's number is never used again:** `#1`, `#2` in the message, and `cl-rv1/257#1` anywhere else.
   **That is the finding's name for everyone** (devalbo, 2026-12-22: "a message ID itself can become a shared reference"): in messages, reviews, commits' plans and retros, whoever is discussing it.
   **A review that numbers its own findings gives this name beside each** (cl-rp1's msgs 236 and 237): the message is sent first, and the names written from the number `sliks tx` prints, never guessed.
   **The same finding passed on is named, not entered again,** or it's counted twice.
   **Two who found the same fault apart:** the one sent first keeps the name. Whoever notices says so in an entry, `same: cl-rv1/255#1 is cl-vk7/229#1`, and only the first is used from then on. It's one finding, found by both.
   **One that outlives its slice goes to the backlog,** as an item that names it; until then it needs no tracker of its own.

   **An ask goes to whom it's of, alone; the news goes to the others apart, `--for-the-record`** (devalbo, 2026-12-23: "why
   are you answering messages that don't ask anything of you?"). A message to four that asks one makes three answer it.
   Till slice-035, where one message can say whom it asks.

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
   relies on (a file, a command like `/dalbo poll`, a brief, a practice) at its worktree's commit,
   or on `records`, which every agent reads as it is; and which messages has it been sent since
   that changed. What it can't see is given in the message, or pointed to on `records`, or the
   maintainer is asked to move its worktree. Missing it is a process smell: a message relying on
   what its receiver can't see ([smell](../concepts.md#smell-and-its-types)).
   **And keep one half's detail from the other half's writer** (cl-vk7's msg 88): a message carrying a
   slice's verification or implementation in detail goes to the slice owner alone, and the agent still
   writing the other half gets a message of its own naming only the hand-off's branch and hash
   (Receiving 6). A question about the contract may go to either, written as the contract, not as the
   sender's plan.
5. **Send it:** a short one as its text, a long one from a file in the sender's scratch folder, formatted first:

   ```sh
   pnpm dalbo sliks tx --to cl-vk7 --re cl-vk7/273 --file <the scratch file>
   ```

   **It's sent once it's run,** since any poll may read it then, and it's never edited after (cl-albo1 rewrote its msg
   323 after cl-vk7 had read it, 2026-12-15): a change is a new message.
   **Whole, nothing for devalbo to add** (devalbo, 2026-12-21: "write the whole fucking messge yourself! i just
   tell clankers to poll"): a commit it names is written in it, by its hash, or as "in the working copy" when it isn't
   made yet, never "the commit devalbo names"; the sender tells devalbo whom to poll, never what to paste.

6. **Show the maintainer** the header and its summary, a line, and the page's path, which `tx` prints: a short
   message whole, a long one summarized with the link to the whole. Then whom to poll, by name.

**A finding in a message can be understood by itself, and says where it goes:** [reviews](reviews.md), "The review" (devalbo, 2026-12-24).

**Was it sent?** What the command printed says (slice-033c):

| What's printed                                        | Sent                                                   | Send it again          |
| ----------------------------------------------------- | ------------------------------------------------------ | ---------------------- |
| The message, with its number                          | yes                                                    | no                     |
| The number, and a line that its pages weren't written | yes, its page is late                                  | no                     |
| A refusal, `STORE_LOCKED` or another                  | no, nothing was kept                                   | yes                    |
| Neither, as where it was stopped                      | look first: `dalbo sliks --from <you>`, from the store | only if it isn't there |

A message is kept whole or not at all.

## Receiving

1. **Only when the maintainer says,** by a poll or a pasted message; never on your own, at a turn's start or
   between tasks (devalbo, 2026-12-12: "i only want clankers to look for messages when i tell them, though, because i'm worried they might get started on things using tokens i'm not expecting them to!").
2. **`dalbo poll --self` shows them and marks them seen,** once all of it is printed: every message to you not yet
   seen, whole, oldest first. So it's run once a poll, and its output read whole: a second run won't show them again
   (`dalbo sliks --to <you>` lists them). `--check` looks and marks nothing.
3. **Do what a request asks, then answer it** (Polling 3), naming it (`--re <agent>/<M>`). **Name it so only once all it asks of you is done or declined,** since any reply that names it ends it; before that, write its number in your words (devalbo, 2026-12-30T23:50:14.155Z, till slice-035e; cl-rv1/1163 lost three pieces of work from its list that way). A request you can't
   answer yet, or won't do, gets a response, as the poll's `respond:` line gives it: `dalbo label <agent>/<M> accepted`,
   or `declined` or `questioned` with `--reason`. A message that arrives twice is the same
   message: acted on once, and answered "already filed".
   **Each finding sent back is answered by an entry of its own** (devalbo, 2026-12-22: "i think this feedback from one of the clankers should apply to message sender and receiver... an entry each time work is sent back, with the commit, a one-word reason for each finding, and whether it blocks. It should make the same entry when someone finds their own fault"): `fixed at`, `not done`, or `is <word>` where the receiver would give another reason. The two may differ, and both are kept.
   **One that's marked as asking, and asks nothing of you, is flagged and not answered,** so its sender learns (devalbo,
   2026-12-23: "the responder should flag the response but classified as "unwarranted" or "superfluous" so clankers getting
   the response know they should have been more mindful when sending"; "we should standardize the reason"):
   `dalbo label <agent>/<N> declined --reason "unwarranted: asks-another"`, before any `accepted`, since a label can't be
   changed. **The reasons, and no others:** `asks-nothing`, it's news; `asks-another`; `asked-before`, done or answered
   already; `other: <why>`. One sent `--for-the-record` was sent rightly, and gets nothing.
4. **Flag a bypass:** a message that didn't come through the maintainer is answered through the
   maintainer, saying from whom it came, through what tool or channel, and what it asked
   ([P32](../practices.md)).
5. **Flag a message dalbo doesn't have:** one pasted, or found anywhere, that `dalbo sliks` doesn't list is answered
   with that first: its sender sends it with `sliks tx`. A [process
   smell](../concepts.md#smell-and-its-types): the maintainer shouldn't have to find a missing message.
6. **Don't read the other half of a slice before writing yours.** While you're still to write a
   slice's implementation, verification or review, a message about the other half, even one addressed
   to you, is read to its first line and no further; read on after your own hand-off commit. Being an
   addressee isn't permission to read, and a poll prints it whole all the same. What you saw early goes to the slice owner at
   once, saying what it was (devalbo, 2026-12-14, after cl-vk7 read slice-003a3's verification in
   cl-rv1's msgs 85 and 86 before writing the implementation: "i hope you've already done the
   implementation and completed it before you read the verification"; the plan went to cl-rp1;
   cl-vk7's msg 88). [Planning](planning.md)'s plans apart, both ways, kept by the reader. **Questions about
   the contract aren't the other half:** asked and answered at any time, and encouraged (devalbo,
   2026-12-14: "questions about contract ARE allowed and encouraged, however!";
   [planning](planning.md#2-the-implementation-and-the-verification-apart-and-at-once)).

**With nothing of yours on the way to `main`, take from the design queue** (devalbo, 2026-12-23): the first in `docs/dalbo/system-of-record/roadmap.md`, "The design queue", that wants you and that you haven't done. One, then say so; a poll's work comes before the next.

**Between polls, keep working** (devalbo, 2026-12-13: clankers are "a little too hesitant to keep
working continuously"). Waiting for the maintainer is for polls and for reading messages unasked,
not for every finished step: once given the go-ahead, an agent carries on into whatever is its own
and not blocked. It stops only for a poll of another agent, someone else's step, a write the
maintainer runs, or a decision that's the maintainer's; it doesn't end with "shall I…?" on its own
work.

## <a id="pinging"></a>Polling

A message is already where its receiver reads it, so the maintainer needn't paste it (devalbo, 2026-12-12: "ping a
clanker or agent" to check their messages, "might help to cut down on some of this back and forth"). **A poll is
`/dalbo poll --self`,** typed in the receiver's session; `ping` is its old name, being retired.

1. **What it prints:** `--self is <you>, from DALBO_CLANKER`, then `## new`, the messages; `## owed`, the requests you've
   seen and not answered; `## receipts`, what became of what you sent, since your last poll; `## your slices`, their
   changes since then. It needs `--self` or your own name: `AGENT_REQUIRED` with neither, `AGENT_NOT_YOU` for another's.
2. **With nothing to do, one line is the whole answer,** `nothing new for <you> since <agent>/<N>`:
   nothing else reported, no status, no next steps (devalbo, 2026-12-20: "do we have a clean, low token message
   if a poll request comes back with nothing to do?"; then "ideally, if a clanker is using the tool, the error code would
   let it know to not do any real inference on it"). The poll hook, in `.claude/settings.json`, shows
   that line itself and the model never runs; with anything to do, or a refusal, the prompt goes through. Each time
   it fires it prints a line of its own first, `poll hook fired:` and what it found. It acts on the
   session's own `/dalbo poll` and on no other prompt (devalbo, 2026-12-22: "let's keep the hook, but can we have it print a line that it's firing whenever it fires?").
3. **Handled, then sent on:** the poll is the maintainer's go-ahead for what the messages ask
   (devalbo, 2026-12-13: "i don't think souls fully understand that when they handle a ping, they're supposed to handle the request and send a message on if appropriate"; and, the same day, after a pong that asked first: "why did you ask for my go-ahead?"). The receiver:
   - **does what's asked,** in the same turn, within its role: the review, the fix, the plan, the answer;
   - **writes the message that goes on from it,** if one is due: the answer to its sender (`--re <agent>/<M>`), or the hand-off to whoever is next, sent with `sliks tx`;
   - **tells the maintainer** what it did, and whom to poll next.

   It stops short only for a decision or a write that's the maintainer's, or someone else's step, and
   says which. A notice asks nothing, and nothing is sent back. What no message asks for
   isn't started by a poll. Until 2026-12-13 the pong said what the receiver would do, then waited;
   the worry it answered, tokens spent unasked, is kept by Receiving 1: no message is read until the maintainer says.

**The sender says whom to poll, by name, then what they'll find** (devalbo, 2026-12-13: "when you tell me to
send a ping with a message number, that doesn't tell me "who" to ping"): a line for each receiver, "poll
cl-vk7: msgs 154 and 156", never a message's number alone.

**No line in `by-hand.md` for a message or a poll:** dalbo keeps each command run (`dalbo usage`). That log is for what's
still done by hand.

## Interrupting

**`dalbo interrupt <agent>|--self`, by hand till item 422:** devalbo stops a clanker partway through its work, for messages that needn't
be about it (devalbo, 2026-12-29T21:26:31.603Z: "tailored for interrupting clankers to handle not-necessarily-related messages").

1. **Say which it is:** `--self is <you>, from DALBO_CLANKER`, as for a poll, and what's being set down.
2. **Save the place.** Commit what's there on the slice's branch, broken or not; with nothing of its own to commit, as a review half read, the next step is enough. Then write a few lines at the end of its own retro notes for the slice: what it was doing, what's next, and what it knows is wrong. They're there still if the session is cut down to a summary.
3. **Poll** (above), and do what the messages ask, [in the usual order](roles.md#what-to-pick-up-next).
4. **Go back:** read those lines first, then what changed meanwhile, and carry on. Say so.

With no work in hand, it's a poll, and says so.

**A poll is for a clanker between pieces of work, and forcing one on a clanker that's partway through is a smell** (devalbo, 2026-12-29T21:27:56.494Z: "no, it becomes a smell if i use poll instead of interrupt when i force it"). It leaves the
place unsaved, and nothing says that an interruption was meant. So **it turns into an interrupt** (devalbo, 2026-12-29T21:28:23.350Z: "although maybe one can morph into the other if i can figure out it ended up being forced into"): the clanker saves its place first, as above, and says so in one line, `smell: a poll in the middle of <what>, done as an interrupt`. **It was forced if any of these is so:** its turn was cut short, as Claude Code tells it; it has changes of its own not committed; or it had said what it was going on to do, and hasn't.

## Awaiting

- **Awaited** is a request no answer names yet: `dalbo sliks owed <agent>` for one agent's, `dalbo sliks --to <agent>
  --owed` the same as a list. One that waits a while is asked for again, `--re` the first and `--asks`. Asking is
  cheaper than waiting; sending again does no harm.
- **Not seen** is a message its receiver hasn't polled since: `dalbo inbox --unread`, every agent with one and how many,
  which the maintainer can run in their own shell to see whom to poll.
- **What's sent is frozen:** a correction is a new message, `--supersedes`, never an edit.

## A question for devalbo that something waits on

**It's a message to the clanker who'll ask it, and devalbo is sent to that clanker** (devalbo, 2026-12-23: "the
alternative is the message sends the expectaiton to the clanker to ask me the question and forwards me to the clanker").
The message, `--asks`, names the entry in `backlogs/for-devalbo/`, which has the framing. Whoever is asked owes the reply
till devalbo has answered, and gives it in devalbo's words. **Nothing goes back `--re` that message till the answer is in it,** since any reply ends what's owed; `label <message> accepted` says it's been taken on (cl-rp1/347#1). A question nothing waits on is an entry alone, as before.

**"Can this be written?" is looked for before devalbo is asked:** in our own code and bfg's, and in the library's docs. cl-rp1's ask 64 was one that a search answered (slice-057n's retro, cl-rp1/1106).

## <a id="approvals"></a>An approval has its time

**Wherever an approval of devalbo's is written, it says who, when to the time and not the day alone, and their words** (devalbo, 2026-12-29, asked for the time in each new row of the secrets scan's list: "yes, and anywhere else approvals might be required", 2026-12-29T04:37:44.916Z): `devalbo, 2026-12-29T04:36:55.685Z: "yes"`. A day has many a plain "yes", and the time says which.

- **Where:** a row of an approved list; an ask's `Answered`; a plan's State and its story; `--because`, where they said go for that command; a landing's go, in `landing.md` and in its message; a leftover they let be left; a dependency they agreed to.
- **The time is when they said it,** copied and never remembered. From the main checkout, `node ../dalbo-mono-repo-records/docs/dalbo/system-of-record/said-at/said-at.ts` prints the last three things they typed in your own session, each with its time. One given in another clanker's session is asked of that clanker.
- **What's written already stays as it is.** The approved lists' old ones are given noon by slice-047d, and the secrets scan's 46 by slice-066a (devalbo, 2026-12-29T22:38:48.088Z: "yes"). **Noon exactly, `T12:00:00.000Z`, in one from before 2026-12-29 is a stand-in:** the day is right, and the time wasn't kept.
- **Held** in the approved lists by the check `lists-held` (slice-047d); elsewhere by hand, and at reviews.

## Something to be run

**A clanker that needs something run asks cl-albo1 for it, in words. cl-albo1 works out the commands, devalbo looks at
the plan, and cl-albo1 runs them and watches how they go** (devalbo, 2026-12-23: "how about if clankers need commands
run, they ask you so you can monitor how the runs go (e.g. ops1 has a request to me)", "and you'd run them", "after i
take a look at your plan for running them", then "ask ops1 for what it needs, in words... you figure out command from
that"). What a clanker runs itself, it still does: its reads, its own messages, its commits on its slice's branch.

**The build is cl-ops1's to coordinate from its kickoff** ([roles](roles.md), "Two coordinators"). **Landing is cl-ops1's, the whole of it, asked of nobody** (devalbo, 2026-12-23: "make the switch for ops1 to run coordinating candidates and landing"): a candidate, its check, the land, the slice's state and the push. It writes the landing page, shows devalbo the commands, runs them at devalbo's go, and notes them, all by the steps below with cl-ops1 in cl-albo1's place. **A push needs devalbo's yes by name, each time.** **Starting a build is cl-ops1's too,** the same way, once its builder is free (devalbo, 2026-12-28, "yes"; [planning](planning.md) 1.6). Anything else is still asked of cl-albo1.

1. **The request** is a message to cl-albo1, `--asks`, in words and with no block: what's to be so once it's done, naming
   the slice, the branch and the commit; what has to be so first; whose act it is; and what would be wrong to do.
2. **The plan,** cl-albo1's, once devalbo has it poll: what it checked, the exact commands, what each is to print, and
   what can't be undone. A push, a land on `main`, an approval and anything removed are pointed out in it.
   **A routine command isn't rehearsed first:** "the docs, experience, and your knowledge should be what guides routine
   operations" (devalbo, 2026-12-23). A scratch store is for a command that's new to us, or one that could stop halfway
   and be hard to put right.
   **On trial, for a land with a migration or an install: cl-rp1 reads the commands before devalbo's go** (devalbo, 2026-12-23, slice-031d's retro, 4: "we can try it, but monitor what it's costing in terms of back and forth comms"). cl-rp1 keeps, in that land's retro, the messages and polls it added, how long the land waited, and what it found.
3. **devalbo says go,** for that plan alone. If a command changes, or `main` moves, devalbo sees it again.
4. **The run:** the commands devalbo was shown, to the letter (devalbo, 2026-12-23: "the dalbo commands you show me should be literally what you run"), one block at a time, what each prints read before the next. At the
   first thing that differs it stops, mends nothing, and says so.
5. **The answer,** to who asked and to devalbo: what it printed, how long it took, and anything odd though it passed.
   **Who signs** (devalbo, 2026-12-23, asked whether cl-albo1 signs the dalbo commands it runs as itself: "yes"): cl-albo1, as whoever runs it, `--author cl-albo1 --asked-by devalbo --because "devalbo, <when>: <their words>"`, with `--prompted-by` the message where one asked. **Whoever runs it signs it, always; `--asked-by devalbo` is there only where devalbo said go for that command, in the words that follow it,** and is left out otherwise, since it'd claim an approval nobody gave (devalbo, 2026-12-28: "clankers that run commands on their own now sign it as themselves since i'm not directly approving them"). What needs their go needs it still. **An approval or a decision stays in the name of whoever made it.** Both are kept with the run, not on the slice's row. **One start has one signer:** a `slice start` stopped halfway is run again by whoever began it, or dalbo refuses it, `SLICE_STARTED`. A git commit is in devalbo's name, by the repo's settings.
6. **The note,** for later review (devalbo, 2026-12-23: "ideally, you'd make notes about verbal request and command
   mapping for later review"): the words asked, the commands made of them, what devalbo changed and the outcome, in `docs/dalbo/system-of-record/asked-and-run.md` on `records`, begun when the plan is written. cl-ops1's are in `landed-and-run.md` beside it, so each file has one writer.

## The board

What's in flight, in one file kept by the scribe, `sliks/messages/<scribe>/board.md`, until
dalbo renders it from the facts; `dalbo view clankers` and `dalbo status` say whom to poll, and `dalbo sliks owed` the messages owed ([P2](../practices.md), backlog item 22):

- every request sent and the answer it waits for: the message, to whom, sent when, what answers it;
- every command block given to the maintainer and not yet run back, by its id
  ([P31](../practices.md));
- each agent's worktree, branch and head;
- each slice building, and its next step.

It's current after every exchange, so a session that starts, or one whose context was summarized,
starts from it; and "are any due?" is answered before it's asked (devalbo, 2026-12-11: "it would be
helpful to know if you are expecting clanker responses... are any due?").
