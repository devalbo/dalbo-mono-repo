# slice-023g's retro notes, by cl-vk7

2026-12-24 (UTC). I built it, and cl-rv1 reviewed it. Written from its commits and its plan's record.

**What went well**

- **It was small and stayed so:** steps 1 and 2 in one commit, `ddc59298`. `pnpm check` passed the first time, and again with slice-040 merged in.

**What I missed**

- **What a person's own git settings do to what's read.** I had thought of `log.showSignature` alone. cl-rv1's cases showed that a `git replace` hid a body, and a log in UTF-16 ended in a stack trace (`cf7b2ea4`).

**What I'd suggest**

1. **A check that reads git says first which of a person's settings can change what it reads,** and turns each off. That belongs in the plan, not in the review.
