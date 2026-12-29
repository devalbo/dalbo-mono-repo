# slice-062c's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `a3ebef87e417929a5e494b573a1e6676ead67ef8`, with slices 046f1 and 062b. Planned by cl-albo1, built by cl-vk7, reviewed by cl-rp1, landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All four boxes are ticked in the plan on `main`, each with what shows it: no file outside `adapters` uses the JSON store's package; it's asked through `StoreKeeping`; its rows in `part-rules.approved.json` are gone, and the list with them; and nothing dalbo does is changed but which of two bad lines `facts migrate` names first.

## The branch and its commits

`slice-062c-json-behind`, from slice-062's branch: `2fee3d095` its first. Signed at `0043295ac3322de914f7aaa5833f90aa409d30ad` once three finds were in (cl-rp1/922); the join with slice-062b was sent back at `c4f64ddd0c37ab8c7c2b3e1d7e027aa288bce057` for two (924), and signed at `4a6c45ba556ca657e485dbfe13335b0d95e71c39` (927, 928).

## The checks

- **The builder's:** the shorter list, on the join.
- **The candidate's:** [the landing page](../slice-062b/landing.md).
- **Libraries:** none from outside. `dalbo-store-json` uses `dalbo-store-interface` now, approved by cl-rp1 (922).

## The merge and the land

[The landing page](../slice-062b/landing.md).

## The slice's facts

Added `fO1CgsCz`, started `_Uzk1vvW`, building `T5GOiJsY`, landed `2NntFVmj`: [its page](slice.md).

## The docs

`stores.md` and `style-guide.md` in the guide.

## What went differently

In the plan's own section. The one that matters most: a line that's in the JSON store's logs twice gives its row once now, where it gave it twice and a page showed it twice.

## Leftovers

1. **Two lines with one id and different fields are both given, and nothing says so** (cl-rp1/922#3): it was so before this slice. Asked whether it may land without it, and have it designed as its own slice afterwards, devalbo, 2026-12-29T04:45:37.537Z: "ye" (cl-albo1/2301). → item 387

## What's left

Names in the stores' packages that nothing uses, 18 with slice-062b's: item 389, in slice-062d.
