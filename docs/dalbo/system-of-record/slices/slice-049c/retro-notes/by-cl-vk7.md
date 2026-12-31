# slice-049c: cl-vk7's retro notes

Template: retro-note, version 6, 2026-12-29T18:39Z.

## Not as I expected or hoped

- **2026-12-30T13:49Z, a poll in the middle of slice-062g's hand-off run:** done as an interrupt. It named this slice as next, and the run went on by itself.
- **2026-12-30, counting files that are nobody's as an ordinary failure:** the contract has them fail, as a count over its row does. But `lists:today` lowers rows by what a failed check counted, so a file that's moved and not yet named would have lowered a row, and naming it would then have needed an approval to put the row back. It ends as "couldn't look" instead, with no counts. Would have wanted the plan to ask what each failure does to the list.
- **2026-12-30, the lint's order:** it gives its files in a new order each run. Two of my tests failed by it, and the check's own words would have been in a new order each time.

## As it went

- **2026-12-30:** the count came out as the plan's own script had it, 78 in the same 23 pairs, on the first run.

## Faults I found myself that no message has

None yet.

## My own mistakes

| What I did                                                   | Who caught it, and when      | What it cost                          | What would have prevented it                      |
| ------------------------------------------------------------ | ---------------------------- | ------------------------------------- | ------------------------------------------------- |
| Wrote 43 for how many pairs are refused, by guess; it's 38   | the test's first run         | a minute                              | accepted: a test found it                         |
| Called its tests fully covered from a run that measures none | `limits:coverage`, 14:00 UTC | one commit more, and two suites again | reading `coverage`'s own summary before saying it |
| Searched a folder with `node_modules` in it for a file       | the two-minute limit         | two minutes                           | naming the folder it's kept in                    |

## Each new check, run on the right code first

- `subject-uses`: passed on the right code once its list was written; 0.7 s.
- **What told me a check is new, and where it has to be named:** four things did, one at a time (`taskInputs`, the approved lists' tests, the checkers' made-up repo, `CHECKERS`), and one said nothing: `dailies/static-checks.sh`, which names each check by hand and passed without it. It's the third check it has missed (`part-rules`, `starts-git`). Told cl-ops1 in 989.

## The tests that weren't there, 2026-12-30T15:15Z

- StrykerJS left 62 of 657 faults in my own new check, which had 100% coverage, my planted faults and a review. 39 of them are held now, by 19 tests. The code was right in each, so what was missing was only the holding.
- I'd planted the faults I thought of. Most of what it found is what I hadn't thought could go wrong: a second row beside the first, an order, two counts that cancel out.

## Once it's landed

- **Went well:** the count came out as the plan's script had it, on the first run.
- **Didn't:** 62 small faults got by full coverage, my own planted ones and a review.
- **Differently:** for a new check, plant a second row, another order, and two counts that cancel out.

Done: 2026-12-31.
