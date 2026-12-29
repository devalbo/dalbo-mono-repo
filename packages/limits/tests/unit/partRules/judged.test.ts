import { describe, expect, it } from "vitest";
import { partRulesReport } from "#src/partRules/check.ts";
import type { PackageUse, PartTable } from "#src/partRules/parts.contract.ts";
import { pathsOf } from "#tests/helpers/fakePorts.ts";
import type { Words } from "#tests/helpers/written.ts";
import {
  A,
  ADAPTER,
  B,
  INSTEAD,
  JSON_STORE,
  LOADER,
  passedOn,
  ROWS,
  SQLITE,
  TABLE,
  TABLE_AT,
  tableOf,
  untold,
  used,
} from "./asked.ts";

/** What's found, judged against the table (slice-063, Design 2 and 3). */

const HELD = pathsOf(A, B, ADAPTER, LOADER);
const judged = (found: readonly PackageUse[], table: PartTable): readonly Words[] =>
  partRulesReport({ found, held: HELD }, table).lines;
const PASSED = "part-rules ✓: 4 files in 3 parts, each using what its part may";
const refused = (many: Words): Words => `part-rules ✗: ${many} refused, of 4 files`;
const USES_JSON = `✗ ${A}:3: uses dalbo-store-json, which packages/dalbo/src/commands may not (${TABLE_AT}): ${INSTEAD}`;

describe("a use of a package", () => {
  it("is let by where its part's row has it", () => {
    // Act, Assert
    expect(judged([used(A, "dalbo-facts", 1), used(ADAPTER, SQLITE, 1)], TABLE)).toStrictEqual([
      PASSED,
    ]);
  });

  it("is refused where its row hasn't, each place said, with what to use instead", () => {
    // Act, Assert
    expect(judged([used(A, JSON_STORE, 3), used(A, JSON_STORE, 9)], TABLE)).toStrictEqual([
      USES_JSON,
      USES_JSON.replace(":3:", ":9:"),
      refused("2"),
    ]);
  });

  it("is refused for a package in no row, and not kept: where the table is", () => {
    // Act
    const [line] = judged([used(A, "dalbo-limits", 1)], TABLE);

    // Assert
    expect(line).toContain(`(${TABLE_AT}): what a part may use is decided there`);
  });
});

describe("each use that's refused", () => {
  it("is said by its file and its package", () => {
    // Act
    const lines = judged(
      [used(A, JSON_STORE, 3), used(A, SQLITE, 4), used(B, JSON_STORE, 5)],
      TABLE,
    );

    // Assert
    expect(lines).toStrictEqual([
      USES_JSON,
      expect.stringContaining(`${A}:4: uses dalbo-store-sqlite`),
      expect.stringContaining(`${B}:5: uses dalbo-store-json`),
      refused("3"),
    ]);
  });
});

describe("a package that's exported again", () => {
  it("is refused where its row hasn't it", () => {
    // Act, Assert
    expect(judged([passedOn(A, JSON_STORE, 2)], TABLE)).toStrictEqual([
      `✗ ${A}:2: exports from dalbo-store-json, so whoever takes it from here would go unseen: ${INSTEAD}`,
      refused("1"),
    ]);
  });

  it("is let by where its row has it", () => {
    // Act, Assert
    expect(judged([passedOn(ADAPTER, JSON_STORE, 2)], TABLE)).toStrictEqual([PASSED]);
  });
});

const LOADS = tableOf(ROWS, [LOADER]);

describe("an import that can't be told", () => {
  it.each([A, ADAPTER, LOADER])("is refused by a path that leaves its package, in %s", (file) => {
    // Act
    const lines = judged(
      [untold(LOADER, 1, "worked-out"), untold(file, 7, "leaves-its-package")],
      LOADS,
    );

    // Assert
    expect(lines).toStrictEqual([
      `✗ ${file}:7: an import by a path that leaves its package: use the package by its name`,
      refused("1"),
    ]);
  });

  it("is let by once where the file may work it out, and refused after it, and in any other", () => {
    // Act
    const lines = judged(
      [
        untold(LOADER, 1, "worked-out"),
        untold(LOADER, 2, "worked-out"),
        untold(ADAPTER, 3, "worked-out"),
      ],
      LOADS,
    );

    // Assert
    expect(lines).toStrictEqual([
      expect.stringContaining(`✗ ${LOADER}:2: an import by a name that's worked out`),
      expect.stringContaining(`✗ ${ADAPTER}:3: an import by a name that's worked out`),
      refused("2"),
    ]);
  });
});

describe("a file that may work an import's name out", () => {
  it("has a store's package refused all the same", () => {
    // Act
    const lines = judged([untold(LOADER, 1, "worked-out"), used(LOADER, SQLITE, 2)], LOADS);

    // Assert
    expect(lines).toStrictEqual([
      expect.stringContaining(`${LOADER}:2: uses dalbo-store-sqlite`),
      refused("1"),
    ]);
  });

  it("has its row refused once the file has none", () => {
    // Act, Assert
    expect(judged([untold(LOADER, 1, "leaves-its-package")], LOADS)).toStrictEqual([
      expect.stringContaining("leaves its package"),
      `✗ ${LOADER}: works no import's name out now, and mayWorkOut has it: remove its row (${TABLE_AT})`,
      refused("2"),
    ]);
  });
});
