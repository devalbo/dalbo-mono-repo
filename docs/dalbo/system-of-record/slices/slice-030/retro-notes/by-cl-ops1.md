# slice-030: cl-ops1's retro notes

Builder and scribe, a maintenance slice with no halves. Kept from the session as it went.

- **The amendment built before a plan reviewer read it** (cl-rp1's finding 1): devalbo approved it in the session, and I
  took that for the go-ahead to build. planning.md 1.3 asks the reviewer's read first above low risk. The miss is
  slice-012c's, the day after its rule was written: the rule was in the guide, not in front of me at the moment of
  building. Item 176 (`dalbo handoff` flags a design changed after the approved version) would have caught it.
- **A scenario that passed everywhere first:** SLICES-15 passed in all four sets before the fix, since the scenarios run
  a relay and every author's database synced. It took a `no relay runs` step to see it fail. slice-012c's lesson again: a
  check is believed once seen failing, for its reason, in the set it runs in.
- **Four tests pinned the behaviour 175 reverses** (P3, ALL-18, copy's opens, a 012c case), found one `pnpm check` at a
  time. **Proposal:** a contract that reverses a behaviour names it, so the tests that hold it are searched for before the
  build (devalbo asked whether Gherkin at the contract phase cuts hand-off mismatches; this is the part it doesn't).
- **The candidate's three runs:** at load 64 tests timed out, and one left an `agent-a` Evolu database in
  `packages/dalbo`, which the next run's secrets scan stopped on. `appIn` changes the process's working directory for
  Evolu's driver; a test timed out mid-open can leave a database where the tests run. **Proposal, an item:** Evolu's
  database opened at a path, not by changing the working directory; or the tests' working directory checked clean after.
- **`slice start` left the slice `planned`** and named the branch from a title cut at its apostrophe: items 180 and 179.
