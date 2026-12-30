// 一条能随时离开、回来或换路的主线。集数只帮助定位，不能代替学习结果。
window.Journey=function(env){
  const {$,C,V,log,icon,esc,view,top,btn,round,tell,rows,bind,say,toast,home,
    strip,ear,swipe,art,old,jump,introList,learn,reviews,reviewTasks,progress,reader,
    discover,recall,challenge,decide,field,pocket,families,notices}=env;
  const story=C.intro.length,things=C.tasks.length,core=C.groups.length;
  const boundary=story+C.chapters.length,end=boundary+discover.length;
  const trail=window.WalkRecord({size:discover.length,topics:C.outings.length});
  const names=['认几个字','生活里用','自己查字','身边学'];
  const voices=['walkOne','walkTwo','walkThree','walkFour'];
  const order=Array.from({length:things},(_,i)=>i%core*5+Math.floor(i/core));
  function held(){const t=log.summary().test;return log.resume('test')??C.test.findIndex((_,i)=>!t[i])}
  const finished=(s,ids)=>ids.filter(i=>s.tasks[i]?.done).length;
  function here(){
    const a=trail.read(),b=old(),s=log.summary(),n=log.resume('task');
    const starter=!!(b.pos||b.ep||Object.keys(b.finish||{}).length);
    const introOver=b.ep===story-1&&(b.finish?.[story-1]||b.breakTime||b.drill?.length);
    const ready=order.every(i=>s.tasks[i]);
    let stage=a.stage||((introOver||n!==null||(!starter&&Object.keys(s.tasks).length))?2:1);
    if(stage===1&&introOver&&(a.stage!==1||b.breakTime||b.drill?.length||b.pos>=C.intro[story-1].endAt))stage=2;
    if(stage===2&&a.place==null&&ready&&n===null)stage=3;
    const place=a.place??order.indexOf(n??log.next());
    const j=Math.floor(place/5);
    const number=[b.ep+1,story+j+1,boundary+a.seek+1,end+1+a.visits][stage-1];
    const title=[C.intro[b.ep].title,C.chapters[j].title,discover.title(a.seek),C.outings[a.topic].title][stage-1];
    return {stage,title,number,place,newbie:stage===1&&!starter,saved:a.saved};
  }
  function go(bridge=false){
    const a=here();
    const where=bridge?Math.max(2,a.stage):a.stage;
    if(where===1)return jump('');
    if(where===2)return life();
    if(where===3)return findStart();
    fieldStart();
  }
  function label(stage){
    return '<span class="stepNum"><b>'+stage+'</b> '+names[stage-1]+'</span>';
  }
  // A single large primary action is usable without reading the caption.
  function panel({stage,num,title,bg,voice,copy,primary,action,back=map,more=[],listen='walkPrompt'}){
    const heading=num?'第 '+num+' 集':names[stage-1];
    const image=art(bg);
    view('storyPage',top(heading,true)+
      '<div class="storyFrame"><img src="'+image+'" alt=""><div class="storyShade"></div>'+
      '<div class="sceneCaption">'+label(stage)+'<h2>'+esc(title)+'</h2></div></div>'+
      '<section class="pad walkPad"><button id="repeat" class="lineRead"><img alt="" src="'+art('hello')+'"><span>'+esc(copy)+'</span>'+icon('hear')+'</button>'+
      btn('walkNext','next',primary,'action gold walkNext')+
      '<div class="walkExtra">'+rows(more,([id,k,name,fn,small,photo])=>strip(id,k,name,small||'',photo))+
      '<div class="walkWays">'+btn('walkMap','compass','选路','pill')+btn('walkHome','home','回首页','pill')+'</div></div></section>',back);
    if(bg!=='smile'||stage!==3||num===end)env.motion(document.querySelector('.storyFrame'),bg);
    bind('walkNext',action);swipe(action);
    bind('walkMap',map);bind('walkHome',home);
    more.forEach(([id,k,name,fn])=>bind(id,fn));
    say('repeat',listen?[voice,listen].flat():voice);
    $('repeat').click();
  }
  function map(){
    const h=here(),s=log.summary(),a=trail.read(),b=old();
    const pick=[()=>jump(''),()=>life(),()=>findStart(),()=>fieldStart()];
    const which=[()=>introList(map),()=>choose(2),()=>choose(3),()=>choose(4)];
    const captions=['第 1 至 '+story+' 集 · 入门故事','第 '+(story+1)+' 至 '+boundary+' 集 · '+things+' 件事',
      '第 '+(boundary+1)+' 至 '+end+' 集 · 对一对','第 '+(end+1)+' 集起 · 天天能学'];
    const heights=['走过 '+Object.keys(b.finish||{}).length+' 集','练对过 '+finished(s,order)+' 件','试过 '+a.find.attempted+' 回','带图练习 '+a.sums.photo+' 回'];
    view('paper',top('我想去哪儿')+'<section class="pad routePad">'+
      tell('点小喇叭听一听')+
      rows(names,(name,i)=>'<article class="routeItem '+(i===h.stage-1?'active':'')+'"><div class="pair"><button class="routeSelect" id="route'+(i+1)+'">'+label(i+1)+
        '<small>'+captions[i]+'</small></button>'+round('routeSay'+i,'hear','听一听'+name)+'</div>'+
        '<div class="pair routeSub"><button id="index'+(i+1)+'">'+icon('book')+(i===3?'自己挑一件':'挑一集')+'</button><span>'+heights[i]+'</span></div></article>')+
      strip('routeFamily','book','一个字，认更多词','看看同一个字，换个地方怎么用')+
      strip('routeProgress','foot','我的足迹','看看第一次怎样选的')+'</section>');
    say('repeat','walkMap');$('repeat').click();
    for(let i=0;i<4;i++){
      bind('route'+(i+1),pick[i]);bind('index'+(i+1),which[i]);say('routeSay'+i,voices[i]);
    }
    bind('routeFamily',()=>families.menu(map));bind('routeProgress',progress);
  }
  function choose(stage){
    const a=trail.read(),s=log.summary();
    const list=stage===2?C.chapters.map((e,i)=>({name:'第 '+(story+i+1)+' 集　'+e.title,bg:e.bg,
        note:'练对过 '+finished(s,order.slice(5*i,5*i+5))+' / 5 件',voice:e.beats[0].say,run:()=>life(i*5,true)})):
      stage===3?Array.from({length:discover.length},(_,i)=>({name:'第 '+(boundary+i+1)+' 集　'+discover.title(i),
        note:a.discover[i]?.ever_applied?'练过，想再试一次':a.discover[i]?'还可以再试':'',run:()=>seek(i),voice:discover.preview?.(i)})):
      C.outings.map((o,i)=>({name:o.title,bg:o.bg,voice:o.say,run:()=>outing(i)}));
    view('paper',top(names[stage-1])+'<section class="pad routePad">'+
      tell(stage===2?'挑一集，听我讲':stage===3?'想学哪一步？':'挑一件，或带自己的来')+
      (stage===2?strip('freeTopic','compass','按事情找','手机、买菜、看病、出门…'):
        stage===4?strip('myOwn','camera','我有字想查','拍照、选图或练习图','','em'):'')+
      rows(list,(it,i)=>'<div class="pair">'+strip('pick'+i,it.bg?null:'play',it.name,it.note||'',it.bg||'')+
        (it.voice?round('play'+i,'hear','听这一回'):'')+'</div>')+'</section>',map);
    if($('freeTopic'))bind('freeTopic',()=>learn());
    if($('myOwn'))bind('myOwn',readOutside);
    list.forEach((it,i)=>{bind('pick'+i,it.run);if(it.voice)say('play'+i,it.voice)});
    say('repeat',stage===3?'walkThree':'walkTopics');$('repeat').click();
  }
  // 选集中的草稿也可能从“回头看看”补对。只推进仍停在这道题上的选集。
  function advanceSelected(id){
    const {stage,place}=trail.read();
    if(stage===2&&place!=null&&order[place]===id)trail.move(2,place+1<things?place+1:null);
  }
  function wordBridge(id,before,back,next){
    const place=order.indexOf(id);
    if(place%5!==4||before.tasks[id]?.done)return false;
    const s=log.summary();
    if(!s.tasks[id]?.done||!order.slice(place-4,place).every(i=>s.tasks[i]))return false;
    families.start(Math.floor(place/5),back,next);
    return true;
  }
  function life(at,replay=false,fillOne=false){
    const saved=trail.read().place;
    if(at===undefined&&saved!=null){at=saved;replay=true}
    const s=log.summary(),draft=log.resume('task');
    if(at===undefined&&draft===null&&order.every(i=>s.tasks[i]))return bridgeFind();
    const place=at??order.indexOf(draft??log.next());
    trail.move(2,replay?place:null);
    const chapter=Math.floor(place/5),sub=place%5,item=C.chapters[chapter],beat=item.beats[sub];
    const back=()=>choose(2);
    function begin(){
      challenge(order[place],'task',{back,fillOne,heading:'第 '+(story+chapter+1)+' 集 · '+(sub+1)+' / 5',
        lead:sub?beat.say:null,resolved:()=>{
          if(replay)advanceSelected(order[place]);
        },after:()=>{
          const s=log.summary();
          if(fillOne)return bridgeFind();
          if(replay){
            if(place+1===things){trail.move(2);return bridgeFind()}
            if(place+1===core&&order.slice(0,core).every(i=>s.tasks[i])){
              trail.move(2,core);return bridgeCore();
            }
            return life(place+1,true);
          }
          if(!replay&&order.slice(0,core).every(i=>s.tasks[i])&&place<core&&!order.slice(core).every(i=>s.tasks[i])){
            return bridgeCore();
          }
          if(order.every(i=>s.tasks[i]))return bridgeFind();
          const next=order.findIndex(i=>!s.tasks[i]);
          if(next===place)return bridgeFind();
          life(next);
        }});
    }
    if(sub||draft===order[place])return begin();
    panel({stage:2,num:story+chapter+1,title:item.title,bg:item.bg,copy:beat.text,voice:beat.say,
      primary:'跟我走',action:begin,back,more:[['lifeIndex','book','挑一集',back,'这一集有 5 件小事']]});
  }
  function bridgeCore(shortcut=false,previewHelp=false){
    const n=finished(log.summary(),order.slice(0,core));
    const onward=shortcut===true?()=>challenge(log.next(),'task'):()=>life();
    panel({stage:2,title:'常用的 20 件事',bg:'smile',copy:'走了 20 件事，练对过 '+n+' 件。咱们用一块牌子自己查一回。',
      voice:'walkCoreTry',primary:'跟我查一回',action:()=>practicePhoto(previewHelp),listen:null,more:[
        ['keepLife','next','接着办事',onward],['secondPick','light','我想自己查字',findStart],['weakNow','try','回头看看',reviews]]});
  }
  function pricePractice(back){
    panel({stage:2,title:'认练习用的价签',bg:'veggie',copy:'真正的价钱请当面核对。咱们换一张练习用的价签。',
      voice:'walkSafePrice',listen:null,primary:'用示例练',action:()=>challenge(25,'task',{back,after:back}),back});
  }
  function practicePhoto(aided){
    // 自动演示拍法不算求助。中途退回这张过渡页再试，保留本次点过的帮助。
    const onHint=()=>{aided=true},back=()=>bridgeCore(false,aided);
    reader.journey({back,sampleIndex:1,frameFirst:true,onHint,
      decide:(word,actions)=>decide.show(word,{...actions,onHelp:onHint}),onPricePractice:()=>pricePractice(back),
      save:r=>{if(r.kind==='photo')trail.outside({...r,aided},true)},complete:()=>{
      panel({stage:2,title:'带上这个办法',bg:'offer',copy:'自己查，对一对。拿不准，请人核实。接着去办下一件事。',
        voice:'walkTaste',primary:'接着走',action:()=>life(),listen:null,back:bridgeCore});
    }});
  }
  function bridgeFind(){
    const s=log.summary();
    const pending=order.filter(i=>s.tasks[i]&&!s.tasks[i].done).sort((a,b)=>s.tasks[a].turn-s.tasks[b].turn),n=pending.length;
    const tried=Object.keys(s.tasks).length,untouched=tried?things-tried:0;
    const more=[];
    if(n)more.push(['againLife','try','回去补一件',()=>life(order.indexOf(pending[0]),false,true),n+' 件还没练对']);
    if(untouched)more.push(['unseenLife','book','接着办事',()=>life(),untouched+' 件还没试过']);
    if(!more.length&&tried)more.push(['againLife','try','我想再练练',reviews]);
    const copy=(n?'还有 '+n+' 件没练对。':'')+(untouched?untouched+' 件没试过。':'');
    panel({stage:3,title:'轮到你来查',bg:'twins',copy:copy?copy+'先查个新字，回头还能接着练。':'花盆边有个生字。这次，咱们自己把它弄明白。',
      voice:copy?'walkLeft':'walkFind',primary:'自己查一查',action:()=>seek(trail.read().seek),more});
  }
  function findStart(){
    const a=trail.read();
    if(a.find.attempted||a.stage===3)return seek(a.seek);
    if(a.stage===4)return choose(3);
    return bridgeFind();
  }
  function seek(i){
    trail.move(3,i);
    let returned=false;
    const back=()=>choose(3);
    discover.run(i,{back,record:result=>trail.lookup(i,result),complete:result=>{
      if(returned)return;
      returned=true;
      const next=i+1,last=next===discover.length;
      const checked=result.first==='checked',used=(result.first==='solo'||checked)&&result.applied;
      const cue=result.safeStop?(last?'find3Done':'walkCare'):used?(checked?'walkTry':'walkRight'):'walkAgain';
      const copy=result.safeStop?(last?'看清了“已送达”，还不知道对方看过没有。还得问问。':'开头被挡住了，回去看全了再说。'):!used?'这里还可以再试一次。':checked?'查过再用，换个地方也认出来了。':'听完自己选，这次你拿了主意。';
      panel({stage:3,num:boundary+i+1,title:discover.title(i),bg:'smile',voice:cue,copy,
        primary:last?'用身边的字':'下一集',action:last?fieldStart:()=>seek(next),
        more:[['findRetry','try','再走一遍',()=>seek(i)],['findList','book','换一集',back]],back});
    }});
  }
  // Keep the option to go ahead, but offer a way back to the last hard step.
  const repeatAt=a=>[discover.length-3,discover.length-2,discover.length-1].find(i=>
    a.discover[i]&&!['solo','checked'].includes(a.discover[i].last));
  const readyForOwn=a=>a.sums.completeUse>=2&&repeatAt(a)===undefined;
  function backToFind(a){
    const i=repeatAt(a);
    return i===undefined?[]:[['retryFind','try','再练第 '+(boundary+i+1)+' 集',()=>seek(i),discover.title(i)]];
  }
  const frameTry=()=>['firstFrame','light','先练怎么拍',()=>readOutside(false,true),'拍不全、看不清时怎么做'];
  let remembered='';
  function fieldStart(){
    const a=trail.read(),r=recall.summary();
    if(r.dueToday)return weekOffer();
    if(a.earlier&&a.visits&&remembered!==a.date){
      remembered=a.date;
      const more=[['todayPhoto','camera','我有字想查',readOutside]];
      if(pocket.due())more.unshift(['myWordsToday','mark','今天再认一认',()=>pocket.open(()=>outing(a.topic)),pocket.due()+' 个词']);
      if(decide.due().length)more.push(['todaySaved','mark','上回留下的词',()=>decide.review(()=>outing(a.topic))]);
      return panel({stage:4,title:'上回的字，还记得吗',bg:'offer',voice:pocket.due()?['walkEve','pkVisit']:'walkEve',copy:'先说说上回查过的字。等你想好了，咱们再找一处看看。',primary:'去找新字',action:()=>outing(a.topic),more});
    }
    if(a.visits||a.stage===4&&a.topic)return outing(a.topic);
    trail.move(4);
    panel({stage:4,title:'这回，你带路',bg:'offer',voice:'walkField',copy:'还记得那两盆绿萝吗？从今天起，你挑一件眼前的事，我陪你走。',
      primary:'跟我来',action:()=>outing(a.topic),listen:repeatAt(a)===undefined?'walkFirstShot':['walkRetryLast','walkFirstShot'],
      more:[...backToFind(a),frameTry(),['ownNow','camera','我有字想查',readOutside],['outList','book','我来挑',()=>choose(4)]]});
  }
  function outing(i){
    trail.move(4,i);
    const a=trail.read(),o=C.outings[i],r=recall.summary(),due=reviewTasks(log.summary()).length;
    const more=backToFind(a);
    if(r.due)more.push(['outWeek','calendar',r.dueToday?'今天再试':'隔天补试',weekOffer,r.due+' 件']);
    if(decide.due().length)more.push(['outStarWeek','mark','自己留下的词',()=>decide.review(()=>outing(i)),'隔了七天，换个说法认一认']);
    if(due)more.push(['outReview','foot','认认以前的字',quickReview,'今天 '+due+' 件待复习']);
    const lead=readyForOwn(a);
    if(lead)more.unshift(['takeLead',null,'再带我走一次',()=>readOutside(false),'一步一步听怎样查','offer']);
    else more.push(['takeLead','camera','先让我自己试',()=>readOutside(true),'先不告诉我怎么查']);
    more.push(['outNotices','book','看牌子办事',()=>notices.menu(()=>outing(i)),'不用拍照，先试一回']);
    more.push(frameTry());
    more.push(['outSwap','book','换一件',()=>choose(4),'也能带自己遇到的字来']);
    more.push(['outSim','photo','手边没有照片',()=>field.start(()=>outing(i)),'先试试 6 张练习图']);
    if(held()!==-1)more.push(['outTest','flag','换个地方试试',()=>independent(false),'新情境里，自己做决定']);
    const pk=pocket.summary();
    if(pk.total)more.splice(lead?1:0,0,['outPocket','mark','我留下的词',()=>pocket.open(()=>outing(i)),pk.due?'今天练 '+pk.due+' 个':pk.total+' 个']);
    if(log.summary().stars.length)more.push(['outStar','mark','以前留下的词',()=>reader.shelf(()=>outing(i))]);
    panel({stage:4,num:end+1+a.visits,title:o.title,bg:o.bg,voice:o.say,copy:o.text,
      listen:lead?'walkWithMe':repeatAt(a)===undefined?'walkPrompt':['walkRetryLast','walkPrompt'],primary:lead?'我自己来':'拍字听',action:()=>readOutside(lead),more});
  }
  // Returning to this outing from the camera keeps any deliberate request for help.
  function readOutside(option,frameFirst=false){
    const state=trail.read(),i=state.topic;
    const lead=typeof option==='boolean'?option:readyForOwn(state);
    const visit=state.visits;
    let returned=false,aided=state.helpedVisit===visit;
    const onHint=()=>{aided=true;trail.markVisit(visit,true)};
    trail.move(4,i);
    reader.journey({sampleIndex:state.sums.demo,frameFirst:frameFirst===true,back:()=>outing(i),lead,onHint,
      firstTry:()=>trail.markVisit(visit),
      decide:(word,actions)=>decide.show(word,{...actions,onHelp:onHint}),
      onPricePractice:()=>pricePractice(()=>outing(i)),save:result=>{
        trail.outside({...result,lead,aided,visit});
      },complete:result=>{
      if(returned)return;
      returned=true;
      const a=trail.read();
      const sample=result.kind!=='photo';
      const cue=result.uncertain?'walkStop':sample?(result.kind==='demo'?'walkSample':'walkManual'):result.wordExercise?'walkPairClose':result.applied?(lead&&!aided?'walkOwnNote':'walkActionDone'):result.heard?'walkPhoto':'walkListen';
      const title=result.uncertain?'先问清楚':sample?(result.kind==='demo'?'练习图走了一遍':'从词库找了一回'):result.wordExercise?'字放进词里，再认认':result.applied?'换个地方也选对了':result.understood?'第一个情境选对了':result.heard?'听过，再想一想':'再核对一下';
      const copy=result.uncertain?'先停下，找现场工作人员问清楚。':sample?'这是练习。下回可以带身边的字来。':result.wordExercise?'再见到这个字，看看旁边还有什么字。':result.applied?'认得出，还能选对做法。下次见到，再读读周围的字。':result.heard?'换个地方，这个词还能怎么用？':'能听到读音，还要弄懂意思。';
      const week=recall.summary(),due=reviewTasks(log.summary()).length;
      const action=week.dueToday?weekOffer:held()!==-1?()=>independent(true):due?quickReview:tomorrow;
      const primary=week.dueToday?'七天再试':held()!==-1?'换个地方试试':due?'再认一个':'接着学';
      panel({stage:4,num:end+a.visits,title,bg:'smile',voice:cue,copy,primary,action,listen:null,back:home,more:[
        ['outNext','camera','带另一个字来',()=>outing(a.topic)],['outDone','foot','看足迹',progress]]});
    }});
  }
  function independent(single){
    if(held()===-1)return tomorrow();
    const start=()=>{
      const id=held();
      if(id===-1)return tomorrow();
      challenge(id,'test',{back:()=>outing(trail.read().topic),after:()=>{
        if(single||held()===-1||id===held())return tomorrow();
        start();
      }});
    };
    panel({stage:4,title:'换个地方试试',bg:'doors',copy:'先听完，自己来选。不会的可以先放放。',voice:'walkCheck',primary:'我来选',action:start,back:home,listen:null});
  }
  function quickReview(){
    const ids=reviewTasks(log.summary()).slice(0,3);
    if(!ids.length)return tomorrow();
    function next(){
      const id=ids.shift();
      if(id===undefined)return tomorrow();
      challenge(id,'review',{back:reviews,after:next});
    }
    panel({stage:4,title:'以前见过的字',bg:'home',copy:'咱们一起回头认一认。听完再选。',voice:'walkReview',primary:'我来试',action:next,back:reviews,listen:null});
  }
  function weekOffer(onlyLate=false){
    const r=recall.summary();
    if(!r.due)return tomorrow();
    const late=onlyLate===true||!r.dueToday;
    const extra=[['weekLater','camera','先认身边的字',()=>outing(trail.read().topic)]];
    if(!late&&r.pending)extra.unshift(['weekCatch','try','单独补练',()=>weekOffer(true),r.pending+' 件 · 逾期的单独记录']);
    function completed(){
      const a=recall.summary();
      if(!late&&a.pending)return weekOffer(true);
      tomorrow();
    }
    panel({stage:4,title:late?'补一回，再试试':'隔了七天，再认一次',bg:'doors',voice:late?'walkReviewLate':'walkWeek',
      copy:late?'还有 '+r.pending+' 件可以补练。和第七天的记录分开。':'今天有 '+r.dueToday+' 件，换个地方自己来选。',
      primary:late?'我来补练':'我来试试',action:()=>recall.run({back:home,complete:completed,lateOnly:late}),back:home,listen:null,more:extra});
  }
  function tomorrow(){
    const a=trail.read(),s=log.summary(),waiting=reviewTasks(s).length,more=[];
    if(waiting)more.push(['quick','try','回头再认一认',quickReview,'先看 '+Math.min(3,waiting)+' 件']);
    if(held()!==-1)more.push(['moreTests','flag','我想继续自己选',()=>independent(false)]);
    if(a.find.used<discover.length)more.push(['moreFind','light','再练练自己查',()=>choose(3)]);
    if(s.weak.length)more.push(['moreWeak','book','再看拿不准的字',reviews]);
    more.push(['outProgress','foot','我的足迹',progress]);
    panel({stage:4,title:'下次接着走',bg:'home',voice:'walkDaily',copy:'明天再遇到，先试试自己认。想接着走，就点黄箭头。',
      primary:'再来一回',action:()=>outing(a.topic),more,back:home,listen:null});
  }
  function history(){
    const {find:f,sums:x}=trail.read(),r=recall.summary();
    const heading=(id,title)=>'<article><h2 class="listenStat">'+title+round(id,'hear','听'+title+'的记录')+'</h2>';
    view('paper',top('自己认字的足迹')+'<section class="pad storyEvidence">'+tell('自己认、查过再用、请人帮忙，分开记')+
      heading('findVoice','自己查字')+'<p>试过 '+f.attempted+' 回，第一轮点查 '+f.looked+' 回，对照原样 '+f.compared+' 回。共练对过 '+f.used+' 回，含重练和停下核实。</p>'+
      '<p>第一次选时，直接选对 '+f.solo+'，点查后选对（含核实） '+f.checked+'，点过提示后选对 '+f.hint+'，选错 '+f.miss+'，选对但步骤或记录不全 '+f.early+'，先放放 '+f.skip+'。</p>'+
      '<p>前 10 集中，听读音和词义、对照原样、第一次就用对 '+f.checkedUsed+' 回。最后 2 集，信息不足时第一次就先停下核实 '+f.safe+' 回。</p></article>'+
      strip('readMore','light','再试试自己查','挑一回')+
      heading('photoVoice','身边的字')+'<p>带图练习 '+x.photo+' 回，自己对过原图 '+x.compared+' 回，听完解释 '+x.heard+' 回。</p><p>第一个情境一次选对 '+x.understood+' 回。两个情境和做法都一次选对 '+x.applied+' 回，含点过操作提示和预览的练习。</p>'+
      '<p>去掉预览和点过帮助的，三次都选对 '+x.completeUse+' 回。其中从一开始就没提示步骤，三次都选对 '+x.selfUsed+' 回。</p>'+
      '<p>带图练习里，从不提示步骤开始 '+x.noSteps+' 回，用过提示或辅助核对 '+x.assisted+' 回。另有样图 '+x.demo+' 回、手动找字 '+x.manual+' 回。各类练习里，拿不准先停下 '+x.uncertain+' 回。</p>'+
      '<p>带图只记次数，每次打开后同一个词只计首次表现。关闭页面后不追踪用过的图片和词，次数可能含重复，不代表学会的字数。</p></article>'+
      strip('outsideMore','camera','带一行字来','照片只在本机处理')+
      heading('useVoice','换个地方，隔七天再认')+'<p>10 件换场景的题，已试 '+r.base+'，听完第一次独立选对 '+r.solo+'。</p>'+
      '<p>只看第一次独立选对的。未到期 '+r.soloFuture+'，今天还没试 '+r.soloToday+'，按时作答 '+r.soloTested+'，错过或当天先放放 '+r.soloMissed+'。</p>'+
      '<p>按时作答的 '+r.soloTested+' 件里，第七天换题仍独立选对 '+r.kept+' 件。</p>'+
      '<p>第一次独立选对的题里，到期前另看过或练过原题 '+r.soloPracticed+' 件，旧记录中练习情况不详 '+r.soloUnknown+' 件。生活里也可能再碰见这些字。</p>'+
      '<p>所有题共记录 '+r.recorded+' 件，按时记录（含先放放） '+r.onTime+'，补练 '+r.late+'。其中先放放 '+r.skipped+'，同一天先练过原题 '+r.rehearsed+'。</p>'+
      '<p>隔七天从每件事第一次尝试那天算起。当天先看过原题、用了提示、没听完或晚做，都会和准时独立分开。这里记的是课内表现，实际办事还要在生活里观察。</p></article>'+
      (r.due?strip('keep','try',r.dueToday?'今天再认一次':'补练一次',r.due+' 件可以再试','','em'):'')+
      (held()!==-1?strip('blind','flag','换个地方试试','听完再自己选'):'')+
      strip('historyReview','try','复习','认认以前的字')+
      strip('backMap','compass','挑一集','想从哪里走都可以')+'</section>',progress);
    bind('readMore',()=>choose(3));bind('outsideMore',readOutside);bind('backMap',map);
    if($('keep'))bind('keep',weekOffer);
    if($('blind'))bind('blind',()=>independent(false));
    bind('historyReview',reviews);
    const count=(cue,n)=>[cue,'walkSum'+n];
    say('findVoice',f.checkedUsed?count('walkFindCount',f.checkedUsed):f.attempted?'walkTryAgain':'walkNoneFind');
    say('photoVoice',x.selfUsed>12?'walkUseMore':x.selfUsed?count('walkUseCount',x.selfUsed):
      x.photo?'walkCheckedPhoto':'walkNoPhoto');
    const first=r.solo?count('walkTestCount',r.solo):['walkNoSolo'];
    const later=r.soloTested?[...count('walkDayTested',r.soloTested),...(r.kept?count('walkKeptCount',r.kept):['walkNoKeep'])]:
      r.due?[r.dueToday?'walkWeek':'walkReviewLate']:r.recorded<r.base?['walkWaiting']:['walkMoreRecall'];
    if(r.soloMissed)later.push('walkMissed');
    say('useVoice',r.base?[...first,...later]:'walkNoTest');
    say('repeat',['walkHistory','walkHowCount']);$('repeat').click();
  }
  function csv(){
    const {find:f,days}=trail.read(),r=recall.summary();
    return [[],['自己查字','独立','点查后对（含核实）','提示后对','错','选对但步骤或记录不全','放下','前10集完整查对再用','末2集先停下核实'],['首次',f.solo,f.checked,f.hint,f.miss,f.early,f.skip,f.checkedUsed,f.safe],
      [],['隔七天再认','已试','首次独立','首次独立已到期','第七天换题仍独立答对','全部准时记录（含先放放）','补练','先放放','同日先练原题'],
      ['观察',r.base,r.solo,r.eligible,r.kept,r.onTime,r.late,r.skipped,r.rehearsed],
      ['只看首次独立选对的题','未到期','今天未答','按时作答','错过或当天跳过','到期前看过或练过原题','到期前练习情况不详'],
      ['观察',r.soloFuture,r.soloToday,r.soloTested,r.soloMissed,r.soloPracticed,r.soloUnknown],
      [],['带图日期','自带图次数','自己核对','听完解释','第一情境首次选对（含操作提示和预览）','两情境和做法均首次选对（含操作提示和预览）','样图','手动找词','各类停下核实','带图先不提示步骤','带图用过提示或辅助核对','不提示步骤且完整用对（没点帮助，不含预览）','带图完整用对且没点帮助（不含预览）'],
      ...Object.keys(days).sort().map(d=>{const x=days[d];return [d,x.photo,x.compared,x.heard,x.understood,x.applied,x.demo,x.manual,x.uncertain,x.noSteps,x.assisted,x.selfUsed,x.completeUse]})];
  }
  const beginIntro=()=>trail.move(1),beginLife=()=>trail.move(2);
  return Object.freeze({here,go,map,life,findStart,fieldStart,bridgeCore,bridgeFind,history,csv,weekOffer,beginIntro,beginLife,advanceSelected,wordBridge});
};
