import { CONFIG_COMMANDS } from "#src/catalog/commands/configCommands.ts";
import { FACTS_COMMANDS } from "#src/catalog/commands/factsCommands.ts";
import { GROUPS } from "#src/catalog/commands/groups.ts";
import { EVERY_COMMAND, OPTIONS } from "./options.ts";
import { catalogOf } from "./read.ts";
import { PAGE_COMMANDS } from "#src/catalog/commands/pageCommands.ts";
import { RUN_COMMANDS } from "#src/catalog/commands/runCommands.ts";
import type { Catalog } from "./schema.ts";
import { SLICE_COMMANDS } from "#src/catalog/commands/sliceCommands.ts";
import { SLIKS_COMMANDS } from "#src/catalog/commands/sliksCommands.ts";
import { VIEW_COMMANDS } from "#src/catalog/commands/viewCommands.ts";
import { VIEW_NOW_COMMANDS } from "#src/catalog/commands/viewNowCommands.ts";

/** A catalog that isn't valid, refused at load, each fault a line (slice-016's Design 2). */
export class CatalogInvalid extends Error {}

/** The catalog from its data, or thrown whole, saying where: a dalbo with a broken catalog doesn't run. */
export const catalogFrom = (data: unknown): Catalog => {
  const read = catalogOf(data);
  if (read.is === "read") return read.catalog;
  throw new CatalogInvalid(`the command catalog isn't valid:\n${read.lines.join("\n")}`);
};

/** Every built command, as the data has it: literal to the compiler, before the schema reads it. */
export const BUILT = [
  ...SLICE_COMMANDS,
  ...FACTS_COMMANDS,
  ...PAGE_COMMANDS,
  ...RUN_COMMANDS,
  ...SLIKS_COMMANDS,
  ...VIEW_COMMANDS,
  ...VIEW_NOW_COMMANDS,
  ...CONFIG_COMMANDS,
] as const;

/**
 * dalbo's command catalog, its built commands (slice-016a, R12): TypeScript data, so a browser has it
 * too and the compiler knows each id, parsed once through its schema when dalbo loads.
 */
export const CATALOG: Catalog = catalogFrom({
  everyCommand: EVERY_COMMAND,
  options: OPTIONS,
  groups: GROUPS,
  commands: BUILT,
});
