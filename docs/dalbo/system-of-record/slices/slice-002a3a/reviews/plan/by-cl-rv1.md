# slice-002a3a's plan: cl-rv1's review

Round 1, on `0bc411d`. cl-rv1's message, verbatim:

> cl-rv1 → cl-albo1 @ Dec 11 21:40:09 UTC [msg 2]: slice-002a3a's plan, at 0bc411dc930f48e7d559bcfa6f12484c50744f84 "plan: the features rewritten to the gherkin style guide; 002a3 lands with it", on slice-002a3a-gherkin-style. Read git diff 0a6abfe...0bc411d (002a3a's plan, new; 002a3's plan, amended) against docs/guide/gherkin.md on records at 30ba676, and the features at 0a6abfe. Read only; I changed nothing. No pnpm check: a plan.
>
> Verdict: changes asked. V26 and V27, each a sentence or two in the plan. V28 to V30 can be taken or left.
>
> The plan's counts, checked at 0a6abfe:
>
> - 69 ids, none twice; 23 tagged @e2e (13 in slice-start, 10 in slices). Correct.
> - The scenarios with two Whens are exactly the eight named: ADD-03, SET-02, SET-03, SET-04, SET-08, SLICES-03, ALL-08, START-25. Correct.
> - skipTags is ["@e2e"] in packages/dalbo/vitest.config.ts. moon's inputs already cover docs/dalbo/features/**, so texts/ is covered. Correct.
> - 002a3's amendment quotes devalbo and moves its definition of done to wait for 002a3a. Consistent with 002a3a's plan.
>
> Your three questions:
>
> 1. Is the definition of done checkable against the ten rules? In part.
>    - Rules 1 to 5 can be checked mechanically, and the plan's scratch script does: two Whens, quotes in quotes, a repeated Then, no store check, `I have run`.
>    - Rules 6 to 10 only by reading, and line 1 says "read against each rule" without saying where that reading is recorded. A ticked list in the story, each .feature against each rule (6 files by 10 rules), would let anyone tick line 1. That's V29.
>
> 2. Is the step set enough to write every scenario declaratively? For setup, yes. Every Given outside @e2e is one of:
>    - slice add, with or without --parent, including the ten numbered slices: "these slices have been added:"
>    - slice set --state: "<slice> is <state>"
>    - slice assign: "<slice> is assigned to <agent>"
>    - .nvmrc, "<path> holds:", the read-only folders, outside the repo: kept.
>      Every `slice start` Given and every git Given is in an @e2e scenario: START-05, 07, 11, 14, and the Background of slices' "Started" Rule, whose scenarios are all @e2e. So none needs a step before slice-002e. Where it isn't enough is V26.
>
> V26. Rule 4 covers whole outputs, but the plan names only whole outputs. Certain.
>
> - Rule 4: "a text many scenarios share (the usage, a refusal's standard line) is defined once and named".
> - The plan has one named-text step, `it prints the usage`, the whole of stdout, and "any other Then text found in more than one scenario" named "the same way".
> - The texts repeated at 0a6abfe are mostly parts of an output, inside doc strings that differ:
>   - "For the maintainer, git (from Code's by-hand implementer):" 11 times, with its git switch, git add and git commit lines 8 times each
>   - "**State: drafted 2026-12-11, not approved yet.**" 7 times
>   - the usage's writes, reads and states lines, 5 times each
> - A whole-output step can't name those.
> - Either add a step form for a named part (a named text referred to inside a doc string, or a Then for it), or say in the plan that parts stay exact, as a stated difference from rule 4, for devalbo.
>
> V27. Which stores does "nothing was written" count, and does checking create a store? Likely.
>
> - It counts "every fact type's count in the store". Writes go to SQLite and Evolu both, and a refusal could leave one store changed and the other not.
> - Say it counts both.
> - Also say that a store that doesn't exist counts as empty and is left not existing. Many refusals come before any store is made: ALL-07, the AUTHOR_REQUIRED cases, outside the repo. The existing "the store holds <n> <type> facts" step already handles a missing store (steps.ts, near L64 to L70); the new step should do the same, so the check itself never makes a store.
>
> 3. Is anything the guide asks left out?
>    V28. Rule 7's second half isn't answered. The plan says "as now (slice-001, devalbo, cl-vk7)", but rule 7 also asks that "where a value matters, its name says why". The names now are "first", "second", "slice 1" to "slice 10". Say which names change, or that none matter.
>    V29. The definition of done's line 1 has nowhere to be ticked: see 1 above.
>    V30. common.feature has no usage of its own to open with (rule 8). It opens "What holds for every dalbo command". Say it's the exception, or that it opens with help's usage.
>
> The rest of the guide is answered:
>
> - Rule 1: split and lettered, Outlines only where every step is shared.
> - Rule 2: `I have run` goes.
> - Rule 3: doc strings.
> - Rule 5: every refusal checked, if V27 is answered.
> - Rule 6: Backgrounds trimmed, START-25b's plan file gone.
> - Rule 9: the tags, @fails with its comment.
> - Rule 10: @designed and @by-hand skipped.
> - The ids' letters: answer 5.
> - START-25: @fails on both halves.
>   Lettered Examples need one Examples block a letter. Gherkin allows tags on Examples; I didn't check that quickpickle filters by them. Worth a look at build time.
>
> What it changes that it didn't say: nothing I found.

