export function discussionHref(id){
 return '?'+new URLSearchParams({discussion:id}).toString();
}
export function discussionId(search){
 return new URLSearchParams(search).get('discussion');
}
export function communityHref(category){
 return '?'+new URLSearchParams({community:category}).toString();
}
export function resolveDiscussion(feed,id){
 if(!feed||typeof id!=='string'||!id||id.length>1024)return null;
 const current=feed.items.find(item=>item.id===id);
 if(current)return {item:current,archived:false};
 const retained=feed.archive?.find(entry=>entry.item.id===id);
 return retained?{item:retained.item,archived:true}:null;
}
