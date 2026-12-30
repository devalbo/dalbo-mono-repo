# slice-062g: a write that was killed between two stores is finished by the next one, a repeated slice add or sliks tx is stopped once, and killed commands are logged

Rendered by dalbo from store/slices/slice-062g/slice.log.jsonl at each write: never edited by hand.

- **Name:** a write that was killed between two stores is finished by the next one, a repeated slice add or sliks tx is stopped once, and killed commands are logged
- **Parent:** slice-062
- **State:** landed-on-main
- **Owner:** none
- **Note:** landed on main at 11f02974
- **Started:** 2026-12-30T02:16:39.558Z, on slice-062g-stopped-write from slice-062-good-store
- **Plan:** docs/dalbo/plans/slice-062g-stopped-write.md

## Facts, newest last

- 2026-12-29T17:45:04.294Z, sliceAdded by cl-albo1 (`VcFw2nF3`): sliceName a write that was killed between two stores is finished by the next one, a repeated slice add or sliks tx is stopped once, and killed commands are logged; parentSliceId slice-062
- 2026-12-30T02:16:39.558Z, sliceStateSet by cl-ops1 (`Kqx0H6Ic`): sliceState planned; stateReason none; atCommit none; note none
- 2026-12-30T02:16:39.558Z, sliceStartedOnBranch by cl-ops1 (`zw7-YBDL`): sliceBranchName slice-062g-stopped-write; startsFromBranchName slice-062-good-store; docLocation docs/dalbo/plans/slice-062g-stopped-write.md; docBlob 703236ff9388248ad15c8e40c93d9073ed414636; planDraftedIn plan-draft.md
- 2026-12-30T02:16:42.320Z, sliceStateSet by cl-ops1 (`KMPoE5b7`): sliceState building; stateReason none; atCommit none; note none
- 2026-12-30T18:25:40.379Z, sliceStateSet by cl-ops1 (`eim2mRwX`): sliceState landed-on-main; stateReason none; atCommit none; note landed on main at 11f02974
