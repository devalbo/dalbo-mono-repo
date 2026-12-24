import "node:vfs";

/**
 * What the rebuild's stops use of `node:vfs` (slice-022a, Design 2), as Node 26.14.0 has it and
 * `@types/node` 26.6.11 doesn't declare it: a tree mounted at a path of its own, and the provider's
 * writing calls, each a sync call its async one goes through, so counted once.
 */
declare module "node:vfs" {
  interface VirtualFileSystem {
    /** Mounts the tree at a path of its own, `/dev/null/vfs/<n>`, whatever's given. */
    mount(): this;
    unmount(): void;
    readonly mountPoint: string;
  }
  interface MemoryProvider {
    mkdirSync(path: string, options?: object): string | undefined;
    openSync(path: string, flags?: string, mode?: number): object;
    renameSync(from: string, to: string): void;
    rmdirSync(path: string): void;
    unlinkSync(path: string): void;
  }
}
