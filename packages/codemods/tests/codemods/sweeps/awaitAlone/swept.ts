import { runCodemod, awaitAlone } from "#src/codemods/entry.ts";
import { inMemoryProject } from "#tests/fixtures/inMemory.ts";

/** What await-alone made of a file: its text, its whitespace made single spaces, and its notes. */
interface Swept {
  readonly text: string;
  readonly flat: string;
  readonly notes: readonly string[];
}

/** The file await-alone is run on. */
const FILE = "/w/src/x.ts";

/** `source` as await-alone leaves it, with `pure` the calls it takes as only working values out. */
const swept = (source: string, pure: string): Swept => {
  const project = inMemoryProject({ [FILE]: source });
  const notes: string[] = [];
  runCodemod(project, awaitAlone, {
    argv: ["--under", "w", "--pure", pure],
    saving: "write",
    workingFolder: "/",
    note: (line) => {
      notes.push(line);
    },
  });
  const text = project.getSourceFileOrThrow(FILE).getFullText();
  return { text, flat: text.replaceAll(/\s+/gu, " "), notes };
};

/** `body` inside an async function, as await-alone leaves it, no call taken as pure. */
const sweptIn = (body: string): Swept =>
  swept(`export const f = async (): Promise<unknown> => {\n${body}\n};\n`, "");

export { FILE, swept, sweptIn };
