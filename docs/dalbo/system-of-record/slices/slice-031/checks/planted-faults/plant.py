import sys,shutil,os
base,out=sys.argv[1:3]
F='packages/dalbo/src/facts/'
def cached(old,new): return (old,new)
M={
'base':[],
'sqlite-exclusive-no-lock':[(F+'sqliteStore.ts','exclusive: (body) => underLock(body),','exclusive: (body) => body(),')],
'sqlite-list-stale':[(F+'sqliteStore.ts','''    list: (type) =>
      Promise.resolve().then(() => {''','''    list: (type) =>
      Promise.resolve().then(() => {
        const c = ((client as any).stale ??= new Map()); if (c.has(type)) return c.get(type);'''),
  (F+'sqliteStore.ts','return rows.map((row) => parseStored(schema.facts[type], row));','const got = rows.map((row) => parseStored(schema.facts[type], row)); c.set(type, got); return got;')],
'sqlite-refusal-not-undone':[(F+'sqlite/transactions.ts','''      } catch (error) {
        undo(UNDO.transaction);
        throw error;''','''      } catch (error) {
        client.exec("COMMIT");
        throw error;''')],
'json-exclusive-no-lock':[(F+'json/jsonStore.ts','''    exclusive,
    everyPage''','''    exclusive: (body) => body(),
    everyPage''')],
'json-list-stale':[(F+'json/jsonStore.ts','const read = await readAll(ports.ops, files, schemas, ports.said);\n      return read','const read = ((opened as any).stale ??= await readAll(ports.ops, files, schemas, ports.said));\n      return read')],
'evolu-list-stale':[(F+'evoluStore.ts','    { cache: false },\n','')],
'evolu-exclusive-no-lock':[(F+'evolu/folderLocked.ts','    exclusive,\n  };','    exclusive: (body) => body(),\n  };')],
'evolu-write-no-lock':[(F+'evolu/folderLocked.ts','locking(() => store.write(facts))','store.write(facts)'),(F+'evolu/folderLocked.ts','locking(() => store.keep(rows))','store.keep(rows)')],
'evolu-keep-no-lock':[(F+'evolu/folderLocked.ts','locking(() => store.keep(rows))','store.keep(rows)')],
'evolu-new-author-unseen':[(F+'evoluReader.ts','now: async () => Promise.all((await others.now()).map((author) => opening(author))),','now: async () => Promise.all(((opened as any).once ??= await others.now()).map((author: Agent) => opening(author))),')],
'parity-exclusive-no-lock':[(F+'parity/writes.ts','return await (json === null ? inSqlite() : json.exclusive(inSqlite));','void inSqlite; return await body();')],
'parity-gap-ignored':[(F+'parity/looks.ts','if (gaps.length > 0) throw new StoreParityError(gaps);','void gaps; void StoreParityError;')],
'parity-one-look':[(F+'parity/looks.ts','if (final || first.gaps.length === 0) return agreed(first);','if (final || first.gaps.length >= 0) return agreed(first);')],
'all-big-write-cut':[(F+'store.ts','  for (const fact of facts) {\n    checkListed','  (facts as any).length = Math.min(facts.length, 50);\n  for (const fact of facts) {\n    checkListed')],
'look-left-open':[(F+'layout/migrations.ts','using db = openedSqlite(url','const db = openedSqlite(url')],
'all-order-lost':[(F+'schema.ts',None,None)],
}
del M['all-order-lost']
for name,edits in M.items():
    d=os.path.join(out,name); shutil.rmtree(d,ignore_errors=True); shutil.copytree(base,d,symlinks=True)
    for p,a,b in edits:
        f=os.path.join(d,p); s=open(f).read(); assert s.count(a)==1,(name,p,s.count(a)); open(f,'w').write(s.replace(a,b))
print('\n'.join(M))
