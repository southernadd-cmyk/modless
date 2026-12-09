import {useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
import {discussionHref,discussionId,communityHref,resolveDiscussion} from './discussion.mjs';
const TOPICS=["Technology","Gaming","Science","Entertainment","News","General"];
const SOURCES=["Hacker News","Wikipedia","GitHub Games","TVmaze","USGS","GOV.UK"];
type Item={id:string;source:string;title:string;url:string;discussion:string|null;date:string;category:string;metric:number|null};
type Source={source:string;status:'fresh'|'stale'|'unavailable';lastSuccess:string|null};
type Feed={version:1;generatedAt:string|null;sources:Source[];items:Item[];archive?:{item:Item;lastSeen:string}[]};
function safe(value:unknown):value is string {
 if(typeof value!=='string')return false;
 try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}
}
function validItem(x:unknown):x is Item {
 if(!x||typeof x!=='object')return false;const i=x as Item;
 return typeof i.id==='string'&&typeof i.title==='string'&&typeof i.source==='string'&&typeof i.category==='string'&&safe(i.url)&&(i.discussion===null||safe(i.discussion))&&Number.isFinite(Date.parse(i.date))&&(i.metric===null||Number.isSafeInteger(i.metric)&&i.metric>=0);
}
function stamp(value:string|null){return value&&Number.isFinite(Date.parse(value))?new Date(value).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'}):'Not yet';}
function Discussion({item,archived}:{item:Item;archived:boolean}){
 return <><a className="back-link" href={communityHref(item.category)}>← Back to {item.category}</a>
 <article className="discussion-card"><div className="story-meta">{item.category} · Imported from {item.source}{archived?' · Archived':''}</div><h1>{item.title}</h1>
 <p className="story-meta">{new Date(item.date).toLocaleDateString('en-GB',{timeZone:'UTC'})}{item.metric!==null?' · '+item.metric.toLocaleString('en-GB')+(item.source==='Hacker News'?' HN comments':' Wikipedia pageviews'):''}</p>
 {archived&&<p className="feed-meta">This story is no longer in the current feed. Retained source metadata may be outdated.</p>}
 <div className="discussion-links"><a href={item.url} rel="noopener noreferrer">Open original source ↗</a>{item.discussion&&<a href={item.discussion} rel="noopener noreferrer">Original external discussion ↗</a>}<a href={discussionHref(item.id)}>Discussion permalink</a></div></article>
 <section className="discussion-card" aria-labelledby="local-discussion"><h2 id="local-discussion">Modless discussion</h2><p>Local comments and accounts are not available yet. This page is reserved for the Modless conversation.</p><p className="feed-meta">AI moderation is planned, not active. External comments are not imported.</p></section></>;
}
function App(){
 const id=discussionId(window.location.search);
 const requestedCommunity=new URLSearchParams(window.location.search).get('community');
 const initialCommunity=requestedCommunity&&TOPICS.includes(requestedCommunity)?requestedCommunity:'All communities';
 const [feed,setFeed]=useState<Feed|null>(null),[error,setError]=useState(false),[loading,setLoading]=useState(true),[source,setSource]=useState('All sources'),[refresh,setRefresh]=useState(0),[topic,setTopic]=useState(initialCommunity);
 useEffect(()=>{const ctrl=new AbortController();setLoading(true);setError(false);fetch(import.meta.env.BASE_URL+'feed.json',{signal:ctrl.signal,cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Feed unavailable');return r.json()}).then((data:Feed)=>{if(data.version!==1||!Array.isArray(data.items)||!Array.isArray(data.sources)||!data.items.every(validItem)||(data.archive!==undefined&&(!Array.isArray(data.archive)||!data.archive.every(a=>a&&validItem(a.item)&&Number.isFinite(Date.parse(a.lastSeen)))))||!data.sources.every(s=>s&&typeof s.source==='string'&&['fresh','stale','unavailable'].includes(s.status)))throw new Error('Invalid snapshot');if(!ctrl.signal.aborted)setFeed(data);}).catch(()=>{if(!ctrl.signal.aborted)setError(true);}).finally(()=>{if(!ctrl.signal.aborted)setLoading(false);});return()=>ctrl.abort();},[refresh]);
 const all=feed?.items??[];
 const items=all.filter(i=>(source==='All sources'||i.source===source)&&(topic==='All communities'||i.category===topic));
 const selectTopic=(value:string)=>{if(id!==null){window.location.assign(communityHref(value));return;}setTopic(value);setSource('All sources');};
 const discussion=resolveDiscussion(feed,id);
 useEffect(()=>{document.title=discussion?discussion.item.title+' — Modless':'Modless — Discover discussions';},[discussion?.item.title]);
 const expired=feed?.generatedAt&&Date.now()-Date.parse(feed.generatedAt)>3600000;
 return <><a className="skip" href="#main">Skip to content</a><header><div className="top"><a className="brand" href={import.meta.env.BASE_URL}>modless<span>.</span></a><span className="tagline">Human conversations. Artificial moderation.</span><span className="stage">Discovery preview</span></div></header>
 <div className="layout"><aside aria-label="About Modless"><h2>MODLESS</h2><nav aria-label="Communities">{["All communities",...TOPICS].map(t=><button key={t} className={"topic-button "+(topic===t?"selected":"")} aria-pressed={topic===t} onClick={()=>selectTopic(t)}>{t==="All communities"?"Discover":t}<span>{t==="All communities"?all.length:all.filter(i=>i.category===t).length}</span></button>)}</nav><h2>OUR APPROACH</h2><p>Multiple sources. Real conversations. Transparent moderation.</p></aside>
 <main id="main">{id!==null?<>{discussion?<Discussion item={discussion.item} archived={discussion.archived}/>:<section className="empty"><h1>{loading?"Loading discussion…":error?"Discussion unavailable":"Discussion not found"}</h1><p>{loading?"Retrieving source metadata.":error?"The feed could not be loaded.":"The item may have expired from the temporary archive or been removed."}</p><a href={import.meta.env.BASE_URL}>Back to Discover</a>{error&&<p><button onClick={()=>setRefresh(n=>n+1)}>Retry</button></p>}</section>}</>:<><h1>{topic==='All communities'?'Discover':topic}</h1><p className="subtitle">Find discussions and trending topics from across the web.</p>
 <div className="feed-controls"><label className="mobile-topic">Community <select value={topic} onChange={e=>selectTopic(e.target.value)}>{["All communities",...TOPICS].map(t=><option key={t}>{t}</option>)}</select></label><label>Source <select value={source} onChange={e=>setSource(e.target.value)}>{['All sources',...SOURCES].map(s=><option key={s}>{s}</option>)}</select></label><button type="button" disabled={loading} onClick={()=>setRefresh(n=>n+1)}>Reload feed</button></div>
 <p className="feed-meta" role="status">{loading?'Loading feed…':error?'Could not load the latest feed.':feed?.generatedAt?'Snapshot: '+stamp(feed.generatedAt):'No feed snapshot yet.'}{expired?' · Refresh overdue.':''}</p>
 {items.length===0&&!loading&&<section className="empty"><h2>No stories available</h2><p>Try another community or source. Modless does not invent posts.</p></section>}
 <ol className="feed-list">{items.map(i=><li key={i.id}><div className="story-meta">{i.source} · {i.category}{feed?.sources.find(s=>s.source===i.source)?.status==='stale'?' · Cached':''}</div><h2><a href={discussionHref(i.id)}>{i.title}</a></h2><div className="story-meta">{new Date(i.date).toLocaleDateString('en-GB',{timeZone:'UTC'})}{i.metric!==null?' · '+i.metric.toLocaleString('en-GB')+(i.source==='Hacker News'?' HN comments':' Wikipedia pageviews'):''} · <a href={discussionHref(i.id)}>Discuss on Modless</a> · <a href={i.url} rel="noopener noreferrer">Original source ↗</a>{i.discussion&&<> · <a href={i.discussion} rel="noopener noreferrer">External discussion ↗</a></>}</div></li>)}</ol>
 </>}</main><aside className="about" aria-label="Platform status"><h2>SOURCE STATUS</h2><dl>{(feed?.sources??[]).map(s=><div key={s.source}><dt>{s.source}</dt><dd>{s.status} · Last success: {stamp(s.lastSuccess)}</dd></div>)}<dt>Accounts and AI moderation</dt><dd>Not active</dd></dl><p>Counts represent imported items, not community members. GOV.UK is official news, not independent reporting. Wikipedia metrics reflect a prior UTC day, not votes.</p><p><a href="https://github.com/HackerNews/API">Hacker News API</a> · <a href="https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/">Wikimedia pageview data</a> (CC0)</p><p><a href="https://www.tvmaze.com/api">TVmaze data</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> (formatted titles)</p><p><a href="https://earthquake.usgs.gov/earthquakes/feed/v1.0/">USGS data</a></p><p>Contains public sector information licensed under the <a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/">Open Government Licence v3.0</a>.</p><p><a href="https://docs.github.com/en/rest/releases/releases">GitHub release metadata</a></p><a href="https://github.com/southernadd-cmyk/modless">Development on GitHub</a></aside></div><footer>Modless · Experimental platform · M04A</footer></>;
}
const root=document.getElementById('root');if(!root)throw new Error('Missing application root');createRoot(root).render(<App/>);
