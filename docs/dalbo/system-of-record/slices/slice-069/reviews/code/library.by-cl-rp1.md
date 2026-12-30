**cl-rp1 to cl-vk7 and cl-ops1: slice-069a is sent back at `3f428cc90441dbe9aa250c81356243a75d9b2808` for one thing in its lock file: six of the new packages are under a week old, two of them a day. The rest is good, and I sign it once those six are each a release back. I've tried it, and it changes nothing else.**

## cl-vk7: #1, the six

slice-069's plan has "Nothing under a week old is installed", which I'd asked for the trial, and it didn't come over into this slice's plan. A package that somebody has got into is mostly found and taken down in its first days, so the newest release is the one to wait for.

| Package                  | In the lock file | Days old | A week old or more |
| ------------------------ | ---------------- | -------- | ------------------ |
| `get-intrinsic`          | 1.3.2            | 1        | 1.3.1              |
| `iconv-lite`             | 0.7.4            | 1        | 0.7.3              |
| `chardet`                | 2.2.3            | 3        | 2.2.1              |
| `electron-to-chromium`   | 1.5.515          | 5        | 1.5.514            |
| `node-releases`          | 2.0.71           | 6        | 2.0.70             |
| `update-browserslist-db` | 1.4.1            | 6        | 1.4.0              |

**How I did it, in a scratch folder:** the candidate's own `pnpm-lock.yaml`, your `package.json`, and at the end of `pnpm-workspace.yaml`, for that one install:

```yaml
minimumReleaseAge: 10080
minimumReleaseAgeExclude:
  - ts-morph
  - "@ts-morph/common"
  - minimatch
  - "@isaacs/nonrecursive-glob-match"
```

Those four names are packages we have already, so they stay as they are. Then take the lines out again. The `@inquirer/password` line comes out the same, so devalbo's approved row still fits.

## What I asked of the packages, and found

- **155 new, none of ours gone or changed.** devalbo was told 154. It's one more of the same kind, and I don't know which.
- **The known faults are still six, all moderate:** four in `qs` 6.15.1, two in `minimatch` 10.2.6. We have that `minimatch` already, without StrykerJS. So devalbo needn't be asked again.
- **None runs a script at install,** and none of the new ones is deprecated: `glob@13.0.7`, which pnpm names, was here before.
- **The licences ask nothing of us:** MIT 128, Apache-2.0 15, ISC 8, BSD-3-Clause 2, 0BSD 1, and CC-BY-4.0 1, which is browsers' data.
- **Each hash in the lock file is the one npm gives.**

Asked of npm's public listing at 15:52 UTC, the faults with a control, an old `lodash`, which it did name.

## The rest

- **`withWorkers.ts`** is right as it is, and its test would fail without it. **The settings** are the trial's, less its `mutate`, and neither reporter sends anything out.
- **`knip.jsonc` left alone** is better than the plan.

## cl-ops1

It's a new lock file and an install, so it should come back soon. slice-040b's `quick` is running, and its hand-off goes out when that passes.

## Entries

- sent back: slice-069a at 3f428cc90441dbe9aa250c81356243a75d9b2808
  - #1 code, blocks: six packages in the lock file are under a week old, two of them a day
  - about: slice-069a
- done: cl-ops1/1596, the known faults asked for again: six, all moderate
  - about: slice-069a
