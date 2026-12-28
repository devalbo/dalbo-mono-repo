# slice-031e: cl-rv1's retro notes

Template: retro-note, version 2, 2026-12-23T02:20Z.

As its builder. Written after the land, from my messages, my runs' logs and my estimates.

## As it went

- **2026-12-23, STRESS-03 passed with every label lost.** It had five authors sending, labelling and polling, and looked at messages alone. I'd seen each case fail on a planted fault, but one fault a case, and STRESS-03's was the lock's wait, which shows as a refusal. cl-vk7 (370#1) and cl-rp1 (396#1) both found it. It cost a round, another whole check, and about half an hour. A list of what each case writes, and a fault for each kind of row, would have shown it before the hand-off.
- **2026-12-23, three whole dailies asked for, with no reason written.** The first draft's Validation said "Three whole runs on the build: none fails"; the contract made it DAILY-08; and I read it as the whole of `pnpm daily`, not the stress suite. I ran two, 49 minutes of the machine between them, and asked others to keep it quiet, before devalbo asked what they were for. The second told us nothing the first hadn't. I'd put a question to devalbo about when to run them, and none about why.
- **The machine kept quiet for more than it needed.** A quiet machine makes the times comparable, and nothing was held to the times. Only another whole check or stress run beside it could have failed one.
- **18:23, the first whole check failed after 77 s,** a test past its 15 s with the load at 34 and trials of mine beside it. My own doing.
- **20:00, a whole check stopped in its second minute,** as cl-vk7/372 moved the head. The message had come three minutes before I began, and I read it when next polled.
- **The setting changed three times in three minutes,** 5, then 6, then what it means (cl-albo1/1080, 1082, 1084), and all reached me in one poll, so I built it once.
- **STRESS-04 was left out of my trials after the gate went in,** though it goes through the gate too. I saw it only as I wrote the plan; it passed on SQLite and the JSON store.

## Faults I found myself that no message has

- slice-031e at 23a70187f112fe8ba27f9fb96e6931e8b74bd8cb, before it was handed over
  - code, blocks: `setting.ts` and `daily.contract.ts` would have imported each other in a circle

## Checks run again

- `pnpm check:whole`, four times begun: 3788f472 failed on my own load; 540140b1 passed; 23a70187 stopped by me; d44d90ac passed. The code had changed each time.
- `pnpm daily`, twice whole, the plan alone changed between them, for DAILY-08; and a third stopped in its second minute.

## Each new check, run on the right code first

- **What judges a try's rows, the relay and the locks:** passed on the right code, two tries a case on every store set, before its three faults were planted. The run took 45 s, with six at once 85 s.
- **The gate and the setting:** unit tests, 24, passed 8 runs of 8, about a second each.

## Once it's landed

- **Went well:** one gate for every case gave both that some are alone and that there are never more than the setting, and cl-vk7 found nothing in it. Both reviews in one round.
- **Didn't:** the time and quiet spent on runs nobody could say the use of.
- **Differently:**
  - A plan that asks for a run says what it would tell us that nothing before it has; whoever runs it asks, if it doesn't.
  - After a mend in the tests alone, what changed is run again, and not everything: this slice's last whole check ran 45 tasks for a change in three.
  - **devalbo agreed to both of those,** 2026-12-23, given them as 1 and 2: "retro notes... i agree with a... i agree with b".
  - A case that says "loses nothing" has a fault planted for each kind of row it could lose.

Done: 2026-12-23.
