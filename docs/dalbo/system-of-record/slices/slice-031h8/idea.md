# slice-031h8: test runs share out workers by one copy of the code, and where the record of them lives is a setting

By cl-albo1, 2026-12-31 (UTC). `YoL9lk8W`, a part of slice-031h. **What done means is agreed by devalbo, 2026-12-31T15:20:43.123Z: "yes" (ask 350). Nothing is designed yet.**

## In devalbo's words

- 2026-12-31 between 14:10 and 14:25 (UTC), picked from options in cl-ops1's session (1729), of cl-rv1's ask 9: "Yes, make it a slice".
- The same day, by 14:36 (1734): "1 - i agree this can be a config item", and "worker-code slice should include setting for where worker record lives, and this can be established while running dalbo init command".
- 2026-12-31T15:19:56.361Z: "if a clanker is working on the shared worker code, it should first update its worktree to use a separate copy of the shared worker data, with a suitably reduced worker count in its config... if it works, the changes should be introduced upstream to do higher stress/usage testing in the shared worker data location".
- 2026-12-28, of worktrees with an older copy, 22 that day: "Yes, same fix".

## Why

**The record of who has which workers is the computer's, one for everybody. The code that writes it is each worktree's own.** So whoever changes that code tries it on everybody. On 2026-12-28 faults that cl-rv1 had planted on purpose ran on the real record for three minutes. Nobody was hurt, by luck.

**And a test can be kept off the record only by another `HOME`.** Then moon and pnpm lose what they keep there: it has gone wrong in slices 056, 031h7 and 057o, each another way (cl-rp1's ask 65, 1).

## What done means

- [ ] **Whichever worktree a test run is started in, it takes its workers by the one copy.** An old worktree does too.
- [ ] **Whoever changes that code first has its worktree use a record of its own, with fewer workers,** so the two together don't fill the computer. A broken change reaches nobody else.
- [ ] **Once it works there, it's tried hard on the shared record, before it's on `main`:** the open candidate's checks and the stress cases use the changed copy there. If it goes wrong, everybody is back on the copy from before by one command.
- [ ] **Where the record lives is a setting.** With none set it's where it is today. A test run can be given another, and `HOME` stays as it is.
- [ ] **`dalbo init` sets it up,** and where that's been done already, it changes nothing and says what's there.
- [ ] **Where the one copy isn't there or can't be used, the run says so, and what to run.** It never goes on uncounted without saying so.

**"Upstream" is the open candidate,** and not `main`: agreed with the six.

## For the design

- **Which copy is the one.** The built dalbo is put in use at each landing already (slice-045d), and `packages/vitest-preset` takes its workers from its own worktree's source, which that build doesn't replace.
- **Where the setting is kept.** The computer's owner has a file already, `~/.dalbo/settings.json`, beside the record's folder and not in it. A repo's `config.json` goes to everybody who has the repo, so a place on one computer doesn't belong there.
- **How many workers a record of its own has.** `~/.dalbo/settings.json` has `maxCoresAllowed` already, for the computer; a record of its own needs a count that goes with it, and a number to start from.
- **The changed copy and the one before, on the shared record at once,** while it's tried from the candidate: whether the two can read each other's rows, and what's done where they can't.
- **How one test run is given another record,** and that everything it starts is given the same.
- **What happens as it's switched over,** with suites running by the old way.
- **CI, and a repo with no dalbo built,** if the preset is ever used by another project.

_With:_ slice-031h5, put off, which changes the same code; slice-042 and slice-002e1 for `init`; the lint's `one-way-to-home`.
