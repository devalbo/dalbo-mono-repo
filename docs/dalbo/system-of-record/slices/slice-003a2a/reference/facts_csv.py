"""A store's facts out to CSVs in one zip, and a database built again from it.

A trial, not dalbo's code: it shows the way for `dalbo facts export` and `import` (schema review, 2026-12-13).
Give it a COPY of a store's SQLite file, never the store itself; it only reads it.

    python3 facts_csv.py export  <copy.sqlite> <out.zip>
    python3 facts_csv.py rebuild <in.zip> <new.sqlite>      refused if <new.sqlite> is there
    python3 facts_csv.py compare <a.sqlite> <b.sqlite>

Each table but drizzle's own is a CSV, every column, in time order then id. An empty cell is null: no text
is stored empty, and one that is stops the export. manifest.json has each table's SQL, rows and hash.
Not covered: dalbo's fact ids aren't worked out again, Evolu isn't built, and numbers come back as text unless
the column says INTEGER.
"""

import csv, hashlib, io, json, os, sqlite3, sys, zipfile

SKIP = ("__drizzle_migrations",)


def tables(db):
    found = db.execute("select name, sql from sqlite_master where type='table' order by name")
    return [(n, sql) for n, sql in found if n not in SKIP and not n.startswith("sqlite_")]


def rows_of(db, name):
    cur = db.execute(f'select * from "{name}" order by at, id')
    return [d[0] for d in cur.description], cur.fetchall()


def export(source, out):
    db = sqlite3.connect(f"file:{source}?mode=ro", uri=True)
    manifest = {}
    with zipfile.ZipFile(out, "x", zipfile.ZIP_DEFLATED) as z:
        for name, sql in tables(db):
            cols, rows = rows_of(db, name)
            if any(v == "" for r in rows for v in r):
                sys.exit(f"{name} holds an empty text, which a CSV can't tell from null")
            buf = io.StringIO()
            w = csv.writer(buf, lineterminator="\r\n")
            w.writerow(cols)
            w.writerows([["" if v is None else v for v in r] for r in rows])
            data = buf.getvalue().encode()
            z.writestr(f"{name}.csv", data)
            manifest[name] = {"rows": len(rows), "sha256": hashlib.sha256(data).hexdigest(), "sql": sql}
        z.writestr("manifest.json", json.dumps(manifest, indent=2))
    print({n: m["rows"] for n, m in manifest.items()})


def rebuild(source, out):
    if os.path.exists(out):
        sys.exit(f"{out} is there already: a store is built new, never into one")
    with zipfile.ZipFile(source) as z:
        manifest = json.loads(z.read("manifest.json"))
        parts = {n: z.read(f"{n}.csv") for n in manifest}
    for name, m in manifest.items():
        if hashlib.sha256(parts[name]).hexdigest() != m["sha256"]:
            sys.exit(f"{name}.csv isn't the one the manifest names")
    with sqlite3.connect(out) as db:
        for name, m in manifest.items():
            db.execute(m["sql"])
            cols, *rows = csv.reader(io.StringIO(parts[name].decode(), newline=""))
            marks = ",".join("?" * len(cols))
            db.executemany(f'insert into "{name}" values ({marks})', [[v or None for v in r] for r in rows])


def compare(a, b):
    x, y = (sqlite3.connect(f"file:{p}?mode=ro", uri=True) for p in (a, b))
    same = [t for t, _ in tables(x)] == [t for t, _ in tables(y)]
    same = same and all(rows_of(x, t) == rows_of(y, t) for t, _ in tables(x))
    print("the same" if same else "different")
    sys.exit(0 if same else 1)


if __name__ == "__main__":
    {"export": export, "rebuild": rebuild, "compare": compare}[sys.argv[1]](*sys.argv[2:])
