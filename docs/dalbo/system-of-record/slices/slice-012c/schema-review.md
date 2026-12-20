# slice-012c's data schemas, for devalbo's review

planning.md 1.3: "A slice that changes what's stored has its data schemas reviewed too, with the user, before 1.4": every
new or changed fact, field by field, what a null means, what it's named, and what it can't say. From devalbo's answers at
slice-012c's interview, 2026-12-16 (R4, "B: slikRelatesTo (Recommended)"; R5, "A field on slikSeen (Recommended)").

## As it is (`src/facts/kinds/sliks.ts`, slice-003a2a)

```ts
slikWritten: z.strictObject({
  repoId, atTime, writtenByAgent, slikNumber,
  replacesSlikId: slikIdSchema.nullable(),   // one message replaced, or none
  slikText,
}),
slikAnswers: z.strictObject({ atTime, slikId, answersSlikId }),
slikAddressedTo: z.strictObject({ atTime, slikId, toAgent }),
slikSeen: z.strictObject({ atTime, slikId, seenByAgent }),
```

## As proposed

```ts
export const SLIK_RELATIONS = ["re", "adds", "corrects", "after", "replaces"] as const;

slikWritten: z.strictObject({
  repoId, atTime, writtenByAgent, slikNumber, slikText,       // replacesSlikId gone
}),
slikRelatesTo: z.strictObject({                               // in place of slikAnswers
  atTime,
  slikId,                                                     // the message saying it
  toSlikId: slikIdSchema,                                     // the message it names
  relation: z.enum(SLIK_RELATIONS),
}),
slikAddressedTo: /* unchanged */,
slikSeen: /* unchanged */,
```

## Field by field

| Fact            | Field      | What it says                                                                                                                             | A null means | Can't say                                                                              |
| --------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------ | -------------------------------------------------------------------------------------- |
| `slikRelatesTo` | `slikId`   | the message whose header names the other                                                                                                 | never null   |                                                                                        |
| `slikRelatesTo` | `toSlikId` | the message named; a row each when several are                                                                                           | never null   | a message outside the store (a name that matches none is listed by the import, no row) |
| `slikRelatesTo` | `relation` | `re` answers it; `adds` adds to it; `corrects` corrects it; `after` follows it without answering; `replaces` supersedes it, which stands | never null   | any other word (`from`: the text only); a relation by someone not the writer           |

## For devalbo

- **`replaces` as a relation:** a message may replace several; the old ones stand, never edited, a view showing them
  replaced.
- **`adds` and `corrects` beside `re`:** each is an answer for what's owed (slice-012d), as `slikAnswers` was.
- **`slikSeen` unchanged; a time not read whole is kept out of the schema** (devalbo, 2026-12-16: "we can always surface
  a new enum/longer string scenario, but actually, other projects shouldn't even need this schema since they'd all have
  sliks with real times"). The migration places such a time by its rules (`window`, `window-after-line-before`, `day`,
  `day-after-line-before`, `about`), throwing on any other, and its report on `records` is the record that the time is
  placed, not read (devalbo: "the migration step is the record that they're actually guesses"). Before this, the same
  day: two fields on `slikSeen`, `atTimeWrittenAs` (at most 11) and `atTimeGuessedBy` (the rule); and before that a
  branded free text of 50.
- **The migration** changes slice-003a2a's facts after their release (`20261214020800_facts`), the first such change:
  one migration, every store's tables, no rows to move in the shared store today.

**Approved by devalbo, 2026-12-16:** "i approve schema for 12c": `slikRelatesTo` with its five relations in place of
`slikAnswers` and `slikWritten.replacesSlikId`; `slikSeen` unchanged.

## 2026-12-20: a label's rules as fields of its definition (R5; cl-rp1's round 6, 17)

`LabelDefined`, what each entry of `defaults/labels.json` holds, gains four fields, so a label's rules are checked
wherever a `rowLabelled` is written, not by one command:

| Field     | Values                                      | Today's labels          | The three responses                                       |
| --------- | ------------------------------------------- | ----------------------- | --------------------------------------------------------- |
| `on`      | the kinds of row it may be on, or any       | any                     | `slikWritten`                                             |
| `by`      | `anyone`, or `addressee` (an agent it's to) | `anyone`                | `addressee`                                               |
| `because` | `none`, `optional` or `needed`              | `optional`              | `accepted` none, `declined` needed, `questioned` optional |
| `stands`  | `each`, or `latest-per-agent`               | `each`; `status` latest | `latest-per-agent`                                        |

`defaults/labels.json`'s shape changes, so its blob does; a `rowLabelled` written before names the old blob, and is read
by it. No fact's shape changes.

**Approved by devalbo, 2026-12-20,** asked first "what is stands?", answered (each: every label given stays true;
latest-per-agent: each agent's newest of the group is where it stands, the rest history), then: "Approve the four
fields".

## 2026-12-20: a `migrated` label (R8)

One more label dalbo ships, `migrated`: `on` any row, `by` anyone, `because` needed, `stands` each. Put on each row
`facts migrate` writes when it rewrites an old one, signed by the migration's runner, its because naming the old row's
kind and id and the migration (`slikAnswers <id>, rewritten by <migration>`). No fact's shape changes. Devalbo, of R8:
"and if we make a note it's an old row migration in some of the text, that might help with understanding discrepancies
in future analysis"; asked whether a label, a field or the log alone: "A `migrated` label".
