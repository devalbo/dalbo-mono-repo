# Reviewing a verification plan

Template: review guide: verification-plan, version 4, 2026-12-13T14:32Z.

<!--
The guide for a verification plan's review, by the slice's builder
(bfg-mono-repo's docs/principles/practices/STARTING_A_SLICE.md, "A plan in three"). The review is written from
review.md, at docs/dalbo/system-of-record/slices/<slice-NNN>/reviews/verification/by-<reviewer>.md.

Versions (newest first; a change bumps the number and the time, and says what changed):
- 4, 2026-12-13T14:32Z: the analysis checked (3): what's new, and where each is tested.
- 3, 2026-12-09T23:48Z: copied into dalbo-mono-repo from bfg-mono-repo (bf3243008); paths, the review files' place and caller names made dalbo's.
- 2, 2026-12-09T04:10Z: review files by-<reviewer>.md, first from-; the slice's sign-off in sign-off/, first verification/.
- 1, 2026-12-09T03:58Z: first.
-->

Read verification.md whole, against design.md as approved, as the one who builds it. Check:

1. **From the design alone:** each check names the design section it holds to; none leans on how the
   implementation plan builds it.
2. **Past 100% unit coverage:** it assumes the build's unit tests cover what it adds and changes,
   and plans each kind past them (integration and misbehaviour, property, conformance, browser,
   repo, e2e), or says why a kind isn't needed.
3. **The tests already there:** the area's existing tests read by file, each leveraged, extended or
   replaced; any you know of that it missed is a finding. Then what's new: everything the design adds or
   changes has a row, where it's tested makes sense, and each row has its check.
4. **Each new test earns its place:** it shows something no existing test does; logic is left to the
   unit tests; an integration test checks wiring or a new combination, never logic again. A test
   that adds no value is a finding.
5. **Buildable and affordable:** each check can be built at the interface it names; no full check,
   real candidate or other heavy run inside a test.
6. **Every refusal and every example run** in the design has its check.
7. **Integration, e2e and property weighed** (verification template, versions 6 and 7): the store or
   system shown as it runs, by a command against its real stores; an objective reached by several
   commands, as a person would; laws held over many cases; or why the slice needs none.
8. **Not the implementation's shape:** no check names a function, type, module or code path; each says
   what's seen from outside, as good Gherkin does.
9. **"Done":** each check shown failing once; the regression search, `--quick`, the full check; the
   e2e named; the sign-off.
