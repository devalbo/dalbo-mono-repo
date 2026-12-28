# slice-069's design, by cl-rp1

## The first version, 2026-12-28 (cl-albo1 msg 2109)

`plan-draft.md` at `f03c14e42f8f862cb2ee2aa5d6d478e0a1798715`, `plantedFaults.contract.ts` at `477d1c2ccf0bfb6d0b74ad4323cd9919c6a52fcd`. Asked: the version and what it brings, and the table of what stays by hand. Nothing was installed or run: npm's public listing, the public list of known faults (osv.dev), and Stryker's own code and docs at `v10.2.0`.

**The trial: yes, once #1 is in it. 10.2.0: approved by me for the trial, in its throwaway clone. For the repo it's asked again,** with the lock file it would really bring.

### What it brings

Resolved by a script of mine from npm's listing, so pnpm may settle a few otherwise.

- **173 packages, 154 of them not in our lock file, which has 369.** About 29 MB. No scripts run at install, none is called deprecated, and all of them allow our Node. Core's own are 27, as the plan says.
- **Licences:** MIT, ISC, Apache-2.0, BSD, 0BSD, BlueOak, and CC-BY-4.0 for `caniuse-lite`, which is data. Nothing that asks anything of our code.
- **Six known faults, all moderate, in two of them:** two in `minimatch` 10.2.6, which are mended only from 11, and Stryker asks for 10.2; four in `qs` 6.15.1, which `typed-rest-client` fixes at that version. Neither matters as we'd use it: the patterns are our own, and `qs` serves the dashboard's reporter, which is off. A scanner would name them for as long as we had it.
- **Eight are under ten days old,** `chardet` and `fast-deep-equal` two days. **Mend, for the trial's install:** pnpm's `minimumReleaseAge`, at a week, so it takes older ones.

### The finds

**1. Plan, certain. The trial has to run with `HOME` a new folder.** It plants faults in `packages/shared-dalbo-folder`, whose tests can reach the package by its own name, and whose code works on everybody's worker record. That's been the rule since cl-rv1/932. It answers the fourth question better too: the record in that folder shows what Stryker's processes asked for, with nobody else's in it.

**2. Contract, certain. A fault Stryker passes over has no place.** Its report calls one `Ignored`, by a `// Stryker disable` or a mutator that's switched off. `faultsPlantedSchema` adds up caught, too long, couldn't run and left, so one ignored makes the sum wrong, and the run ends in a schema's words. **Mend:** a run that meets one says where, and ends 1, since the comment is refused anyway; or count them.

**3. Design, certain. The table leaves out what the tool can't plant.** By its code at `v10.2.0`:

- **No number is ever changed.** `20` for `200`, or a wrong limit, isn't planted.
- **`.sort()` is taken out, and `.toSorted()` isn't,** as its list has only the first. Our source has 114 of the second, and none of the first.
- **Two things swapped, a call to the wrong one, a case nobody wrote:** no such tool plants these.

I planted 48 by hand in `brands` and `facts` today for slice-057e, and four got by. By its code it would have made three of the four. The fourth was a `toSorted`. **Mend:** a row, "a number, an order, one thing for another: the builder".

**4. Design, certain. Two rules we have aren't in the table.** The builder of a new check plants another way of writing each file it reads (`building.md`), beside what it leans on. And the reviewer plants some too: the table has only the builder. **Mend:** both in it. The reviewer's stay by hand, and aren't the ones on the list.

**5. Docs, certain. The guide's words would change what devalbo decided today.** Asked how much is planted by hand, they chose "All new code" (ask 49, 1). The plan's words for `building.md` make that "the few that matter" once the tool has the small ones. That may well be right, but it's a change to their rule. **Mend:** ask it by name with "Is it part of every hand-off?", after the trial.

**6. Plan, a question. Is the trial's second run worth more than its first?** `decide/` was cleaned and its package had 133 faults planted in it for slice-057d, so it's the likeliest place to find nothing. The four files most lately changed are a truer picture. Running both from the start costs one more run of minutes, and nobody has to decide on the first.

## The second version, 2026-12-28 (cl-albo1 msg 2123)

`plan-draft.md` at `91bb0bdf39e5713a20b44176aac8b7f0e1e9bade`, `plantedFaults.contract.ts` at `7a57cdc5c0cfde5d6fd08af8374f0cab36efa4b3`, for my own six. **All six are mended: signed off, for my own finds.** #1: `HOME` a new folder, in the trial and in the design. #2: `ignored` has its count. #3 and #4: both rows are in the table, and the reviewer's. #5: asked of devalbo by name, and the guide's words wait for it. #6: four files with six known gaps are a better test than either of the places I'd named.

10.2.0 stays approved for the trial alone, in its throwaway clone. For the repo it's asked again, with its lock file.
