# slice-044: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I'm building it. Kept as it went, from 2026-12-24, and finished on 2026-12-26, once it landed. Left: real git seen by hand on the next slice that's really started.

## As it went

- **2026-12-24, cl-rv1's scenarios found four faults in my code that my unit tests hadn't,** each in the plan's "What went differently". The worst: git failing was read as "that branch isn't there".
- **2026-12-24, one planted fault of nine got by** (`from: at` in `slicePurpose.ts`). A case was added.
- **2026-12-24, the whole check failed twice, each time on something `--in` reaches and I hadn't looked for:** a test that edits a file whose words I'd moved, and the usage's text, in six scenarios.
- **2026-12-25, landed with three things right and untested** (cl-rv1/645): which commit a start gone on with is from, an untracked file in the folder, and git's status with its first space gone. I read of them after my hand-off had gone.
- **2026-12-26, its setting wasn't asked for in time:** the install does nothing till `config.json` has it, and the file is edited only on devalbo's word. I asked the day after the landing; it belonged in the hand-off.

## Faults I found myself that no message has

The usage's text, `docs/dalbo/features/texts/usage.txt`, had no `--in` till `ca3f1c58`.

## My own mistakes

| What I did | What it cost | What put it right |
| ---------- | ------------ | ----------------- |
| Ran the formatter over all of `docs/dalbo`, and committed 133 old messages and transcripts it had rewritten (`9af83434`) | A check stopped partway, and a commit to put them back | `6777e427`, byte for byte: no difference is left. I format by exact paths |
| Added an option, and didn't run the features that print the usage before the whole check | One whole check, 20 minutes of it waiting for the candidate's | A new option: `common.feature` first |

## Checks run again

The whole `pnpm check`: failed at `6777e427` on one test, failed at `78988a54` on six scenarios, passed at `ca3f1c58`, and passed again at `e183d2b2`, with cl-rv1's stricter scenarios in. That last one I could have saved by asking for their head before the third.

Passed at `9904c9b2`, with the last mends in. Landed at `09ad20c5` on 2026-12-25.
