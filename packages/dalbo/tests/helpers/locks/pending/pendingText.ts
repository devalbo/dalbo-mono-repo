import type { Fake } from "#tests/helpers/fakeContext.ts";

/** What waits beside the pending file `file`, and in it, in the order kept: its lines (slice-033a). */
export const pendingText = (fake: Pick<Fake, "files">, file: string): string =>
  [...fake.files]
    .filter(([path]) => path === file || path.startsWith(`${file}.waiting-`))
    .map(([, text]) => text)
    .join("");

/** Leaves `text` waiting at `at` alone, every other file of `file`'s gone: as another run left it. */
export const leaveWaiting = (
  fake: Pick<Fake, "files">,
  file: string,
  at: string,
  text: string,
): void => {
  for (const path of fake.files.keys()) if (path.startsWith(file)) fake.files.delete(path);
  fake.files.set(at, text);
};
