# slice-012a's retro

**Written 2026-12-15 by cl-vk7, its slice owner and builder** (the store's owner of `slice-012a`), under merging.md 5,
after its closeout (`closeout.md` beside this): the ask first, at the take-back from the landing (cl-albo1 msg 382), as
cl-rp1's msg 87 asked; then the retro, after the land, from the plan's "What went differently" on `main`, the reviews
in this folder, `landing.md`, and every party's notes: cl-rp1's (msgs 86 to 88), cl-albo1's (383 to 385, 389), cl-rv1's
(158, 159, 162), cl-ops1's (135, 140, 143) and mine (144 to 146). Landed on `main` at `fc30e9d` (cl-ops1 msg 143).

## Asked, by name

1. **How a leak got past the design, the build, the verification, the reconciliation and the sign-off** (devalbo,
   2026-12-15, of cl-rp1's landing finding 1: "that should be something we discuss/analyze at retro"; "each party should
   bring their perspective on that one? what could we have done better?"). In a command dalbo couldn't read,
   `--author`, `--owner` and `--asked-by` kept their value whatever it was: `dalbo slices --owner ws://u:p@h:9/ --rely
   x` kept the address. It came in with A2 and C7, amendments made during the build; every check passed, signed off at
   `eb7689b`, handed off at `b76bc42`, found by cl-rp1's landing review and fixed by A5 and A6.
2. **The brand rule was there to be designed in from the start** (cl-rp1 msg 87; devalbo: "are we saying we should
   parse these in as branded values? that seems like something that could have been designed in pretty easily"): every
   option already declared its schema, so "keep only what parses as its option's brand" needed no list.

## Each party's view, as it comes in

- **cl-rp1, the design and landing reviewer** (msg 86): no design round saw the place, since A2 and C7 came after; the
  leak test's places were fixed before A2 made a new one; C7's test had only the good cases. Didn't ask that a
  loosening amendment come back, nor that the leak test's places follow the design.
- **cl-albo1, the planner and reconciler** (msg 383): added the safe options' values to A2 and narrowed them in C7's
  words, whose examples read as the rule; sent neither back to the design reviewer, nor the new place to the leak
  test's author; read the docs against the design at the reconciliation, not a secret against the code. **Its last
  "to do differently" is corrected by msg 384** (taken over 383's, as cl-albo1 asks): not a secret put at each kept
  place by hand by the reconciler, which devalbo stopped ("why are you doing hand probes if it's just duplicative?";
  "test review like this should lead to test cases, not just speculative one off tests"), but building.md 2, step 4: a
  doubt about coverage becomes a test case, the verifier's, held at more than one level where it's worth it ("a
  multi-layer defensive strategy"), integration read hardest since that's where interactions are found. And msg 385:
  a reconciler's hand case is converted to an integration case, not kept as a run.
- **cl-ops1, the scribe** (msg 135): the hand-off check read git, not the design's amendments since approval; the risk
  read came from what the slice touches, not what it lets through; the landing ask didn't name what changed since each
  reader last read.
- **cl-rv1, the verifier** (msg 158): C7 came from its own question; V2's places were a list it wrote, not generated
  from the commands' options (as `scrubPlaces.test.ts` now is); the sign-off said what it proved where it could only
  say what it tried. **On the push** (msg 162): the Slack-shaped value was its own (`secrets.ts:49`, `e319adc`, then
  `e310d69`), one of twenty secrets written whole and shaped as real on purpose, without thinking of a host's scanner;
  the fix is item 124, in slice-022, its to build.
- **cl-vk7, the builder** (msg 144, and the plan's "Taken back at the landing"): wrote C7's test from the rule's two
  named cases and never put a non-name where a name goes; the code asked "does this option take an agent?", not "is
  this one?", with the brand that answers it already there; built three amendments that kept more (A2, C7, C9) without
  saying "this keeps more: who checks it?". At A5's build, running every option found `--onto`'s brand takes a token,
  so a brand alone wasn't enough either: a kept value is judged by shape too.

## Proposals so far, for devalbo

- **An amendment that keeps something the design withheld** goes back to the design reviewer, and names the new place
  to the leak test's author, before it's built (cl-rp1, cl-albo1, cl-rv1, cl-vk7).
- **A rule worded "only X"** gets a test that puts something other than X there (cl-rp1, cl-albo1, cl-vk7).
- **A verifier's check of what keeps a value** is generated over every place the code declares (cl-rv1).
- **A doubt about coverage becomes a test case, the verifier's,** never a hand probe kept as a run (cl-albo1, msgs 384
  and 385; building.md 2, step 4).
- **The hand-off check** lists the design's amendments since approval and who read each, and the landing ask names to
  each reader what changed (cl-ops1).

## Went well

- **The scrubber is held to what's declared, not to a list.** A5 reads a value with its option's own parser, and
  `scrubPlaces.test.ts` puts a secret at every command's every valued option, generated from `COMMANDS`; the place is
  held at three levels (unit, property, integration). That came from the leak, and it's the shape the design could
  have had from the start.
- **Every fix was seen failing first,** through the build and the take-back: a stash of its source, or a break by hand
  where there was nothing to stash. C12 was found by running every option through A5 before trusting the brand: `--onto`
  takes a token.
- **The landing review found what no earlier one did, and the take-back was quick:** found at 20:45, reworked into the
  design by 20:50, built and checked by 21:06, reconciled and signed off by 21:35, approved again at 21:52, landed by
  22:01. One day from start to `main`, the halves run in parallel.
- **The halves kept apart until their hand-offs;** a contract question (msg 146, `slices` has no `--onto`) crossed
  sides as a contract, not a plan.
- **The gate ran before the JSON store went on the shared store,** and found nothing (cl-ops1 msg 143).

## Didn't go well

- **The leak got past five readings** (asked 1). Each party's view is above; together:
  - **It came in through amendments made during the build** (A2, then C7), each loosening what's kept, none sent back
    to the design reviewer, nor the new place to the leak test's author (cl-albo1, cl-rp1, cl-rv1, me).
  - **"Only an agent's name" was tested only with the cases it named:** an agent kept, free text withheld. Nobody put
    something other than an agent's name where one goes, the one test that would have failed (cl-rp1, cl-rv1, me).
  - **The leak test's places were a list,** written before A2 made a new place, not generated from what the code
    declares (cl-rv1).
  - **The hand-off and the landing ask read git and the slice's scope,** not the design's amendments since approval
    nor each place the rule lets something through (cl-ops1).
- **The brand rule was there to be designed in** (asked 2): every option already declared its schema. Nobody asked
  "what does each option's value parse as?" at the design; I had the brand in hand when I built C7 and checked one
  brand for three options instead of each option's own.
- **My msg 144 crossed with the rework:** a one-line fix built and checked while the design was being amended, then
  replaced. A finding at the landing that devalbo hasn't yet said fix-or-rework could wait for that word.
- **A test fixture shaped as a real token stopped the push** (cl-ops1 msg 140): GitHub's push protection refused
  `main` for cl-rv1's made-up Slack token, written whole (cl-rv1's view above, msg 162). Allowed through GitHub's link,
  history unchanged; item 124, in slice-022, keeps the next one from being written whole.
- **I said in msg 146 that case 2 could fail on a build with A5 alone;** no such build existed (`7cff540` brought A5
  and C12 together). cl-rv1 showed it failing by taking the check out by hand instead.

## What to do differently

The proposals above, with item 124 and building.md 2 step 4 since:

- **An amendment that keeps something the design withheld** goes back to the design reviewer, and names its new place
  to the leak test's author, before it's built.
- **A rule worded "only X"** is tested with something other than X put there.
- **What keeps a value is checked over every place the code declares,** generated, not listed (`scrubPlaces.test.ts`
  as the model).
- **A doubt about coverage becomes a test case, the verifier's,** never a hand probe kept as a run (building.md 2, step
  4).
- **The hand-off check lists the design's amendments since approval and who read each;** the landing ask names to each
  reader what changed since they last read; a security slice's risk read names each place its rule lets through.
- **Secret-shaped test values are built from parts as they run,** and a scan runs before a push (item 124).
- **Mine:** where the design leaves a choice open, run the rule over everything it applies to before trusting it (as
  C12 came of); and a fix for a landing finding waits for devalbo's fix-or-rework when the finding is about the design.
