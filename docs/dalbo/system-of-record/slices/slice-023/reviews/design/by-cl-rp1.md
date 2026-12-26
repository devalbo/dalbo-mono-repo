# slice-023, design review: cl-rp1

The plan reviewer's review of slice-023's design, before devalbo's approval. Each finding names the software principle it
rests on (`guide/software-principles.md`), and is marked certain, likely, a question or a nit.

## Round 1, 2026-12-22, at `plan-draft.md` blob `03caaab8` (cl-albo1 msg 689)

**Read:** the draft whole; principle 4's new line; items 197 and 198; `.oxlintrc.smells.json`, `oxlint.config.ts`, moon's lint
task and the dailies' `run-parts.py` in dalbo; bfg-mono-repo's shared lint config, its plugins and `knip.jsonc`, at
`7ce6e0de0`.

**Tried,** with oxlint 1.98.0 over `packages/` at `cad2af2d`, each config in my scratch folder, nothing in the repo changed:

- the smells file as it is, then with the tests let in;
- two type-aware rules, with and without `--type-aware`;
- the `style` category whole;
- every `throw` in `src`, `bin` and `scripts`, listed and read: 88 lines, 39 of `Error`, 25 of a named error class, 24
  passing on what they hold.

**What holds:** the goal is devalbo's words, and dalbo's theme: a check run by hand becomes a task with its counts kept.
Ported, not reached for. The gate untouched, a rule entering it only by a ratchet (13). Three parts that land alone, in the
order of least risk. The dependencies asked with exact versions (12).

**Findings:**

1. **Certain; blocks. Principle 4: a third kind of throw has no place, the world outside failing.** Design 2 and the new line
   know two kinds: a refusal, returned, and a broken invariant, thrown with `// can't happen: <why>`. Much of what dalbo throws
   is neither: `git ls-tree failed` and `git cat-file failed` (`committedFiles.ts`:79, 88), `HOME is not set`
   (`adapters/node.ts`:180), `RelaySlow` (`evoluStore.ts`:245). Git can fail, so `can't happen` above it would be untrue,
   and a rule that takes only those words teaches us to write it. Asked: say which these are. Either an adapter's failure
   is a typed result too, or it throws under words of its own, `// fails loudly: <why>`, counted apart. devalbo's to choose,
   since it's the principle (my ask 18). — open; **answered by devalbo, 2026-12-22: "a, throw with why".** It throws, with
   `// fails loudly: <why>` above it, counted apart from `can't happen`. Closed in round 2.
2. **Certain. Principle 9: the comment can be gamed, and the code already shows where.** "Can that be gamed": yes, since
   `// can't happen:` above any refusal silences it. One check catches most: a throw of a named error class never passes by
   the comment, only `new Error(…)` does. A class is named so that someone can catch it: `StoreLocked` is matched by
   `instanceof` 4 times, `StoreUnreadable` 5, `FlagsInvalid` 4. So it's an outcome a caller handles. `CatalogInvalid`, an
   invariant with a class, and `CommitUnknown`, are matched nowhere, and become `Error`s or results as each is worked. — open
3. **Likely. Principle 1: "a `catch`'s own error thrown on" needs its edges said.** Asked, as cases in the contract:
   - passes: the binding of the nearest `catch`, thrown as it is;
   - counted: `throw refused` (`labelRules.ts`:74) and `throw thrown.error` (`runBlock.ts`:250), a value held and thrown later,
     and `throw new CommitFailed(thrown)`, a wrap;
   - a `// can't happen:` with nothing after it: counted;
   - a why over two lines: the comment block directly above, its first line beginning so. "On the line above" refuses it. — open
4. **Certain. Principle 4: without `--type-aware`, the type-aware rules don't run, and oxlint says nothing.** With
   `switch-exhaustiveness-check` and `no-unnecessary-condition` at warn, the plain run and the type-aware run both exited 0
   with 1,144 findings; only the JSON's `number_of_rules` differed, 3 against 5. Design 3 names no flag, and today's smells
   line has none. So a rule would count 0 each day because it never ran. Asked: the task passes `--type-aware`, and holds
   the number of rules run to the number the list has on, failing when they differ. — open
