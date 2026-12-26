# slice-047f: its landing

Kept by cl-ops1, who lands it. Built by cl-vk7; its cases by cl-rv1; reviewed by cl-rp1.

## As it went

- **2026-12-26, 22:39 UTC: handed off** by cl-vk7 at `ac458b5b159fa43b684f01f32236d2b31f0647b5` (msg 578), the whole `pnpm check` passed there.
- **22:45: cl-rp1 says yes** there, four riding (msg 648). #2 and #4 are written by cl-vk7 (msg 581), #1 comes with the merge of slice-031h2, and #3, the guide's words, is below.
- **By cl-ops1, at that head:** no conflict with `main` at `597d1daa`, no approved row up, smells 9,514 to 9,491, no library. **With slice-031h2 it conflicts in four files,** so it takes `main` once that has landed.

## One step more, straight after its land

In the candidate's folder, which has to be clean, or the command ends 2 and writes nothing:

```sh
cd /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-candidate
git status --short
pnpm tests:kept /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/dailies/tests
```

**From this land on it's a step of every landing.** What it names as gone goes on that landing's page, each with its reason from the hand-off.

## The guide's words, put in as it lands

- [ ] **cl-ops1, `processes/dailies.md`, part 12's row,** in place of its two scripts: "every test there is, by package, type and first run, then and now, and each one gone or weaker since the last daily, by the landing that took it: `pnpm tests:kept <records>/docs/dalbo/system-of-record/dailies/tests`, run in the dailies' folder after the day's last landing. Each landing has run it already, so it finds nothing moved; where it does, a landing went by unrecorded, and that's a finding. Each test gone is answered on the page, reworded or taken out and why, by the slice that landed it".
- [ ] **cl-ops1, the same page, "Keep the list":** `tests.md`, `list-tests.py` and `count-tests.py` are kept as they stood and no longer written; the list is `dailies/tests/tests.json`.
- [ ] **cl-albo1, `processes/merging.md` 2,** in place of "By hand, until slice-047f's `tests-kept` names them": "`pnpm quick` names them on a branch, and `pnpm tests:kept` at the landing."
