import { enableCompileCache } from "node:module";
const got = enableCompileCache({ directory: process.env.TRIAL_CACHE, portable: true });
if (process.env.TRIAL_SAY) process.stderr.write(`${JSON.stringify(got)}\n`);
await import("./dalbo.ts");
