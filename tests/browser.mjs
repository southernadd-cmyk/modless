import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const url='http://127.0.0.1:4173/modless/';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(url)).ok)break}catch{}if(i===49)throw new Error('Preview did not start');await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({channel:'chrome',headless:true});
 const page=await browser.newPage({viewport:{width:1280,height:800}});
 const current={id:'hn:123',source:'Hacker News',title:'Current test story',url:'https://example.org/story',discussion:'https://news.ycombinator.com/item?id=123',date:'2026-12-09T10:00:00Z',category:'Technology',metric:3};
 const old={...current,id:'hn:456',title:'Retained test story',metric:null};
 const snapshot={version:1,generatedAt:new Date().toISOString(),sources:[{source:'Hacker News',status:'fresh',lastSuccess:new Date().toISOString()}],items:[current],archive:[{item:old,lastSeen:new Date().toISOString()}]};
 await page.route('**/feed.json',route=>route.fulfill({json:snapshot}));
 await page.goto(url);
 await page.getByRole('link',{name:current.title,exact:true}).click();
 await page.getByRole('heading',{name:'Modless discussion'}).waitFor();
 assert.equal(new URL(page.url()).searchParams.get('discussion'),current.id);
 assert.equal(await page.getByRole('link',{name:'Open original source ↗'}).getAttribute('href'),current.url);
 await page.reload();
 await page.getByRole('heading',{name:current.title}).waitFor();
 await page.goBack();
 await page.getByRole('link',{name:current.title,exact:true}).waitFor();
 await page.setViewportSize({width:390,height:844});
 await page.goto(url+'?discussion=hn%3A456');
 await page.getByRole('heading',{name:old.title}).waitFor();
 await page.getByText('This story is no longer in the current feed.',{exact:false}).waitFor();
 await page.getByRole('link',{name:'Back to Technology',exact:false}).click();
 await page.getByRole('heading',{name:'Technology',exact:true}).waitFor();
 await page.goto(url+'?discussion=missing');
 await page.getByRole('heading',{name:'Discussion not found'}).waitFor();
 console.log('Desktop and mobile discussion navigation passed');
}finally{await browser?.close();server.kill();}
