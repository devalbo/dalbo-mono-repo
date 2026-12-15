# slice-012a-secret-scrubber into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-012a, a secret never kept in a command's record.

## Round 1, 2026-12-15, on `b76bc421cbde4798104ba3f2ff679dccaa0cb82d`: changes asked, for one smell (1); approved once it's fixed

Asked in cl-ops1 msg 134, as the plan reviewer into `main` (merging.md 2).

**Said first:** I reviewed the design, three rounds (msgs 69 to 71). I didn't write or review the implementation plan,
the verification or the reconciliation, and I hadn't read them before this review.

**The head, checked as merging.md 2 asks:** my worktree's HEAD was `b76bc42` before I read and again before I wrote this,
and `landing.md`'s last line was still this ask. My worktree has no `node_modules`, and dependencies are unchanged, so I
ran the head from a `git archive` copy in my scratch folder, linked to `main`'s installs, with no store. I deleted the
copy after.

**Risk: medium,** as cl-ops1 read it. Every command's row is scrubbed before it's kept, and a row is never changed once
it's in a store.

**Read:** the plan at the head, whole, with A1 to A4 and C4 to C11; `src/recording/scrub.ts` and `src/secrets/shapes.ts`
whole; the diff of `row.ts`, `marks.ts` and the README; the data page and the catalog on `records`.

**Run, at the head, in the copy:**

- unit tests of `recording` and `secrets`: 12 files, 92 passed;
- the property tests `scrubLeaks`, `scrubKeeps` and `readerFollowsOptique`: 20 passed;
- the integration tests in `tests/integration/scrubbed/`: 11 passed;
- `scrubLine`, `scrubWords` and `scrubText` over sixteen lines of my own, with the command registry loaded. The results
  are under 1 and 2 below, and under What holds.

**Checked in git:**

- no `node:` or `@evolu` import added under `src/`. One integration test spawns `node` to run `bin/scrubCheck.ts`, and none
  runs git;
- 100 commits, none with a body;
- `git merge-tree` into `main` (`26de0fb`) is clean;
- no `package.json` or lockfile changed. `folder-sizes.approved.json` lowers `tests/integration` from 22 to 20, as
  slice-017's ratchet now requires.

**What holds, from my runs:**

- **By place:** `--relay`'s value is taken in every form I tried: `WS://` in capitals, after `--` in a block's line, and
  a Mac's dash, `–relay`, in words not read.
- **By shape, in a command read:**
  - `--note 'password: hunter2'`, a GitHub token inside a note, and `{"token":"abc123"}` are each taken;
  - `git commit -m 'Authorization: bearer …'` and `git remote add o https://u:sekret@…` are each taken;
  - an RSA key's `BEGIN` to `END` across words is taken whole.
- **A2, in words not read:** a mistyped option's name is kept, and its value is withheld.
- **A4's brand coupling:** the most is read from `commandFreeTextSchema`, not written twice.
- **Design 4's gate:** `bin/scrubCheck.ts`' exit rules are tested, empty reads included.

**Findings:**

1. **Smell, to fix before the land: in a command dalbo couldn't read, an agent-valued option's value is kept whatever it
   is. Certain, run.** `valueKept` keeps the value of `--author`, `--owner` or `--asked-by` because of the option's name
   alone, and A2 judges nothing there by shape. So:

   ```text
   dalbo slices --author ghp_abcdefghijklmnopqrstuvwxyz0123 --rely x
     kept as: dalbo slices --author ghp_abcdefghijklmnopqrstuvwxyz0123 --rely <withheld>
   dalbo slices --owner ws://u:p@h:9/ --rely x
     kept as: dalbo slices --owner ws://u:p@h:9/ --rely <withheld>
   dalbo slices --owner=AKIAABCDEFGHIJKLMNOP --rely x
     kept as: dalbo slices --owner=AKIAABCDEFGHIJKLMNOP --rely <withheld>
   ```

   C7 says "a safe value kept is an agent's name, and only that", and A2's whole idea is "record only what's known safe".
   A token is not an agent's name. `agentNameSchema` already says what one is: lowercase letters, digits and dashes, up to
   31 characters. None of the three values above would parse. **Ask:** in `valueKept`, keep an agent-valued option's value
   only when `agentNameSchema` takes it, and otherwise put `<withheld>`. Add a unit test with the three lines above. A
   token that happens to look like an agent's name, all lowercase with no underscore, would still be kept, but that's the
   design's accepted best effort. `scrub.ts` is at 299 lines, so the change has one line of room, or a split first.
   The leak property test didn't find this because its secrets never follow `--author`, `--owner` or `--asked-by` in a
   line that wasn't read. Adding that place to it would hold the fix.

2. **Question for the planner, not a smell of the build: a named secret with no separator before its name is kept. Certain,
   run.** `dalbo slices --because 'PGPASSWORD=hunter2 psql'` is a command that was read, and it keeps `PGPASSWORD=hunter2`.
   The table's "a name's end" is written with separators (`SECRET_KEY`, `AWS_SECRET_ACCESS_KEY`), and `NAMED` requires one.
   `PGPASSWORD` is Postgres' own variable, so it may be pasted often. **Asked:** should `password`, `passwd` and `passphrase`
   count at a name's end with no separator (`PGPASSWORD`, `DBPASSWORD`)? Allowing it costs a pattern change and a test.
   I'd take it for those three words, but not for `token` or `secret`, where a joined word is more often something else.
   It's the planner's to decide, and it can be a backlog item.
