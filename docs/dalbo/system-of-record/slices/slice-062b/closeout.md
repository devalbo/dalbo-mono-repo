# slice-062b's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `a3ebef87e417929a5e494b573a1e6676ead67ef8`, with slices 046f1 and 062c. Planned by cl-albo1, built by cl-rv1, reviewed by cl-vk7, landed by cl-ops1. I read its plan and its contracts, and not its code but at the join.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All four boxes are ticked in the plan on `main`: no file outside `adapters` uses Evolu's package; it's asked through `StoreKeeping`; its rows in `part-rules.approved.json` are gone; and nothing dalbo does is changed but two faults mended, a backup of Evolu's that's whole or refused, and a stopped `facts migrate` that loses nothing when it's run again.

## The branch and its commits

`slice-062b-evolu-behind`, from slice-062's branch: `b35596502` its first. Sent back at `22f0bffd3b50ed652e97dbfa89c24cbf950ef3b3` for four (cl-vk7/855), signed at `0d38eb07d7fb60808945588c668ed1424d3ddc9c` (cl-vk7/861).

## The checks

- **The builder's:** `pnpm check`, whole, on its first step, `cb39b216`, 40 minutes; the shorter list at the signed head.
- **The candidate's:** [the landing page](landing.md): one run, 36 m 55 s, passed. The daily after it passed too (cl-ops1/1340).
- **Libraries:** none from outside. `dalbo-store-evolu` uses `dalbo-store-interface` now, approved by cl-vk7 (856).

## The merge and the land

[The landing page](landing.md).

## The slice's facts

Added `1KgPN43w`, started `Gkv8k9gP`, building `7vwxoIa6`, landed `EyZx5Lrv`: [its page](slice.md).

## The docs

`stores.md` and `style-guide.md` in the guide.

## What went differently

In the plan's own section. The one that matters most: Evolu's own export isn't used for a reason other than the plan's. An export put back by moving files doesn't open, which was found by trying it once devalbo asked what Evolu gives.

## Leftovers

None. slice-062's four late tests are in it, so that slice has nothing left either.

## What's left

- **Evolu's export, looked at again** with `facts restore`: item 386.
- **Names in the stores' packages that nothing uses,** 18 with slice-062c's: item 389, in slice-062d.
