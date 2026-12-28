# What's said about a row

Labels, blocks, settling and references: a few plain statements that can be made about any row.

Part of [the data](README.md), which has the rules, the fixed lists and the types.

devalbo, 2026-12-13, of a table for findings with the words as its kinds: "that table is arrogant and impacts evolvability". It took it that dalbo knows what people will
notice. So what's noticed is [somebody's words](sliks.md), kept as they are, and what they're taken to be is said beside them, by anybody, later or at once.

Followed through in a use case: [noting something in passing](../use-cases/noting-something.md).

- **`rowLabelled`:** somebody says this row is a nit, a smell, a decision. As many as are true, and two people may disagree.
- **`rowBlocked`:** this row can't go on, or land, until that one is done.
- **`rowUnblocked`:** that turned out not to be so, or stopped being so.
- **`rowSettled`:** it's been dealt with. The latest stands.
- **`referenceAttached`:** something to look at.

```mermaid
erDiagram
  slikHighlighted ||--o{ rowLabelled : "called a nit, a smell"
  sliceAdded ||--o{ rowBlocked : "waits on"
  slikHighlighted ||--o{ rowBlocked : "blocks"
  rowBlocked ||--o| rowUnblocked : "lifted"
  slikHighlighted ||--o{ rowSettled : "settled"
  slikHighlighted ||--o{ referenceAttached : "backed by"
  rowLabelled {
    RowKind aboutKind
    RowId aboutId
    Label label "one of the list"
    Blob labelsBlob "the list, as it defined the label then"
    LabelledAtEntry labelledAtEntry "yes when the writer called it that from the outset"
    BecauseFreeText labelledBecause "or none"
  }
  rowBlocked {
    RowKind blockedKind
    RowId blockedId
    RowKind blockedByKind
    RowId blockedById
    BecauseFreeText blockedBecause "or none"
  }
  rowUnblocked {
    BlockId blockId
    BecauseFreeText unblockedBecause
  }
  rowSettled {
    RowKind aboutKind
    RowId aboutId
    SettledHow settledHow
    Commit fixedInCommit "or none, set when fixed"
    SliceId movedToSliceId "or none, set when moved"
    RowId duplicatesId "or none, set when a duplicate"
    BecauseFreeText settledBecause "or none, always when dropped or accepted"
  }
  referenceAttached {
    RowKind aboutKind
    RowId aboutId
    DocLocation referenceLocation
    Blob referenceBlob "or none"
    ReferenceFreeText referenceSaysWhat
  }
```

The lines drawn are the usual ones: each of these may be about any kind of row.

## The labels

"i am OK with constraining labels to a pre-defined list" (devalbo, 2026-12-13). The list is a file in the repo, `dalbo/labels.json`, named here until it's designed, and dalbo ships
this one. A label not in it is refused, with those that are. A word added is a line in that file, and no table changes.

| Label                                                                                   | It means                                                                                                                                                                                                                         | Expects an answer | Blocks, at entry |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | ---------------- |
| `observation`                                                                           | something noticed                                                                                                                                                                                                                | no                | no               |
| `comment`                                                                               | words on another row                                                                                                                                                                                                             | no                | no               |
| `decision`                                                                              | an answer that settles something                                                                                                                                                                                                 | no                | no               |
| `status`                                                                                | what an agent is doing or waiting on, in its own words; the latest of each agent stands                                                                                                                                          | no                | no               |
| `belief`                                                                                | what an agent takes to be true, for others to see                                                                                                                                                                                | no                | no               |
| `low-risk`, `medium-risk`, `high-risk`                                                  | how risky a merge, or any work, reads to this reader; anybody's, each signed, so readings can be set side by side (devalbo, 2026-12-13: "differing risk observations based on agent will be interesting future analysis"; "yes") | no                | no               |
| `picked-up`, `landed`, `folded-into-another-slice`, `parked`, `waiting-on-a-dependency` | why a slice moved, read from words: a migrated note's, as `StateReason` says for rows written new (cl-rp1's D)                                                                                                                   | no                | no               |
| `request`                                                                               | a message that asks something of whoever it's to; put on as it's written, so one without it is owed no answer (slice-012)                                                                                                        | yes               | no               |
| `finding`                                                                               | something noticed that its slice has to answer, of no kind below                                                                                                                                                                 | yes               | no               |
| `nit`                                                                                   | small, about something there already                                                                                                                                                                                             | yes               | no               |
| `smell`, and `process-smell`, `code-smell`, `brittleness-smell`                         | a source of friction to come                                                                                                                                                                                                     | yes               | no               |
| `hole`                                                                                  | something the code does that no test holds                                                                                                                                                                                       | yes               | no               |
| `gap`                                                                                   | one plan has what the other lacks                                                                                                                                                                                                | yes               | yes              |
| `mismatch`                                                                              | two plans read one line differently                                                                                                                                                                                              | yes               | yes              |
| `wish`                                                                                  | a feature asked for, or a fix: something somebody wants to be so                                                                                                                                                                 | yes               | no               |
| `upstream-issue`                                                                        | a fault in something depended on                                                                                                                                                                                                 | yes               | no               |
| `migrated`                                                                              | a row a migration rewrote from an older one, its because naming the old row and the migration (slice-012c, R8)                                                                                                                   | no                | no               |
| `accepted`                                                                              | a receiver takes the message's task or premise                                                                                                                                                                                   | no                | no               |
| `declined`                                                                              | a receiver won't take the message's task or premise, and says why                                                                                                                                                                | no                | no               |
| `questioned`                                                                            | something in the message is unclear to its receiver                                                                                                                                                                              | no                | no               |

- **A command is a label with its bookkeeping done:** `dalbo nit "<words>"` writes the slik, its highlight about the slice, and the label, with `labelledAtEntry` yes. A label somebody
  adds later has it no. So what was entered as a nit can be told from what was later judged one.