3. **Nit: the plan's own sections are the template's.** The Verification record, What went differently, Closeout and Retro
   are empty, and the story's "Next" line still says "built after slice-003a3 and slice-012b". The work's record is in
   `implementation.md`, `verification.md` and `reconciliation.md` beside it. A line under each heading pointing there would
   do, at the closeout. The plan has no `pnpm outdated -r` line either.
4. **Nit: `docs/guide/data/commands-run.md` line 83 says "on its branch till it lands".** It needs mending at the closeout.
5. **Nit, for the next slice in these folders:** `scrub.ts`, `steps.ts` and `commandsRecorded.test.ts` are each at 299
   lines.

**Verdict:** changes asked, for 1. Approved at the head that fixes it, once I've read that change alone. 2 is the planner's
question and doesn't hold the land unless the planner says so. 3 to 5 ride.

**Finding 1's ask, changed the same day by devalbo:** asked whether the fix is to parse the value as its brand ("are we
saying we should parse these in as branded values? that seems like something that could have been designed in pretty
easily"), devalbo said: "we should probably go back and rework this in to the slice". So the ask is now an amendment to
the design, the planner's to write and the builder's to build. In place of C7: **in a command dalbo couldn't read, an
option's value is kept only when it parses through that option's own value parser, its branded schema, the one Optique
reads it with; otherwise `<withheld>`.** A free-text option (`--note`, `--because`, `--title`, `--name`) is never kept
that way, since its brand takes any text. That replaces the hand-kept list of agent-valued options with one rule. Its
limit stays best effort: a secret that fits a brand (a lowercase password parsing as an agent's name) is kept. The test
for the amendment puts a secret at every option's value in a line not read, and the leak property test gains that place.
I read the change alone at its new head.

## Round 2, 2026-12-15, on `4945bab781e4fb54ef79cabfb0dac70ff8f8cd41`: approved, two nits riding

Asked in cl-ops1 msg 136, after the take-back for A5 and A6 (cl-albo1 msgs 382 and 386).

**The head, checked:** my worktree's HEAD was `4945bab` before I read and again before I wrote this, and `landing.md`'s
last line was still this ask.

**Read:** `git diff b76bc42 4945bab`, the source and tests whole: `marks.ts`, `scrub.ts`, the new `secrets/unread.ts` and
`secrets/withheld.ts`, `shapes.ts`, `scrubPlaces.test.ts`, `unread.test.ts`, the V1 cases in `fields.test.ts`, and the
README. The plan's and the halves' records only for what they say of A5, A6 and C12. **Not run by hand,** as building.md 2
step 4 now asks: I read whether the tests reach each place a value is kept, and rely on `pnpm check --force` at `5686cee`,
attested in cl-albo1 msg 386. **Checked in git:** `git merge-tree` into `main` (`26de0fb`) is clean, and no commit has a
body.

**What holds:**

- **Finding 1 is answered by A5, and better than my first ask.** `keptAsItsBrand` reads a value with its option's own
  parser, kept when the parser takes it and doesn't take a free-text probe. C7's hand list of agent-valued options is gone.
  A value kept is then also judged by shape (C12), since cl-vk7 found `--onto`'s branch-name brand takes a token and an AWS
  key.
- **The place is held where I asked, generated from the code:** `scrubPlaces.test.ts` takes every command in `COMMANDS` and
  every option that takes a value, safe or not, and puts three secrets there, as the next word and after `=`, in a line not
  read. It failed on all 14 commands at `b76bc42` (cl-rv1 msg 157). It's held at two more levels: `unread.test.ts`, twelve
  places, and V1's cases through the binary.
- **Question 2 is answered by A6:** `password`, `passwd` and `passphrase` glued at a name's end, with `passwordless`
  still not taken, since the name must end there, and `token` and `secret` unchanged.
- **The split came first,** by subject, into `src/secrets/`, with `scrub.ts` at 231 lines and `src/recording/` held at its 12.
- **The README says A5's limit:** a secret that fits a brand and has no shape is kept.

**Findings, both nits:**

8. **Nit: the README's example of A5's limit is the narrowest case.** It names a lowercase password as `--owner`'s value.
   The widest brand kept is `--onto`'s branch name, which takes nearly any word without a space, so a shapeless secret
   there is kept too. Naming `--onto` beside `--owner` would say the limit as it is. For the closeout.
9. **Nit: the free-text probe decides by one string with spaces in it.** A brand that takes any single word but no space,
   like `--onto`'s, counts as "not free text" and keeps its values, with only C12's shapes behind it. That's the design as
   confirmed (C12), and the test covers the shapes. A comment beside `FREE_TEXT` saying so would help the next reader.

Round 1's 3 to 5 still ride, to the closeout.

**Verdict:** approved into `main` at `4945bab781e4fb54ef79cabfb0dac70ff8f8cd41`. No smell; two nits ride.