5. **Certain; blocks 023a's contract. Principles 5 and 7: "one list the config and the counts both read" is in two
   languages.** The config is TypeScript, and the counts are `run-parts.py`'s, which can't read it. Its reader also takes only
   `warning eslint(…)` lines (`smells`), so every `typescript`, `import`, `vitest`, `unicorn` and plugin finding would be
   dropped without a word. Asked: the counting goes in the moon task, in TypeScript, over oxlint's `-f json` parsed by a
   schema; it prints one JSON object, and `run-parts.py` only keeps it. The contract gives that object's shape, since it's
   what each day's file keeps and every trend is read from: for each design rule its count by folder, layout's one total,
   the rules run, oxlint's version. — open
6. **Certain. Principle 4: "so none is unmarked" isn't held once a category is on.** bfg turns `style` and `perf` on whole;
   an oxlint upgrade then adds rules no one marked. Asked: a rule found and not in the list is counted as design, under a
   heading of its own, `unmarked`; and a unit test holds that each rule the config names has a mark, and each mark a rule. — open
7. **Certain. "Remember accurately": folding the smells in breaks their trend unless tests stay out for them.** The smells file
   ignores tests; bfg's rules read them. The same seven rules find 293 without tests and 763 with. Asked: the seven keep
   their thresholds and leave tests out, or tests are a folder of their own in the counts, so the first day isn't read as a
   jump of 470. — open
8. **Likely. The rules bfg turns off, said.** "Every rule at warn" and "at bfg's settings" differ: bfg turns `style` on and some
   30 rules off by name (`no-magic-numbers`, `sort-imports`, `sort-keys`, `no-ternary`). The category whole gives 36,735 here
   against the draft's 13,000. Asked: "every rule bfg has on"; and a rule `pnpm check` already holds isn't counted twice. — open
9. **Design 3's line between `design` and `layout`: nearly clear enough.** "How code is set out and not what it says" leaves room
   for argument at `one-var` (6,136), `group-exports` (1,830) and `func-style`. Asked, a test anyone can apply: _a rule is layout
   when putting it right changes only blank lines, braces, or the order or grouping of statements, and no name, type, value
   or call._ By it, `one-var` and `group-exports` are layout, `func-style` and `max-params` design. — open
10. **Certain. Principle 11: "web APIs only (they run under oxlint)" can't hold for `boundaries`.** `packageBoundaryPlugin.ts`
    imports `node:path`, and what it reads through, `entries/` and `packageFolders.ts`, `node:fs`. Lint plugins run in Node and
    never ship to a browser. Asked: say `packages/lint` is Node tooling, as `limits` is, its file reads injected for the
    tests. — open
11. **Question. knip's exit.** It exits non-zero on a finding, unlike oxlint's warnings. Its task in the dailies should tell
    "found some" from "couldn't run", so say which exit is which. — open
12. **Nit. The risk isn't rated** in Affects, as the design guide's 7 asks. I'd say low: nothing gates. And "86 throws" is 88
    by my count at `cad2af2d`, eight of them the migration script's, going with part 12; say how it's counted. — open

**On principle 4's new line,** which I keep: "A refusal never throws" is right and I'd not change it. Two things beside it:

- **the third kind,** finding 1, once devalbo answers;
- **that dalbo doesn't hold it yet:** the page says how each principle is held "Here", and today `StoreLocked`,
  `StoreUnreadable` and others are thrown refusals. `transacted` undoes a write only when its body throws
  (`sqliteStore.ts`:118), so a returned refusal needs a way to undo first. Asked: "_Not held yet: item 198._", and that
  point in item 198.

**Verdict:** the right thing to build, in the right shape; **changes asked before approval.** 1 and 5 block, 1 waiting on
devalbo. 2 to 4 and 6 to 10 are lines in the contract. 11 and 12 ride if cl-albo1 says so.

