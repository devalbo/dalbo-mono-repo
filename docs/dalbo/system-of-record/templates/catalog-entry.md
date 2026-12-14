# A command in the catalog

Template: catalog entry, version 1, 2026-12-14T01:05Z.

<!--
A command's lines in docs/guide/commands.md on `records`: its line in the tree, its row in the table of commands on the way while it isn't built, and its row in "What each command writes" if it writes. Changed in the slice that builds or changes it, in the same work (devalbo, 2026-12-14: "yes, add catalog and other doc updates part of standard slice review/implementation work").

Versions (newest first; a change bumps the number and the time, and says what changed):
- 1, 2026-12-14T01:05Z: first (devalbo, 2026-12-14: "do we have literal templates for different things that become docs? if not, we should").
-->

In the tree:

```text
├── <command> <arguments>          <what it does, in a few words>          <status>: built | by hand (<how>) | designed: <item or slice> | named: <where>
```

On the way (until built):

| Command     | Options     | What it does | By hand until then |
| ----------- | ----------- | ------------ | ------------------ |
| `<command>` | `<options>` | <what>       | <the steps>        |

What it writes (if it writes):

| Command     | Writes           | Defined in               |
| ----------- | ---------------- | ------------------------ |
| `<command>` | `<row>`, `<row>` | [<page>](data/<page>.md) |

<Replaced by another: its tree line says "<new>'s other name" or "replaced by <new>", never deleted while it's typed.>
