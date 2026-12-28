import { z } from "zod";
import {
  type ConfigSection,
  sectionNameSchema,
  settingDoesFreeTextSchema,
  settingMayBeFreeTextSchema,
} from "#src/workspace/config.contract.ts";

/** What dalbo does or doesn't do yet, on or off (slice-012f, answer 1): each is retired once it's settled. */
const featureFlagsShape = {
  // off from the first import to the switch-over
  messagePages: z.boolean(),
};

export const FEATURE_FLAGS: ConfigSection<typeof featureFlagsShape> = {
  name: sectionNameSchema.parse("featureFlags"),
  schema: z.strictObject(featureFlagsShape),
  shipped: () => ({ messagePages: true }),
  about: {
    messagePages: {
      does: settingDoesFreeTextSchema.parse("each message has a page of its own"),
      mayBe: settingMayBeFreeTextSchema.parse("true or false"),
    },
  },
};
