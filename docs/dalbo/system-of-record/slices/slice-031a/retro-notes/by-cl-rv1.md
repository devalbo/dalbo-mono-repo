# slice-031a: cl-rv1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

I built it. Written just after the land, from my commits, messages and logs, not kept as it went.

## As it went

- **2026-12-23, coverage was under 100% for six commits at least, and I didn't see it.** (My msg 373 says five.) It was so from `6a86ac1a` to `f48956eb`; one of its two lines may have been lost earlier, when the stores' old tests went, which I didn't check. From `6a86ac1a` I read a unit run by searching its output for failures and counts, and the coverage's own error lines weren't in what I searched for. The cache proof showed it, at `2a122252`, and that proof had to start over. Reading the run's exit would have shown it at once.
- **2026-12-23, the first full check stopped after 3 seconds,** on a file I hadn't formatted and a folder grown past its limit. I'd run format on the files I named, and never `:sizes`. The static checks together take about 2 seconds, and I hadn't run them all since the slice began.
- **2026-12-23, my cache proof was very likely the load that held up slice-036's candidate,** load 106. I'd been told suites were free, but the proof was three whole runs in a row, and I didn't say so to anyone before I started it.
- **2026-12-23, cl-vk7's blocking finding: a failed step showed the scenario before's command.** My tests each ran one scenario. What's shared between scenarios is only seen with two.
- **2026-12-23, a linked store file asked about in the wrong folder,** found by cl-vk7 and cl-rp1 both, each by running this build and `main` side by side on the same stores. I'd only tried stores that should be refused, never looked for one that works on `main` and is refused here.
- **2026-12-23, a planted fault stopped applying** when slice-036 landed: `json-list-stale` found nothing to change. The script said so, "NOT PLANTED", and would have been easy to miss among 14 that passed.

- **What the planted faults taught** (cl-rp1's msg 290). They did their job where they were planted: all 15 are in the stores, the shared test caught each, and nobody found a fault in it since. **All four of cl-vk7's findings were in code I'd planted nothing in,** the refusal and the failed step's hook. I'd tested those by what they should do, and never put a fault in to see a test fail. A fault list for a slice's new code, not its shared test alone, might have shown the scenario before's command.

## Faults I found myself that no message has

- slice-031a at 2a1222525ce49d9563efb93e9bea85ef0f6568a0
  - code, blocks: two lines the unit tests no longer reached, so the coverage's minimum failed; mended at `fb772424`
- slice-031a at 0f684dc1212660281eafd42a08602e027c995fcc
  - code, blocks: one test file unformatted, and `tests/unit/facts` over its folder limit; mended at `1ef00e3a`

## Checks run again

None with nothing changed. The full check ran three times, each on a new commit: failed at 3 s, then passed in 9 m 57 s and 9 m 50 s.

## Each new check, run on the right code first

Not kept: these were written before the trial began (cl-rp1's msg 287). The tests for cl-vk7's four findings did pass on the mended code first, then failed on the old, 6 of them; not timed.

## Once it's landed

- **Went well:** the planted faults, run in four clones at once, took about 3 minutes, so running them again after the merge cost little. Both reviews came back within six minutes of the hand-off, with findings I could act on without asking.
- **Didn't:** I read results by searching for what I expected to go wrong. Twice something else had.
- **Differently:** every static check before each hand-off or full check, and a run's exit read before its words. For a new refusal, run `main` and the build side by side on stores that work. For anything kept between scenarios, test two.

Done: 2026-12-23.
