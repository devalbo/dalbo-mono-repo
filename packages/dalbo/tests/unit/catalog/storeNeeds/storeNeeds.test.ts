import { STORE_GUARANTEES } from "dalbo-store-interface/shared-test";
import { guaranteeNameSchema, guaranteeSchema } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { CATALOG, catalogFrom } from "#src/catalog/catalog.ts";
import type { CommandId } from "#src/catalog/ids.ts";
import { catalogLineSchema } from "#src/catalog/schema.ts";
import type { Catalog, CatalogCommand } from "#src/catalog/schema.ts";
import { FEATURES, featureOf } from "./featuresTagged.ts";
import type { FeatureText } from "./featuresTagged.ts";
import { storeNeedFaults } from "./storeNeeds.ts";

/** Who needs a store, as the catalog, the scenarios and the stores' guarantees each say it (slice-062d, Design 7). */

const STORES = [catalogLineSchema.parse("the repo's stores")];

/** The catalog with its command `id`'s `reads` and `writes` changed. */
const changed = (
  id: CommandId,
  lines: Partial<Pick<CatalogCommand, "reads" | "writes">>,
): Catalog =>
  catalogFrom({
    ...CATALOG,
    commands: CATALOG.commands.map((command) =>
      command.id === id ? { ...command, ...lines } : command,
    ),
  });

describe("who needs a store", () => {
  it("is said the same by the catalog, each command's scenarios and the guarantees", () => {
    // Act
    const faults = storeNeedFaults(CATALOG, FEATURES, STORE_GUARANTEES);

    // Assert
    expect(faults).toStrictEqual([]);
    expect(FEATURES.length).toBeGreaterThan(40);
  });

  it("isn't, where a command's scenario has a store and its line in the catalog is gone, or the other way", () => {
    // Arrange
    const gone = changed("status", { reads: [] });
    const come = changed("help", { reads: STORES });

    // Act
    const faults = [gone, come].map((catalog) =>
      storeNeedFaults(catalog, FEATURES, STORE_GUARANTEES),
    );

    // Assert
    expect(faults).toStrictEqual([
      ["status: a scenario of it has a store-setup:, and the catalog says it opens no store"],
      ["help: the catalog says it opens a store, and no scenario of it has a store-setup:"],
    ]);
  });

  it("isn't, where a line has the word store in it and nobody has said which it is", () => {
    // Arrange
    const catalog = changed("status", {
      reads: [...STORES, catalogLineSchema.parse("a Store's lock")],
    });

    // Act
    const faults = storeNeedFaults(catalog, FEATURES, STORE_GUARANTEES);

    // Assert
    expect(faults).toStrictEqual([`status: "a Store's lock" isn't said to be a store, or not one`]);
  });
});

describe("who needs a guarantee", () => {
  it("is every read, every write or a command, and any other name is said", () => {
    // Arrange
    const name = guaranteeNameSchema.parse("store/kept-whole");
    const neededBy = ["every-read", "every-write", "sliks-tx", "every-reads", "facts-moved"];
    const row = guaranteeSchema.parse({
      inFull: "It's whole",
      leftOut: null,
      from: [{ is: "only-tried", looked: "nowhere" }],
      neededBy,
    });

    // Act
    const faults = storeNeedFaults(CATALOG, FEATURES, new Map([[name, row]]));

    // Assert
    expect(faults).toStrictEqual([
      "store/kept-whole: needed by every-reads, which is no command",
      "store/kept-whole: needed by facts-moved, which is no command",
    ]);
  });
});

/** A feature of `help`'s, its one scenario tagged so. */
const ofHelp = (tag: FeatureText) =>
  featureOf("a.feature", `@command:help\nFeature: a\n\n  ${tag}\n  Scenario: b\n    Given c`);

describe("a scenario's set-up", () => {
  it("says a command opens a store by its Feature's tags or its own, and says nothing as none or any", () => {
    // Arrange
    const opens =
      "help: a scenario of it has a store-setup:, and the catalog says it opens no store";
    const features = ["@store-setup:none", "@store-setup:any", "@store-setup:each"].map((tag) => [
      ...FEATURES,
      ofHelp(tag),
    ]);

    // Act
    const faults = features.map((each) => storeNeedFaults(CATALOG, each, STORE_GUARANTEES));

    // Assert
    expect(faults).toStrictEqual([[], [], [opens]]);
  });
});
