import { describe, expect, it } from "vitest";
import { CATALOG, CatalogInvalid, catalogFrom } from "#src/catalog/catalog.ts";
import type { CatalogCommand } from "#src/catalog/schema.ts";
import { catalogLineSchema } from "#src/catalog/schema.ts";
import { publicReadSchema } from "#src/commands/publicRead/publicReads.contract.ts";
import { commandsOf } from "./publicReadRows.ts";

/** slice-060: each command says whether it's a public read, and the feature that runs them has a row for each (Designs 1 and 13). */

/** Asks for no name and opens no store, though it isn't a read: a relay runs till it's stopped. */
const NO_STORE = ["relay"];
/** Makes the store, so there's none yet to refuse by. */
const MAKES_IT = ["init"];
const namesOf = (is: CatalogCommand["publicRead"]["is"]) =>
  CATALOG.commands.filter(({ publicRead }) => publicRead.is === is).map(({ id }) => id);
/** The catalog with `slices` changed by `change`. */
const slicesAs = (change: (command: CatalogCommand) => Partial<CatalogCommand>) => ({
  ...CATALOG,
  commands: CATALOG.commands.map((command) =>
    command.id === "slices" ? change(command) : command,
  ),
});

describe("what the feature runs", () => {
  it.each<Parameters<typeof commandsOf>[0]>(["PUB-01", "PUB-02"])(
    "is every public read, and no other command: %s",
    async (test) => {
      // Act
      const run = await commandsOf(test);

      // Assert
      expect(run.toSorted()).toStrictEqual(namesOf("yes").toSorted());
    },
  );

  it("is every command that needs a name, and no public read: PUB-03", async () => {
    // Act
    const run = await commandsOf("PUB-03");

    // Assert
    expect([...run, ...NO_STORE, ...MAKES_IT].toSorted()).toStrictEqual(namesOf("no").toSorted());
  });
});

describe("a command's entry", () => {
  it("is refused where it doesn't say", () => {
    // Arrange
    const silent = slicesAs(({ publicRead: _said, ...rest }) => rest);

    // Act, Assert
    expect(() => catalogFrom(silent)).toThrow(CatalogInvalid);
  });

  it("is refused where it's a public read, and writes something", () => {
    // Arrange
    const writing = slicesAs((slices) => ({
      ...slices,
      writes: [catalogLineSchema.parse("a mark")],
    }));

    // Act, Assert
    expect(() => catalogFrom(writing)).toThrow(CatalogInvalid);
  });

  it("says why where it's no, in words, and never where it's yes", () => {
    // Act
    const taken = [
      { is: "no", why: "marks messages seen" },
      { is: "yes" },
      { is: "no" },
      { is: "no", why: "" },
      { is: "yes", why: "it reads" },
    ].map((said) => publicReadSchema.safeParse(said).success);

    // Assert
    expect(taken).toStrictEqual([true, true, false, false, false]);
  });
});
