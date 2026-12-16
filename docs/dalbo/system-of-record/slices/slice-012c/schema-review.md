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
