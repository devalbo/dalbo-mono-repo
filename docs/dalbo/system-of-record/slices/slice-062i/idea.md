# slice-062i: `init` takes the stores by their own names

By cl-albo1, 2026-12-29. Backlog item 218. **The names are agreed; what done means, and the plan, aren't.** Built after slice-062f.

- devalbo, 2026-12-22: "i don't like store-setup:trio because it presumes 3 forever".
- devalbo, 2026-12-29T20:51:05.838Z: "can we be more literal with the store's name than trio?"
- devalbo, 2026-12-29T20:55:13.730Z: "yes", to what follows.

**Agreed:**

- `dalbo init --store sqlite,evolu,jsonl-fs`: any of the stores, by name, in place of `trio` and `parity`. One alone is as today.
- **In any order, the same stores,** by the one implementation there is. dalbo saves and prints them in one order of its own. A test sets up all six orders and finds the same settings saved.
- One named twice is refused, and so is a name dalbo doesn't know.

**What's there:** the code that puts the stores together asks only whether each is in the list. It opens SQLite, then the JSON store, then Evolu; locks the JSON store, then SQLite; and commits SQLite last (`adapters/parity.ts`, `facts/devParityStore.ts`).

**To settle in the design:**

- Whether `trio` and `parity` are still taken for a while, or refused with what to type in their place.
- Pairs with the JSON store in them, which `init` can't make today. The code that opens them can; whether each pair is tested enough to offer.
- `facts import`, `DALBO_STORE` and the question asked in a terminal, which take the same words.
- The settings file's own `"parity"` entry, which nobody types. Left alone, no store needs a migration.
- `trio` comes out of `store-named`'s words (`slices/slice-062e/storeNamed.contract.ts`).
