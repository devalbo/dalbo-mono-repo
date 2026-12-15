# slice-NNN: the command catalog: every command defined once, as data

Branch `slice-NNN-<short>`. Built by cl-vk7, signing as `cl-vk7`. Decided by devalbo.

Affects: `packages/dalbo`: a catalog, then recording, commands and cli; the guide's commands page.

**State: approved by devalbo, 2026-12-14 (slice-016's Interview), and by cl-rp1 (msg 73); built after slice-012a.**

## Why this slice

A command is written out five times: in the parser, the hand-written `USAGE`, the handlers' names, the guide's tree, and the
contracts (item 49). Each can say something the others don't, and `--help` has no words to show. slice-012 is about to add
`sliks`, `poll`, `inbox` and `status`, so the catalog comes first. Backlog items 49 and 10, and 46's single place for words.

## Interview

| When       | Asked                                                                                              | Answered, in their words                                                                                                                                                                                    | Leads to              |
| ---------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| 2026-12-11 | (item 49)                                                                                          | "do we have a data structure that holds all commands, subcommands, and associated docs? i feel like that can be defined at a "semantic" level, which then gets coupled to documentatino and implementation" | Designs 1 to 3        |
| 2026-12-14 | Where does `--help` come from?                                                                     | "the help should really come from the command catalog, anyway"                                                                                                                                              | Design 4              |
| 2026-12-14 | Before slice-012?                                                                                  | "i am fine with catalog taking priority"                                                                                                                                                                    | the roadmap           |
| 2026-12-14 | Commands not built yet, too?                                                                       | "All commands, with status (Recommended)"                                                                                                                                                                   | Design 1              |
| 2026-12-14 | A TypeScript file, or JSON?                                                                        | "i think it's just data... what other data focused options might there be?"                                                                                                                                 | Design 2              |
| 2026-12-14 | How much of the guide's page is made from it?                                                      | "i think of the catalog like the source of truth for the command API, ideally all in a single unit of defnition"                                                                                            | Designs 1 and 5       |
| 2026-12-14 | Renaming, with the old word retired by dalbo?                                                      | "no, the catalog maintainers have to handle that part so that deprecation should be a documentation concern in the catalog"                                                                                 | Design 6              |
| 2026-12-14 | JSON, and split in two: the catalog with the code and help on it, then the guide's page?           | "yes, JSON and split it that way; there should be a zod schema backing the catalog structure"                                                                                                               | Designs 2 and 8       |
| 2026-12-14 | Ids for options too, like commands?                                                                | "Yes, ids for options too (Recommended)"                                                                                                                                                                    | Design 6              |
| 2026-12-14 | A command named between slices waits on `records`, then goes into the catalog with the next slice? | "Yes (Recommended)"                                                                                                                                                                                         | slice-016b's Design 5 |
| 2026-12-14 | Approve slice-016, 016a and 016b, after slice-012a, no halves?                                     | "Approve all three (Recommended)"                                                                                                                                                                           | approved              |

## Goal

One file says what every dalbo command is. The parser's words, `--help`, `dalbo help` and the guide's commands page all come
from it, and a check fails when the code and the catalog differ.

## Done when

- [ ] Every command and option in the guide's tree on the day is in the catalog, with its status: a list of what was moved, none left out.
- [ ] The catalog is valid by its schema, and one that isn't is refused, saying where: tests.
- [ ] Every command marked built has a parser and a handler that take its options and no other, and each the code has is in the catalog: a test over both.
- [ ] No command's or option's word is spelled in `src/` outside what's made from the catalog: a check.
- [ ] `--help` on every command and group, and `dalbo help`, from the catalog: scenarios.
- [ ] The guide's commands page is what the catalog renders: a check.
- [ ] Reviewed by cl-rv1 at its head and approved; `pnpm check` passes, coverage 100%.

## Design and contracts

1. **One file, the whole command API** (devalbo: "the source of truth for the command API, ideally all in a single unit"). Each
   command and group: **its id,** given once and never changed, and its words; what it does, in a line, and as much more as using it needs; its arguments and options,
   each with its kind of value, whether it's needed, whether its value may be kept (`safe` or `withheld`, the marks' of slice-013a)
   and its line; what it reads and writes; the codes it refuses with; its concept; its contract; **where it stands,** `built`,
   `designed`, `named` or `archive` (the archive's dalbo has it), with the slice or item that brings it and, for one built that
   isn't yet as it's described, how it differs; and **how it's done by hand,** for one that isn't built, where `/dalbo` finds how
   (cl-rp1's 5: 38 of the tree's lines carry both). "On a branch" goes: a branch's catalog says what's built there. An option many commands take is defined once and named by each.
2. **JSON, backed by a zod schema** (devalbo: "i think it's just data", then "yes, JSON ... there should be a zod schema backing
   the catalog structure"). `packages/dalbo/catalog/commands.json`. **The zod schema is the source of its shape:** every type
   of it in the code is inferred from the schema, its strings branded and its statuses, marks and kinds of value literal types;
   the file is parsed through it wherever it's read, and refused whole, saying where, when it isn't valid. What a shape can't
   say is in the schema's refinements: a word used once among its siblings, an option that's named being there, a concept
   and a contract given for a built command, a slice or an item for one that isn't built. The JSON Schema, for an editor, is
   made from the zod schema, never written. No new dependency, and a browser can read it. Longer text is a list of
   lines, since JSON has none of several lines.

   Looked at and left, 2026-12-14:
   - **YAML or TOML:** easier to write by hand, above all text; each needs a parser added, and YAML reads some plain words as
     something else.
   - **CUE or Pkl:** data with its own checks built in; a language and a tool to learn and install, for what zod does here.
   - **The OpenCLI specification:** JSON or YAML describing a command line, as OpenAPI does an HTTP one. The nearest in aim, but a
     draft whose versions its own sources disagree on. Its words are worth borrowing, and an export to it is easy later.
   - **Usage (jdx):** a KDL file that makes help, docs and completions, with a tool of its own. It would replace Optique's part.

3. **The code's words come from it.** A small module of constants, literal types, made from the catalog and held to it by a check;
   the parser, the handlers and the commands dalbo suggests import them, so a word that isn't in the catalog doesn't compile.
   What a value is (a slice's id, a port) stays a zod schema in the code; the catalog names its kind.
4. **Help is the catalog's words, laid out by Optique.** The help text is plain strings in
   the JSON (devalbo: "help should just be strings in the json though, right?"): no markup, no template, nothing worked out.
   The usage line and the columns aren't stored, since Optique makes them from the parser. Each parser's description is the catalog's line, so `--help` is
   Optique's page. `dalbo help` is the built commands, rendered from the catalog, and `USAGE` goes.
5. **The guide's commands page is rendered from it, whole.** What isn't the API, why a thing is so and who said it, moves to the concept
   it's about. Since the catalog is on `main`, a command named goes into it with the next slice's docs, as a backlog item does.
6. **Each command and each option has an id, as items 46 and 49 have it** ("history reads the same across a rename"; cl-rp1's 1). A run records
   the id it resolved to, as `commandName`: a run typed `ping` is recorded as `poll`'s, and `usage` counts a renamed command once.
   The id is the command's first word, so today's rows read the same; it's never changed, while its word may be. An option's id is its
   word without its dashes (`state`), so a renamed option's runs read the same too (devalbo: "Yes, ids for options too").
7. **Deprecation is words in the catalog, not machinery** (devalbo: "deprecation should be a documentation concern in the catalog").
   A command may list other words it answers to, each with a note, as `ping`: "poll's old name, being retired". Optique's
   `aliases` reads them; help and the guide show the note; whoever keeps the catalog decides when one goes.
8. **What's kept of a run:** `commandName` is the id (Design 6); `catalogBlob` is the catalog file's git blob, worked out without git
   (`gitBlobOf`) and made a constant with the others, so an old row's catalog can be found in git (cl-rp1's 7).

9. **Two subslices,** each landing whole:
   - **slice-016a, the catalog, the code on it, and help:** Designs 1 to 4 and 6 to 8, with the built commands in the catalog (steps 1 to 3).
   - **slice-016b, the guide's page from the catalog:** Design 5, with every command not built yet (steps 4 and 5). Until it lands, the guide's
     page is kept by hand as now.

## Implementation steps

1. The schema, and the catalog with the built commands in it.
2. The constants, and the parser, handlers and suggestions on them; the check both ways.
3. `--help` and `dalbo help`; `USAGE` gone.
4. The commands not built, from the guide's tree.
5. The guide's page rendered, its other prose moved to the concepts.
6. The docs review, the closeout.

## Validation

### 1. Automated

`pnpm check`: typecheck, lint, format, coverage at 100%, every package.

### 2. The scenarios

The slice's commands, case by case, as scenarios in [their contracts](../features/README.md): the
tags this slice adds or changes (`@START-07`), and what each shows. `pnpm check` runs them.

Running them by hand is never required, and allowed (devalbo, 2026-12-10: "Never required,
allowed"): a reader pastes a scenario's commands and reads each `Then` under them, in a store of
its own (`DALBO_STORE_DIR`), with `DALBO_AUTHOR` set and `DALBO_STORE` unset, and, when git is touched, a scratch clone, so the real repo and store
get none of its facts or branches.

## Timings

dalbo's load, before and after reading the catalog, within slice-013a's Design 24 (150 ms).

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

- **2026-12-14:** Added by devalbo, `7MNYo4E-`. Interviewed and drafted by cl-albo1.
- **2026-12-14:** JSON, its zod schema the source, and the split, agreed by devalbo.
- **2026-12-14:** slice-016a (`fvugEBW9`) and slice-016b (`pi0mPF83`) added, a plan each, no halves ("yes").
- **2026-12-14:** **Approved**, all three, by devalbo, interviewed by cl-albo1; option ids added.
- **Next:** 016a's `slice start` once slice-012a lands.
