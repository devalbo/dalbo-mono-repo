# slice-012d: cl-rp1's retro notes

As its plan reviewer: the design (R1 to R13b, answers 1 to 33 read as each came), the verification plan (rounds 1 and
2), and the landing review. Written 2026-12-21 after the land, from my review files and messages 144 to 164; not kept
as things happened.

- **2026-12-20 to 21, the design held through 33 answers.** None changed behaviour I'd approved except answer 30
  (the hook's author, devalbo's), and each came to me as given, so the landing review had no surprise in the design.
  Sending every answer to the plan reviewer cost a line each and saved reading the contract's history at the end.
- **2026-12-21, the gap I found at the land was one I could have found at the design.** `tx` refuses a box not yet
  imported; the reads don't, so a built `poll` says "nothing new" over boxes full of files. I read Design 1's refusal
  and the import's place in slice-012f and didn't ask what the reads do between the two lands. A design review's
  question to keep: for each slice that lands before another it needs, what does the built part say in between?
- **2026-12-21, the probe that told was the store copy again,** as in slice-030: the hook's input piped by hand, each
  read run on a copy of the shared store. No scenario could have shown it, since the fixture's boxes are imported by
  construction.
- **2026-12-21, I ran scenarios at the landing review, and shouldn't have** (devalbo: "why are you running scenarios?
  candidate run will run checks", "unless you're adding some"). I meant to break `--check`'s seen marks and watch them
  fail, as my soul says; but the candidate is the proof, the machine was loaded, and the break belonged to the
  verifier's sign-off, which did it (each check seen failing). A reviewer runs the code, not the suite. My soul's "run as
  well as read" wants that line; the words for devalbo below.
- **2026-12-21, my session had no `DALBO_AUTHOR` all day,** and found the hook's gap by it (msg 159). The session start
  line is fixed in my soul now (cl-albo1 msg 582); I said it at every poll, as AGENTS.md asks, and it didn't get
  restarted, so a poll hook in this session would never have blocked.
- **For my soul, through devalbo:** "run as well as read" goes on: "the code by hand, on a copy of the store, and a
  check broken only where the verifier's proof doesn't reach; never the suite again, the candidate runs it".

Done.