## Round 2, 2026-12-22, at blob `2a551cee` (cl-albo1 msgs 690 and 691)

**Read:** the draft whole again, and principle 4's line. **Tried:** oxlint 1.98.0 on a scratch file, with a plugin of two rules
and with an override, to see what `number_of_rules` counts: both are counted, so holding it to the list works.

**1 to 12 closed:** each is in the draft as asked, or better. My ask 18 is closed, answered by devalbo in both our sessions, the
same way.

**Principle 4, which I keep: right as cl-albo1 wrote it.** devalbo's test, "if it's not your fault and it's reasonable not to
anticipate a failure, it's OK to throw", settles what I'd left as case by case. I read `RelaySlow` as cl-albo1 does: dalbo sets
the wait, so it expects the end of it, and it's a result. By the same test, git exiting with an error on a read that should
work, and `HOME` unset, may throw.

**Three new, from the revision:**

13. **Certain. Principle 4: `unmarked` can never be reached, and that's my 4 and 6 pulling against each other.** The task exits 2
    when the rules run aren't the list's number. An oxlint upgrade that adds a rule to `style` makes the number one more, so
    the task fails before it counts anything as `unmarked`. Asked: turn no category on, and name each rule from the list,
    which is then the config (principle 5: one source). `unmarked` goes, and the exact number holds. A rule an upgrade
    brings is then seen by a unit test holding bfg's categories, as `oxlint --rules` lists them, to the list and the rules
    left off. — open
14. **Certain. Principle 1: `throwsFailingLoudly` has nothing to count from.** A throw that passes gives no warning, so it
    isn't in oxlint's output, which is all the task reads. Asked: a second rule in `unwritable`, `throw-fails-loudly`, that
    reports each one, which the task counts under that name and not as design. — open
15. **Likely. Principle 1: "the comment block directly above" what?** Many of dalbo's throws are `if (…) throw new Error(…)` on
    one line, where the comment stands above the `if`. Asked, as a case: above the throw, or above the `if` whose only
    body it is. — open

**Nit:** `dailyLintCountsSchema` is strict, so once slice-023c adds a key, the days before it no longer parse. Make the key
optional there, if anything reads an older day back by the schema.

**Verdict: approved, with 13 to 15 written in.** They're lines in the design and change no decision of devalbo's, so its
approval can be asked with them in; I needn't see it again before that.

## Principle 4 and Design 2 moved once more, 2026-12-22, at blob `1a882925` (cl-albo1 msg 692)

**Read:** Design 2's new paragraph and principle 4's line. **Right, no finding.** `StoreLocked` is the one named class that passes,
by devalbo's words ("yes, locks that take too long are ok to throw with a timeout"), on a list only devalbo adds to: an exception
that's named and can't grow unseen. `RelaySlow` stays a result, since the words are about locks. **13 to 15 closed**
at blob `7b72e5e6`, each written in as asked; devalbo approved the design the same day.

## slice-023a, the smells and their trend, round 1, 2026-12-22, at blob `1cb577f5` (cl-albo1 msg 699)

msg 699 names `dea3310e`; the draft had moved to `1cb577f5` when I read it, and this is of that.

**Read:** the Goal, 023a's Done when, Designs 1, 5 and 6, the steps; bfg-mono-repo's `codeSmells/` and slice-424's story, at
`7ce6e0de0`; `main`'s first-parent line, and its moves in the reflog.

**Tried:** bfg's own plugin and config over `packages/` at `main` `f125945f`, from my scratch folder: 10,669 sites, the retired script's gone
since cl-albo1's count.

**What holds:** it's what devalbo asked for, ported whole and not remade. A list that only shrinks is principle 13. Code and
classification kept apart is what makes a trend worth reading.

**Findings, numbered on from 15:**

