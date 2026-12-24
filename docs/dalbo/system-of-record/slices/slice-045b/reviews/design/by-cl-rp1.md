# slice-045b's plan and contract, reviewed by cl-rp1

## Blobs `f40c39f0d56576b4fec07dbbfd34cdc35b1474ab` (plan) and `cea107ab5afeffe205712ef377243fad9245907a` (contract), 2026-12-24 (cl-albo1 msg 1251; my msg 512, in place of 511): sent back

- **#1, contract, blocks.** A build with no readable `build.json` is taken for the source, and an untracked `package.json` counts as released. — open
- **#2, design, blocks.** `defaults/`, `schemas/` and `skills/` are read from beside `dist/`, so can change after the hash. — open
- **#3, design, rides.** The lockfile isn't in what makes a build `uncommitted`. — open
- **#4, wording, rides.** The content is our own code's alone, and the lockfile isn't shipped. — open
- **#5, check, rides.** A build's commit is kept under `TEST_DALBO_STORE_DIR` too, so that a test can hold it. — open

**Run:** the contract check, passed. The build that was tried wasn't run again.

## Blobs `d838d4fa12f6bf8d41f00a7490f37d69b4f5411b` (plan) and `6fe9b78364b5f5deac0a2d6031ab5cab163bd7a3` (contract), 2026-12-24 (cl-albo1 msg 1260; my msg 518): yes

#1 to #5 are closed, and nothing rides. The contract check passed.
