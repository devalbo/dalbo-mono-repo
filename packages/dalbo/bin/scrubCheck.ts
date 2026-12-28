#!/usr/bin/env node
// What it does is in `run/scrubCheck.ts`, loaded after Node's compile cache is on (slice-031c): an import up here would be loaded first.
import { compileCacheOn } from "#bin/run/compileCache.ts";

compileCacheOn();
await import("#bin/run/scrubCheck.ts");
