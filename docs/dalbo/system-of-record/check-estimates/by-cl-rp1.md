# Check estimates, by cl-rp1

| Name | At which head | Started (UTC) | Range | Likely | Why | Load at the start | Took | Missed by, and why |
| ---- | ------------- | ------------- | ----- | ------ | --- | ----------------- | ---- | ------------------ |
| `stress` | slice-057j, before: `main` at `98f885d4`, in a copy | 2026-12-28 21:00 | 15 to 40 m | 22 m | The first daily's stress took 13 m 3 s, and STRESS-06 has been added since. Two others' checks hold or wait for all 13 workers | cl-vk7's and cl-rv1's checks | | |
| `stress` | slice-057j, after: `43fbe4c2` | right after the one before | 15 to 40 m | 22 m | The same cases from the same seed, 1, so the same as the one before | | | |
