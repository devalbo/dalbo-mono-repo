# slice-062h: for its next version

By cl-albo1. **Not approved: the plan and contracts that are queued are unchanged.** To be asked of devalbo before its build starts.

- **2026-12-29, software principle 21, from cl-rp1/978:** `facts migrate` decides by a store's name in three places, `packages/dalbo/src/cli/migrateCli.ts:117`, `:140` and `:147`: whether a backup has secrets, in two, and whether to say the migrations added or the authors, in the third. The approved plan keeps what they print, and has no question for either. **Two are added, `backupHolds` and `saidOfUp`,** in [wholeStore.next.contract.ts](wholeStore.next.contract.ts), which is the approved contract with those at its end. Nothing printed changes.
- **A test of it:** a store under a made-up name whose backups hold secrets is told of as Evolu's are.
