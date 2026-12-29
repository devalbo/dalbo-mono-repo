import { type CheckReport, folderPathSchema } from "dalbo-limits";
import { z } from "zod";
import type { Bring, ListBrought } from "#src/counts/today/brought.ts";
import type { Json } from "#tests/helpers/written.ts";

/** A list brought to today by its own code, as `lists:today` has it done, and what was written of it (slice-047d). */

interface Brought {
  readonly brought: (approval: Bring["approval"]) => Promise<CheckReport>;
  readonly written: readonly Json[];
}
export const broughtBy = <Ports>(today: ListBrought<Ports>, ports: Ports): Brought => {
  const written: Json[] = [];
  const write: Bring["write"] = (text) => {
    written.push(z.json().parse(JSON.parse(text)));
  };
  const root = folderPathSchema.parse("/repo");
  return { brought: (approval) => today({ root, approval, write }, ports), written };
};
