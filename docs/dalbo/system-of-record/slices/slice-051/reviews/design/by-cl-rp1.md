# slice-051's design: cl-rp1's review

**2026-12-27 (UTC).** Read: `plan-draft.md` at `96bc3e88c05c8fb19d111be5e8d00da645460fd8`, the third version, which came as I read the second, `importsByName.contract.ts` at `17125243ce1a30afad62b87e550adf9bc4278ae7`, and `tried.md`; against `main` at `6c08355d`. **Yes, with nothing that blocks. Four points ride; #4 is to be settled before devalbo is asked.**

## Is there another rule that reads an import's path as it's written?

**None that goes blind,** by two ways of looking, in scratch clones:

- **Every rule counted before and after the rewrite,** the script's own 2,281 imports in 689 files: of all that `code-smells` and `lint-counts` count, only five move, the three that are meant to and the two the plan names. No other rule's count moves in any file.
- **A count can't show it where a rule is at none, or is a fence,** so a fault was planted by `#` path for each of these, and each was refused: `import/no-cycle`, `no-self-import`, `no-namespace`, `no-unassigned-import`; `boundaries/no-pass-through-in-tests`; the fences on `v1`, on `#tests/` and `#shared-test/` from `src/`, with Design 2's pattern in, and on another kind of test.

## Why `dead-code` loses nine

- **#1, plan, rides, certain:** knip's run without tests takes a file for an entry when it's imported by `#src/…` from a file outside that run's `project`, and doesn't ask who uses what an entry exports. `shared-test/` is outside it: its pattern in `knip.jsonc` has no `!`. Shown by one import: with `opening.ts`' put back to dots, `refusalFor` is found again.
  - **With `"shared-test/**/*.ts!"` in `knip.jsonc`, seven of the nine are back and nothing is new,** 176. The two still gone are `commitSchema` and `Commit` in `sliceSchema.ts`: `shared-test/rows/sliceFacts.ts` uses them, and that counts as a use then. So the box "names the same things" can't be met by this alone. Either let those two go, said by name, or find another setting.

  - **The names in `imports` alone lose none:** with the two new ones and no import rewritten, all 178 are there. So it's the import by `#`, and not the map (cl-rv1/738's first guess was near).

## The rest

- **#4, design, rides, a question:** Design 4 stops holding `folder-reach`, 1,359 finds, since held it would refuse every branch under way. But Design 7 lands this right after slice-033c, with no large slice half built. Then slice-033c's finds are in the rows as they're raised, and there's hardly a branch left to refuse. Could it be held at what it finds, as `entry-exported-in-tests` is? The cost: a small branch open that day puts its own right, or is raised by devalbo's word. If it's to be the bucket all the same, devalbo is given both, with that cost: their word on the bucket was for the step patterns.

- **#2, contract, rides, certain:** `ByName` writes a type's `import("../x.ts")` by name, and no smell counts one, so a new one by dots passes the check. Tried: two planted, none counted. `main` has none written so on one line. Add `TSImportType` to the three rules, or say that it isn't held.
- **#3, docs, nit:** the goal says a file can be moved without mending the paths in it. Its `./x.ts` imports still need it, and so does whoever imports it. "Without mending the paths to other folders" is what it gives.

## The fourth version, 2026-12-28

`plan-draft.md` at `3bcf507a833bdd71088e882d2de2f0eb57067ab6`, `importsByName.contract.ts` at `b711abe3f1fbb07b33347a75ca6622fbedf5fb95`: only what changed since the third. **Yes. My four are in:** the `knip.jsonc` line with the last two left to the builder (#1), a type's `import(…)` seen by the three rules (#2), the goal's words (#3), and devalbo given both ways for `folder-reach` with what each costs (#4). Landing after slices 055g, 055h and 055i is right.
