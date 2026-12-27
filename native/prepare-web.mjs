import { cp, mkdir, rm, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'..'),out=join(here,'www');
// Explicit allowlist: never package private data, backups, tests or git metadata.
const files=['index.html','library-store.js','storage.js','help.js','sw.js','manifest.json','icon.svg','icon-180.png','icon-192.png','icon-512.png','LEGAL.md','SONG_LICENSES.md','audio'];
await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
for(const f of files)await cp(join(root,f),join(out,f),{recursive:true});
const manifest=JSON.parse(await readFile(join(out,'audio/sample-manifest.json'),'utf8'));
for(const f of manifest.files){
  const bytes=await readFile(join(out,f.path));
  if(f.sha256&&createHash('sha256').update(bytes).digest('hex')!==f.sha256)throw Error('Sample-Prüfsumme: '+f.path);
}
console.log('Native Entwicklungs-Webassets bereit (keine Veröffentlichung).');
