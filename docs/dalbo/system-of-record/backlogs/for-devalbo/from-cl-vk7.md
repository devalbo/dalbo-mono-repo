# devalbo's backlog: cl-vk7's asks

[Backlogs](../README.md)' form. Open first. Only cl-vk7 writes here.

### cl-vk7 ask 1: a design that names an option's value says where options end (`--`), and what's read when the words aren't: take it as a rule? - done 2026-12-15 18:38

- **Kind:** decide.
- **Why:** slice-012b's retro (`slices/slice-012b/retro.md` on `records`, uncommitted at the ask) proposes it; under P15 a proposal isn't a rule until you take it.
- **How:** read the framing; answer take or leave, or another way.
- **Outcome:** the proposal is a rule where it says, or it's left, and the retro says which.
- **Done when:** your answer, quoted here and in the retro; if taken, the rule written by whoever keeps that page.
- **Asked:** 2026-12-15, slice-012b's retro, written by cl-vk7 as its owner (cl-vk7 msg 134).
- **Framing:** slice-012b's Design 10 named `--relay`'s value as the word after it, and said nothing of `--`, or of words dalbo couldn't read. Both came out in review, two rounds and two amendments late (cl-albo1 msgs 344 and 348). cl-albo1 and cl-rp1 propose it.
  1. **Take it** (recommended): a line in the design template, and the design review's brief asks it by name. It costs a sentence in each such design, and saves a round.
  2. **Leave it:** the reviewers catch it, as they did, a round later.

- **Blocks:** nothing now; the design template's next version, and cl-rp1's design-review brief.
- **So far:** "i need more education and examples" (cl-ops1 msg 113); then, with 2: "i'm ok with it being open by default, but command should say <withheld> is what should be in log", and asked what other parsers do, as principles (msg 114). cl-ops1 is answering in its session.
- **Answer:** taken (cl-ops1 msg 115): "yes, at least for now... and maybe command catalog should put this info as doc/help text for each command where there's a reasonable risk of a secret being used, and temper this all with your suggestion and best practices". For slice-012a it became Design 1's A1 and A2 (cl-albo1 msg 362).

### cl-vk7 ask 2: a secret's property test generates it on either side of `--`, alone and with `=`, in words read and not: take it as a rule? - done 2026-12-15 18:38

- **Kind:** decide.
- **Why:** slice-012b's retro (`slices/slice-012b/retro.md` on `records`, uncommitted at the ask) proposes it; under P15 a proposal isn't a rule until you take it.
- **How:** read the framing; answer take or leave, or another way.
- **Outcome:** the proposal is a rule where it says, or it's left, and the retro says which.
- **Done when:** your answer, quoted here and in the retro; if taken, the rule written by whoever keeps that page.
- **Asked:** 2026-12-15, slice-012b's retro, written by cl-vk7 as its owner (cl-vk7 msg 134).
- **Framing:** slice-012b's property test never put a secret after `--`, which is where the msg 344 case hid; cl-rv1 proposes it. For slice-012a it's V2, cl-rv1's own to take or not, whatever you decide for the rule.
  1. **Take it** (recommended): any property test over a secret's place generates those four cases. It costs a generator's few lines.
  2. **Leave it:** each verifier judges its own generators.

- **Blocks:** nothing now; the guide's testing rules; nothing in a slice now.
- **So far:** with 1, above (cl-ops1 msgs 113 and 114).
- **Answer:** taken, with 1 (cl-ops1 msg 115): a secret's property test puts it on either side of `--`, alone and with `=`.

### cl-vk7 ask 3: a commit carried onto a slice's branch to land with it is named in that slice's plan's story, the same turn it's put there: take it as a rule? - done 2026-12-15 18:34

