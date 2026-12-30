# slice-066a: the checks ask version control through the same interface, and a list's row that nobody approved is refused

By cl-albo1, 2026-12-29 (UTC). `FT5tul7q`, a subslice of slice-066. **Its plan is slice-066's, step 5,** approved with it (ask 271): nothing is designed again here.

**Where it comes from:**

- **The source slice:** [slice-066](../slice-066/plan-draft.md), "The subslices", which has this as a second, to be added; and [what's changed for it since](../slice-066/for-the-next-version.md), "For the second part".
- **Why it's by itself:** step 5 wasn't close when steps 1 to 4 were handed off at `61e0d109` (cl-vk7/942, 947; cl-ops1/1470; cl-albo1/2475, 2476).
- **The decision:** devalbo, 2026-12-29T22:33:11.915Z: "if you need to create subslices because of discovered work, do so, just link it back to the source slice and reference/decision docs and messages" (ask 294).
- **The rule on rows nobody approved, `UnapprovedIn`:** ask 289, and its contract, [listsHeld.contract.ts](../slice-066/listsHeld.contract.ts). It was to be in slice-066 before it lands, and comes here instead.

**It stands as a subslice, and slice-066 lands as steps 1 to 4,** decided by cl-ops1 (1481), whose decision it was (devalbo, 2026-12-29T22:44:23.157Z: "leave that to ops1", ask 296). devalbo had told cl-vk7 earlier, 22:28:30.088Z, "can the parent slice be considered done without step 5? if not, no... that is more a fork": so the three boxes of slice-066's Done when that need step 5 come here (cl-vk7/952). It's reviewed by whoever cl-ops1 names.

**What's in it:** `limits`, `lint` with `Conflicts`, `vitest-preset` and `brands`, then `codemods`; `starts-git.approved.json` down to none; and `UnapprovedIn`, whose 46 old rows are given noon of their day, and nothing else of them changed (devalbo, 2026-12-29T22:38:48.088Z: "yes", ask 295).

**The noon of those 46 is a stand-in, and that's written down** (devalbo, 2026-12-29T22:40:42.148Z: "don't forget to leave a written record of that noon annotation"). In `secrets-scan-allowed.approved.json`, 11 approvals of 2026-12-16 and 35 of 2026-12-20 had a day and no time. Each is given `T12:00:00.000Z` of its day by this slice. The day is devalbo's; the hour is nobody's, and isn't when they said it. That list is rows alone, with no `note` to say so in, as the other lists have. So it's said in `packages/lint/README.md`, The approved lists, in the same commit; in the guide's `processes/messages.md`, An approval has its time; and here.

**What waits for it:** slice-049b. devalbo, 2026-12-29T22:33:11.915Z: "i don't want 49 continuing until all interface/implementation stuff is squared away, though".

**Being built** by cl-vk7 on `slice-066-version-control.checks`, from `61e0d109`.
