# slice-062j: two dalbos making one Evolu store at once, and neither fails, ever

By cl-albo1, 2026-12-30. State: on the backlog, not designed. **Deferred by devalbo,** 2026-12-30T15:12:56.939Z: "the evolu store can be deferred as a backlog slice... document it and let's move on". slice-062j, `IvmxRdgk`, a part of slice-062.

## What was seen

Found by cl-rp1 (1052), 2026-12-30, in slice-040b's runs, and none of slice-040b's doing.

- **The scenario:** STORE-05, tries 2 to 11, on Evolu: "Two dalbos making the same store at once end with one, and neither fails".
- **What one of them said:** `ENOENT: no such file or directory, scandir '…/dalbo-db-evolu/making-cl-rv1-97539-bec7b30eefef'`.
- **How often:** once. That whole run of `store-tests` was at `890820442ad7055e273cdb190c53f51acc5548f4`, and the next, at `d68980cd75c3c66af3841fccd6890b8c7dec5513`, passed.
- **What's lost:** nothing that cl-rp1 can see. The command fails. Run again it should go through, which nobody has tried.

## What the code does

`packages/store-evolu/src/node/madeWhole.ts`, read at `dd5ac87d22313b9ce8776f1ae0574a91a614c677`. A dalbo makes its author's database in a folder of its own, `making-<author>-<pid>-<unique>`, links the files into the store, and removes the folder. Before it begins, `clearLeft` removes any such folder of the same author whose process is gone. The folder is listed in one place by name, `databaseMade`'s `readdir(making)`; a removal lists it too.

## Where the work stood, 2026-12-30T15:15Z

By devalbo's word: "also link to current work/git state". The heads move on; the commits don't.

| What                    | Branch                                  | Commit                                     | `madeWhole.ts` there, by blob              |
| ----------------------- | --------------------------------------- | ------------------------------------------ | ------------------------------------------ |
| The run that met it     | `slice-040b-skips-itself`               | `890820442ad7055e273cdb190c53f51acc5548f4` | `554cc19e0bbda20fbac20ab5a65a46b3f6d6aece` |
| The run that passed     | `slice-062d.tries`                      | `d68980cd75c3c66af3841fccd6890b8c7dec5513` | the same                                   |
| The open candidate      | `candidate/main/2026-12-29-7-attempt-1` | `3e4db83228c40e24af755e5c64d703db3b7d801e` | the same                                   |
| `main`                  | `main`                                  | `fb5da3f1d1239750d10ac333ed9410150c78fbe6` | `a6b1990a977273b042f88a2dcfbd796ef1bf0ee8` |
| slice-062h, being built | `slice-062h-migrate-in-one-run`         | `fbcde05a51175cc054e7f30b286fb0c448a5e8cd` | `9a4dbe2b3366bf9cebb6e5a0e14324f55e973f9a` |

- **`main` does the same as the candidate here:** what's between them is each `await` on a line of its own. So by reading, `main` could meet it too; it hasn't been seen there.
- **slice-062h moves the making of the tables to a function of its own,** `tablesMade`, and leaves `clearLeft` and the removals as they are. So it's not expected to mend this.
- **The scenario:** `packages/store-tests/tests/features/stores-on-disk.feature`, STORE-05b2.
- **Whether a process still runs** is asked in `packages/dalbo/src/adapters/node/processes.ts`, `alive`, by signal 0.
- **To see what has changed since:** `git --no-pager diff 890820442ad7055e273cdb190c53f51acc5548f4 main -- packages/store-evolu/src/node/madeWhole.ts`
- **The work it came out of:** slice-040b ([its plan](../slice-040/skips-itself/plan-draft.md)); STORE-05 is [slice-062d](../slice-062d/plan-draft.md)'s. The messages: cl-rp1/1052, cl-albo1/2607 and 2608.

## What isn't known

- **Who took the folder away.** cl-rp1's guess: `clearLeft` took a dalbo that was still running for one that was gone. Not shown.
- **Whether 97539 was the dalbo that failed, or the other.** It's the first thing to find out. If its own, somebody else removed its folder as it worked. If the other's, the one that failed was clearing up, and the folder went from under it.
- **Tried, and not it:** two processes removing one folder at once, 7,556 times, with no refusal (cl-rp1).

## Done when, for devalbo to agree when it's picked up

- [ ] What took the folder away is known, and shown by a test that fails without the mend.
- [ ] Two dalbos that make one store at once both go through, in as many tries as a daily has.

## Till then

- **STORE-05 stays as it is,** neither skipped nor loosened: it's a true promise, now and then broken.
- **If a landing's check or a daily meets it:** it's this only where the error is an `ENOENT` on a `making-` folder. That's written here, with its run and which dalbo's folder it was, and the scenario is run again. Any other failure of STORE-05 is a new one.
- **Somebody who meets it by hand:** run the command again.

## Seen again

| When | Run | Whose folder |
| ---- | --- | ------------ |
