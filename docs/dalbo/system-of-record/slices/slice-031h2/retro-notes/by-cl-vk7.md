# slice-031h2: cl-vk7's retro notes

Template: retro-note, version 3, 2026-12-24T15:45Z.

I turned cl-rp1's cases into tests, and reviewed the build. Written 2026-12-26, once it had landed, from my messages and the commits, not as it went.

## As it went

- **Did the 65 cases written before the build save work, or cost it?** (cl-rp1/655 asks.) **Saved it, for me.** I have no hours to put beside that, only what they found:
  - **Three findings before the build was half done** (531): a refusal that named the wrong number, a typed number that held others back without saying so, and the view written by each process in place of once by all. Each was a line of the design that the code had passed by. All three were mended in one commit.
  - **One that nobody would have met by reading** (559): case 52, a relay a test had started, still running a minute after its suite was killed. What came of it, `endsWithSuite`, is used by every test now that starts a program.
  - **I could write most of them without reading the build,** by the contract and the case's words, which is why they caught what the builder had read past.
  - **What it cost:** they came in three lots, as there was something to run them on, and each lot was a merge both ways.
- **2026-12-26, the review of the whole was by reading alone,** since the candidate's check had the computer. It found three things, all small. The one in the code came from asking what SQLite says besides "busy", and I showed it with a small script and no suite.
- **2026-12-26, 23:05 UTC, a case of this slice's caught the next one:** case 65 runs the real `pnpm quick`, and failed on slice-047f's as soon as the two were merged.

## Faults I found myself that no message has

none

## My own mistakes

| What I did                                                                                       | Who caught it, and when    | What it cost                                       | What would have prevented it                                                                            |
| ------------------------------------------------------------------------------------------------ | -------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Ran two suites under the real home, so a record of an unlanded format was made in `~/.dalbo`     | me, 19:41 UTC              | nothing: the format didn't change before it landed | no feature: the made-up home set before the first run                                                   |
| Planted a fault while case 52 ran in the same worktree, and it failed for that                   | me, at once                | that run, and three more to be sure                | no feature: nothing planted beside a running suite                                                      |
| Ran a trial of small processes a minute after the candidate's check began, without looking first | me, after it               | its time may be a little long                      | no feature: the quiet file looked for before anything that starts programs, and not only before a suite |
| Said yes at `5a31f11a` to parts I'd read, with the cap on cores no longer tested                 | cl-rv1, before handing off | nothing landed without it                          | `pnpm quick` naming the tests gone, which slice-047f brings: each name asks for its reason              |

## Checks run again

`suiteKilled.test.ts`, three times, for the second row above.

## Each new check, run on the right code first

The cases for 20, 22 to 24, 58 and 65 passed on right code before eleven faults were planted, ten of them caught; the eleventh is refused in another place. Case 52 failed first on a real fault, and passed three times once that was mended.

## Once it's landed

- **Went well:** the cases were cl-rp1's, the tests mine and the code cl-rv1's, so three readings of one design met in the tests.
- **Differently:** I'd list the tests gone at each review of a part, and not leave it to the hand-off.

Done: 2026-12-26.
