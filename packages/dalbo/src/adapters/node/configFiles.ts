import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { whyOf } from "dalbo-facts";
import { configFileFoundSchema } from "../../workspace/config.contract.ts";
import type { ConfigFiles } from "../../workspace/configPorts.ts";

/** The workspace's config and its backup on Node (slice-043). */
export const nodeConfigFiles: ConfigFiles = {
  found: async (path) => {
    try {
      const text = await readFile(path, "utf8");
      const writtenAt = (await stat(path)).mtime.toISOString();
      return configFileFoundSchema.parse({ is: "text", text, writtenAt });
    } catch (thrown) {
      return thrown instanceof Error && "code" in thrown && thrown.code === "ENOENT"
        ? { is: "absent" }
        : configFileFoundSchema.parse({ is: "not-read", why: whyOf(thrown) });
    }
  },
  keep: async (path, text) => {
    // named for this process, so two dalbos keeping at once never write or move each other's
    const writing = `${path}.${String(process.pid)}.writing`;
    await mkdir(dirname(path), { recursive: true });
    try {
      await writeFile(writing, text);
      await rename(writing, path);
    } catch (thrown) {
      await rm(writing, { force: true });
      throw thrown;
    }
  },
};
