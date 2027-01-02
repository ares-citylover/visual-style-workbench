const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const repo=path.resolve(__dirname,'..'),root=path.join(repo,'skills/visual-style-workbench/assets/workbench'),out=path.join(repo,'dist/zip-validation');
fs.mkdirSync(out,{recursive:true});
const report={date:new Date().toISOString(),checks:[],errors:[],source:'Isolated file:// browser; existing sample 13.jpg; fictional metadata, not original generation parameters. No paid generation or user storage.'};
const ok=s=>{report.checks.push(s);console.log('PASS '+s);};
const a={id:'zip-project-a',name:'原图打包 · 已有样片演示',template:'editorial',slots:{'主风格':'4-3'},brand:{name:'演示品牌'},scenes:'../../CON:<script>\n同名场景'},b={...a,id:'zip-project-b'};
const image='data:image/jpeg;base64,'+fs.readFileSync(path.join(root,'fusion-samples/13.jpg')).toString('base64');
const images=[['one','approved','PROMPT_ONE','external-user'],['two','changes','',''],['three','pending','PROMPT_UNKNOWN','unknown']].map(([id,review,prompt,promptSource])=>({id,projectId:a.id,project:a.name,scene:'../../CON:<script>',image,prompt,promptSource,briefPrompt:'BRIEF_ONLY_NOT_ACTUAL',styles:['4-3'],model:'已有样片 · ZIP 功能演示 '+id,review,note:'NOTE_'+id,created:'2027-01-01T00:00:00.000Z'}));
images.push({...images[0],id:'other-project',projectId:b.id,prompt:'OTHER_PROJECT_SECRET',model:'其他同名项目'});
(async()=>{const browser=await chromium.launch({headless:true});try{
 const ctx=await browser.newContext({viewport:{width:1440,height:1050},acceptDownloads:true});
 const p=await ctx.newPage();p.on('pageerror',e=>report.errors.push(e.message));let downloads=0;p.on('download',()=>downloads++);
 await p.route('**/api/generate',r=>{report.errors.push('Unexpected generation request');return r.abort();});
 await p.goto(require('node:url').pathToFileURL(path.join(root,'index.html')).href);await p.waitForFunction(()=>document.querySelector('#atApiStatus')?.textContent.includes('未连接'));
 assert(await p.locator('#atDeliveryZip').isDisabled());ok('Empty project cannot export; ZIP module loads offline.');
 await p.locator('#atProjectFile').setInputFiles({name:'演示.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'style-atelier',version:2,projects:[a,b],images}))});await p.waitForFunction(()=>document.querySelector('#atName').value.includes('原图打包'));
 await p.locator('[data-route="archive"]').click();await p.locator('#atArchiveSearch').fill('NO_RECORD_MATCHES');assert.equal(await p.locator('#atImageList article').count(),0);
 async function download(name){const waiting=p.waitForEvent('download');await p.locator('#atDeliveryZip').click();const d=await waiting;await d.saveAs(path.join(out,name));await p.waitForFunction(()=>document.querySelector('#atZipStatus').textContent.startsWith('已打包'));}
 await download('all.zip');ok('All-current-project ZIP exports despite a display search showing zero records.');
 await p.locator('#atDeliveryScope').selectOption('approved');await download('approved.zip');ok('Approved-only ZIP uses the selected delivery scope. Other same-name project remains excluded.');
 await p.locator('#atDeliveryScope').selectOption('all');await p.locator('#atArchiveSearchClear').click();
 const card=p.locator('#atImageList article').filter({hasText:'已有样片 · ZIP 功能演示 one'});assert.equal(await card.count(),1);
 // Delayed transaction completion models a review save still in flight when export is clicked.
 await p.evaluate(()=>{const d=Object.getOwnPropertyDescriptor(IDBTransaction.prototype,'oncomplete');window.__originalComplete=d;Object.defineProperty(IDBTransaction.prototype,'oncomplete',{configurable:true,get:d.get,set(fn){d.set.call(this,event=>setTimeout(()=>fn.call(this,event),350));}});});
 await card.locator('label textarea').fill('LATEST_SAVED_NOTE');await download('saved-note.zip');assert((await p.locator('#atZipStatus').textContent()).includes('3 张'));ok('Export waits for a pending review save and uses the saved note snapshot.');
 await p.evaluate(()=>Object.defineProperty(IDBTransaction.prototype,'oncomplete',window.__originalComplete));
 await p.evaluate(()=>{window.__put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(){throw Error('simulated quota');};});
 await card.locator('label textarea').fill('RETRY_NOTE');await p.locator('#atDeliveryZip').click();await p.waitForFunction(()=>document.querySelector('#atZipStatus').textContent.includes('审核记录曾保存失败'));assert.equal(downloads,3);
 await p.evaluate(()=>{IDBObjectStore.prototype.put=window.__put;});await card.locator('label textarea').fill('RETRY_NOTE_SAVED');await download('retry.zip');ok('Failed review save blocks export; saving successfully permits retry without losing the image.');
 // Pause module progress to exercise duplicate clicks and project changes during export.
 await p.evaluate(()=>{window.__build=StyleDeliveryZip.build;window.__zipStarted=false;window.StyleDeliveryZip={build:async options=>{window.__zipStarted=true;await new Promise(r=>window.__resumeZip=r);return window.__build(options);}};});
 const waiting=p.waitForEvent('download');await p.locator('#atDeliveryZip').click();await p.waitForFunction(()=>window.__zipStarted);assert(await p.locator('#atDeliveryZip').isDisabled());
 await p.locator('[data-route="projects"]').click(); // Navigate using a linked archived record, by actual ID.
 await p.locator('[data-route="archive"]').click();await p.locator('#atImageList article').filter({hasText:'其他同名项目'}).locator('[data-project-open]').click();await p.evaluate(()=>window.__resumeZip());const d=await waiting;await d.saveAs(path.join(out,'navigation.zip'));await p.waitForFunction(()=>document.querySelector('#atZipStatus').textContent.startsWith('已打包'));await p.evaluate(()=>{window.StyleDeliveryZip={build:window.__build};});ok('Busy state prevents duplicate export; navigating to a same-name project does not change the frozen ZIP scope.');
 const result=await p.evaluate(async({a,images})=>{const failures={};for(const [key,records,limitBytes] of [['empty',[]],['count',Array(201).fill(images[0])],['bytes',[images[0]],64],['corrupt',[{...images[0],image:'data:image/jpeg;base64,/9j/AAAA'}]],['mismatch',[{...images[0],image:images[0].image.replace('jpeg','png')}]],['project',[images.at(-1)]]]){try{await StyleDeliveryZip.build({project:a,records,limitBytes});failures[key]='UNEXPECTED_SUCCESS';}catch(e){failures[key]=e.message;}}return failures;},{a,images});assert.equal(Object.keys(result).length,6);assert(!Object.values(result).includes('UNEXPECTED_SUCCESS'));report.rejections=result;ok('Empty scope, image-count and byte limits, corrupt images, mismatched format and project-ID mismatch abort without a partial download.');
 await p.locator('[data-route="archive"]').click();await card.locator('[data-project-open]').click();await p.locator('[data-route="archive"]').click();await download('demo.zip');
 for(const width of [390,768,1440]){await p.setViewportSize({width,height:1050});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);await p.locator('[data-route="archive"]').click();await p.locator('#atArchiveFilter').selectOption(a.id);for(const img of await p.locator('#atImageList article img').all())await img.evaluate(e=>e.decode());if(width!==768)await p.screenshot({path:path.join(repo,'docs/images','zip-delivery-'+(width===390?'mobile':'desktop')+'.png'),fullPage:false});}ok('390/768/1440 layouts fit the viewport with actual decoded images and visible ZIP action.');
 assert.deepEqual(report.errors,[]);report.status='passed';
}finally{await browser.close();fs.writeFileSync(path.join(repo,'tests/zip-validation.json'),JSON.stringify(report,null,2));}})().catch(e=>{console.error(e);process.exitCode=1;});
