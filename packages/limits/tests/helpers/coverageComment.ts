import { type HeldSource, heldSourceSchema } from "../../src/switchedOff/switchedOff.contract.ts";

/**
 * A sample of coverage's own comment, put together as the test runs (slice-040). The coverage tool reads each line of a
 * file, a string's too, so one written whole would switch coverage off in the test's own file. The one place that does it.
 */
export const coverageComment = (word: "start" | "stop"): HeldSource["text"] =>
  heldSourceSchema.shape.text.parse(["/* v8", "ignore", word, "*/"].join(" "));
