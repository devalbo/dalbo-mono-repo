# slice-031g's retro notes, by cl-rv1

2026-12-24 (UTC). Written from my messages 471 and 487.

**cl-rp1's question: were the 15 faults that got by of a kind that could have been named before the build? About 11 of them, yes.** All 15 were the tests' gaps: the code was right in each.

- **Eight in `said.ts`, a wrong word or exit: yes.** What a run says has a few inputs (ran, from the cache, failed, not known), and each word is right for some of them. A table of those, written with the design, is the cases. Nobody made one, me included.
- **Two that would have left a test silently not run: yes.** "No `contract.sum`, now or before" and "held to the last right run" are both the rule's own edge: what's compared, and with what.
- **The scenario whose Rule is `blocked-by`: yes.** A tag on what holds a thing, and not on the thing, had already caught us.
- **The other four: no, or not cheaply.** A file with a space in its name, one package's name beginning as another's, a folder named README, and a pass from a shared cache. Planting faults is how those are found.

**What cost time**

- **I signed off before finding the one that mattered.** `dalbo`'s `quick-unit` named every package's source, and cl-rp1 found it by reading. All 69 of my faults were in `src/quick/`, and that one was in a `moon.yml`: I'd planted faults in the code and none in its settings.

**What I'd suggest**

1. **Where a slice says something of a run, its design has the table:** each thing that can have happened, and the words for it. The builder's and the checker's cases both come from it.
2. **Faults are planted in the settings too,** `moon.yml` and the lint's config, wherever a slice's rule is held by one.
