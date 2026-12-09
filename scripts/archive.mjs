import {validItem,SOURCES} from './feed.mjs';
const DAY=86400000;
export const RETENTION_DAYS=90;
export const MAX_ARCHIVE=10000;
// Retain only source metadata, not external comments or historical metrics.
export function mergeArchive(previous,snapshot,now,removed=new Set()){
 const index=new Map();
 function retain(item,lastSeen){
  if(!item||!SOURCES.includes(item.source)||!validItem(item,item.source)||removed.has(item.id))return;
  const age=now-Date.parse(lastSeen);
  if(!(age>=0&&age<RETENTION_DAYS*DAY))return;
  if(index.has(item.id)&&Date.parse(index.get(item.id).lastSeen)>=Date.parse(lastSeen))return;
  const {id,source,title,url,discussion,date,category}=item;
  index.set(id,{item:{id,source,title,url,discussion,date,category,metric:null},lastSeen});
 }
 for(const entry of Array.isArray(previous?.archive)?previous.archive:[])if(entry)retain(entry.item,entry.lastSeen);
 // Migrate the previously deployed feed, even if it predates M04A.
 for(const item of Array.isArray(previous?.items)?previous.items:[]){
  const status=previous.sources?.find(s=>s.source===item.source);
  retain(item,status?.lastSuccess);
 }
 for(const item of snapshot.items){
  const status=snapshot.sources.find(s=>s.source===item.source);
  if(status?.status==='fresh')retain(item,status.lastSuccess);
 }
 return [...index.values()].sort((a,b)=>Date.parse(b.lastSeen)-Date.parse(a.lastSeen)||a.item.id.localeCompare(b.item.id)).slice(0,MAX_ARCHIVE);
}
