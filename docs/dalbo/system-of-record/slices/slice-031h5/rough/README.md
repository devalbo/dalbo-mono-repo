# The queue for workers, played again

By cl-albo1, 2026-12-28 (UTC), as evidence for slice-031h4's design. devalbo, that day: "i feel like you should build a simulator/model to capture these scenarios/measurements". **This is the rough one;** the kept one is to be built with the slice, over dalbo's own rule and not a copy of it.

- **`queue_once.py`** plays every suite in this computer's shared record again, read only, by each policy: `python3 -I queue_once.py`, about a second.
- **`queue_low.py [slow|quick]`** has delays of seconds, and a big suite that goes on to 2 workers or 1.
- **`queue_quick.py`** has what a clanker's own quick runs wait, and ways to let them through.
- **`queue_linked.py`** has each suite ask as it starts up, after the one before it, and puts that beside what happened.
- **`queue_many.py`** does it 40 times with each arrival moved by up to 45 seconds, so what's luck can be told from what isn't.

- **`rule_alone.py`, `why_off.py`, `stretches.py`, `first_astray.py`** look for why the first five had long suites wait too long. **`own_looks.py` has it put right,** each suite looking by itself: use this one.
- **`hunches.py`** puts hunches to it, about a minute: what slice-031h5 is to do properly.
- **`crew.py`** has so many clankers on so many workers, and times that vary; **`crew_sure.py`**, the same for this computer, more times over.
- **`crew_quick.py`, `crew_spawn.py`** let quick runs past, and have clankers code between them. **`crew_builders.py`** has builders and others apart. **`crew_work.py`** plays the work: coding, hand-offs sent back, landings. **`crew_drawn.py`** asks every chance of `Draws`, and gives each rule the same days. Use this one.

**What the first five take for true, and isn't quite:**

- **Each suite asks when it did.** In life one that's held up holds up those its run starts after it, so waits here pile up more than they did: big suites wait 4.1 minutes on average by today's rule, where they waited 2.3. The whole scenarios come out near what they were, 5.0 for 5.9, and 18.1 for 18.5 at the worst. So policies can be held against each other by it, and not against the clock.
- **How long a suite runs, by its workers:** a big one by a curve through 13, 9 and 7 workers, seen once each, and a guess at 4 and 1; a small one by a guess.
- **The rule for who starts is written again here,** from `workersFor.ts` at `cf563f06`, less the workspace's own limits.
