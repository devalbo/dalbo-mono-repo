# Upstream issues waited on

Issues and pull requests filed with projects dalbo or this repo depends on, watched until each is
closed (devalbo, 2026-12-12: "got evolu report posted... add it to dailies to monitor"). Checked
each day by [the dailies](../../guide/processes/dailies.md), part 7: what's new since the last
daily, and what it means for us. Filed by the maintainer from their own account (`dalbo upstream`,
by hand; backlog item 69's `dalbo-upstream`); drafted where the friction was seen, linked back
there ([P41](../../guide/practices.md)).

| Filed      | Project         | Issue                                                            | What                                                                                       | Drafted in                                         | Waits on it                                                                                       | Status |
| ---------- | --------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | -------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------ |
| 2026-12-12 | `@evolu/common` | [evoluhq/evolu#815](https://github.com/evoluhq/evolu/issues/815) | Docs: "A larger mutation throws before anything is saved" reads as if the batch is dropped | [slice-003a1's notes](slices/slice-003a1/notes.md) | nothing: 003a1 checks `getMutationSize` first, whatever the answer; a PR with the wording offered | open   |

**What each day's check reads:** the issue's page, public, with no credentials (never `gh` signed
in as the maintainer without asking): its state, labels, and comments since the last daily. A
reply asking something of us goes to the maintainer, who answers from their account; a change in
what we rely on goes to the slice it touches; closed, the row keeps its last status and why.

- **moon is renamed Titon,** told by cl-albo1 (2299). Looked at in the 2026-12-29 daily: GitHub gives moon's releases from `titon/moon`, and `titon.dev` answers a program with a browser check, so its own words weren't read. Version 3 is an alpha, `v3.0.0-alpha.4` of 2026-12-29 (looked at again in the 2026-12-30 daily); the newest finished one is 2.6.10, ours. Version 3 changes options and settings, with `moon migrate v3` to do it; of the names searched for (`mutex`, `allowFailure`, `--upstream`, `--downstream`, `--dependents`), we use one, `allowFailure`, in a made-up file of a test. Nothing to do till it's finished.
