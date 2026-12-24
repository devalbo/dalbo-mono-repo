import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileTextSchema, repoPathSchema } from "dalbo-limits";
import type { PortsAt } from "dalbo-limits";
import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { codeSmellsRun } from "#src/codeSmells/command.ts";
import { lintAt } from "../../bin/oxlintAt.ts";

/**
 * The fixture, through the real oxlint, its config, the plugin and the command (slice-023a; cl-rp1/510#3). Git's list
 * alone is stood in, since no test runs git.
 */

/** It starts oxlint. */
vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const FIXTURE = join(import.meta.dirname, "..", "..", "fixtures", "code-smells");
const LISTED = [
  "code-smells.approved.json",
  "packages/p/package.json",
  "packages/p/src/twice.ts",
].map((path) => repoPathSchema.parse(path));

const onDisk: PortsAt = (root) => ({
  readText: (path) => {
    const at = join(root, path);
    return existsSync(at) ? fileTextSchema.parse(readFileSync(at, "utf8")) : null;
  },
  listPaths: () => LISTED,
});

describe("code-smells over its fixture", () => {
  it("counts what's there, and refuses each count that isn't its row's", () => {
    // Act
    const answer = codeSmellsRun([FIXTURE], {
      portsAt: onDisk,
      lintAt,
      writeList: () => {
        throw new Error("the check writes no list");
      },
    });

    // Assert
    expect(answer).toStrictEqual({
      exit: 1,
      lines: [
        "✗ packages/p src: let: 1, past the 0 code-smells.approved.json allows",
        "    packages/p/src/twice.ts:2",
        "✗ packages/p src: unknown: 2, past the 1 code-smells.approved.json allows",
        "    packages/p/src/twice.ts:1",
        "    packages/p/src/twice.ts:1",
        "✗ code-smells.approved.json allows packages/p src: cast 1, and there's none: take its row out",
        "code-smells ✗: 2 past, 1 under, 0 listed twice, of 3 smells",
      ],
    });
  });
});
