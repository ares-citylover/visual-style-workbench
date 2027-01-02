/* Offline stored ZIP. Original image bytes, no dependencies or network calls. */
(()=>{
  'use strict';
  const utf8=new TextEncoder(),MAX_BYTES=200*1024*1024,MAX_IMAGES=200;
  const table=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=(n&1)?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
  function crc32(bytes){let n=0xffffffff;for(const b of bytes)n=table[(n^b)&255]^(n>>>8);return (n^0xffffffff)>>>0;}
  function safeName(value){return String(value||'未命名场景').normalize('NFC').replace(/[\x00-\x1f\x7f<>:"/\\|?*]/g,'_').replace(/\.{2,}/g,'_').replace(/[. ]+$/g,'').slice(0,50).replace(/[. ]+$/g,'')||'未命名场景';}
  function header(size){const b=new Uint8Array(size),v=new DataView(b.buffer);return {b,u16:(o,n)=>v.setUint16(o,n,true),u32:(o,n)=>v.setUint32(o,n,true)};}
  function promptSource(r){return r.promptSource==='api'?'API 请求提示词记录':r.promptSource==='external-user'?'用户提供的实际提示词记录':'档案提示词（来源未标注，请核对）';}
  const review=r=>({approved:'可交付',changes:'需修改',pending:'待审'}[r.review]||'待审');
  async function build({project,records,scope='全部成图',onProgress=()=>{},limitBytes=MAX_BYTES}){
    if(!Array.isArray(records)||!records.length)throw Error('当前交付范围没有成图。');
    if(records.length>MAX_IMAGES)throw Error('超过 200 张，请拆分项目后导出。');
    const limit=Math.min(MAX_BYTES,Number.isFinite(limitBytes)&&limitBytes>0?limitBytes:MAX_BYTES);
    const parts=[],central=[],manifest=[],stamp=new Date();let offset=0,total=0;
    const year=Math.min(2107,Math.max(1980,stamp.getFullYear())),date=((year-1980)<<9)|((stamp.getMonth()+1)<<5)|stamp.getDate(),time=(stamp.getHours()<<11)|(stamp.getMinutes()<<5)|(stamp.getSeconds()>>1);
    function add(name,data){
      const bytes=typeof data==='string'?utf8.encode(data):data,n=utf8.encode(name),extra=30+n.length+bytes.length+46+n.length;
      if(total+extra+22>limit)throw Error('交付包超过大小限制（默认 200 MB），请拆分项目后导出。');
      total+=extra;
      const crc=crc32(bytes),local=header(30);local.u32(0,0x04034b50);local.u16(4,20);local.u16(6,0x0800);local.u16(10,time);local.u16(12,date);local.u32(14,crc);local.u32(18,bytes.length);local.u32(22,bytes.length);local.u16(26,n.length);
      const c=header(46);c.u32(0,0x02014b50);c.u16(4,20);c.u16(6,20);c.u16(8,0x0800);c.u16(12,time);c.u16(14,date);c.u32(16,crc);c.u32(20,bytes.length);c.u32(24,bytes.length);c.u16(28,n.length);c.u32(42,offset);
      parts.push(local.b,n,bytes);central.push(c.b,n);offset+=30+n.length+bytes.length;
    }
    for(const [i,r] of records.entries()){
      if(r.projectId!==project.id)throw Error('图片归属与当前项目不符，请重新选择。');
      onProgress(i+1,records.length);
      const source=String(r.image||''),match=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=\r\n]+)$/.exec(source);
      if(!match||source.length>=18000000)throw Error(`第 ${i+1} 张图片格式或大小不可读取。`);
      if(total+Math.floor(match[2].replace(/[\r\n]/g,'').length*3/4)>limit)throw Error('交付包超过大小限制（默认 200 MB），请拆分项目后导出。');
      let binary;try{binary=atob(match[2]);}catch{throw Error(`第 ${i+1} 张图片编码损坏。`);}
      const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
      const signature=match[1]==='png'?bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71:match[1]==='jpeg'?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WEBP';
      if(!signature)throw Error(`第 ${i+1} 张图片格式与内容不符。`);
      const img=new Image();img.src=source;
      try{await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw Error();}catch{throw Error(`第 ${i+1} 张图片损坏，无法解码，请重新导入。`);}
      const stem=String(i+1).padStart(3,'0')+'-'+safeName(r.scene),imageFile='images/'+stem+'.'+(match[1]==='jpeg'?'jpg':match[1]),promptFile='prompts/'+stem+'.txt';
      const entry={id:r.id,scene:r.scene||'',imageFile,promptFile,width:img.naturalWidth,height:img.naturalHeight,review:review(r),note:String(r.note||''),prompt:String(r.prompt||''),promptSource:String(r.promptSource||''),sourceLabel:promptSource(r),briefPrompt:String(r.briefPrompt||''),styles:Array.isArray(r.styles)?r.styles.map(String):[],model:String(r.model||''),created:String(r.created||'')};
      const text=[`项目：${project.name||'未命名项目'}`,`图片：${imageFile}`,`场景：${entry.scene}`,`审核：${entry.review}`,'审核 / 修改意见：',entry.note||'未填写','',`${entry.sourceLabel}：`,entry.prompt.trim()?entry.prompt:'未记录实际生成提示词','',`来源记录：${entry.model||'未标注'}`,`风格编号记录：${entry.styles.join('、')||'未记录'}`,`档案时间：${entry.created||'未记录'}`,entry.briefPrompt?'\n导入时项目简报（非实际生成提示词）：\n'+entry.briefPrompt:''].join('\r\n');
      add(imageFile,bytes);add(promptFile,text);manifest.push(entry);img.removeAttribute('src');
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    // Whitelist project fields: never export API settings, local storage or unrelated projects.
    const summary={id:project.id,name:project.name,use:project.use,ratio:project.ratio,scenes:project.scenes,slots:project.slots,brand:project.brand,layout:project.layout,delivery:project.delivery};
    add('manifest.json',JSON.stringify({format:'rui-visual-delivery',version:1,exported:stamp.toISOString(),scope,project:summary,images:manifest},null,2));
    add('README.txt',['瑞视觉风格工作台 · 原图与提示词交付包',`项目：${project.name||'未命名项目'}`,`范围：${scope}；共 ${records.length} 张。`,'','images/：浏览器档案中的原始文件字节，保留格式与像素，不放大、不重新压缩。','prompts/：与图片同编号的提示词、审核状态和已保存的修改意见。','manifest.json：图片与文字的对应表、项目要求及档案来源。','未记录的实际提示词不会用当前草稿或项目简报补写。未知来源仅作档案记录。','审核状态由操作者填写，交付前仍需检查文字、结构及素材使用约定。','这个包用于交付和继续编辑；恢复工作台请另存“导出当前项目备份”JSON。','没有调用生图接口，也没有上传任何文件。'].join('\r\n'));
    const end=header(22);end.u32(0,0x06054b50);end.u16(8,manifest.length*2+2);end.u16(10,manifest.length*2+2);end.u32(12,central.reduce((n,b)=>n+b.length,0));end.u32(16,offset);
    return new Blob([...parts,...central,end.b],{type:'application/zip'});
  }
  window.StyleDeliveryZip=Object.freeze({build});
})();
