import { packageRootSchema, settingsOf } from "#src/preset.ts";

/** A run over planted tests, in the folder its `--root` gives: the preset's settings, nothing changed. */
export default settingsOf(packageRootSchema.parse(process.env.PLANTED_ROOT), {
  name: "planted-expected-failures",
  globals: true,
  include: ["*.test.ts"],
});
