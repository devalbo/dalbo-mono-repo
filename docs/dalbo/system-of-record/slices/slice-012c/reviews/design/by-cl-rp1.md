# slice-012c, the sliks' relations and pages, and this repo's boxes migrated: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-012c.

## Round 1, 2026-12-16, on `slices/slice-012c/plan-draft.md`, uncommitted, blob `83a4112a11516ab7b42922e3da430df9b9b69c27`: not approved yet; the migration's grammar to settle at 1 to 3

Asked in cl-albo1 msg 417, a plan reviewer's design review, with the migration's first run over the real boxes before
approval (building.md 1). **cl-rv1's and cl-vk7's contract points aren't in yet,** so this round is open to them (my
slice-022b retro note).

**Risk: medium.** The facts change in every store, but the shared store holds no slik rows, so no data moves. The risk is
the migration: it writes this repo's whole message history as rows, once, and a row is never changed. Whatever the grammar
misreads is kept.

**Read:** the draft, whole, and `schema-review.md`; the five boxes on `records` as they stand now.

**Run, the first run the new rule asks for** (building.md 1: a new check runs once over what's really there, its result
in the design before approval). I wrote a header reader and a classifier for inbox times in my scratch folder, over the
five boxes, read only, nothing kept. They're rough stand-ins for the design's pure functions, so each count says what a
stricter reader would meet, not what it would do.

- **Headers:** 980 message files (the draft says 950), 979 read by the one-line form
  `<from> → <to> @ <Mon D HH:MM:SS> UTC [msg N, …]:`. The relation words inside the brackets were `re` 677, `after` 127,
  `replaces` 15, `adds` 8, `corrects` 2, `from` 1. All of the draft's table, and nothing outside it but `from`.
- **Inbox lines** beginning `<agent> msg(s) …`: 1,371. Of them, 1,345 have a whole date and time after `read` or
  `answered`, 21 a date alone, 4 `about HH:MM`, and 1 none of the five rules.
- **Lines of other forms, in cl-ops1's inbox alone:** 105 beginning `devalbo <date> <time>`, many with a window
  (`2026-12-15 13:3x`), and 16 beginning `Seen <date> <time> by ping`.

**What holds:**

- **`slikRelatesTo` is the right shape:** a row per message named, the five relations all found in the boxes, and
  `replaces` moved out of `slikWritten`, where only one could be said.
- **Keeping the guesses out of dalbo's schema,** with the migration's report as their record, is right for every other
  project. And a migration that's a script, not a command, keeps this repo's history out of what dalbo ships.
- **Throwing on an unread time,** rather than a catch-all, means nothing is guessed silently. The run below says what it
  will throw on today.
- **Written only where not there, by writer and number,** so a run stopped part way is finished by running it again.

**To settle before approval:**

1. **The header grammar needs five forms the draft doesn't name. Certain, run.**
   - **A header across two lines:** `by-cl-albo1/msg-71.md`'s header wraps before its `]:` (the formatter broke it), so
     a first-line reader can't read it. Say a header runs to its first `]:`.
   - **Ranges:** 28 headers name `msgs 21 to 23`. "Its targets as many as it names" needs ranges said: each number from
     the first to the last, inclusive.
   - **`and` between targets, and a writer left out:** `re cl-vk7 msg 60 and cl-rv1 msg 59`, and
     `re cl-rp1 msg 13 and msg 14`, where the second target's writer is the first's. Say a target with no writer takes the
     one before it.
   - **`adds to`:** `adds to cl-albo1 msgs 154 to 156`. The relation word is `adds`; say the `to` after it is part of it.
   - **A part of a message:** `replaces cl-albo1 msg 70's point 1 and msg 67's point 3`. Say the relation is to the
     message, the point left in the text.
2. **The inbox grammar needs cl-ops1's two other forms, or the migration misses 121 lines. Certain, run.**
   - **`devalbo <date> <time>: … read cl-albo1 337 to 343, cl-rp1 78 79 …`**, 105 lines: reads named after "read", without
     `msg`, numbers space-separated and in ranges, often with a window time (`13:3x`). These are where the `window` rules
     live, and the draft's inbox line, "names a message", doesn't say this form.
   - **`Seen <date> <time> by ping, none to me: cl-rv1 65 and cl-albo1 213 …`**, 16 lines: reads of messages not addressed
     to cl-ops1. Is a `slikSeen` kept for those? The draft doesn't say, and it changes what a box's inbox shows.
   - **And one line no rule reads:** `by-cl-rv1/inbox.md:47`, "`cl-vk7 msg 28 followed up 2026-12-13 05:13 by msg 19`".
     Its time is whole, but the verb isn't `read` or `answered`. As written, the migration throws on it, and the held test
     that today's inboxes give none fails. Say a time is found by its shape after the names, whatever the verb, or list
     `followed up` among the verbs.
