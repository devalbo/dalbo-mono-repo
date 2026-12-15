# slice-012a: a secret never kept in a command's record

Branch `slice-012a-secret-scrubber`. Built by cl-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: recording, then cli.

**State: A5 and A6 built, reconciled and signed off again (cl-rv1, at `a0ec962`); handed off again for `main` 2026-12-15, after its take-back from the landing. Approved by devalbo, 2026-12-14 (the Interview), and by cl-rp1 (its round 3).**

## Why this slice

dalbo reads its command line with `@optique/core` 1.4.0, then reads the words a second time with a scanner of its own,
to keep each run's `commandRan`. The second reading knows only exact option names, so a mistyped `--relay` is refused
and its address, with any password in it, is kept in a row that's append-only and synced. The review against Optique's
own skill found it (`slices/slice-012/optique-review.md` on `records`, cl-albo1, 2026-12-14, finding 1).

**slice-003a3 makes it worse:** it keeps `commandRan` in the JSON store (devalbo, 2026-12-14: "keep commandRan in the
json store"), whose files are in git on `records`, which is pushed. So this is on `main` before a JSON store is added
to the shared store.

**Nothing has been kept yet:** no `ws://` or `wss://` in the shared store's SQLite or the pending file (read by
cl-albo1, 2026-12-14, on a copy).

## Interview

