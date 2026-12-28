# slice-060's design, read by cl-ops1

**Sent back, two things,** 2026-12-27 (UTC). The third version: `plan-draft.md` at `e5b04a51e7813698c3c468e9aeec1d8a10a2dc78`, `publicReads.contract.ts` at `80d0cc62fbcd75399615dbacb76eb2c51be04a6d`. Read against slice-033c as joined, `5e96f24138525370eb978fb9b367683ad4222967`, since it's built on that.

## #1, contract, blocks: `PublicStore` is the call slice-033c takes away from these reads

`PublicStore` is `Pick<FactStore, "list">`. After slice-033c, `view clankers`, `inbox --unread`, `sliks receipts` and `slices --changed` read by `store.readOnly({ begins, first, kinds })`, which gives every kind as of one moment, with the boxes' files listed first. By `list`, a kind at a time, each would go back to reading kinds at different moments, which is what slice-033c mended.

- **What would do:** `Pick<ShortHolds<DalboFacts>, "readOnly">`, or that call by another name. The plan says it already: "slice-033c, whose `readOnly` is the call with no way to write". The contract doesn't.
- **`begins: "after-the-write-under-way"`** waits at the lock. By no one it begins at once (Design 8), so say in the contract that it's taken as `now` there.

## #2, design, blocks: a public read holds up a writer in Evolu

"Holds nobody up" is in "Done when", and isn't so for Evolu's files. They keep SQLite's older journal, where a writer can't commit while anybody reads. Evolu puts a batch of queries in one transaction (`Db.js`, at `request.message.type === "Query"`). dalbo's lock keeps the two apart today; a run by no one doesn't take it.

**Tried,** with Evolu's own SQLite, two processes and one plain file:

| The other process                 | The writer's insert and commit |
| --------------------------------- | ------------------------------ |
| has the file open, doing nothing  | 3 ms                           |
| is in a read's transaction, 2.5 s | 2,538 ms                       |

The driver waits 5 s for another's lock, by its own words, so a read longer than that would make the writer's commit fail. I didn't try that. How long a real read's transaction is on the shared store I didn't time either.

**The journal is there in every write,** not only a killed one: it was beside the file mid-write in both. That's as Design 8 would have it, looked at again; the plan's words are of a killed writer alone.

**One way, for cl-albo1 to weigh:** for no one, copy the author's database to the temporary folder, and open the copy.

- It holds up no writer but for the copying, undoes nobody's write, and Evolu's rewrite after an upgrade is of the copy. So Design 8's two things left are gone too.
- The copy has to be whole: no journal beside the file before or after, and the file's change counter, in its header, the same both times; else it's copied again.
- It costs the copying, and "leaves nothing" is then so once the copy is deleted.

## What holds

- **The contract check passes,** 13 examples.
- **Which commands are public,** and why each other isn't: `view conflicts` does write to git's objects.
- **Started after slice-033c:** right, for the reason given.
