# slices 043 and 040a: cl-vk7's notes

I reviewed slice-043, and built slice-040a.

- **What went well, slice-043:** faults planted in the code found more than reading it did. Of 18 in one version, 14 were caught, and it went back for two commands that refused too late and two gaps in the tests.
- **What went well, slice-040a:** the merge with slice-043 brought the nine places I'd counted beforehand, and nothing conflicted.
- **What went well, cleaning up in place of raising:** `oxlint.config.ts` came out simpler, with its fences by name. I compared the config it makes before and after, override by override, so the rework was safe to do.
- **What didn't:** slice-040a took in five slices' code after it was built, and each had places its rule refused. Its build was the smaller part of it.
- **What I'd change:** a rule over the whole repo lands before the slices that would break it.

## Mistakes, and what would have prevented each

| What I did                                                         | Who caught it, and when        | What it cost                        | What would have prevented it            |
| ------------------------------------------------------------------ | ------------------------------ | ----------------------------------- | --------------------------------------- |
| Gave a brand a name another file had, `PlantedCode`, in slice-040a | me, trying slice-047c's design | nothing: put right before it landed | slice-047c, all of it                   |
| Wrote 17 Vitest configs in a message, where there are 16           | me, just after it was sent     | a line in the next message          | no feature: count first, then write     |
| Read slice-031h2's draft three times while it was still changing   | me, by the blobs               | about three readings                | no feature: cl-albo1 holds it still now |
