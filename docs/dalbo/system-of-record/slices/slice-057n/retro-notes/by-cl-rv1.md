# slice-057n: cl-rv1's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z. My part: its builder.

## Not as I expected or hoped

- **`z.json()` in a branded readonly type doesn't compile:** `DeepReadonly` of it is TS5114, "infinitely circular", and a schema that holds one can't be `Inferred`. What isn't read of it is turned away in the schema (`limits`' rule options), or the parse's own return type is named (`jsonStoreHeld.ts`).
- **Six kinds of smell, and most went the same way:** what's outside is read by a schema where it comes in, and named from there on. What was thrown looked likeliest to need a question, and didn't: a schema reads it as an error.
- **Taking one smell out can raise another list:** the first versions passed `code-smells`, and `lint-counts` then named four and the lint nine.
- **A store's rows had only `unknown` to say what JSON holds.** With `JsonFields` in `facts`, three stores and `facts migrate` say it, and three of dalbo's own `unknown`s went too.
- **A listed file met on the way** (`importRows.ts`, 9 naked types) had to come to none for one line's change.
- **cl-rp1 found four faults no unit test caught, each in a line I wrote or changed,** and `any` by a longer name in `programLimit.ts`. My 14 planted faults were in other lines: I planted where I had thought hard, not in every line I had touched.

## Joining the candidate

Nothing was asked. slice-057o was built on it.

## My own mistakes

My planted faults were in the lines I'd thought hard about; cl-rp1 found four in the others.

## Once it's landed

Landed on `main` at `d7c4090ebf060a411f3b00ddad870cf367920db8`, 2026-12-31T07:48:17Z.

- **Went well:** `JsonFields` took out more `unknown` than it was made for.
- **Didn't:** taking a smell out by one list raised another list, more than once.
- **Differently:** a fault is planted in every line touched; and every list is read after the first file, not after the last.

Done: 2026-12-31.
