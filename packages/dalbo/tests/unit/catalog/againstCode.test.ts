import { describe, expect, it } from "vitest";
import { CATALOG, CatalogInvalid, catalogFrom } from "../../../src/catalog/catalog.ts";
import type { CommandId } from "#src/catalog/ids.ts";
import type { Catalog, CatalogCommand } from "../../../src/catalog/schema.ts";
import { COMMANDS } from "../../../src/cli/commands.ts";
import { differences } from "./againstCode.ts";

/**
 * slice-016a, Done when 2: every built command and option in the catalog, and nothing the code
 * hasn't; failing both ways, each way shown.
 */

/** What a catalog is read from, valid or not. */
type Raw = Parameters<typeof catalogFrom>[0];

/** The catalog with its command `id` changed by `change`. */
const changed = (id: CommandId, change: (command: CatalogCommand) => Raw): Catalog =>
  catalogFrom({
    ...CATALOG,
    commands: CATALOG.commands.map((command) => (command.id === id ? change(command) : command)),
  });

describe("the catalog held to the code's commands (slice-016a, Done when 2)", () => {
  it("is valid, and every built command, option and argument is the code's, and no other", () => {
    // Act, Assert
    expect(differences(CATALOG, COMMANDS)).toEqual([]);
  });

  it("fails when the code has a command, an option or a mark the catalog hasn't", () => {
    // Arrange
    const fewer = catalogFrom({
      ...CATALOG,
      commands: CATALOG.commands.filter(({ id }) => id !== "cmd"),
    });

    // Act, Assert
    expect(differences(fewer, COMMANDS)).toEqual(["cmd is declared, and not built in the catalog"]);

    // Arrange
    const noPort = changed("relay", (command) => ({ ...command, options: [] }));

    // Act, Assert
    expect(differences(noPort, COMMANDS)).toEqual([
      "relay: its parser's --port isn't in the catalog",
    ]);

    // Arrange
    const safeRelay = catalogFrom({
      ...CATALOG,
      options: CATALOG.options.map(({ secret: _gone, ...option }) => ({ ...option, mark: "safe" })),
    });

    // Act, Assert
    expect(differences(safeRelay, COMMANDS)).toEqual([
      "--relay is withheld a relay address in the code, safe in the catalog",
    ]);
  });
});

describe("the catalog held to the code, the other way (slice-016a, Done when 2)", () => {
  it("fails when the catalog has a command, an option or a need the code hasn't", () => {
    // Act, Assert
    expect(
      differences(
        CATALOG,
        COMMANDS.filter(({ name }) => name !== "help"),
      ),
    ).toEqual(["help is built in the catalog, and not declared"]);

    // Arrange
    const more = changed("relay", (command) => ({
      ...command,
      options: [...command.options, { option: "note", needed: false }],
    }));

    // Act, Assert
    expect(differences(more, COMMANDS)).toEqual([
      "relay: the catalog's --note isn't in its parser",
    ]);

    // Arrange
    const needed = changed("relay", (command) => ({
      ...command,
      options: [{ option: "port", needed: true }],
    }));

    // Act, Assert
    expect(differences(needed, COMMANDS)).toEqual(["relay: --port is not needed in its parser"]);

    // Arrange
    const many = changed("cmd", (command) => ({
      ...command,
      arguments: command.arguments.slice(0, 1),
    }));

    // Act, Assert
    expect(differences(many, COMMANDS)).toEqual([
      "cmd: its arguments, their words, needed and many, aren't the catalog's",
    ]);
  });
});

describe("a catalog that isn't valid (slice-016a, Done when 2)", () => {
  it("refuses a catalog that isn't valid at load, saying where", () => {
    // Act, Assert
    expect(() => catalogFrom({ ...CATALOG, everyCommand: ["nothing"] })).toThrow(CatalogInvalid);
    expect(() => catalogFrom({ ...CATALOG, everyCommand: ["nothing"] })).toThrow(
      "the command catalog isn't valid:\neveryCommand[0]: nothing isn't an option",
    );
  });
});
