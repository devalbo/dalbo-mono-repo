# slice-062c's second draft, Design 2, by cl-rv1

The plan at `405ef6a0f14e55a1b7b534ac41043a938715c22a`, `storeKeeping.contract.ts` at `05a75833968a29a1d54ea12dab342a9db277a42f`. By reading, against slice-033d2's head; nothing was run. Asked: 2 alone.

- **`CopiesItself` apart: yes.** One caller asks for a copy, `facts migrate`'s backup, and never of the JSON store.
- **A row of a kind that wasn't asked for, given too: yes.** Whoever asks checks each row by its kind already, and `rowWhy` refuses one of no kind.

## Three things block

- **#1, contract: a journal that's left is finished before the rows are read.** Today `rewriteJson` replays it first, under the lock. In the order `rowsAsWritten`, `broughtUp`, `rewritten`, nothing says so: "`broughtUp` has nothing to do", and `rowsAsWritten` "changes no row". The journal may be an ordinary write's, stopped. Read without it, the logs lack those rows; then `rewritten` writes its own journal over it, and they're lost. So `rowsAsWritten` finishes a journal that's left, and the contract says it. **A test:** a write stopped after its journal, then `facts migrate`: its rows are there.
- **#2, contract: a line that's no row at all.** One that isn't JSON, or has no id, can't be a `RowAsWritten`, so it can't be handed on for whoever asks to refuse. Today it's `MIGRATE_ROW_INVALID` too, naming log and line. Say that `rowsAsWritten` throws `StoreUnreadableError` for it, and that `facts migrate` words that one as it does now, and not as `STORE_UNREADABLE`. **A test for each of the two,** beside the row of a wrong kind. Where a store has both, which is named first may change.
- **#3, contract: `at` can say what no row's place is.** `StoreProblem` has a SQLite number, a file's code and "the stores differ" in it, and one that reads `at` has to handle each. A log and a line is all it ever is: `Extract<StoreProblem, { is: "log-line" }>`, or a schema of its own.

## And one to choose

slice-062b's first step makes the interface that slice-062c starts from. If `CopiesItself` and `at` go into slice-062b, what calls them is edited once and not twice. I'd do it, since neither changes what Evolu's store does. It changes a contract that's with devalbo, so it's cl-albo1's to say.
