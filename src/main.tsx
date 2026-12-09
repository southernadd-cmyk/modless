import {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
type Item={id:string;source:string;title:string;url:string;discussion:string|null;date:string;category:string;metric:number|null};
type Source={source:string;status:'fresh'|'stale'|'unavailable';lastSuccess:string|null};
type Feed={version:1;generatedAt:string|null;sources:Source[];items:Item[]};
function safe(value:unknown):value is string {
 if(typeof value!=='string')return false;
 try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}
}
function validItem(x:unknown):x is Item {
 if(!x||typeof x!=='object')return false;const i=x as Item;
 return typeof i.id==='string'&&typeof i.title==='string'&&typeof i.source==='string'&&typeof i.category==='string'&&safe(i.url)&&(i.discussion===null||safe(i.discussion))&&Number.isFinite(Date.parse(i.date))&&(i.metric===null||Number.isSafeInteger(i.metric)&&i.metric>=0);
}
function stamp(value:string|null){return value&&Number.isFinite(Date.parse(value))?new Date(value).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'}):'Not yet';}
function App(){
 const [feed,setFeed]=useState<Feed|null>(null),[error,setError]=useState(false),[loading,setLoading]=useState(true),[source,setSource]=useState('All sources'),[refresh,setRefresh]=useState(0);
 useEffect(()=>{const ctrl=new AbortController();setLoading(true);setError(false);fetch(import.meta.env.BASE_URL+'feed.json',{signal:ctrl.signal,cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Feed unavailable');return r.json()}).then((data:Feed)=>{if(data.version!==1||!Array.isArray(data.items)||!Array.isArray(data.sources)||!data.items.every(validItem)||!data.sources.every(s=>s&&typeof s.source==='string'&&['fresh','stale','unavailable'].includes(s.status)))throw new Error('Invalid snapshot');if(!ctrl.signal.aborted)setFeed(data);}).catch(()=>{if(!ctrl.signal.aborted)setError(true);}).finally(()=>{if(!ctrl.signal.aborted)setLoading(false);});return()=>ctrl.abort();},[refresh]);
 const items=(feed?.items??[]).filter(i=>source==='All sources'||i.source===source);
 const expired=feed?.generatedAt&&Date.now()-Date.parse(feed.generatedAt)>3600000;
 return <><a className="skip" href="#main">Skip to content</a><header><div className="top"><a className="brand" href={import.meta.env.BASE_URL}>modless<span>.</span></a><span className="tagline">Human conversations. Artificial moderation.</span><span className="stage">Discovery preview</span></div></header>
 <div className="layout"><aside aria-label="About Modless"><h2>MODLESS</h2><p className="selected">Discover</p><h2>OUR APPROACH</h2><p>Multiple sources. Real conversations. Transparent moderation.</p></aside>
 <main id="main"><h1>Discover</h1><p className="subtitle">Find discussions and trending topics from across the web.</p>
 <div className="feed-controls"><label>Source <select value={source} onChange={e=>setSource(e.target.value)}>{['All sources','Hacker News','Wikipedia'].map(s=><option key={s}>{s}</option>)}</select></label><button type="button" disabled={loading} onClick={()=>setRefresh(n=>n+1)}>Reload feed</button></div>
 <p className="feed-meta" role="status">{loading?'Loading feed…':error?'Could not load the latest feed.':feed?.generatedAt?'Snapshot: '+stamp(feed.generatedAt):'No feed snapshot yet.'}{expired?' · Refresh overdue.':''}</p>
 {items.length===0&&!loading&&<section className="empty"><h2>No stories available</h2><p>Try another source or reload later. Modless does not invent posts.</p></section>}
 <ol className="feed-list">{items.map(i=><li key={i.id}><div className="story-meta">{i.source} · {i.category}{feed?.sources.find(s=>s.source===i.source)?.status==='stale'?' · Cached':''}</div><h2><a href={i.url} rel="noopener noreferrer">{i.title}</a></h2><div className="story-meta">{new Date(i.date).toLocaleDateString('en-GB',{timeZone:'UTC'})}{i.metric!==null?' · '+i.metric.toLocaleString('en-GB')+(i.source==='Hacker News'?' HN comments':' Wikipedia pageviews'):''}{i.discussion&&<> · <a href={i.discussion} rel="noopener noreferrer">Original discussion</a></>}</div></li>)}</ol>
 </main><aside className="about" aria-label="Platform status"><h2>SOURCE STATUS</h2><dl>{(feed?.sources??[]).map(s=><div key={s.source}><dt>{s.source}</dt><dd>{s.status} · Last success: {stamp(s.lastSuccess)}</dd></div>)}<dt>Accounts and AI moderation</dt><dd>Not active</dd></dl><p>Links and source metrics only. Wikipedia metrics reflect a prior UTC day, not votes.</p><p><a href="https://github.com/HackerNews/API">Hacker News API</a> · <a href="https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/">Wikimedia pageview data</a> (CC0)</p><a href="https://github.com/southernadd-cmyk/modless">Development on GitHub</a></aside></div><footer>Modless · Experimental platform · M02</footer></>;
}
const root=document.getElementById('root');if(!root)throw new Error('Missing application root');createRoot(root).render(<App/>);
