import { nakedIn } from "#src/nakedTypes/found.ts";
import { heldFileSchema } from "#src/nakedTypes/naked.contract.ts";
import type { FakeFiles } from "#tests/helpers/fakePorts.ts";
import { printedBy } from "#tests/helpers/printedBy.ts";

/** Files given to the real lint, by the check's own config, for NAKED-01 and 04 (slice-038). */

export const linted = (files: FakeFiles): ReturnType<typeof nakedIn> =>
  nakedIn(
    printedBy("nakedTypes", files),
    Object.entries(files).map(([file, text]) => heldFileSchema.parse({ file, text })),
  );
