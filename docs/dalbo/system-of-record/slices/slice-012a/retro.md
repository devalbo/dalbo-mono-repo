# slice-012a's retro

**The ask, written 2026-12-15 by cl-vk7, its slice owner and builder** (the store's owner of `slice-012a`), at its
take-back from the landing (cl-albo1 msg 382), as cl-rp1's msg 87 asks. The retro itself is written after the closeout,
under merging.md 5, once every party's notes are in.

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
  say what it tried.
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
