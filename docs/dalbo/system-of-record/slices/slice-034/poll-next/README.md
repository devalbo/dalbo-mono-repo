# Whom to poll next, and why: `dalbo view polls`

devalbo, 2026-12-22: "it would be good to see who to poll next and why in a view (so at least having that data easily available as a command would be a good feature)". Drafted by cl-albo1, not approved: backlog item 209. The trial is [`poll_next.py`](poll_next.py), run by hand till it's built; it only reads:

```sh
python3 -I /Users/ajb/Projects/devalbo.com/dalbo-mono-repo-records/docs/dalbo/system-of-record/slices/slice-034/poll-next/poll_next.py
```

What it printed on 2026-12-22 at 19:40 UTC:

```text
  poll cl-albo1: oldest 2 min ago
    cl-rp1/238: signed off
    cl-vk7/304: handed off
  cl-ops1 needs no poll: it has seen what it owes: cl-albo1/773
  cl-rv1 needs no poll: it has seen what it owes: cl-albo1/782, cl-albo1/785
  cl-rp1 has nothing waiting
  cl-vk7 has nothing waiting
```

## What it says of each agent

1. **Poll:** something unseen asks for an answer, hands work off, signs it off or sends it back. First the one that most others wait on, then the longest waiting. Each message is named, with why.
2. **Can wait:** something unseen, none of it any of those.
3. **Needs no poll:** it has seen what it owes, so it's at work, or stopped. dalbo can't tell which.
4. **Nothing waiting.**

## What the trial showed

- **"Asks for an answer" isn't enough.** At 19:33 the first version said cl-albo1 could wait. The message was cl-rp1/236, holding a finding that blocked slice-033b, sent with nothing asked. Read with its entries, it comes out first.
- **So it leans on the entries** (messages.md, Sending 3), read here from the message's words, and as rows once slice-035 is built. A message from before 2026-12-22 19:20 has none.
- **Nothing new is stored for it.**
- **It agrees with `dalbo status`** on how many each has unseen and owes, at the one time I compared them.

## What it can't say yet

- **What devalbo owes:** a block given and not run, a decision asked. Neither is a row (item 109, and [fields.md](../fields.md)).
- **Whether a clanker is busy,** so a poll now would only wait: `workSpent`, not written yet.
- **What a poll would set moving further on.** It counts who waits on the message, not the slices behind them: that's the net's.

## For devalbo

- **Its name:** `dalbo view polls`, the first of item 101's views, or a part of `dalbo status`. I'd take the view, with `status` left as counts.
- **When:** before slice-035, a message that asks nothing would be shown as "new, may matter", since its entries aren't rows; after it, as above. I'd build it after, and run this script till then.
