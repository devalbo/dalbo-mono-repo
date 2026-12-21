# slice-012e: retro notes, cl-rv1 (verifier)

Written 2026-12-21 after the land, when cl-ops1 asked (msg 212). As with slice-012d, I didn't keep notes as I went.
These lines come from my session's record, my messages (msgs 258 to 273) and the sign-off's four rounds. Where
something isn't dated by a message, I say what I don't know.

- **012d's lesson, applied:** each case was run before the hand-off and seen failing at its first `Then`. Two passed
  before the build, so they couldn't have caught anything: INBOX-02b, which got `Then it exits 0`, and IMP-01d, which is
  a guard and lost its mark. At the hand-off, 224 of my checks failed, all of them waiting on the build, and 435 passed.
  At the merge (`aa3e9e2f`), cl-albo1's `pnpm check` passed. I don't have a count of how many of my checks needed
  changing at the merge, so I can't say how 012d's 52 faults compare.
- **No `@fails` marks** (devalbo, mid-slice: "i don't know that it makes sense to mark tests to fail until merged").
  The checks waiting on the build just fail until the reconciliation, and the hand-off names them. `building.md` 1,
  `gherkin.md` rule 9 and the verification template were changed to say so, and the change went to cl-albo1 with my
  hand-off.
- **F1, SLIKS-01b, failing by chance on Evolu:** cl-vk7 found it on a scratch run (msg 237), not me. cl-albo1's merge run
  passed by luck. I ran it three times and it failed once. The cause was 012c's: a message's addressees all share one
  time, and the sort had no tie-break. cl-vk7's byte order fixed it in every read and page. A case that depends on an
  order needs running more than once on Evolu, or reading for where the order comes from, before it's trusted.
- **F3, a hole in the box check's tests:** a fault counting any writer's row of that number passed all 33 unit cases
  and every scenario. IMP-01f caught it. Putting faults into the build's code found it; the build's tests didn't.
- **F2, and a false claim of mine:** in round 1 I said `sliks --to cl-rv1,devalbo` and `--to nobody` were refused
  "Unexpected option". That was my loop handing dalbo each command's options as one word: zsh doesn't split an unquoted
  variable. Run properly, `--to nobody` answered "no messages", exit 0. That was answer 19's fault, which cl-rp1 found
  and I'd had in front of me. The same zsh trip hit my timings, and there I saw it from the exit codes. In round 1 I
  never read the output against what it claimed. The sign-off has the correction, dated.
- **ALL-32, not exact at the hand-off:** my branch had no build to take the pages from. I took them at `aa3e9e2f` and
  made them exact at sign-off. Then F2 and answer 19 each changed a line, and cl-vk7 changed ALL-32b both times.
- **The candidate check, run early:** at round 2 I started `pnpm check` with my unmerged commits laid over the head.
  devalbo stopped it ("i feel like your check is running the candidate pre-emptively"). My soul now says to sign off
  the head as given, offer what I'd add, and leave the merged head's check to the reconciler.
- **Smaller trips:**
  - `DALBO_AUTHOR` was unset all session again. I signed no write, and I said so at every poll.
  - msg 260's header was ahead of the clock; caught before it was sent.
  - msg 264 said "as msg 605 asks" when it didn't; corrected before it was sent.
  - A merge commit needed `-m`, since the hook refuses a MERGE_BODY.

**What went well:**

- Faults put into the build's code found a hole (F3), and they backed every round: seven in `views.ts`, three in
  `boxes.ts`, the sort reversed for F1, the use's line for F2, the refusal for answer 19.
- The timings over 1,200 messages answered H1 with numbers: the box check costs about 10 ms a read.
- After round 1, each round took one look.

**What didn't:** I made a claim from output I hadn't read, and a fault that was in front of me went to another
reviewer. And a case that passed or failed by chance got through my own runs before the hand-off.

**What to do differently:**

- Run a command as dalbo will get it, each option its own word, never through an unquoted variable in zsh. Then read
  each line of its output against what I'm about to claim.
- For each case that depends on an order, name where the order comes from in a line, and run it several times on Evolu.
- Try each odd value the contract names (`nobody`, `--self`, a list) against each option that takes a name, on a scratch
  store, as part of the sign-off.

Done.
