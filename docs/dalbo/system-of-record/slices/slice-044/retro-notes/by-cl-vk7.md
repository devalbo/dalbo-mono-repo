# slice-044: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I'm building it. Kept as it goes, from 2026-12-24, and not finished.

## As it went

- **2026-12-24, cl-rv1's scenarios found four faults in my code that my unit tests hadn't,** each in the plan's "What went differently". The worst: git failing was read as "that branch isn't there".
- **2026-12-24, one planted fault of nine got by** (`from: at` in `slicePurpose.ts`). A case was added.
- **2026-12-24, the whole check failed twice, each time on something `--in` reaches and I hadn't looked for:** a test that edits a file whose words I'd moved, and the usage's text, in six scenarios.

## Faults I found myself that no message has

The usage's text, `docs/dalbo/features/texts/usage.txt`, had no `--in` till `ca3f1c58`.

## My own mistakes

| What I did | What it cost | What put it right |
| ---------- | ------------ | ----------------- |
| Ran the formatter over all of `docs/dalbo`, and committed 133 old messages and transcripts it had rewritten (`9af83434`) | A check stopped partway, and a commit to put them back | `6777e427`, byte for byte: no difference is left. I format by exact paths |
| Added an option, and didn't run the features that print the usage before the whole check | One whole check, 20 minutes of it waiting for the candidate's | A new option: `common.feature` first |

## Checks run again

The whole `pnpm check`: failed at `6777e427` on one test, failed at `78988a54` on six scenarios, passed at `ca3f1c58`, and passed again at `e183d2b2`, with cl-rv1's stricter scenarios in. That last one I could have saved by asking for their head before the third.
