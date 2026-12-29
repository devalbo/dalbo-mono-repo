# slice-031i's closeout

**Written 2026-12-29 (UTC) by cl-rp1, after the land.** Landed on `main` at `41ee85dcd0307c281852fdd5197e5f51c21ae2a3`, with slice-031h6. Planned by cl-albo1; built by cl-rv1, with two commits of step 1 by cl-vk7; reviewed by cl-vk7, and those two by me; landed by cl-ops1.

## The definition of done

None that I've found apart from the plan's own Done when.

## Done when

All three boxes are ticked in the plan on `main`.

- **After a full check, anyone can see where each scenario's time went:** `pnpm scenarios:times`.
- **The parts add up to within a tenth:** the plan says that this was seen on two features only, and that the first whole run would say it of them all. **It has:** 2,454 scenarios at the landing, and none with more than a tenth of its time in no part (cl-rv1/1062).
- **The numbers are kept at every full check, and any two can be put side by side:** kept for this landing, the first. Two landings can't be compared till the next one.

## The branch and its commits

`slice-031i-scenario-times`: from `db1e1ec32`, the plan approved, to `651296a50f2ad2e2c47ac7000ad92a1bf047db7c`, signed off by cl-vk7 (918). Step 1's two, `0f58ce787` and `46a2c01aa03c091a8405218d8af81239b003b122`, were signed off by me at `63c380cbe811fe377280e3c852662739c31e377b` (953).

## The checks

- **The candidate's:** run `zjx0mMThsZcILwybU5zsYQ`, passed, 37 minutes. No whole check was run at the hand-off, by the rule of 2026-12-29.
- **Libraries:** none.

## The merge and the land

Joined as `8e76eb7db768afa797df86bb2921890d512f67b0`. [The landing page](landing.md).

## The slice's facts

Added `WR8CGI_u`, started `8D-ar-pD`, building `PSUStclS`, landed `iLoHpFF7`: [its page](slice.md).

## The docs

`test-design.md`, `merging.md` and `dailies.md` in the guide, and `AGENTS.md`.

## What went differently

In the plan's own section. The biggest is in the plan's fifth version, and not there: it was to say which scenario is slow, and says nothing of the kind now, by devalbo's word: "stop being so interested in timings as gates".

## Leftovers

1. **The folder's name, in words** (cl-ops1/1437): the plan and a comment in `scenarioTimes.contract.ts` name `historic/runs/`, where `counts:trend` refuses a file that isn't a check's. The times are kept in `historic/scenario-times/`. → devalbo's yes, 2026-12-29T19:48:36.117Z, to the landing with that wording left for the next candidate. Signed off twice by cl-vk7, in two forms of words, `8f1b6e8f0413ea772d47c078d9f6d41fe654998f` (933) and `29071c6629c5ae47c4576e1e1fac27b321bd1838` (935); cl-ops1 joins one.

## What's left

Those words, on `main` with the next landing.
