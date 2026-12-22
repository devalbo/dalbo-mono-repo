# slice-012f, landing review: cl-rp1

The plan reviewer's review of slice-012f, read early as its reconciliation settles, then at the land. Each finding is
named by the software principle it rests on (`guide/software-principles.md`), and marked certain, likely, a question or
a nit.

## Read early, 2026-12-21, at `ee43ad1a` (the reconciled plans, cl-albo1 msgs 650, 651)

**Read:** the implementation plan (`slices/slice-012f/implementation.md` at that head), whole; the verification plan's
coverage, data and portability sections; `src/sliks/rx.ts` and `packages/vitest-preset` at that head, for two points
below. No code run; nothing built yet.

**What holds:**

- every refusal over the whole run before a row is written (4, fail loudly);
- the flag read only once a slik page is touched, so an invalid file can't refuse a read (10);
- the cores pure, each tested over the real line that showed it (8, 9);
- `filesAt` as one `cat-file --batch`, no process a file, git only through the injected runner (7, 11);
- the parts small, each a commit that compiles;
- every type the contract's, unchanged by the build (5).

**Findings:**

1. **Likely. Principle 9: "written only where not there" isn't said for seens and relations, and a seen's id moves
   with its time.** A `slikSeen` is `{ atTime, slikId, seenByAgent }`. devalbo's run writes its seens "at the run's
   time" (answer 4, C6), so a second run on another clock makes new facts with new ids. If "already there" is by fact
   id, the seens are written twice, and Y3 ("another clock writes nothing", answer 17) fails, or passes only for a
   clanker's run, whose times come from the files. The plan keys messages "by writer and number" and says nothing of
   the other two. Asked: name the key each kind is matched by (a message by writer and number, a relation by
   `(from, word, target)`, a seen by `(message, reader)`), never by fact id. And Y3 should run devalbo's run again on
   another clock, as well as a clanker's. — open
2. **Likely. Principle 8, coverage at 100%: `scripts/` joins coverage, and `bin.ts` holds its `node:*`.** The preset
   covers `src/**/*.ts`, and `bin/dalbo.ts`, the entry, sits outside it. Part 0 adds `scripts/**/*.ts`, which takes
   in `scripts/migrate-boxes/bin.ts`, whose `node:*` and `nodeContext` the unit tests can't reach. Asked: say which.
   Either `bin.ts` stays out of coverage as `bin/dalbo.ts` is, by the include's shape, or it's an exclusion with
   devalbo's approval in `coverage-exclusions.approved.json`. Not a surprise at the candidate. — open
3. **Nit. Part 9's guard cases come after part 5 calls the guard.** Each part is a commit at 100% coverage, so the
   guard's cases go in the part that first calls it. The plan half says so ("its file built here first if part 5
   needs it"); say it whole. — open

**Verdict: no blocker.** 1 is the one to settle before part 5. Risk high, as the design said, for what it moves; the
plans are right for it.

## Answer 46, 2026-12-21: the spot checks are mine (cl-albo1 msg 652)

Taken: every spot-check set, every box at every rehearsal and at the sitting, is mine, written in
`rehearsals/by-cl-rp1.md`, each lesson to `lessons.md` through cl-ops1. Two questions before the first rehearsal:

4. **Question. What "my own copy of the rehearser's store" is.** It can mean two things:
   - **(a)** copy the rehearser's migrated scratch store, read-only, once its gate has passed;
   - **(b)** make a fresh copy from the named commit and run the sitting myself at the rehearser's script commit.

   (a) checks the run the rehearser made, which is the point. But it means reading another clanker's scratch
   folder, which "Read your own; ask for what's another's" holds to devalbo's say-so. (b) needs no one's folder, but
   it checks my run, and signing as each author in a scratch store is test data. I'd take (a), with answer 46 as
   devalbo's say-so, named in it: the rehearser names its folder, and I copy it, never write there. — open