| When       | Asked                                                                                                                                                                          | Answered, in their words                                                                                                                                                                                                                                                                                 | Leads to                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 2026-12-14 | (said, not asked)                                                                                                                                                              | "as part of closing out the command stuff, we should use the optique skill we just installed to do a code review of our optique integration"                                                                                                                                                             | the review                                                                                               |
| 2026-12-14 | (said, not asked)                                                                                                                                                              | "can we add it as a subslice to any upcoming work?"                                                                                                                                                                                                                                                      | slice-012a, added by devalbo, `RDy8vmdZ`                                                                 |
| 2026-12-14 | When is it built?                                                                                                                                                              | "After slice-003a3 (Recommended)"                                                                                                                                                                                                                                                                        | built after it                                                                                           |
| 2026-12-14 | On `main` before a JSON store is added to the shared store?                                                                                                                    | "yes, 12a on main before the json store"                                                                                                                                                                                                                                                                 | Why's condition; slice-003a3 may be built and landed first                                               |
| 2026-12-14 | Split it, or two halves?                                                                                                                                                       | "Split the secret fix out"                                                                                                                                                                                                                                                                               | this slice is the secret fix; the rest a second slice, with item 94 and `--help`                         |
| 2026-12-14 | What's kept of a mistyped command: names, the command alone, or all but addresses?                                                                                             | "can we keep the raw text?"; then, told that rows go to git: "i guess if we're worried about secrets, we should be explicit and not keep the raw string since a non-parsed string could have secrets as well"                                                                                            | Designs 1 and 4                                                                                          |
| 2026-12-14 | Only the words dalbo knows kept, of a command it couldn't read?                                                                                                                | "let's not keep raw-text, but have a classifier/scrubber function to scrub secrets... it's best effort for a "bad string", and if we detect a secret in a valid command (i don't think we support any now anyway), we just put in `"***redacted***"` or a fuzzy explanation of the command in its place" | Design 1; `--relay` is one a valid command takes now                                                     |
| 2026-12-14 | Built without the two halves, cl-rv1 writing the leak test first?                                                                                                              | "since 12a is for security, we should do that with the 2 halves... other stuff is more maintenance-y and we have regression coverage, so we are just trying to do that as cleanly as feasible without too much ceremony"                                                                                 | Design 5; the second slice goes without halves                                                           |
| 2026-12-14 | What else goes in?                                                                                                                                                             | "Item 94's fixes (Recommended)", "--help on each command"                                                                                                                                                                                                                                                | the second slice                                                                                         |
| 2026-12-14 | Cut by subject: the reading of commands first, this one for secrets alone?                                                                                                     | "i'm more focused on clean code and comprehensible/streamlined/reasonable process", then "i believe doing things clean and well compounds, so any slowdowns early are outweighed by maintenance and future work"                                                                                         | the cut; slice-012b goes first                                                                           |
| 2026-12-14 | What takes a secret's place in a row? Old rows keep `<withheld>`.                                                                                                              | "Say the kind (Recommended)"                                                                                                                                                                                                                                                                             | Design 1: `***redacted: a relay address***`, or `***redacted***`                                         |
| 2026-12-14 | The scrubber's limits: a stray password and Evolu's secrets missed, `npm:foo@1.2.3` and `mailto:` taken, no judging by randomness. Accepted, said in the README and data page? | "Accept, as written (Recommended)"                                                                                                                                                                                                                                                                       | Design 1, best effort                                                                                    |
| 2026-12-14 | Only the command's record scrubbed: a note and a commit's message kept as written, `--keep-output`'s file byte for byte?                                                       | "Yes, record only (Recommended)"                                                                                                                                                                                                                                                                         | Design 2                                                                                                 |
| 2026-12-14 | `bin/scrubCheck.ts` a gate before the JSON store: anything found, it isn't added and devalbo decides?                                                                          | "Yes, a gate (Recommended)"                                                                                                                                                                                                                                                                              | Design 4                                                                                                 |
| 2026-12-14 | Approved now, or after slice-012b's plan?                                                                                                                                      | "Approve now, built after 012b (Recommended)"                                                                                                                                                                                                                                                            | built after slice-003a3 and slice-012b; back to devalbo if 012b's reader changes what Design 5 relies on |
| 2026-12-14 | Approve it as it stands: the scrubber over the five fields, best effort, the gate, two halves? (asked by cl-ops1, at devalbo's asking)                                         | "Approve (Recommended)"                                                                                                                                                                                                                                                                                  | approved                                                                                                 |

## Goal

What's recorded of a command has its secrets taken out, as well as dalbo can tell them, with a word for what was there.

## Done when

- [x] Each kind of secret in Design 1 is replaced, in every field named there, in a command read, one that wasn't, and a `dalbo cmd` line: a test a kind; cl-rv1's property test, putting one at any place in a line and never finding it in the row; and a scenario reading the row of a mistyped `--relay`. **Ticked** at the hand-off, 2026-12-15: a unit test a kind (`tests/unit/secrets/shapes.test.ts`, `tests/unit/recording/scrub.test.ts`); V2, `tests/property/scrubLeaks.test.ts`, 32 of 32; V5 and V6, USAGE-05, USAGE-06 and CMD-08; V1 and V3, `tests/integration/scrubbed/fields.test.ts` and `block.test.ts`; all in `pnpm check --force` at `07697d0`. **Ticked again** after the take-back: `tests/unit/secrets/unread.test.ts`, `tests/property/scrubPlaces.test.ts` (every command and option), V1's A5 and A6 cases and msg 385's three; `pnpm check --force` at `5686cee`.
- [x] Nothing that isn't a secret is taken for one: dalbo's ids, hashes, branch names and paths, the shared store's rows, and every message on `records`, come through unchanged but for `--relay`'s value and the examples in slice-012a's own pages and the words a command dalbo couldn't read doesn't keep (A2; clarified 2026-12-15 at the sign-off, cl-rv1's msg 154): a run of `bin/scrubCheck.ts`, its output kept. **Ticked** at the hand-off, 2026-12-15: V4, `tests/property/scrubKeeps.test.ts`; and `bin/scrubCheck.ts` run by hand by cl-rv1 over devalbo's `export-1`, the shared pending file and 828 messages: exit 1, 33 changes, each allowed (28 slice-012a's or slice-012b's own examples, 5 rows A2 withholds), its output in the verification record (`d8f0b70`) and the sign-off.
- [x] The docs brought up to date in the same commits: the data page's `commandTyped`, its two "on its branch till it lands" of slice-013a mended with it; the README; the catalog. The catalog says it once, where it says what's recorded of a command, since no command's options or output change (2026-12-15, by the planner, at the reconciliation, row 3, C2). **Ticked** at the hand-off, 2026-12-15: the README at `cf8ead6`; the data page's `commandTyped` and its two slice-013a lines mended, and the catalog (`COMMAND_TOO_LONG`, the recording's line), on `records`, uncommitted, for the checkpoint that lands with it; read against Design 1 as amended by the reconciler and by cl-rv1 (V9).
- [x] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%. **Ticked** at the hand-off, 2026-12-15: signed off by cl-rv1 at `eb7689b` (msg 154, `slices/slice-012a/reviews/sign-off/by-cl-rv1.md`); `pnpm check --force` at `07697d0` exit 0, 22 tasks, coverage 100% (5471/5471). **Ticked again** after the take-back: signed off again by cl-rv1 at `a0ec962` (msg 159, round 2), `8624d07` merged after; `pnpm check --force` at `5686cee` exit 0, 22 tasks, coverage 100% (5472/5472), integration 112.

## Design and contracts

1. **A scrubber, and no raw text** (devalbo: "let's not keep raw-text, but have a classifier/scrubber function to scrub
   secrets... it's best effort for a "bad string", and if we detect a secret in a valid command ... we just put in
   `"***redacted***"` or a fuzzy explanation of the command in its place"). One pure function, `recording/scrub.ts`: a
   line's words in, words out, each secret it finds replaced by what it was, never by any of it:
   `***redacted: a relay address***`, or `***redacted***` when it can't say. Scrubbing twice gives what once does.

   **What goes through it:** `commandTyped`, `resolvedToCommand`, `invokedBecause`, `targetsTyped` and `runEnded`'s
   `errorMessage`. Scrubbed first, then cut to the field's length, so a cut never leaves half a secret.
   - **By place:** the value of an option marked `withheld` (`--relay`, the one secret a valid command takes today), whatever
     it looks like. Which word that is, slice-012b's reader says: in a command that was read, the one Optique took as its value,
     so `--note --relay --owner devalbo` keeps `--owner`; in one that wasn't, the word after `--relay`, always, whatever came
     before it (cl-rp1's 25).
   - **By shape,** anywhere in what goes through it. Each kind a row in one table, with where it starts and ends:

     | Kind                   | Starts                                                                                                                                                                                                                                                                                                                       | Ends                                                                                                          |
     | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
     | a relay address        | `ws://` or `wss://`                                                                                                                                                                                                                                                                                                          | the end of the word the shell gave, its spaces too, when the address is the word's start; else the next space |
     | a login in an address  | any scheme with a user or password before its `@`                                                                                                                                                                                                                                                                            | as above                                                                                                      |
     | a login with no scheme | `user:password@host`, a colon before the `@` and no `/` before it; never `git@github.com:o/r`                                                                                                                                                                                                                                | the next space                                                                                                |
     | a private key          | its `BEGIN` line                                                                                                                                                                                                                                                                                                             | its `END` line, across words, since a key pasted bare is many; or the line's end                              |
     | a token                | an issuer's prefix: GitHub, AWS, Slack, Anthropic, OpenAI, npm; a JWT's form; what follows `Bearer`                                                                                                                                                                                                                          | the next space or quote                                                                                       |
     | a named secret         | `password`, `passwd`, `passphrase`, `secret`, `token`, `api-key`, `api_key` or `apikey`, as a word or a name's end (`SECRET_KEY`, `AWS_SECRET_ACCESS_KEY`; `password`, `passwd` and `passphrase` glued too, `PGPASSWORD`, A6), in quotes or not, then `=` or `:`, a space after it for `password`, `passwd` and `passphrase` | the matching quote when the value opens with one (`password="hunter2"`); else the next space or quote         |

   - **In a dalbo command dalbo couldn't read,** also the value of an option it doesn't know: any word that begins with
     `-`, or with a dash a Mac has joined (`—relay`), and isn't an option of that command. Each such word is judged as an
     option itself, even where it could be another's value (`--onwer --rely hunter2` takes `hunter2`; cl-rp1's 16). Its value
     is what's after `=` or `:`, or else the next word, unless that begins with a dash: `slices --note --relay hunter2` is kept as
     `slices --note --relay ***redacted: a relay address***`. Every other word is kept, so what people mistype can be seen. _(Amended at the build, A2 below.)_
   - **In a block,** each dalbo line is judged as a command of its own wherever it's kept, `cmd`'s own two fields and the
     run's `targetsTyped` among them. A git, `echo` or `cd` line goes by shape alone: dalbo has no parser for it, and a commit's
     message isn't a mistyped option. **Any other line** (`dablo slices --rely hunter2`) is judged as a dalbo command that
     wasn't read; **one that can't be split into words**, a quote left open, is `***redacted***` whole (cl-rp1's 15).

   **A word two rows match is named by the first** (2026-12-15, by the planner, at the reconciliation, row 1, C1):
   `ws://someone:a-secret@localhost:9/` is a relay address and a login in an address, and is
   `***redacted: a relay address***`, the table's first row; the whole word goes either way.

   **Best effort, and said so** in the README and the data page: a password typed as a stray word, with no shape to know
   it by, is kept. And two kinds of word are taken that aren't secrets, harmlessly: `npm:foo@1.2.3` and `mailto:a@b.c`, as
   logins with no scheme (cl-rp1's 21). Nor is a word judged by how random it looks: dalbo's own ids, hashes and commit ids would be taken. So
   Evolu's own secrets, random bytes in base64url with nothing to know them by, aren't caught; no command takes one.

   `***redacted***` replaces `<withheld>` in rows from now on; rows already written stay as they are. _(Amended at the
   build, A1 below.)_

   **The contract, clarified** (2026-12-15, by the planner, from cl-rv1's msg 113, 1, 3 and 4):
   - **Two pure functions in `recording/scrub.ts`.** `scrubWords(words, parts)`: a command line's words, and slice-012b's
     reading of them, each word's part (Design 5; 012b's reader gives one for a command read and one not), in; the words
     out. It's what judges by place, then by shape. `scrubText(text)`: free text in, by shape alone, out, for
     `invokedBecause` and `errorMessage`. A property test reaches the scrubbing through these two, and the row through the
     binary, read back by `facts export`.
   - **An unknown option's value with no shape** (`slices --rely hunter2`, `—relay hunter2`) is `***redacted***`: the
     scrubber can't say what it was.
   - **The word is one word, quoted as any word with spaces is** wherever words are joined into a line
     (`"***redacted: a relay address***"`), so the line splits back into the same words. Scrubbing it again leaves it as it is.

   **Amended at the build, 2026-12-15** (A1 to A6 devalbo's, A5 and A6 at the landing; C4 to C11 the planner's, from cl-rv1's msgs 133 to 148 and cl-vk7's 136 to 139, run
   over cl-vk7's steps at `6a67b74`):
   - **A1, the placeholder is `<withheld>`** (devalbo, to cl-rv1: "for 12a, if people are more used to seeing <withheld>
     than redacted message use that"): `<withheld>` where the scrubber can't say what it was, `<withheld: a relay
     address>` where it can, in place of `***redacted***` and `***redacted: …***` throughout. Rows already written and new
     ones read the same. One word, quoted where words are joined into a line, as the contract says.
   - **A2, a command dalbo couldn't read keeps its name, its option names and the values of its safe options, and
     nothing else** (devalbo, 2026-12-15, asked which: "name and option names - are we recording who sent it? that's going
     to be important for analytics"; taking slice-012b's retro proposals 1 and 2, cl-ops1 msg 115: "record only what's
     known safe"). The words that name a dalbo command are kept; each word that begins with a dash, or one a Mac has joined,
     is kept as typed, `--` among them, so a mistyped option's name is seen; the value of an option the named command marks
     `safe` (`--author`, `--owner`), after `=` or as the next word, is kept, so who ran it and for whom stay readable; every
     other word is `<withheld>`, a run of them one `<withheld>`. Nothing is judged by shape there: no stray word is kept to
     judge. `slices --onwer cl-vk7 --rely hunter2` is kept as `slices --onwer <withheld> --rely <withheld>`, and
     `slices --owner cl-vk7 --rely hunter2` as `slices --owner cl-vk7 --rely <withheld>`. A block's line that's no dalbo
     command (`dablo slices --rely hunter2`) keeps its option names alone: `<withheld> --rely <withheld>`. Who ran a
     command is its fact's author, and who asked it `askedByAgent`, on every row.
   - **A3, abbreviations:** Optique takes none (`slices --own` is refused, "Did you mean `--owner`?", tried 2026-12-15), so
     `--rel` is never `--relay`'s, and a line holding it is one dalbo couldn't read, A2's.
   - **C4, by place and by shape each judge the words as typed** (cl-rv1's B): what either takes is withheld, so a private
     key across words after `--relay` is taken from its `BEGIN` line to its `END` line, not its first word alone.
   - **C5, a placeholder is one word, with no quotes inside it** (cl-rv1's A): quotes are put only where words are joined
     into a line; scrubbing it again leaves it as it is.
   - **C6, scrubbed, then cut** (cl-rv1's C): the scrubbed line is kept to the field's length, never put in its place whole
     for being long. _(Replaced by A4.)_
   - **A4, a command over its most is refused, never cut** (devalbo, 2026-12-15, to cl-rv1, msg 139: "if commands are over
     8000 characters, let's throw an exception... caller should do some work"; "8000 is just a working number for now, but
     seems reasonable"; "the brand and the size should be coupled", msg 146). The most is the command's brand's,
     `commandFreeTextSchema`'s, read from it (its `maxLength`, or an accessor beside `freeText` in `dalbo-brands`), never
     a number of its own; a block's lines by `targetsFreeTextSchema`'s the same way. Settled from cl-rv1's five (msg 139):
     1. **Measured on the words as typed,** joined as the line is kept, before any scrub, so the caller can count.
     2. **Refused before it runs,** nothing done, `COMMAND_TOO_LONG`, its words naming the most and the length.
     3. **Its row is kept,** as A2's with C7: the command's names, its option names and an agent's name kept, the rest
        `<withheld>`, so it's seen that a long command was refused, and by whom.
     4. **A block:** `cmd`'s own line over its most is refused as any; and each of its lines, before any line runs.
     5. **A scrub that takes a line past its most** (a placeholder longer than the word it replaced): the line came in
        within it, so it isn't refused; it's kept as A2's with C7, never cut.

     A pending row written by an older dalbo, cut at 8,000 before this slice, is drained as it is, its quote closed
     (`e70ba70`).

   - **C9, cl-vk7's three readings of the amendment** (msg 136), each the design's: the reading carries whether the command
     was read, and A2 follows it; a block's dalbo line is read by Optique as it's kept, judged as read when Optique takes
     it and as A2's when it refuses it; and in words not read, a withheld option's value keeps its kind
     (`--relay <withheld: a relay address>`), from its place, with no judging by shape.
   - **C7, of A2: a safe value kept is an agent's name, and only that** (cl-rv1's msg 137, 1): `--because`, `--note`,
     `--name` and `--title` are marked `safe` but are free text, so in a command dalbo couldn't read their values are
     `<withheld>`. Kept: the value of a safe option whose value is an agent's name (`--author`, `--owner`, `--asked-by`),
     which is who ran it and for whom, devalbo's "who sent it". `slices --because "api_key=…" --rely x` is kept as `slices
     --because <withheld> --rely <withheld>`. _(Replaced by A5: the build checked which option, not the value, and kept a secret there.)_
   - **A5, at the landing: a value is kept in a command dalbo couldn't read only when it parses as its option's own value**
     (devalbo, 2026-12-15, of cl-rp1's landing finding 1, `--owner ws://u:p@h:9/` kept as typed: "are we saying we should
     parse these in as branded values? that seems like something that could have been designed in pretty easily"; "we
     should probably go back and rework this in to the slice"; in place of C7). The value after an option the named command
     marks `safe` is kept only when that option's own value parser, the branded schema Optique reads it with, takes it;
     else `<withheld>`. An option whose brand takes any text (`--note`, `--because`, `--title`, `--name`) is never kept so.
     One rule in place of C7's list. `slices --owner ws://u:p@h:9/ --rely x` is kept as `slices --owner <withheld> --rely
     <withheld>`; `slices --owner cl-vk7 --rely x` as `slices --owner cl-vk7 --rely <withheld>`. **Its limit, said in the
     README and the data page:** a secret that fits a brand, a lowercase password that parses as an agent's name, is kept.
     **Tested as a place:** for each option whose value can be kept, a token, a relay address with a login and an AWS key
     put at its value in a line not read, a unit test; and that place added to the leak property test (cl-rv1's).
     **C12, a value A5 keeps is judged by shape as well** (cl-vk7's msg 145, confirmed): a brand can take a secret
     (`--onto`'s branch name takes a GitHub token and an AWS key), and Design 1 judges by shape "anywhere in what goes
     through it", so a kept value goes through the shapes too.
   - **A6, at the landing: `password`, `passwd` and `passphrase` count at a name's end with no separator** (devalbo,
     2026-12-15, of cl-rp1's landing question 2, `PGPASSWORD=hunter2` kept: "Yes, same take-back"): `PGPASSWORD=`,
     `MYSQLPASSWD=` are named secrets, as `DB_PASSWORD=` is. `token` and `secret` don't, glued, since too many ordinary
     names end in them; they still count as a word or after a separator. A unit test of each, and the table's row says so.
   - **C8, `scrubWords`' second argument is slice-012b's reading itself,** `ReadWords`, the reader's list of each word
     and its part, as built at `51e4fad` (cl-rv1's msg 137, 2).
   - **C10, of A2: a word kept as an option's name has an option name's form** (cl-vk7's msg 137, from cl-rv1's V2): one
     or two dashes (or a Mac's joined dash), then a letter, then letters, digits and dashes, with its value after `=` judged
     apart; `--` alone too. Any other word beginning with a dash, a key's armor (`-----BEGIN`, `KEY-----`) or a dashed word
     with a space in it, is `<withheld>`.
   - **C11, cl-vk7's three readings of A4** (msg 139), each the design's: when A2's line is itself past the most, it's kept
     as its program, its command's name and `<withheld>`; `resolvedToCommand` past its most takes the same A2 line as
     `commandTyped`; and `invokedBecause` and `errorMessage` are free text, not a command's words, so A4 doesn't reach
     them: each came in within its most (`--because` refused past 4,000 by its brand), and is scrubbed, then cut to it,
     the cut taking only what the scrub added.
   - **The kinds' words** (cl-rv1's D): `a relay address`, `a login` (both login rows), `a private key`, `a token`, `a named
     secret`.

2. **Only the record of the command is scrubbed.** A note is also a fact of its own (`sliceStateSet`'s), kept as its writer
   wrote it, and so is a commit's message in git: a secret put there is there still. `--keep-output`'s file, on this
   machine alone, is what was printed, byte for byte, as now.
3. **Two halves, as usual, since it's security** (devalbo: "since 12a is for security, we should do that with the 2
   halves"). cl-vk7 the implementation, cl-rv1 the verification, its leak property test and its own list of secrets written
   before it reads the build, the property tests its and not the build's steps (cl-rp1's 19); cl-albo1 the reconciliation.
4. **Looked for again before the JSON store is added, and kept out after.** Until this lands, rows are kept the old way, and
   `facts copy` would carry them into the JSON store. So:
   - **Just before a JSON store is added to the shared store:** `bin/scrubCheck.ts` runs the scrubber, its judging in `src/`
     where the unit tests reach it, over an export of the shared store, every row of it, and over the pending file and any
     `.draining-` file beside it. It says how many rows it read, by kind and by file, so an empty read can't pass for a clean
     one, and which rows it would change, never what's in them (cl-rp1's 23). cl-ops1 gives devalbo the block. **Anything
     found, the JSON store isn't added,** and devalbo decides.
     **Its use, clarified** (2026-12-15, by the planner, from cl-rv1's msg 113, 2): `node packages/dalbo/bin/scrubCheck.ts
     <export zip> [--pending <file>]…`, every path given, nothing looked up, so it reads no store and asks git nothing. It
     exits 0 when it read rows and would change none, 1 when it would change any, and 2 when it read no row at all or was
     given what it can't read, so an empty read never passes.
     **Messages, and any text file, by `--text`** (2026-12-15, by the planner, from cl-vk7's msg 127): `[--text <file>…]`,
     a third kind of path, each file judged whole by `scrubText`, by shape alone, as a message is free text, with no words
     and no parts. Counted by file, as the rest, and a change said by file and line, never what's in it. Done when 2's run
     gives every `by-*/msg-*.md` on `records`; the gate's run before a JSON store gives none. One tool, one count, one exit
     rule, so not a run of its own. What Done when 2 lets change (`--relay`'s value, slice-012a's own examples) is read
     from the run's kept output at the review; the check doesn't know it.
     **An empty read, by what was given** (2026-12-15, by the planner, from cl-rv1's msg 123, the reconciliation's C3):
     the export must hold a row, so an export with none exits 2 whatever else is given; each `--text` file must hold a line,
     since a message never is empty, so an empty one exits 2, named, as a file that can't be read is; a `--pending` file
     may be empty, as a pending file most often is, and counts 0. So a glob that matched the wrong files can't pass as
     clean, and the gate's run, with no `--text`, is as it was.
   - **After it, a pending row is scrubbed as it's drained** when its `missing` is null: it's in no store yet, so it has no id
     to change. A worktree whose dalbo hasn't this slice still writes rows the old way into the same pending file (cl-rp1's
     17). A row already in some stores is never changed, in place or as it drains, since it would get a new id in one
     store and not another.
5. **Over one reading of the words,** slice-012b's, which this relies on to know whose value a word is. Nothing
   here reads a command line again.

## Implementation steps

0. **A file at its limit is split first, in a commit of its own** (cl-rp1's landing review of slice-003a3, 2, through
   cl-ops1 msg 92): at `main` `e0763d2`, `planFile.ts` (299 lines), `sliceCli.ts` (298) and `init.ts` (291) are at the lint's 300. Whichever this slice adds to is split by subject before it grows; what's split, and why there, in "What went
   differently". Folders are held by the size slice's ratchet, item 87, not by hand here (devalbo, 2026-12-15).
   **And `tests/integration/` is regrouped before it grows** (amended 2026-12-15, devalbo, asked cl-rv1's msg 130 question,
   "Regroup first, in 012a"): the verification's `scrubbed/` would take it from 22 entries to 23, past slice-017's row of 22.
   So its four steps files (`steps.ts`, `storeSteps.ts`, `storeVersionSteps.ts`, `jsonStoreSteps.ts`) move into
   `tests/integration/steps/`, a commit of its own by cl-rv1, whose tests they are, before `scrubbed/` is merged: 22 to
   19, then 20. Once slice-017 is on `main`, the merge that brings it lowers that folder's row to its count, the shrink
   kept.
1. The scrubber (Design 1), every field it names through it.
2. `bin/scrubCheck.ts` (Design 4), and its run over the store and the messages.
3. The docs review, the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

New: a mistyped `--relay` refused, and its row read. Every scenario there now passes unchanged.

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

The recording's own cost, `DALBO_TIMINGS=1` before and after, within slice-013a's Design 24 (10 ms); nothing else changes.

## Verification record

One row per step: its commit, what was run, what came back.

| Step | Commit | Verified by | Came back |
| ---- | ------ | ----------- | --------- |

## What went differently from the plan, and why

Filled in as the work goes: a requirement realized or a shortcoming discovered, why, and what was
learned. Never the plan rewritten.

## Closeout

Filled in when the slice ends, landed or not, and committed as the branch's last commit: each
"Done when" criterion ticked against its proof (or finished, or moved to a named follow-up), the
branch and its commits, the final `pnpm check`, the validation, changes from the plan, the merge,
the landing, every fact about the slice from the store, the docs review, and what's left (which
becomes subslices).

## Retro

Written at the closeout: what went well, what didn't, and what to do differently next time.

## Review

The reviewers' reports, their answers, the last round, and the maintainer's answer to each finding
(a fix, an amendment or a follow-up subslice), verbatim and dated, as
[the reviewers' briefs](../review-briefs.md) have them. A slice not reviewed on its own says so
here, and where its work was reviewed (with its parent, say).

## The story so far

- **2026-12-14:** Drafted by cl-albo1 from the review.
- **2026-12-14:** devalbo's interview: after slice-003a3; the secret fix split out, this slice; item 94 and `--help` in
  the second. No raw text kept; a scrubber, best effort (Design 1).
- **2026-12-14:** On `main` before the shared store has a JSON store (devalbo). cl-rp1's review asked (cl-albo1 msg 293).
- **2026-12-14:** cl-rp1's round 1 (msg 69, `reviews/design/by-cl-rp1.md`): the approach right, not approved, 1 to 6 to settle.
  All 13 taken in: Designs 1, 2, 5 and 7 as they were then numbered, Done when. Its 1 was cl-albo1's mistake: Design 2 said the trace couldn't be
  read, from the names the package exports, not from trying it.
- **2026-12-14:** Two halves, devalbo's answer (Design 3).
- **2026-12-14:** Cut by subject: the one reading and the marks' walk go to slice-012b, built first.
- **2026-12-14:** cl-rp1's rounds 2 and 3 (msgs 70, 71): approved once 14 to 17 and 25 are in; written in, and 18 to 23.
  18 is slice-012b's now; 24, the head's `slice-NNN`, is the template's: `slice start` fills it.
- **2026-12-14:** **Approved** by devalbo, interviewed by cl-ops1 at their asking (cl-ops1 msg 89); cl-rp1's 14 to 17 and 25 in.
- **2026-12-15:** a step 0 added by the slice owner: a file at its limit split first, folders left to item 87's ratchet (cl-rp1's finding 2 on slice-003a3, cl-ops1 msg 92).
- **2026-12-15:** **Started** by devalbo on `main` at `e0763d2` (`--onto main`, slice-012 having no branch): `slice-012a-secret-scrubber` at `b2b9a27`; `.verification` (cl-rv1) and `.reconciliation` (cl-albo1) started from it, `.implementation` cl-vk7's after slice-012b. cl-rv1's verification plan handed off at `96808a8` (its msg 113), from the design alone. **Clarified by the planner** (cl-albo1 msg 334, from its four questions): `scrubWords` and `scrubText` (Design 1), an unknown option's value `***redacted***`, the word quoted as one word, and `bin/scrubCheck.ts`'s use and exit codes (Design 4).
- **2026-12-15:** **Reconciled** by cl-albo1 at `14ea2bb` (`slices/slice-012a/reconciliation.md`), every row matched in one
  round: G1, a word two kinds match (C1, Design 1), and M1, the catalog said once (C2, Done when 3). **Approved,** each by the
  other's author, at `14ea2bb`: the implementation by cl-rv1 (msg 124, its findings 1, 3 and 4 settled by cl-vk7 at
  `e26f3ad`), the verification by cl-vk7 (msg 130, three riding). C3, an empty read with `--text` (Design 4), from cl-rv1's
  msg 123, after.
- **2026-12-15:** **Built** by cl-vk7, handed off at `9c89e90`; **checked** by cl-rv1's V1 to V10; **reconciled**, the second
  part, at `b95d378`, `main` merged after slice-017 and `tests/integration`'s row lowered to 20 (`07697d0`, `pnpm check
  --force` passing); **signed off** by cl-rv1 at `eb7689b`, Done when 2 naming A2's case (`f6167c4`); merged into this
  branch at `faead8f`; each Done when ticked against its proof, and **handed off** for `main` by cl-albo1.
- **Next:** built after slice-003a3 and slice-012b, by its three purpose subslices; back to devalbo if 012b's reader changes
  what Design 5 relies on.
