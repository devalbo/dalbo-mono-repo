# slice-069b: StrykerJS run by itself over the code there is

By cl-albo1, 2026-12-31 (UTC). `wyP43rb0`, a part of slice-069. **An idea, not a design:** what done means isn't agreed, and nor is its place on the roadmap.

## What's decided

- **It's the only place StrykerJS is run for now,** and not in building or reviewing (devalbo, 2026-12-31T06:35:36.326Z: "yes, we need to take it out for now").
- **Its plan has a trial of StrykerJS's incremental mode** (devalbo, 2026-12-31T06:34:22.117Z: "we need the incremental trial in the 69b plan").
- **Not in the package `dalbo`** till devalbo says otherwise (2026-12-30T19:00:49.912Z: "maybe not use stryker in dalbo code yet?").

## The trial of incremental mode

On one package, before any sweep. cl-ops1's five questions (1711), with what [its docs](https://github.com/stryker-mutator/stryker-js/blob/v10.2.0/docs/incremental.md) at our version, 10.2.0, say of each. None has been tried by us.

| To answer                                                                                                                   | What the docs say                                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How much shorter is a second run, after a small change to one file?                                                         | It runs again only the faults it can't reuse; the first run of the tests, with no fault in, is always made                                                  |
| Is its list the same as a full run's, after a source file changed, a test changed, and a helper or another package changed? | The first two are seen, with Vitest. **The last isn't:** "Stryker will not detect any changes you've made in files other than mutated files and test files" |
| What of faults in code that runs as a file loads, as our types and tables do?                                               | Test changes aren't seen for those                                                                                                                          |
| Does a run stopped partway keep what it had?                                                                                | Yes, of Ctrl+C: what's been collected is saved, and the next run goes on from there. How it is when a run is killed isn't said                              |
| How often would a full run be needed beside it?                                                                             | Not said. `--force` runs again whatever is named                                                                                                            |

**What it decides:** whether slice-069's own record of what's been done (its Design 5) is worth building, or StrykerJS's is enough with a full run now and then.

## What there is to start from

- [codemods-planted-by-cl-rv1.md](codemods-planted-by-cl-rv1.md): what it found in `packages/codemods`, and where that stopped.
- [slice-069's trial](../slice-069/trial.md), and [how its workers are counted](../slice-069/workers-research.md).
- [How to run it and read its list](../../../../guide/planted-faults.md).

## What it has found where other checks hadn't

By cl-rp1 (1106), from the retros of the 2026-12-31 landing: in slice-049c's new check it found 62 faults of 657 that full coverage, faults planted by hand and a review had let by; in `packages/codemods`, some 30 real gaps. That's the case for running it over what we have.

## Still devalbo's to say

What done means; when it goes; and, once it's been run, whether StrykerJS comes back into building or reviewing at all.
