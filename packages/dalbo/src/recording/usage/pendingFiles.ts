import { type Context } from "#src/adapters/ports.ts";
import { type FilePath, type FileText, filePathSchema, type Pid, pidSchema } from "dalbo-facts";

/**
 * The pending files (slice-033a, item 202 b): each line, or a settled write's lines, is a file of its
 * own beside the pending file, so nothing is ever added to a file another command may be taking.
 * It's written whole as `.writing-`, then renamed `.waiting-`, to be seen; a write takes each by
 * renaming it to a `.draining-` of its own. A name ends in a UUID, never a count: a rename replaces
 * what has that name, and a process's number is used again.
 */

type Kind = "writing" | "waiting" | "draining";

type Random = ReturnType<typeof crypto.randomUUID>;

/** A file of this run's beside `file`: `<file>.<kind>-<process>-<random>`. */
const namedFor = (ctx: Context, file: FilePath, kind: Kind, random: Random): FilePath =>
  filePathSchema.parse(`${file}.${kind}-${ctx.processes.pid}-${random}`);

/** What a file beside `file` is, and whose; null for one that isn't named so. */
const kindOf = (
  path: FilePath,
  file: FilePath,
): { readonly kind: Kind; readonly pid: Pid } | null => {
  if (!path.startsWith(`${file}.`)) return null;
  const [, kind, pid] = /^\.(writing|waiting|draining)-(\d+)-/u.exec(path.slice(file.length)) ?? [];
  const parsed = pidSchema.safeParse(Number(pid));
  if (!parsed.success) return null;
  return { kind: kind === "writing" || kind === "waiting" ? kind : "draining", pid: parsed.data };
};

const besideIn = (ctx: Context, file: FilePath): Promise<readonly FilePath[]> =>
  ctx.files.list(filePathSchema.parse(file.slice(0, Math.max(file.lastIndexOf("/"), 1))));

/** `work`'s, or null when the file it was for is gone: another command took it since it was listed. */
const unlessGone = async <R>(work: Promise<R>): Promise<R | null> => {
  try {
    return await work;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return null;
    throw error;
  }
};

/** `text` put beside `file` as a file of its own: written whole, then renamed to be seen. */
export const putBeside = async (ctx: Context, file: FilePath, text: FileText): Promise<void> => {
  const random = crypto.randomUUID();
  const writing = namedFor(ctx, file, "writing", random);
  await ctx.files.writeText(writing, text);
  await ctx.files.rename(writing, namedFor(ctx, file, "waiting", random));
};

/**
 * Every file waiting, renamed to a drain of this run's, so no two writes take the same one: `file`
 * itself, from an older dalbo; each `.waiting-`; and a `.writing-` or `.draining-` whose process is
 * gone, killed before it could finish (slice-012b, cl-rp1's 12). A live run's is never touched.
 */
export const takenAside = async (ctx: Context, file: FilePath): Promise<readonly FilePath[]> => {
  const free = async (path: FilePath): Promise<boolean> => {
    if (path === file) return true;
    const found = kindOf(path, file);
    if (found === null) return false;
    if (found.kind === "waiting") return true;
    const running = await ctx.processes.running(found.pid);
    return !running;
  };
  const beside = await besideIn(ctx, file);
  const drains = await Promise.all(
    beside.map(async (path) => {
      const isFree = await free(path);
      if (!isFree) return null;
      const drain = namedFor(ctx, file, "draining", crypto.randomUUID());
      return unlessGone(ctx.files.rename(path, drain).then(() => drain));
    }),
  );
  return drains.filter((drain) => drain !== null);
};

/** How many times a view looks before it goes on with what it has. */
const LOOKS = 5;

/** What a view found waiting, and whether files were still being taken at its last look. */
export interface Waiting {
  readonly texts: readonly FileText[];
  readonly moving: boolean;
}

/**
 * What every file waiting holds, a drain's too, nothing moved: for a view. One gone since it was
 * listed was taken, or settled: all are listed again, five looks at most. A `.writing-` file isn't
 * read, since its run hasn't been kept yet.
 */
export const textsWaiting = async (ctx: Context, file: FilePath): Promise<Waiting> => {
  for (let look = 1; ; look += 1) {
    const beside = await besideIn(ctx, file);
    const paths = beside.filter(
      (path) => path === file || (kindOf(path, file)?.kind ?? "writing") !== "writing",
    );
    const read = await Promise.all(paths.map((path) => unlessGone(ctx.files.readText(path))));
    const texts = read.filter((text) => text !== null);
    const moving = texts.length < read.length;
    if (!moving || look === LOOKS) return { texts, moving };
  }
};
