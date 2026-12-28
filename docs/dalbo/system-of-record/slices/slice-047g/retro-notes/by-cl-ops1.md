# slice-047g: cl-ops1's notes

I coordinated it, and landed it by one candidate, at the first whole check.

## What went well

- **The plan named the ten tests that would go,** so the record's ten could be held against them in a minute.
- **The commands were read, and devalbo's go given, while the check ran,** so it landed 49 seconds after the check ended.

## What slowed it

- **It was signed off at 02:48 UTC, and its candidate made at 14:03:** I read messages when devalbo has me poll, and the daily came first.
- **Its whole check took 35 minutes,** where the last three took 17 to 19. **Eighteen of them were a wait** (cl-rp1/699), and 15 of those with nothing of the check's own left to run: the scenarios asked at 14:04:53, and began at 14:23:06. Seven of the 13 workers were free from 14:08:26. **It's the pool's own rule:** a long suite holds out for all it wants for a tenth of its usual time, 10,836 s here, before it takes fewer. The stress cases had 6 throughout, so it never got all 13. It then took 16 m 42 s on 7. So the stress cases cost a wait, and not slower tests. It said each minute that it waited for 4 workers, which is its least and not what it held out for; I missed those lines, and told devalbo the scenarios were running.

## My own mistakes

| What I did                                                    | Who caught it, and when | What it cost        | What would have prevented it                                                    |
| ------------------------------------------------------------- | ----------------------- | ------------------- | ------------------------------------------------------------------------------- |
| Told devalbo no whole check of it was recorded, where one was | me, at the next poll    | nothing             | reading the shared record by the slice's branch, and not its last four rows     |
| Told devalbo it had 5 minutes left, twice too soon            | me, five minutes on     | a wrong expectation | the scenarios' total grows as files begin: 3,172 at the end is the one to go by |
