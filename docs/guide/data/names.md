# Repos and agents

What the names in every other row stand for.

Part of [the data](README.md), which has the rules, the fixed lists and the types.

- **`repoNamed`:** A repo goes by this name from now on. The latest of an id stands.
- **`agentAdded`:** Somebody who signs.

```mermaid
erDiagram
  repoNamed ||--o{ sliceAdded : "by its name"
  repoNamed {
    RepoId repoId "from its first commit, never changes"
    RepoName repoName
  }
  agentAdded {
    AgentName agentName
    AgentKind agentKind "person or clanker"
  }
```
