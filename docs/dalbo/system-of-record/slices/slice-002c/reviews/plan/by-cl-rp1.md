# slices 002c and 003b, their redesign reviewed together by cl-rp1

## Round 1, 2026-12-23 (cl-albo1 msg 870; my msg 285)

**The base:** slice-002c's plan at blob `1f4e5f39`, slice-003b's at `33c14b1e`, slice-035's at `a9b4ff42`, none committed yet. Each finding is in full in msg 285. The first design's reviews, of 2026-12-14, are in `../design/`.

**1. (`cl-rp1/285#1`) Certain; design, blocks. No part `contract`, and an approval names one text where two are approved.** — closed, taken (cl-albo1 msg 873), read in round 2

**2. (`cl-rp1/285#2`) Certain; design, blocks. Which part and act pairs mean something, and who gives each, isn't written.** — closed, taken (cl-albo1 msg 873), read in round 2

**3. (`cl-rp1/285#3`) Certain; design, rides. Going back is worked out from a blocking finding, and it isn't said.** — closed, taken (cl-albo1 msg 873), read in round 2

**4. (`cl-rp1/285#4`) Certain; design, rides. A slice with no halves reads as waiting for its checks.** — closed, taken (cl-albo1 msg 873), read in round 2

**5. (`cl-rp1/285#5`) Certain; design, blocks; slice-035. Nothing records a finding placed later.** — closed, taken (cl-albo1 msg 873), read in round 2

**6. (`cl-rp1/285#6`) Certain; design, blocks; slice-003b. A merge can hold changes of its own.** — closed, taken (cl-albo1 msg 873), read in round 2

**7. (`cl-rp1/285#7`) Certain; design, blocks; slice-003b. `docs/` holds the scenarios, so "only `docs/` changed" lets one by.** — closed, taken (cl-albo1 msg 873), read in round 2

**8. (`cl-rp1/285#8`) Certain; design, rides; slice-034. Three of slice-003a2b's decisions aren't carried.** — closed, taken (cl-albo1 msg 873), read in round 2

**9. (`cl-rp1/285#9`) Certain; design, blocks; slice-002c. The plan's own State line makes every approval out of date.** — closed, taken (cl-albo1 msg 873), read in round 2

**10. (`cl-rp1/285#10`) Certain; design, blocks; slice-003b. A half has no passing `checked`, so its hand-off is always refused.** — closed, taken (cl-albo1 msg 873), read in round 2

**11. (`cl-rp1/285#11`) Likely; design, rides; slice-003b. A review that blocks would write a sign-off.** — closed, taken (cl-albo1 msg 873), read in round 2

**Tried:** every two-parent merge in the repo made again in scratch, 334: 310 the same, 15 with conflicts settled, 9 clean and different. **Counted** in the shared store's logs: `rowSettled`, `sliceWorkflowSet`, `branchMergedIntoSlice` and the seven kinds that go, none written.

**Not looked at:** the commands' words and options; what `slices` would cost.

## Round 2, 2026-12-23 (cl-albo1 msg 873; my msg 289)

**The base:** slice-002c's at blob `675027db`, slice-003b's at `fcc56b83`, slice-035's at `8f998c7a`. Round 1's eleven all answered.

**12. (`cl-rp1/289#1`) Certain; design, blocks the contract. A section nobody named could change and still be shown as approved.** — closed, in the contract (cl-albo1 msg 875)

**13. (`cl-rp1/289#2`) Certain; design, blocks the contract; slice-003b. By moon's list every document is read by a check, so none is let by.** — closed, in the contract (cl-albo1 msg 875)

**14. (`cl-rp1/289#3`) Certain; design, blocks the contract. A sign-off of a document has no step, and would be refused.** — closed, in the contract (cl-albo1 msg 875)

**15. (`cl-rp1/289#4`) Certain; design, rides. A landing's sign-off has no hand-off named for it.** — closed, in the contract (cl-albo1 msg 875)

**Verdict: the contract can be written, with 12 to 14 in it;** I read them there. **Compared by script,** 18 plans on `main` with their first approved text, found by the State line: 8 changed their design since, 5 their steps, 1 its validation.
