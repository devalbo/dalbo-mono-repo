# Clankers kept busy, as a Petri net

devalbo, 2026-12-22: "i'd like the petrinet to also model clankers staying busy (like current slice, doing design/review for next phase while longer checks are running elsewhere)".

Today's case, drawn from [`busy.json`](busy.json) by [`net.py`](net.py): slice-033's full check runs while cl-vk7 and cl-rv1 write slice-033a's plans.

**How it works:** a clanker is a token as well, sitting in "free". Starting a step takes it, ending the step gives it back, so nobody is in two places. **A check is different: it takes the machine, not a clanker.** cl-ops1 starts it and is free again. That's what lets the next slice's work go on beside it, and why two heavy checks can't start together.

```mermaid
flowchart TD
  subgraph now_ph["This slice: slice-033"]
    p_halves_in(("033: both halves in"))
    p_check_running(("033: full check running"))
    p_to_fix(("033: something to fix"))
    p_fixing(("cl-vk7 fixing it"))
    p_passed(("033: to sign off"))
    p_signing(("cl-rv1 reading it"))
    p_signed(("033: signed off"))
  end
  subgraph next_ph["The next one: slice-033a"]
    p_impl_plan(("033a: build plan to write"))
    p_impl_writing(("cl-vk7 writing it"))
    p_impl_done(("033a: build plan written"))
    p_ver_plan(("033a: checks plan to write"))
    p_ver_writing(("cl-rv1 writing it"))
    p_ver_done(("033a: checks plan written"))
    p_next_ready(("033a: ready to build"))
  end
  subgraph free_ph["Who and what is free"]
    p_vk7_free(("cl-vk7 free"))
    p_rv1_free(("cl-rv1 free"))
    p_ops1_free(("cl-ops1 free"))
    p_machine_free(("the machine free"))
  end
  t_check_start["Start the full check<br/>(cl-ops1)"]:::step
  p_halves_in --> t_check_start
  p_ops1_free --> t_check_start
  p_machine_free --> t_check_start
  t_check_start --> p_check_running
  t_check_start --> p_ops1_free
  t_check_pass["It passes<br/>(nobody: it takes time)"]:::step
  p_check_running --> t_check_pass
  t_check_pass --> p_passed
  t_check_pass --> p_machine_free
  t_check_fail["It fails<br/>(nobody: it takes time)"]:::rework
  p_check_running --> t_check_fail
  t_check_fail --> p_to_fix
  t_check_fail --> p_machine_free
  t_fix_start["Start the fix<br/>(cl-vk7)"]:::rework
  p_to_fix --> t_fix_start
  p_vk7_free --> t_fix_start
  t_fix_start --> p_fixing
  t_fix_end["Hand it back<br/>(cl-vk7)"]:::rework
  p_fixing --> t_fix_end
  t_fix_end --> p_halves_in
  t_fix_end --> p_vk7_free
  t_sign_start["Start the sign-off<br/>(cl-rv1)"]:::step
  p_passed --> t_sign_start
  p_rv1_free --> t_sign_start
  t_sign_start --> p_signing
  t_sign_end["Sign off<br/>(cl-rv1)"]:::step
  p_signing --> t_sign_end
  t_sign_end --> p_signed
  t_sign_end --> p_rv1_free
  t_impl_start["Start the build plan<br/>(cl-vk7)"]:::step
  p_impl_plan --> t_impl_start
  p_vk7_free --> t_impl_start
  t_impl_start --> p_impl_writing
  t_impl_end["Hand it off<br/>(cl-vk7)"]:::step
  p_impl_writing --> t_impl_end
  t_impl_end --> p_impl_done
  t_impl_end --> p_vk7_free
  t_ver_start["Start the checks plan<br/>(cl-rv1)"]:::step
  p_ver_plan --> t_ver_start
  p_rv1_free --> t_ver_start
  t_ver_start --> p_ver_writing
  t_ver_end["Hand it off<br/>(cl-rv1)"]:::step
  p_ver_writing --> t_ver_end
  t_ver_end --> p_ver_done
  t_ver_end --> p_rv1_free
  t_join["Merge 033, start 033a<br/>(cl-ops1, user)"]:::step
  p_signed --> t_join
  p_impl_done --> t_join
  p_ver_done --> t_join
  p_ops1_free --> t_join
  t_join --> p_next_ready
  t_join --> p_ops1_free
  classDef step fill:#dbeafe,stroke:#1e40af,color:#111
  classDef rework fill:#fee2e2,stroke:#b91c1c,color:#111
```

