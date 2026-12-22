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
