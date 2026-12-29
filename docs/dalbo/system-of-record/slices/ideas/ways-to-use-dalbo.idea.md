# A spike: how another repo would use dalbo, by command, by MCP, or as a library (item 408)

By cl-albo1, 2026-12-29. **An idea, and a spike:** it answers a question, and builds nothing that's kept. Not added yet; what done means is for devalbo to say yes to.

- devalbo, 2026-12-29T17:20:49.203Z: "i'm wondering if code repos might like to consume dalbo via command (maybe as MCP) or as library/source code with library access to raw functions... this might be another spike".
- devalbo, 2026-12-23, of an MCP server: "add as slice or idea (your choice) to create an MCP server option to sit in front of dalbo tool" (item 229).

## The ways, and where each stands

| Way                                    | Who it suits                                      | Today                                                                          | What it needs                                                                                                               |
| -------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **The command,** installed in the repo | people, and agents with a terminal                | the only way. slice-002e1 installs it in another repo                          | nothing new; `--json`, where a program reads what's printed                                                                 |
| **MCP,** each command a tool           | agents and apps with no terminal                  | item 229, an idea                                                              | who a call is signed by, where one server serves several agents; which commands are offered; an SDK, for devalbo to approve |
| **A library,** its functions called    | a repo's own scripts, checks and pages; a browser | nothing: every package is private, and `dalbo` gives out only its test helpers | slice-049's packages; what's promised to outsiders; versions                                                                |
| **The source,** copied or linked       | a repo that wants to change it                    | devalbo's site links to a working copy                                         | how it's brought up to date                                                                                                 |

## What makes the library the hard one

- **The rules are in the commands today,** as well as the libraries: who may write, what's recorded of each run, one write at the end under the lock. A repo that called a store's own function would go round them. So "raw functions" has to say which: the reads, and the pure ones, as ids, schemas and pages, are safe to give; a write should go through what a command goes through.
- **What's given out is a promise,** and each name in it is one that can't be changed freely. So few, and chosen by a use that somebody really has.
- **dalbo is under AGPL-3.0,** by its packages' own `license`. What that asks of a repo that calls it as a library, and not as a command, is devalbo's to look into, as its owner: it isn't for a clanker to say.

## What done means, for devalbo

- [ ] **Real uses first:** what bfg, devalbo's site and dalbo's own scripts would each do with it, from what they do today, and which way suits each.
- [ ] **Each way tried once in a throwaway repo,** on one read and one write: the command, a small MCP server, a library's function. With each, whether the write was signed, recorded and refused as a command's is.
- [ ] **A recommendation:** which ways dalbo offers, in what order; for a library, the short list of what's given out; and which slices follow. Nothing of it goes into `main`.

## For whoever plans it

- **After slice-049's messages are a library of their own,** since that's the first one there is to call.
- **Before slice-049's later parts are designed,** if it can be: what outsiders would call says where the edges go.
- **slice-002e1 comes first for a real install.** An MCP SDK, even in a throwaway repo, is asked for by its exact version.