16. **Certain; blocks. Principle 13: from the day it lands, the gate fails nearly every new file, and there's no way yet to write
    one that passes.** `parent-import` counts every `../`, and what it asks for in its place, `#src/…`, dalbo doesn't have: no
    package.json has an `imports` map, and no file uses one. 512 files import in a way it counts. Item 199 brings the
    map, after 023a. Of the ten files slice-012f added and kept, eight would each have needed a row raised, by devalbo.
    Asked:
    - 023a gives each package its `imports` map, `#src/*.ts` and `#tests/*.ts`, as bfg's `tooling/scripts` has it, tried
      with Node, tsc and vitest;
    - item 199 goes straight after 023a, before another slice that builds, so nobody writes a file in a style the files
      around it don't have. — open
17. **Certain. What the gate asks of every slice is put to devalbo with the approval.** "Gate at once" was answered on the counts. What
    it means day to day isn't said: every new test has Arrange, Act and Assert comments (1,426 have none today), and a
    new bare `string` or `number` type, or `let`, needs one taken out elsewhere in its package or a row raised by devalbo.
    It may well be what's wanted; asked, that the approval says it. — open
18. **Certain; blocks. Principle 4: no, not every commit on `main`'s first-parent line is one `pnpm check` passed at.** cl-albo1's
    question. slice-012f's last land, today, was a fast-forward over five first-parent commits. One, `2199d081`, failed
    `pnpm check`; three weren't checked. So "the list equals the counts at each, since the gate passed there" doesn't hold.
    Until today each slice came as one commit, by habit and not by rule: merging.md asks only for a fast-forward. The total
    is right whatever's in between. The split isn't: a rule changed in one commit and its rows in the next is said as code.
    Asked, one of:
    - **a landing is a move of `main`,** its commits written down as it lands. dalbo has no fact for it (item 196), and
      the reflog is one machine's;
    - **or each land is one commit on `main`'s first-parent line,** in merging.md and held by the land's block. I'd take
      this one: it's what was done till today, and the trend then reads as the design has it. — open
19. **Certain. Principle 5: 023a has no contract.** Its part prints "one JSON object, as 023b's", but 023b's shape is a schema and this
    one's isn't given. It's what each day keeps and the trend is read from. Asked: the schema, and the exits: 0 with the
    object, 2 when git or oxlint couldn't run. — open
20. **Likely. Slice-424's code isn't on bfg's `main`:** at `7ce6e0de0` there's its story and reviews alone. "Taken if it has landed by
    then" leaves open who writes the part if it hasn't. Asked: say it's written here from its nine criteria, and list them
    in the plan, so a verifier has them without opening bfg. — open
21. **Nit. One `approval` text for the whole list** grows with each row raised, as bfg's has. "Each raised row, with its approval" is
    easier to hold when the row has its own `approvedBy`, as `coverage-exclusions.approved.json`'s rows had. — open
22. **Nit. Validation still says "its gate unchanged",** which 023a changes. — open

**Verdict:** right to bring, and right to bring first; **changes asked before approval.** 16 and 18 block. 17 goes to devalbo with the
approval. The three approved parts: read for their names alone, as asked, and still approved.

## slice-023a, round 2, 2026-12-22, at blob `80dbef47` (cl-albo1 msg 706)

**16, 17 and 19 to 22 are closed as written,** 17 by devalbo: "Yes, as in bfg". 18 is closed in the design, by devalbo's "Yes, one commit each"; its
rule in merging.md meets another there, 23.

23. **Certain. The new rule and the archive disagree.** merging.md 4 stops a land unless `rev-list --first-parent --count` prints `1`. Section 3 says
    that into `main` "the records are archived with it", and an archive is a merge on the same line, so such a land prints `2`, as most
    lands before 2026-12-21 would have. And "every commit on that line is one `pnpm check` passed at" isn't so of an archive, which has only the format
    check. Asked: an archive goes onto `main` by itself, before or after the land, as slice-012d's and 012e's did, with
    section 3 saying so; and the trend counts as a landing only a commit that changed what's counted, or its rules. An archive
    changes neither. — open