## What the check found

- **It can't deadlock,** in any of its 58 states, with the clankers and the machine shared.
- **While the check runs, both can be at work.** Take slice-033a's plans out, and both have nothing to start until it ends.
- **Free with nothing to start** is a thing the net can say: a clanker's token is in "free" and no step it could take has all it needs. That's the list worth showing devalbo, beside whom to poll.
- **Once its plan is written, each has nothing again** if the check is still running. One slice ahead isn't always enough.
- These are counts of states, not of time. How long anyone waits needs the durations ([fields.md](fields.md)).

## What it can't say yet

- **What comes first.** "If the check sends something back, do that before the plans" was said to both today. A plain net lets them choose either. It needs a rule of its own, tried in the spike.
- **How far ahead is too far.** Work done ahead can be wasted when what it rests on changes: a plan is read again against the code before its build (planning.md, "Ahead, when free"). A limit is a place with so many tokens; how many is devalbo's to say.
- **Which work suits whom.** Each step here names its clanker. With roles, a review could go to anyone free but its author.
- **A machine that's half busy.** One token says one heavy run at a time. Reading, writing and a few unit tests go on beside it, so they take none.
- **devalbo's own time,** [next](#a-poll-is-devalbo-firing-a-step).

## A poll is devalbo firing a step

devalbo, 2026-12-22: "RE petrinets... me telling a clanker to poll seems like a manual way to advance the net, right?" **Yes.** A message sent puts a token where the next step can take it; nothing moves until devalbo polls. So each hand-off is two steps, and there are three waits where the net above has one:

| Wait                  | From                                     | To                     | Who could shorten it       |
| --------------------- | ---------------------------------------- | ---------------------- | -------------------------- |
| **for a poll**        | the message sent                         | seen, the clanker free | devalbo, or whatever polls |
| **for the clanker**   | the message sent                         | seen, the clanker busy | nobody: it has work        |
| **for devalbo alone** | a block, a decision or an approval given | run, or answered       | devalbo                    |

- **Measured from the store,** 2026-12-22, 14:00 to 19:37 UTC, each message to each clanker it was sent to: 227 seen, half within 3 minutes, three in four within 6, one in ten after more than 19, the longest just over 3 hours. **The first two waits can't be told apart yet,** since who's busy isn't kept ([fields.md](fields.md), "Who's busy, and who's free").
- **The net can say whom to poll** ([tried on the messages alone](poll-next/README.md)): each clanker with a token waiting, free, and a step it could start; first the one that most others wait on. By hand now, it's the "poll next" line that ends each clanker's reply.
- **It can say when a poll is wasted:** nothing waits for that clanker, or what waits needs something else too. On 2026-12-22 I asked devalbo to hold cl-vk7's and cl-rv1's poll until slice-033a's branch was made, so that one poll did for two messages.
- **Which steps need devalbo, and which only need a push,** are marked apart: an approval, a decision, a merge, a store write are devalbo's; a poll that starts agreed work is a push.
- **Whether anything but devalbo ever gives that push isn't the net's to settle.** The rule stands as devalbo made it (AGENTS.md: "i only want clankers to look for messages when i tell them, though, because i'm worried they might get started on things using tokens i'm not expecting them to!"). The net would show what the rule costs, and what it would be to loosen it for some steps.
