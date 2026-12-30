'use strict';
/* Six separate, simulated decisions. Store counts and flags only, never a photo. */
window.FieldPractice=({C,V,pocket,$,esc,icon,view,top,btn,round,tell,mix,rows,bind,say,toast,home,swipe,art,openCamera,progress})=>{
const key='read-together-action-v1',N=C.missions.length;
let saved=false,items={},storage,latest;
try{storage=window.localStorage}catch{}
function refresh(){
  if(!storage)return;
  try{
    const text=storage.getItem(key);
    if(text===latest)return;
    const raw=text===null?{}:JSON.parse(text);
    if(!raw||Array.isArray(raw)||typeof raw!=='object')throw Error('data');
    for(const [id,c] of Object.entries(raw)){
      if(id!==String(+id)||!C.missions[id]||!c||Array.isArray(c)||typeof c!=='object'||
         (c.first!==undefined&&!['miss','early','checked','solo','hint'].includes(c.first))||
         (c.tries!==undefined&&(!Number.isSafeInteger(c.tries)||c.tries<0))||
         ['read','looked','done','help'].some(k=>k in c&&typeof c[k]!=='boolean'))throw Error('data');
    }
    items=raw;latest=text;saved=true;
  }catch{storage=null;saved=false}
}
function summary(){
  refresh();
  const all=Object.values(items),count=flag=>all.filter(flag).length;
  return {saved,attempted:count(x=>x.first),checked:count(x=>x.first==='checked'),solo:count(x=>x.first==='solo'),
    done:count(x=>x.done),investigated:count(x=>x.looked),uncertain:count(x=>x.first==='early'),
    partial:count(x=>x.first==='hint'),stopped:items[N-1]?.first==='checked'||items[N-1]?.first==='solo'};
}
function start(back=home){
  refresh();
  // A wrong first choice or an earlier lookup is still unfinished work.
  const pending=C.missions.findIndex((_,i)=>items[i]&&!items[i].done);
  const next=pending<0?C.missions.findIndex((_,i)=>!items[i]):pending;
  setup(Math.max(0,next),back,true);
  if(!saved)toast('看图记录暂时存不住，本次仍能练');
}
function boardPhoto(canvas,index,word){
  canvas.width=720;canvas.height=240;
  const g=canvas.getContext('2d'),dark=[0,4].includes(index),cut=index===N-1;
  g.fillStyle=dark?'#115348':'#fff';g.fillRect(0,0,720,240);
  g.textAlign=cut?'left':'center';
  g.font='700 112px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  g.fillStyle=dark?'white':'#173b36';
  const s=cut?'未付款':word,m=g.measureText(s);
  g.fillText(s,cut?-75:360,(240+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2||164);
  if(cut){
    g.fillStyle='#eee7d6';
    g.fillRect(273,108,345,18);g.fillRect(273,145,237,16);
  }
}
function setup(index,back,intro=false){
  refresh();
  const task=C.missions[index],cut=index===N-1;
  const choices=mix([0,1]),card={...items[index]};
  let previous=JSON.stringify(card);
  let heard=false,selected=null,preview=false,selection=0,scanning=false,done=false,worker,timer,notice,alive=true;
  function cancel(){clearTimeout(timer);clearTimeout(notice);worker?.terminate();worker=null;scanning=false}
  const dispose=()=>{alive=false;cancel()};
  function changed(){
    dispose();
    view('paper',top('看图自己办')+'<section class="pad">'+
      tell('另一个页面已更新，这次没有重复记。')+
      btn('reloadProof','next','重新打开练习','action gold')+'</section>',back);
    bind('reloadProof',()=>start(back));
    say('repeat','walkOn');$('repeat').click();
    return false;
  }
  function save(){
    if(!alive)return false;
    // 只合并本题。另一页已改过本题时，不替换首答，也不自动前进。
    const wasSaved=saved;
    refresh();
    if(JSON.stringify(items[index]||{})!==previous)return changed();
    const next={...items,[index]:{...card}};
    if(storage){
      const text=JSON.stringify(next);
      let conflict=false;
      try{
        conflict=storage.getItem(key)!==latest;
        if(!conflict){
          storage.setItem(key,text);
          latest=text;saved=true;
        }
      }catch{saved=false}
      if(conflict)return changed();
    }
    items=next;previous=JSON.stringify(card);
    if(wasSaved&&!saved)toast('看图记录暂时存不住，本次仍能练');
    return true;
  }
  view('paper challenge',top('自己办 · '+(index+1)+' / '+N,true)+
    '<section class="pad actionPage">'+tell(task.question)+
    '<button id="still" class="situation" aria-label="查这张照片里的字" style="background-image:url('+art(task.bg)+')">'+
      '<canvas aria-hidden="true"></canvas><span>'+icon('camera')+' 查一查</span></button>'+
    '<div id="feedback" role="status" hidden></div>'+
    '<div class="duo" id="decisions">'+rows(choices,(n,i)=>btn('choose'+i,'hear',task.actions[n],'decision'))+'</div>'+
    '<div class="tools" id="answerTools">'+btn('hint','ear','帮帮我','action calm')+btn('confirm','ok','就这样','action gold')+
    '</div><p class="sim">情境练习，不会真的操作手机</p></section>',back,dispose);
  const original=$('still').querySelector('canvas');
  boardPhoto(original,index,task.word);
  function feedback(note,read){
    $('feedback').hidden=false;
    $('feedback').innerHTML=read?tell(note,'againSign','gloss'):esc(note);
    if(read){
      say('againSign',read);
      $('feedback').scrollIntoView({block:'nearest'});
    }
  }
  function clearSelection(){
    selection++;preview=false;selected=null;
    $('confirm').disabled=true;
    for(const b of document.querySelectorAll('.decision'))b.setAttribute('aria-pressed','false');
  }
  function busy(value){
    for(const id of ['still','choose0','choose1','hint'])$(id).disabled=value;
  }
  function reading(text,voice){
    feedback(text,voice);
    const read=async()=>{
      if(await V.say(voice,$('againSign'))&&alive&&!done){card.read=true;save()}
    };
    $('againSign').onclick=read;read();
  }
  function showReading(success,line=''){
    if(!alive||!scanning)return;
    cancel();busy(false);
    if(cut){reading('左边缺字，不能判断','missionBlur');return}
    const word=C.words[task.word];
    if(!success||line!==task.word){
      feedback('没看清，听原牌','missionFail');
      $('againSign').onclick=()=>{card.help=true;if(save()){pocket?.exposed(task.word);V.say(word.explain,$('againSign'))}};
      V.say('missionFail');return;
    }
    pocket?.exposed(task.word);
    reading(line+' · '+word.gloss,word.explain);
  }
  function look(){
    if(scanning||done||!alive)return;
    V.stop();clearSelection();
    card.looked=true;if(!save())return;
    scanning=true;busy(true);
    feedback('在这台设备上认字…');
    notice=setTimeout(()=>{
      if(alive&&scanning&&!$('repeat').classList.contains('speaking'))V.say('loading',$('still'));
    },550);
    timer=setTimeout(()=>showReading(false),30000);
    try{
      worker=new Worker('./read-worker.js');
      worker.onerror=e=>{e.preventDefault();showReading(false)};
      worker.onmessage=e=>{
        const data=e.data;
        if(data.kind==='error'){showReading(false);return}
        if(data.kind!=='result')return;
        const line=data.lines.length===1&&!data.lines[0].weak?data.lines[0].text:'';
        showReading(!!line,line);
      };
      const {width,height}=original,rgba=original.getContext('2d').getImageData(0,0,width,height).data.buffer;
      worker.postMessage({width,height,rgba},[rgba]);
    }catch{showReading(false)}
  }
  bind('still',look);
  bind('hint',()=>{card.help=true;if(save())V.say('missionStart',$('hint'))});
  clearSelection();
  for(const [i,choice] of choices.entries()){
    bind('choose'+i,async()=>{
      if(scanning||done)return;
      clearSelection();selected=choice;
      const el=$('choose'+i),ticket=selection;
      el.setAttribute('aria-pressed','true');
      $('confirm').disabled=false;
      $('answerTools').scrollIntoView({block:'nearest'});
      const heardChoice=await V.say(task.listen[choice],el);
      if(alive&&!done&&ticket===selection)preview=heardChoice;
    });
  }
  bind('confirm',()=>{
    if(scanning||selected===null||done)return;
    const ok=selected===0;
    if(!card.first){
      card.first=!ok?'miss':card.help?'hint':!heard||!preview?'early':card.read?'checked':card.looked?'early':'solo';
    }
    card.tries=(card.tries||0)+1;
    if(!ok){
      if(!save())return;
      clearSelection();
      feedback('再看一眼，听听另一种做法');
      $('decisions').scrollIntoView({block:'nearest'});
      V.say('missionWrong',$('hint'));return;
    }
    card.done=true;if(!save())return;
    done=true;
    $('still').disabled=true;
    $('decisions').hidden=true;
    if(!cut)pocket?.exposed(task.word);
    feedback(task.detail,task.explain);
    $('answerTools').innerHTML=btn('leaveProof','home','回首页','action calm')+btn('nextProof','next',cut?'走完了':'下一件','action gold');
    const next=()=>cut?finish(back):setup(index+1,back);
    bind('nextProof',next);bind('leaveProof',home);swipe(next);
    $('answerTools').scrollIntoView({block:'nearest'});
    V.say(task.explain,$('againSign'));
  });
  const ask=async first=>{
    const voice=[task.say];
    if(cut)voice.unshift('missionWarn');
    if(first)voice.unshift(card.first?'missionAgain':'cardIntro');
    if(await V.say(voice,$('repeat')))heard=true;
  };
  bind('repeat',()=>ask(false));ask(intro);
}
function finish(back){
  const s=summary();
  view('paper',top('自己办')+'<section class="pad"><img src="'+art('smile')+'" class="panorama" alt="">'+tell('下次遇到新字，也可以自己查')+
    '<article><h2>这次用的是练习照片</h2><p>点过照片查字 '+s.investigated+' 张，第一次主动查听后选对 '+s.checked+' 件。</p>'+
    '<p>遇到看不清的字，先核对原文。特别是钱、用药和安全。</p></article>'+
    btn('takeOwn','camera','拍身边的字','action gold')+btn('track','foot','看我的足迹','action calm')+'</section>',back);
  bind('takeOwn',openCamera);bind('track',progress);
  say('repeat','missionDone');$('repeat').click();
}
return {summary,start};
};
