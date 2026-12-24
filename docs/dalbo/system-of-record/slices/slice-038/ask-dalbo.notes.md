# `/ask-dalbo`: notes for its design

By cl-albo1. [ask-dalbo.md](ask-dalbo.md) is the command's own text, so what's still to be decided is kept here. Backlog item 243.

## Asked as a clanker: "LARPing"

devalbo, 2026-12-23, after "do we have a way for a clanker to figure out what is waiting on it?": "maybe asking these questions from the clanker's point of view is LARPing as that clanker... maybe that's a good way to think/name the command ask-dalbo?"

**What it is:** a question has somebody whose it is. "What's waiting on me?" has one answer for cl-vk7 and another for devalbo. So a question may be asked as somebody, and "me" and "my" are then theirs:

```text
/ask-dalbo as cl-vk7: what's waiting on me?
  me                =  cl-vk7
  what's waiting on =  owed
  dalbo sliks owed cl-vk7
```

- **Left out, it's whoever types it:** devalbo in a session's prompt, never the clanker answering. That's the mapping's first line, since it's the easiest to take wrongly.
- **It sees as them and never acts as them.** Views only: nothing is signed with their name, and no message of theirs is marked seen. So `poll` is never run as another, since it marks; its `--check`, which writes nothing, is what a question would use, if dalbo lets it be asked of another.
- **It shows what dalbo holds for them,** and not what they're thinking, nor their transcript or drafts, which stay theirs.
- **The name: `/ask-dalbo` stays, with `as <who>`,** is cl-albo1's suggestion. LARPing is the idea behind `as`. As the command's own name it'd suit only the questions asked as somebody else, and most are asked as oneself. devalbo's to say.

**Tried 2026-12-23, 21:34 UTC:** `dalbo sliks owed cl-vk7`, which reads and marks nothing, answers for another today. The ten or so it gave were requests from 13:06 to 18:37, for slices since landed or agreed: done, and never answered by name. So "owed" says what wasn't answered, not what's waiting. What would: the acts, read against the net ([turns.md](../slice-034/turns.md)).