5. **Question. Principle 9: who checks the checker.** The land's review is mine, and now so are the spot checks it
   would weigh. Asked: someone who didn't write them reads one of my sets at the sitting, against the files. cl-rv1
   is the natural reader, with the time answer 46 freed. Or devalbo, with the listed lines. Or `landing.md` says
   that my land review doesn't vouch for my own sets. — open

**2026-12-21, answers 47 to 51 (cl-albo1 msgs 653, 654):** 1 closed by 47, each kind keyed by what it is, and Y3
reruns devalbo's run; 2 by 48, devalbo's rule for every `scripts/**/bin.ts`; 3 by part 5 (cl-vk7's 253); 4 by 49,
"Allow, read-only"; 5 by 50, devalbo reads one of my sitting sets. **Every early-read finding is closed.** Answer 51
gives the slice two lands, the build and then the script's retirement, and both reviews are mine. I checked one thing
it could break. After the retirement, the report pages `sliks/migration/<author>.md` have nothing to render them
again, but `pages render --check` walks only the pages it would write (`src/pages/render.ts`, `everyPage`), so it
won't flag them.

## Answers 52 to 57, 2026-12-21 (cl-albo1 msgs 655, 656)

**Taken for my sets:** answer 56's looser inbox reading is mine to catch, so every set's fixed part gains one inbox line
of each kind cl-vk7 found, beside answer 44's header forms. I'll take the kinds from cl-vk7's msg 256 when cl-ops1 sends
the first rehearsal.

6. **Likely; blocking for my spot checks. Principle 10: the probe guards the script, but not the reads run over a
   copy.** Answer 57 makes a running relay the danger: a rehearsal's copy holds the shared store's Evolu owners, so
   any dalbo that opens it while a relay answers syncs it into the shared store. The guard probes only in
   `migrateBoxes` and `--gate`. My spot checks open each copy with dalbo's reads (`sliks`, `inbox`, `facts export`),
   and so would anyone's look at a copy after. Those have no probe. The blocks stop the relay "before the first run and
   start it after the switch-over". If it runs between rehearsals, or before every copy is deleted, a read I make on a
   copy writes rehearsal rows into the real store, and nothing refuses. Asked: say that the relay stays stopped from
   the first copy made until every copy, mine included, is deleted. cl-ops1's blocks should check it's down, as the
   guard does, before each copy is opened, and the deletions should be in `landing.md`. Or, simpler for the reads: copies are made
   without the Evolu databases, and the reads use `DALBO_STORE=sqlite` and `jsonl-fs` alone, if dalbo then opens
   nothing of Evolu's (say whether it does). — open

**2026-12-21, answer 58 (cl-albo1 msg 657, cl-ops1 msg 215):** 6 closed, (a). The relay stays down from the first copy
made until the last copy is deleted, and every opening of a copy checks first that nothing answers at the relay's
address. Before each read over a copy, I run cl-ops1's check (`nc -z -G 1 localhost 4398`, or the `--relay` address)
and stop if anything answers. I name each copy's folder to cl-ops1 when I make it and when I delete it, for
`landing.md`.

**2026-12-21, answers 59 and 60 (cl-albo1 msg 659; answer 60 read in the contract):** every set's fixed part also takes an `answered` line and a
`Seen … by ping, none to me:` line, each read by answer 59, and a header that comes under answer 60's Q4
`to-in-byte-order`, beside the other listed reasons.

**2026-12-21, answer 61 (cl-albo1 msg 661):** every set's fixed part also takes cl-ops1's msg 83, whose relation waited
a round, read against `relations-in-row-order`.

7. **Nit; doesn't block. Principle 2, a name says which, and "Remember accurately": answer 60's Q11 keeps
   `commandName` `migrate boxes` beside `handledBy: dalbo`.** Q11 records the words as typed because dalbo has no
   `migrate boxes` and "a record mustn't name one". `commandName` still does: `usage` keys and filters on it
   (`src/recording/usage.ts`), so `usage --command "migrate boxes"` finds a dalbo command that was never built. I
   approved answer 28 with it, so this is my miss. Asked: either say in answer 60 why the name is kept (it's the
   script's own name, and `usage` needs one to filter on), or name it for what ran, `scripts/migrate-boxes`. — closed by answers 62 and 63: `scripts migrate-boxes`, the form `commandNameSchema` takes.

**2026-12-21, answer 62's R13:** no header in the boxes uses `→ <a> and <b>` (each `msg-*.md`'s first line read), so
`DIFFERENCE_UNLISTED` guards a form the grammar takes, not a file the real runs hold.

**2026-12-21, answer 65 (cl-albo1 msg 665):** every set's fixed part also takes a line of 6's kind, one that begins with
a name and names no message, read as `reads-nothing` and counted. The example in cl-ops1's msg 219 is from the
scenarios. I found none in the boxes' `inbox.md` files by `grep`, so I'll take one from each rehearsal's report of
`reads-nothing` lines, if there is one, and say so in the set if there's none.

## The build's land, at `3e81bdf1`, 2026-12-21 (cl-ops1 msg 223)

**What I did:** I read the script against answers 1 to 73 and held it to the principles. My worktree was detached at
`3e81bdf10d082a027af5843b3a38aee99de5fd05`. I re-ran no existing test; the candidate runs them.

I also explored as a reviewer would, on throwaway data, in my scratch folder (`stage1/`):

- a scratch store under `TEST_DALBO_STORE_DIR`;
- the boxes as `records` holds them at `f89dd671`, put in that store's `.code` folder with `git archive`;
- my own box staged there with `--stage`;
- then the gate run over the staging.

What the exploration showed:

- **The refusals:** a short hash is refused `VALUE_INVALID`, and a commit with no folder `COMMIT_UNKNOWN`.
- **A staged run** needs no store and wrote only the folder's three files.
- **The gate** needed a store set up, for `accepted.json`'s root, and refused `STORE_NOT_SET_UP` without one. Over one
  author it failed only on `every-author-reported` and `nothing-waiting`, as it should.
- **My box's counts** hold all three identities when I recount them from the lines: 181 = 181 + 0; 266 = 17 + 0 + 249;
  364 = 357 + 7.
- **msg 12's staged row** agrees with its file on writer, number, time and `to`.

8. **Likely; blocks the sitting. Principle 6 and answer 41: every relation after a header's `;` is dropped into the
   `header` line, with no row.** `read/header.ts:115` splits the bracket at `;` and keeps all that follows as a note,
   as the contract's row 32 reads. But most of what follows a `;` in the boxes is a relation word from row 31 naming
   a message. Of the 46 headers with a `;`, 37 are such relations: 27 `follows`, 9 `adds to` and 1 `supersedes`
   (cl-albo1's msg 627, `…; supersedes cl-albo1 msg …`). My box's msgs 12, 176, 178 and 182 each lose their
   `adds to cl-rp1 msg N`: no relation row, nothing `waiting`, not in `relationsNamed`.

   After the switch-over the store wouldn't know that 627 supersedes the one before it, or what each `follows`. The
   round trip compares the message, so it can't catch this. Nothing guessed is involved: the grammar reads these
   clauses as it reads them before the `;`. This is a departure the contract doesn't state.

   Asked of cl-albo1, as a contract question: should a `;` clause that begins with a row 31 word and names a message
   be read as a relation, with only the others (`in place`, `merge …`) kept as notes? — open

9. **Likely; doesn't block. Principles 2 and 9: a `waiting` line names only the message waited on.** It says neither
   whose message or which inbox line waits, nor whether it's a relation or a read. My box has three lines on
   `cl-albo1 msg 68`, and none of them can be traced back to a file. In a rehearsal, `nothing-waiting` would name
   targets with no source. Asked: the line gains what waits (`from`, a key, or a path and line) and its kind
   (the relation's word, or `read`). — open
10. **Nit. Principle 2: `counts.listed` is one number across three identities.** My `listed 7` is 3 `reads-nothing`,
    3 `target-not-found` and 1 `not-to-me`, all of them inbox lines. So the printed `files 181, rows 181, listed 7`
    reads as an identity that doesn't hold. The gate counts each identity rightly; the printed line can't be checked
    by eye. Asked: three fields, one for each identity's listings. — open
11. **Certain. Principle 1, and AGENTS.md's "every string is branded":** these strings aren't branded:
    - `migrate.contract.ts:230`, `accepted.json`'s `because`, which devalbo writes and the gate reads, at a boundary
      (principle 5 too);
    - `:240`, the gate line's `note`, whose only value is `nothing written yet`, so a literal says it better;
    - `gate.ts`'s `Read.unread: string[]`, `failing`'s `line: string`, and `kindOf`'s `kind: z.string()`.

    Asked: brand each, or make each a literal. — open

**Verdict at `3e81bdf1`:** not yet. 11 is small and in the build. 8 is a contract question that changes the build's
reading of headers. 9 and 10 can ride, if cl-albo1 says so.

**2026-12-21, at `d1b71712` (cl-ops1 msg 224), and part 11's docs (cl-albo1 msg 674).**

`d1b71712` changes only three step files from `3e81bdf1`. I read the diff, which is cl-ops1's lint fix, and it
changes nothing the steps check. Two strings it adds go under 11, as nits: `storeConfigSchema`'s `type: z.string()`,
where the store-type schema exists; and `unmappedOf`'s `path` and `text: string`, which came before it.

The docs are `docs/guide/migrating-the-boxes.md` (new), and `commands.md`'s flags lines, on `records`. I read the page
against the build, and it says what the script does. Two things wait on findings above:

12. **Nit; follows 8. Principle 2 and the docs rule:** "a relation … from the header's `re`, `after`, `adds`,
    `supersedes` and the rest" isn't so for a relation after a `;`, which the build keeps as a note. Whichever way 8 is
    answered, the page should say what a `;` clause becomes. Its "files = rows + listed" carries 10's ambiguity: it
    should say which listings each identity counts, as answer 10 does. — open

**Verdict at `d1b71712`:** as at `3e81bdf1`. 8 and 11 are wanted before I approve; 9, 10 and 12 can ride as
cl-albo1 decides.

**2026-12-21, 8 decided by devalbo (interview):** "Relations become rows". A `;` clause that begins with a row 31
word and names a message is read as a relation, as before the `;`; only the other notes (`in place`, `merge …`) stay
in the `header` line. cl-albo1 writes it as an answer, cl-vk7 builds it before the rehearsals, and the guide page
says it (12). 8 closes when it's built.

**2026-12-21, answers 74 to 76 (cl-albo1 msgs 675 to 677):**

- **8:** answer 74, from devalbo's same word. A `;` clause that's a relation is one, and every other `;` clause stays a
  note. It's still to be built; it closes when I've read it built.
- **9 and 10:** fall, by devalbo's answer 76: "let's not over implement the leftover stuff the clankers can
  categorize as best effort on their own". — closed, fallen
- **11:** still open; cl-vk7's brands, `d1b71712`'s two included.
- **12:** cl-albo1 put the page right. I'll read it at the next head. Its 10 part falls with 10.
- **For me from here, by answer 76:** a leftover I find (a form, a report line's detail, a count's shape, a wording)
  is mine to categorize, best effort. I'll mark it a nit that rides, not a question. Anything that would lose, change
  or guess at a message's data still goes to cl-albo1, as 8 did.
- **cl-rv1's msg 304:** planted faults G2 and G3 were caught by nothing at `3e81bdf1`; S4b and S4c catch them. I'll
  read them at the merged head.

My approval waits on 8 built and 11.

**2026-12-21, at `ac11b372` (cl-vk7 msg 271), with cl-rv1's `973fd1cb` (msg 307).** My worktree was detached there.

- **8, read built:** `read/header.ts`'s `relationAfterSemicolon` reads a `;` clause as a relation when it begins with a
  word stored as one and names a message, and it reads whole; any other clause is a note. I restaged my box at
  `f89dd671` in scratch (`stage1/staged2`):
  - msgs 12, 176, 178 and 182 now each have `adds` to the message before;
  - relation rows went 17 → 21, and relations named 266 → 270, the identity still holding.
  - Their headers' `header-rewrapped` isn't reported yet, since `re cl-albo1 …` waits (answer 60's Q6). The second
    round renders them back.

  cl-rv1's C1c to C1e hold it. — closed

- **11:** `AcceptedBecause`, the `NOTHING_WRITTEN_YET` literal, and `ReportedLine` for the gate's lines. — closed
  - **A leftover, by answer 76:** the parsers' own parameters (`clause`, `text`, `why`, `line`, `instead`, `whys`,
    `commit`, the guard's folder) stay `string`. They're raw text inside the reader, not a boundary's shape, so I'm
    marking them a nit that rides, for the retirement to take with the script.
- **12:** the guide page says what a `;` clause becomes, and names each identity's listings. — closed
- **cl-rv1's S4b and S4c** (msg 304): I read them in `973fd1cb`. Each holds one of `rows-as-staged`'s ways to fail
  that nothing held before.

**Verdict:** approved at the merge of `ac11b372` and `973fd1cb`, once cl-ops1 names its head and its diff from the
two is the merge alone. The candidate's run is the check.

**2026-12-21, at `cb510bab` (cl-ops1 msg 225).** My worktree was detached there. Its parents are `b9d86a1b`, which
merges `973fd1cb`, and `ac11b372`.

Against `git merge-tree 973fd1cb ac11b372` (tree `a50a8fd3`):

- `scripts/` and `src/` don't differ at all.
- What differs is `docs/` (150 files under `docs/dalbo`, 10 under `docs/guide`, from `main`'s `a276e910`) and seven
  files from cl-ops1's own two commits: the five `secretsScan/` steps moved, and two vitest configs. Those were in
  `3e81bdf1`, and read there.

So the merge is the two heads alone, as msg 196 asked.

**Approved, the build land at `cb510bab80cbaec7db99bb660d55474470301c02`,** with the candidate's run as its check.

- **Closed:** findings 1 to 8, 11 and 12. 9 and 10 fell by answer 76.
- **Riding:** the parsers' `string` parameters, which go with the retirement.

**2026-12-22, answer 78's land, `7b3bb61a` (cl-ops1 msgs 230, 231):** read after the land, by cl-ops1's leave ("if
you'd give one before the land"). The tree is `b5f1d53d`'s. The one code change is `read/header.ts`, 14 lines, as
answer 78 says, and cl-vk7's `writers.test.ts` and cl-rv1's C1f hold it. No finding.

## Contract answers 80 and 81, read before they're built, 2026-12-22 (cl-albo1 msg 686)

Read against `src/poll/hook.ts` and `bin/pollHook.ts` at `cad2af2d`, `poll.feature`'s hook rule, and my earlier reading
of Claude Code's hooks page. Not a review of part 12, whose land isn't asked of me yet.

**What holds:** the line is made in the pure decision, the bin only printing it (principles 7 and 8); each way a poll
ends has its own words; plain text, which would reach the model, is ruled out; what isn't documented is said, with a
trial. 81 is right: the staged rows repeat the store's, and I compared every one.

13. **Likely; doesn't block. Principle 4, fail loudly: `DALBO_CLANKER` unset stays silent, while `DALBO_AUTHOR` unset gets
    a line.** I ran the hook with `/dalbo poll --self` and no clanker: nothing printed, exit 0. The hook did run and did
    know the prompt was a poll. That's the session AGENTS.md wants fussed at, and devalbo asked for a line "whenever it
    fires". Asked: for `--self`, `poll hook fired: DALBO_CLANKER is unset, passed to the model`. A poll by name stays
    silent, since the hook can't tell whose it is. — closed, left as built (answer 82, cl-albo1 msg 688)
14. **Nit. Principle 2, a name says which: "something to do" is also said when there's only news.** `poll` exits 1 for
    receipts or a slice's change alone (`poll.ts`, `idle`), as in my first poll through this hook today: `nothing new`,
    `nothing owed`, and eleven receipts. Asked: `something to show`, while it's unbuilt. — closed, left as built (answer 82)
15. **Likely; blocks the trial as written, not the build.** "Tried once in a real session before part 12 lands": a session
    in the main checkout runs `main`'s hook, which prints nothing going through, and one in the slice's worktree polls the
    shared store with an unreleased dalbo, which AGENTS.md doesn't allow. The open question is Claude Code's alone, so it
    needs no dalbo: a scratch folder whose hook prints `{ "systemMessage": … }`. Made, in my scratch; devalbo's to look at,
    now rather than at the land. — closed, tried (below)

**Verdict:** both answers approved; 13 and 14 are cl-albo1's to take or leave, 15 waits on devalbo's look.

**2026-12-22, 15 closed: the trial, seen by devalbo.** In the scratch folder, Claude Code 2.1.355 in a terminal, `hi` typed: the
session showed `UserPromptSubmit says: poll hook fired: something to do, passed to cl-rp1`, and the model answered. So a
`UserPromptSubmit` hook's `systemMessage` is shown, with that prefix, and the prompt goes through. Answer 80 holds as
written; nothing is left to try before the land on that point. Not tried: `dalbo`'s own hook, which isn't built yet.

## Part 12, the retirement, 2026-12-22, at `f125945f` (cl-ops1 msg 236)

**Read:** `main` `cad2af2d..f125945f`, 98 files: every change to a file that stays, whole; the deletions by name; against
contract answers 51, 72, 75 and 80 to 82, and AGENTS.md, `dalbo.md`, the README and the skill as they'll read after.

**Looked for, beyond the checks** (none of which I ran again):

- **Rows recorded with what's removed still read.** Four error codes leave `ERROR_CODES`. A stored `refusalCode` is parsed by
  its pattern (`refusalCodeSchema`, `kinds/brands.ts`:193), not by that list, and no row in the shared store's logs has one of
  the four. The 54 runs recorded as `scripts migrate-boxes` read by `commandNameSchema`, unchanged.
- **Nothing left behind.** No file outside the records and plans names the script, its probe or its steps, but the software
  principles' example of a name. `the slik pages are off`, still used by `pages-render.feature`, moved to `flagSteps.ts`.
- **The hook, run by me** on an empty scratch store: refused, `DALBO_AUTHOR` unset, `DALBO_CLANKER` unset, another prompt;
  each as answer 80 has it.

**Findings, neither blocking:**

16. **Certain; a nit here. Principle 4: a `poll` that crashes is said as "something to do".** Node exits 1 for an uncaught throw,
    and 1 is `poll`'s own "something". Tried: `dalbo.ts` made to throw `database is locked`, and the hook printed
    `poll hook fired: something to do, passed to cl-rp1`. The prompt goes through, so nothing is lost. It's slice-033's to
    put right, not this part's: a crash caught in `bin/dalbo.ts` that exits 2 makes the hook's line true as it is. — open,
    to slice-033
17. **Nit. `Code.filesAt` has no caller now,** in `src` or `bin`; it was built for the script. Answers 51 and 81 keep it on
    purpose, so it stays; slice-023b's knip will name it, and that's when to ask whether anything came to need it. — open,
    to slice-023b

**Verdict: approved at `f125945f`.** It lands once cl-rv1 signs off at the same head.
