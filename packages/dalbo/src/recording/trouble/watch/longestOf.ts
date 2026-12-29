import type { CommandName } from "dalbo-facts";
import { CATALOG } from "#src/catalog/catalog.ts";
import { USUAL } from "#src/catalog/commands/longest.ts";
import { type Longest, longestSchema } from "#src/recording/trouble/trouble.contract.ts";

const usual = longestSchema.parse(USUAL);

/** What a command is allowed, by its catalog entry; what's usual, for words that name none. */
export const longestOf = (command: CommandName): Longest =>
  CATALOG.commands.find(({ id }) => id === command)?.longest ?? usual;
