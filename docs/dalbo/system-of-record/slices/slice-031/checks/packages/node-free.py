# slice-031b: each file under packages/dalbo/src/facts that imports no node:*, by cl-albo1, 2026-12-22 (cl-rp1/247#2).
# Run at the slice's start: these stay free of it where they go. usage: python3 -I node-free.py <a checkout>
import pathlib, re, sys
root = pathlib.Path(sys.argv[1]) / "packages/dalbo/src/facts"
free, uses = [], []
for file in sorted(root.rglob("*.ts")):
    (uses if re.search(r"""(?:from|import)\s*\(?\s*["']node:""", file.read_text()) else free).append(str(file.relative_to(root)))
print(f"free {len(free)}", *free, f"\nuse node:* {len(uses)}", *uses, sep="\n  ")
