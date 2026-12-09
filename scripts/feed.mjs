import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

export const SOURCES = ['Hacker News','Wikipedia'];
const HN = 'https://hacker-news.firebaseio.com/v0';
const PREVIOUS = 'https://southernadd-cmyk.github.io/modless/feed.json';
const day = 86400000;
export function safeUrl(value) {
  if(typeof value !== 'string') return null;
  try { const u = new URL(value); return ['https:','http:'].includes(u.protocol) && !u.username && !u.password ? u.href : null; } catch { return null; }
}
export function canonical(value) {
  const safe = safeUrl(value); if(!safe) return null;
  const u = new URL(safe); u.hash='';
  for(const key of [...u.searchParams.keys()]) if(/^utm_/i.test(key) || ['fbclid','gclid'].includes(key)) u.searchParams.delete(key);
  u.searchParams.sort(); return u.href;
}
export function hnStory(raw) {
  if(!raw || raw.type !== 'story' || raw.dead || raw.deleted || !Number.isSafeInteger(raw.id) || raw.id <= 0 || typeof raw.title !== 'string' || !raw.title.trim() || raw.title.length > 500 || !Number.isFinite(raw.time) || raw.time <= 0 || raw.time > 253402300799) return null;
  const discussion = 'https://news.ycombinator.com/item?id='+raw.id;
  return {id:'hn:'+raw.id, source:'Hacker News', title:raw.title.trim(), url:safeUrl(raw.url)||discussion, discussion, date:new Date(raw.time*1000).toISOString(), category:'Technology', metric:Number.isSafeInteger(raw.descendants)&&raw.descendants>=0?raw.descendants:null};
}
export function wikiStory(raw,date) {
  if(!raw || typeof raw.article !== 'string' || !raw.article.trim() || raw.article.length>500 || raw.article.includes(':') || ['Main_Page','-','404.php'].includes(raw.article) || !Number.isSafeInteger(raw.views)||raw.views<0) return null;
  let url;
  try { url='https://en.wikipedia.org/wiki/'+encodeURIComponent(raw.article); } catch { return null; }
  return {id:'wiki:'+raw.article,source:'Wikipedia',title:raw.article.replaceAll('_',' '),url,discussion:null,date,category:'Trending topics',metric:raw.views};
}
export function dedupe(items) {
  const seen=new Set(), ids=new Set();
  return items.filter(item=>{const key=canonical(item.url); if(!key||seen.has(key)||ids.has(item.id))return false;seen.add(key);ids.add(item.id);return true;});
}
export function validItem(item,source) {
  return item && item.source===source && typeof item.id==='string' && typeof item.title==='string' && item.title.length>0 && item.title.length<=500 && !!safeUrl(item.url) && (item.discussion===null||!!safeUrl(item.discussion)) && Number.isFinite(Date.parse(item.date)) && typeof item.category==='string' && (item.metric===null||Number.isSafeInteger(item.metric)&&item.metric>=0);
}
async function json(url) {
  const res=await fetch(url,{signal:AbortSignal.timeout(12000),headers:{'User-Agent':'Modless/0.2 (https://github.com/southernadd-cmyk/modless)','Accept':'application/json'},redirect:'error'});
  if(!res.ok) throw new Error('HTTP '+res.status);
  return res.json();
}
async function hackerNews() {
  const ids=await json(HN+'/topstories.json');
  if(!Array.isArray(ids))throw new Error('Invalid story list');
  const stories=[];
  for(let i=0;i<Math.min(ids.length,40);i+=10) {
    const batch=ids.slice(i,i+10).filter(id=>Number.isSafeInteger(id)&&id>0);
    const results=await Promise.allSettled(batch.map(id=>json(HN+'/item/'+id+'.json')));
    stories.push(...results.filter(r=>r.status==='fulfilled').map(r=>hnStory(r.value)).filter(Boolean));
  }
  if(stories.length<5)throw new Error('Too few valid HN stories');
  return stories;
}
async function wikipedia(now) {
  for(const offset of [2,3]) {
    const date=new Date(now-offset*day).toISOString().slice(0,10);
    try {
      const data=await json('https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia.org/all-access/'+date.replaceAll('-','/'));
      const articles=data.items?.[0]?.articles;
      if(!Array.isArray(articles))throw new Error('Invalid article list');
      const items=articles.map(a=>wikiStory(a,date)).filter(Boolean).slice(0,25);
      if(items.length>=5)return items;
    } catch(e) { console.warn('Wikipedia '+date+': '+e.message); }
  }
  throw new Error('No recent pageview data');
}
export function assemble(results,previous,now) {
  const generatedAt=new Date(now).toISOString(), items=[], sources=[];
  for(let i=0;i<SOURCES.length;i++){
    const source=SOURCES[i], result=results[i];
    if(result?.status==='fulfilled' && Array.isArray(result.value) && result.value.length && result.value.every(x=>validItem(x,source))) {
      sources.push({source,status:'fresh',lastSuccess:generatedAt});items.push(...result.value);continue;
    }
    const old=previous?.sources?.find?.(s=>s.source===source);
    const age=now-Date.parse(old?.lastSuccess);
    const cached=Array.isArray(previous?.items)?previous.items.filter(x=>validItem(x,source)):[];
    if(old&&age>=0&&age<day&&cached.length){sources.push({source,status:'stale',lastSuccess:old.lastSuccess});items.push(...cached);}
    else sources.push({source,status:'unavailable',lastSuccess:null});
  }
  // Alternate source items so one provider does not dominate the feed.
  const groups=SOURCES.map(s=>items.filter(x=>x.source===s));const mixed=[];
  for(let i=0;i<Math.max(...groups.map(g=>g.length));i++)for(const g of groups)if(g[i])mixed.push(g[i]);
  return {version:1,generatedAt,sources,items:dedupe(mixed)};
}
async function main() {
  const now=Date.now();
  const [results,previous]=await Promise.all([Promise.allSettled([hackerNews(),wikipedia(now)]),json(PREVIOUS).catch(()=>null)]);
  const snapshot=assemble(results,previous,now);
  console.log(JSON.stringify(snapshot.sources),snapshot.items.length+' items');
  if(process.env.REQUIRE_FRESH==='1'&&!snapshot.sources.some(s=>s.status==='fresh'))throw new Error('No fresh source available in integration check');
  if(!snapshot.items.length) console.warn('No content available; publishing explicit unavailable state');
  await writeFile('dist/feed.json',JSON.stringify(snapshot)+'\n');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) await main();
