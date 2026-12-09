import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hnStory,wikiStory,dedupe,assemble,safeUrl} from '../scripts/feed.mjs';
const now=Date.parse('2026-12-09T12:00:00Z');
const hn=hnStory({id:1,type:'story',title:'Example',time:now/1000,url:'https://example.org/?utm_source=hn',descendants:5});
const wiki=wikiStory({article:'Example_topic',views:100},'2026-12-07');
test('valid source records and original links',()=>{assert.equal(hn.discussion,'https://news.ycombinator.com/item?id=1');assert.equal(hn.metric,5);assert.equal(wiki.title,'Example topic');assert.equal(wiki.discussion,null);});
test('malformed, deleted and unsafe input',()=>{assert.equal(hnStory(null),null);assert.equal(hnStory({id:1,type:'story',deleted:true}),null);assert.equal(wikiStory({article:'Special:Search',views:4},'2026-12-07'),null);assert.equal(safeUrl('javascript:alert(1)'),null);assert.equal(safeUrl('https://user:pass@example.org'),null);assert.equal(hnStory({id:2,type:'story',title:'Safe fallback',time:now/1000,url:'javascript:alert(1)'}).url,'https://news.ycombinator.com/item?id=2');});
test('deduplicates URLs with tracking and fragments',()=>{assert.equal(dedupe([hn,{...hn,id:'hn:2',url:'https://example.org/#foo'}]).length,1);});
test('partial outage, last success and cache expiry',()=>{const ok={status:'fulfilled',value:[hn]},fail={status:'rejected'};const previous=assemble([ok,fail],null,now);const partial=assemble([fail,{status:'fulfilled',value:[wiki]}],previous,now+3600000);assert.equal(partial.items.length,2);assert.equal(partial.sources[0].status,'stale');assert.equal(partial.sources[0].lastSuccess,previous.generatedAt);const expired=assemble([fail,fail],previous,now+86400000);assert.equal(expired.items.length,0);assert.equal(expired.sources[0].status,'unavailable');});
test('sources interleave and no synthetic records',()=>{const s=assemble([{status:'fulfilled',value:[hn]},{status:'fulfilled',value:[wiki]}],null,now);assert.deepEqual(s.items.map(x=>x.id),[hn.id,wiki.id]);assert.equal(s.sources[1].status,'fresh');});

import {releaseStory,tvStory,quakeStory,govStory} from '../scripts/feed.mjs';
import {classify} from '../scripts/topics.mjs';
test('classification and safe adapter records',()=>{
 assert.equal(classify('Nintendo console','Hacker News'),'Gaming');
 assert.equal(classify('space telescope','Wikipedia'),'Science');
 assert.equal(classify('Unknown name','Wikipedia'),'General');
 const r=releaseStory({id:2,tag_name:'v1',html_url:'https://github.com/a/b/releases/tag/v1',published_at:'2026-12-08'},'a/b',now);
 const t=tvStory({id:1,name:'Episode',show:{name:'Show'},airstamp:'2026-12-09T19:00:00Z',url:'https://www.tvmaze.com/episodes/1/example'});
 const q=quakeStory({id:'x',properties:{mag:5,place:'Somewhere',time:now,url:'https://earthquake.usgs.gov/earthquakes/eventpage/x'}});
 const g=govStory({link:'/government/news/example',title:'News',public_timestamp:'2026-12-09T10:00:00Z'});
 assert.deepEqual([r,t,q,g].map(x=>x.category),['Gaming','Entertainment','Science','News']);
 assert.ok([r,t,q,g].every(x=>x.metric===null&&x.discussion===null));
 assert.equal(tvStory({id:1,name:'Episode',show:{name:'Show'},airstamp:'2026-12-09T19:00:00Z',url:'javascript:alert(1)'}),null);
 assert.equal(govStory({link:'//evil.test',title:'News',public_timestamp:'2026-12-09'}),null);
 assert.equal(releaseStory({id:2,tag_name:'v1',html_url:'https://evil.test/',published_at:'2026-12-08'},'a/b',now),null);
});
