(() => {
  const styles = [
    ["胶片","有年代感","温暖的胶片色彩，轻微颗粒，柔和高光，保留生活化的真实质感","温暖 复古 怀旧 生活","封面 配图 商品"],
    ["水彩","轻盈温柔","透明水彩晕染，柔和边缘，纸张肌理和自然留白","温柔 清新 文艺","配图 海报 头像"],
    ["水墨","东方意境","水墨浓淡层次，简练笔触，虚实相生，适度留白","国风 中式 宁静","海报 配图"],
    ["电影感","有故事感","有方向的电影式布光，前后景层次，克制调色，突出主体情绪","电影 故事 情绪","封面 配图"],
    ["极简海报","简洁醒目","极简海报构图，明确的单一视觉中心，精简背景，清楚的形状层级","干净 简单 极简","海报 封面 商品"],
    ["北欧","自然舒服","自然漫射光，浅木色与暖白色，低饱和配色，舒适朴素的空间","自然 温暖 家居","商品 配图"],
    ["黑白","冷静有力","黑白灰影调，清楚的明暗层次，突出主体轮廓与纹理","黑白 冷峻 纪实","头像 封面"],
    ["像素艺术","复古游戏感","清晰可见的像素块，有限色板，简洁轮廓，复古游戏视觉","游戏 像素 可爱","头像 配图"],
    ["波普艺术","大胆热闹","鲜明的高饱和色块，粗线条，强烈对比，平面印刷感","热闹 活泼 彩色","海报 头像"],
    ["剪纸","手工层次","纸张剪裁轮廓，层叠纸艺结构，清楚的边缘与柔和投影","手工 纸艺 国风","海报 配图"],
    ["赛博朋克","未来霓虹","青蓝和洋红霓虹照明，未来城市细节，夜景反光和空间纵深","科技 未来 酷炫","头像 封面"],
    ["黏土","可爱立体","圆润的黏土造型，细微手作纹理，柔和棚拍光，简洁背景","可爱 萌 立体","头像 商品"]
  ];
  const curated = styles.map(([name,label,description,tags,uses]) => {
    const item = ALL.find(x => x.zh===name) || ALL.find(x => x.zh.includes(name));
    return item && {...item,label,description,tags,uses};
  }).filter(Boolean);
  const findStyle = id => curated.find(x=>x.id===id) || (() => {
    const item=byId(id);
    return item && {...item,label:item.zh,description:"采用"+item.zh+"的视觉表现，保持主体明确，协调画面的构图、光线和色彩。",tags:"",uses:""};
  })();
  const node=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
  const q=id=>document.getElementById(id);
  const additionalUses={"信息图":{"task":"将用户提供的信息组织为标题、分组和图标，按阅读顺序建立清楚层级；保留准确的文字与数据，为复杂标签预留后期排版空间。","ratio":"3:4"},"数据图表":{"task":"依据用户提供的数据选择合适的柱状图、折线图或对比结构，明确单位、图例和标注，保持比例一致；缺失的数据用待填位置表示。","ratio":"16:9"},"知识卡片":{"task":"围绕一个知识点组织标题、关键结论和少量例子，模块清楚、留白适度，保证手机阅读时的信息层级。","ratio":"3:4"},"演示文稿配图":{"task":"为一页演示文稿表达一个核心观点，画面简洁、焦点明确，与文字区合理分配空间，适合横向屏幕展示。","ratio":"16:9"},"活动邀请函":{"task":"围绕活动主题营造气氛，明确主标题、时间、地点与报名信息的位置，留出可编辑文字区，装饰与正文层级清楚。","ratio":"3:4"}};
  const purposeNames=["封面","海报","配图","商品","头像",...Object.keys(additionalUses)];
  const purposeSamples={
    "封面":["cover",["14-21","14-22","4-3"],["电影封面","杂志封面","纪实封面"]],
    "海报":["poster",["14-1","14-12","14-10"],["极简海报","复古展览海报","实验排版海报"]],
    "配图":["article",["2-20","2-24","2-18"],["故事配图","概念配图","扁平配图"]],
    "商品":["product",["4-8","4-9","4-12"],["产品主图","商业广告图","商品细节图"]],
    "头像":["avatar",["4-0","2-11","8-10"],["摄影头像","Q版头像","手办头像"]],
    "信息图":["info",["14-24","14-4","14-8"],["步骤流程","图标分组","模块解说"]],
    "数据图表":["chart",["14-0","17-14","17-20"],["柱状比较","折线趋势","堆叠构成"]],
    "知识卡片":["knowledge",["14-25","2-21","14-9"],["图标速记","线稿拆解","重点提炼"]],
    "演示文稿配图":["slide",["8-8","14-32","14-30"],["立体概念","科学解释","结构演示"]],
    "活动邀请函":["invite",["4-21","14-28","14-17"],["照片邀请函","花纹邀请函","柔和渐变邀请函"]]
  };
  const extraStyles = {
  "封面": [
    "4-24",
    "4-6",
    "5-28",
    "13-13",
    "17-10"
  ],
  "海报": [
    "14-14",
    "14-20",
    "1-13",
    "2-28",
    "14-3"
  ],
  "配图": [
    "1-0",
    "2-8",
    "2-23",
    "4-5",
    "8-9"
  ],
  "商品": [
    "8-15",
    "6-10",
    "13-6",
    "16-13",
    "20-9"
  ],
  "头像": [
    "2-13",
    "8-14",
    "4-31",
    "2-30",
    "6-4"
  ],
  "信息图": [
    "14-25",
    "14-33",
    "14-31",
    "2-18",
    "5-32"
  ],
  "数据图表": [
    "14-24",
    "14-1",
    "17-0",
    "17-16",
    "17-18"
  ],
  "知识卡片": [
    "14-8",
    "2-20",
    "14-26",
    "14-4",
    "17-5"
  ],
  "演示文稿配图": [
    "14-0",
    "5-25",
    "8-23",
    "2-23",
    "17-3"
  ],
  "活动邀请函": [
    "1-1",
    "1-9",
    "13-15",
    "16-24",
    "14-16"
  ]
};
  let purpose="封面";
  function samplesFor(use){
    const [slug,ids,labels]=purposeSamples[use];
    const examples=ids.map((id,index)=>({...findStyle(id),label:labels[index],sample:"purpose-samples/"+slug+"-"+id+".jpg"}));
    return [...examples,...extraStyles[use].map(findStyle)];
  }
  let selected=samplesFor(purpose)[0];
  const shell=node("section");shell.id="guide";
  shell.innerHTML=`
    <div class="guide-top"><strong>视觉风格工作台</strong><button id="guideLibrary">浏览全部风格</button></div>
    <div class="guide-hero"><h1>喜欢这种感觉？<br>用它画你的内容。</h1><p>看图选方向，写下想画什么，带走一条完整的中文提示词。</p></div>
    <div id="guidePurposes" class="guide-purposes" aria-label="图片用途"></div>
    <label for="guideSearch">想要什么感觉？</label><input id="guideSearch" type="search" placeholder="试试：温柔、复古、科技、可爱">
    <div id="guideGrid" class="guide-grid"></div><p id="guideEmpty" hidden>暂时没有匹配的精选方向，可换个词或浏览全部风格。</p>
    <section id="guideEditor" class="guide-editor">
      <figure><img id="guideImage" alt=""><figcaption id="guideWhy"></figcaption><button id="guideZoom">放大风格原图</button><button id="guideLayoutSample" hidden>查看用途版式示意</button></figure>
      <div><h2 id="guideSelected"></h2><label for="guideSubject">你想画什么？</label><textarea id="guideSubject" maxlength="1500" placeholder="例如：雨天街角的一家咖啡店，门口摆着秋季新品"></textarea>
      <div id="guideAdjustments" class="guide-adjustments"></div>
      <label for="guideRatio">画面比例</label><select id="guideRatio"><option>16:9</option><option>3:4</option><option>1:1</option><option>9:16</option></select>
      <label for="guidePrompt">完整中文提示词</label><textarea id="guidePrompt" readonly></textarea>
      <div class="guide-actions"><button id="guideCopy">复制提示词</button><button id="guideGenerate">去生成与查看成图</button><button id="guideSave">保存这套风格</button></div><p id="guideStatus" role="status"></p>
      <details><summary>参考图与提示词说明</summary><p>上图是原风格库参考图。带有「查看用途版式示意」的条目也可以单独查看排版示意。更换主题后的画面需要重新生成。下面保留该卡片的英文风格词，便于在不同工具中使用。</p><p id="guideKeywords"></p></details>
      </div>
    </section><div id="guideSaved" class="guide-actions"></div>`;
  document.body.insertBefore(shell,document.body.firstChild);
  const back=node("button","看图写提示词");back.id="guideBack";
  document.querySelector("header .bar").prepend(back);
  const showGuide=()=>{document.body.classList.add("guided");window.scrollTo(0,0)};
  q("guideLibrary").onclick=()=>document.body.classList.remove("guided");
  back.onclick=showGuide;
  function update(){
    const subject=q("guideSubject").value.trim();
    if(!subject){q("guidePrompt").value="";return}
    const adjustments=[...q("guideAdjustments").querySelectorAll("input:checked")].map(x=>x.value);
    q("guidePrompt").value=[
      "制作一张用于"+purpose+"的图片，画面主体为"+subject+"。",
      selected.description,
      additionalUses[purpose]?.task||"",
      ...adjustments,
      "画面比例为"+q("guideRatio").value+"，主体结构自然，细节与场景逻辑一致。"
    ].filter(Boolean).join("\n");
  }
  function select(style,scroll=false){
    selected=style;
    q("guideImage").src=assetPath(style);q("guideImage").alt=style.zh+"参考图";
    q("guideWhy").textContent=style.description;q("guideSelected").textContent="用「"+style.zh+"」画你的内容";
    q("guideKeywords").textContent=full(style);
    q("guideLayoutSample").hidden=!style.sample;
    q("guideStatus").textContent="";
    for(const button of q("guideGrid").children)button.setAttribute("aria-pressed",String(button.dataset.id===style.id));
    update();
    if(scroll)q("guideEditor").scrollIntoView({behavior:"smooth"});
  }
  function cards(){
    const search=q("guideSearch").value.trim().toLowerCase();
    const items=samplesFor(purpose).filter(x=>(x.zh+x.label+x.tags+x.en+x.description).toLowerCase().includes(search));
    q("guideGrid").replaceChildren();
    for(const item of items){
      const button=node("button");button.className="guide-card";button.dataset.id=item.id;
      button.setAttribute("aria-pressed",String(item.id===selected.id));
      const img=node("img");img.src=assetPath(item);img.alt=item.zh;img.loading="lazy";
      const label=node("span",item.label),small=node("small",item.zh);label.append(small);
      button.append(img,label);button.onclick=()=>select(item,true);q("guideGrid").append(button);
    }
    q("guideEmpty").hidden=!!items.length;
  }
  for(const use of purposeNames){
    const button=node("button",use);button.setAttribute("aria-pressed",String(use===purpose));
    button.onclick=()=>{purpose=use;for(const b of q("guidePurposes").children)b.setAttribute("aria-pressed",String(b===button));q("guideRatio").value=additionalUses[use]?.ratio||(use==="头像"?"1:1":use==="海报"?"3:4":"16:9");q("guideSearch").value="";cards();select(samplesFor(use)[0])};
    q("guidePurposes").append(button);
  }
  for(const [label,value] of [
    ["更温暖","用柔和暖光营造温暖氛围，保持自然肤色。"],
    ["背景简单","简化背景陈设，减少干扰主体的细节。"],
    ["主体突出","用构图和明暗对比突出主体。"],
    ["留位置写字","右侧三分之一保留简洁空间，方便后期添加标题，画面内不生成文字。"]
  ]){
    const wrapper=node("label"),input=node("input");input.type="checkbox";input.value=value;input.onchange=update;wrapper.append(input,document.createTextNode(label));q("guideAdjustments").append(wrapper);
  }
  q("guideSearch").oninput=cards;q("guideSubject").oninput=update;q("guideRatio").onchange=update;
  q("guideZoom").onclick=()=>window.zoom(selected.id);
  q("guideLayoutSample").onclick=()=>{
    if(!selected.sample)return;
    window.zoom(selected.id);
    const lightbox=document.querySelector("#lb");
    lightbox.querySelector("img").src=selected.sample;
    lightbox.querySelector("p").textContent=purpose+"版式示意 · "+selected.label;
  };
  q("guideCopy").onclick=()=>{if(!q("guidePrompt").value){q("guideStatus").textContent="先写下你想画的内容。";q("guideSubject").focus();return}copy(q("guidePrompt").value)};
  q("guideGenerate").onclick=()=>{
    if(!q("guidePrompt").value){q("guideStatus").textContent="先写下你想画的内容。";return}
    picked=[selected.id];render();build();
    q("projectScenes").value=q("guideSubject").value.trim();
    q("projectRules").value=selected.description;
    q("projectOpen").click();
    q("fusionPrompt").value=q("guidePrompt").value;
  };
  let saved=[];
  try{saved=JSON.parse(localStorage.getItem("guidedStylesV1")||"[]").filter(x=>findStyle(x.id)).slice(0,20)}catch{}
  function renderSaved(){
    q("guideSaved").replaceChildren();
    if(saved.length)q("guideSaved").append(node("span","已保存的方案"));
    for(const entry of saved){
      const button=node("button",findStyle(entry.id).zh+" · "+(entry.subject||"待填主题").slice(0,16));
      button.onclick=()=>{
        purpose=purposeNames.includes(entry.purpose)?entry.purpose:"封面";
        for(const b of q("guidePurposes").children)b.setAttribute("aria-pressed",String(b.textContent===purpose));
        q("guideSubject").value=entry.subject||"";q("guideRatio").value=entry.ratio||"16:9";
        for(const input of q("guideAdjustments").querySelectorAll("input"))input.checked=(entry.adjustments||[]).includes(input.value);
        cards();select(samplesFor(purpose).find(x=>x.id===entry.id)||findStyle(entry.id),true);
      };q("guideSaved").append(button);
    }
  }
  q("guideSave").onclick=()=>{
    const entry={id:selected.id,subject:q("guideSubject").value,purpose,ratio:q("guideRatio").value,adjustments:[...q("guideAdjustments").querySelectorAll("input:checked")].map(x=>x.value)};
    saved=[entry,...saved.filter(x=>x.id!==entry.id||x.subject!==entry.subject)].slice(0,20);
    try{localStorage.setItem("guidedStylesV1",JSON.stringify(saved));renderSaved();q("guideStatus").textContent="已保存到当前浏览器。"}catch{q("guideStatus").textContent="浏览器未能保存，请先复制提示词。"}
  };
  window.useLibraryStyle=id=>{const item=findStyle(id);if(!item)return;showGuide();select(item,true)};
  const originalRender=render;
  render=function(){
    originalRender();
    for(const card of document.querySelectorAll("#main .card")){
      const image=card.querySelector("img");
      const id=image?.getAttribute("src")?.match(/thumbs\/(\d+-\d+)\./)?.[1];
      const x=id&&byId(id);
      if(!x||isMotion(x)||x.cat.startsWith("负面")||x.cat.startsWith("质量"))continue;
      const b=node("button","用这个风格画我的内容");b.onclick=()=>window.useLibraryStyle(id);card.querySelector(".ops").append(b);
    }
  };
  render();cards();select(selected);renderSaved();showGuide();
})();
