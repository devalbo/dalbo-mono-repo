import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { STORE_NAMED_TABLE, type StoreNaming } from "#src/partRules/storeNamed.contract.ts";
import { A, B, FILE, FOLDER, judged, naming, refusedByOurs, SOURCE } from "./given.ts";

/** What's found of a store's name, judged against the table (slice-062e, Design 6). */

const IN_FOLDER = `${FOLDER}/init/asked.ts`;
const HELD = [A, B, FILE, IN_FOLDER];
const LET_BY = [naming(FILE, 1, "value"), naming(IN_FOLDER, 2, "value")];
const PLACES = [FOLDER, FILE];

describe("a naming that a row lets by", () => {
  it("passes, by its file's own row, and by its folder's at any depth", () => {
    // Act
    const report = judged(LET_BY, HELD, PLACES);

    // Assert
    expect([report.exit, report.counts]).toStrictEqual([0, []]);
  });
});

describe("a naming that no row lets by", () => {
  it.each<StoreNaming["is"]>(["value", "key", "opens", "json-root"])(
    "is refused, as a %s",
    (is) => {
      // Act
      const report = judged([...LET_BY, naming(A, 7, is)], HELD, PLACES);

      // Assert
      expect(report.exit).toBe(1);
      expect(report.lines[0]).toContain(`${A}:7`);
      expect(report.lines[0]).toContain("sqlite");
    },
  );

  it("has a line for each place, and is counted by its file", () => {
    // Act
    const found = [...LET_BY, naming(A, 7, "value"), naming(A, 9, "value"), naming(B, 1, "value")];
    const report = judged(found, HELD, PLACES);

    // Assert
    expect(report.lines).toStrictEqual([
      expect.stringContaining(`${A}:7`),
      expect.stringContaining(`${A}:9`),
      expect.stringContaining(`${B}:1`),
      expect.any(String),
    ]);
    expect(report.counts).toStrictEqual([
      { of: "store-named", in: A, many: 2, needsApproval: false },
      { of: "store-named", in: B, many: 1, needsApproval: false },
    ]);
  });

  it.each([`${FOLDER}Choice.ts`, `${FOLDER}Other/a.ts`, `${SOURCE}/cli/initCli.tsx`])(
    "is refused in %s, whose path only begins as a row's does",
    (file) => {
      // Act
      const report = judged([...LET_BY, naming(file, 4, "value")], [...HELD, file], PLACES);

      // Assert
      expect(report.exit).toBe(1);
      expect(report.lines[0]).toContain(`${file}:4`);
    },
  );
});

describe("a row that lets by nothing", () => {
  it.each([
    ["its folder has no naming", [naming(FILE, 1, "value")], HELD, FOLDER],
    ["its folder is gone", [naming(FILE, 1, "value")], [A, B, FILE], FOLDER],
    [
      "its file has no naming, though the row's to stay",
      [naming(IN_FOLDER, 2, "value")],
      HELD,
      FILE,
    ],
    ["its file is gone", [naming(IN_FOLDER, 2, "value")], [A, B, IN_FOLDER], FILE],
  ])("is refused by its place where %s", (_why, found, held, at) => {
    // Act
    const report = judged(found, held, PLACES);

    // Assert
    expect(report.exit).toBe(1);
    expect(report.lines[0]).toContain(at);
  });
});

describe("the table there is", () => {
  it("has rows in what's held alone", () => {
    // Act
    const outside = STORE_NAMED_TABLE.map(({ at }) => at).filter(
      (at) => !/^packages\/dalbo\/(?:src|bin)\/./u.test(at),
    );

    // Assert
    expect(outside).toStrictEqual([]);
  });

  it(
    "lets no store be named in facts migrate, and does where the stores are opened",
    { timeout: PROGRAM_LIMIT_MS },
    () => {
      // Arrange
      const migrate = `${SOURCE}/commands/store/migrate.ts`;
      const opened = `${SOURCE}/adapters/opening/storesOf.ts`;
      const names = 'export const one = "sqlite";';

      // Act
      const refused = refusedByOurs({ [migrate]: names, [opened]: names });

      // Assert
      expect(refused).toStrictEqual([migrate]);
    },
  );
});
