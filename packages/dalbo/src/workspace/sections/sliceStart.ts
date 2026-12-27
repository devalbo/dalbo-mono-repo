import { z } from "zod";
import { startInSchema } from "#src/adapters/git/startSteps.contract.ts";
import {
  type ConfigSection,
  sectionNameSchema,
  settingDoesFreeTextSchema,
  settingMayBeFreeTextSchema,
} from "#src/workspace/config.contract.ts";

const sliceStartShape = { install: startInSchema.shape.install };

/** What `slice start --in` does in a folder it makes that's this workspace's own (slice-044, Design 8). */
export const SLICE_START: ConfigSection<typeof sliceStartShape> = {
  name: sectionNameSchema.parse("sliceStart"),
  schema: z.strictObject(sliceStartShape),
  shipped: () => ({ install: null }),
  about: {
    install: {
      does: settingDoesFreeTextSchema.parse("what installs a new folder's libraries"),
      mayBe: settingMayBeFreeTextSchema.parse(
        "null for none, or a program, its words, and the variables it's given",
      ),
    },
  },
};
