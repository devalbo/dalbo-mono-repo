import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import type { PortsAt } from "dalbo-limits";

/** The fixtures on disk, for the integration tests: each read as it is, and its files listed by the test in place of git. */

type Fixture = "code-smells" | "doc-links" | "closed-sets-twice" | "config-conventions";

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

/** Every file of a fixture, from its folder. */
export const filesOf = (name: Fixture) =>
  readdirSync(fixtureAt(name), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(fixtureAt(name), join(entry.parentPath, entry.name)));
