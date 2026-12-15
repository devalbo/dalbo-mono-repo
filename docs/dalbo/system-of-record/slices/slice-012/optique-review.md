# dalbo's Optique integration, reviewed against Optique's own skill

By cl-albo1, 2026-12-14, on `main` at `3643c9a`, with the skill `@optique/core` 1.4.0 ships (`skills/optique/SKILL.md`).
devalbo: "as part of closing out the command stuff, we should use the optique skill we just installed to do a code
review of our optique integration", then "can we add it as a subslice to any upcoming work?".

**Read:** `bin/dalbo.ts`, `src/cli/`, `src/recording/` but `output.ts`, `pending.ts`, `run.ts`, `usage.ts` and
`conditions.ts`, `src/commands/result.ts`, `src/adapters/paint.ts`. **Run:** every command's parser over edge-case
words, by a script of cl-albo1's, no store touched. The skill's linked pages weren't read.

## To fix

1. **A mistyped `--relay` keeps its secret.** `dalbo slices --rely ws://u:secret@h:1` is refused, and its row's
   `commandTyped` is `dalbo slices --rely ws://u:secret@h:1`: `withheldIn` (`recording/typed.ts`) knows only the exact
   name. `--relay:ws://…` the same. Rows are append-only and synced, so it can't be taken back. When the words weren't
   read, keep no value that isn't known safe, or withhold any address by its form.
2. **A hand-written scanner beside Optique's** (`givenIn` and `withheldIn`, `recording/typed.ts`; the skill: "Do not
   hand-write argument scanners around Optique parsers"), and the two disagree:
   - `slice set slice-001 --note --relay --owner devalbo`: Optique reads the note as `--relay`; the row's typed line
     says `--relay <withheld> devalbo`, hiding `--owner`.
   - `cmd checkpoint-1 -- "git status" --x`: Optique reads two lines; `resolvedToCommand` has one, since `--` isn't
     known. (The block itself is refused.)

   Optique gives the values it read, not the words they came from (a refused command has no whole trace; slice-012a's Design 2), so a reader of ours stays:
   one, knowing `--`, held to Optique's by the property test.

3. **An unmarked `passThrough()` isn't refused.** `wordsOf` (`recording/marks.ts`) gives nothing for a usage term it
   doesn't know, so `checkMarked` passes it. No command uses one yet. Throw on an unknown term.
4. **A refused value is told by its message's shape** (`isUnreadValue`, `cli/args.ts`: the second term is `": "`), so a
   change of Optique's wording turns `VALUE_INVALID` into a usage error. Optique has `errors.invalidValue` for it.
5. **Optique's words copied by hand:** `runStart` prints "No matching option found." itself (`cli/sliceCli.ts`). The
   words are devalbo's choice (START-25, 2026-12-11: "go with A, the parser's default"), so they stay; nothing holds
   the copy to Optique's, so an upgrade could part them. Add a test that does.
6. **`relay --port` takes what isn't a whole number as written:** `0x50` is 80, `1e3` is 1000, `" 80 "` is 80; `abc`
   says "expected number, received NaN". Read digits alone.

## To add, on the backlog already

7. **`--help` on a command** (item 10): `dalbo slices --help` answers "Did you mean `--relay`?". No option or argument
   has a description, and `USAGE` is written by hand. Today it names every option but `slice add`'s refused `--plan`.
8. **A value parser's `choices` and `suggest`** (item 51): `value()` gives neither, so completion has nothing to offer
   for a state, a purpose or a store.

## As it should be

Commands by `command()` and `or()`; the four of `WHY` merged into each; messages structured throughout; one table of
styles; a brand's own value parser, with its reason written down. Not using `run()` is right too: dalbo records each
run and gives its own exit codes.

## Where the findings go

Cut by subject (devalbo, 2026-12-14: "clean code and comprehensible/streamlined/reasonable process"):

- **First, one reading of a command's words:** 2 to 6, with item 94. slice-012b.
- **Then slice-012a, secrets alone:** 1, on `main` before a JSON store is added to the shared store (devalbo: "yes, 12a on main
  before the json store").
- **7, `--help`,** comes from the command catalog (item 49, with 10 and 46), a slice of its own after slice-012a (devalbo,
  2026-12-14: "the help should really come from the command catalog, anyway").
- **8** stays item 51, which the catalog feeds too.
