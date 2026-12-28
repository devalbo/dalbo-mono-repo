# Trial, not kept: the JSON store's write leaves a file in place of finding and writing pages. Run from the worktree's root; `git checkout -- packages` undoes it.
p="packages/store-json/src/jsonStore.ts"; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
sub("  const pages = await pagesToWrite(opened.ports, opened.files, lines, held);",
"""  const own = `${opened.files.store}/pages-to-write/${crypto.randomUUID()}.json` as any;
  await ops.writeWhole(own, JSON.stringify({ rows: lines.map(({ id }) => id) }) as any);
  await ops.sync(own);
  (globalThis as any).__left = own; void held; void pagesToWrite; void rewritePages; void said;""")
sub("      await rewritePages(opened.ports, opened.files, pages, held, said);","")
open(p,"w").write(s)