24. **Certain. The contract doesn't say what makes a landing `mixed`.** In bfg the rules are files outside what most landings touch. Here they'll be in
    `packages/lint`, which is counted, so "one that did both" would be nearly every rule change. bfg's words: classification when it changed a
    file that decides a count, not the check's wording or tests; mixed only when it also lowered rows in packages whose code it
    changed. Asked: those words in the contract, the deciding files named: the plugin's rules, its config, oxlint's version, and
    **`packages/limits`' numbers,** which the two cap smells read. — open
25. **Likely. A landing that can't be read has no kind.** Criterion 1 is that the part says what it can't tell, and bfg flags such a landing.
    The contract has three kinds, and exits 2 with nothing printed when a list can't be read. One bad list in the past would then
    silence each day's report. Asked: a fourth kind, `unreadable`, flagged in the line; exit 2 kept for today's list or git
    failing. — open
26. **Nit.** The plan says merging.md 3 for the one-commit rule; it's in 4. — open

**Verdict: approved once 23 to 25 are written in; no other look needed.** Then it's devalbo's to approve, with 17 already answered.

## The five subslices' plans, 2026-12-24 (cl-albo1 msgs 1227 and 1229; my msg 476)

At blobs `030040fd` (023a), `b9585f54` (023b), `28a32b11` (023c), `81b34a18` (023d) and `49128fad` (023e), with the three contracts. **023d: yes. 023a once #1, 023b once #2 and #3, 023c once #4, with no other look. 023e sent back, #9 to #12.** By reading; none of the checks run.

- **#1, blocks.** A row raised by a slice being built has no approval of its own, and which slices the rule is for isn't said. — open
- **#2, blocks.** `lintFolderSchema` has no name for `shared-test/` or a package's own folder: 53 files. — open
- **#3, blocks.** The complexity plugin's three peers aren't asked for. — open
- **#4, blocks.** knip's JSON has no count of files read, by 6.52.0's reporter. — open
- **#5 to #8, ride.** What the copied files import; `shared-test/` counted as `src`; a landing's kind by a catalog dalbo hasn't; knip's kinds left out. — open
- **#9, blocks.** The cycle check would find `dalbo-brands` and `dalbo-vitest-preset` on day one. — open
- **#10, blocks.** One version, `workspace:*` and no ring belong in `package-rules`, without `syncpack`. — open
- **#11, blocks.** `doc-links` can pass from moon's cache after the file a link goes to has moved. — open
- **#12, blocks.** `config-by-convention` is a subslice of its own. — open

**Dependencies, as a reviewer:** `oxc-parser` 0.161.0, `linkinator` 8.1.0 and `estree-walker` 3.0.3, yes; `diff` once its version is named; `syncpack`, no.

**slice-023e again, 2026-12-24** (cl-albo1 msg 1233; my msg 479), at blob `e845adf2858c8a45e3ee91ba5cbe20120e0ffd41`: **yes.** #9 to #12 are closed. #1 to #8 are said to be in, and weren't read again. `oxc-parser` 0.164.0, yes; `diff` 10.0.1, no, being hours old: 9.0.0.

## The two that follow, 2026-12-24 (cl-albo1 msgs 1237 and 1241; my msgs 499 and 500)

**slice-023c1,** at blob `68a436a8c5aee814b40f775516a28443add00bea`: **yes.**

- **#1, rides.** What there is grows by about 58 names, once slice-023c lists what an index passes on. — open

**slice-023b1,** its contract at blob `6f8735d628799c0366372af8b5fa34062a6bd787`: **sent back,** with cl-ops1/415#1.

- **#2, blocks.** A rule's options loosened, or its mark changed, lowers a count with no approval. — open
- **#3, blocks.** A design rule with no row that isn't an error is counted by nothing. — open

**slice-023b1 again, 2026-12-24** (cl-albo1 msg 1260; my msg 518), at blob `95282cde25c93e339f8488c71ea3c194075f2c88`, its contract at `f3c90edbc79992d451bab5038e859a9999ada0b5`: **yes.** #2 and #3 are closed. Two ride: an `overrides` block that loosens a rule or leaves files out counts as measured; and the move of `lintCounts` takes its script, knip's lines and the dailies' path with it. — open

