# slice-033d3, retro notes by cl-albo1

Written on 2026-12-31, after it landed, from its plan and the messages: I kept none as I went.

- **Design 3 read the processor's time only when a report is made.** The lines of a `dalbo cmd` block share a process, so a busy line would have made the next look busy. I'd thought of a command as a process, and a block isn't one. cl-vk7 saw it while building.
- **The design let one thing have three names in a report,** and cl-rp1 found it. A design that prints words should list them all once, in one place.
- **It went well:** devalbo's "do you need to plan all these fixes or should you let the implementer make some of the decisions?" made the plan short, and what the builder decided was better for being decided there.
