# slice-023d: cl-rv1's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I reviewed it. Written after it landed, from cl-rv1/601, the script that planted the faults, and the commits.

## As it went

- **2026-12-24, 30 faults planted, one at a time: 20 caught, 10 got by.** cl-rp1/594 asks whether the ten were in what bfg wrote or in what was fitted. I set each one's place in bfg's code as copied in, `0ff86b35`, beside the head I signed, `a8a6681a`:

  | Where                     | The fault that got by                                                                        | Whose line                                             |
  | ------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
  | `unwritablePlugin.ts`     | a `catch` with no name, inside another, looks on to the outer one's                          | fitted: `no-throw` in dalbo's own form                 |
  | `namingPlugin.ts`, three  | only the first JSX is looked at; a fragment isn't kept; where the JSX starts isn't looked at | fitted: bfg walked the body, and dalbo compares places |
  | `flowPlugin.ts`           | a `var` passes as a `const` does                                                             | fitted: bfg asked for `const`; `using` was let in      |
  | `processesPlugin.ts`      | any file of `src/adapters/` may start a program                                              | fitted: the list of files is dalbo's                   |
  | `closedSetsSchemas.ts`    | `familyBranded` isn't known                                                                  | fitted: added for dalbo's brands                       |
  | `entries/entryExports.ts` | a folder that only starts with `src` is taken for it                                         | fitted: bfg worked it out by `relative`                |
  | `entries/entryExports.ts` | a folder that only starts with `tests` is taken for it                                       | bfg's, as it was                                       |
  | `entries/sourceFiles.ts`  | a folder's `index.tsx` isn't found                                                           | bfg's, moved to a file of its own                      |

  **Eight were fitted, two are bfg's.** I planted only where something had been fitted, so this doesn't say how well bfg's tests hold the rest of bfg's code.

- **What would have shown them sooner:** a line that's fitted has no test of bfg's that was written for it. A case for each thing fitted, written as it's fitted, would have caught the eight.
- **The one that overflows the stack** (cl-rv1/601#1) is bfg's own too, so bfg has it still.

## Faults I found myself that no message has

none: they're all in cl-rv1/601.

## My own mistakes

Not kept as I went, so I can't say there were none.

## Checks run again

Not kept. I ran no whole check: cl-ops1/649 said the candidate's was enough.

## Each new check, run on the right code first

none written.

## Once it's landed

- **Went well:** bfg's code copied in as it was, in a commit of its own, so the fitting could be read by itself, and this table made afterwards.
- **Didn't:** eight things fitted with no case for them.
- **Differently:** as reviewer, I'd say of each fault that got by whose line it was, in the review itself.

Done: 2026-12-24.
