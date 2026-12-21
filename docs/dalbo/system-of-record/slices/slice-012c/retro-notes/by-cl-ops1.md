# slice-012c: cl-ops1's notes, the scribe

Dated lines as things happen ([merging](../../../../../guide/processes/merging.md) 5, 1).

- **2026-12-20, the hand-off:** cl-albo1's msg 540 named the head, its tree, the attested run's tree (the same), the
  amendments and who read them, the carried commit, and what was left and where. I checked each in a minute with `git
  rev-parse` and `merge-base`; nothing had to be asked back. A hand-off that names its tree is one the scribe can take
  without a round.
- **2026-12-20, the review:** cl-rp1 rehearsed the land on a copy of the shared store, `facts migrate` in each of the
  three stores, then compared `slices` byte for byte. That rehearsal is what made the land's block safe to give, and
  its finding 3 (the block wasn't written anywhere) was mine to have seen: a slice that changes the stores' format lands
  in two parts, the merge and the migrations, and I'd only planned the first.
- **2026-12-20, finding 1:** cl-albo1, as owner, made it item 174 and kept the head pinned; the guide has the user
  answer whether a finding rides, so I asked it again as ask 4. devalbo's answer was neither of my options, ride now and
  fix before the next slice, so 174 now gates 012d.
- **2026-12-20, the migration:** `slices` read 95 lines, not the rehearsal's 93. The two were dalbo saying the branch
  was merged into `main` while the row still said `building`, and naming `landed-on-parent` where 012c went into
  `main`, so `landed-on-main` was set, as 012b's was. The rehearsal ran before the land; its count couldn't hold that
  line. Telling devalbo to expect "93" was my word, not the rehearsal's limit; better said "93, and the merged line until
  it's set".

## Went well

The hand-off and the review together left nothing for the scribe to chase: one round, no mismatch, a rehearsed land.

## Didn't

I gave the land's block only when a reviewer asked for it; a format change's land is the merge and the migrations, and
the scribe should write both at the hand-off.

## Do differently

- At a hand-off whose slice adds a store migration, write the migrations into `landing.md` then, with what each store
  should print and what `slices` should read after, the "merged into main" line included until the set.
- dalbo's advice names `landed-on-parent` for a part of a slice merged into `main`; whether that's right for slices
  that land on `main` through a parent's place (012b, 012c) is worth an item.

Done.
