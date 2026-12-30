/* Static courses, trusted display strings. No identifying information in state. */
(() => {
'use strict';
const C=window.Course,log=window.LifeLog,V=window.Voice;
const $=id=>document.getElementById(id), app=$('app');
const paths={
  power:'<path d="M12 2v10M6 5a9 9 0 1 0 12 0"/>',
  homeKey:'<circle cx="12" cy="12" r="9"/><rect x="8.5" y="8.5" width="7" height="7" rx="2"/>',
  play:'<path d="M6 4c0-1.1.8-1.6 1.7-.98l13 8c1 .65 1 1.38 0 2L7.7 21C6.8 21.6 6 21 6 20Z" fill="currentColor" stroke="none"/>',
  hear:'<path d="M2 9h4l5-5v16l-5-5H2zM15 8.5a5 5 0 010 7M18 5.5a9 9 0 010 13"/>',
  ear:'<path d="M4 10a8 8 0 1114 5c-1.6 1.8-2.6 1.9-3.6 4.5A4 4 0 017 18m1-8a4 4 0 117 2.5q-2 2.2-2.5 3.5"/>',
  back:'<path d="M21 12H3m8-8-8 8 8 8"/>',
  next:'<path d="M3 12h18M13 4l8 8-8 8"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  up:'<path d="M12 21V3m-8 8 8-8 8 8"/>',
  home:'<path d="m2 11 10-8 10 8M5 9v12h5v-7h4v7h5V9"/>',
  photo:'<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-4 4 3 4-7 6 7"/>',
  camera:'<path d="M2 9q0-2.5 2.5-2.5H7l1.4-2.3q.3-.7 1.5-.7h4.2q1.2 0 1.5.7L17 6.5h2.5Q22 6.5 22 9v9q0 2.5-2.5 2.5h-15Q2 20.5 2 18Z"/><circle cx="12" cy="13" r="4.5"/><circle cx="19" cy="9.4" r=".75" stroke="none" fill="currentColor"/>',
  foot:'<g fill="currentColor" stroke="none" transform="rotate(-13 12 12)"><ellipse cx="7" cy="7.7" rx="4" ry="6.5"/><rect x="4" y="15.5" width="6" height="4.8" rx="1.8"/><ellipse cx="17" cy="11" rx="4" ry="6.5"/><rect x="14" y="19" width="6" height="4.8" rx="1.8"/></g>',
  book:'<path d="M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2zm9 2v15"/>',
  flag:'<path d="M5 22V4C10-1 14 8 20 3v11c-6 5-10-4-15 1"/>',
  light:'<path d="M9 17h6m-5 4h4M8 14a7 7 0 118 0"/>',
  snail:'<path d="M3 14a7 7 0 0114 0H2l1-1m3 1-2 4m10-4 2 4m-6-4 2-6 2 6m2-3c.5-4 5-3 5.7 0S20 16 17 14"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15l3 3 5-5"/>',
  try:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  ok:'<path d="m4 12 5 5 11-11" stroke-width="2.7"/>',
  save:'<path d="M12 2v13m-5-5 5 5 5-5M3 17v2q0 2 2 2h14q2 0 2-2v-2"/>',
  mark:'<path d="m12 2 3 6 7 1-5 5 1.2 7-6.2-3-6.2 3L7 14 2 9l7-1Z"/>',
  more:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3v.1"/>',
  risk:'<path d="m12 3 10 17H2Zm0 6v5m0 3v.1"/>',
  zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M10 7v6m-3-3h6"/>',
  phone:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M10 18h4"/>',
  buy:'<path d="M2 9h20l-2 10q-.5 2-3 2H7q-2.5 0-3-2ZM6 9l4-6m8 6-4-6m-5 10v4m6-4v4"/>',
  clinic:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10m-5-5h10" stroke-width="3"/>',
  talk:'<path d="M4 20l4-3a9 8 0 1 0-5-7q0 3 2 4zM8 10h.1m4 0h.1m4 0h.1"/>',
  road:'<path d="M11 22V2M3 4h15l3 3-3 3H3zm18 9H6l-3 3 3 3h15z"/>',
  safe:'<path d="M12 2q5 3 9 3c0 11-4 14-9 17C7 19 3 16 3 5q4 0 9-3zM8 12l3 3 5-6"/>',
  compass:'<circle cx="12" cy="12" r="9.5"/><path d="m7 17 3.5-7 6.5-3-3.5 7z"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+paths[k]+'</svg>';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(id,k,label,cls='action',aria='')=>'<button id="'+id+'" class="'+cls+'"'+(aria?' aria-label="'+esc(aria)+'"':'')+'>'+icon(k)+label+'</button>';
const round=(id,k,label)=>btn(id,k,'','round',label);
const rows=(values,fn)=>values.map(fn).join('');
const bind=(id,fn)=>{$(id).onclick=fn};
const say=(id,k)=>bind(id,()=>V.say(k,$(id)));
const mix=items=>{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a};

const topics={
  手机:['phone','mobile'],购物:['buy','veggie'],就医:['clinic','clinic'],沟通:['talk','mobile'],
  出行:['road','transit'],居家:['home','home'],安全:['safe','walk']
};
let back=null,dispose=null,nextSwipe=null,toastId=0,touch=null;
let ownsSub=false,returningHome=false;
function pushSub(){
  history.pushState({life:'sub'},'','./');
  ownsSub=true;
}
function toast(msg){
  clearTimeout(toastId);
  const el=$('toast');
  el.textContent=msg;el.hidden=false;
  toastId=setTimeout(()=>el.hidden=true,3700);
}
function view(cls,html,onBack=home,cleanup=null){
  V.stop();
  if(dispose)dispose();
  $('toast').hidden=true;
  if(!back&&onBack&&history.state?.life!=='sub'){
    if(history.state?.life==='homeAgain')history.replaceState({life:'sub'},'','./');
    else pushSub();
  }
  back=onBack;dispose=cleanup;nextSwipe=null;
  // 只收回这一页自己加的历史项。刷新或恢复页面时不能退回前一个文档。
  if(!back&&!returningHome&&history.state?.life==='sub'){
    if(ownsSub){returningHome=true;history.back()}
    else history.replaceState({life:'homeAgain'},'','./');
  }
  app.className=cls;app.innerHTML=html;app.scrollTop=0;app.focus({preventScroll:true});
  if($('back'))bind('back',onBack);
  if($('goHome'))bind('goHome',home);
  if($('slower')){
    const key=$('slower');
    const paint=()=>key.setAttribute('aria-pressed',String(V.slow()));
    paint();
    key.onclick=()=>{V.toggle();paint();$('repeat')?.click()};
  }
}
window.addEventListener('popstate',()=>{
  const action=returningHome?null:back;
  ownsSub=returningHome=false;
  if(action)action();
  // 系统返回已到首页时，不再插入一个看起来相同的首页。
  if(back&&history.state?.life!=='sub')pushSub();
  else if(!back&&history.state?.life==='sub')history.back();
});
window.addEventListener('voiceerror',()=>toast(window.AudioContext||window.webkitAudioContext?
  '没放出声音，点喇叭再听一次':'请用手机自带的浏览器听。换浏览器不会带走原进度'));
const top=(title,slow=false)=>'<header>'+round('back','back','回去')+'<h1>'+title+'</h1>'+
  (slow?round('slower','snail','慢一点'):round('goHome','home','回首页'))+'</header>';
const tell=(message,id='repeat',klass='tell')=>'<button class="'+klass+'" id="'+id+'">'+icon('hear')+'<span>'+esc(message)+'</span></button>';
const swipe=fn=>{nextSwipe=fn};
app.addEventListener('touchstart',e=>{
  touch=nextSwipe&&e.touches.length===1&&app.scrollTop+app.clientHeight>=app.scrollHeight-6?e.touches[0]:null;
},{passive:true});
app.addEventListener('touchend',e=>{
  if(!touch||!nextSwipe||!e.changedTouches.length)return;
  const p=e.changedTouches[0],dy=touch.clientY-p.clientY,dx=Math.abs(touch.clientX-p.clientX);
  touch=null;
  if(dy>58&&dy>dx*1.4){if(e.cancelable)e.preventDefault();nextSwipe()}
},{passive:false});
app.addEventListener('touchcancel',()=>touch=null);
function old(){
  try{
    const info=JSON.parse(localStorage.getItem('read-together-life60-1'));
    if(info&&Number.isInteger(info.ep)&&C.intro[info.ep])return info;
  }catch{}
  return {ep:0,pos:0};
}
const tasksDone=s=>Object.values(s.tasks).filter(t=>t.done).length;
const anchors=Array.from({length:20},(_,i)=>i*5);
const counted=(s,list)=>list.filter(i=>s.tasks[i]?.done).length;
const nextTask=()=>log.resume('task')??log.next();
function reviewTasks(s){
  const first=log.resume('review');
  return first==null?s.due:[first,...s.due.filter(i=>i!==first)];
}
const ear=(id,label)=>btn(id,'hear',label,'pill');
const art=k=>'art/'+k+'.webp';
const tile=(id,k,bg,label,detail)=>'<button id="'+id+'" class="tile"><img src="'+art(bg)+'" alt=""><span class="plate">'+icon(k)+'</span><span class="tilecopy"><strong>'+label+'</strong>'+(detail?'<small>'+detail+'</small>':'')+'</span></button>';
const strip=(id,k,label,detail,bg='',cls='')=>'<button id="'+id+'" class="strip '+cls+'">'+(bg?'<img alt="" src="'+art(bg)+'">':icon(k))+'<span><strong>'+label+'</strong>'+(detail?'<small>'+detail+'</small>':'')+'</span>'+icon('right')+'</button>';
const jump=url=>{V.stop();location.assign('./start.html'+url)};
// 仅在故事页实际开始播放后切换主线。预览封面不改变原来接着学的位置。
const introStarted='read-together-intro-started';
function resumeIntro(){
  try{
    if(localStorage.getItem(introStarted)!=='1')return;
    localStorage.removeItem(introStarted);
    journey.beginIntro();
  }catch{}
}
const wordKeys=Object.keys(C.words).sort();
const reader=window.Reader({notices:()=>notices,lines:()=>lines,pocket:()=>pocket,$,C,V,log,icon,esc,view,top,btn,round,tell,rows,bind,say,toast,home,strip,tile,ear,mix,topics,swipe,wordKeys,art,fieldStart:()=>field.start(),wordDecision:(w,action)=>decide.show(w,action)});


const phaseText={ready:'可离线学',error:'重试保存',unsupported:'未能保存',refresh:'更新课程'};
// A dropped offline.js request must not look like a download in progress.
const storageState=()=>window.Offline?.state()||{phase:document.readyState==='complete'?'error':'loading'};
function syncStorage(){
  const el=$('offlineStatus');
  if(!el)return;
  const {phase,percent=0}=storageState();
  el.dataset.state=phase;
  el.innerHTML=icon(phase==='ready'?'ok':phase==='loading'?'save':'try')+'<span>'+(phaseText[phase]||'保存中 '+Math.min(99,percent)+'%')+'</span>';
  if($('packStatus')){
    $('packStatus').textContent={
      ready:'可以断网学习了',loading:'正在保存课程 '+Math.min(99,percent)+'%',
      error:'还没存全，请联网重试',unsupported:'本次只能在线打开',refresh:'新版已存好，点这里打开'
    }[phase];
    $('packNote').textContent=phase==='ready'?'已存在这个浏览器里。清除网站数据或设备自动清理后，需要重新保存。':
      phase==='unsupported'?'用手机浏览器打开原链接，别开无痕窗口。换了浏览器，原进度不会跟过去。':
      phase==='error'?'请检查网络和可用空间，再点“重试保存”。':
      phase==='refresh'?'点“更新课程”，接着上回学。':'首次保存建议用无线网络，留在这里或先听故事。';
  }
}
window.addEventListener('offlinechange',syncStorage);
window.addEventListener('load',syncStorage,{once:true});
window.addEventListener('pageshow',e=>{
  if(e.persisted)resumeIntro();
  if(e.persisted&&!back)home();else syncStorage();
});
window.addEventListener('storage',e=>{
  if(e.key===introStarted)resumeIntro();
  if($('walk')&&e.key?.startsWith('read-together-'))home();
});
// A phone can resume the existing page tomorrow without a navigation.
let menuDate='';
document.addEventListener('visibilitychange',()=>{
  if(document.hidden||menuDate===new Date().toDateString())return;
  if($('walk'))home();
  else if($('pocketList'))reviews();
});
function storageAction(){
  const {phase}=storageState();
  if(phase==='error'||phase==='refresh'){
    if(window.Offline)window.Offline.retry();else location.reload();
  }
  else V.say(phase==='ready'?'stored':phase==='unsupported'?'browserOnly':'loadingPack',$('offlineStatus'));
}
const opportunity=()=>strip('act','camera','看图自己办','换 6 张照片，自己想办法');
// Brief clips from the original twelve episodes, without a sound track or loop.
function motion(host,bg){
  if(!['hello','offer','smile','twins'].includes(bg)||host.querySelector('video')||
    matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)return;
  const v=document.createElement('video');
  if(!v.canPlayType('video/mp4'))return;
  v.muted=true;v.playsInline=true;v.setAttribute('aria-hidden','true');
  v.className='storyFilm';v.hidden=true;
  v.onplaying=()=>{v.hidden=false};
  v.onerror=v.onended=()=>v.remove();
  host.querySelector('img').after(v);v.src='art/'+bg+'.mp4';
  v.play()?.catch(()=>v.remove());
}
const env={C,V,$,log,esc,icon,view,top,btn,round,tell,mix,rows,bind,say,toast,home,swipe,art,strip,tile,ear,motion};
const pocket=window.Pocket(env),families=window.Families({...env,wordKeys,pocket});
const field=window.FieldPractice({...env,pocket,openCamera:()=>reader.hub(),progress});
const discover=window.Discover({...env,pocket}),recall=window.Recall({...env,pocket});
const decide=window.WordDecision({...env,wordKeys,pocket});
const lines=window.LineCoach({...env,pocket});
const notices=window.Notices({...env,lines,pocket,read:()=>reader.hub()});
const journey=window.Journey({...env,old,pocket,families,notices,jump,introList,learn,reviews,reviewTasks,progress,reader,discover,recall,challenge,field,decide});
resumeIntro();
function home(){
  menuDate=new Date().toDateString();
  const s=log.summary(),intro=old(),h=journey.here(),r=recall.summary();
  const seen=intro.pos||intro.ep||Object.keys(intro.finish||{}).length;
  const today=pocket.due(),d=reviewTasks(s).length+r.due+decide.due().length+today;
  const section=(id,number,bg,title,info)=>'<button class="lane'+(h.stage===number?' current':'')+'" id="'+id+'">'+
    '<span class="laneCover"><img alt="" src="'+art(bg)+'"><b>'+number+'</b></span>'+
    '<strong>'+esc(title)+'</strong><small>'+esc(info)+'</small></button>';
  const name=h.newbie?'跟我学':'接着学';
  view('landing',
    '<section class="welcome"><button id="greet"><img class="face" alt="" src="'+art('hello')+'"><span class="heading"><strong>一起生活</strong><span class="helloListen">'+icon('hear')+' 听我说</span></span></button>'+
    '<div class="overline"><button id="offlineStatus" class="pill"></button>'+round('info','more','存到桌面和使用帮助')+'</div></section>'+
    '<section class="dashboard">'+
      '<button id="walk"><span><strong>'+name+'</strong><small>第 '+h.number+' 集　'+esc(h.title)+'</small></span>'+icon('next')+'</button>'+
      '<div class="shortcuts">'+btn('cameraHub','camera','拍字听','dailyTool')+btn('journeyMap','compass','选一集','dailyTool')+'</div>'+
      '<div class="lanes">'+
      section('story',1,seen?C.intro[intro.ep].bg:'twins',seen&&!intro.finish?.[11]?'接着看':'认字',seen&&!intro.finish?.[11]?C.intro[intro.ep].title:'12 集')+
      section('learn',2,'fresh','办事','100 件')+
      section('findQuick',3,'mobile','查字','对一对')+
      section('outQuick',4,'transit','自己用','天天练')+'</div>'+
      '<nav>'+btn('book','book','找字','dock')+btn('review','try',d?'复习 '+d:'复习','dock')+btn('progress','foot','足迹','dock')+'</nav>'+
    '</section>',null);
  syncStorage();
  bind('offlineStatus',()=>{
    const {phase}=storageState();
    if(phase==='error'||phase==='refresh')storageAction();else info();
  });
  bind('info',info);
  if(d)$('review').classList.add('dueToday');
  const cue=h.newbie?'walkWelcome':'walkHomeFour';
  bind('greet',()=>{motion($('greet'),'hello');V.say(today?['pkHome',cue]:d?['reviewNow',cue]:cue,$('greet'))});
  const next=()=>journey.go();
  bind('walk',next);swipe(next);bind('journeyMap',journey.map);bind('cameraHub',()=>reader.hub());
  bind('story',()=>jump(''));bind('learn',()=>learn());
  bind('findQuick',journey.findStart);bind('outQuick',journey.fieldStart);
  bind('book',()=>reader.browse(home));bind('review',()=>reviews());bind('progress',progress);
  if(!s.saved||!h.saved||!r.saved)toast('进度暂时存不住，可以在足迹里导出');
}

function credits(){
  const docs=[
    ['识字模型 · Apache 2.0','paddle-license.txt'],
    ['模型打包 · Apache 2.0','rapid-license.txt'],
    ['推理引擎 · MIT','ort-1.22-license.txt'],
    ['推理引擎的第三方声明','ort-1.22-third-parties.txt'],
    ['读音检索 · MIT','voice-license.txt']
  ];
  const link=(url,title)=>'<a rel="noreferrer noopener" target="_blank" href="'+url+'">'+title+'</a>';
  view('paper',top('开源与语音来源')+'<section class="pad credits">'+
    '<article><h2>照片识字</h2><p>'+link('https://github.com/PaddlePaddle/PaddleOCR','PaddleOCR')+' 的简体中文移动版检测和识别模型 PP-OCRv4，经 '+link('https://github.com/RapidAI/RapidOCR','RapidOCR')+' 1.4.4 分发。原模型未改动，另提取识别字表。网页预处理、判断和交互由本课程编写。</p>'+
    '<p>'+link('https://github.com/microsoft/onnxruntime','ONNX Runtime Web')+' 1.22.0 在本机运行。未使用联网识别服务。</p></article>'+
    '<article><h2>读音和录音</h2><p>'+link('https://github.com/zh-lx/pinyin-pro','pinyin-pro')+' 3.26.0 用于本机查询可能的读音。逐字听的轻声采用近似音节，多音字仍有可能读错。</p>'+
    '<p>普通话单音节录音为 Chen Wang 的 zh_syllabs v2，来自 '+link('https://github.com/hugolpz/audio-cmn/tree/3b48e380c5eb5d23c1d3d815d52c182a812c81c8/64k/syllabs','audio-cmn')+'。原录音适用 '+link('https://creativecommons.org/licenses/by-sa/3.0/','CC BY-SA 3.0')+'。按原字节选段打包，保留原署名和授权标签。播放时调整音量与停顿。</p>'+
    '<p>课内讲解为合成语音。单音节录音和课程讲解分开存放。</p></article>'+
    '<h2>本机许可文件</h2>'+rows(docs,([title],i)=>strip('license'+i,'book',title,''))+'</section>',info);
  docs.forEach(([title,file],i)=>bind('license'+i,async()=>{
    view('paper',top('许可文件')+'<section class="pad"><h2>'+title+'</h2><pre id="terms"></pre></section>',credits);
    const node=$('terms');
    try{
      const res=await fetch('./engine/'+file,{redirect:'error'});
      if(!res.ok)throw Error('offline');
      node.textContent=await res.text();
    }catch{node.textContent='请先联网保存完整课程。'}
  }));
}
let installEvent=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;if($('install'))$('install').hidden=false});
function info(){
  view('paper',top('放到手机桌面')+'<section class="pad">'+tell('点一下，听怎么做')+
    '<article><div class="statusLine"><h2 id="packStatus"></h2><button id="offlineStatus" class="pill"></button></div><p id="packNote"></p></article>'+
    '<button id="install" class="action" hidden>'+icon('save')+'加到主屏幕</button>'+
    '<article><h2>用手机浏览器打开</h2><p>苹果手机用 Safari，点分享按钮，选“添加到主屏幕”。</p><p>其他手机可在浏览器菜单里找“添加到主屏幕”或“安装应用”。</p><p>加好后，从桌面图标打开，连着网等到显示“可离线学”。以后都从同一个入口进来。</p></article>'+
    '<article><h2>进度跟着入口走</h2><p>照片留在本机处理。课程不保存原图，不上传识别结果。不收藏也会在这里记下练习日期、次数、用过的提示和进度。点星星再确认，才会留下这个词。桌面版和浏览器可能各自保存进度。</p>'+
    '<p>换手机、换浏览器或清除数据后，可能看不到之前的记录。开始前可先选好常用入口。</p><p>陪伴人物和部分语音由人工智能合成。遇到钱、用药和安全问题，请核对原文，向专业人员确认。</p></article>'+
    '<button class="link" id="source">开源软件与语音来源</button></section>');
  bind('source',credits);syncStorage();bind('offlineStatus',storageAction);
  $('install').hidden=!installEvent;
  bind('install',async()=>{if(!installEvent)return;const e=installEvent;installEvent=null;$('install').hidden=true;await e.prompt()});
  bind('repeat',()=>V.say(window.Offline?.state().phase==='unsupported'?'browserOnly':'install',$('repeat'),true));
  $('repeat').click();
}


function introList(onBack=progress){
  if(typeof onBack!=='function')onBack=progress;
  const s=old();
  view('paper',top('入门故事')+'<section class="pad">'+tell('十二集 · 六十个字')+
  strip('continue','play',s.pos||s.ep?'接着看':'从第一集看起',C.intro[s.ep].title,'','em')+
  '<div class="list">'+rows(C.intro,(e,i)=>'<div class="pair">'+strip('lesson'+i,null,e.title,(s.finish?.[i]?'看过 · ':'')+(e.chars||'走一趟'),e.bg)+round('lessonSay'+i,'hear','听故事名')+'</div>')+
  '</div></section>',onBack);
  say('repeat','intro');bind('continue',()=>jump(''));
  C.intro.forEach((e,i)=>{bind('lesson'+i,()=>jump('#lesson='+(i+1)));say('lessonSay'+i,'story'+i)});
  $('repeat').click();
}
function topicGrid(){
  return '<div class="topics">'+rows(Object.keys(topics),area=>tile('area'+area,topics[area][0],topics[area][1],area))+'</div>';
}
function learn(speak=true){
  const s=log.summary(),n=nextTask(s),a=counted(s,anchors);
  const title=a<20?'常用的 20 件事':'生活里的 100 件事';
  view('paper',top('生活练习')+'<section class="pad">'+
    tell((a||tasksDone(s))?title+' · 做过 '+(a<20?a:tasksDone(s))+' 件':title)+
    strip('resume','play',tasksDone(s)?'接着练':'跟我练',C.groups[C.tasks[n].group].title,'','em')+
    strip('learnFamily','book','一个字，认更多词','跟她一起找规律')+
    '<h2 class="sectionTitle">我想自己挑</h2>'+topicGrid()+
    opportunity()+strip('tryTest','compass','换个地方试试','10 个新情境，先自己选')+
    '</section>');
  say('repeat',log.resume('task')!=null?'leftOver':'learn');bind('resume',()=>{journey.beginLife();challenge(n,'task')});
  for(const area of Object.keys(topics))bind('area'+area,()=>chooseGroup(area));
  bind('act',()=>field.start(()=>learn(false)));
  bind('learnFamily',()=>families.menu(()=>learn(false)));
  bind('tryTest',()=>transferStart(()=>learn(false)));
  if(speak)$('repeat').click();
}
function chooseGroup(area){
  const {tasks}=log.summary(),gs=C.groups.map((g,i)=>({...g,i})).filter(g=>g.area===area);
  view('paper',top(area)+'<section class="pad">'+tell('挑一件事，听一听')+
    rows(gs,g=>'<article class="group"><div class="pair"><div><h2>'+g.title+'</h2><small>'+g.cue+'</small></div>'+round('cue'+g.i,'hear','听这一组')+'</div><div class="list">'+
    rows(C.tasks.slice(5*g.i,5*g.i+5),(t,j)=>{
      const id=5*g.i+j;
      return '<div class="pair">'+strip('job'+id,null,t.title,tasks[id]?.done?'练过了':'',t.bg)+round('jobSay'+id,'hear','听要做的事')+'</div>';
    })+'</div></article>')+'</section>',()=>learn(false));
  say('repeat','pickGroup');
  gs.forEach(g=>{
    say('cue'+g.i,g.say);
    for(let id=g.i*5;id<g.i*5+5;id++){
      bind('job'+id,()=>{
        journey.beginLife();
        challenge(id,'task',{area,ids:gs.flatMap(h=>[0,1,2,3,4].map(i=>h.i*5+i)),back:()=>chooseGroup(area)});
      });
      say('jobSay'+id,C.tasks[id].say);
    }
  });
  V.say([topics[area][0],'pickGroup'],$('repeat'));
}
function transferStart(onBack=progress){
  const s=log.summary(),seen=Object.keys(s.test).length,n=log.resume('test')??C.test.findIndex((_,i)=>!s.test[i]);
  view('paper',top('换个地方试试')+'<section class="pad"><img class="panorama" src="'+art('offer')+'" alt="">'+
    tell(n===-1?'换个样子，再练一遍':'先听要办的事，自己选')+
    '<article><h2>换了说法，你来试试</h2><p>共 10 件。听完再选，第一下单独记。练错了可以重来，不会的先放一放。</p>'+
    '<p>已试 '+seen+' 件。'+(n===-1?'接下来是重练，第一次的记录会留着。':'')+'</p></article>'+
    btn('testGo','play',n>0?'接着来':'开始','action gold')+'</section>',onBack);
  say('repeat',n===-1?'repeatTest':'test');
  bind('testGo',()=>challenge(Math.max(n,0),'test',{back:onBack,ids:C.test.map((_,i)=>i)}));
  $('repeat').click();
}
function reviews(){
  menuDate=new Date().toDateString();
  const s=log.summary(),n=reviewTasks(s).length,w=s.weak.length;
  const week=recall.summary();
  const words=decide.due(),pk=pocket.summary();
  const shelf=strip('pocketList','mark','我留下的词',pk.due?'今天练 '+pk.due+' 个':pk.total?pk.total+' 个 · 隔天再认':'听到想记的词，点星星','',pk.due?'em':'');
  view('paper',top('回头看看')+'<section class="pad">'+tell(n?'今天回头看 '+n+' 件事':'常用的字，多见几回')+
    (pk.due?shelf:'')+
    (week.due?strip('weekly','flag',week.dueToday?'隔七天，再来试试':'换个地方补练',week.due+' 件，先自己选','','em'):'')+
    (words.length?strip('savedWords','mark','留下的词再见一面',words.length+' 个，隔了七天再认'):'')+
    (n?strip('due','try','今天要复习的',n+' 件 · 先自己试','','em'):strip('learn','play','跟我练','学过的事，隔天再来试','','em'))+
    (w?strip('weak','light','再练一练',w+' 件还想想'):'')+
    (pk.due?'':shelf)+
    (s.stars.length?strip('shelf','book','以前留下的词',s.stars.length+' 个'):'')+
    strip('noticeReview','book','看牌子办事','换个说法，再去办一次')+
    strip('transfer','compass','换个地方试试','先自己选一次')+
    opportunity()+strip('reviewDiary','book','入门课的复习','回到十二个小故事')+
    '<article><h2>隔几天再认一认</h2><p>练过的事，隔天再来。自己听完就选对，下一次隔两天，再隔四天。需要帮忙的，明天再见。</p></article></section>');
  if(week.due)bind('weekly',journey.weekOffer);
  if(words.length)bind('savedWords',()=>decide.review(reviews));
  if(n)bind('due',()=>{
    const ids=reviewTasks(s);
    challenge(ids[0],'review',{ids,back:reviews});
  });
  else bind('learn',()=>learn());
  if(w)bind('weak',()=>{journey.beginLife();challenge(s.weak[0],'task',{ids:s.weak,back:reviews})});
  bind('act',()=>field.start(reviews));
  bind('pocketList',()=>pocket.open(reviews));
  if($('shelf'))bind('shelf',()=>reader.shelf(reviews));
  bind('reviewDiary',()=>jump('#diary'));
  bind('noticeReview',()=>notices.menu(reviews));
  bind('transfer',()=>transferStart(reviews));
  const intro=week.dueToday?'walkWeek':week.due?'walkReviewLate':words.length?'walkReturn':n?'retention':'foot';
  say('repeat',[...(pk.due?['pkFirst']:[]),intro,...(week.due?['walkFlag']:[]),...(words.length?['walkSavedFlag']:[])]);$('repeat').click();
}


function challenge(id,mode,session={}){
  const test=mode==='test',review=mode==='review',base=(test?C.test:C.tasks)[id];
  const s=log.summary(),goBack=session.back||(()=>learn(false));
  const level=s.tasks[id]?.level||0;
  const t=review&&id%5===0&&level>0?{...base,...C.reviews[(level===1?0:20)+id/5]}:base;
  const badge=test?'换个地方 · '+(id+1)+' / 10':review?'回头看看':C.groups[t.group].area+' · 练习';
  const lesson=mode==='task'&&!session.area&&!session.ids?Math.floor((id%5*C.groups.length+Math.floor(id/5))/5):null;
  const heading=session.heading||(lesson!==null?'第 '+(C.intro.length+lesson+1)+' 集 · '+C.groups[t.group].area:'');
  let hintTimer,closed=false,done=false,heard=false,buttons,helpMode=false,tries=0;
  const variant=test?2+id%2:review?(1+(s.tasks[id]?.level||0))%4:((s.tasks[id]?.rounds||0)+id)%4;
  const clean=()=>{log.finish();clearTimeout(hintTimer);closed=true};
  view('activity',
    '<div class="activityArt" style="background-image:url('+art(t.bg)+')"></div>'+
    top(heading?'<span class="narrator"><img src="'+art('offer')+'" alt="">'+esc(heading)+'</span>':badge,true)+'<section class="work">'+tell(t.question,'repeat','question')+
    '<div id="board"></div><div id="result" role="status"></div><div class="tools" id="tools"></div></section>',goBack,clean);
  const a=log.enter(id,mode);
  function changed(){
    home();
    toast('别的页面已经练过这一步，请点黄箭头接着学');
    V.say('walkBack',$('greet'));
  }
  function pass(){if(!log.skip())return changed();advance()}
  if(!a)return changed();
  if(a.done||a.skipped){goBack();return}
  tries=a.tries;
  const goal=t.labels[0];
  let options=mix(t.labels),timerPlayed=false;
  function draw(){
    buttons=SceneBoard.render($('board'),{title:t.title,kind:t.kind,labels:options,variant,onPick:pick});
  }
  function later(){
    clearTimeout(hintTimer);
    if(test||done||closed||timerPlayed)return;
    hintTimer=setTimeout(()=>{
      if(done||helpMode||closed||document.hidden||app.querySelector('.speaking'))return;
      timerPlayed=true;
      $('help').classList.add('beckon');
      V.say('tryTap',$('help'));
    },14000);
  }
  function baseTools(){
    $('result').innerHTML='';
    $('tools').innerHTML=(!test||tries?btn('help','ear','帮我读','action calm'):'')+btn('pass','right','先放放','action muted');
    if($('help'))bind('help',()=>listenMode());
    bind('pass',pass);
  }
  async function ask(first=false){
    clearTimeout(hintTimer);
    const guide=first&&mode==='task'&&!Object.keys(s.tasks).length&&!a.help&&!tries;
    const question=guide?['first',t.say]:[t.say];
    if(first&&session.lead&&!a.help&&!tries)question.unshift(session.lead);
    const success=await V.say(question,$('repeat'));
    if(closed||done)return;
    if(success){heard=true;later()}
  }
  function listenMode(requested=true){
    clearTimeout(hintTimer);
    // An invitation after two misses is not a request to hear a hint.
    if(requested&&!log.help())return changed();
    helpMode=true;
    for(const b of buttons)b.classList.remove('wrong');
    $('result').textContent='点哪一块，就听哪一块';
    $('tools').innerHTML=btn('choose','ok','我来选','action gold')+btn('pass','right','先放放','action muted');
    bind('choose',()=>{
      helpMode=false;
      options=mix(t.labels);draw();baseTools();
      ask();
    });
    bind('pass',pass);
    V.say('listenMode',$('choose'));
  }
  function explainChoice(label){
    pocket.exposed(label);
    $('result').innerHTML='<button class="gloss" id="longWord">'+icon('hear')+'<span><b>'+label+'</b>　'+esc(C.words[label].gloss)+'</span></button>';
    bind('longWord',()=>V.say(C.words[label].explain,$('longWord')));
    bind('word',()=>reader.word(label,advance));
  }
  function pick(i){
    if(closed)return;
    const label=options[i],button=buttons[i],entry=C.words[label];
    clearTimeout(hintTimer);
    if(done||helpMode){
      for(const b of buttons)b.classList.remove('spoken');
      button.classList.add('spoken');
      if(done)explainChoice(label);
      else{
        if(!log.help())return changed();
        pocket.exposed(label);
        $('result').textContent=entry.gloss;
      }
      V.say(entry.explain||entry.read,button);
      return;
    }
    const ok=label===goal;
    const resolvingDraft=review&&ok&&log.resume('task')===id;
    if(!log.pick(ok,heard))return changed();
    tries++;
    for(const b of buttons)b.classList.remove('wrong');
    if(ok){
      if(resolvingDraft)journey.advanceSelected(id);
      session.resolved?.();
      done=true;button.classList.add('win');
      $('tools').innerHTML=btn('word','book','学这个词','action calm')+btn('advance','next','下一件','action gold');
      bind('advance',advance);explainChoice(goal);
      bind('repeat',()=>V.say(t.say,$('repeat')));
      V.say(!Object.keys(s.tasks).length&&!test?[t.ok,'showWord']:t.ok,$('longWord'));
      swipe(advance);
    }else{
      button.classList.add('wrong');
      baseTools();
      $('result').textContent='再看看，点耳朵能听意思';
      $('help').classList.add('beckon');
      if(tries>=2){listenMode(false);return}
      V.say(test?['testWrong','tryTap']:'miss',$('help')).then(ok=>{if(ok)later()});
    }
  }

  function advance(){
    if(lesson!==null&&done&&!session.fillOne&&journey.wordBridge(id,s,goBack,continueLearning))return;
    continueLearning();
  }
  function continueLearning(){
    if(session.after)return session.after();
    const after=log.summary(),j=session.ids?.indexOf(id)??-1;
    if(j!==-1){
      const n=session.ids[j+1];
      if(n!==undefined)challenge(n,mode,session);
      else finishSet(test?'testDone':review?'reviewDone':session.area?'doneSet':'weakDone',goBack);
      return;
    }
    if(tasksDone(after)===100&&tasksDone(s)!==100)finishSet('done100',goBack);
    else if(anchors.every(i=>after.tasks[i])&&!anchors.every(i=>s.tasks[i]))journey.bridgeCore(true);
    else if(log.next()===id&&!done)finishSet('pauseOne',goBack);
    else challenge(log.next(),'task');
  }
  draw();baseTools();bind('repeat',()=>ask());ask(true);
}
function finishSet(kind,returnTo){
  const title={
    pauseOne:'这件事先放一放',done100:'100 件事，都练过了',
    reviewDone:'今天的复习走完了',weakDone:'回头又练了一遍',doneSet:'这一组走完了',testDone:'换了 10 个地方'
  }[kind];
  const next=kind==='pauseOne'?()=>learn(false):kind==='done100'?journey.findStart:kind==='testDone'?journey.fieldStart:kind==='reviewDone'||kind==='weakDone'?reviews:()=>challenge(log.next(),'task');
  view('paper',top('一起生活')+'<section class="pad"><img src="'+art('smile')+'" class="panorama" alt="">'+tell(title)+
    strip('more','next',kind==='done100'?'自己查字':kind==='testDone'?'认身边的字':kind==='reviewDone'||kind==='weakDone'?'回到复习':'接着练','','','em')+
    opportunity()+(kind==='done100'?strip('transfer','compass','换个地方试试','先听，再自己选'):'')+
    strip('progress','foot','看看我的足迹','')+'</section>',returnTo);
  bind('act',()=>field.start(returnTo));
  say('repeat',kind==='pauseOne'?'pass':kind);bind('more',next);bind('progress',progress);
  if($('transfer'))bind('transfer',()=>transferStart(returnTo));
  $('repeat').click();
}
function progress(){
  const s=log.summary(),os=old(),num=Object.keys(os.finish||{}).length, first=items=>Object.values(items).filter(t=>t.first==='solo').length;
  const r=Object.values(s.tasks).filter(t=>t.level===3).length, a=counted(s,anchors);
  const week=recall.summary(),pk=pocket.summary(),total=reviewTasks(s).length+week.due+decide.due().length+pk.due;
  const nt=notices.summary();
  const saved=s.saved&&week.saved&&journey.here().saved&&nt.saves&&pk.saved;
  view('paper',top('我的足迹')+'<section class="pad">'+tell(saved?'记在这台设备上':'暂时存不住，先导出记录')+
    '<article class="numbers"><div><strong>'+tasksDone(s)+'</strong>件<small>练对过</small></div><div><strong>'+first(s.tasks)+'</strong>件<small>听完独立首选对</small></div><div><strong>'+r+'</strong>件<small>复习过三轮</small></div></article>'+
    strip('myWalk','compass','四段路 · 选一集','想从哪儿走都行')+
    strip('findHistory','light','自己认字的足迹','查字、换地方和七天再试')+
    strip('doReview','try','回头看看',total?'今天 '+total+' 件要复习':'隔天再来看看')+
    strip('myPocket','mark','我留下的词',pk.total+' 个 · 今天待练 '+pk.due+' 个')+
    (pk.rounds?'<article><h2>隔天再认</h2><p>准时练 '+pk.onTime+' 回，补练 '+pk.late+' 回。</p><p>准时练习中，自报想起 '+pk.recalled+' 回，重听 '+pk.listened+' 回，看过释义或提示 '+pk.helped+' 回。</p>'+
      (pk.senseAttempts?'<p>辨词义、听意思找词，首次自己选对 '+pk.senseCorrect+' / '+pk.senseAttempts+' 回。</p>':'')+
      (pk.attempted?'<p>换个情境首次自己选对 '+pk.firstCorrect+' / '+pk.attempted+' 回。</p>':'')+'</article>':'')+
    (s.stars.length?strip('bookmarks','book','以前留下的词',s.stars.length+' 个'):'')+
    strip('noticeLog','book','看牌子办事',nt.done+' / '+nt.count+' 张练对过')+
    (nt.done||nt.miss?'<article><h2>练习里，第一次怎么选的</h2><p>自己看对 '+nt.solo+' 次，点了朗读再选对 '+nt.spoke+' 次，点了意思再选对 '+nt.help+' 次，第一次没选对 '+nt.miss+' 次。'+(nt.saves?'':'这次暂时没存好。')+'</p><p>只算练习，没记录现实中办没办成。</p></article>':'')+
    strip('myStory',null,'入门故事','走过 '+num+' / 12 集 · 选集',C.intro[os.ep].bg)+
    strip('myPractice',null,'生活练习','常用的 '+a+' / 20 件','veggie')+
    opportunity()+strip('myTransfer',null,'换个地方试试','已试 '+Object.keys(s.test).length+' / 10 · 独立首选对 '+first(s.test)+' 件','walk')+
    strip('check','book','看每天的记录','查字、练习和复习')+'</section>');
  say('repeat',saved?['foot','walkFootHelp']:'noSave');bind('doReview',reviews);bind('myStory',introList);
  bind('noticeLog',()=>notices.menu(progress));
  bind('myWalk',journey.map);bind('findHistory',journey.history);
  bind('act',()=>field.start(progress));
  bind('myPractice',()=>learn(false));bind('check',diary);bind('myPocket',()=>pocket.open(progress));
  if($('bookmarks'))bind('bookmarks',()=>reader.shelf(progress));
  bind('myTransfer',()=>transferStart());
  $('repeat').click();
}


function diary(){
  const s=log.summary(),days=Object.entries(s.days).sort((a,b)=>b[0].localeCompare(a[0]));
  const counts=t=>['solo','help','miss','skip','early'].map(k=>Object.values(t).filter(v=>v.first===k).length);
  const detail=(title,t)=>'<h2>'+title+'</h2><p>'+['听完独立选对','求助后选对','选错','先放放','没听完选对'].map((v,i)=>v+' '+counts(t)[i]).join('　')+'</p>';
  const m=field.summary();
  const line=v=>'拍照 '+v.camera+' 次，选图 '+v.album+' 次，试用样图 '+v.demo+' 次，点图查找 '+v.manual+' 次。听完读音 '+v.heard+' 次，听完解释 '+v.meaning+' 次，认词练习 '+v.practice+' 次。';
  view('paper',top('每天的记录')+'<section class="pad">'+
    strip('original',null,'入门课的足迹','十二集和六十个字','twins')+
    '<article><h2>自己找字</h2><p>'+line(s.look)+'</p><p>次数按每次操作记。样图、真照片、重复听和练习都可能来自同一个人。</p></article>'+
    '<article><h2>看图自己办 · 6 张练习图</h2><p>试过 '+m.attempted+' 张，点过查字 '+m.investigated+' 张。第一次听完就选对 '+m.solo+' 件，主动查听后首选对 '+m.checked+' 件，求助后首选对 '+m.partial+' 件。</p><p>这是练习图的操作记录，不能代替现实中的独立办事观察。</p></article>'+ 
    '<article>'+detail('生活练习 · 第一次',s.tasks)+detail('换个地方 · 第一次',s.test)+
    '<p>听完语音、没用课内帮助，第一次就选对，才算独立首选对。重来不会改写第一次。三轮复习也只表示课内完成，实际办事还要亲眼观察。</p></article>'+
    btn('export','save','导出本机练习记录','action')+
    (days.length?rows(days,([d,v])=>'<article><h2>'+esc(d)+'</h2><p>练习 '+v.task+' 回，换地方 '+v.test+' 回，复习 '+v.review+' 回，其中复习独立过关 '+v.advanced+' 回。</p><p>共选 '+v.tries+' 次，选对 '+v.correct+' 次，求助 '+v.help+' 回，放一放 '+v.skips+' 次。</p><p>'+line(v.byKind)+'</p></article>'):'<p>练过的事会留在这里。</p>')+'</section>',progress);
  bind('original',()=>jump('#diary'));
  bind('export',()=>{
    const rows=[['日期','练习','换地方','复习','复习进阶','选择','选对','求助','跳过','拍照','选图','样图','点图','听完词','听完解释','认词练习']];
    for(const [d,v] of days){
      if(!/^\d{4}-\d\d-\d\d$/.test(d))continue;
      const u=v.byKind;
      rows.push([d,...[v.task,v.test,v.review,v.advanced,v.tries,v.correct,v.help,v.skips,u.camera,u.album,u.demo,u.manual,u.heard,u.meaning,u.practice].map(x=>Number(x)||0)]);
    }
    rows.push(...journey.csv());
    // Aggregate only. Saved word IDs, selected words and camera data stay out.
    const nt=notices.summary(),pk=pocket.summary();
    rows.push([],['看牌子办事','总张数','练对过','首答独立选对','点过原话或选项朗读后首答对','点过意思后首答对','首答选错','保存状态'],
      ['课内练习',nt.count,nt.done,nt.solo,nt.spoke,nt.help,nt.miss,nt.saves?'已保存':'本次可读记录'],
      [],['留下的词','已留','待练','练过','准时','补练','准时自报想起','准时重听','准时提示','准时辨义作答','准时辨义独立对','准时换情境作答','准时换情境独立对','保存状态'],
      ['复习汇总',pk.total,pk.due,pk.rounds,pk.onTime,pk.late,pk.recalled,pk.listened,pk.helped,
        pk.senseAttempts,pk.senseCorrect,pk.attempted,pk.firstCorrect,pk.saved?'已保存':'仅含可读记录']);
    rows.push([],['第一次','听完独立选对','求助后选对','选错','先放放','没听完选对'],['生活练习',...counts(s.tasks)],['换个地方',...counts(s.test)],[],['模拟看图','已试','主动点查','查听后首选对','未查首选对','求助首选对'],['练习图',m.attempted,m.investigated,m.checked,m.solo,m.partial]);
    const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    a.href=url;a.download='生活识字-练习记录.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  });
}
if(location.hash==='#walk'){
  history.replaceState(null,'',location.pathname);
  journey.go(true);
}else home();
})();
