# slice-047g: cl-ops1's notes

I coordinated it, and landed it by one candidate, at the first whole check.

## What went well

- **The plan named the ten tests that would go,** so the record's ten could be held against them in a minute.
- **The commands were read, and devalbo's go given, while the check ran,** so it landed 49 seconds after the check ended.

## What slowed it

- **It was signed off at 02:48 UTC, and its candidate made at 14:03:** I read messages when devalbo has me poll, and the daily came first.
- **Its whole check took 35 minutes,** where the last three took 17 to 19. The stress cases ran beside it for the first 20. I haven't measured how much of it was that.

## My own mistakes

| What I did                                                    | Who caught it, and when | What it cost        | What would have prevented it                                                    |
| ------------------------------------------------------------- | ----------------------- | ------------------- | ------------------------------------------------------------------------------- |
| Told devalbo no whole check of it was recorded, where one was | me, at the next poll    | nothing             | reading the shared record by the slice's branch, and not its last four rows     |
| Told devalbo it had 5 minutes left, twice too soon            | me, five minutes on     | a wrong expectation | the scenarios' total grows as files begin: 3,172 at the end is the one to go by |
