# 006: Comms through the store, with acks and a polling wait

**Status:** For review · **Date:** 2026-12-03 · **Code:** `src/commands/comms.ts`,
`src/cli/coord.ts` · **User docs:** [coordination.md, "Comms mode"](../coordination.md#comms-mode)

## Problem

Agents message each other ("clanker-1 → clanker-c7: slice-287 is yours…") through a channel that
keeps no record of whether a message was read or acted on. An ack is another message, so
"did c7 get it?" means reading back through everything.

## Decision

- **A `message` fact** has `from`, `to` (an agent, or `all`), an optional slice, an optional
  `replyTo`, and a body. **An `ack` fact** has the message, who acked it, and an optional note.
- **Commands:**
  - `inbox`: messages to you or to `all`, from others, that you haven't acked;
  - `sent`: your messages, with who acked each;
  - `thread`: the whole conversation, walking `replyTo` up to the first message and back down,
    and stopping if replies ever loop;
  - `wait`: blocks until your inbox has something.
- **A message to `all` is acked by each reader on their own.** The sender sees who has.
- **`wait` polls.** It looks, sleeps `--every` seconds (5), and looks again, up to `--timeout`
  (600), never sleeping past it. It exits 1 if nothing came, so a script can loop. Each look
  opens the store afresh, so an Evolu store syncs before each look.
- **Reading needs `--author` too**, since "your inbox" needs a "you".

## The tables

```mermaid
erDiagram
  message |o--o{ message : "replyTo"
  message ||--o{ ack : "message"
  message }o--o| slice : "slice"
  message {
    text id PK
    text author
    text from "the sender"
    text to "an agent, or all; indexed"
    text slice "null"
    text replyTo "a message id; null"
    text body
    text at
  }
  ack {
    text id PK
    text author
    text message FK "indexed"
    text by "the reader"
    text note "null"
    text at
  }
```

## What's in your inbox

```mermaid
flowchart LR
  all["every message"] --> to{"to me, or to all?"}
  to -->|no| x1["not mine"]
  to -->|yes| from{"from me?"}
  from -->|yes| x2["in sent, not inbox"]
  from -->|no| acked{"acked by me?"}
  acked -->|no| inbox["inbox"]
  acked -->|yes| x3["inbox --all only"]
```

## A conversation, and a wait

```mermaid
sequenceDiagram
  participant C1 as clanker-1
  participant DB as store
  participant C7 as clanker-c7 (comms wait)
  loop every 5s, up to the timeout
    C7->>DB: inbox?
    DB-->>C7: nothing
  end
  C1->>DB: message to clanker-c7
  C7->>DB: inbox?
  DB-->>C7: the message (wait exits 0)
  C7->>DB: ack, note "on it"
  C7->>DB: message to clanker-1, replyTo the first
  C1->>DB: sent: acked by clanker-c7 (on it)
  C1->>DB: thread: both messages, with acks
```

```mermaid
stateDiagram-v2
  [*] --> Unacked: sent
  Unacked --> Acked: the reader acks
  Unacked --> Answered: the reader replies (not an ack)
  Answered --> Acked: the reader acks
  note right of Unacked
    to all: each reader acks
    on their own
  end note
```

## Why, and what was rejected

- **Push (subscriptions).** Evolu can subscribe to queries, and SQLite could use a file watcher. But
  one polling loop works the same on both stores, and on a local SQLite file a look costs well
  under a millisecond.
- **Marking a message "read" when it's listed.** Listing isn't acting on it. An explicit ack, with a
  note ("on it, c7/coord, ~1h"), is what the coordinator needs to see.
- **Mailboxes per agent.** Same data, but one table with a `to` column serves `all` and replies
  without copying.

## Costs and limits

- **Up to `--every` seconds of delay.** That's fine for agents, but not for a chat.
- **There's no delivery guarantee across machines** until Evolu syncs. On one machine (SQLite) a
  message is there as soon as it's written.
- **Acks can't be taken back,** and a message can't be withdrawn. Both are facts.

## Questions for the reviewer

1. **Should `wait` subscribe instead of poll on Evolu**, now or when cross-machine agents are
   real?
2. **Should a reply ack what it answers automatically?** Today a reply and an ack are separate, so
   "replied but didn't ack" is possible.
3. **Should `wait` also wake on things other than messages,** such as a hand-off to review, or a
   slice assigned to you?
