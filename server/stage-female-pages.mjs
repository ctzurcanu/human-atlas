import {copyFile, mkdir, readFile, stat} from 'node:fs/promises';
import {basename, join} from 'node:path';

// The package tests verify the decoded content before the workflow moves
// the archive. Only current, content-addressed banks belong on Pages.
const directory='public/models/female-ta98';
const {chunks}=JSON.parse(await readFile(join(directory,'atlas.json'),'utf8'));
await mkdir(join(directory,'geometry'),{recursive:true});
for(const {gzip,gzipBytes,sha256} of chunks){
 const name=basename(gzip);
 if(gzip!=='/models/female-ta98/geometry/'+name||!(/^[a-z-]+-[a-f0-9]{16}\.bin\.gz$/).test(name)||!name.endsWith('-'+sha256.slice(0,16)+'.bin.gz'))throw Error('Unexpected bank '+gzip);
 const source=join(process.argv[2],name);
 if((await stat(source)).size!==gzipBytes)throw Error('Incomplete bank '+name);
 await copyFile(source,'public'+gzip);
}

// This index belongs to the viewer build. Existing catalogue fingerprints,
// geometry offsets and full-bank downloads remain stable across releases.
const {packCompanions}=await import('./pack-system-companions.mjs');
const packs=await packCompanions(directory);
const {writeFile}=await import('node:fs/promises');
await writeFile('app/system-companions-data.json',JSON.stringify(packs));
