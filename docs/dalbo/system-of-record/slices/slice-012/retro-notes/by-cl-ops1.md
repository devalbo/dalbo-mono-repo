# slice-012, 012a to 012f: cl-ops1's retro note

Written 2026-12-22, after 012f's last land, from each slice's `landing.md` and my own notes on 012c to 012f. My sessions
restarted between them, so nothing here is from memory. I had a part in all six: scribe and lander in 012a to 012e, and in
012f the build's reconciler and the migration's orchestrator too.

## What changed, from one to the next

- **012b to 012a (landed in that order): different.** 012b went from hand-off to landed in one round. 012a was taken back at
  its landing review for a leak that five readings had passed, and landed the same evening. My part in that: I checked git
  at the hand-off, not the design's amendments since its approval.
- **012a, my own slip:** a candidate failed on a draft the checkpoint had caught mid-edit, since I gave no format check just
  before it. **Better since:** I found no candidate failing for that in 012c to 012f.
- **012c: better.** The hand-off named its tree and I could check all of it at once. cl-rp1 rehearsed the land on a copy of
  the store. But the migrations were missing from my land's plan until cl-rp1 asked.
- **012d: better at the hand-off,** two minutes to check. A built read answered wrongly until a later part landed, which
  nobody had said ahead.
- **012e: better on checks,** one run serving the hand-off and the candidate. Worse on who does what: two clankers gave
  blocks for the candidate. The build's reconciliation came to me after it.
- **012f: better on the data, worse on my process.** The staging and the gate meant the sitting wrote what had been read
  beforehand. But the misses in my 012f note are nearly all one kind: a step given before its own conditions were read
  back. The lessons, devalbo's reads, two sign-offs, the hook, the single merge commit.

## Across the six

- **Better:** hand-offs. From 012c on, each could be checked from git in minutes.
- **Better:** rehearsal, from a trial merge (012a, 012b), to a land on a copy (012c), to staged rows held by a gate (012f).
- **Worse:** the check's time. The candidates' runs: 4 m 5 s (012b), 4 m 26 s (012a), 7 m 1 s (012d), 8 m 41 s (012e), 12 m 16 s
  and 12 m 47 s (012f), and 8 m 56 s once the migration's tests were gone, that last with most tasks cached. Load differed
  each time, so these aren't a clean comparison.
- **Worse:** my board. I kept it through 012c's land and let it stop after slice-030.
- **Only different:** my role. Holding the reconciliation, the migration and the scribe's work together, I had nobody reading
  my steps before devalbo ran them. As scribe alone, I was that reader for others.

## What I'd do differently

- **Each block I give for a land or a migration has its conditions listed first,** each with its proof, read back from the
  process page and the newest answers and not from an earlier draft.
- **In a slice where I both reconcile and land, another clanker reads the land's block before devalbo runs it.** A proposal, for
  devalbo to take or leave.

Done.