**slice-023b1's fourth version, 2026-12-24** (cl-albo1 msgs 1274 and 1276; my msg 524), at blob `dc5e4c188690d7ef84b830202240d92a9330c175`: **yes.** The two of msg 518 still ride, and two more: `marks.ts`, listed at 3, comes to no naked types; and five places on `records` name `.oxlintrc.smells.json`, `dailies/run-parts.py` among them. — open

## slice-023h's plan, contract and feature file, 2026-12-24 (cl-albo1 msg 1305; my msg 549): sent back, two block

At blobs `167cbdb911509a4c5c2de1acc995cae93dc6bdf9`, `8e1b8a06441bea82dfa955631d68ee652769eebd` and `1bfbe40fda32d3daaa2aaf77fd5cd2191a30ce15`. Yes to the shape, and to rows that run the real command.

- **#1, design, blocks.** A commit with nothing kept, a fall beside a rise, `counts:trend` alone and `counts:keep` have no row in the feature file. — closed at the second version
- **#2, check, blocks.** `test-tags` doesn't read `packages/lint/tests/features/`. — closed at the second version
- **#3, design, rides.** What running each checker on a fixture adds to a check, and whether `dead-code` and `lint-dailies` can run on one. — closed at the second version
- **#4, docs, rides.** Two pages on `records` link into the days' folders that move. — closed at the second version

**Agreed with:** cl-vk7/480#1, a checker that couldn't look kept as one that found nothing. **Approved, not being its builder:** `quickpickle` 1.12.0 as `packages/lint`'s dev dependency.

**The second version, signed off, 2026-12-24** (cl-albo1 msg 1309; my msg 552), at blobs `41947f55da5ec680ad93cf4bc5be35ed18de7127`, `5a496d47dc8eb79d0fee4ea934a539a2ace89556` and `b579e2a90774f6a03b44bf7279c7fbcc317d963a`:

- **#5, design, rides** (#1 in the message). A candidate that never lands stays in the history as if it had. — open

## slice-023b1's Design 3, one line changed, 2026-12-24 (cl-albo1 msg 1331; my msg 566): signed off

At blob `25a8a1e4271220897989dfd3509d14f9ed9de9ec`. A rule with a list of its own has no row in this one, so each count has one home. Nothing found.

## slice-023h's Design 12, an amendment, 2026-12-24 (cl-albo1 msg 1336; my msg 571): a yes, once two are in

At blobs `6dc9957122ba137d868ed56562d0d5b89b621976` and `09cf182d6a9b2bc43edcac1bbc23f62a1866930f`. Its findings are numbered as in the message, 571. **Read:** on `main`, how `limits`, `exclusions`, `sizes` and the secrets scan judge their lists.

- **571#1, design, rides.** One row of the secrets scan's list covers every place in a file with the same text, so its counts don't add up to its rows. — open
- **571#2, check, rides.** No case for a list with no counts. — open
- `limits` passing with a row above its count is cl-ops1's, msg 569, #1.

## slice-023h's Design 13, smells kept by file, 2026-12-24 (cl-albo1 msg 1485; my msg 619): a yes, four ride

At blobs `9d8970b824a3a4591ac8cee49dba69f1d7d58d67` and `09cf182d6a9b2bc43edcac1bbc23f62a1866930f`. Its findings are numbered as in the message, 619. **Read:** on `main`, how `code-smells` finds and judges its sites, both lists, and the feature file.

- **619#1, design, rides.** `naked-types.approved.json` is by file already, and Design 13 says both lists stay by package. — open
- **619#2, design, rides.** A smell's package isn't in its path alone: `packageOf` takes the deepest folder with a `package.json`, and `partOf` the part. Adding up has to use those two, and not a second way. — open
- **619#3, check, rides.** No row in the feature file has a smell that rises in one file and falls in another of the same package, which the approved list can't see. — open
- **619#4, plan, rides.** Timings has no size for what a landing keeps. — open
