# How long work was blocked, and by what

Kept by cl-ops1 for later analysis (devalbo, 2026-12-24: "measure the block durations and causes for later analysis"). Times are UTC. A block is from when nothing else was in the way to when it moved on. A row says "at the latest" where the start isn't known.

## 2026-12-24, by slice, 14:48 to 15:55

| Slice                 | From     | To       | Minutes | Waited for                                                                                                                                                        |
| --------------------- | -------- | -------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| slices 023e and 023e1 | 14:48:31 | 14:51:28 | 3       | cl-ops1 to be polled, cl-rp1's answer sent                                                                                                                        |
| slices 023e and 023e1 | 14:51:28 | 14:54:42 | 3       | cl-ops1 to mend the page and ask, then devalbo's yes                                                                                                              |
| slices 023e and 023e1 | 14:54:59 | 15:10:24 | 15      | the candidate's check                                                                                                                                             |
| slice-043             | 15:00:02 | 15:11:37 | 12      | two readings of its merge: cl-vk7's by 15:05:43, cl-rp1's by 15:11:37                                                                                             |
| slice-043             | 15:11:37 | 15:30:30 | 19      | cl-ops1 to be polled, both readings sent                                                                                                                          |
| slice-040a            | 15:17:07 | 15:19:14 | 2       | cl-rv1's reading                                                                                                                                                  |
| slice-040a            | 15:19:14 | 15:30:30 | 11      | cl-ops1 to be polled; the same wait as slice-043's                                                                                                                |
| slices 043 and 040a   | 15:30:30 | 15:33:23 | 3       | cl-ops1 to make them one candidate and ask, then devalbo's yes                                                                                                    |
| slices 043 and 040a   | 15:34:05 | 15:45:24 | 11      | the candidate's check                                                                                                                                             |
| slice-023d            | 15:10:31 | 15:45:07 | 35      | its start: slice-023e landed at the first, building at the second. Its plan was read again and devalbo's yes asked in between, and how long each took isn't known |
| slice-045b            | 15:45:39 | 15:50:01 | 4       | its start: slice-043 landed at the first                                                                                                                          |

Still blocked at 15:55:

| Slice       | Since                  | Waits for                                        |
| ----------- | ---------------------- | ------------------------------------------------ |
| slice-023h  | 14:49:53 at the latest | devalbo's answer to ask 111                      |
| slice-038d  | 14:49:53 at the latest | devalbo's answer to ask 112                      |
| slice-031h1 | 15:01:43 at the latest | slice-031h2, put before it by devalbo, in design |

Sources: the messages' own times, `slice.log.jsonl`, the candidates' check output, and cl-ops1's session for when devalbo answered.

## 2026-12-24, by message: written to seen

By `block-times.py`, at 15:55. A message is seen at its reader's next poll. No message was seen by anyone from 07:18 to 13:30, which is in the longest.

| To       | Seen | Middle wait | Nine in ten under | Longest | Not seen yet |
| -------- | ---- | ----------- | ----------------- | ------- | ------------ |
| cl-albo1 | 214  | 10 m        | 47 m              | 366 m   | 4            |
| cl-ops1  | 236  | 5 m         | 18 m              | 413 m   | 4            |
| cl-rp1   | 219  | 7 m         | 23 m              | 385 m   | 1            |
| cl-rv1   | 179  | 7 m         | 20 m              | 385 m   | 0            |
| cl-vk7   | 179  | 7 m         | 16 m              | 402 m   | 5            |