- **One thing may have several labels,** a hole that's also a smell. A nit about a smell is another highlight, about the first. If settling one settles the other, it's one thing with two
  labels; if not, it's two.
- **A label that comes to need fields of its own gets a table then,** designed from the real ones there are.

### A label's rules

Each label's definition holds four rules beside what it means, checked wherever a `rowLabelled` is written, not in one command alone (slice-012c, Design 1a; devalbo in
`schema-review.md`: "Approve the four fields"):

- **`on`:** the kinds of row it may be on, or `any`. A label on another kind is refused, `LABEL_NOT_HERE`.
- **`by`:** who may give it: `anyone`, or `addressee`, an agent the message it's on is to. Anyone else is refused, `LABEL_NOT_YOURS`.
- **`because`:** `none`, `optional` or `needed`. One needed and missing is refused, `REASON_NEEDED`; one given where none is taken, `REASON_NOT_TAKEN`, never dropped silently. `label` takes it as `--reason "<why>"`; its `--because` is the run's, as every command's (slice-012c, R10).
- **`stands`:** `each`, every row of it standing; `latest-per-agent`, each agent's latest the one that stands; or `once-per-agent`, each agent's one, a second refused (slice-012c, R11).

`on` and `because` are held by every store at every write and every keep, an import's too, its zip refused `IMPORT_INVALID` naming the row (M5); `by`, and a label said already (`ALREADY_SAID`: any of its group already, for `once-per-agent`; the same label and because as the agent's
standing, for `latest-per-agent`; or among its labels on the row, for `each`), by the command that writes it, since they need the store's rows. Every label before slice-012c's is `on: any`, `by: anyone`, `because: optional` and
`stands: each`, but `status`, whose latest of each agent stands; a repo's own label dalbo doesn't define takes those too. `migrated`'s
because is `needed`: `<old kind> <old id>, rewritten by <migration>`, put on each row a migration writes in place of
an older one, signed by its runner, at the row's own time (devalbo, 2026-12-20: "A `migrated` label").

**A receiver's response to a message** is one of three labels on its `slikWritten`, signed by the agent giving it, so it's per agent with no new fact (devalbo, 2026-12-20, asked which
set: "accepted / declined / questioned"): `accepted`, taking its task or premise, no because; `declined`, won't, its because needed; `questioned`, something's unclear, its because
optional. Each is `by: addressee` and `stands: once-per-agent`, the three one group: never taken off, an agent's one response where it stands (its first, where a store holds two from before R11: C1), and a second, any of the three, refused `ALREADY_SAID`, naming the one given; a change of mind is a new message re it, saying why (R11: devalbo, 2026-12-20, "One response, change by message"). Seen is a `slikSeen`, and
the work's progress is its slice's state, never a message's label.

### A label is a reading

"the words should be able to lead to those labels anyway, at least if the reader is aware of the author's mental model/classification system" (devalbo, 2026-12-13). So a label
adds nothing the words didn't have. It's what a reader took them to be, kept so it needn't be read out of them each time:

- **The list is the mental model, written down.** Its definitions are what let another reader, a person or a clanker, come to the label its writer meant.
- **The writer's own label is the best evidence** of what they meant, which is why `labelledAtEntry` is kept. Everyone else's is a reading, signed by the reader.
- **`labelsBlob` says which definitions it was read by.** When one changes, what was read by the old one can be found and read again: the words are still there.
- **Two readers who differ show something:** the words were unclear, or the definition is. Either is worth looking at.

### The short way and the full way

"there should be a "fully qualified" type of command that would be duplicative with a nit command, but that's OK since a well organized/tested program should help us express
ourselves efficiently and effectively" (devalbo, 2026-12-13). Every short command stands for a full one, and the two write the same rows, held by a test for each:

```text
dalbo nit "the backup note says secrets"
dalbo slik "the backup note says secrets" --to nobody --about slice-003a2c --label nit
```

Either writes, all or none: a `slikWritten`, by its author, to nobody; a `slikHighlighted`, the whole of it, about that slice; and a `rowLabelled`, `nit`, at entry. A short command's help gives its
full form.

### Whether a word means one thing

"if everyone uses nit similarly, that means nit has a common definition, or at least usage... if not, maybe more discussion in the group is warranted" (devalbo, 2026-12-13). It can be
read off the rows: how often a reader's label agrees with its writer's, by label and by pair of people; how long each label's rows stay open; and how often one is blocked on
after all. A label people use differently is itself an observation, and its definition the thing to talk about.

### How the list grows

"a new label, or the desire for a new label, then becomes its own observation/wish" (devalbo, 2026-12-13). The list grows by the means it describes:

1. **No label fits.** The words are kept as an `observation`, so nothing waits on the list, and a `wish` says which label was wanted, about that highlight.
2. **The wishes are the case for it.** Several for one label, each about real words, are the examples its definition is written from. One alone may be an odd case.
3. **It's decided,** as any wish is: the label and its definition added, the wish settled `fixed`; or dropped, with why.
4. **The words that asked for it are read again,** and labelled.

A refused label says so, and how to wish for it: `dalbo wish "a label for <what>" --about <reference>`.

## What's open

**A finding isn't a table, it's a view:** any row with a label that expects an answer, and no `rowSettled`. One that blocks nothing is mended before the land too; a [leftover](../concepts.md#leftover) has devalbo's words.

**Blocking is one thing, for slices and for findings.** A slice waits on another slice, or on a nit that turned out to matter: the same row. It's lifted when what blocks is done,
a slice landed or a finding settled, which is worked out, or by a `rowUnblocked` when it was wrong. A circle is refused, with the circle named. A slice that's blocked isn't handed off
to land.