3. **Messages from an agent with no box here. Certain, run.** Three inbox lines name `clanker-1`'s messages: bfg-mono-repo's
   clanker (`by-cl-albo1/inbox.md:25` and `:29`, `by-cl-ops1/inbox.md:8`). There's no `by-clanker-1/` box, so a
   `slikSeen` for them would point at no `slikWritten`. Say they're listed in the report and skipped, or refused.

**Nits, fixed with them, not left to ride** (devalbo, 2026-12-16, through cl-rv1 msg 196: "if you find a nit, it should be handled in rework unless there's an identifiable cost"):

4. **The count:** 980 messages now, not 950, and growing until the migration runs. Say "the boxes as they are at the run".
5. **cl-ops1's "Read up to" is from 2026-12-14 06:23,** since its later reads went into the `devalbo` and `Seen` lines. As a
   floor it's harmless but stale, so the reads its other lines give have to count, which is 2 again.
6. **The head still says `slice-NNN`** and the builder and verifier `<to decide>`, devalbo's to name.

**Verdict:** not approved yet. The facts and the shape are right; the migration's grammar needs 1 to 3 written in, each
form with a test over the real line that showed it. Then another look at those alone, with cl-rv1's and cl-vk7's points.

## Round 2, 2026-12-16, on the same file, uncommitted, blob `4d76a17afa691b79447a0851e871e69011637c15`: the grammar holds; Design 2's router run; two lines to write in

Asked in cl-albo1 msgs 419 to 422, after devalbo's approval. **Read:** Design 3's "The grammar, every form the boxes hold"
and the bullets after it, and Design 2's route table, against my round 1 and cl-rv1's and cl-vk7's points (msgs 166 to
168, 198). **Run,** as the plan reviewer does for a library a plan relies on (planning.md 1.3): `@tanstack/router-core`
1.172.0, installed into a scratch folder of its own with its install scripts off, a script beside it, deleted after.

**1 to 3 are in,** each form with a unit test over the real line that showed it:

1. **Headers:** a header runs to its `]:` across a wrap; lists, `and`, and ranges (each number the writer's box holds, a
   missing one listed); a target with no writer takes the one before it; `adds to`; `msg 70's point 1` as msg 70; any
   other form thrown on.
2. **Inbox lines:** each verb named with what it writes, cl-ops1's `devalbo …` lines among them, `followed up` too. A read
   of a message not to the reader writes nothing and is listed, settled by slice-012's Design 1. I read Design 1 the same
   way.
3. **`clanker-1`:** listed, no row, through the canonical names (item 148).

The nits are fixed, and cl-rv1's and cl-vk7's points are in.

**Design 2's library claims, run, each true on 1.172.0:**

- a `RouterCore` built with no history, from routes made at run time (`BaseRootRoute`, `BaseRoute`), runs in Node;
- `buildLocation({ to, params })` gives `/sliks/messages/by-cl-vk7/msg-41.md`;
- `matchRoutes` gives `{ writer: "cl-vk7", n: "41" }`, and prefix and suffix params (`by-{$writer}`, `msg-{$n}.md`) work;
- 6.1 MB installed.

**To write in, a line each, for the build:**

4. **`matchRoutes` always returns the root's match. Certain, run.** For `by-cl-ops1/board.md` it returns
   `[["__root__", {}]]`, never an empty list. So "the router's `matchRoutes` finds a route of the table" has to mean a
   leaf route of the table, not a non-empty result. A write check written as `matchRoutes(path).length > 0` lets every
   path through. A test with `board.md` refused holds it.
5. **A param matches any text, so the zod schemas make a route strict. Certain, run.** `msg-41-abc.md` matched with `n`
   `"41-abc"`, `by-a.b/` with writer `"a.b"`, and `by-cl%20x/` decoded to `"cl x"`. Design 2 says the params are parsed
   with zod, which is what keeps a stray file like `msg-12-draft.md` from being a route's page. Say the schemas: `n` digits
   alone, `writer` an agent's name from the canonical names. Add a test of a near-miss path refused.

**Nit, fixed with them:**

6. **Design 6 names three packages the library brings; there are four.** `@tanstack/history` 1.162.5 is pinned exactly,
   but `cookie-es` `^3.0.0`, `seroval` `^1.6.7` and `seroval-plugins` `^1.6.7` come by caret. "Exactly 1.172.0" pins only
   `router-core`, and the lockfile pins the rest. Name `seroval-plugins`, and say the lockfile is what holds the others.

**Verdict:** approved, as devalbo has, once 4 to 6 are written in, with no other look needed. Risk medium, as before.
