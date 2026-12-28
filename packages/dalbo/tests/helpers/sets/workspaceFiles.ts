import { filePathSchema, fileTextSchema } from "dalbo-facts";
import type { filesOver } from "#tests/helpers/fakeFiles.ts";

/** Files as the fake's filesystem holds them, by path: text, and bytes. */
export type FilesHeld = Parameters<typeof filesOver>[0];
export type BytesHeld = NonNullable<Parameters<typeof filesOver>[3]>;

/** Files as a test writes them, each path and text branded. */
export const heldFrom = (files: Readonly<Record<PropertyKey, unknown>> = {}): FilesHeld =>
  new Map(
    Object.entries(files).map(([at, text]) => [
      filePathSchema.parse(at),
      fileTextSchema.parse(text),
    ]),
  );

/** A pnpm workspace at /repo, with a root package.json named `name` (none when null). */
export const workspaceFiles = (name: unknown = "dalbo-mono-repo") => ({
  "/repo/pnpm-workspace.yaml": "packages:\n  - packages/*\n",
  "/repo/packages/p/package.json": JSON.stringify({ name: "p" }),
  ...(name === null ? {} : { "/repo/package.json": JSON.stringify({ name }) }),
});
