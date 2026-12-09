export function discussionHref(id:string):string;
export function discussionId(search:string):string|null;
export function communityHref(category:string):string;
export function resolveDiscussion<T extends {id:string}>(feed:{items:T[];archive?:{item:T;lastSeen:string}[]}|null,id:string|null):{item:T;archived:boolean}|null;
