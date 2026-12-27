// A second process for the backup's hold (slice-003a2c, step 6; cl-rv1's F1): writes a row to the
// SQLite file given, table `t`, as fast as it can, never waiting for a lock, counting each write
// kept and each refused; says "ready", and on stdin's end writes the counts to the file given.
import { writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const [file, counts] = process.argv.slice(2);
if (file === undefined || counts === undefined) throw new Error("writeLoop: a file and counts");
const db = new DatabaseSync(file);
db.exec("PRAGMA busy_timeout = 0;");
const insert = db.prepare("INSERT INTO t (at) VALUES (?)");
let [kept, refused, running] = [0, 0, true];
const write = (): void => {
  try {
    insert.run(Date.now());
    kept += 1;
  } catch {
    refused += 1;
  }
  if (running) setImmediate(write);
};
process.stdout.write("ready\n");
write();
process.stdin.on("end", () => {
  running = false;
  db.close();
  writeFileSync(counts, JSON.stringify({ kept, refused }));
});
process.stdin.resume();
