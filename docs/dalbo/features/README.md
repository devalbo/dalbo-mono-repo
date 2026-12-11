# dalbo's features: the command contracts

What each command promises, case by case: given what, it does what, says what, and exits how. A
contract is per command and outlives the slices that build or change it (devalbo, 2026-12-07:
"contract should be per command in feature section of docs"). It's the basis the verifier writes
acceptance tests from, and it's kept up to date as tests are written (devalbo, 2026-12-07: "this
would be good for verifier to use as basis for writing acceptance tests and to be updated as tests
are developed").

| Command              | Contract                                                                  | On `main`                                               |
| -------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------- |
| Every command        | [common.md](common.md): the author, the repo, Node, the stores, the usage | built (slice-001); slice-002a1's cases not yet          |
| `dalbo slice add`    | [slice-add.md](slice-add.md)                                              | built (slice-001); slice-002a1's cases not yet          |
| `dalbo slice start`  | [slice-start.md](slice-start.md)                                          | **designed, not built on `main`**: slice-002a builds it |
| `dalbo slices`       | [slices.md](slices.md)                                                    | built (slice-001); slice-002a1's cases not yet          |
| `dalbo slice set`    | [slice-set.md](slice-set.md)                                              | built (slice-001); slice-002a1's cases not yet          |
| `dalbo slice assign` | [slice-assign.md](slice-assign.md)                                        | built (slice-001); slice-002a1's cases not yet          |

`dalbo relay` and `dalbo help` have none yet.

## How a contract is kept

- **An entry is a case:** an id (`START-07`), what's given, what comes back (the words, as dalbo
  prints them without color, `…` where they vary, such as an id or a time), and the exit code.
- **Its test** names what locks it in: an e2e test once slice-002e has built the tier, or a unit
  or integration test by file. "—" is a case no test holds yet; the verifier fills it in as tests
  are written, and an entry no test can reach says how it's checked instead (a validation step).
- **A slice's plan** says, under "Design and contracts", which entries it adds or changes, by id;
  approving the plan approves them. The slice changes the entries in the same commit as the code,
  as it does the other docs (docs/AGENT_CONDUCT.md §13).
- **Words are dalbo's promise.** A change to what an entry says is a change to the contract, made
  as above; output that varies (ids, hashes, times, paths) is shown with `…`.
- **Later, dalbo checks them:** every entry names a test that exists, and every refusal code in
  the source has an entry.

## Where they stand

Written 2026-12-07 by clanker-d-albo1 from what slice-002a1 built, at `6577a2e` on
`slice-002a1-validation-fixes` (not yet merged into slice-002a or slice-002): every case was run
then, in a scratch clone with a store of its own, and its output is what's written here. Unit
tests hold most of them; none is mapped yet, so every Test is "—" until the verifier fills them
in, starting with slice-002e.
