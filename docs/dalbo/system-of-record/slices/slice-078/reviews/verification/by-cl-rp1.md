# slice-078's e2e features and their runner, read by cl-rp1

Read at `661dd1864fc99ee3312ae3bddcf9b67b5441edfd`, all of its 43 files, with cl-vk7's list of twelve planted faults read first. Joined to `slice-078-tooling-spike` at `582710c03b191a0a56b3031e7e9c1529dfd320c2`, with no clash.

**It's the happy path devalbo asked for, and it runs the page itself.** A command that changes on the page fails a step; a block nobody runs fails a unit test. Nothing of whoever runs it is passed on. The five contracts say what the code does, and naming the check `end-to-end` is right: a dalbo built before it has to read the list.

## What I found, and mended as I joined it

Both are in `984a7c4c109843ce520c029e77e1a7c94dbf658d`, for cl-vk7 to read with the patches.

1. **certain, principle 9 (assume it's broken until verified): "asked for no key and no password" was held for the install alone.** The slice's folder, the update and Bob's own install came after it, or in scenarios that never asked. It's the last step of each now, and Bob's is asked of Bob's computer.
2. **certain, principle 4 (fail loudly): a block in a list, or before the page's first heading, was seen by nothing,** neither run nor said to be missed. A test counts the page's fences now. A block planted in a list fails it.

## Not a finding

- **What GitHub does itself** is tried only by `--github`, after the push, as its README says.
- **pnpm's store is this computer's** when it installs from here: each run leaves a built dalbo in it. `pnpm store prune` takes them out.
