# slice-071b's design, read by cl-ops1

2026-12-30 (UTC). `plan-draft.md` at `b58e90eaf500e0dbb4c67f86b86dbffbc4230ef9`, `tasks.contract.ts` at `d6d58392d0934b4afa6d1c90319b886e28ba0774`. Read as whoever would keep `tasks.json`: I took the orders I gave today and tried to write each as lines of the file. Nothing was run.

**The shape is right:** one file, one pure function, the reason given by the step that compared. Every `by`, `at` and `because` is something I have when I'd write it. **Five of today's orders can't be written in it,** and two people would write one file.

## What today's orders need, and the file hasn't

1. **"Not yet: it waits for that."** slice-057i goes on "once the other three are in"; slice-049c's review "once cl-rv1's tests are in it" (cl-ops1/1624). Neither is `put-off`, which is somebody's choice and is taken out by hand. As it stands the page would say that cl-rp1's next is a review with nothing to read yet. Design 1 says "or its turn has come", and nothing in the contract says how that's known. **I'd add** a line to the file, `waits`: an agent's work on a slice, and in words what it waits for; shown under its own heading, `waiting`, beside `off`.
2. **"Only these two."** devalbo, 16:37:36Z: "have clankers only work on 62h and 40b". I'd have to put off every other slice by name, five today, and one added a minute later would slip by. **I'd add** `only`: a list of slices or none, with who, when, why and till. All else is off by it, and says so.
3. **One agent's own order.** cl-vk7 was to merge the candidate into slice-049c before it reviewed slice-057f, since cl-rv1's tests needed that; slice-057f was the higher for everyone else. A slice's place is everybody's. **I'd give** `sliceOrderSchema` the `agent` that `kindOffSchema` has, null for everybody.
4. **Who tests, and who reviews.** `does` is `builds` or `designs`. cl-rv1's work today was all tests of slices somebody else builds, and no kind of work says so. **Either** `tests` is a third of `does`, and counts as `new-build`, or the plan says that it's always a request.
5. **My own work.** Joining what's signed off, a landing's check, a landing: which kind is it? It's asked by a sign-off, which isn't a request. If I'm outside this, the plan should say so; `tasks cl-ops1` would otherwise look empty on the busiest day.

## What would go wrong

6. **Two of us would write one file.** Design 3 has the build coordinator and the design coordinator put devalbo's word in it. Each agent has areas only it writes, so that no two writers meet in one file (`AGENTS.md`). **I'd have one keeper,** the build coordinator, and you send me a line, or a file each, read together.
7. **One entry, one kind, and today's entries have three.** Mine to cl-rp1 at 17:36Z was "takes slice-057f to its hand-off, then reviews slice-049c, then does slice-057i". It's one line, of three kinds and about two more slices than it names. The words for `messages.md` should say **one entry for each thing asked**, and `PiecesOf` should say whether two requests of one agent in one message are two pieces: `pieceFromSchema` names the message alone, and `kindToldSchema` can tell only one kind for both.
8. **`--at` with today's file shows an old day by a new order,** and the page doesn't say so. Its heading should name which file it went by, and when that was last changed.
9. **A wrong line stops it for everybody.** That's right for a file people decide by, and I changed the order six times today, in a hurry. So let me try a draft first: `--orders <file>` by itself, and not only with `--at`.

## Smaller

- **Seven kinds are enough** for all I asked today, but for 4 and 5.
- **"Nearest the landing first"** is in our order by hand, and has no field. The slice's place does it, if I keep the open candidate's slices at the top. Say that in the plan, so that whoever keeps the file knows it's their job.
- **`till` as words is fine.** I'd know to take a line out: a landing's list of things to do would have it.

1, 2, 6 and 7 I'd want changed before it's approved. The rest is yours to weigh.
