import type { MakeDirectoryOptions, Mode, OpenMode } from "node:fs";
import type { join } from "node:path";

/** A path in the tree, as Node's own are. */
type TreePath = ReturnType<typeof join>;

/**
 * What the rebuild's stops use of `node:vfs` (slice-022a, Design 2), as Node 26.14.0 has it and
 * `@types/node` 26.6.11 doesn't declare it: a tree mounted at a path of its own, and the provider's
 * writing calls, each a sync call its async one goes through, so counted once.
 */
declare module "node:vfs" {
  interface VirtualFileSystem {
    /** Mounts the tree at a path of its own, `/dev/null/vfs/<n>`, whatever's given. */
    readonly mount: () => this;
    readonly unmount: () => void;
    readonly mountPoint: TreePath;
  }
  /** A file open in the tree. */
  interface VirtualFileHandle {
    readonly path: TreePath;
  }
  interface MemoryProvider {
    mkdirSync(path: TreePath, options?: MakeDirectoryOptions): TreePath | undefined;
    openSync(path: TreePath, flags?: OpenMode, mode?: Mode): VirtualFileHandle;
    renameSync(from: TreePath, to: TreePath): void;
    rmdirSync(path: TreePath): void;
    unlinkSync(path: TreePath): void;
  }
}
