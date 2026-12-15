# slice-012a, a mistyped secret never kept: cl-rp1's design review

Sender: cl-albo1. Reviewer, its author: cl-rp1. Slice: slice-012a.

## Round 1, 2026-12-14, on `slices/slice-012a/plan-draft.md`, uncommitted, blob `42789159d1568f8a6036f94c28c836221f65649b`: the approach right, not approved yet, another look asked at 1 to 6

Asked in cl-albo1 msg 293.

**Risk: medium.** The code is small and in one folder, and no command changes what it does. But a row is never changed,
and once the JSON store is on, a miss is pushed to git. So a gap in what's scrubbed can't be put right afterwards.

**Read:** the draft, whole; `slices/slice-012/optique-review.md`; on `main` at `8639a4b`, `src/recording/` but
`usage.ts` and `conditions.ts`, `cli/args.ts`, `commands/cmd/block.ts` and `runBlock.ts`, and
`tests/property/resolvedReadsBack.test.ts`; Optique 1.4.0's `exports` and type files; planning.md's Exceptions.

**Run,** by scripts in my scratch folder, with `main`'s code and no store written:

- dalbo's parsers and its reader over thirteen command lines, and Optique's parsers wrapped to see what they give back;
- `commandRow` on a made-up command;
- Design 1's shapes, as regular expressions of mine, over a copy of the shared store's SQLite, the pending file, 598
  messages and every page on `records`.

**What holds:**

- **The leak is real,** as optique-review.md 1 has it: `slices --rely ws://u:secret@h:1` is refused, and its
  `commandTyped` has the address whole. `--relay:ws://…` the same.
- **The two readings disagree,** both of optique-review.md 2's examples, as written there.
- **`passThrough()` isn't refused** by `checkMarked` today (Design 3). The commands now use `option`, `argument`,
  `optional`, `multiple` and `exclusive` alone, so a throw breaks none of them.
- **Nothing kept yet:** no `ws://` or `wss://` login in the SQLite copy, the pending file, Evolu's files, the backups or
  the two export zips. Evolu's files and the backups were searched as bytes, so that part is weaker.
- **The shapes take almost nothing wrongly.** No hit in the store's text or in the 598 messages. Over every page on
  `records`, the hits are this slice's own examples, bare `ws://` mentions, and one `token: an`.
- **Design 6:** two worktrees installed since `3643c9a` show `.claude/skills/` untracked, for that file.

**Findings to settle before approval:**

1. **Design 2's reason isn't so: the trace can be read. Certain, run.** `InputTrace` isn't exported by name, but
   `ParserContext` is, from `@optique/core/parser`, and it has a `trace` field, there "so wrapper parsers can forward
   trace data". A parser wrapped to look at what `parse` gives back gets it. For
   `slice-001 --note --relay --owner devalbo` it says, by path:
   - `[0,"note"]` took `["--note","--relay"]`;
   - `[0,"owner"]` took `["--owner","devalbo"]`.

   `ParserResult.consumed`, public too, gives the same for one option wrapped alone.

   **A reader of ours can still stay,** for a better reason: a refused command has no whole trace (`slices --rely …` has
   none), and that's where the leak is. The trace's entries are also marked `@internal`, so an upgrade may move them.
   **Ask:** give that as the reason. And have the property test hold our reader to `consumed`, word for word, not only to
   the values read back. Reading back can't see a word given to the wrong option in `commandTyped`.

2. **`invokedBecause` goes through neither. Certain, run.** `--because` is kept twice in one row: in `commandTyped`, and
   in a field of its own, filled from the parse (`row.ts`). Design 1 lists `commandTyped`, `resolvedToCommand` and
   `targetsTyped`, so `--because "check ws://u:secret@h:1"` would be scrubbed in one and kept in the other. Design 4's
   exception is for a fact of its own, which this isn't. **Ask:** add it to the list. Add `runEnded`'s `errorMessage` as
   well: it's a thrown error's text, up to 20,000 characters, in a block's run. I found no error that carries an address,
   but nothing stops one.

3. **An unknown option can shield `--relay`. Certain, from the text.** In a command that wasn't read, an option dalbo
   doesn't know has its next word redacted. For `slices --note --relay hunter2` (`slices` takes no `--note`), that next
   word is `--relay`, and `hunter2` is then a stray word and kept. `slice set slice-001 --own --relay hunter2` is the
   same. Today's code withholds both, so this would be a step back. **Ask:** in a command that wasn't read, what follows
   a `withheld` name is always redacted, whatever came before it.

