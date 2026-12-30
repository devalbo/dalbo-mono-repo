import type { Workers } from "dalbo-shared-dalbo-folder";
import { z } from "zod";
import { onThisProcess } from "#src/node/onThisProcess.ts";
import type { FolderPath } from "#src/node/places.ts";
import { CHECKED } from "./actingSchema.ts";
import { type Asked, asks } from "./processes.ts";

const loadedSchema = z.object({
  onThisProcess: z.custom<typeof onThisProcess>((given) => typeof given === "function"),
});
/** The package loaded a second time, as a module of its own. */
export const askedTwice = async (home: FolderPath, asked: Asked): Promise<readonly Workers[]> => {
  const second = new URL("../../../src/node/onThisProcess.ts?again", import.meta.url).href;
  const other = await import(second).then((loaded: z.input<typeof loadedSchema>) =>
    loadedSchema.parse(loaded),
  );
  const given = { home, checked: CHECKED };
  return [onThisProcess, other.onThisProcess].map((opens) =>
    opens(given).suiteStarting(asks(asked)),
  );
};
