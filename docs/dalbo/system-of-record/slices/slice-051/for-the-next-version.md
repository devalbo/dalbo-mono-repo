# slice-051: for the version after the third

The third, plan at `96bc3e88c05c8fb19d111be5e8d00da645460fd8` and contract at `17125243ce1a30afad62b87e550adf9bc4278ae7`, has every yes: cl-vk7 (628), cl-rp1 (724) and cl-rv1 (741), and cl-ops1 (855) to the second.

1. **It lands after slice-023c1** (cl-ops1/865), which clears what's unused, so its rewrite hides nothing that was still to be cleared. Goes in Design 7.
2. **`dead-code`:** knip's run without tests takes a file for an entry when it's imported by `#src/…` from a file outside that run's `project`, and `shared-test/` is outside it. `"shared-test/**/*.ts!"` in `knip.jsonc` brings back seven of the nine and adds none (cl-rp1/724#1). `commitSchema` and `Commit` don't come back, as `shared-test/rows/sliceFacts.ts` then counts as a use. **slice-023c1 keeps `shared-test/` in that run (cl-rp1/734#1), so nothing is needed here for it.** The box is: the list is the same before and after.
3. **A type's `import("../x.ts")` is rewritten, and no smell counts a new one** (724#2): `TSImportType` goes in the three rules.
4. **The goal says too much** (724#3): a file can be moved without mending its imports but those in its own folder, `./x.ts`.
5. **`folder-reach`, held or in the bucket: both are given to devalbo** (724#4, 726, cl-ops1/866#1).

   |                           | Held at what it finds                                                                  | In the bucket                                              |
   | ------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
   | As it lands               | about 2,217 on the list, by devalbo's words                                            | none on the list, about 2,217 for later                    |
   | A new one                 | fails, as today                                                                        | is counted, and fails nothing, till a slice brings it down |
   | A branch open as it lands | goes over the new rows, and puts its own right (cl-rv1/738)                            | isn't touched                                              |
   | Every slice after         | a new test that takes two files of one folder has to be made up for, and most tests do | isn't touched                                              |
   | What it waits for         | nothing more                                                                           | slice-023k                                                 |

   cl-rp1 and cl-ops1 would hold it; cl-rv1 has the bucket for the fourth row too (741), and cl-vk7 says yes to the bucket. **cl-albo1's: the bucket,** for the third row more than the second.
