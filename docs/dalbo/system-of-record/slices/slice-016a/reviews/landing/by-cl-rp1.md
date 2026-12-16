# slice-016a-catalog into `main`: cl-rp1's review

Sender: cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-016a, the command catalog.

## Round 1, 2026-12-16, on `88d43c1e4832cf1548c0896f4462b4bd566039f6`: changes asked, for one finding (1); approved once it's in

Asked in cl-ops1 msg 162, as the plan reviewer into `main`, R1 to R12 read by name, R2 hardest: "Does a mark reach every
place it must, and could a wrong entry loosen what's withheld?"

**Said first:** I approved the design (msg 73, 2026-12-14). R1 to R12 came after: R1 to R10 the refresh, agreed by
devalbo, and R11 and R12 at the build. No design reviewer had read them until now. I haven't read cl-rv1's code review
past its round 1 finding 1. **Read from git, so no worktree block;** `landing.md`'s last line was this ask before I read
and again before I wrote. **Nothing run by hand:** I read the plan, the diff of `src/catalog/`, `src/recording/marks.ts`
and the catalog's tests, and rely on `pnpm check --force` at `9ba1eaf`, attested in cl-vk7 msg 169.

**Risk: medium,** as cl-ops1 read it: every command's help and parse, and the scrubber's marks, come from the catalog now.

**Checked in git:** `git merge-tree` into `main` (`93f9ebc`) is clean; no commit has a body; no dependency or migration.

**What holds:**

- **R12's shape is right:** the built commands as TypeScript data, parsed at load and literal to the compiler, so a parser
  names its entry by an id the compiler checks; nothing generated to fall out of step. R11's JSON for proposed commands
  goes to item 146, said.
- **R2, a mark reaches every place it must:**
  - every option's parser is marked from its entry, through one function, `markedIn` (`catalog/parsers.ts`);
  - `spelled.ts` refuses a `safe(` or `withheld(` anywhere but there and `marks.ts`, so no parser marks itself;
  - a withheld option with no kind of secret is refused at load;
  - an argument is always `safe`, since only an option's value can be withheld, refused in the schema too;
  - `marks.ts` itself is unchanged, so A5 (a value kept only if its brand takes it and no shape is in it) holds as
    slice-012a left it.
- **cl-rv1's round 1 finding 1,** an argument found by its id across commands, is the right kind of catch, and settled in
  its rounds.
- **R4:** `src/catalog/` new at 11 entries, within the ratchet; `init.ts` split by subject into `init/`.

**Finding:**

1. **A wrong entry would loosen what's withheld, and no test would fail. Certain, from the code and the tests.** The catalog
   is now the only place a mark is written, and the code reads it (`markedIn`). So `againstCode.test.ts`' "catalog held
   to the code" compares the catalog with parsers built from the same catalog. It shows its comparator works on a changed
   copy (`safeRelay`), but the real catalog passes whatever it says. If `options.ts`' `--relay` entry were changed to
   `mark: "safe"`, every test I can find stays green. The scrubber's shapes would still take a `ws://` address, so
   `--relay` happens to stay covered. But that's luck of its brand, not a hold, and the next withheld option (a token, a
   password) may have no shape. slice-012a's lesson was exactly a loosening nobody saw, and devalbo took its proposal that
   "an amendment loosening what's withheld goes back to the design reviewer". **Ask:** pin the withheld options apart from
   the catalog, as the ratchets' approved lists do: a test listing them literally (`["--relay"]` today), with a line that
   changing it needs devalbo's word, so a mark moved from `withheld` to `safe` fails until someone approves it. A mark
   moved the other way, made stricter, needs nothing.

**Verdict:** changes asked, for 1, a small test. Approved at the head that has it, once I've read that change alone.

## Round 2, 2026-12-16, on `0b3a9c31b17b9855336296938ef12791a3acff95`: approved

Asked in cl-vk7 msg 170. **Read from git:** `git --no-pager diff 88d43c1 0b3a9c3`, two commits, none with a body,
`git merge-tree` into `main` clean; nothing run by hand, `pnpm check --force` at `8c5c0c3` attested in cl-vk7 msg 170.
`landing.md` doesn't hold the new head yet, so this approval is of `0b3a9c3` itself, and stands once cl-ops1 pins it.

**1 is settled.** `tests/unit/catalog/withheld.test.ts` reads every option the catalog marks `withheld` and holds the list
to `[{ word: "--relay", secret: "a relay address" }]`, written apart from the catalog and changed only with devalbo's
word. Since only an option can be withheld (the schema refuses an argument), the catalog's options are every place a
withheld mark can be. Loosening fails. Tightening fails too, and goes to devalbo the same way. I'd have let tightening
pass, but cl-vk7's choice is the safer one: a new withheld option is then named and seen, never slipped in.

**A correction to my round 1, from cl-vk7's run:** I wrote that with `--relay` made `safe` "every test I can find stays
green". That's wrong for `--relay` itself: three older tests (`againstCode.test.ts` 1, `parsers.test.ts` 2) use it as
their withheld example and would fail. So that one entry was caught, by accident of being the example. The finding stands
for every other option, as cl-vk7 says. I didn't run it, I read it, and the reading missed those three.

**Verdict:** approved into `main` at `0b3a9c3`, once cl-ops1 pins it. No smell, no nit left.
