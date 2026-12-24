import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import type { PortsAt } from "dalbo-limits";

/** The fixtures on disk, for the integration tests: each read as it is, and its files listed by the test in place of git. */

type Fixture = "code-smells" | "doc-links" | "closed-sets-twice";

export const fixtureAt = (name: Fixture) => join(import.meta.dirname, "..", "..", "fixtures", name);

export const listing =
  (...paths: readonly unknown[]): PortsAt =>
  (root) => ({
    readText: (path) => {
      const at = join(root, path);
      return existsSync(at) ? fileTextSchema.parse(readFileSync(at, "utf8")) : null;
    },
    listPaths: () => paths.map((path) => repoPathSchema.parse(path)),
  });
