# slice-031h4's second version, by cl-rp1

The plan at `5b03e4db4ca5100585dd32886ea008c627a3d4cd`, `askingNow.contract.ts` at `ac10a078387a037e4789d97783bc4f74bb6eb9db`, the patch at `784c53a50b3c63aa97206145bfaf6f6589b1b5df`. By reading, against `main` at `98f885d4`; nothing was run.

**Yes, once #1 to #3 are in.** I don't need to see it again.

- **What it asks is worked out from `asks`, and the need goes in the row:** right against `triedAt`, `placed` and `needOf`. A workspace's own limit is still applied by `needOf`, so what's kept is never more than the suite could have.
- **No row in `changes` for `needs`:** as `progress` and `doing` have none.
- **The tests:** each step at its millisecond, both records, two processes at once, one killed as it waits, the older rule beside the newer. Nothing missing.

**#1. Likely, the contract, principle 19: 9 is this computer's number, given to every computer.** With 13 workers it leaves 4. With 5 it limits nothing, so one suite takes all of them and the goal isn't met. With 30 it holds a landing to 9 while 21 stand free, and refuses `--maxWorkers=50%`. The computer's own limit is already a share, `CORES_PERCENT_UNSET`. **Mend:** unset, it's 70% of the computer's workers, rounded down, one at the least: 9 of 13, so nothing changes here. What a person sets stays a number.

**#2. Certain, Design 5: the refusal names a file that isn't there.** `~/.dalbo/settings.json` doesn't exist on this computer. **Mend:** where the setting is unset, the refusal says so, and says what to write and in which file.

**#3. Certain, principle 18: `HALF_AFTER_MS` has no reason beside it.** `idea.md` has one: halving each minute had 9 of 26 landings run with under 7 workers, and 3 minutes then half had none. One line of it in the contract.
