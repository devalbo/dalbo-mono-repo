# Migrating the boxes

How the hand-written message boxes became rows, slice-012f. **Not a dalbo command** (its contract's answer 32): a
script, `packages/dalbo/scripts/migrate-boxes/`, run for one sitting and then removed at the slice's wrap-up (answers
51, 72). **Status: retired.** The sitting ran on 2026-12-22 at `records`' `63a1782e`, and the script was removed at
slice-012f's part 12. What was migrated is kept on `records`: each author's report and its page, in
`docs/dalbo/system-of-record/sliks/migration/`, and the sitting's story in the slice's `landing.md`. Nothing was
unmapped, so there's no `accepted.json`. This page says what the script did, as the record of it; nothing here is run
again.

## What it does

It reads one author's box at a named `records` commit (`Code.filesAt`, nothing checked out) and writes that author's
rows, each written only where its key isn't there already, never by fact id (answer 47):

- **a message** by writer and number, from `msg-<N>.md`: its time, `to`, and text;
- **a relation** by its message, word and target, from the header's `re`, `after`, `adds`, `supersedes` and the rest,
  a `;` clause beginning with one of those words among them (answer 74); any other `;` clause is a note, kept in the
  report's `header` line;
- **a seen** by message and reader, from the box's `inbox.md`.

A relation or read whose target isn't there yet is `waiting`, written by the author's next run, so the sitting is two
rounds of the five authors, then devalbo's run, which writes reads alone, at the run's time.

## How it's run

From the main checkout, `DALBO_CLANKER` the author's (unset for devalbo's run):

```sh
node packages/dalbo/scripts/migrate-boxes/bin.ts --commit <hash> --author <agent> --stage <folder>
node packages/dalbo/scripts/migrate-boxes/bin.ts --gate --author <agent> --stage <folder>
```

- **`--stage <folder>`** (answer 68) writes no store: the rows a run would write go to `<folder>/<author>.rows.jsonl`,
  one a line by key, with no fact id, its report beside it; the folder's other staged rows stand for what's already
  there. Every rehearsal is a staging, read by the spot checks and devalbo's acceptance before any store is written.
- **Without `--stage`** it writes the store: the sitting, at the last staging's commit, in the same order.
- **`--relay <address>`** is the address its guard probes, `DALBO_RELAY`'s when left out.

What a run prints: a line a box with its counts, then where its rows and report went. Its record, in `usage`, is
`scripts migrate-boxes`, its words as typed (answer 63).

## Its refusals, in order, each before anything is written

`CLANKER_REQUIRED` and `AGENT_NOT_YOU`; `ROOT_NOT_FOUND`; `MIGRATION_STORE_UNSAFE` (a relay answering at the address,
or a JSON root outside the folder its store was chosen from); `COMMIT_UNKNOWN`; then over the whole run `NUMBER_TWICE`
(two files, one number) and `MESSAGE_DIFFERS` (a message already in the store that differs from its file, naming the
fields: time, `to`, text, relations), each naming every one.

## What can't be mapped is kept whole

A header the grammar can't read, an inbox line no rule places, and a rendered header no reason covers aren't refused
and aren't guessed: each is an `unmapped` line in the report, its text byte for byte and the refusal it stands in for
(answer 67). devalbo accepts each by name in `sliks/migration/accepted.json`, `[{ path, line, because }]`, or the gate
fails.

## The report

`<author>.jsonl`, each run appended from its `run` line, and its page `<author>.md`, the last run's; in the staged
folder for a staging, under `sliks/migration/` in the JSON root for the sitting. Its lines: `run`, `counts`, `header`
(a header kept whole, a note no field holds), `placed` (a time placed by a rule), `listed` (with `forTheRecord`),
`waiting` (the target waited on), `difference` (with its reason), `unmapped`. The counts hold three identities:

- files = rows + listed (`header-unread`, `not-a-message`, an `unmapped` header);
- relations named = relation rows + listed (`target-not-found`, `no-box-here`) + waiting;
- inbox lines = lines seen + the lines listed for their fate (`not-to-me`, `reads-nothing`,
  `no-box-here`, `target-not-found`, an `unmapped` line). Every line but a heading or a blank one is counted; prose is
  `reads-nothing`.

**The rules a time is placed by,** for an inbox line with no whole time: `window` (`17:3x`, its first minute),
`window-after-line-before`, `day` (a date alone, its first minute), `day-after-line-before`, `about` (`about 03:58`).

**A difference's reason** is from a closed list: `header-rewrapped`, `relation-word-stored`, `targets-spelled-out`,
`header-note-in-report`, `superseded-by-added`, `to-in-byte-order`, `relations-in-row-order`, `whitespace`. Each
message is rendered back from the rows and compared: the body byte for byte, the header field by field (answer 41).

## The gate

`--gate --stage <folder>` reads each author's last run, the folder's reports before the sitting and the store's too
after it, and holds eight conditions: every author reported, one commit, the counts hold, nothing waiting, every
difference's reason on the list, every header read, `unmapped-accepted`, and `rows-as-staged` (the rows written are
exactly the staged ones, by key and field; before the sitting, `held: rows-as-staged, nothing written yet`). A pass is a
line a condition; a failure is `MIGRATION_GATE_FAILED`, a line each, naming the author and the report's line. **The
switch-over goes on only on the `--stage` gate** (answer 73).
