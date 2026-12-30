import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import type { PortsAt } from "dalbo-limits";
import type { Words } from "#tests/helpers/written.ts";

/** The fixtures on disk, for the integration tests: each read as it is, and its files listed by the test in place of git. */

type Fixture = "code-smells" | "doc-links" | "closed-sets-twice" | "config-conventions";

export const fixtureAt = (name: Fixture): Words =>
  join(import.meta.dirname, "..", "..", "fixtures", name);

export const listing =
  (...paths: readonly Words[]): PortsAt =>
  (root) => ({
    readText: (path) => {
      const at = join(root, path);
      return existsSync(at) ? fileTextSchema.parse(readFileSync(at, "utf8")) : null;
    },
    listPaths: () => Promise.resolve(paths.map((path) => repoPathSchema.parse(path))),
  });

/** Every file of a fixture, from its folder. */
export const filesOf = (name: Fixture): readonly Words[] =>
  readdirSync(fixtureAt(name), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(fixtureAt(name), join(entry.parentPath, entry.name)));
