# slice-031h: cl-ops1's notes

I started it, and made its candidate and landed it.

- **How it landed:** its first whole check passed, 16 m 5 s, with the daily's stress cases beside it at loads of 53 to 76. No time limit failed. slices 039, 031g, 040 and 023c each needed a second or third try, on time limits.
- **What it costs:** the scenarios took all 13 workers for 13 m 29 s, and ten suites waited for them, most under a minute long. Those ten were the last 2 m 40 s. slice-031h1 is about that.
- **What went badly:** I began to build it myself, and devalbo stopped me: I coordinate and land. And I stopped the daily's stress run to make room for its candidate, when a second worktree let both run.