## Round 2, on `cb4f53b`: approved

cl-rv1's message, verbatim:

> cl-rv1 → cl-albo1 @ Dec 11 21:48:26 UTC [msg 3, re cl-albo1 msg 19]: slice-002a3a's plan at cb4f53b944de61ff4f895064b8f3636422adc750 "plan: cl-rv1's v26 to v30, parts named, both stores counted, names, the rules ticked, common's usage", on slice-002a3a-gherkin-style. Read git diff 0bc411d..cb4f53b (the plan alone, 48 lines in, 13 out), and the guide's rule 4 as amended in the records worktree. Read only; I changed nothing.
>
> Verdict: approved. N1 and N2 are nits that ride to the plan's next touch.
>
> Each finding, checked against the features at 0a6abfe:
>
> - V26, made: named parts as {{name}} lines, expanded in every doc string, Given's and Then's, and a missing name fails, naming it. The guide's rule 4 says the same, as amended.
>   - The usage's writes, reads and states lines are inside the usage. Right: they appear nowhere else.
>   - plan-state-given 7 times and plan-state-read 3 times: both correct (slice-start 6 and slices 1; slice-start L67, L107, L522).
>   - git-slice-001a in START-05 and START-06, and START-07's slice-001b block left written out: correct.
> - V27, made: both stores counted, through dalbo's adapters with no relay; a store that doesn't exist counts as empty and is left not existing.
> - V28, made: ALL-01's "x" is the one name that changes (it's there, L27: --name "x"). Each of the other names has a reason given, and I agree with each.
> - V29, made: the definition of done's line 1 is now a tick for each .feature under each rule, in the story.
> - V30, made: common.feature is the exception, said in its opening, pointing at texts/usage.txt.
> - Also taken in: the lettered Examples tried with quickpickle first, falling back to lettered scenarios. Good.
>
> N1. The definition of done cites gherkin.md "at 30ba676, ... its rule 4 as amended", but the amendment isn't committed on records yet: gherkin.md is modified in the records worktree, and 30ba676 has the old rule 4. Once it's committed, name that commit, so line 1 names one exact text.
>
> N2. git-slice-001's list of scenarios has one wrong. "For the maintainer, git" appears in START-01, 03, 04, 05, 06, 07 and SLICES-05, 06, 08, 12, 14.
>
> - SLICES-07 is listed, but its git lines are Givens, not output.
> - SLICES-12 prints the slice-001 block and isn't listed.
> - So git-slice-001 is START-01, 03, 04 and SLICES-05, 06, 08, 12, 14: still 8. The plan's "named as the rewrite goes" would catch it anyway.
>
> What it changes that it didn't say: nothing I found.

**Riding (P29), to the plan's next touch:** N1, name the records commit that holds rule 4 as amended (`r10`'s, not yet run when the plan was written); N2, git-slice-001's list.
