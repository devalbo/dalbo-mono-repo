import { settingsOf } from "../../../src/preset.ts";

/** A run over planted tests, in the folder its `--root` gives: the preset's settings, nothing changed. */
export default settingsOf(process.env["PLANTED_ROOT"] ?? "", {
  globals: true,
  include: ["tests/unit/*.test.ts"],
});
