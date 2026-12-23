# slice-031a's planted faults (slices/slice-031/checks/planted-faults/plant.py), as the code stands since slice-031b split the
# packages, and two more in how a store is opened or migrated. By cl-vk7, 2026-12-23, for slice-031d.
# usage: python3 -I plant.py <the repo copied, no .git> <folder for the copies>; prints each fault's name
import os, subprocess, sys

base, out = sys.argv[1:3]
S, J, E, D, F = "packages/store-sqlite/src/", "packages/store-json/src/", "packages/store-evolu/src/", "packages/dalbo/src/facts/", "packages/facts/src/"
M = {
    "base": [],
    "sqlite-exclusive-no-lock": [(S + "sqliteStore.ts", "exclusive: (body) => underLock(body),", "exclusive: (body) => body(),")],
    "sqlite-list-stale": [
        (S + "sqliteStore.ts", "      Promise.resolve().then(() => {\n        // Synchronous", "      Promise.resolve().then(() => {\n        const c = ((client as any).stale ??= new Map()); if (c.has(type)) return c.get(type);\n        // Synchronous"),
        (S + "sqliteStore.ts", "return rows.map((row) => parseStored(schema.facts[type], row));", "const got = rows.map((row) => parseStored(schema.facts[type], row)); c.set(type, got); return got;"),
    ],
    "sqlite-refusal-not-undone": [(S + "transactions.ts", "  } catch (error) {\n    undone(client, UNDO.transaction);\n    throw error;", '  } catch (error) {\n    client.exec("COMMIT");\n    throw error;')],
    "json-exclusive-no-lock": [(J + "jsonStore.ts", "    exclusive,\n    ...pagesOf", "    exclusive: (body) => body(),\n    ...pagesOf")],
    "json-list-stale": [(J + "jsonStore.ts", "      const read = await readAll();", "      const read = await ((opened as any).stale ??= readAll());")],
    "evolu-list-stale": [(E + "evoluStore.ts", "    { cache: false },\n", "")],
    "evolu-exclusive-no-lock": [(E + "folderLocked.ts", "    exclusive,\n  };", "    exclusive: (body) => body(),\n  };")],
    "evolu-write-no-lock": [(E + "folderLocked.ts", "locking(() => store.write(facts))", "store.write(facts)"), (E + "folderLocked.ts", "locking(() => store.keep(rows))", "store.keep(rows)")],
    "evolu-keep-no-lock": [(E + "folderLocked.ts", "locking(() => store.keep(rows))", "store.keep(rows)")],
    "evolu-new-author-unseen": [(E + "evoluReader.ts", "now: async () => Promise.all((await others.now()).map((author) => opening(author))),", "now: async () => Promise.all(((opened as any).once ??= await others.now()).map((author: Agent) => opening(author))),")],
    "parity-exclusive-no-lock": [(D + "parity/writes.ts", "return await (json === null ? inSqlite() : json.exclusive(inSqlite));", "void inSqlite; return await body();")],
    "parity-gap-ignored": [(D + "parity/looks.ts", "if (gaps.length > 0) throw new StoreParityError(gaps);", "void gaps; void StoreParityError;")],
    "parity-one-look": [(D + "parity/looks.ts", "if (first.gaps.length === 0 || !outlasted) return agreed(first);", "void outlasted; return agreed(first);")],
    "all-big-write-cut": [(F + "stores/store.ts", "  for (const fact of facts) {\n    checkListed", "  (facts as any).length = Math.min(facts.length, 50);\n  for (const fact of facts) {\n    checkListed")],
    "look-left-open": [(D + "layout/migrations.ts", "using db = openedSqlite(url", "const db = openedSqlite(url")],
    # Item 54's: SQLite opened on a file that can't be written.
    "sqlite-unwritable-opened": [(S + "sqliteFile.ts", 'if (said === "no") throw', 'if (said === ("never" as string)) throw')],
    # slice-012c's: facts migrate rewriting nothing on the JSON store alone.
    "json-rewrites-nothing": [(J + "jsonRewrite.ts", "await by.rewrite(logs.flatMap(({ rows }) => rows))", "await by.rewrite([])")],
}
for name, edits in M.items():
    to = os.path.join(out, name)
    assert not os.path.exists(to), f"{to} is there already"
    subprocess.run(["cp", "-Rc", base, to], check=True)
    for path, old, new in edits:
        at = os.path.join(to, path)
        text = open(at).read()
        assert text.count(old) == 1, (name, path, text.count(old))
        open(at, "w").write(text.replace(old, new))
    print(name, flush=True)
