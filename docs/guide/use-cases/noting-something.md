# Noting something in passing

You're in the middle of something, and notice something else. You want it kept, and to get back to what you were doing.

**Designed, not built** (slice-003a2a's rows, slice-012's `slik`). Worked out with devalbo, 2026-12-13, who asked for it to be written up "as a use case for future
documentation/reference". The example is a real one, from slice-003a2c's checks; the ids are made up.

**What it should cost you:** one line. Everything dalbo can work out, it doesn't ask.

## 1. Somebody notices

cl-rv1, checking slice-003a2c, sees that a list of backups says they hold "facts" where the design says "secrets". It's small, and it isn't what cl-rv1 is there for.

```text
$ dalbo nit "the backup list says facts, the design says secrets"
dalbo: noted on slice-003a2c, as a nit: H1
```

dalbo worked out the slice from the branch, who from the session, and when. It wrote three rows, all or none:

| Row                  | What it says                                                         |
| -------------------- | -------------------------------------------------------------------- |
| `slikWritten` S1     | cl-rv1's words, as typed, to nobody                                  |
| `slikHighlighted` H1 | all of S1, about slice-003a2c                                        |
| `rowLabelled` L1     | H1 is a `nit`, said at entry, by the labels as they're defined today |

Nothing says it can wait. A nit that blocks nothing can.

### When dalbo has no `nit` command

It knows the word anyway, since it's a label, and says the full command, filled in:

```text
$ dalbo nit "the backup list says facts, the design says secrets"
dalbo: COMMAND_NOT_BUILT: nit has no command yet, and it's a label
  run: dalbo slik "the backup list says facts, the design says secrets" --to nobody --about slice-003a2c --label nit
```

The full command writes the same three rows. A clanker runs it without asking: a nit commits nobody to anything.

## 2. Somebody else reads it differently

cl-vk7 looks at it later. Two places say what a backup holds, and they drifted apart: that will happen again.

```text
$ dalbo label H1 smell --because "said in two places, so they drift"
dalbo: H1 is a nit (cl-rv1, at entry) and a smell (cl-vk7)
```

One more `rowLabelled`, signed by cl-vk7. cl-rv1's isn't changed. Both are true: a nit says how big it is, a smell what it may lead to.

## 3. Maybe it matters after all

Were someone to think so, they'd say it blocks, and why. Nobody did here, so this is only how it would go:

```text
$ dalbo block slice-003a2c --by H1 --because "someone could take a backup to be safe to share"
```

Until H1 is settled, or the block lifted, slice-003a2c isn't handed off to land.

## 4. It's settled

```text
$ dalbo settle H1 --drop --because "dalbo's words are the truer: a SQLite backup holds no secret"
```

A `rowSettled`, with why. Every row before it's still there.

## The whole of it

```mermaid
sequenceDiagram
  actor R as cl-rv1
  actor V as cl-vk7
  actor U as whoever settles it
  participant D as dalbo
  participant S as the store
  R->>D: dalbo nit "the backup list says facts..."
  D->>D: which slice, who, when
  D->>S: slikWritten, slikHighlighted, rowLabelled nit
  D-->>R: noted, H1
  Note over R: back to what cl-rv1 was doing
  V->>D: dalbo label H1 smell --because "..."
  D->>S: rowLabelled smell
  U->>D: dalbo settle H1 --drop --because "..."
  D->>S: rowSettled dropped
```

## When no label fits

```text
$ dalbo concern "the design has grown faster than its reviews"
dalbo: COMMAND_UNKNOWN: concern is no command, and no label
  nearest: smell, observation
  keep it now:  dalbo slik "the design has grown faster than its reviews" --to nobody --about slice-003a2a --label observation
  and ask for the word:  dalbo wish "a label for a worry about how something's going" --about <that>
```

The words are kept either way. When several have wished for the same label, their words are the examples its definition is written from, and they're read again once it's there.

## What can be asked later

| To know                                           | Ask                                                        |
| ------------------------------------------------- | ---------------------------------------------------------- |
| what's open on this slice                         | `dalbo findings --slice slice-003a2c`                      |
| the nits, whoever called them that                | `dalbo nits`                                               |
| what was entered as a nit and turned out to block | the nits, labelled at entry, that something was blocked by |
| whether we mean the same by "nit"                 | how often a reader's label is the writer's                 |
| how long a nit waits                              | from its `slikWritten` to its `rowSettled`                 |

## What it shows

- **Keep the words, and say what they are beside them.** Nobody decides up front what they've found.
- **A short command is a full one with the bookkeeping done.** A word works before its command is built.
- **A label is a reading,** and the list of them is how the group sees things, written down. It grows by the same means it describes.