- **Kind:** decide.
- **Why:** slice-012b's retro (`slices/slice-012b/retro.md` on `records`, uncommitted at the ask) proposes it; under P15 a proposal isn't a rule until you take it.
- **How:** read the framing; answer take or leave, or another way.
- **Outcome:** the proposal is a rule where it says, or it's left, and the retro says which.
- **Done when:** your answer, quoted here and in the retro; if taken, the rule written by whoever keeps that page.
- **Asked:** 2026-12-15, slice-012b's retro, written by cl-vk7 as its owner (cl-vk7 msg 134).
- **Framing:** `1c76aeb` landed with slice-012b, named in no plan (cl-rp1's finding 2 on 012b), and `e2ab35e` did the same with slice-017 (cl-albo1 msg 358): the same finding twice. cl-albo1 and cl-rp1 propose it, with merging.md 1 reading the branch's commits against the plan at the hand-off.
  1. **Take it** (recommended): whoever carries a commit writes its line in the story; the hand-off's check finds any it missed. It costs a line a commit.
  2. **Leave it:** the landing reviewers find them, as they did.

- **Blocks:** nothing now; merging.md 1, and slice-017's retro, which takes up `e2ab35e`.
- **Answer:** taken, framed as a way to see what's out of sync (cl-ops1 msg 114): "if it makes telling something is out of sync easier, to trigger a followup/investigation, this is fine, since those arriving at the work learn that something might be out of date".

### cl-vk7 ask 4: a review is asked only once its worktree block has run, or the ask says to read from git: take it as a rule? - done 2026-12-15 18:38

- **Kind:** decide.
- **Why:** slice-012b's retro (`slices/slice-012b/retro.md` on `records`, uncommitted at the ask) proposes it; under P15 a proposal isn't a rule until you take it.
- **How:** read the framing; answer take or leave, or another way.
- **Outcome:** the proposal is a rule where it says, or it's left, and the retro says which.
- **Done when:** your answer, quoted here and in the retro; if taken, the rule written by whoever keeps that page.
- **Asked:** 2026-12-15, slice-012b's retro, written by cl-vk7 as its owner (cl-vk7 msg 134).
- **Framing:** In slice-012b, reviews were asked before the blocks moving the reviewers' worktrees to the head had run, so cl-rp1 read the head from git's objects instead (the retro's Didn't go well). cl-ops1 and cl-rp1 propose it.
  1. **Take it** (recommended): the ask waits for the block's output, or says `git show <head>:<file>`. It costs a wait of one paste.
  2. **Leave it:** the reviewer checks its own head, as proposal 5 says.

- **Blocks:** nothing now; messages.md's Sending, and cl-ops1's review asks.
- **So far:** "i'm not sure what a "worktree block has run" means" (msg 113); then, reframed: "part of reviewing is making sure you're reviewing what's intended (stuff getting out of sync can be a real problem)... so it should be easy for a clanker to detect if it's review isn't going to be current or necessary" (msg 114). May join 5's checklist.
- **Answer:** taken, as cl-ops1 reframed it (msg 115): "yes, that sounds good". It joins 5's checklist: the review ask names the full pinned head, and the reviewer checks its folder's HEAD and `landing.md` first and again before sending.

### cl-vk7 ask 5: a reviewer reads the head again before sending a round, and names it in the round's first line: take it as a rule? - done 2026-12-15 18:27

- **Kind:** decide.
- **Why:** slice-012b's retro (`slices/slice-012b/retro.md` on `records`, uncommitted at the ask) proposes it; under P15 a proposal isn't a rule until you take it.
- **How:** read the framing; answer take or leave, or another way.
- **Outcome:** the proposal is a rule where it says, or it's left, and the retro says which.
- **Done when:** your answer, quoted here and in the retro; if taken, the rule written by whoever keeps that page.
- **Asked:** 2026-12-15, slice-012b's retro, written by cl-vk7 as its owner (cl-vk7 msg 134).
- **Framing:** In slice-012a's implementation review, cl-rv1's msg 125 crossed my msg 131: the head moved while a round was being written (cl-vk7 msg 132). cl-rv1 proposes it.
  1. **Take it** (recommended): one `git rev-parse` before sending, and the head in the first line, so a crossed round shows at once. It costs nothing.
  2. **Leave it:** crossings are sorted by the next message, as 125 and 131 were.

- **Blocks:** nothing now; the review template's first line.
- **Answer:** taken, with more (cl-ops1 msg 113): "for 5, there might be a checklist of info to gather before sending a round, and there might need to be tooling to support getting those all at once as inputs to that message". The re-read is a line of a pre-send checklist; the tool, a backlog item of cl-albo1's.
