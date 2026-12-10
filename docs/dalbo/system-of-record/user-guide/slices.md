# `dalbo slices`: list the slices

```sh
pnpm dalbo slices [--state <state>] [--owner <agent>] [--store sqlite|evolu] [--author <agent>]
```

Every slice as it stands now, a line each, subslices indented under their parent: id, state, owner,
name, the parent, the plan, the note (`-` where there's none). It writes nothing.

```sh
$ pnpm dalbo slices --owner cl-vk7
  slice-002a  building  cl-vk7  plan template and slice start  part of slice-002  plan docs/dalbo/plans/slice-002a-template-start.md
    slice-002a3  -  cl-vk7  gherkin integration tests: quickpickle, the step set, the contracts as features  part of slice-002a
```

For a started slice still open, it asks git what its branch holds, and says so under its line
when it isn't as it should be (the branch not made, merged but not set landed), with the commands
to fix it.

Contract: [slices.md](../../features/slices.md).
