/* 自由融合：独立临时篮与草稿；只有生成/导入的图片进入成图档案。 */
'use strict';
window.createStyleFusion = function({$,h,catalog,full,assetPath,uid,state,saveCurrent,setBusy,writeImages,download,inspect,openArchive}){
  const limit=6;
  let ids=[],edited=false,seeded=false,lastResult=null,opener=null;
  const bar=h('section',undefined,'at-mix-bar');bar.setAttribute('aria-label','自由融合');
  bar.innerHTML='<div class="at-mix-tools"><strong id="atMixCount" role="status">自由融合 · 0 / 6</strong><div><button id="atMixOpen" class="at-primary" disabled>编写融合提示词 / 看效果</button><button id="atMixClear" disabled>清空融合</button></div></div><p class="at-muted">卡片可复制风格词、复制提示词，或点“加入融合”。选 2～6 项，可混选多个主风格及不同角色；不替换项目槽位。</p><div id="atMixPicks" class="at-compare-picks"></div>';
  $('atStyleGrid').before(bar);
  const dialog=h('dialog');dialog.id='atMixDialog';dialog.setAttribute('aria-labelledby','atMixTitle');
  dialog.innerHTML='<div class="at-mix-tools"><div><p class="at-kicker">选词 → 写融合稿 → 生成或导入 → 看实际图片</p><h2 id="atMixTitle">自由融合试画</h2></div><button id="atMixClose" autofocus>关闭</button></div><p class="at-muted">下方小图是独立词条的原库参考，融合稿由词条描述组合而成。实际融合效果需要生成图片后判断。</p><div id="atMixRefs" class="at-mix-refs"></div><div class="at-mix-columns"><section><label for="atMixTheme">这次要画什么？</label><textarea id="atMixTheme" maxlength="2000" rows="3" placeholder="例如：清晨窗边的咖啡店，店主翻看账本"></textarea><label for="atMixRatio">融合画幅</label><select id="atMixRatio"><option>16:9</option><option>3:4</option><option>1:1</option><option>9:16</option><option>3:2</option><option>2:3</option></select><label for="atMixPrompt">可编辑的融合提示词</label><textarea id="atMixPrompt" maxlength="10000" rows="12" spellcheck="false"></textarea><div class="at-actions"><button id="atMixCopy" class="at-primary">复制融合提示词</button><button id="atMixWords">复制这组风格词</button><button id="atMixRewrite">按词条重写</button></div><p id="atMixDraftNote" class="at-muted" role="status"></p><p id="atMixCopyStatus" class="at-muted" role="status"></p></section><section><h3>查看实际融合效果</h3><p id="atMixApiNote" class="at-muted"></p><label for="atMixSize">API 图片尺寸</label><select id="atMixSize"><option value="1536x1024">1536 × 1024 · 横版 3:2</option><option value="1024x1024">1024 × 1024 · 方形</option><option value="1024x1536">1024 × 1536 · 竖版 2:3</option></select><button id="atMixGenerate" class="at-primary" disabled>生成当前融合图 · 1 张</button><p class="at-muted">也可复制左侧融合稿到常用生图工具，生成后导入。文字稿的画幅与 API 像素尺寸分别设置。</p><label for="atMixActualPrompt">实际使用的提示词（导入前选填）</label><textarea id="atMixActualPrompt" maxlength="10000" rows="3" placeholder="从生图工具粘贴实际使用的完整提示词；不填则标为未记录"></textarea><button id="atMixImport">导入融合成图</button><input id="atMixFile" type="file" accept="image/png,image/jpeg,image/webp" hidden><p id="atMixJobStatus" class="at-muted" role="status">还没有本次融合成图。这里不会用参考图拼接或替代效果。</p><figure id="atMixResult" hidden><figcaption id="atMixResultLabel"></figcaption><img id="atMixResultImage" alt="融合档案实际图片" tabindex="0" role="button" aria-label="放大检查融合成图"><p id="atMixResultMeta" class="at-muted"></p><div class="at-actions"><a id="atMixDownload">下载图片</a><button id="atMixArchive">到成图档案比较 / 复用</button></div><details><summary>本图记录的提示词与来源</summary><pre id="atMixResultPrompt"></pre></details></figure></section></div>';
  $('atelier').append(dialog);
  const items=()=>ids.map(id=>catalog.find(x=>x.id===id)).filter(Boolean);
  const ready=()=>ids.length>=2&&!!$('atMixTheme').value.trim()&&!!$('atMixPrompt').value.trim();
  function refreshAvailability(){
    const s=state(),valid=ready();$('atMixCopy').disabled=!valid;$('atMixWords').disabled=!ids.length;
    $('atMixGenerate').disabled=!valid||!s.apiReady||s.busy;$('atMixImport').disabled=!valid||s.busy;
    $('atMixApiNote').textContent='归档到当前项目「'+s.current.name+'」。'+(s.apiReady?'已配置本地 API；生成使用你的账户计费，每次一张。实际效果以接口返回为准。':'当前未连接生图 API。可复制融合稿到外部工具生成，再导入查看；站内生成需运行本地启动器并配置 API。');
  }
  function draft(reset=false){
    const list=items(),theme=$('atMixTheme').value.trim(),primary=list.find(x=>x.role==='主风格');
    if(reset||!edited){
      $('atMixPrompt').value=list.length<2||!theme?'':[
        `制作一张图片。主题：${theme}。`,
        primary?`整体以${primary.zh}为主基调，其余风格作为辅助表现。`:'按主题组织画面，协调以下视觉特征。',
        '将以下特征融入同一幅画面：',...list.map(x=>`${x.role}：${x.zh}（${full(x)}）。`),
        '保留清楚的主体与空间关系；协调冲突的笔触、构图、光线、色彩和材质，不拆成多个画面或风格拼贴。',
        `画幅 ${$('atMixRatio').value}。文字与标签按需要后期准确排版。`
      ].join('\n');edited=false;
    }
    $('atMixDraftNote').textContent=list.length<2?'至少加入 2 个词条。':!theme?'先填写这次要画的主题。':edited?'手动融合稿已保留；词条或主题变化后，可点“按词条重写”。生成和复制均使用当前文本。':'已组合文字稿，尚未据此生成图片。第一个主风格作为基调，其余描述可自行修改。';
    refreshAvailability();
  }
  function renderBasket(){
    $('atMixCount').textContent=`自由融合 · ${ids.length} / ${limit}`;$('atMixOpen').disabled=ids.length<2;$('atMixClear').disabled=!ids.length;
    $('atMixPicks').replaceChildren();$('atMixRefs').replaceChildren();
    for(const x of items()){
      const chip=h('button',`${x.zh} ×`,'at-compare-chip');chip.setAttribute('aria-label','移出融合'+x.zh);chip.onclick=()=>toggle(x.id);$('atMixPicks').append(chip);
      const ref=h('article'),img=h('img');img.src=assetPath(x);img.alt=x.zh+' · 原库参考图';const remove=h('button','移出');remove.setAttribute('aria-label','移出融合'+x.zh);remove.onclick=()=>toggle(x.id);ref.append(img,h('strong',x.zh),h('small',`${x.role} · ${x.id} · 原库参考`),remove);$('atMixRefs').append(ref);
    }
    document.querySelectorAll('[data-mix-add]').forEach(b=>{const chosen=ids.includes(b.dataset.mixAdd);b.textContent=chosen?'✓ 已加入融合':'加入融合';b.setAttribute('aria-pressed',String(chosen));b.disabled=ids.length>=limit&&!chosen;b.title=b.disabled?'最多 6 项，请先移出一项。':'临时选择，不替换项目槽位；可混选多个主风格。';});
    draft();
  }
  function toggle(id){if(ids.includes(id))ids=ids.filter(x=>x!==id);else if(ids.length<limit)ids.push(id);renderBasket();}
  async function copyText(text,button,status,fallback,done){
    if(!text.trim())return;button.disabled=true;status.hidden=false;status.textContent='正在复制…';fallback.hidden=true;
    try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(text);status.textContent=done;}
    catch{fallback.hidden=false;fallback.value=text;fallback.focus();fallback.select();let copied=false;try{copied=document.execCommand('copy');}catch{}status.textContent=copied?done:'自动复制不可用，已选中全文，请按 Ctrl+C 或长按复制。';}
    finally{button.disabled=false;if(dialog.contains(button))refreshAvailability();}
  }
  function cardActions(x){
    const box=h('div',undefined,'at-style-copy'),row=h('div',undefined,'at-style-copy-row');
    const status=h('p',undefined,'at-style-copy-status');status.hidden=true;status.setAttribute('role','status');
    const fallback=h('textarea');fallback.hidden=true;fallback.readOnly=true;fallback.rows=3;fallback.setAttribute('aria-label',x.zh+'的复制全文');
    for(const [kind,label,text] of [['word','复制风格词',x.zh+'（'+x.en+'）'],['prompt','复制提示词',full(x)]]){
      const b=h('button',label);b.dataset.styleCopy=kind;b.dataset.copyStyleId=x.id;b.setAttribute('aria-label',`复制${x.zh}的${kind==='word'?'风格词':'风格提示词'}`);b.title=kind==='word'?'复制中英文名称，便于自己组合。':'复制此词条的英文风格描述与关键词；需配合自己的主题。';b.onclick=()=>copyText(text,b,status,fallback,kind==='word'?'已复制风格词，可自行组合。':'已复制风格描述，请搭配主题使用。');row.append(b);
    }
    const add=h('button','加入融合','at-mix-add');add.dataset.mixAdd=x.id;add.setAttribute('aria-label','加入或移出融合'+x.zh);add.onclick=()=>toggle(x.id);box.append(row,add,status,fallback);return box;
  }
  const copyFallback=h('textarea');copyFallback.hidden=true;copyFallback.readOnly=true;copyFallback.rows=5;copyFallback.setAttribute('aria-label','融合复制全文，可手动复制');$('atMixCopyStatus').after(copyFallback);
  $('atMixOpen').onclick=e=>{
    opener=e.currentTarget;
    if(!seeded){const p=state().current;$('atMixTheme').value=p.scenes.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)[state().sceneIndex]||'';$('atMixRatio').value=p.ratio;seeded=true;}
    renderBasket();dialog.showModal();
  };
  $('atMixClose').onclick=()=>dialog.close();dialog.addEventListener('close',()=>opener?.isConnected&&opener.focus());
  $('atMixClear').onclick=()=>{ids=[];renderBasket();};
  $('atMixTheme').oninput=() =>draft();$('atMixRatio').onchange=()=>draft();
  $('atMixPrompt').oninput=()=>{edited=true;draft();};$('atMixRewrite').onclick=()=>draft(true);
  $('atMixCopy').onclick=()=>copyText($('atMixPrompt').value,$('atMixCopy'),$('atMixCopyStatus'),copyFallback,'已复制当前融合稿，请在生图工具中生成后查看实际效果。');
  $('atMixWords').onclick=()=>copyText(items().map(x=>x.zh+'（'+x.en+'）').join(' + '),$('atMixWords'),$('atMixCopyStatus'),copyFallback,'已复制这组风格词。');
  function job(){
    if(!ready())return null;
    if(!saveCurrent()){$('atMixJobStatus').textContent='当前方案保存失败，请先备份后重试。';return null;}
    const p=state().current;
    return {projectId:p.id,project:p.name,scene:$('atMixTheme').value.trim(),styles:[...ids],prompt:$('atMixPrompt').value};
  }
  function showResult(record){
    lastResult=record;$('atMixResult').hidden=false;$('atMixResultImage').src=record.image;
    $('atMixResultLabel').textContent=(record.promptSource==='api'?'API 生成成图':'外部导入成图')+'：'+record.scene;
    $('atMixResultMeta').textContent='这张图片归档时的词条：'+record.styles.map(id=>catalog.find(x=>x.id===id)?.zh||id).join(' + ')+'。下方图片对应已归档的这次记录，继续改稿后需重新生成或导入。';
    $('atMixResultPrompt').textContent=(record.promptSource==='api'?'API 请求提示词：\n':record.promptSource==='external-user'?'用户提供的实际提示词：\n':'未记录实际提示词。\n')+(record.prompt||'')+(record.briefPrompt?'\n\n导入时融合稿（非实际生成来源）：\n'+record.briefPrompt:'');
    $('atMixDownload').href=record.image;$('atMixDownload').download='融合成图.'+(record.image.match(/^data:image\/(\w+)/)?.[1]||'png');
  }
  $('atMixResultImage').onclick=()=>{if(lastResult)inspect(lastResult,$('atMixResultImage'));};
  $('atMixResultImage').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('atMixResultImage').click();}};
  $('atMixArchive').onclick=()=>{dialog.close();openArchive();};
  $('atMixGenerate').onclick=async()=>{
    if(!state().apiReady||state().busy)return;const context=job();if(!context)return;const size=$('atMixSize').value;
    setBusy(true);refreshAvailability();$('atMixJobStatus').textContent='正在生成一张融合图；词条与提示词已按发起时保存快照…';
    try{
      const response=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:context.prompt,size}),signal:AbortSignal.timeout(200000)}),data=await response.json();
      if(!response.ok)throw Error(data.error||'生成失败');if(!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(data.image||''))throw Error('服务未返回可读取的图片。');
      const check=new Image();check.src=data.image;await check.decode();
      const record={...context,id:uid(),created:new Date().toISOString(),image:data.image,model:String(data.model||state().apiModel||'API'),promptSource:'api',review:'pending',note:''};
      try{await writeImages([record]);}catch{download('融合图-紧急备份.json',JSON.stringify(record));throw Error('图片已生成但归档失败，已导出紧急备份，请保留文件。');}
      showResult(record);$('atMixJobStatus').textContent='融合图已生成并归档到「'+context.project+'」。可放大检查或进入档案比较。';
    }catch(err){$('atMixJobStatus').textContent=err.message||'生成失败，请重试。';}
    finally{setBusy(false);refreshAvailability();}
  };
  $('atMixImport').onclick=()=>$('atMixFile').click();
  $('atMixFile').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file||state().busy)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12*1024*1024){$('atMixJobStatus').textContent='请选择 12 MB 内有效 PNG / JPG / WebP，尚未导入。';return;}
    const context=job();if(!context)return;const actual=$('atMixActualPrompt').value;
    setBusy(true);refreshAvailability();
    try{
      const image=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file);}),check=new Image();check.src=image;await check.decode();
      const record={...context,id:uid(),created:new Date().toISOString(),image,prompt:actual.trim()?actual:'',briefPrompt:context.prompt,promptSource:actual.trim()?'external-user':'not-recorded',model:'外部导入融合图 · '+file.name,review:'pending',note:''};
      await writeImages([record]);showResult(record);$('atMixActualPrompt').value='';$('atMixJobStatus').textContent='已导入并归档到「'+context.project+'」。词条为导入时所选记录，不保证外部实际采用；请根据图片判断效果。';
    }catch{$('atMixJobStatus').textContent='导入或归档失败，未保存这张图片。请选择有效图片并检查浏览器空间。';}
    finally{setBusy(false);refreshAvailability();}
  };
  return {cardActions,renderBasket,refreshAvailability};
};