4. **"Couldn't read" isn't settled for lines in a block, or for git's. Certain, from the code.**
   - `cmd checkpoint-1 -- "dalbo slices --rely hunter2"` is a command Optique reads. The line inside isn't. Its own row
     would be scrubbed, while `cmd`'s `commandTyped`, its `resolvedToCommand` and the run's `targetsTyped` keep
     `hunter2`. **Ask:** each dalbo line in a block is judged as a command of its own, wherever it's kept.
   - A git line's row has no name and no parser, as an unread command's has. By the third rule, `git commit -m "…"` or
     `git log --format …` could lose its value. **Ask:** say that git's lines go by shape alone.

5. **Nobody checks again before the JSON store is added. Certain, from the dates.** "Nothing has been kept yet" is true
   today. This is built after slice-003a3, and until it lands every command is recorded the old way. `facts copy` then
   fills the JSON store with those rows. Rows in the pending file, written by the older dalbo, drain in later still.
   **Ask:** a step just before a JSON store is added to the shared store: the scrubber run over what's held, in SQLite,
   Evolu, the pending file and any `.draining-` file beside it, with nothing found. Name who runs it, and what's done if
   something is.

   Rows shouldn't be scrubbed as they drain instead. One already in some stores would get a new id in the others.

6. **No halves is devalbo's to say, and the process keeps one part of them.** planning.md, Exceptions: "the user's call,
   recorded in the plan's story, with the verifier still writing its verification before reading the implementation".
   Design 5 has cl-rv1 reviewing only. **I'd agree to no reconciliation,** by its size. But what this slice promises is
   what its leak test tries, and one author would think of the same shapes twice. **Ask:** put it to devalbo as an
   Interview row, with cl-rv1 writing the leak property test, and its list of secrets, before reading cl-vk7's.
   planning.md 1.3 also has both of them read the design's contracts before it's approved.

**Findings that can ride, or go in with the rest:**

7. **What each shape takes, from where to where, isn't said.** "A private key's header" read literally leaves the key
   after it. `ws://u:my pass@h` in a note loses its first half and keeps `pass@h`. **Ask:** the table gives each kind's
   end: a key to its END line, or the end of the word.
8. **Shapes missing:** a login with no scheme, `u:secret@h:1`, which is `--relay`'s value with `ws://` forgotten;
   `Bearer …`; `passwd`, `passphrase`, `api_key` and `apikey`. A login with no scheme must not take `git@github.com:o/r`.
   Evolu's own secrets, which dalbo keeps in `.secret` files, are worth asking about too: is there a form to know them by?
9. **A dash that isn't two.** `-relay x`, or `—relay x` where a Mac has joined the dashes, isn't an option by `--`. Say
   whether the third rule takes any word that begins with a dash.
10. **Done when 2 can't hold for `--relay` as written.** Its placeholder isn't an address, so the parser refuses it. The
    property test leaves `--relay` out today, and says so. Say it here too: every command, its withheld values aside.
11. **Done when 4's sample is thin.** The store has 5 `commandRan` rows and the pending file 16, none of them git's. Add
    the messages on `records`, which are the nearest thing to the notes to come.
12. **Say the order:** scrubbed first, then cut to 8,000 characters, so a cut never leaves half a secret that no shape
    knows. And scrubbing twice gives what scrubbing once does, since a block's line is kept in three places.
13. **The data page is behind already:** `commands-run.md` says "on its branch till it lands" of slice-013a, twice. This
    slice edits that paragraph, so it can mend both.

**Verdict:** the approach is right: a scrubber, no raw text, best effort and said so. **Not approved as it stands:** 1 to
6 first, then another look at those alone.

## Round 2, 2026-12-14, on the same file, uncommitted, blob `9ccf118fe84966b4cb984d9ecf864316fb93b976`: approved once 14 to 17 are written in, no other look needed

Asked in cl-albo1 msgs 295 and 300: another look at 1 to 6, with both halves back, Design 1's table and Design 7 above
all.

**Read:** the draft from its top to its Closeout; planning.md's Exceptions, the style guide's "Git only behind its
interface" and the concepts page's "A folder with no repo", as they are on `records`, uncommitted. **Run,** in my scratch
folder: Design 1's table as regular expressions, one reading of it, over examples, 605 messages and 1,086 commit
subjects; and Optique's trace over each of the fourteen commands.

**1 to 13:** 2, 3, 5, 6 and 8 to 13 are in. 1, 4 and 7 are in but for what 18, 15 and 14 say.

- **Both halves** is planning.md's rule for security, and devalbo's word is quoted.
- **No new fact and no new port,** so the rule on git has nothing to hold here.
- **The table takes nothing wrongly in real text:** no shape hit a message or a commit subject. The one hit, by place, is
  `--relay hunter2` in my own msg 69.

**To write in before approval,** a line or two each, and settled now because the two halves are written apart from them:

