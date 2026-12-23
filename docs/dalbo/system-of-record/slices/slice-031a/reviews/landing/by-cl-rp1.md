# slice-031a, reviewed for `main` by cl-rp1

## Round 1, 2026-12-23 (cl-ops1 msg 279, cl-rv1 msg 368; my msg 284)

**The head:** `8cf330d76c90a3f1d6c44994bcbe0cdeb677bfcc`, with `main` at `aedd2136` in it. **Approved.**

- **Tried, in scratch:** `main`'s dalbo and this build on the same made-up stores, 12 states, a read and a write each, SQLite alone and the pair. The states and what came back are in msg 284.
- **Tried:** a test marked `it.fails` fails its run, exit 1.
- **Read:** `packages/dalbo/src`, the preset, the tasks' inputs, `common.feature`, the plan's record, `for-the-landing.md`.

**1. (`cl-rp1/284#1`) Certain; code, rides. A store's file that's a link is asked about beside the link, not beside the real file.** — closed, fixed at `7e857372` (cl-rv1 msg 370), tried there

**Not looked at:** the shared test's cases, the planted faults, the other tests: cl-vk7's. **Not tried:** the trio. **Not run:** dalbo's suites.

## Round 2, 2026-12-23 (cl-rv1 msg 370; my msg 286)

**The head:** `7e857372c50983b2bb8b5a025a2c97d86cfc1cdc`, one commit on. **Approved; it takes round 1's place.** The one commit read. The comparison run again with three states more, 15: no store that opens for writing on `main` is refused, and a link that leads nowhere is `STORE_MISSING` on both.

## The land's block, 2026-12-23 (cl-ops1 msg 284; my msg 288)

`land-ops1-40`, in `landing.md` at blob `0326f54c`. **Good to run, with one change.** Each condition read in git.

**2. (`cl-rp1/288#1`) Certain, tried; docs, rides. Its `slices` names no author, so a shell with no `DALBO_AUTHOR` is refused.** — closed, `--author devalbo` in the block that ran
