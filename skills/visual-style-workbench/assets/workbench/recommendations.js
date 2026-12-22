(() => {
  const roles = {5:"构图",6:"光线",16:"材质",17:"色彩",18:"动态",20:"质量",21:"负面"};
  const moodRules = [
    {name:"温暖自然",test:/温暖|自然|生活|咖啡|温柔|亲切/,match:/自然|柔|暖|日系|北欧|胶片|生活|田园|watercolor|soft|warm|natural/i},
    {name:"简洁高级",test:/简洁|高级|极简|品牌|产品|商品/,match:/极简|静奢|干净|柔光|低饱和|大理石|minimal|studio|clean|softbox/i},
    {name:"未来科技",test:/科技|未来|赛博|数码|机器人/,match:/科技|未来|赛博|霓虹|冷调|青橙|铬|holograph|cyber|neon|futur/i},
    {name:"东方传统",test:/国风|东方|传统|中式|茶|水墨/,match:/水墨|工笔|国画|中式|中国传统|留白|绢|ink wash|chinese|gongbi/i},
    {name:"活泼可爱",test:/可爱|活泼|儿童|童趣|萌|亲子/,match:/卡通|黏土|粘土|马卡龙|粉彩|儿童|童话|q版|cartoon|clay|pastel/i},
    {name:"复古怀旧",test:/复古|怀旧|年代|旧时/,match:/复古|胶片|暖调|颗粒|褪色|旧|retro|vintage|film grain/i},
    {name:"可信纪实",test:/真实|纪实|可信|财经|新闻|访谈/,match:/纪实|自然|摄影|黑白|平视|纪录|documentary|eye.level|natural/i}
  ];
  const uses = [
    {name:"封面",task:"用于内容封面，建立清楚的单一视觉中心，为后期标题留出简洁空间。",seeds:/电影|纪实|剪影|极简海报|低调|冷调|中景/,categories:[4,7,14]},
    {name:"海报",task:"用于宣传海报，突出主题和视觉层级，为后期标题与活动信息预留位置。",seeds:/极简海报|双色|波普|新艺术|构成|留白|平面/,categories:[0,1,14]},
    {name:"商品展示",task:"以商品为视觉中心，准确表现外形、材质和使用关系，背景帮助突出商品。",seeds:/产品|商业|静物|影棚|柔光箱|干净背景|中性|微距/,categories:[4,8]},
    {name:"文章配图",task:"用画面表达文章主题，减少无关陈设，让主体关系易于理解。",seeds:/编辑|插画|水彩|极简|纪实|柔和/,categories:[2,3,4]},
    {name:"头像",task:"头像采用简洁的中心构图，主体轮廓明确，缩小后仍能辨认，边缘留出裁切余量。",seeds:/人像|肖像|卡通|黏土|动漫|浅景深|特写/,categories:[2,4,8]},
    {name:"空间展示",task:"展示空间布局和材料关系，保持透视合理、功能清楚，光线符合空间结构。",seeds:/建筑|室内|北欧|自然|广角|两点|透视/,categories:[15]},
    {name:"视频画面",task:"以单个连续镜头表达场景，主体动作明确，先说明起始画面，再描述镜头运动。",seeds:/电影|纪录|纪实|自然|中景|推镜|跟拍/,categories:[4,7]}
  ];
  uses.push(...[{"name":"信息图","task":"将用户提供的信息组织为标题、分组和图标，按阅读顺序建立清楚层级；保留准确的文字与数据，为复杂标签预留后期排版空间。","categories":[14,2],"roles":["构图","色彩"],"preferred":["信息图","扁平化","便当盒布局"],"pattern":"信息图|扁平|图标|便当盒|极简|蓝白|类比色|正交"},{"name":"数据图表","task":"依据用户提供的数据选择合适的柱状图、折线图或对比结构，明确单位、图例和标注，保持比例一致；缺失的数据用待填位置表示。","categories":[14],"roles":["构图","色彩"],"preferred":["信息图","瑞士国际主义","极简海报"],"pattern":"信息图|极简|瑞士|蓝白|类比色|正交"},{"name":"知识卡片","task":"围绕一个知识点组织标题、关键结论和少量例子，模块清楚、留白适度，保证手机阅读时的信息层级。","categories":[14,2],"roles":["构图","色彩"],"preferred":["便当盒布局","扁平化","信息图"],"pattern":"便当盒|信息图|极简|扁平|图标|柔和|蓝白"},{"name":"演示文稿配图","task":"为一页演示文稿表达一个核心观点，画面简洁、焦点明确，与文字区合理分配空间，适合横向屏幕展示。","categories":[14,2,8],"roles":["构图","色彩"],"preferred":["极简海报","等距","扁平化"],"pattern":"极简|等距|扁平|信息图|干净|蓝白"},{"name":"活动邀请函","task":"围绕活动主题营造气氛，明确主标题、时间、地点与报名信息的位置，留出可编辑文字区，装饰与正文层级清楚。","categories":[14,0,3],"preferred":["极简海报","新艺术","水彩"],"pattern":"新艺术|极简海报|装饰|水彩|柔和|暖调|对称"}].map(({pattern,...use})=>({...use,seeds:new RegExp(pattern)})));
  const catalog = ALL.map(item=>{
    const category=Number(item.id.split("-")[0]);
    return {...item,category,role:roles[category]||"主风格",text:[item.zh,item.en,item.kw,item.cat].join(" ")};
  });
  const node=(tag,text)=>{const x=document.createElement(tag);if(text)x.textContent=text;return x};
  const el=id=>document.getElementById(id);
  const section=node("section");section.id="recommend";
  section.innerHTML=`
    <h2>说出用途，帮你搭配风格</h2>
    <p>从全库推荐主风格与构图、光线、色彩组合。下方图片是各词条的参考画面，实际融合效果需要生成确认。</p>
    <label for="recommendUse">用在哪里</label><select id="recommendUse"></select>
    <label for="recommendBrief">内容与想要的感觉</label><textarea id="recommendBrief" maxlength="1500" placeholder="例如：咖啡店秋季新品海报，想要温暖、有生活气息，方便放标题"></textarea>
    <div class="guide-actions"><button id="recommendRun">推荐三套组合</button><button id="recommendMore">换一组方向</button></div>
    <div id="recommendOptions"></div>
    <details><summary>从 594 个词条中指定一个搭配元素</summary><p>可按中文、英文或关键词查找。主风格只选一种，每种辅助角色保留一个。</p><input id="recommendSearch" type="search" placeholder="如：木纹、王家卫、延时、negative"><select id="recommendItem" aria-label="选择词条"></select><button id="recommendAdd">加入当前方案</button></details>
    <div id="recommendPlan" hidden><h3 id="recommendTitle"></h3><div id="recommendBoard"></div><p id="recommendNotes"></p>
    <label for="recommendOutput">组合提示词</label><textarea id="recommendOutput" readonly></textarea>
    <div class="guide-actions"><button id="recommendCopy">复制组合提示词</button><button id="recommendApply">带入成图工作台</button></div></div>
    <p id="recommendStatus" role="status"></p>`;
  const guide=el("guide");guide.insertBefore(section,el("guidePurposes"));
  for(const u of uses)el("recommendUse").append(new Option(u.name,u.name));
  let offset=0, active=[], activeTitle="", plans=[];
  function context(){
    const brief=el("recommendBrief").value.trim();
    return {brief,use:uses.find(x=>x.name===el("recommendUse").value),moods:moodRules.filter(x=>x.test.test(brief))};
  }
  function score(item,ctx){
    let value=ctx.use.categories.includes(item.category)?4:0;
    if(ctx.use.preferred?.some(name=>item.zh.includes(name)))value+=18;
    if(ctx.use.seeds.test(item.text))value+=4;
    for(const mood of ctx.moods)if(mood.match.test(item.text))value+=8;
    const terms=ctx.brief.toLowerCase().match(/[a-z][a-z -]{2,}|[\u4e00-\u9fff]{2,}/g)||[];
    for(const term of terms)if(item.text.toLowerCase().includes(term))value+=10;
    if(ctx.brief.includes(item.zh))value+=25;
    if(item.category===12&&!/恐怖|暗黑|惊悚/.test(ctx.brief))value-=40;
    if(item.category===19)value-=3;
    return value;
  }
  function ranked(role,ctx){
    return catalog.filter(x=>x.role===role).map(x=>({x,value:score(x,ctx)}))
      .sort((a,b)=>b.value-a.value||a.x.category-b.x.category||a.x.id.localeCompare(b.x.id,undefined,{numeric:true})).map(x=>x.x);
  }
  function recommendations(){
    const ctx=context();
    if(!ctx.brief){el("recommendStatus").textContent="先写下画面内容和想要的感觉。";el("recommendBrief").focus();return}
    const bases=ranked("主风格",ctx);
    plans=Array.from({length:3},(_,i)=>{
      const base=bases[(offset+i)%bases.length];
      const parts=[base];
      for(const role of (ctx.use.roles||["构图","光线","色彩"])){
        const candidates=ranked(role,ctx).filter(x=>compatible(base,x));
        if(candidates.length)parts.push(candidates[0]);
      }
      if(ctx.use.name==="视频画面")parts.push(ranked("动态",ctx)[0]);
      return {title:base.zh+"方向",parts};
    });
    el("recommendOptions").replaceChildren();
    for(const plan of plans){
      const button=node("button",plan.parts.map(x=>x.zh).join(" ＋ "));
      button.onclick=()=>choose(plan);el("recommendOptions").append(button);
    }
    choose(plans[0]);el("recommendStatus").textContent="按用途、描述关键词与词条角色匹配；可以逐项替换。";
  }
  function compatible(base,item){
    const flat=[0,1,2,3,14].includes(base.category);
    if(flat&&item.role==="光线"&&/伦勃朗|蝴蝶|柔光箱|摄影棚/.test(item.zh))return false;
    if(/黑白|单色/.test(base.zh)&&item.role==="色彩"&&/霓虹|彩虹|高饱和|三原|互补/.test(item.zh))return false;
    return true;
  }
  const jobs={
    "主风格":"确定画面的整体表现方式",
    "构图":"安排主体位置与观看距离",
    "光线":"安排明暗和气氛",
    "色彩":"统一画面色调",
    "材质":"指定主体或物件的表面质感",
    "动态":"说明单个镜头的运动方式",
    "质量":"补充细节与清晰度要求",
    "负面":"说明需要避免的问题"
  };
  function choose(plan){active=[...plan.parts];activeTitle=plan.title;draw()}
  function draw(){
    const ctx=context(), notes=[];
    el("recommendPlan").hidden=false;
    el("recommendTitle").textContent=activeTitle;
    el("recommendBoard").replaceChildren();
    for(const item of active){
      const figure=node("figure"),image=node("img"),caption=node("figcaption");
      image.src=assetPath(item);image.alt=item.zh;image.loading="lazy";image.onclick=()=>window.zoom(item.id);
      caption.append(node("strong",item.role+" · "+item.zh),node("p",jobs[item.role]));
      const match=ctx.moods.filter(x=>x.match.test(item.text)).map(x=>x.name);
      caption.append(node("small",match.length?"匹配你的偏好："+match.join("、"):"按"+ctx.use.name+"用途搭配，可替换"));
      const remove=node("button","移除");remove.onclick=()=>{active=active.filter(x=>x.id!==item.id);draw()};
      caption.append(remove);figure.append(image,caption);el("recommendBoard").append(figure);
    }
    const bases=active.filter(x=>x.role==="主风格");
    if(active.some(x=>x.role==="动态")&&ctx.use.name!=="视频画面")notes.push("当前用途为静态图，动态词仅保留作参考。");
    if(!bases.length)notes.push("当前缺少主风格，可从全库添加。");
    if(bases[0]&&active.some(x=>!compatible(bases[0],x)))notes.push("部分配色或布光与主风格可能冲突，建议替换后再生成。");
    el("recommendNotes").textContent=notes.join(" ");
    const lines=["画面需求："+ctx.brief,ctx.use.task];
    for(const x of active){
      if(x.role==="动态"&&ctx.use.name!=="视频画面")continue;
      const line=x.role==="负面"?"避免出现："+x.kw:x.role+"采用"+x.zh+"，用于"+jobs[x.role]+"。参考关键词："+x.en+"，"+x.kw;
      lines.push(line);
    }
    lines.push("让辅助元素服务于主风格，保持主体和场景逻辑清楚。");
    el("recommendOutput").value=lines.join("\n");
  }
  function search(){
    const text=el("recommendSearch").value.trim().toLowerCase();
    const list=catalog.filter(x=>x.text.toLowerCase().includes(text));
    el("recommendItem").replaceChildren(...list.map(x=>new Option(x.role+" · "+x.zh+" / "+x.en,x.id)));
  }
  el("recommendRun").onclick=()=>{offset=0;recommendations()};
  el("recommendMore").onclick=()=>{offset+=3;recommendations()};
  el("recommendSearch").oninput=search;
  el("recommendUse").onchange=()=>{if(active.length)recommendations()};
  el("recommendBrief").oninput=()=>{if(active.length)draw()};
  el("recommendAdd").onclick=()=>{
    const item=catalog.find(x=>x.id===el("recommendItem").value);if(!item)return;
    if(!context().brief){el("recommendStatus").textContent="请先填写需求。";return}
    active=active.filter(x=>x.role!==item.role);active.push(item);activeTitle="自选组合";draw();
  };
  el("recommendCopy").onclick=()=>copy(el("recommendOutput").value);
  el("recommendApply").onclick=()=>{
    picked=active.map(x=>x.id);render();build();
    el("projectScenes").value=context().brief;
    el("projectRules").value=context().use.task;
    el("projectMode").value=context().use.name==="视频画面"?"video":"plain";
    el("projectOpen").click();
    el("fusionPrompt").value=el("recommendOutput").value;
  };
  search();
  window.styleRecommendationCatalog=catalog;
})();
