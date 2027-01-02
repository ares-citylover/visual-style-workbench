/* 本地视觉风格工作台。保留原 DATA 编号及旧版存储。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const h = (tag, text, cls) => { const e=document.createElement(tag); if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e; };
  const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const uid=()=>crypto.randomUUID?.() || Date.now().toString(36)+Math.random().toString(36).slice(2);
  const key='styleAtelierProjectsV2', brandKey='styleAtelierBrandsV2';
  const roles=['主风格','构图','光线','色彩','材质'];
  const categoryRole=i=>({5:'构图',6:'光线',16:'材质',17:'色彩',18:'动态',20:'质量',21:'负面'})[i]||'主风格';
  const catalog=ALL.map(x=>({...x,role:categoryRole(Number(x.id.split('-')[0]))}));
  const recipes=[
    {id:'editorial',use:'内容封面',title:'把观点放进故事里',desc:'纪实影像 × 窗光。为公众号和专栏留出清楚的标题区。',ids:['4-3','5-25','6-12','17-8'],ratio:'16:9',layout:'主体靠左，右侧三分之一保留简洁的标题空间。',example:'打烊后的咖啡店，店主在窗边核对一天的收支',scenes:['封面：店主在窗边核对一天的收支','正文：特写账本、零钱和桌上的咖啡','收尾：清晨重新打开的店门']},
    {id:'product',use:'商品展示',title:'让质感成为卖点',desc:'商业产品摄影。主图、细节、使用场景保持同一视觉。',ids:['4-8','5-2','6-10','17-6'],ratio:'1:1',layout:'商品完整清晰，保持真实比例，背景简洁，避免虚构标签和功效。',example:'一瓶琥珀色玻璃包装的香氛，米白背景与自然石材',scenes:['主图：商品正面，完整外形','细节：瓶盖和包装材质特写','场景：商品放在日常使用的桌面']},
    {id:'poster',use:'活动海报',title:'一个画面，讲清重点',desc:'极简平面设计。给标题、时间和地点留出排版空间。',ids:['14-1','5-25','17-12'],ratio:'3:4',layout:'一个视觉中心，顶部留主标题，底部留时间地点；正文由后期排版。',example:'周末城市旧书市集，以一本翻开的书作为视觉中心',scenes:['主海报：翻开的书与城市剪影','预热图：书页局部和日期留白','提醒图：一摞书和底部报名区']},
    {id:'knowledge',use:'知识卡片',title:'把知识变成一组图',desc:'线稿插画与分组版式。适合拆解概念、清单和步骤。',ids:['2-21','5-32','17-14'],ratio:'3:4',layout:'每张只表达一个知识点，清楚划分标题、图示和注释区；准确文字后期排版。',example:'用家庭厨房里的水桶和水管解释现金流',scenes:['概念：水桶表示现金储备','机制：进水和出水表示收入和支出','行动：检查漏水的位置']},
    {id:'infographic',use:'信息图',title:'让关系一眼看懂',desc:'信息可视化。强调阅读顺序、层级与来源。',ids:['14-24','5-32','17-14'],ratio:'3:4',layout:'按阅读顺序分为三个模块，图标风格统一；数据比例、单位和来源以用户原始资料为准，缺失项标为待补。',example:'一杯咖啡从种植到端上桌的三个主要环节',scenes:['种植：咖啡树与采摘','加工：烘焙与包装','消费：咖啡店与一杯咖啡']},
    {id:'chart',use:'数据图表',title:'让数据表达结论',desc:'瑞士平面设计。适合报告与对比，准确数据另行排版。',ids:['14-0','17-14'],ratio:'16:9',layout:'预留标题、坐标轴、单位、图例和来源；不得补造数值。图表应以真实数据在可编辑工具中绘制，生图只做视觉背景。',example:'比较三个销售渠道，留出并列柱状图区域',scenes:['总览：三个渠道并列对比的空白结构','趋势：横向时间轴和折线图留白','结论：重点指标强调区']},
    {id:'article',use:'文章配图',title:'用场景替文章说话',desc:'概念插画。让抽象话题有具体的视觉比喻。',ids:['2-23','5-25','17-8'],ratio:'16:9',layout:'围绕一个视觉比喻构图，减少装饰和画内文字，保持一图一意。',example:'一位创业者在两条不同宽度的桥之间做选择',scenes:['问题：站在分叉路口的创业者','机制：不同宽度的桥承载不同重量','转机：找到稳固的落脚点']},
    {id:'avatar',use:'角色头像',title:'把角色做成长期资产',desc:'Q 版角色。头像、表情、动作沿用相同外形设定。',ids:['2-11','6-10','17-5'],ratio:'1:1',layout:'角色居中，轮廓清楚，发型、服装和配饰固定；适合小尺寸识别。',example:'戴圆眼镜的原创小狐狸，穿绿色工作围裙',scenes:['头像：正面微笑','表情：认真思考','动作：拿着笔记本介绍内容']},
    {id:'space',use:'空间提案',title:'让空间有统一气质',desc:'自然家居与材质。主视角、局部、氛围协调成套。',ids:['13-12','6-12','16-13','17-8'],ratio:'16:9',layout:'空间尺度合理，保留通行区域，同一系列沿用材料与光源方向。',example:'小型独立书店，浅木书架、暖白墙面和窗边座位',scenes:['全景：入口看向阅读区','细节：书架、台灯和桌面','氛围：午后窗边阅读角']},
    {id:'oriental',use:'东方视觉',title:'让东方意境更克制',desc:'水墨与留白。适合节气、文化主题和品牌视觉。',ids:['1-0','5-25','17-14'],ratio:'3:4',layout:'疏密有致，留出题签位置；服饰和器物如涉及具体历史时期需核实形制。',example:'秋日山间的茶席，远山、竹影与一壶热茶',scenes:['主视觉：山间茶席与远山','细节：茶盏和竹影','留白：一枝秋叶与淡墨山形']},
    {id:'slides',use:'演示配图',title:'每页只说一个观点',desc:'等距立体视觉。用于方案、产品介绍和课程。',ids:['8-8','5-25','17-16'],ratio:'16:9',layout:'左侧视觉概念，右侧文字区，少量元素，系列保持同一视角和色板。',example:'用三块逐层搭建的积木表示产品成长',scenes:['起点：单一基础积木','机制：三层协作结构','结果：完整而稳固的模块系统']},
    {id:'invite',use:'邀请函',title:'把相聚的气氛做好',desc:'柔和渐变与装饰边框。为正式信息留下清楚位置。',ids:['14-17','5-25','17-4'],ratio:'3:4',layout:'主标题居上，中央为视觉装饰，底部留时间、地址和报名区。',example:'冬日小型读书会，温暖灯光与纸张装饰',scenes:['邀请：一张打开的书桌','流程：纸张与时间线的留白版式','致谢：书页与一盏暖灯']}
  ];
  // 按实际用途整理原库候选，不作模型审美评分。全库模式保留自由选择。
  const purposeCandidates={"editorial":{"主风格":["4-3","14-21","14-22","4-24","4-6","13-13","4-2","4-5","2-23","3-26","14-15","2-28"],"构图":["5-25","5-21","5-18","5-5"],"光线":["6-12","6-4","6-10"],"色彩":["17-8","17-1","17-3"],"材质":["16-16","16-13","16-17"]},"product":{"主风格":["4-8","4-9","4-12","8-15","13-6","4-7","8-18","8-17","8-2","13-26","4-24","8-4"],"构图":["5-2","5-5","5-7","5-22"],"光线":["6-10","6-27","6-12"],"色彩":["17-6","17-0","17-3"],"材质":["16-0","16-3","16-13","16-18","16-21"]},"poster":{"主风格":["14-1","14-12","14-10","14-14","14-20","1-13","2-28","14-3","14-9","14-15","0-11","3-24"],"构图":["5-25","5-22","5-21","5-32"],"光线":["6-10","6-12"],"色彩":["17-12","17-0","17-2"],"材质":["16-16","16-17","16-24"]},"knowledge":{"主风格":["2-21","14-25","14-8","14-9","2-20","14-26","14-4","2-18","3-34","3-10","14-32","8-8"],"构图":["5-32","5-25","5-22","5-31"],"光线":["6-10","6-12"],"色彩":["17-14","17-5","17-3"],"材质":["16-16","16-13","16-18"]},"infographic":{"主风格":["14-24","14-4","14-8","14-25","14-33","14-31","2-18","14-30","14-32","8-8","2-21","14-0"],"构图":["5-32","5-31","5-25","5-22"],"光线":["6-10","6-12"],"色彩":["17-14","17-0","17-16"],"材质":["16-16","16-13","16-3"]},"chart":{"主风格":["14-0","14-24","14-1","14-30","14-8","14-33","14-4","14-25","14-32","8-23","14-31","2-21"],"构图":["5-32","5-25","5-22","5-21"],"光线":["6-10","6-12"],"色彩":["17-14","17-0","17-1"],"材质":["16-16","16-3","16-15"]},"article":{"主风格":["2-23","2-20","2-24","2-18","1-0","2-8","4-5","8-9","3-2","3-26","3-12","2-21"],"构图":["5-25","5-21","5-18","5-5"],"光线":["6-12","6-10","6-4"],"色彩":["17-8","17-4","17-3"],"材质":["16-16","16-17","16-13"]},"avatar":{"主风格":["2-11","4-0","8-10","8-5","8-14","4-31","2-30","2-17","8-28","3-9","3-10","2-21"],"构图":["5-5","5-22","5-18","5-2"],"光线":["6-10","6-4","6-27"],"色彩":["17-5","17-4","17-16"],"材质":["16-18","16-10","16-11"]},"space":{"主风格":["13-12","15-1","15-3","15-13","15-7","15-8","13-11","13-6","13-15","15-12","15-15","4-10"],"构图":["5-2","5-21","5-25","5-7"],"光线":["6-12","6-10","6-27"],"色彩":["17-8","17-6","17-4"],"材质":["16-13","16-15","16-0","16-18","16-12"]},"oriental":{"主风格":["1-0","1-1","1-2","1-3","1-4","1-6","1-9","1-11","1-14","3-13","15-8","13-15"],"构图":["5-25","5-21","5-32","5-22"],"光线":["6-12","6-10"],"色彩":["17-22","17-14","17-8"],"材质":["16-16","16-17","16-20","16-18","16-24"]},"slides":{"主风格":["8-8","14-32","14-30","14-0","8-23","2-23","14-4","14-8","8-7","8-6","14-31","2-18"],"构图":["5-31","5-25","5-32","5-22"],"光线":["6-10","6-27"],"色彩":["17-16","17-14","17-3"],"材质":["16-3","16-15","16-13"]},"invite":{"主风格":["14-17","14-28","1-1","1-9","13-15","14-16","0-11","3-2","3-27","14-1","14-12","1-3"],"构图":["5-25","5-22","5-21","5-9"],"光线":["6-10","6-12"],"色彩":["17-4","17-5","17-8"],"材质":["16-16","16-10","16-24","16-22"]}};
  // 编号是永久引用；不存在的项不会悄悄替换成别的风格。
  for(const r of recipes)r.ids=r.ids.filter(id=>byId(id));
  function blank(){return {id:uid(),name:'未命名项目',template:'editorial',use:'内容封面',ratio:'16:9',model:'plain',slots:{},brand:{name:'',colors:'',rules:''},delivery:{client:'',scope:'',revisions:'',usage:''},layout:'',avoid:'',scenes:'',overrides:{},updated:new Date().toISOString()};}
  function clean(raw){
    if(!raw || typeof raw!=='object')throw Error('无法识别方案');
    const p=blank(),s=(x,n=2000)=>typeof x==='string'?x.slice(0,n):'';
    p.id=s(raw.id,100)||p.id;p.name=s(raw.name,100)||p.name;
    p.template=recipes.some(x=>x.id===raw.template)?raw.template:'editorial';
    p.use=recipes.find(x=>x.id===p.template).use;
    p.ratio=['16:9','3:4','1:1','9:16','3:2','2:3'].includes(raw.ratio)?raw.ratio:'16:9';
    p.model=['plain','mj','sd'].includes(raw.model)?raw.model:'plain';
    for(const r of roles){const id=raw.slots?.[r];if(catalog.some(x=>x.id===id&&x.role===r))p.slots[r]=id;}
    p.brand={name:s(raw.brand?.name,100),colors:s(raw.brand?.colors,200),rules:s(raw.brand?.rules)};
    p.delivery={client:s(raw.delivery?.client,100),scope:s(raw.delivery?.scope,1000),revisions:s(raw.delivery?.revisions,200),usage:s(raw.delivery?.usage,1000)};
    p.layout=s(raw.layout);p.avoid=s(raw.avoid,500);p.scenes=s(raw.scenes,6000);
    for(const [k,v] of Object.entries(raw.overrides||{}).slice(0,30)){if(/^\d+$/.test(k)&&typeof v==='string')p.overrides[k]=v.slice(0,10000);}
    p.updated=s(raw.updated,50)||p.updated;return p;
  }
  let projects=[],brands=[];
  try{projects=JSON.parse(localStorage.getItem(key)||'[]').slice(0,50).map(clean);}catch{}
  try{brands=JSON.parse(localStorage.getItem(brandKey)||'[]').slice(0,20).filter(x=>x&&typeof x.name==='string').map(x=>({name:x.name.slice(0,100),colors:String(x.colors||'').slice(0,200),rules:String(x.rules||'').slice(0,2000)}));}catch{}
  let current=projects[0]?clean(projects[0]):blank(),route='create',activeRole='主风格',page=0,taskFilter='',favOnly=false,candidateMode='purpose',archiveFilter='all';
  let imageRecords=[],imagesReadable=true,db,apiReady=false,apiModel='',busy=false,saveTimer;
  let zipBusy=false;const reviewSaveJobs=new Set(),failedReviewIds=new Set();
  let archiveReview='all',missingCopyToken=0;
  const reviewLabels={all:'全部状态',pending:'待审',changes:'需修改',approved:'可交付'};
  const reviewState=r=>['pending','changes','approved'].includes(r.review)?r.review:'pending';
  // 临时比较篮独立于项目和收藏；仅保留原库永久编号，不改写用户存储。
  let compareIds=[];
  let resultCompareIds=[]; // 成图对照独立于参考图，不写入用户档案。
  let exportingResultCompare=false;
  const shell=h('div');shell.id='atelier';shell.innerHTML=`
    <header class="at-header"><a class="at-logo" href="#create" aria-label="瑞视觉风格工作台首页"><span class="at-mark">瑞</span><span>瑞视觉风格工作台<small>RUI VISUAL / STYLE ATELIER</small></span></a><nav class="at-nav" aria-label="工作台导航"><button data-route="create">创作台</button><button data-route="projects">方案库 <span id="atProjectCount">0</span></button><button data-route="archive">成图档案</button><button data-route="help">使用与交付</button></nav><button id="atLegacy">原版工具 ↗</button></header>
    <section id="atCreate" class="at-page">
      <div class="at-hero"><div><p class="at-kicker">从视觉参考，到成套作品</p><h1>好风格，要能用在<br><em>你的下一件作品里。</em></h1><p class="at-intro">594 个风格词条，按用途选、按角色搭配。把品牌要求和系列场景一起留下，下次继续用。</p><div class="at-hero-actions"><button class="at-primary" id="atStart">开始一个项目 ↘</button><button id="atBrowse">浏览风格库</button></div></div><div class="at-contact" aria-label="原库风格参考"><img src="thumbs/4-3.jpg" alt="纪实摄影风格参考"><img src="thumbs/2-21.jpg" alt="线稿风格参考"><img src="thumbs/14-1.jpg" alt="极简海报风格参考"><span>原库参考图 · 切换用途，寻找不同方向</span></div></div>
      <section class="at-recipes"><div class="at-heading"><div><p class="at-kicker">01 / 从用途开始</p><h2>这一组图，要完成什么？</h2></div><label class="at-inline">筛选用途<select id="atTaskFilter"><option value="">全部用途 · 12 个</option></select></label></div><div id="atTemplates" class="at-template-grid"></div></section>
      <section id="atDesk" class="at-desk"><div class="at-library"><div class="at-heading"><div><p class="at-kicker">02 / 选视觉方向</p><h2>一个主风格，几项好搭配。</h2></div><span id="atCatalogCount" class="at-muted"></span></div><div id="atSlots" class="at-slots"></div><div class="at-filter"><input id="atSearch" type="search" placeholder="搜中文、英文、关键词" aria-label="搜索风格"><select id="atCategory" aria-label="风格分类"><option value="">全部分类</option></select><button id="atFav" aria-pressed="false">☆ 收藏</button></div><div class="at-candidate-mode"><label for="atCandidateMode">候选范围</label><select id="atCandidateMode"><option value="purpose">按用途推荐</option><option value="all">全部候选</option></select></div><p class="at-muted" id="atRoleNote"></p><section class="at-compare-bar" aria-label="参考图对比"><div class="at-compare-tools"><strong id="atCompareCount" role="status">参考图对比 · 0 / 3</strong><div><button id="atCompareOpen" disabled>并排对比</button><button id="atCompareClear" disabled>清空</button></div></div><p class="at-muted">卡片点“加入对比”，选 2～3 张看差别。跨搜索、翻页保留，刷新后清空。</p><div id="atComparePicks" class="at-compare-picks"></div></section><div id="atStyleGrid" class="at-style-grid"></div><div class="at-pager"><button id="atPrev">← 上一页</button><span id="atPageNum"></span><button id="atNext">下一页 →</button></div></div>
      <aside class="at-editor"><div class="at-heading"><div><p class="at-kicker">03 / 制作一套作品</p><h2>项目简报</h2></div><span class="at-save-state" id="atSaveState" role="status"></span></div><label for="atName">项目名称</label><input id="atName" maxlength="100" placeholder="给这套作品起个名字"><div class="at-two"><div><label for="atRatio">画幅</label><select id="atRatio"><option>16:9</option><option>3:4</option><option>1:1</option><option>9:16</option><option>3:2</option><option>2:3</option></select></div><div><label for="atModel">提示词格式</label><select id="atModel"><option value="plain">通用中文 / 即梦 / GPT</option><option value="mj">Midjourney</option><option value="sd">SD / Flux</option></select></div></div>
      <details id="atBrandDetails"><summary>品牌与系列固定要求 <span id="atBrandTag">未设置</span></summary><label for="atBrandPreset">套用品牌</label><select id="atBrandPreset"><option value="">选择已存品牌</option></select><label for="atBrandName">品牌 / 角色名</label><input id="atBrandName" maxlength="100" placeholder="只在需要时填写"><label for="atColors">固定配色</label><input id="atColors" maxlength="200" placeholder="如：墨绿 #254F44、米白 #F3EEDF"><label for="atBrandRules">固定外形、字体与禁用元素</label><textarea id="atBrandRules" maxlength="2000" placeholder="如：同一原创角色、深绿围裙；中文标题后期统一排版"></textarea><button id="atSaveBrand">保存为可复用品牌</button></details>
      <details><summary>交付约定 <small>对客户交付时填写</small></summary><label for="atClient">客户 / 项目归属</label><input id="atClient" maxlength="100" placeholder="如：某品牌冬季内容计划"><label for="atScope">交付内容与规格</label><textarea id="atScope" maxlength="1000" placeholder="如：封面 1 张、正文图 4 张；最终 PNG，长边 2000px；准确文字后期排版"></textarea><label for="atRevisions">修改轮次与时间</label><input id="atRevisions" maxlength="200" placeholder="如：初稿确认后 2 轮修改，12 月 15 日交付"><label for="atUsage">使用范围与素材约定</label><textarea id="atUsage" maxlength="1000" placeholder="如：用于品牌公众号；客户提供产品图与商标，并确认可用范围"></textarea></details><label for="atLayout">构图与文字要求</label><textarea id="atLayout" maxlength="2000"></textarea><label for="atScenes">场景清单 <small>每行一张，最多 30 张</small></label><textarea id="atScenes" maxlength="6000" placeholder="封面：……&#10;正文：……&#10;收尾：……"></textarea><label for="atAvoid">避免出现</label><input id="atAvoid" maxlength="500" placeholder="如：多余文字、重复人物、错误标签"><div class="at-prompt-header"><label for="atScenePick">当前场景</label><select id="atScenePick"></select></div><label for="atPrompt">可直接使用的提示词 <small id="atPromptMode"></small></label><textarea id="atPrompt" maxlength="10000"></textarea><button class="at-text-button" id="atResetPrompt">恢复当前场景的自动提示词</button><p class="at-muted" id="atChecks" role="status"></p><div class="at-actions"><button class="at-primary" id="atCopy">复制当前提示词</button><button id="atCopySeries">复制整套</button><button id="atCopyMissingScenes" disabled aria-describedby="atSceneCoverage" title="仅复制当前项目暂无归档图片的场景稿；保留原编号和手动修改">复制缺图场景稿</button><button id="atSaveProject">保存方案</button></div><p id="atMissingCopyStatus" class="at-muted" role="status"></p><textarea id="atMissingCopyFallback" class="at-record-prompt-fallback" hidden readonly rows="8" aria-label="缺图场景稿全文，可手动复制"></textarea><div class="at-generation"><div class="at-heading"><strong>生成或导入成图</strong><span id="atApiBadge" class="at-muted">检查服务中</span></div><p id="atApiStatus" class="at-muted" role="status"></p><label for="atGenSize">API 出图尺寸 <small>独立于提示词画幅</small></label><select id="atGenSize"><option value="1536x1024">1536 × 1024 · 横版 3:2</option><option value="1024x1024">1024 × 1024 · 方形</option><option value="1024x1536">1024 × 1536 · 竖版 2:3</option></select><label for="atExternalPrompt">外部图片的实际提示词 <small>导入前选填，不填则标为未记录</small></label><textarea id="atExternalPrompt" maxlength="10000" placeholder="若在其他工具生成，可在此粘贴实际使用的提示词"></textarea><div class="at-actions"><button id="atGenerate" disabled>生成当前场景 · 1 张</button><button id="atImportImage">导入外部成图</button></div><p id="atJobStatus" role="status" class="at-muted"></p></div></aside></section>
    </section>
    <section id="atProjects" class="at-page" hidden><div class="at-page-title"><p class="at-kicker">自己的方法，可以反复用</p><h1>方案库</h1><p>保存简报、风格组合、品牌设定和逐场景提示词。方案保存在当前浏览器。</p><div class="at-actions"><button id="atNewProject" class="at-primary">新建项目</button><button id="atImportProject">导入方案 / 备份</button><button id="atBackup">备份全部方案与成图</button></div></div><section class="at-project-search" aria-label="查找已有方案"><label for="atProjectSearch">查找已有方案</label><div class="at-project-search-row"><input id="atProjectSearch" type="search" maxlength="200" autocomplete="off" placeholder="搜项目、主题、品牌、风格或编号" aria-describedby="atProjectSearchHint"><button id="atProjectSearchClear" disabled>清除搜索</button></div><p id="atProjectSearchHint" class="at-muted">空格分开多个词，需全部匹配，例如“咖啡 纪实”。风格编号精确匹配。</p><p id="atProjectSearchCount" role="status" class="at-muted"></p></section><div id="atProjectList" class="at-project-grid"></div></section>
    <section id="atArchive" class="at-page" hidden><div class="at-page-title"><p class="at-kicker">04 / 留下结果，整理交付</p><h1>成图档案</h1><p>实际生成或导入的成图，与对应提示词一起归档。参考图不会出现在这里。</p><div class="at-actions"><select id="atArchiveFilter" aria-label="成图项目筛选"><option value="all">全部项目</option></select><label for="atDeliveryScope" class="at-inline">交付范围<select id="atDeliveryScope"><option value="all">全部成图</option><option value="approved">仅可交付</option></select></label><button id="atDelivery" class="at-primary">导出当前项目交付页</button><button id="atDeliveryZip" disabled>下载原图与提示词 ZIP</button><button id="atExportProject">导出当前项目备份</button></div><p id="atArchiveStatus" class="at-muted"></p><p id="atZipStatus" class="at-muted" role="status">ZIP 包含档案原图、对应提示词和已保存的审核意见；沿用上方交付范围。最多 200 张 / 200 MB，不调用生图接口。</p></div><section class="at-compare-bar" aria-label="成图两张对照"><div class="at-compare-tools"><strong id="atResultCompareCount" role="status">成图对照 · 0 / 2</strong><div><button id="atResultCompareOpen" disabled>两张对照</button><button id="atResultCompareClear" disabled>清空选择</button></div></div><p class="at-muted">在图片卡片点“加入成图对照”，选择两张已有成图。切换项目保留选择，刷新清空。</p><div id="atResultComparePicks" class="at-compare-picks"></div></section><section class="at-project-search" aria-label="查找已有成图"><label for="atArchiveSearch">查找已有成图</label><div class="at-project-search-row"><input id="atArchiveSearch" type="search" maxlength="200" placeholder="搜场景、项目、提示词、审核意见、风格或编号" aria-describedby="atArchiveSearchHelp atArchiveSearchCount"><button id="atArchiveSearchClear" disabled>清除搜索</button></div><p id="atArchiveSearchHelp" class="at-muted">空格组合多个词，如“书店 线稿”。范围为当前项目筛选下的档案文字、已保存的审核 / 修改意见与风格记录，不识别画面内容，不搜索导入时的项目简报。交付和备份范围不受搜索影响。</p><p id="atArchiveSearchCount" class="at-muted" role="status"></p></section><div id="atImageList" class="at-project-grid"></div></section>
    <section id="atHelp" class="at-page" hidden><div class="at-page-title"><p class="at-kicker">少走弯路，把作品带出去</p><h1>使用与交付</h1></div><div class="at-help-grid"><article><span class="at-number">01</span><h2>从原图库开始</h2><p>选择用途模板，改成自己的主题。594 条中包含主风格、构图、光线、色彩、材质、动态与修饰词，并非 594 种独立画风。创作台按角色筛选，全部词条仍在原版工具中。</p><p>卡片是独立风格参考。模板使用文字规则搭配，实际融合效果需要生成后检查；成图档案只收录真实成图。</p><button id="atAllLibrary">打开完整词条库 ↗</button></article><article><span class="at-number">02</span><h2>系列保持一致</h2><p>将品牌配色、原创角色外形和固定构图写进简报。每行填写一个场景，整套提示词共用相同要求。逐场景可以手动改稿，改过的稿件会保留，场景或风格改变后请检查同步。</p><p>文本设定有助于协调风格；精确的人脸、产品外形和文字，仍需支持参考图的生成工具或后期编辑。</p></article><article><span class="at-number">03</span><h2>生成与外部工具</h2><p>可复制提示词到常用生图工具，再导入 PNG / JPG / WebP。使用本地启动器并配置 OpenAI API 后，可在此生成静态图，每次一张，API 账户另行计费。</p><p id="atHelpApi"></p><p>直接生图采用文字描述，没有将图库参考图作为图片条件上传。提示词中的画幅不保证与 API 输出像素相同，请按需求裁切或后期排版。</p></article><article><span class="at-number">04</span><h2>交付与备份</h2><p>给成图标记“待审 / 需修改 / 可交付”，记录修改意见。交付页会打包当前项目的实际成图、简报、提示词与审核状态，可离线打开或打印。</p><p>JSON 备份用于迁移和恢复。不同浏览器、file 地址和本地服务地址分别保存数据。交付前导出备份，浏览器清理缓存可能删除档案。</p></article><article><span class="at-number">05</span><h2>对外使用的素材说明</h2><p>原库图片用于观察和选择视觉方向，不能据此推断其中的商标、人物或外部作品已获得商业授权。给客户交付时使用自己的成图，并核实输入素材和生成服务的使用条款。</p><p>当代艺术家与影视名称可在原库查找；商用创作更适合改写为构图、笔触、色彩等可描述特征。</p></article><article><span class="at-number">06</span><h2>把价值放在作品里</h2><p>适合做品牌系列视觉、商品图方案、内容配图与定制模板包。每个项目留下可重复使用的简报和交付记录，逐步积累自己的实用案例。</p><p>本版为本地创作工具，包含全部词条。在线社区、会员、收款、版权交易和自动发货尚未接入。</p></article></div></section>
    <footer class="at-footer"><span><strong>瑞视觉风格工作台</strong><small>本地创作版 2.2.0 · 选方向 · 做系列 · 留结果</small></span><a class="at-subscription-link" href="https://bjrfxt.com/" target="_blank" rel="noopener noreferrer" aria-label="海外 AI 产品订阅服务，bjrfxt.com，外部网站，新窗口打开"><span>海外 AI 产品订阅服务 ↗</span><small>bjrfxt.com · 外部网站</small></a></footer>
    <input hidden id="atImageFile" type="file" accept="image/png,image/jpeg,image/webp" multiple><input hidden id="atProjectFile" type="file" accept=".json,application/json">
    <dialog id="atCompareDialog" aria-labelledby="atCompareTitle" aria-describedby="atCompareDescription"><div class="at-compare-head"><div><p class="at-kicker">看图选方向</p><h2 id="atCompareTitle">原库参考图 · 并排对比</h2></div><button id="atCompareClose" autofocus>关闭对比</button></div><p id="atCompareDescription" class="at-muted">比较笔触、色彩与细节；图片保留完整比例。它们来自不同题材，不是同一提示词的生成效果，也不是融合预览。</p><section class="at-trial" aria-labelledby="atTrialTitle"><h3 id="atTrialTitle">同主题试画提示词</h3><p class="at-muted">选 2～3 个同角色候选，固定场景、品牌、画幅及其他角色，只替换待比较的词条。复制后到生图工具逐份试画；下方仍为原库参考图，尚未生成试画图片。</p><div class="at-trial-tools"><div><label for="atTrialScene">共用场景</label><select id="atTrialScene" aria-describedby="atTrialStatus"></select></div><button id="atTrialCopy" class="at-primary" disabled>复制同主题试画稿</button></div><p id="atTrialStatus" class="at-muted" role="status"></p><details id="atTrialDetails"><summary>查看整组试画提示词</summary><label class="at-sr-label" for="atTrialText">整组文字试画稿（可选择复制）</label><textarea id="atTrialText" readonly rows="10" spellcheck="false"></textarea></details></section><div id="atCompareGrid" class="at-compare-grid"></div><p id="atCompareStatus" class="at-muted" role="status"></p></dialog>
    <dialog id="atResultCompareDialog" aria-labelledby="atResultCompareTitle" aria-describedby="atResultCompareDescription"><div class="at-compare-head"><div><p class="at-kicker">从实际图片判断效果</p><h2 id="atResultCompareTitle">成图 · 两张对照</h2></div><button id="atResultCompareClose" autofocus>关闭对照</button></div><p id="atResultCompareDescription" class="at-muted">展示成图档案中的已有图片，保留完整比例。提示词按原记录展示；比较色彩、构图与细节，同主题图片更便于判断差异。</p><div class="at-actions"><button id="atResultCompareExport" class="at-primary" disabled>导出这两张对照页</button><button id="atResultCompareSwap" disabled aria-describedby="atResultCompareOrderStatus" title="调换 A/B 的展示顺序，提示词差异与导出一同更新">交换 A / B 顺序</button></div><p id="atResultCompareOrderStatus" role="status" class="at-muted">A/B 只表示展示顺序，不代表优劣；可交换原图与修改版的位置。</p><p id="atResultCompareExportStatus" role="status" class="at-muted">保存为内嵌两张图片的离线 HTML，包含各图提示词、来源与审核意见，便于分享选方向。</p><div id="atResultCompareGrid" class="at-result-compare-grid"></div></dialog>
    <dialog id="atReuseDialog" aria-labelledby="atReuseTitle" aria-describedby="atReuseDescription"><form id="atReuseForm"><div class="at-compare-head"><div><p class="at-kicker">旧风格，新主题</p><h2 id="atReuseTitle">复用记录的风格组合</h2></div><button id="atReuseCancel" type="button">取消</button></div><p id="atReuseDescription" class="at-muted">沿用成图档案中记录的词条，不从图片反推画风。外部导入的记录可能来自导入简报，新主题的实际效果仍需生成验证。</p><div class="at-reuse-body"><div><img id="atReuseImage" alt="来源档案成图"><p id="atReuseSource" class="at-muted"></p><dl id="atReuseStyles"></dl><p id="atReuseSkipped" class="at-muted"></p></div><div class="at-reuse-fields"><label for="atReuseTheme">新图片要画什么？</label><textarea id="atReuseTheme" maxlength="2000" required placeholder="例如：清晨开门的社区咖啡店，店主整理窗边座位" autofocus></textarea><label for="atReuseUse">新用途</label><select id="atReuseUse"></select><label for="atReuseRatio">新画幅</label><select id="atReuseRatio"><option>16:9</option><option>3:4</option><option>1:1</option><option>9:16</option><option>3:2</option><option>2:3</option></select><p class="at-muted">将新建独立方案，只带入左侧词条与新主题。原图、原提示词、品牌及交付记录保留在原项目。</p><p id="atReuseStatus" role="status" class="at-muted"></p><button type="submit" class="at-primary">新建方案并写提示词</button></div></div></form></dialog>
    <dialog id="atInspectDialog" aria-labelledby="atInspectTitle" aria-describedby="atInspectHint"><div class="at-compare-head"><div><p class="at-kicker">审核前，看清细节</p><h2 id="atInspectTitle">成图细节</h2></div><button id="atInspectClose" autofocus>关闭查看</button></div><p id="atInspectSource" class="at-muted"></p><details id="atInspectPromptDetails"><summary>查看本图提示词与来源</summary><p id="atInspectPromptSource" class="at-muted"></p><pre id="atInspectPromptText"></pre><button id="atInspectPromptCopy" disabled aria-describedby="atInspectPromptStatus">复制本图提示词</button><p id="atInspectPromptStatus" class="at-muted" role="status"></p><textarea id="atInspectPromptFallback" class="at-record-prompt-fallback" hidden readonly rows="7" aria-label="大图档案提示词全文，可手动复制"></textarea><details id="atInspectBrief" hidden><summary>导入时项目简报（非生成来源，不用于复制）</summary><pre id="atInspectBriefText"></pre></details></details><div class="at-inspect-tools"><div><button id="atInspectFit" aria-pressed="true" disabled>适应窗口</button><button id="atInspectNative" aria-pressed="false" disabled>原尺寸</button></div><span id="atInspectSize" role="status" class="at-muted"></span></div><p id="atInspectHint" class="at-muted">原尺寸按图片实际像素大小显示。超出窗口时，可滚动或在查看区按方向键查看细节；按 Esc 返回档案。</p><div id="atInspectViewport" tabindex="0" role="region" aria-label="成图查看区，可滚动查看细节"><img id="atInspectImage" alt="档案成图"></div></dialog>
    <dialog id="atDeleteDialog"><h2>删除这个项目？</h2><p>会删除方案和关联的成图记录。建议先导出备份。</p><div class="at-actions"><button id="atDeleteCancel">保留</button><button id="atDeleteConfirm">删除项目与成图</button></div></dialog>`;
  document.body.prepend(shell);
  const promptDiff=h('details');promptDiff.id='atPromptDiff';promptDiff.hidden=true;
  const promptDiffSummary=h('summary','查看两图提示词差异');promptDiffSummary.id='atPromptDiffSummary';
  const promptDiffStatus=h('p',undefined,'at-muted');promptDiffStatus.id='atPromptDiffStatus';promptDiffStatus.setAttribute('role','status');
  const promptDiffGrid=h('div',undefined,'at-prompt-diff-grid');promptDiffGrid.id='atPromptDiffGrid';
  promptDiff.append(promptDiffSummary,h('p','逐行核对两条档案提示词，忽略换行符格式。≠ 表示不同，= 表示相同，数字为各自原文行号；底色不代表好坏，也不能证明画面差异的原因。','at-muted'),promptDiffStatus,promptDiffGrid);$('atResultCompareGrid').before(promptDiff);
  const reviewTools=h('div',undefined,'at-actions'),reviewLabel=h('label','审核筛选','at-inline'),reviewPick=h('select');reviewPick.id='atArchiveReview';reviewPick.setAttribute('aria-label','按审核状态筛选成图');reviewPick.setAttribute('aria-describedby','atArchiveSearchHelp');reviewLabel.append(reviewPick);reviewTools.append(reviewLabel);document.querySelector('label[for="atArchiveSearch"]').before(reviewTools);
  $('atArchiveSearchHelp').textContent+=' 审核筛选可与项目和关键词组合；各状态数量按项目范围统计，不受文字搜索影响。档案筛选不改变交付或备份范围。';
  const linkedProjectStatus=h('p',undefined,'at-muted');linkedProjectStatus.id='atLinkedProjectStatus';linkedProjectStatus.setAttribute('role','status');linkedProjectStatus.hidden=true;$('atScenePick').closest('.at-prompt-header').after(linkedProjectStatus);
  const sceneCoverage=h('p',undefined,'at-muted');sceneCoverage.id='atSceneCoverage';sceneCoverage.setAttribute('role','status');sceneCoverage.style.overflowWrap='anywhere';$('atScenePick').setAttribute('aria-describedby','atSceneCoverage');document.querySelector('.at-prompt-header').after(sceneCoverage);
  const sceneResults=h('details');sceneResults.id='atSceneResults';sceneResults.open=true;
  const sceneResultSummary=h('summary','本场景已有成图');sceneResultSummary.id='atSceneResultSummary';
  const sceneResultHint=h('p',undefined,'at-muted');sceneResultHint.id='atSceneResultHint';sceneResultHint.setAttribute('role','status');
  const sceneResultGrid=h('div',undefined,'at-scene-result-grid');sceneResultGrid.id='atSceneResultGrid';
  sceneResults.append(sceneResultSummary,sceneResultHint,sceneResultGrid);document.querySelector('label[for="atPrompt"]').before(sceneResults);
  document.body.classList.add('atelier-mode');
  function notify(t){toast(t);}
  const fusion=window.createStyleFusion({$,h,catalog,full,assetPath,uid,
    state:()=>({current:clean(current),sceneIndex:index(),apiReady,apiModel,busy}),
    saveCurrent:save,setBusy:value=>{busy=value;$('atGenerate').disabled=busy||!apiReady;},
    writeImages,download,inspect:inspectResult,
    openArchive:()=>{archiveFilter='all';archiveReview='all';$('atArchiveSearch').value='';go('archive');}
  });
  function storeProjects(){try{localStorage.setItem(key,JSON.stringify(projects));return true;}catch{notify('浏览器存储空间不足，请导出备份。');return false;}}
  function scenes(p=current){return p.scenes.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,30);}
  function index(){return Math.max(0,Number($('atScenePick').value)||0);}
  function promptFor(p,i){
    if(Object.hasOwn(p.overrides,String(i)))return p.overrides[i];
    const scene=scenes(p)[i];if(!scene)return '';
    const refs=roles.map(r=>p.slots[r]&&byId(p.slots[r])).filter(Boolean);
    const lines=[`制作一张用于${p.use}的图片。场景：${scene}。`,...refs.map(x=>`${categoryRole(Number(x.id.split('-')[0]))}：${x.zh}（${full(x)}）。`),p.layout,
      p.brand.name?`系列 / 品牌：${p.brand.name}。不自动绘制品牌标志。`:'',p.brand.colors?'固定配色：'+p.brand.colors:'',p.brand.rules?'所有场景共同遵守：'+p.brand.rules:'',`画幅 ${p.ratio}。主体结构自然，场景逻辑清楚。`];
    if(p.model==='mj'){if(p.avoid)lines.push('--no '+p.avoid);lines.push('--ar '+p.ratio);}
    else if(p.avoid)lines.push((p.model==='sd'?'独立负面提示词：':'避免出现：')+p.avoid);
    return lines.filter(Boolean).join('\n');
  }
  function series(){return scenes().map((s,i)=>`【${String(i+1).padStart(2,'0')} / ${s}】\n${promptFor(current,i)}`).join('\n\n');}
  function save(){
    if(!projects.some(p=>p.id===current.id)&&projects.length>=50){$('atSaveState').textContent='未保存 · 方案库已满';notify('最多保存 50 个项目，请先备份并整理。');return false;}
    current.updated=new Date().toISOString();const next=[clean(current),...projects.filter(x=>x.id!==current.id)].slice(0,50),old=projects;projects=next;
    if(!storeProjects()){projects=old;$('atSaveState').textContent='未保存 · 请导出';return false;}
    $('atSaveState').textContent='已保存到本机';$('atProjectCount').textContent=projects.length;return true;
  }
  function schedule(){ $('atSaveState').textContent='保存中…';clearTimeout(saveTimer);saveTimer=setTimeout(save,400); }
  function syncFields(){
    $('atLinkedProjectStatus').hidden=true;$('atLinkedProjectStatus').textContent='';
    for(const [id,value] of Object.entries({atName:current.name,atRatio:current.ratio,atModel:current.model,atBrandName:current.brand.name,atColors:current.brand.colors,atBrandRules:current.brand.rules,atLayout:current.layout,atScenes:current.scenes,atAvoid:current.avoid,atClient:current.delivery.client,atScope:current.delivery.scope,atRevisions:current.delivery.revisions,atUsage:current.delivery.usage}))$(id).value=value;
    $('atBrandTag').textContent=current.brand.name||'未设置';renderSlots();renderPrompts();renderTemplates();renderStyles();
  }
  function takeFields(){
    const before=scenes(),previous=current.overrides,nextScenes=$('atScenes').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,30);
    if($('atScenes').value!==current.scenes){
      // 同名场景跟随移动；原位编辑保留稿件；删掉的场景不移给别的图片。
      const used=new Set(),next={};
      nextScenes.forEach((text,i)=>{let j=before.findIndex((x,k)=>x===text&&!used.has(k));if(j<0&&before.length===nextScenes.length&&!nextScenes.includes(before[i])&&!used.has(i))j=i;if(j>=0){used.add(j);if(Object.hasOwn(previous,String(j)))next[i]=previous[j];}});current.overrides=next;
    }
    current.delivery={client:$('atClient').value,scope:$('atScope').value,revisions:$('atRevisions').value,usage:$('atUsage').value};
    current.name=$('atName').value;current.ratio=$('atRatio').value;current.model=$('atModel').value;
    current.brand={name:$('atBrandName').value,colors:$('atColors').value,rules:$('atBrandRules').value};
    current.layout=$('atLayout').value;current.scenes=$('atScenes').value;current.avoid=$('atAvoid').value;
    $('atBrandTag').textContent=current.brand.name||'未设置';renderPrompts();schedule();
  }
  function renderPrompts(){
    const old=index(),list=scenes();$('atScenePick').replaceChildren();
    list.forEach((s,i)=>$('atScenePick').add(new Option(`${i+1}. ${s.slice(0,32)}`,String(i))));
    if(!list.length)$('atScenePick').add(new Option('先写一行场景','0'));
    $('atScenePick').value=String(Math.min(old,Math.max(0,list.length-1)));showPrompt();renderTrialPrompts();
  }
  function showPrompt(){
    renderSceneResults();
    $('atPrompt').value=promptFor(current,index());$('atPromptMode').textContent=Object.hasOwn(current.overrides,String(index()))?'已手动改稿':'随简报自动更新';
    const notes=[];if(!current.slots['主风格'])notes.push('尚未选择主风格');if(!scenes().length)notes.push('请填写场景');
    if(current.scenes.split(/\r?\n/).filter(x=>x.trim()).length>30)notes.push('超过 30 行，本次仅使用前 30 行');
    if(Object.keys(current.overrides).length)notes.push('手动改稿已保留；修改场景或风格后请复核');
    $('atChecks').textContent=notes.join('；')||`共 ${scenes().length} 个场景，整套共用当前视觉要求。`;
  }
  function sceneRecordCounts(){const counts=new Map();for(const r of imageRecords){const name=String(r.scene||'').trim();if(r.projectId===current.id&&name)counts.set(name,(counts.get(name)||0)+1);}return counts;}
  function renderSceneCoverage(){
    missingCopyToken++;$('atMissingCopyStatus').textContent='';$('atMissingCopyFallback').hidden=true;
    const list=scenes(),counts=sceneRecordCounts(),copyMissing=$('atCopyMissingScenes');copyMissing.disabled=true;copyMissing.textContent='复制缺图场景稿';
    for(const [i,name] of list.entries()){const option=$('atScenePick').options[i];if(option)option.textContent=`${i+1}. ${!imagesReadable?'数量暂不可读':counts.get(name)?`已有 ${counts.get(name)} 张`:'暂无成图'} · ${name.slice(0,32)}`;}
    if(!imagesReadable){$('atSceneCoverage').textContent='暂时无法读取成图数量，不能确认哪些场景已有图片；请检查浏览器存储或恢复备份。';return;}
    if(!list.length){$('atSceneCoverage').textContent='填写场景清单后，可在下拉框中查看每个场景的已有成图数量。';return;}
    const missing=list.map((name,i)=>({name,i})).filter(x=>!counts.get(x.name)),names=missing.slice(0,3).map(x=>`${x.i+1}. ${x.name.slice(0,20)}`).join('；');
    copyMissing.disabled=!missing.length;copyMissing.textContent=`复制缺图场景稿 · ${missing.length} 份`;
    $('atSceneCoverage').textContent=`本项目 ${list.length} 行场景：${list.length-missing.length} 行已有图，${missing.length} 行暂无图。`+(missing.length?`暂无图：${names}${missing.length>3?'；其余见场景下拉框':''}。`:'')+'只按归档记录统计，不代表审核通过。';
  }
  function renderSceneResults(){
    renderSceneCoverage();
    if(!imagesReadable){$('atSceneResultSummary').textContent='本场景已有成图 · 暂不可读取';$('atSceneResultHint').textContent='当前浏览器未能读取成图档案，无法确认已有记录；请检查浏览器存储或从备份恢复。';$('atSceneResultGrid').replaceChildren();return;}
    const scene=scenes()[index()]||'',list=scene?imageRecords.filter(r=>r.projectId===current.id&&String(r.scene||'').trim()===scene).sort((a,b)=>String(b.created||'').localeCompare(String(a.created||''))):[];
    $('atSceneResultSummary').textContent=scene?`本场景已有成图 · ${list.length} 张`:'本场景已有成图 · 先填写场景';$('atSceneResultGrid').replaceChildren();
    $('atSceneResultHint').textContent=!scene?'先填写场景；生成或导入后，会在这里显示该场景的已有图片。':!list.length?'本场景暂无已归档成图。生成或导入后显示；原库参考不会放入这里。':`来自当前项目的同名场景记录，显示最近 ${Math.min(list.length,4)} / ${list.length} 张；完整记录在“成图档案”。不是当前文字修改后的实时预览。`;
    for(const r of list.slice(0,4)){
      const button=h('button',undefined,'at-scene-result-card');button.type='button';button.dataset.sceneResult=r.id;button.setAttribute('aria-label','放大本场景已有成图：'+(r.scene||'成图')+'，'+(r.model||'来源未记录'));
      const img=h('img');img.src=r.image;img.alt=(r.scene||'成图')+' · 已归档图片';img.loading='lazy';
      const status=h('span',reviewLabels[reviewState(r)]),source=h('small','来源记录：'+(r.model||'未记录'));img.onerror=()=>{status.textContent='图片无法读取 · '+reviewLabels[reviewState(r)];};
      button.append(img,status,source);button.onclick=()=>inspectResult(r,button);$('atSceneResultGrid').append(button);
    }
  }
  function applyRecipe(r,initial=false){
    clearTimeout(saveTimer);if(!initial){if((current.scenes.trim()||Object.keys(current.slots).length)&&!save())return;if(projects.length>=50)return notify('方案库已满，请先备份并整理。');}
    current=blank();current.name=r.use+' · 新项目';current.template=r.id;current.use=r.use;current.ratio=r.ratio;current.layout=r.layout;
    for(const id of r.ids){const x=catalog.find(x=>x.id===id);if(x&&roles.includes(x.role))current.slots[x.role]=id;}
    if(!initial)current.scenes=r.scenes.join('\n');
    activeRole='主风格';page=0;$('atSearch').value='';$('atCategory').value='';favOnly=false;$('atFav').setAttribute('aria-pressed','false');candidateMode='purpose';$('atCandidateMode').value='purpose';syncFields();if(!initial)save();
  }
  function renderTemplates(){
    const recipe=recipes.find(r=>r.id===current.template);
    const refs=recipe.ids.slice(0,3).map(id=>byId(id));document.querySelectorAll('.at-contact img').forEach((img,i)=>{const x=refs[i]||refs[0];img.src=assetPath(x);img.alt=x.zh+' · 原库参考';});
    $('atTemplates').replaceChildren();
    for(const r of recipes.filter(x=>!taskFilter||x.use===taskFilter)){
      const b=h('button',undefined,'at-template');b.setAttribute('aria-pressed',String(current.template===r.id));
      const img=h('img');img.src=assetPath(byId(r.ids[0]));img.alt=r.use+'原库参考';img.loading='lazy';
      const info=h('div');info.append(h('small',r.use),h('strong',r.title),h('p',r.desc));b.append(img,info);b.onclick=()=>{applyRecipe(r);$('atDesk').scrollIntoView({behavior:'smooth'});};$('atTemplates').append(b);
    }
  }
  function renderSlots(){
    $('atSlots').replaceChildren();
    for(const role of roles){const b=h('button',undefined,'at-slot');b.setAttribute('aria-pressed',String(role===activeRole));const x=byId(current.slots[role]);
      b.append(h('small',role),h('strong',x?.zh||'点击选择'));if(x){const img=h('img');img.src=assetPath(x);img.alt=x.zh;b.prepend(img);}
      b.onclick=()=>{activeRole=role;page=0;$('atCategory').value='';renderSlots();renderStyles();};
      if(x){const remove=h('button','×','at-remove');remove.setAttribute('aria-label','移除'+role);remove.onclick=()=>{delete current.slots[role];renderSlots();renderStyles();renderPrompts();schedule();};const box=h('div',undefined,'at-slot-wrap');box.append(b,remove);$('atSlots').append(box);}else $('atSlots').append(b);
    }
  }
  function toggleCompare(id){
    if(compareIds.includes(id))compareIds=compareIds.filter(x=>x!==id);
    else if(compareIds.length<3)compareIds.push(id);
    else return;
    renderStyles();
  }
  // 只编写临时文字稿，不应用槽位或覆盖逐场景手动稿。
  function renderTrialPrompts(preferred){
    const list=scenes(),pick=$('atTrialScene'),old=preferred??(Number(pick.value)||0);
    pick.replaceChildren();list.forEach((s,i)=>pick.add(new Option(`${i+1}. ${s.slice(0,64)}`,String(i))));
    if(!list.length)pick.add(new Option('先在项目简报填写场景','0'));
    pick.value=String(Math.min(old,Math.max(0,list.length-1)));pick.disabled=!list.length;
    const items=compareIds.map(id=>catalog.find(x=>x.id===id)),role=items[0]?.role;
    let reason='';
    if(items.length<2)reason='请先加入至少 2 个同角色候选。';
    else if(!items.every(x=>x.role===role))reason='当前混合了不同角色。请只保留同一角色的 2～3 个候选，才能固定其他条件试画。';
    else if(!list.length)reason='请先关闭对比，在项目简报填写至少一个场景。';
    $('atTrialCopy').disabled=!!reason;
    if(reason){$('atTrialText').value='';$('atTrialStatus').textContent=reason;return;}
    const i=Number(pick.value),format={plain:'通用中文 / 即梦 / GPT',mj:'Midjourney',sd:'SD / Flux'}[current.model];
    const header=`同主题试画文字稿 · ${format}\n共用场景：${list[i]}\n只替换${role}，其他简报条件相同。请将 A / B / C 各自正文分别用于同一生图工具，并保持相同模型、尺寸及可用的随机种子设置。实际效果待生成验证；原库参考图不是试画结果。`;
    const drafts=items.map((x,n)=>{const p=clean(current);p.overrides={};p.slots[role]=x.id;return `【${String.fromCharCode(65+n)} · ${role} · ${x.zh} · 编号 ${x.id}】\n${promptFor(p,i)}`;});
    $('atTrialText').value=header+'\n\n'+drafts.join('\n\n');
    $('atTrialStatus').textContent=`已按当前简报编写 ${items.length} 份文字稿，仅替换${role}；尚未生成图片。`+(Object.keys(current.overrides).length?'试画稿按简报自动编写，原手动稿保留。':'');
  }
  async function copyTrialPrompts(){
    const text=$('atTrialText').value;if(!text||$('atTrialCopy').disabled)return;
    try{if(!navigator.clipboard?.writeText)throw Error('no clipboard');await navigator.clipboard.writeText(text);$('atTrialStatus').textContent='已复制整组文字试画稿，请逐份在生图工具中使用；实际成图仍待验证。';}
    catch{
      // 模态窗口内选择文本，兼容本地文件与剪贴板权限受限的浏览器。
      $('atTrialDetails').open=true;$('atTrialText').focus();$('atTrialText').select();
      let copied=false;try{copied=document.execCommand('copy');}catch{}
      $('atTrialStatus').textContent=copied?'已复制整组文字试画稿；实际成图仍待验证。':'自动复制不可用，已选中整组文字稿，请按 Ctrl+C 或长按复制。';
    }
  }
  function renderCompare(){
    const full=compareIds.length===3;
    $('atCompareCount').textContent=`参考图对比 · ${compareIds.length} / 3`;
    $('atCompareOpen').disabled=compareIds.length<2;$('atCompareClear').disabled=!compareIds.length;
    $('atComparePicks').replaceChildren();$('atCompareGrid').replaceChildren();
    for(const id of compareIds){
      const x=catalog.find(x=>x.id===id),chosen=current.slots[x.role]===id;
      const chip=h('button',x.zh+' ×','at-compare-chip');chip.setAttribute('aria-label','移出对比'+x.zh);chip.onclick=()=>toggleCompare(id);$('atComparePicks').append(chip);
      const card=h('article',undefined,'at-compare-card');card.dataset.styleId=id;
      const img=h('img');img.src=assetPath(x);img.alt=x.zh+' · 原库参考图';
      const info=h('div',undefined,'at-compare-info');info.append(h('small',`${x.role} · 编号 ${id}`),h('h3',x.zh),h('p',x.en,'at-compare-en'),h('p',x.kw,'at-compare-keywords'));
      const actions=h('div',undefined,'at-compare-actions'),use=h('button',chosen?'已选为'+x.role:'选为'+x.role,'at-primary');use.dataset.compareApply=id;use.setAttribute('aria-pressed',String(chosen));
      use.onclick=()=>{current.slots[x.role]=id;activeRole=x.role;page=0;$('atSearch').value='';$('atCategory').value='';favOnly=false;$('atFav').setAttribute('aria-pressed','false');renderSlots();renderStyles();renderPrompts();schedule();$('atCompareStatus').textContent=`已将「${x.zh}」应用为${x.role}。${Object.keys(current.overrides).length?'手动改稿已保留，请检查风格描述。':'自动提示词已更新。'}`;$('atCompareGrid').querySelector(`[data-compare-apply="${id}"]`).focus();};
      const remove=h('button','移出对比');remove.setAttribute('aria-label','移出对比'+x.zh);remove.onclick=()=>{toggleCompare(id);$('atCompareClose').focus();};
      actions.append(use,remove);info.append(actions);card.append(img,info);$('atCompareGrid').append(card);
    }
    $('atCompareGrid').style.setProperty('--compare-columns',Math.max(1,compareIds.length));
    renderTrialPrompts();
    $('atCompareStatus').textContent=full?'已选满 3 张，移出一张后可换入其他参考图。':compareIds.length<2?'至少选择 2 张以比较；可关闭后继续选图。':'可再选 1 张参考图，或直接应用喜欢的方向。';
  }
  function openRecordedStyle(id){
    if(!byId(id))return;
    clearTimeout(saveTimer);
    if((current.scenes.trim()||Object.keys(current.slots).length)&&!save())return;
    archiveFilter='all';archiveReview='all';$('atArchiveSearch').value=id;go('archive');$('atArchiveSearch').focus();
  }
  function renderStyles(){
    const term=$('atSearch').value.toLowerCase().trim(),cat=$('atCategory').value;
    const all=catalog.filter(x=>x.role===activeRole);
    const recommended=purposeCandidates[current.template]?.[activeRole]||[];
    const curated=candidateMode==='purpose'&&!term&&!cat&&!favOnly;
    const candidates=curated?recommended.map(id=>catalog.find(x=>x.id===id&&x.role===activeRole)).filter(Boolean):all;
    const list=candidates.filter(x=>(!cat||x.cat===cat)&&(!favOnly||fav.has(x.id))&&(!term||(x.zh+' '+x.en+' '+x.kw+' '+x.cat).toLowerCase().includes(term)));
    const count=Math.max(1,Math.ceil(list.length/12));page=Math.min(page,count-1);
    $('atCatalogCount').textContent=list.length+' / '+all.length+' 个候选';
    $('atRoleNote').textContent=`${curated?current.use+' · 按用途整理，非自动审美评分':'当前角色全库筛选'} · 正在选择${activeRole}。搜索、分类和收藏会查找当前角色全库；图片为原库词条参考。有记录时点“查看关联成图”找回作品；关联按档案词条，不识别画面风格。`;
    $('atStyleGrid').replaceChildren();
    if(!list.length){const empty=h('div',undefined,'at-empty');empty.append(h('h3','没有匹配的风格'),h('p','尝试缩短搜索词、切换角色，或清除分类与收藏筛选。'));const b=h('button','清除筛选');b.onclick=()=>{$('atSearch').value='';$('atCategory').value='';favOnly=false;$('atFav').setAttribute('aria-pressed','false');renderStyles();};empty.append(b);$('atStyleGrid').append(empty);}
    for(const x of list.slice(page*12,page*12+12)){
      const card=h('article',undefined,'at-style-card');const chosen=current.slots[activeRole]===x.id;card.classList.toggle('selected',chosen);
      const preview=h('button',undefined,'at-style-preview');preview.setAttribute('aria-label','放大'+x.zh);const img=h('img');img.src=assetPath(x);img.alt=x.zh;img.loading='lazy';preview.append(img);preview.onclick=()=>window.zoom(x.id);
      const info=h('div',undefined,'at-card-info');info.append(h('strong',x.zh),h('small',x.en),h('p',x.kw));
      const actions=h('div',undefined,'at-card-actions'),use=h('button',chosen?'已选为'+activeRole:'选为'+activeRole);use.setAttribute('aria-pressed',String(chosen));use.onclick=()=>{current.slots[activeRole]=x.id;renderSlots();renderStyles();renderPrompts();schedule();};
      const f=h('button',fav.has(x.id)?'★':'☆');f.setAttribute('aria-label',(fav.has(x.id)?'取消收藏':'收藏')+x.zh);f.setAttribute('aria-pressed',String(fav.has(x.id)));f.onclick=()=>{const before=new Set(fav);fav.has(x.id)?fav.delete(x.id):fav.add(x.id);try{localStorage.setItem('styleFav',JSON.stringify([...fav]));}catch{fav=before;notify('收藏保存失败，请检查浏览器存储。');}renderStyles();};
      const compare=h('button',compareIds.includes(x.id)?'✓ 已加入对比':'加入对比','at-compare-toggle');compare.dataset.styleId=x.id;compare.setAttribute('aria-label',(compareIds.includes(x.id)?'移出对比':'加入对比')+x.zh);compare.setAttribute('aria-pressed',String(compareIds.includes(x.id)));compare.disabled=compareIds.length===3&&!compareIds.includes(x.id);compare.title=compare.disabled?'已选满 3 张，请先移出一张':'选择 2～3 张原库参考图并排查看';compare.onclick=()=>{toggleCompare(x.id);$('atStyleGrid').querySelector(`[data-style-id="${x.id}"]`)?.focus();};
      actions.append(use,f);info.append(actions,compare,fusion.cardActions(x));
      const recorded=imageRecords.filter(r=>Array.isArray(r.styles)&&r.styles.includes(x.id)).length;
      if(recorded){const results=h('button',`查看关联成图 · ${recorded} 条`,'at-style-results');results.dataset.styleResults=x.id;results.setAttribute('aria-label',`查看${x.zh}的 ${recorded} 条关联成图记录`);results.title='查看全部项目中记录了该词条的成图；记录不代表已核实外部生成条件。';results.onclick=()=>openRecordedStyle(x.id);info.append(results);}
      card.append(preview,info);$('atStyleGrid').append(card);
    }
    renderCompare();fusion.renderBasket();
    $('atPageNum').textContent=`${page+1} / ${count}`;$('atPrev').disabled=page===0;$('atNext').disabled=page>=count-1;
  }
  function download(name,body,type='application/json'){const url=URL.createObjectURL(new Blob([body],{type}));const a=h('a');a.href=url;a.download=name.replace(/[<>:"/\\|?*]/g,'_');a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);}
  function go(next){
    if(busy&&next==='projects')notify('图片仍在生成，可继续查看；生成结果会归入发起时的项目。');
    route=['create','projects','archive','help'].includes(next)?next:'create';document.body.classList.add('atelier-mode');
    for(const [id,r] of [['atCreate','create'],['atProjects','projects'],['atArchive','archive'],['atHelp','help']])$(id).hidden=route!==r;
    document.querySelectorAll('[data-route]').forEach(b=>b.setAttribute('aria-current',b.dataset.route===route?'page':'false'));
    if(route==='create')renderStyles();if(route==='projects')renderProjects();if(route==='archive')renderArchive();history.replaceState(null,'','#'+route);window.scrollTo(0,0);
  }
  function openProject(p,duplicate=false){clearTimeout(saveTimer);if(duplicate&&projects.length>=50)return notify('方案库已满，请先备份并整理。');if((current.scenes.trim()||Object.keys(current.slots).length)&&!save())return;current=clean(p);if(duplicate){current.id=uid();current.name+=' · 副本';save();}syncFields();go('create');$('atDesk').scrollIntoView();}
  function openRecordedProject(record){
    if(!projects.some(p=>p.id===record.projectId))return notify('关联方案已不可用，请检查是否已删除或尚未导入。');
    clearTimeout(saveTimer);if(!save())return;
    // save 会替换 projects 中的对象；保存后再查，避免打开当前方案时丢掉最新编辑。
    const target=projects.find(p=>p.id===record.projectId);
    if(!target)return notify('关联方案已不可用，成图档案仍保留。');
    current=clean(target);syncFields();
    const scene=String(record.scene||'').trim(),list=scenes(),match=scene?list.indexOf(scene):-1;
    if(match>=0){$('atScenePick').value=String(match);showPrompt();}
    const message=match>=0?`已打开关联方案的最新版本，定位到第 ${match+1} 个场景${list.filter(s=>s===scene).length>1?'（同名场景取首项）':''}。`:scene?'已打开关联方案的最新版本；原成图场景已不在当前清单中，请选择现有场景继续编辑。未恢复历史提示词。':'已打开关联方案的最新版本；本图未记录场景，请选择现有场景继续编辑。';
    $('atLinkedProjectStatus').textContent=message;$('atLinkedProjectStatus').hidden=false;
    go('create');$('atLinkedProjectStatus').scrollIntoView({block:'center'});$('atPrompt').focus({preventScroll:true});notify(message);
  }
  const searchText=value=>String(value??'').normalize('NFKC').toLowerCase();
  function projectSearchFields(p){
    const fields=[['主题',p.scenes],['品牌',[p.brand.name,p.brand.colors,p.brand.rules].filter(Boolean).join(' ')]];
    for(const role of roles){const x=byId(p.slots[role]);if(x)fields.push([role,`${x.zh} [${x.id}] ${x.en} ${x.kw}`]);}
    fields.push(['项目',p.name],['用途',p.use]);
    return fields.filter(([,value])=>value).map(([label,value])=>({label,value:String(value).normalize('NFKC').replace(/\s+/g,' '),search:searchText(value)}));
  }
  function clearProjectSearch(){$('atProjectSearch').value='';renderProjects();$('atProjectSearch').focus();}
  function renderProjects(){
    $('atProjectCount').textContent=projects.length;$('atProjectList').replaceChildren();
    const terms=searchText($('atProjectSearch').value).trim().split(/\s+/).filter(Boolean);
    const matches=projects.map(p=>({p,fields:projectSearchFields(p)})).filter(({p,fields})=>terms.every(term=>/^\d+-\d+$/.test(term)?Object.values(p.slots).includes(term):fields.some(f=>f.search.includes(term))));
    $('atProjectSearchClear').disabled=!$('atProjectSearch').value;$('atProjectSearchCount').textContent=`显示 ${matches.length} / ${projects.length} 个方案`;
    if(!projects.length)$('atProjectList').append(h('div','还没有保存的方案。从创作台选一个用途开始。','at-empty'));
    else if(!matches.length){const empty=h('div',undefined,'at-empty');empty.append(h('h3','没有匹配的方案'),h('p','尝试减少关键词，或改搜主题、品牌、风格名称。搜索只查本机已保存方案。'));const clear=h('button','清除搜索，查看全部');clear.onclick=clearProjectSearch;empty.append(clear);$('atProjectList').append(empty);}
    for(const {p,fields} of matches){
      const card=h('article',undefined,'at-project-card'),x=byId(p.slots['主风格']);card.dataset.projectId=p.id;if(x){const img=h('img');img.src=assetPath(x);img.alt=x.zh;img.loading='lazy';card.append(img);}
      const body=h('div');body.append(h('small',`${p.use} / ${p.ratio}`),h('h2',p.name||'未命名项目'),h('p',`${scenes(p).length} 个场景 · ${p.brand.name||'未绑定品牌'} · ${imageRecords.filter(x=>x.projectId===p.id).length} 张成图`),h('small','保存于 '+new Date(p.updated).toLocaleString('zh-CN')));
      if(terms.length){const context=h('p',undefined,'at-project-match');for(const field of fields.filter(f=>terms.some(t=>f.search.includes(t))).slice(0,2)){const positions=terms.map(t=>searchText(field.value).indexOf(t)).filter(i=>i>=0),start=Math.max(0,Math.min(...positions)-20),snippet=(start?'…':'')+field.value.slice(start,start+100)+(field.value.length>start+100?'…':'');context.append(h('span',field.label+'：'+snippet));}body.append(context);}
      const actions=h('div',undefined,'at-actions');for(const [label,fn] of [['继续编辑',()=>openProject(p)],['复制方案',()=>openProject(p,true)],['备份',()=>exportProject(p)],['删除',()=>deleteProject(p)]]){const b=h('button',label);b.onclick=fn;actions.append(b);}body.append(actions);card.append(body);$('atProjectList').append(card);
    }
  }
  function renderBrands(){const select=$('atBrandPreset');select.replaceChildren(new Option('选择已存品牌',''));brands.forEach((b,i)=>select.add(new Option(b.name,String(i))));}
  async function getDB(){if(db)return db;return new Promise((resolve,reject)=>{const req=indexedDB.open('styleLibraryFusionV1',1);req.onupgradeneeded=()=>req.result.createObjectStore('images',{keyPath:'id'});req.onsuccess=()=>{db=req.result;resolve(db);};req.onerror=()=>reject(req.error);});}
  async function readImages(){try{const d=await getDB();imageRecords=await new Promise((resolve,reject)=>{const req=d.transaction('images').objectStore('images').getAll();req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});imageRecords.sort((a,b)=>String(b.created).localeCompare(String(a.created)));imagesReadable=true;}catch{imagesReadable=false;$('atArchiveStatus').textContent='当前浏览器无法持久保存成图，请下载图片并导出备份。';}}
  async function writeImages(records){const d=await getDB();await new Promise((resolve,reject)=>{const tx=d.transaction('images','readwrite');for(const x of records)tx.objectStore('images').put(x);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);});for(const r of records){const i=imageRecords.findIndex(x=>x.id===r.id);if(i<0)imageRecords.unshift(r);else imageRecords[i]=r;}window.dispatchEvent(new Event('atelier-images-changed'));}
  function imageContext(p=current,i=index()){return {projectId:p.id,project:p.name,scene:scenes(p)[i]||'外部成图',styles:Object.values(p.slots),prompt:promptFor(p,i)};}
  const dataImage=s=>typeof s==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=\r\n]+$/.test(s)&&s.length<18000000;
  let reuseSourceId='',reuseOpener;
  function reusableStyles(record){
    const slots={},ids=Array.isArray(record?.styles)?record.styles:[];let skipped=0;
    for(const id of ids){const x=catalog.find(x=>x.id===id);if(!x||!roles.includes(x.role)||slots[x.role]){skipped++;continue;}slots[x.role]=x.id;}
    return {slots,skipped};
  }
  function openStyleReuse(record,opener){
    reuseSourceId=record.id;reuseOpener=opener;const {slots,skipped}=reusableStyles(record);
    $('atReuseImage').src=record.image;$('atReuseImage').alt=(record.scene||'外部成图')+' · 来源档案';
    $('atReuseSource').textContent=(record.project||'未关联项目')+' / '+(record.scene||'外部成图')+' · '+(record.model||'来源未记录');
    $('atReuseStyles').replaceChildren();for(const role of roles){if(!slots[role])continue;const x=byId(slots[role]);$('atReuseStyles').append(h('dt',role),h('dd',`${x.zh} [${x.id}]`));}
    $('atReuseSkipped').textContent=[skipped?`${skipped} 条其他、失效或同角色重复记录未沿用（每角色保留首条）。`:'',!slots['主风格']?'未记录主风格，新建后请补选。':''].filter(Boolean).join(' ');
    $('atReuseTheme').value='';$('atReuseTheme').setCustomValidity('');$('atReuseStatus').textContent='';
    const source=projects.find(p=>p.id===record.projectId),recipe=recipes.find(x=>x.id===source?.template)||recipes[0];
    $('atReuseUse').value=recipe.id;$('atReuseRatio').value=recipe.ratio;$('atReuseDialog').showModal();
  }
  function toggleResultCompare(id){
    if(resultCompareIds.includes(id))resultCompareIds=resultCompareIds.filter(x=>x!==id);
    else if(resultCompareIds.length<2&&imageRecords.some(x=>x.id===id))resultCompareIds.push(id);
    renderArchive();
  }
  function updateCompareExportControls(){
    const records=resultCompareIds.map(id=>imageRecords.find(r=>r.id===id)).filter(Boolean);
    $('atResultCompareExport').disabled=exportingResultCompare||records.length!==2||!records.every(r=>dataImage(r.image));
    $('atResultCompareSwap').disabled=exportingResultCompare||records.length!==2;
    $('atResultCompareExport').textContent=exportingResultCompare?'正在整理图片…':'导出这两张对照页';
    $('atResultCompareExportStatus').textContent=exportingResultCompare?'正在读取两张原图，准备离线对照页。':records.length!==2?'请选择两张已有成图再导出。':!records.every(r=>dataImage(r.image))?'所选图片无法直接保存到离线页，请先导入可读取的 PNG、JPEG 或 WebP 原图。':'保存为内嵌两张图片的离线 HTML，包含各图提示词、来源与审核意见，便于分享选方向。';
  }
  async function exportResultCompare(){
    if(exportingResultCompare)return;
    const records=resultCompareIds.map(id=>imageRecords.find(r=>r.id===id)).filter(Boolean).map(r=>({...r,styles:[...(r.styles||[])]}));
    if(records.length!==2||!records.every(r=>dataImage(r.image))){updateCompareExportControls();return;}
    exportingResultCompare=true;updateCompareExportControls();let message;
    try{
      const sizes=await Promise.all(records.map(async r=>{const img=new Image();img.src=r.image;await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw Error('invalid image');return `${img.naturalWidth} × ${img.naturalHeight} px`;}));
      const cards=records.map((r,i)=>{
        const label=!r.prompt?'未记录实际生成提示词':r.promptSource==='api'?'API 请求提示词':r.promptSource==='external-user'?'用户记录的实际提示词':'档案提示词（来源未标注）';
        const refs=r.styles.map(id=>{const x=byId(id);return x?`${x.zh} [${id}]`:String(id);}).join(' · ')||'未记录';
        return `<article><small>${i===0?'A':'B'} / ${esc(r.project||'未关联项目')}</small><h2>${esc(r.scene||'外部成图')}</h2><img src="${r.image}" alt="${esc(r.scene||'档案成图')}"><p class="meta">${sizes[i]} · ${esc({pending:'待审',changes:'需修改',approved:'可交付'}[r.review]||'待审')}</p><p>来源记录：${esc(r.model||'来源未记录')}<br>记录时间：${esc(r.created||'未记录')}</p><p>审核意见：${esc(r.note||'暂无审核意见')}</p><details open><summary>提示词与风格记录</summary><p>${esc(label)}</p>${r.prompt?`<pre>${esc(r.prompt)}</pre>`:''}<p>记录的风格：${esc(refs)}</p></details>${r.briefPrompt?`<details><summary>导入时项目简报（非生成来源）</summary><pre>${esc(r.briefPrompt)}</pre></details>`:''}</article>`;
      }).join('');
      const doc=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'"><title>成图两张对照</title><style>*{box-sizing:border-box}body{max-width:1360px;margin:auto;padding:32px 24px;background:#f4f3ed;color:#203c34;font:14px/1.8 'Microsoft YaHei',sans-serif}header{margin-bottom:24px;border-bottom:1px solid #b6c4b0;padding-bottom:20px}h1{font-size:30px;margin:6px 0}h2{font-size:21px;margin:6px 0 14px}p,pre,h2,small{overflow-wrap:anywhere}small,.meta{color:#637165}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}article{min-width:0;background:#fffdf7;padding:20px;border:1px solid #d7dcd1;border-radius:5px}img{display:block;width:100%;height:380px;object-fit:contain;background:#e6e7dc}pre{white-space:pre-wrap;font:13px/1.8 'Microsoft YaHei',sans-serif}summary{cursor:pointer;font-weight:600}details{border-top:1px solid #d7dcd1;padding-top:12px;margin-top:16px}footer{margin:24px 0;color:#637165}@media(max-width:700px){body{padding:20px 14px}.grid{grid-template-columns:1fr}article{padding:14px}img{height:260px}}@media print{body{padding:0;background:white}article{break-inside:avoid}}</style></head><body><header><small>视觉风格工作台 / 成图对照快照</small><h1>两张成图，放在一起看。</h1><p>展示所选两张档案成图，保留完整比例。主题或生成条件可能不同，提示词按原记录展示；审核状态与意见以导出时为准。</p><small>导出时间（北京时间）：${esc(new Date().toLocaleString('zh-CN',{timeZone:'Asia/Shanghai'}))}</small></header><main class="grid">${cards}</main><footer>图片已内嵌，可离线打开。本页用于比较方案方向；正式交付请按项目约定复核。风格词条为档案记录，外部导入时可能来自简报，不保证就是实际生成条件。</footer></body></html>`;
      download('成图两张对照.html',doc,'text/html;charset=utf-8');message='已导出两张成图对照页，图片和说明都已内嵌，可离线打开。';
    }catch{message='有图片无法读取，未导出。请重新导入可读取的原图后再试。';}
    finally{exportingResultCompare=false;updateCompareExportControls();if(message)$('atResultCompareExportStatus').textContent=message;}
  }
  function promptLineDiff(a,b){
    const lines=[String(a||'').split(/\r\n|\r|\n/),String(b||'').split(/\r\n|\r|\n/)],marks=lines.map(list=>list.map(()=>false));
    if(!String(a||'').trim()||!String(b||'').trim())return {lines,marks,mode:'missing'};
    if(lines[0].join('\n')===lines[1].join('\n'))return {lines,marks,mode:'same'};
    marks.forEach(list=>list.fill(true));
    if(lines.some(list=>list.length>250))return {lines,marks,mode:'whole'};
    const [x,y]=lines,table=Array.from({length:x.length+1},()=>new Uint16Array(y.length+1));
    for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)table[i][j]=x[i]===y[j]?table[i+1][j+1]+1:Math.max(table[i+1][j],table[i][j+1]);
    let i=0,j=0;while(i<x.length&&j<y.length){if(x[i]===y[j]){marks[0][i++]=false;marks[1][j++]=false;}else if(table[i+1][j]>=table[i][j+1])i++;else j++;}
    return {lines,marks,mode:'lines'};
  }
  function renderPromptDiff(){
    const records=resultCompareIds.map(id=>imageRecords.find(r=>r.id===id)).filter(Boolean);$('atPromptDiff').hidden=records.length!==2;$('atPromptDiffGrid').replaceChildren();if(records.length!==2)return;
    const {lines,marks,mode}=promptLineDiff(records[0].prompt,records[1].prompt),counts=marks.map(list=>list.filter(Boolean).length);
    const message=mode==='missing'?'至少一图未记录实际生成提示词；仅展示已有记录，不判断新增或删除。':mode==='same'?'两条档案提示词逐行文字相同（已忽略换行符格式）；生成模型及其他条件仍可能不同。':mode==='whole'?'至少一份提示词超过 250 行，未逐行对齐；已标出不同全文，请结合原文核对。':`按原文顺序对齐后：A 有 ${counts[0]} 行不同，B 有 ${counts[1]} 行不同。空行与空格也参与比较。`;
    $('atPromptDiffSummary').textContent='查看两图提示词差异'+(mode==='same'?' · 文字相同':mode==='lines'?` · A ${counts[0]} 行 / B ${counts[1]} 行不同`:'');$('atPromptDiffStatus').textContent=message;
    records.forEach((r,index)=>{
      const side=index===0?'A':'B',section=h('section');section.dataset.diffSide=side;
      section.append(h('h3',`${side} · ${r.scene||'外部成图'}`),h('p',!String(r.prompt||'').trim()?'未记录实际生成提示词':r.promptSource==='api'?'API 请求提示词':r.promptSource==='external-user'?'用户记录的实际提示词':'档案提示词（来源未标注，请核对）','at-muted'));
      if(String(r.prompt||'').trim()){
        const pre=h('pre');pre.setAttribute('aria-label',side+' 图档案提示词逐行对照');
        lines[index].forEach((text,i)=>{const changed=marks[index][i],line=h('span',`${changed?'≠':'='} ${i+1} | ${text}`,'at-prompt-diff-line'+(changed?' at-prompt-diff-changed':''));line.dataset.line=String(i+1);if(mode==='missing'||mode==='whole')line.textContent=`${i+1} | ${text}`;pre.append(line);});section.append(pre);
      }else section.append(h('p','没有可供比较的原提示词；导入时简报不作为生成来源。','at-muted'));
      $('atPromptDiffGrid').append(section);
    });
  }
  function renderResultCompare(){
    resultCompareIds=resultCompareIds.filter(id=>imageRecords.some(x=>x.id===id));
    renderPromptDiff();
    const order=resultCompareIds.map(id=>imageRecords.find(r=>r.id===id));$('atResultCompareOrderStatus').textContent=order.length===2?`当前 A：${order[0].scene||'外部成图'}；B：${order[1].scene||'外部成图'}。A/B 只表示展示顺序，不代表优劣。`:'先选满两张成图，即可交换 A/B 展示顺序。';
    updateCompareExportControls();
    $('atResultCompareCount').textContent=`成图对照 · ${resultCompareIds.length} / 2`;
    $('atResultCompareOpen').disabled=resultCompareIds.length!==2;$('atResultCompareClear').disabled=!resultCompareIds.length;
    $('atResultComparePicks').replaceChildren();$('atResultCompareGrid').replaceChildren();
    for(const [i,id] of resultCompareIds.entries()){
      const r=imageRecords.find(x=>x.id===id),title=r.scene||'外部成图';
      const chip=h('button',`${i===0?'A':'B'} · ${title} ×`,'at-compare-chip');chip.title=r.project||'未关联项目';chip.setAttribute('aria-label','移出成图对照'+title);chip.onclick=()=>{toggleResultCompare(id);$('atArchiveFilter').focus();};$('atResultComparePicks').append(chip);
      const card=h('article',undefined,'at-result-compare-card');card.dataset.resultId=id;
      const img=h('img'),size=h('span','尺寸读取中');img.alt=title+' · 档案成图';img.onload=()=>{size.textContent=`${img.naturalWidth} × ${img.naturalHeight} px`;};img.onerror=()=>{size.textContent='图片无法读取';};img.src=r.image;
      const body=h('div',undefined,'at-result-compare-info'),meta=h('p',undefined,'at-muted');meta.append(size,document.createTextNode(' · '+({pending:'待审',changes:'需修改',approved:'可交付'}[r.review]||'待审')));
      body.append(h('small',(i===0?'A':'B')+' / '+(r.project||'未关联项目')),h('h3',title),meta,h('p','来源记录：'+(r.model||'来源未记录'),'at-muted'));
      if(r.note)body.append(h('p','审核意见：'+r.note,'at-result-review'));
      const detail=h('details');detail.open=true;detail.append(h('summary','提示词与风格记录'));
      const promptLabel=!r.prompt?'未记录实际生成提示词':r.promptSource==='api'?'API 请求提示词':r.promptSource==='external-user'?'用户记录的实际提示词':'档案提示词（来源未标注）';
      detail.append(h('p',promptLabel,'at-muted'));if(r.prompt)detail.append(h('pre',r.prompt));
      if(r.briefPrompt){const brief=h('details');brief.append(h('summary','导入时项目简报（非生成来源）'),h('pre',r.briefPrompt));detail.append(brief);}
      const refs=(Array.isArray(r.styles)?r.styles:[]).map(id=>{const x=byId(id);return x?`${x.zh} [${id}]`:String(id);});detail.append(h('p','记录的风格：'+(refs.join(' · ')||'未记录'),'at-muted'));
      body.append(detail);card.append(img,body);$('atResultCompareGrid').append(card);
    }
  }
  let inspectOpener,inspectPromptVersion=0;
  function setInspectMode(native){
    $('atInspectViewport').classList.toggle('at-inspect-native',native);$('atInspectViewport').scrollTo(0,0);
    $('atInspectFit').setAttribute('aria-pressed',String(!native));$('atInspectNative').setAttribute('aria-pressed',String(native));
    const img=$('atInspectImage');if(img.naturalWidth)$('atInspectSize').textContent=`${img.naturalWidth} × ${img.naturalHeight} px · ${native?'原尺寸':'适应窗口'}`;
  }
  function inspectResult(record,opener){
    inspectOpener=opener;
    const promptToken=++inspectPromptVersion,promptRecord={prompt:String(record.prompt||''),promptSource:record.promptSource},hasPrompt=!!promptRecord.prompt.trim(),known=['api','external-user'].includes(promptRecord.promptSource),copyButton=$('atInspectPromptCopy');
    $('atInspectPromptDetails').open=false;$('atInspectPromptText').textContent=hasPrompt?promptRecord.prompt:'未记录实际生成提示词';
    $('atInspectPromptSource').textContent=!hasPrompt?'未记录实际生成提示词；导入简报和当前项目最新稿不能代替本图来源。':promptRecord.promptSource==='api'?'API 请求提示词记录':promptRecord.promptSource==='external-user'?'用户提供的实际提示词记录':'档案提示词（来源未标注，请核对实际生成条件）';
    copyButton.disabled=!hasPrompt;copyButton.textContent=hasPrompt?(known?'复制本图提示词':'复制档案提示词'):'未记录实际提示词';
    $('atInspectPromptStatus').textContent=hasPrompt?'仅复制这张图的档案提示词，不包含导入简报或当前项目改稿。':'没有可复制的实际提示词。';$('atInspectPromptFallback').hidden=true;$('atInspectPromptFallback').value='';
    $('atInspectBrief').hidden=!record.briefPrompt;$('atInspectBrief').open=false;$('atInspectBriefText').textContent=record.briefPrompt||'';
    copyButton.onclick=()=>{if(copyButton.disabled)return;copyRecordedPrompt(promptRecord,copyButton,$('atInspectPromptStatus'),$('atInspectPromptFallback'),()=>promptToken===inspectPromptVersion&&$('atInspectDialog').open);};
    const img=$('atInspectImage');img.onload=null;img.onerror=null;img.removeAttribute('src');
    $('atInspectFit').disabled=true;$('atInspectNative').disabled=true;setInspectMode(false);$('atInspectSize').textContent='正在读取图片…';
    $('atInspectSource').textContent=(record.project||'未关联项目')+' / '+(record.scene||'外部成图').slice(0,120)+' · '+(record.model||'来源未记录');
    img.alt=(record.scene||'外部成图')+' · 档案原图';
    img.onload=()=>{$('atInspectFit').disabled=false;$('atInspectNative').disabled=false;setInspectMode(false);};
    img.onerror=()=>{$('atInspectSize').textContent='图片无法读取，请尝试下载原图或重新导入。';$('atInspectFit').disabled=true;$('atInspectNative').disabled=true;};
    img.src=record.image;$('atInspectDialog').showModal();
  }
  function deliverySelection(){
    const all=imageRecords.filter(r=>r.projectId===current.id),approvedOnly=$('atDeliveryScope').value==='approved';
    return {all,approvedOnly,images:approvedOnly?all.filter(r=>r.review==='approved'):all,label:approvedOnly?'仅可交付':'全部成图（含待审 / 需修改）'};
  }
  function updateDeliverySummary(visibleCount){
    const {all,images,label}=deliverySelection();$('atDeliveryZip').disabled=zipBusy||!imagesReadable||!images.length;$('atArchiveStatus').textContent=`当前项目：${current.name||'未命名项目'}。档案显示 ${visibleCount} 张。交付范围：${label}，将导出 ${images.length} / ${all.length} 张（当前项目）。`;
  }
  async function copyRecordedPrompt(record,button,status,fallback,isCurrent=()=>true){
    const text=String(record.prompt||'');if(!text.trim())return;
    const known=['api','external-user'].includes(record.promptSource),done=known?'已复制本图记录的提示词。':'已复制档案提示词（来源未标注），请核对实际生成条件。';
    button.disabled=true;status.textContent='正在复制…';fallback.hidden=true;
    try{
      if(!navigator.clipboard?.writeText)throw Error('no clipboard');
      await navigator.clipboard.writeText(text);if(isCurrent())status.textContent=done;
    }catch{
      if(!isCurrent())return;
      fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();
      let copied=false;try{copied=document.execCommand('copy');}catch{}
      status.textContent=copied?done:'自动复制不可用，已选中本条档案提示词，请按 Ctrl+C 或长按复制。';
    }finally{if(isCurrent())button.disabled=false;}
  }
  function revisionTask(record,note){
    const changes=String(note||'').trim();if(!changes)return '';
    const recorded=String(record.prompt||''),source=record.promptSource==='api'?'API 请求提示词记录':record.promptSource==='external-user'?'用户提供的实际提示词记录':'档案提示词（来源未标注，请核对）';
    const styles=(record.styles||[]).map(id=>`${byId(id)?.zh||id} [${id}]`).join(' · ');
    return ['图片返修任务','请修改随本任务上传的原图；如果尚未收到原图，请先提醒我上传，不要仅凭文字重新生成。',`档案项目：${record.project||'未记录'}`,`场景：${record.scene||'未记录'}`,`档案来源记录：${record.model||'未标注'}`,'','本次修改要求（用户填写）：',changes,'','未要求修改的部分尽量保持一致；若要求互相冲突，请先说明。',styles?'原图风格记录（供核对）：'+styles:'原图未记录可核对的风格。','',recorded.trim()?`${source}（仅供理解原图，不代替本次修改要求）：\n${recorded}`:'原图未记录实际生成提示词；请以收到的原图和上述修改要求为准。'].join('\n');
  }
  async function copyRevisionTask(text,status,fallback){
    status.textContent='正在复制返修任务…';fallback.hidden=true;
    const done='已复制点击时的返修任务；请从这张卡片下载原图，并在外部工具中一起上传。';
    try{if(!navigator.clipboard?.writeText)throw Error('no clipboard');await navigator.clipboard.writeText(text);status.textContent=done;}
    catch{
      fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();let copied=false;try{copied=document.execCommand('copy');}catch{}
      status.textContent=copied?done:'自动复制不可用，已选中返修任务全文，请按 Ctrl+C 或长按复制，并另行上传原图。';
    }
  }
  function archiveSearchFields(r){
    const fields=[['场景',r.scene],['档案项目',r.project],['来源记录',r.model],['审核 / 修改意见',r.note]];
    if(r.prompt)fields.push([r.promptSource==='api'?'API 请求提示词':r.promptSource==='external-user'?'用户记录的实际提示词':'档案提示词（来源未标注）',r.prompt]);
    for(const id of (r.styles||[])){const x=byId(id);fields.push(['风格记录',x?`${x.zh} [${id}] ${x.en} ${x.kw}`:String(id)]);}
    return fields.filter(([,value])=>value).map(([label,value])=>({label,value:String(value).normalize('NFKC').replace(/\s+/g,' '),search:searchText(value)}));
  }
  function archiveMatchContext(fields,terms){const context=h('p',undefined,'at-project-match');for(const field of fields.filter(f=>terms.some(t=>f.search.includes(t))).slice(0,2)){const positions=terms.map(t=>searchText(field.value).indexOf(t)).filter(i=>i>=0),start=Math.max(0,Math.min(...positions)-20),snippet=(start?'…':'')+field.value.slice(start,start+100)+(field.value.length>start+100?'…':'');context.append(h('span',field.label+'：'+snippet));}return context;}
  function clearArchiveSearch(){$('atArchiveSearch').value='';renderArchive();$('atArchiveSearch').focus();}
  function renderArchive(){
    renderResultCompare();
    const select=$('atArchiveFilter');select.replaceChildren(new Option('全部项目','all'));for(const p of projects)select.add(new Option(p.name||'未命名项目',p.id));select.add(new Option('原版导入 / 未关联项目','legacy'));
    if(!['all','legacy',...projects.map(x=>x.id)].includes(archiveFilter))archiveFilter='all';select.value=archiveFilter;
    const scoped=imageRecords.filter(r=>archiveFilter==='all'||(archiveFilter==='legacy'?!projects.some(p=>p.id===r.projectId):r.projectId===archiveFilter));
    const reviewSelect=$('atArchiveReview');reviewSelect.replaceChildren();for(const [value,label] of Object.entries(reviewLabels)){const count=value==='all'?scoped.length:scoped.filter(r=>reviewState(r)===value).length;reviewSelect.add(new Option(`${label}（${count}）`,value));}reviewSelect.value=archiveReview;
    const reviewed=scoped.filter(r=>archiveReview==='all'||reviewState(r)===archiveReview);
    const terms=searchText($('atArchiveSearch').value).trim().split(/\s+/).filter(Boolean);
    const matches=reviewed.map(r=>({r,fields:archiveSearchFields(r)})).filter(({r,fields})=>terms.every(term=>/^\d+-\d+$/.test(term)?(r.styles||[]).includes(term):fields.some(f=>f.search.includes(term))));
    const list=matches.map(x=>x.r);$('atImageList').replaceChildren();
    $('atArchiveSearchClear').disabled=!$('atArchiveSearch').value;$('atArchiveSearchCount').textContent=`显示 ${list.length} / ${reviewed.length} 张 · ${reviewLabels[archiveReview]} · 项目范围 ${scoped.length} 张 · 档案共 ${imageRecords.length} 张`;
    updateDeliverySummary(list.length);
    if(!imageRecords.length)$('atImageList').append(h('div','还没有成图。先生成一张，或导入你在其他工具制作的图片。','at-empty'));
    else if(!scoped.length)$('atImageList').append(h('div','当前项目筛选下没有成图，可切换到全部项目查看。','at-empty'));
    else if(!reviewed.length){const empty=h('div',undefined,'at-empty');empty.append(h('h3',`当前项目范围没有“${reviewLabels[archiveReview]}”成图`),h('p','切换审核状态继续查看，原图片与审核记录仍保留。'));const all=h('button','查看全部审核状态');all.onclick=()=>{archiveReview='all';renderArchive();$('atArchiveReview').focus();};empty.append(all);$('atImageList').append(empty);}
    else if(!list.length){const empty=h('div',undefined,'at-empty');empty.append(h('h3','没有匹配的成图'),h('p',`当前审核范围：${reviewLabels[archiveReview]}。试试减少关键词，或改搜场景、档案提示词、已保存的审核意见与风格。`));const clear=h('button','清除搜索，查看当前筛选全部成图');clear.onclick=clearArchiveSearch;empty.append(clear);$('atImageList').append(empty);}
    for(const {r,fields} of matches){
      const card=h('article',undefined,'at-project-card'),img=h('img');card.dataset.resultId=r.id;img.src=r.image;img.alt=r.scene||'成图';img.loading='lazy';img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','放大检查'+(r.scene||'成图'));img.title='点击查看大图与原尺寸';img.onclick=()=>inspectResult(r,img);img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspectResult(r,img);}};card.append(img);const body=h('div');body.append(h('small',r.project||'原版档案'),h('h2',r.scene||'外部成图'),h('p',r.model||'外部导入'),h('small','点击图片，放大检查细节'));
      if(terms.length)body.append(archiveMatchContext(fields,terms));
      const label=h('label','审核状态'),status=h('select');for(const [v,t] of [['pending','待审'],['changes','需修改'],['approved','可交付']])status.add(new Option(t,v));status.value=['pending','changes','approved'].includes(r.review)?r.review:'pending';label.append(status);body.append(label);
      const noteLabel=h('label','审核 / 修改意见'),note=h('textarea');note.value=r.note||'';note.maxLength=2000;note.placeholder='检查主题、主体结构、品牌一致性、文字与数据';noteLabel.append(note);body.append(noteLabel);
      if(reviewState(r)==='changes'){
        const taskButton=h('button','复制返修任务'),taskStatus=h('p',note.value.trim()?'':'请先填写具体修改意见。','at-muted at-record-prompt-status'),taskFallback=h('textarea');let copying=false;
        taskButton.dataset.revisionCopy=r.id;taskButton.disabled=!note.value.trim();taskButton.setAttribute('aria-label','复制返修任务：'+(r.scene||'外部成图'));taskStatus.id='atRevisionStatus-'+uid();taskStatus.setAttribute('role','status');taskButton.setAttribute('aria-describedby',taskStatus.id);
        taskFallback.hidden=true;taskFallback.readOnly=true;taskFallback.rows=8;taskFallback.className='at-record-prompt-fallback';taskFallback.dataset.revisionFallback=r.id;taskFallback.setAttribute('aria-label','返修任务全文，可手动复制');
        taskButton.onclick=async()=>{const text=revisionTask(r,note.value);if(!text||copying)return;copying=true;taskButton.disabled=true;try{await copyRevisionTask(text,taskStatus,taskFallback);}finally{copying=false;taskButton.disabled=!note.value.trim();}};
        note.addEventListener('input',()=>{taskButton.disabled=copying||!note.value.trim();if(!copying){taskFallback.hidden=true;taskStatus.textContent=note.value.trim()?'意见已更新，请重新复制返修任务。':'请先填写具体修改意见。';}});
        body.append(taskButton,h('p','复制当前意见，不代表审核已保存；到外部工具时请同时上传原图。','at-muted'),taskStatus,taskFallback);
      }
      const persist=async()=>{
        const next={...r,review:status.value,note:note.value},changed=reviewState(r)!==next.review;status.disabled=true;note.disabled=true;
        try{
          await writeImages([next]);Object.assign(r,next);failedReviewIds.delete(r.id);
          if(changed||(terms.length&&!terms.every(term=>/^\d+-\d+$/.test(term)?(next.styles||[]).includes(term):archiveSearchFields(next).some(f=>f.search.includes(term))))){renderArchive();const card=[...$('atImageList').children].find(e=>e.dataset.resultId===r.id);(card?.querySelector('select')||$('atArchiveReview')).focus();notify(card?'审核记录已保存':changed?`审核记录已保存，已移出“${reviewLabels[archiveReview]}”筛选；图片仍在档案中。`:'审核记录已保存，已不匹配当前搜索；图片仍在档案中。');}
          else {if(terms.length)body.querySelector('.at-project-match')?.replaceWith(archiveMatchContext(archiveSearchFields(next),terms));updateDeliverySummary(list.length);notify('审核记录已保存');}
        }catch{failedReviewIds.add(r.id);status.value=reviewState(r);notify('记录保存失败，图片保留原审核状态；修改意见仍在输入框中，请重试或备份。');}
        finally{status.disabled=false;note.disabled=false;}
      };const trackPersist=()=>{const job=persist();reviewSaveJobs.add(job);job.finally(()=>reviewSaveJobs.delete(job));};status.onchange=trackPersist;note.onchange=trackPersist;
      const detail=h('details');detail.append(h('summary','查看提示词与风格编号'));
      const hasPrompt=!!String(r.prompt||'').trim(),knownPrompt=['api','external-user'].includes(r.promptSource);
      const copyPrompt=h('button',hasPrompt?(knownPrompt?'复制本图提示词':'复制档案提示词'):'未记录实际提示词');copyPrompt.dataset.promptCopy=r.id;copyPrompt.disabled=!hasPrompt;copyPrompt.title=hasPrompt?'只复制本图记录的提示词，不包含导入时的项目简报。':'本图未记录实际提示词；导入时的简报不用于复制。';copyPrompt.setAttribute('aria-label',copyPrompt.textContent+'：'+(r.scene||'外部成图'));
      const copyStatus=h('p',hasPrompt?'':(r.briefPrompt?'本图未记录实际提示词，导入时简报仍可在下方查看。':'本图未记录实际提示词。'),'at-muted at-record-prompt-status');copyStatus.setAttribute('role','status');copyStatus.id='atPromptCopyStatus-'+uid();copyPrompt.setAttribute('aria-describedby',copyStatus.id);
      const fallback=h('textarea');fallback.hidden=true;fallback.readOnly=true;fallback.rows=8;fallback.className='at-record-prompt-fallback';fallback.setAttribute('aria-label','本条档案提示词，可手动复制');copyPrompt.onclick=()=>copyRecordedPrompt(r,copyPrompt,copyStatus,fallback);
      detail.append(copyPrompt,copyStatus,fallback,h('pre',(r.promptSource==='external-user'?'用户提供的实际提示词：\n':'')+(r.prompt||'未记录实际生成提示词')+(r.briefPrompt?'\n\n导入时项目简报提示词（非生成来源）：\n'+r.briefPrompt:'')),h('p',(r.styles||[]).map(id=>byId(id)?.zh||id).join(' · ')));body.append(detail);
      const compare=h('button',resultCompareIds.includes(r.id)?'✓ 已加入成图对照':'加入成图对照','at-result-compare-toggle');compare.dataset.resultId=r.id;compare.setAttribute('aria-pressed',String(resultCompareIds.includes(r.id)));compare.setAttribute('aria-label',(resultCompareIds.includes(r.id)?'移出成图对照':'加入成图对照')+(r.scene||'外部成图'));compare.disabled=resultCompareIds.length===2&&!resultCompareIds.includes(r.id);compare.title=compare.disabled?'已选两张，先移出一张再换入':'选择两张已有成图并排查看';compare.onclick=()=>{toggleResultCompare(r.id);$('atImageList').querySelector(`button[data-result-id="${r.id}"]`)?.focus();};body.append(compare);
      const actions=h('div',undefined,'at-actions'),a=h('a','下载图片');a.href=r.image;a.download=(r.scene||'成图').slice(0,60).replace(/[<>:"/\\|?*]/g,'_')+'.'+(r.image?.match(/^data:image\/(\w+)/)?.[1]||'png');actions.append(a);
      const linked=projects.find(p=>p.id===r.projectId),openLinked=h('button',linked?'打开关联方案':'关联方案不可用');openLinked.dataset.projectOpen=r.id;openLinked.disabled=!linked;openLinked.title=linked?`打开「${linked.name||'未命名项目'}」的最新保存版本，按场景名称定位；不会恢复历史提示词。`:'本机没有对应项目编号的方案；请导入原方案备份，不按同名项目匹配。';openLinked.onclick=()=>openRecordedProject(r);actions.append(openLinked);
      if(!linked)body.append(h('p','原方案已删除、未导入或此图未关联方案；图片与记录仍可查看。','at-muted'));
      const reuse=h('button','复用这套风格');reuse.dataset.styleReuse=r.id;const reuseCount=Object.keys(reusableStyles(r).slots).length;reuse.disabled=!reuseCount;if(!reuseCount){reuse.textContent='未记录可复用风格';reuse.title='本档案没有创作台支持的五类词条记录；不从图片猜测。';}reuse.onclick=()=>openStyleReuse(r,reuse);actions.append(reuse);
      const remix=h('button','关联副本到当前项目');remix.onclick=()=>{if(!save())return;const next={...r,id:uid(),created:new Date().toISOString(),projectId:current.id,project:current.name,sourceId:r.sourceId||r.id,review:'pending',note:'',model:'复用成图 · '+(r.model||'外部')};writeImages([next]).then(()=>{renderArchive();notify('已加入当前项目');}).catch(()=>notify('保存失败'));};actions.append(remix);const del=h('button','删除图片');del.onclick=async()=>{if(!confirm('删除此成图及审核记录？此操作不影响方案。'))return;try{const d=await getDB();await new Promise((resolve,reject)=>{const tx=d.transaction('images','readwrite');tx.objectStore('images').delete(r.id);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});imageRecords=imageRecords.filter(x=>x.id!==r.id);window.dispatchEvent(new Event('atelier-images-changed'));renderArchive();}catch{notify('删除失败，图片保留。');}};actions.append(del);body.append(actions);card.append(body);$('atImageList').append(card);
    }
  }
  async function exportProject(p=current){download((p.name||'项目')+'-可恢复备份.json',JSON.stringify({format:'style-atelier',version:2,projects:[p],images:imageRecords.filter(r=>r.projectId===p.id)},null,2));}
  function deliver(){
    if(!save())return;const {all,images,approvedOnly,label}=deliverySelection();if(!images.length){notify(!all.length?'当前项目还没有成图，请先生成或导入。':'当前项目暂无可交付成图，请先审核，或将交付范围切为全部成图。');return;}
    const p=current,refs=Object.entries(p.slots).map(([role,id])=>`${role}：${byId(id)?.zh||id} [${id}]`).join(' / '),statuses={pending:'待审',changes:'需修改',approved:'可交付'};
    const doc=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.name)} · 作品交付</title><style>body{max-width:1100px;margin:auto;padding:40px 22px;background:#f5f3ed;color:#242c2a;font:16px/1.8 'Microsoft YaHei',sans-serif}h1{font:42px/1.3 SimSun,serif}header{border-bottom:2px solid;padding-bottom:24px;margin-bottom:32px}small{color:#626c65}article{background:#fff;padding:22px;margin:24px 0;border:1px solid #d2d8cd;break-inside:avoid}img{width:100%;max-height:720px;object-fit:contain;background:#eee}pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:13px}summary{cursor:pointer}button{padding:9px 18px}p{overflow-wrap:anywhere}@media print{button{display:none}details{display:block}article{break-inside:avoid}}</style><header><small>视觉方案与成图 / 本地导出</small><h1>${esc(p.name||'未命名项目')}</h1><p>${esc(p.use)} · ${esc(p.ratio)} · ${images.length} 张成图</p><p>导出范围：${esc(label)} · 当前项目共 ${all.length} 张，本次导出 ${images.length} 张。${approvedOnly&&all.length>images.length?`未包含 ${all.length-images.length} 张其他审核状态图片。`:""}</p><p>品牌：${esc(p.brand.name||'未设置')}<br>配色：${esc(p.brand.colors||'按项目执行')}<br>${esc(p.brand.rules)}</p><p>${esc(p.layout)}</p><p>项目归属：${esc(p.delivery.client||'未填写')}<br>交付内容与规格：${esc(p.delivery.scope||'未填写')}<br>修改与时间：${esc(p.delivery.revisions||'未填写')}<br>使用与素材约定：${esc(p.delivery.usage||'未填写')}</p><small>参考词条：${esc(refs)}<br>导出时为 ${new Date().toLocaleString('zh-CN')}。审核状态由项目操作者标记，交付前请复核。</small><p><button onclick="window.print()">打印 / 保存为 PDF</button></p></header>${images.map((r,i)=>`<article><small>${String(i+1).padStart(2,'0')} / ${esc(statuses[r.review]||'待审')}</small><h2>${esc(r.scene)}</h2><img src="${dataImage(r.image)?r.image:''}" alt="${esc(r.scene)}"><p>${esc(r.note||'暂无审核意见')}</p><small>来源：${esc(r.model)} · ${esc(r.created)}</small><details><summary>本图提示词</summary><pre>${esc(r.prompt||'未记录实际生成提示词')}${r.briefPrompt?'\n\n导入时项目简报（非生成来源）：\n'+esc(r.briefPrompt):''}</pre></details></article>`).join('')}<footer><p>本交付页只包含项目实际成图。生成图中的文字、数字、商标与人物素材，请按项目要求完成复核。</p></footer></html>`;
    download((p.name||'项目')+(approvedOnly?'-仅可交付':'')+'-作品交付.html',doc,'text/html;charset=utf-8');notify('已导出可离线打开的交付页');
  }
  async function exportDeliveryZip(){
    if(zipBusy)return;
    if(!imagesReadable)return notify('无法读取成图档案，请恢复读取后再导出。');
    if(!save())return;
    const project=clean(current),approvedOnly=$('atDeliveryScope').value==='approved',label=approvedOnly?'仅可交付':'全部成图';
    const output=$('atZipStatus'),button=$('atDeliveryZip');zipBusy=true;button.disabled=true;
    try{
      output.textContent=`「${project.name||'未命名项目'}」· ${label}：等待审核记录保存…`;
      while(reviewSaveJobs.size)await Promise.all([...reviewSaveJobs]);
      const all=imageRecords.filter(r=>r.projectId===project.id);
      if(all.some(r=>failedReviewIds.has(r.id)))throw Error('审核记录曾保存失败，请在对应图片卡片重新保存成功后再打包。');
      const records=all.filter(r=>!approvedOnly||reviewState(r)==='approved').map(r=>({...r,styles:[...(r.styles||[])]}));
      const blob=await window.StyleDeliveryZip.build({project,records,scope:label,onProgress:(i,n)=>{output.textContent=`「${project.name||'未命名项目'}」· ${label}：正在检查并打包 ${i} / ${n} 张…`;}});
      download((project.name||'项目')+'-'+label+'-原图与提示词.zip',blob,'application/zip');
      output.textContent=`已打包「${project.name||'未命名项目'}」· ${label} · ${records.length} 张档案原图、配套提示词与审核意见。请在浏览器下载记录中查看；这是交付包，恢复项目请另存 JSON 备份。`;
    }catch(e){output.textContent='ZIP 未导出：'+e.message+' 原图与档案仍保留。';}
    finally{zipBusy=false;button.disabled=!imagesReadable||!deliverySelection().images.length;}
  }
  let deleteTarget;
  function deleteProject(p){deleteTarget=p;$('atDeleteDialog').showModal();}
  $('atDeleteCancel').onclick=()=>$('atDeleteDialog').close();
  $('atDeleteConfirm').onclick=async()=>{
    if(!deleteTarget)return;const p=deleteTarget;
    const before=projects;projects=projects.filter(x=>x.id!==p.id);if(!storeProjects()){projects=before;return;}
    try{const d=await getDB();await new Promise((resolve,reject)=>{const tx=d.transaction('images','readwrite');for(const r of imageRecords.filter(x=>x.projectId===p.id))tx.objectStore('images').delete(r.id);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});window.dispatchEvent(new Event('atelier-images-changed'));imageRecords=imageRecords.filter(x=>x.projectId!==p.id);if(current.id===p.id){current=projects[0]?clean(projects[0]):blank();syncFields();}renderProjects();$('atDeleteDialog').close();}catch{projects=before;storeProjects();notify('删除失败，方案保留。');}
  };
  document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{clearTimeout(saveTimer);if(current.scenes.trim()||Object.keys(current.slots).length)save();go(b.dataset.route);});
  $('atLegacy').onclick=()=>{document.body.classList.remove('atelier-mode');window.scrollTo(0,0);};
  const returnButton=h('button','新版创作台');returnButton.onclick=()=>go('create');document.querySelector('#guide .guide-top').prepend(returnButton);
  const headerReturn=h('button','新版创作台');headerReturn.onclick=()=>go('create');document.querySelector('header .bar').prepend(headerReturn);
  $('atAllLibrary').onclick=()=>{document.body.classList.remove('atelier-mode','guided');window.scrollTo(0,0);};
  $('atStart').onclick=()=>$('atDesk').scrollIntoView({behavior:'smooth'});
  $('atBrowse').onclick=()=>{activeRole='主风格';page=0;renderSlots();renderStyles();$('atDesk').scrollIntoView({behavior:'smooth'});};
  for(const r of recipes)$('atTaskFilter').add(new Option(r.use,r.use));
  for(const c of CATS)$('atCategory').add(new Option(c.name,c.name));
  $('atTaskFilter').onchange=()=>{taskFilter=$('atTaskFilter').value;renderTemplates();};
  for(const id of ['atSearch','atCategory'])$(id).addEventListener(id==='atSearch'?'input':'change',()=>{page=0;renderStyles();});
  $('atCandidateMode').onchange=()=>{candidateMode=$('atCandidateMode').value;page=0;renderStyles();};
  $('atCompareOpen').onclick=()=>{renderCompare();renderTrialPrompts(index());$('atCompareDialog').showModal();};
  $('atTrialScene').onchange=()=>renderTrialPrompts();$('atTrialCopy').onclick=copyTrialPrompts;
  $('atCompareClose').onclick=()=>$('atCompareDialog').close();
  $('atCompareDialog').addEventListener('close',()=>{if(!$('atCompareOpen').disabled)$('atCompareOpen').focus();else $('atSearch').focus();});
  $('atCompareClear').onclick=()=>{compareIds=[];renderStyles();$('atSearch').focus();};
  $('atFav').onclick=()=>{favOnly=!favOnly;$('atFav').setAttribute('aria-pressed',String(favOnly));page=0;renderStyles();};
  $('atPrev').onclick=()=>{page--;renderStyles();};$('atNext').onclick=()=>{page++;renderStyles();};
  for(const id of ['atName','atRatio','atModel','atBrandName','atColors','atBrandRules','atLayout','atScenes','atAvoid','atClient','atScope','atRevisions','atUsage'])$(id).addEventListener('input',takeFields);
  $('atScenePick').onchange=showPrompt;$('atPrompt').oninput=()=>{current.overrides[index()]=$('atPrompt').value;$('atPromptMode').textContent='已手动改稿';renderSceneCoverage();schedule();};
  $('atResetPrompt').onclick=()=>{delete current.overrides[index()];showPrompt();schedule();};
  $('atCopy').onclick=()=>{$('atPrompt').value?copy($('atPrompt').value):notify('先填写一个场景。');};$('atCopySeries').onclick=()=>{series()?copy(series()):notify('先填写场景清单。');};
  $('atCopyMissingScenes').onclick=async()=>{
    if(!imagesReadable)return notify('暂时无法读取成图数量，请恢复档案读取后再复制缺图场景稿。');
    const counts=sceneRecordCounts(),parts=scenes().map((scene,i)=>counts.get(scene)?'':`【${String(i+1).padStart(2,'0')} / ${scene}】\n${promptFor(current,i)}`).filter(Boolean),text=parts.join('\n\n');
    if(!text)return notify('当前没有缺少归档图片的场景。');
    const token=++missingCopyToken,isCurrent=()=>token===missingCopyToken,button=$('atCopyMissingScenes'),status=$('atMissingCopyStatus'),fallback=$('atMissingCopyFallback'),done=`已复制点击时的 ${parts.length} 份缺图场景稿，可到外部工具继续补图。`;
    button.disabled=true;status.textContent='正在复制缺图场景稿…';fallback.hidden=true;
    try{if(!navigator.clipboard?.writeText)throw Error('no clipboard');await navigator.clipboard.writeText(text);if(isCurrent())status.textContent=done;}
    catch{if(!isCurrent())return;fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();let copied=false;try{copied=document.execCommand('copy');}catch{}status.textContent=copied?done:'自动复制不可用，已选中完整缺图场景稿，请按 Ctrl+C 或长按复制。';}
    finally{if(isCurrent())button.disabled=false;}
  };
  $('atSaveProject').onclick=()=>{clearTimeout(saveTimer);if(save())notify('方案已保存');};
  $('atSaveBrand').onclick=()=>{if(!current.brand.name.trim())return notify('先填写品牌或角色名。');const next=[{...current.brand},...brands.filter(x=>x.name!==current.brand.name)].slice(0,20);try{localStorage.setItem(brandKey,JSON.stringify(next));brands=next;renderBrands();notify('品牌要求已保存');}catch{notify('品牌保存失败，请导出项目备份。');}};
  $('atBrandPreset').onchange=()=>{const b=brands[Number($('atBrandPreset').value)];if($('atBrandPreset').value!==''&&b){current.brand={...b};syncFields();schedule();}};
  $('atProjectSearch').oninput=renderProjects;$('atProjectSearchClear').onclick=clearProjectSearch;
  $('atNewProject').onclick=()=>{if((current.scenes.trim()||Object.keys(current.slots).length)&&!save())return;if(projects.length>=50)return notify('方案库已满，请先备份并整理。');current=blank();syncFields();go('create');};
  $('atBackup').onclick=()=>{save();download('视觉风格工作台-完整备份.json',JSON.stringify({format:'style-atelier',version:2,projects,brands,images:imageRecords},null,2));};
  $('atImportProject').onclick=()=>$('atProjectFile').click();
  $('atProjectFile').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    try{
      if(file.size>100*1024*1024)throw Error('备份超过 100 MB，请拆分为单个项目后导入。');
      const data=JSON.parse(await file.text());let incoming,imgs=[];
      if(data.format==='style-atelier'&&data.version===2&&Array.isArray(data.projects)){
        if(data.projects.length>50)throw Error('备份超过 50 个项目，未导入。');incoming=data.projects.map(clean);if(data.images!==undefined&&!Array.isArray(data.images))throw Error('成图记录格式不正确。');
        if((data.images||[]).length>200)throw Error('备份超过 200 张成图，请分项目导入。');imgs=(data.images||[]).map(r=>{if(!r||typeof r.id!=='string'||!dataImage(r.image))throw Error('备份包含无法读取的图片。');return {id:r.id.slice(0,100),projectId:typeof r.projectId==='string'?r.projectId.slice(0,100):'',project:String(r.project||'').slice(0,100),scene:String(r.scene||'').slice(0,2000),prompt:String(r.prompt||'').slice(0,10000),promptSource:String(r.promptSource||'').slice(0,50),briefPrompt:String(r.briefPrompt||'').slice(0,10000),sourceId:String(r.sourceId||'').slice(0,100),styles:Array.isArray(r.styles)?r.styles.filter(id=>byId(id)):[],image:r.image,model:String(r.model||'备份导入').slice(0,200),created:String(r.created||new Date().toISOString()),review:['approved','changes'].includes(r.review)?r.review:'pending',note:String(r.note||'').slice(0,2000)};});
      }else if(data.version===1&&Array.isArray(data.styles)){
        const p=blank();p.name=String(data.name||'原版方案').slice(0,100);p.scenes=String(data.scenes||'').slice(0,6000);p.brand.rules=String(data.rules||'').slice(0,2000);for(const id of data.styles){const x=catalog.find(x=>x.id===id);if(x&&roles.includes(x.role)&&!p.slots[x.role])p.slots[x.role]=id;}incoming=[p];
      }else throw Error('请选择工作台导出的 JSON 备份。');
      if(!incoming.length)throw Error('备份没有项目。');
      if(new Set(incoming.map(p=>p.id)).size!==incoming.length)throw Error('备份内部包含重复项目编号，未导入。');
      // 同编号不覆盖本地编辑，作为副本导入并重映射关联图片。
      const map=new Map(),used=new Set(projects.map(p=>p.id));for(const p of incoming){const old=p.id;if(used.has(old)){p.id=uid();p.name+=' · 导入';}used.add(p.id);map.set(old,p.id);}imgs=imgs.map(r=>({...r,id:uid(),projectId:map.get(r.projectId)||r.projectId}));
      if(incoming.length+projects.length>50)throw Error('方案库最多 50 个项目，请先备份并整理后导入。');
      // 先校验存储容量，再写图片；失败时不改变已有方案。
      const nextBrands=[...brands];if(data.brands!==undefined&&!Array.isArray(data.brands))throw Error('品牌备份格式不正确。');for(const b of data.brands||[]){if(!b||typeof b.name!=='string')throw Error('品牌记录格式不正确。');const cleanBrand={name:b.name.slice(0,100),colors:String(b.colors||'').slice(0,200),rules:String(b.rules||'').slice(0,2000)};if(nextBrands.some(x=>JSON.stringify(x)===JSON.stringify(cleanBrand)))continue;while(nextBrands.some(x=>x.name===cleanBrand.name))cleanBrand.name+=' · 导入';nextBrands.push(cleanBrand);}if(nextBrands.length>20)throw Error('品牌库最多 20 个，请整理后导入。');
      const next=[...incoming,...projects],serialized=JSON.stringify(next),oldBrands=localStorage.getItem(brandKey);localStorage.setItem(key,serialized);try{localStorage.setItem(brandKey,JSON.stringify(nextBrands));if(imgs.length)await writeImages(imgs);}catch(err){localStorage.setItem(key,JSON.stringify(projects));if(oldBrands===null)localStorage.removeItem(brandKey);else localStorage.setItem(brandKey,oldBrands);throw err;}brands=nextBrands;renderBrands();
      projects=next;current=clean(incoming[0]);syncFields();renderProjects();if(route==='archive')renderArchive();notify(`已导入 ${incoming.length} 个项目、${imgs.length} 张成图`);
    }catch(err){notify(err.message||'导入失败，原有方案保留。');}
  };
  for(const recipe of recipes)$('atReuseUse').add(new Option(recipe.use,recipe.id));
  $('atReuseUse').onchange=()=>{$('atReuseRatio').value=recipes.find(x=>x.id===$('atReuseUse').value).ratio;};
  $('atReuseTheme').oninput=()=>$('atReuseTheme').setCustomValidity('');
  $('atReuseCancel').onclick=()=>$('atReuseDialog').close();
  $('atReuseDialog').addEventListener('close',()=>{if(route==='archive'&&reuseOpener?.isConnected)reuseOpener.focus();else if(route==='create')$('atScenes').focus();});
  $('atReuseForm').onsubmit=e=>{
    e.preventDefault();const theme=$('atReuseTheme').value.replace(/\s+/g,' ').trim();if(!theme){$('atReuseTheme').setCustomValidity('请填写新图片的主题。');$('atReuseTheme').reportValidity();return;}
    const record=imageRecords.find(x=>x.id===reuseSourceId),{slots}=reusableStyles(record);
    if(!record||!Object.keys(slots).length){$('atReuseStatus').textContent='原成图或可用风格记录已不存在，请关闭后重新选择。';return;}
    if(projects.length>=50){$('atReuseStatus').textContent='方案库已满（50 个），请先备份并整理后再新建。';return;}
    clearTimeout(saveTimer);if((current.scenes.trim()||Object.keys(current.slots).length)&&!save()){$('atReuseStatus').textContent='当前方案未能保存，请先备份后重试。';return;}
    if(projects.length>=50){$('atReuseStatus').textContent='当前方案已保留，但方案库已满，请先整理后再新建。';return;}
    const previous=current,recipe=recipes.find(x=>x.id===$('atReuseUse').value),draft=blank();draft.name='复用风格 · '+theme.slice(0,60);draft.template=recipe.id;draft.use=recipe.use;draft.ratio=$('atReuseRatio').value;draft.scenes=theme;draft.slots={...slots};current=draft;
    if(!save()){current=previous;$('atReuseStatus').textContent='新方案保存失败，原方案保留；请导出备份并检查浏览器空间。';return;}
    activeRole='主风格';page=0;$('atSearch').value='';$('atCategory').value='';favOnly=false;$('atFav').setAttribute('aria-pressed','false');candidateMode='all';$('atCandidateMode').value='all';taskFilter='';$('atTaskFilter').value='';syncFields();$('atExternalPrompt').value='';$('atReuseDialog').close();go('create');$('atDesk').scrollIntoView();$('atScenes').focus();notify('已沿用记录风格新建方案，可继续调整并复制提示词。');
  };
  $('atResultCompareExport').onclick=exportResultCompare;
  $('atResultCompareSwap').onclick=()=>{
    if(exportingResultCompare)return;
    if(resultCompareIds.length!==2||!resultCompareIds.every(id=>imageRecords.some(r=>r.id===id))){renderResultCompare();return;}
    resultCompareIds=[resultCompareIds[1],resultCompareIds[0]];renderResultCompare();$('atResultCompareOrderStatus').textContent='已交换 A/B。'+$('atResultCompareOrderStatus').textContent;$('atResultCompareSwap').focus();
  };
  $('atResultCompareOpen').onclick=()=>{renderResultCompare();if(resultCompareIds.length===2)$('atResultCompareDialog').showModal();};
  $('atResultCompareClose').onclick=()=>$('atResultCompareDialog').close();
  $('atResultCompareDialog').addEventListener('close',()=>{if(!$('atResultCompareOpen').disabled)$('atResultCompareOpen').focus();else $('atArchiveFilter').focus();});
  $('atResultCompareClear').onclick=()=>{resultCompareIds=[];renderArchive();$('atArchiveFilter').focus();};
  $('atInspectFit').onclick=()=>setInspectMode(false);$('atInspectNative').onclick=()=>{setInspectMode(true);$('atInspectViewport').focus();};
  $('atInspectClose').onclick=()=>$('atInspectDialog').close();
  $('atInspectDialog').addEventListener('close',()=>{inspectPromptVersion++;const img=$('atInspectImage');img.onload=null;img.onerror=null;img.removeAttribute('src');if(route==='archive'&&inspectOpener?.isConnected)inspectOpener.focus();});
  $('atDeliveryScope').onchange=renderArchive;
  $('atArchiveSearch').oninput=renderArchive;$('atArchiveSearchClear').onclick=clearArchiveSearch;
  $('atArchiveReview').onchange=()=>{archiveReview=$('atArchiveReview').value;renderArchive();};
  $('atDeliveryZip').onclick=exportDeliveryZip;
  $('atArchiveFilter').onchange=()=>{archiveFilter=$('atArchiveFilter').value;renderArchive();};$('atDelivery').onclick=deliver;$('atExportProject').onclick=()=>{save();exportProject();};
  $('atImportImage').onclick=()=>{if(!scenes().length)return notify('请先填写当前成图的场景，便于保存提示词。');if(!save())return;$('atImageFile').click();};
  $('atImageFile').onchange=async e=>{
    const files=[...e.target.files];e.target.value='';if(files.length>12){$('atJobStatus').textContent='一次最多导入 12 张，尚未导入。';return;}const context=imageContext(),job={...context,prompt:$('atExternalPrompt').value.trim(),briefPrompt:context.prompt,promptSource:$('atExternalPrompt').value.trim()?'external-user':'not-recorded'};let ok=0;const errors=[];
    for(const file of files){try{
      if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('格式或大小不符');
      const url=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});const check=new Image();check.src=url;await check.decode();
      await writeImages([{id:uid(),created:new Date().toISOString(),...job,image:url,model:'外部导入 · '+file.name,review:'pending',note:''}]);ok++;
    }catch{errors.push(file.name);}}
    $('atJobStatus').textContent=`已归档 ${ok} 张。${errors.length?'未导入：'+errors.join('、')+'；请选择 12 MB 内有效 PNG / JPG / WebP。':''}`;
  };
  $('atGenerate').onclick=async()=>{
    if(!apiReady||busy)return;const p=clean(current),i=index(),job=imageContext(p,i),size=$('atGenSize').value;if(!job.prompt.trim())return notify('先填写场景和提示词。');if(!save())return;busy=true;$('atGenerate').disabled=true;$('atJobStatus').textContent='正在生成一张图片，可继续编辑简报…';
    try{const response=await fetch('/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:job.prompt,size}),signal:AbortSignal.timeout(200000)});const data=await response.json();if(!response.ok)throw Error(data.error||'生成失败');if(!dataImage(data.image))throw Error('服务返回的图片格式无法读取。');
      const record={id:uid(),created:new Date().toISOString(),...job,image:data.image,model:data.model,promptSource:'api',review:'pending',note:''};
      try{await writeImages([record]);$('atJobStatus').textContent='已生成并归档到「'+job.project+'」。可到成图档案审核和下载。';}catch{download('生成图-紧急备份.json',JSON.stringify(record));throw Error('图片已生成，但浏览器保存失败。已导出图片数据备份，请勿丢弃。');}
      if(route==='archive')renderArchive();
    }catch(err){$('atJobStatus').textContent=err.message||'生成失败，请稍后重试。';}finally{busy=false;$('atGenerate').disabled=!apiReady;fusion.refreshAvailability();}
  };
  async function init(){
    if(!projects.length)applyRecipe(recipes[0],true);else syncFields();renderBrands();$('atProjectCount').textContent=projects.length;
    await readImages();renderSceneResults();go(location.hash.slice(1));
    if(location.protocol==='http:'&&location.hostname==='127.0.0.1'){
      try{const res=await fetch('/api/status');if(!res.ok)throw Error();const data=await res.json();apiReady=data.configured===true;apiModel=String(data.model||'');}catch{}
    }
    $('atApiBadge').textContent=apiReady?'已配置 API':'可导入成图';$('atGenerate').disabled=!apiReady;
    const info=apiReady?`服务已读取 API 配置，实际出图以接口响应为准。当前模型 ${apiModel}。每次一张，使用你的 API 账户计费。`:'当前未连接生图 API。可复制提示词到外部工具，生成后导入；直接生图请运行本地启动器并配置 API。';
    $('atApiStatus').textContent=info;$('atHelpApi').textContent=info;fusion.refreshAvailability();
  }
  window.addEventListener('beforeunload',()=>{if(current.scenes.trim()||Object.keys(current.slots).length){clearTimeout(saveTimer);save();}});
  window.addEventListener('atelier-images-changed',()=>{renderSceneResults();if(route==='create')renderStyles();});
  window.addEventListener('fusion-images-changed',async()=>{await readImages();renderSceneResults();if(route==='archive')renderArchive();if(route==='create')renderStyles();});
  init().catch(()=>{document.body.classList.remove('atelier-mode');notify('新版初始化失败，已切回原版工具。原有数据保留。');});
})();
