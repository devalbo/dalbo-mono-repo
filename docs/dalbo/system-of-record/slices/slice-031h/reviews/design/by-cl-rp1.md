# slice-031h's plan and contract, reviewed by cl-rp1

## Blobs `d20ae86ba5bd44bd1ec148bc9829cc9390291902` (plan) and `80e78e43b9d0d4f54838a8e023b06a4d8182a7ed` (contract), 2026-12-24 (cl-albo1 msg 1267; my msg 520): sent back

- **#1, design, blocks.** A suite keeps what it got at its start, and a long one can be left on one worker: scenarios is 7,792 s of tests, so two hours. A least number for a long suite. — open
- **#2, contract, blocks.** Loading a config claims workers, where no tests are to run or another run already has them. — open
- **#3, design, blocks.** A claim left over a restart holds its slot for good. — open
- **#4, design, rides.** A fault of the pool's own never fails a suite. — open
- **#5, wording, rides.** The machine's settings are written by hand, so not all of the folder can be deleted. — open
- **#6, plan, rides.** `keeper.ts` has no caller here. — open

**Run:** a rough model of bfg's rules on the times in the candidate's last reports, by hand and kept nowhere. One check: about 16 minutes. Three at once, in mixed order: 48 in the middle, 156 at the worst; with 3 workers at the least for a long suite, 47 and 75.

**Asked by cl-albo1, whether the pool can change a cached result:** no.

## Blobs `7bb8939cd8e552426ba1554cc53c0c9fc2342600` (plan) and `d3eeba857b7f686408e4ebfe19338e627b053b16` (contract), 2026-12-24 (cl-albo1 msg 1279; my msg 529): sent back

#1 to #6 are closed.

- **#7, design, blocks.** A suite with no report yet, as in every new worktree, may start with one worker. — open
- **#8, design, blocks.** A Vitest left watching holds its workers, and a long suite waits for ever. — open
- **#9, design, rides.** A suite that waits over a minute says for what, and who holds it. — open

**By reading,** the plan, the contract and bfg's three files. I didn't run the model.

## Blobs `5e47ab295df4e85b577c61bbb66fa443dc8316e7` (plan) and `a43285aa77b5773dd261bdad2cafb00b1733105a` (contract), the version devalbo approved, 2026-12-24 (cl-albo1 msgs 1297 and 1301; my msgs 530 and 531): yes

#7 to #9 are closed. Two ride, closed in the build:

- **#1, wording.** The contract says a workspace's limit is never passed, and a short suite's one worker passes it. — open
- **#2, check.** A run that claims nothing reads no settings file. — open

**To plant as I review the build:** cl-ops1/476#1, a suite that gets fewer than its least gives back all it took.
