import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
test('Pages build has correct title, root, asset paths and feed stub',()=>{
 const html=readFileSync('dist/index.html','utf8');
 assert.match(html,/<title>Modless/);assert.match(html,/id="root"/);
 const assets=[...html.matchAll(/(?:src|href)="(\/modless\/assets\/[^"]+)"/g)].map(m=>m[1]);
 assert.ok(assets.some(a=>a.endsWith('.js')));assert.ok(assets.some(a=>a.endsWith('.css')));
 for(const path of assets)assert.ok(existsSync('dist/'+path.replace('/modless/','')),path);
 assert.equal(JSON.parse(readFileSync('dist/feed.json','utf8')).version,1);
});
