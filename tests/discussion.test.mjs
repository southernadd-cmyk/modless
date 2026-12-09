import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mergeArchive,RETENTION_DAYS} from '../scripts/archive.mjs';
import {discussionHref,discussionId,communityHref,resolveDiscussion} from '../src/discussion.mjs';
const now=Date.parse('2026-12-09T12:00:00Z');
const stamp=new Date(now).toISOString();
const item={id:'wiki:Test_&_%_日本',source:'Wikipedia',title:'Original title',url:'https://en.wikipedia.org/wiki/Test',discussion:null,date:'2026-12-07',category:'General',metric:200};
const feed={items:[item],sources:[{source:'Wikipedia',status:'fresh',lastSuccess:stamp}]};
test('stable deep links round trip special characters',()=>{
 assert.equal(discussionId(discussionHref(item.id)),item.id);
 assert.equal(discussionId('?community=General'),null);
 assert.equal(communityHref('General'),'?community=General');
});
test('story remains resolvable after it leaves the feed',()=>{
 const archive=mergeArchive(null,feed,now);
 assert.equal(archive.length,1);assert.equal(archive[0].item.metric,null);
 const next={items:[],sources:[],archive:mergeArchive({...feed,archive},{items:[],sources:[]},now+86400000)};
 assert.deepEqual(resolveDiscussion(next,item.id),{item:archive[0].item,archived:true});
 assert.equal(resolveDiscussion(feed,item.id).archived,false);
 assert.equal(resolveDiscussion(next,'unknown'),null);
});
test('stale snapshots do not extend retention and known removals are excluded',()=>{
 const archive=mergeArchive(null,feed,now);
 const empty={items:[],sources:[]};
 assert.equal(mergeArchive({...feed,archive},empty,now+RETENTION_DAYS*86400000).length,0);
 assert.equal(mergeArchive({...feed,archive},feed,now,new Set([item.id])).length,0);
 const stale={items:[item],sources:[{source:'Wikipedia',status:'stale',lastSuccess:stamp}]};
 assert.equal(mergeArchive(null,stale,now+1000).length,0);
 assert.equal(mergeArchive({...feed,archive},stale,now+1000)[0].lastSeen,stamp);
});
