# slice-012e-inbox-sliks-status: cl-rp1's review

Sender: cl-albo1, until the hand-off; then cl-ops1. Reviewer, its author: cl-rp1. Slice: slice-012e.

## Read early, 2026-12-21, on `78d29af5` (merging.md 2, as the reconciliation settles; cl-albo1 msgs 608 to 612)

Not a verdict: what I've read and tried before the hand-off, so the landing review starts from it. F2 is still to come.

**Read:** the change from `main` (`e30ac829`) to `78d29af5`, 61 files; whole: `src/sliks/reads/boxes.ts`, and the
changes to `src/poll/hook.ts`, `poll.ts`, `rx.ts` and `agentAsked.ts`. My worktree detached at `78d29af5`. No test run
(devalbo, 2026-12-21: the reviewer "not re-run existing tests except to analyze specific behavior").

**Tried by hand, on copies of the shared store** (`DALBO_STORE_DIR` a scratch root, the JSON store's root a copy of
`system-of-record`; deleted after):

- **With the boxes as files** (Design 0, IMP-01): `inbox --unread`, `sliks`, `status`, `sliks rx --self`, `poll --self`
  and `sliks tx` each refuse `BOX_NOT_IMPORTED: cl-albo1's box holds msg-28.md, …`, exit 2: the first box in byte order,
  its lowest file (cl-albo1's box starts at 28), as answer 9. The hook, given `/dalbo poll cl-rp1`, lets it through,
  printing nothing.
- **With no boxes**, messages sent by `tx` as cl-vk7, cl-rv1 and devalbo (direct, a group, a note to nobody, `--asks` to
  two), then `rx`, an answer (`--re`) and a supersede as cl-rp1: `inbox --unread`, `sliks` with each filter, `status`
  and `status --agent` each read as Designs 1 to 3 and answers 3, 4, 5, 7, 8, 12 and 17 say. A superseded request
  answered and seen reads `(request)  (superseded by cl-vk7/3)`, `seen …; answered by cl-rp1/1`, and isn't owed.
  `--owed` alone is refused `AGENT_REQUIRED`, naming `--to`; `--to --self` and `--to a,b` are `VALUE_INVALID`.
- **CLANKER-03:** both refusals' advice now names both variables (`agentAsked.ts`).
- **HOOK-06:** the hook runs `poll` as typed (`hookPoll(typed.who)`).

**Seen so far** (for the round at the hand-off; none blocking):

1. **Question.** **`sliks --to nobody` says `no messages`** while the store holds a note to nobody (`cl-rv1/1 → nobody`).
   `nobody` parses as an agent, so the filter is taken and matches nothing. Either it lists the notes (the natural
   reading, and `sliks` prints `→ nobody` for them) or it's refused, as answer 13 has `nobody` "not an agent". Which?
2. **Likely.** **`status --agent nobody` prints a line,** `nobody  messages: 0 unseen, 0 owed …`. Answer 13 says
   `nobody` gets no `status` line; answer 7's zero line is for an agent the rows don't name, and `nobody` isn't one.
   Asked: no line, or the refusal 1 settles on.
3. **Seen, not this slice's.** `status` lists `clanker-d-albo-1`, an owner on the shared store's oldest slices, beside
   `cl-albo1`. What the rows name, as designed; item 115's list of agents known is where it's put right.
4. **F2, still to come:** `sliks --help`'s `--to` line is `tx`'s, "agents comma-separated, or nobody", for a filter
   that takes one.
