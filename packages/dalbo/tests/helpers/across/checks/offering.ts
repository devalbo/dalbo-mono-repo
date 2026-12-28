import { exitCodeSchema } from "dalbo-facts";
import { type Context, toolOutputSchema } from "#src/adapters/ports.ts";

/** A repo with a program for its checks, and what it says it can be asked for (slice-003a4). */

const OFFERS = {
  before: ["next-edit", "review"],
  unlessTyped: "next-edit",
  reviewing: ["docs", "tests"],
  checks: ["lint"],
  places: [],
};
export const IN_REPO = {
  "/repo/pnpm-workspace.yaml": "",
  "/repo/package.json": `{"dalbo":{"checksBy":["node","bin/checks.ts"]}}`,
};
/** The program, asked what it offers. */
export const offered: Context["processes"]["run"] = () =>
  Promise.resolve({
    code: exitCodeSchema.parse(0),
    stdout: toolOutputSchema.parse(JSON.stringify(OFFERS)),
    stderr: toolOutputSchema.parse(""),
  });