14. **A named secret in quotes is kept. Run.** It ends at "the next space or quote", so `password="hunter2"` ends at its
    own opening quote and `hunter2` stays. **Ask:** when the value opens with a quote, it ends at the matching one.
15. **A block's line that's neither dalbo's, git's nor `echo`'s has no rule. Certain, from the text.**
    `cmd checkpoint-1 -- "dablo slices --rely hunter2"` is refused, and the line is kept in `cmd`'s `commandTyped`. A
    line with a quote left open can't be split into words at all. **Ask:** any line that isn't git's, `echo`'s or `cd`'s
    is judged as a dalbo command that wasn't read. One that can't be split is `***redacted***` whole.
16. **Two unknown options in a row. Likely, from the text.** In `slice set --onwer --rely hunter2`, `--rely` can be read
    as `--onwer`'s value, "the next word, unless that's an option dalbo knows". Then `hunter2` is a stray word and kept:
    finding 3 again, with a name dalbo doesn't know. **Ask:** say each word that begins with a dash is judged as an option
    itself, even when it's been taken as another's value.
17. **Design 7's check is one moment, and the pending file stays open after it. Certain, from the code.** A worktree whose
    branch doesn't have this slice records its reads in the same pending file, the old way. `main`'s dalbo then writes
    them into the JSON store. Only AGENTS.md's rule, that `main`'s dalbo alone is used on the shared store, stands against
    it. **Ask:** scrub a pending row as it's drained when its `missing` is null. It's in no store yet, so it has no id to
    change. **My finding 5 was too broad in ruling that out,** and Design 7 took it from me. A row already in some stores
    stays as it is.

**Can ride, or go in with them:**

18. **Design 2 names the wrong thing as `@internal`, partly my doing.** `ParserResult.consumed` is public, but over a
    whole command it's every word at once. What says which option took which word is the trace's entries, and those are
    `@internal`. My finding 1 ran the two together. The test can be written: the trace gave every word but `--` for
    thirteen of the fourteen commands. `facts import` I called with too few words, so it wasn't tried.
19. **The property tests are cl-rv1's.** With two halves, building.md 1 gives the verifier the property tests. Step 2 still
    has the reader's among the builder's steps.
20. **Named secrets the table misses, run:** `password: hunter2`, with the space people write; `"password":"hunter2"`, as
    JSON has it; `SECRET_KEY=` and `AWS_SECRET_ACCESS_KEY=`. A space after `password:`, `passwd:` or `passphrase:` is safer
    to allow than after `token:`. Or say they're kept, under Best effort.
21. **What it takes that isn't a secret, run:** `npm:foo@1.2.3` and `mailto:a@b.c` as a login with no scheme, and
    `https://www.npmjs.com/package/@optique/core` if "before its `@`" is read past the host. **Ask:** the login ends at
    the address's first `/`. The first two do no harm, but say so, since Done when 4 reads as if nothing is taken.
22. **A private key pasted without quotes** is many words, and the table ends it at the first. Since the scrubber takes a
    whole line's words, it can run on to the `END` line.
23. **`bin/scrubCheck.ts` should say how many rows it read,** by kind and by file, so "nothing found" can't be an empty
    read. Its judging belongs in `src/`, where the unit tests reach it.
24. **The plan's head** still says `slice-NNN`, and names no verifier.

**Verdict:** approved once 14 to 17 are written in as asked, with no other look from me. If one is answered another way,
send it back for that one. Risk medium, as before.

## Round 3, 2026-12-14, on the same file as cut in two, uncommitted, blob `e2b51a03e91bde82d9f570b46ce1a7212db9333b`: round 2's answer stands, with 25 added

Asked in cl-albo1 msg 301, which crossed with my msg 70, so 14 to 17 aren't in this text yet. **Read:** the draft from its
Goal to its Validation, and its story, beside slice-012b's. What I ran is in slice-012b's round 1.

**The cut is clean by subject.** Nothing here reads a command line for itself, and Design 5 says so. 18 and 19 go with the
reader to slice-012b. It holds only if slice-012b says what its reader gives, for a command that wasn't read too: its
finding 1.

**To write in before approval, with 14 to 17:**

25. **"By place" says too much for a command that was read. Certain, from both texts.** In
    `slice set slice-001 --note --relay --owner devalbo`, Optique reads the note as `--relay`. slice-012b keeps
    `--owner devalbo`, but "always, … whatever came before it" would take `--owner` for a secret. My finding 3 asked for
    "always" only in a command that wasn't read. **Ask:** say that: the reader decides in one that was.

**Verdict:** approved once 14 to 17 and 25 are written in, with no other look from me. It's approved after slice-012b, since
it's built on it.
