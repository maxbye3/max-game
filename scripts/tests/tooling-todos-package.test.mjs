import assert from 'node:assert/strict';
import {mkdtemp, mkdir, readFile, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {packageTodos} from '../lib/package-todos.mjs';
const directory=await mkdtemp(join(tmpdir(),'todos-package-'));
try {
 const source=join(directory,'source'),output=join(directory,'site/todos'),legacyOutput=join(directory,'site/Todos');
 await mkdir(join(source,'game'),{recursive:true});
 for(const [file,value]of Object.entries({
  'index.html':'<head><link href="/Todos/manifest.webmanifest"></head><script src="firebase-sync.js?v=old"></script>',
  'game/index.html':'<head></head><script src="../firebase-sync.js?v=another-old"></script>',
  'firebase-sync.js':'// changed Firebase source',
  'manifest.webmanifest':'{"start_url":"/Todos/","scope":"/Todos/"}',
  'icon.svg':'<svg/>',
 }))await writeFile(join(source,file),value);
 await packageTodos(source,output,legacyOutput);
 const main=await readFile(join(output,'index.html'),'utf8'),game=await readFile(join(output,'game/index.html'),'utf8');
 assert.match(main,/\/todos\/manifest/);assert.doesNotMatch(main,/\?v=old/);
 assert.match(main,/firebase-sync\.js\?v=[a-f0-9]{12}"/);assert.match(game,/\.\.\/firebase-sync\.js\?v=[a-f0-9]{12}"/);
 assert.match(main,/form\.add.*display:none!important/);
 assert.equal(JSON.parse(await readFile(join(output,'manifest.webmanifest'),'utf8')).start_url,'/todos/');
 for(const file of ['index.html','game/index.html','manifest.webmanifest','firebase-sync.js','icon.svg']) {
  assert.equal(await readFile(join(legacyOutput,file),'utf8'),await readFile(join(output,file),'utf8'));
 }
 console.log('PASS Todos packaging: fresh module version, public controls, canonical manifest, and legacy installed-app route.');
}finally{await rm(directory,{recursive:true,force:true});}
