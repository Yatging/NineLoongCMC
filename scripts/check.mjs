import {readFile,access} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const html=await readFile(path.join(root,'dist/index.html'),'utf8');
const refs=[...html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)].map(m=>m[1]);
for(const ref of refs)await access(path.join(root,'dist',ref));
const config=JSON.parse(await readFile(path.join(root,'dist/game-config.json'),'utf8'));
if(!['external','embed'].includes(config.online.mode))throw new Error('Invalid online player mode');
for(const entry of [config.windows,config.online]){if(typeof entry.url!=='string')throw new Error('URL must be a string');if(entry.url&&!/^https:\/\//.test(entry.url)&&!/^\.\//.test(entry.url))throw new Error('Use HTTPS or a same-origin relative URL');}
execFileSync(process.execPath,['--check',path.join(root,'dist/app.js')]);
console.log(`Validated ${refs.length} local references, release configuration, and JavaScript syntax.`);
