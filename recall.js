/* 七天后换个场景。只保留本机日期、题号与首选质量，不改原来的任务或复习进度。 */
'use strict';
window.Recall=({$,C,V,pocket,log,view,top,btn,tell,bind,toast,home,mix,swipe,art})=>{
  const key='read-together-recall-1';
  const firstKinds=['solo','miss','skip','early','help'];
  const dateKey=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  const today=()=>dateKey(new Date());
  function dueDay(value){
    if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
    const [y,m,d]=value.split('-').map(Number);
    const start=new Date(y,m-1,d,12);
    if(dateKey(start)!==value)return null;
    start.setDate(start.getDate()+7);
    return dateKey(start);
  }

  let items={},store,saved=false,baseline=null;
  function valid(id,r){
    if(!/^[0-9]$/.test(id)||!r||!dueDay(r.base)||!firstKinds.includes(r.initial))return false;
    if(!r.day)return r.help===true&&Object.keys(r).length===3;
    if(Object.keys(r).length!==8)return false;
    return !!dueDay(r.day)&&r.day>=dueDay(r.base)&&
      ['help','heard','prior'].every(k=>typeof r[k]==='boolean')&&
      Number.isInteger(r.target)&&r.target>=0&&r.target<3&&
      Number.isInteger(r.pick)&&r.pick>=-1&&r.pick<3;
  }
  function load(){
    if(!store)return false;
    try{
      const raw=store.getItem(key);
      if(raw===baseline)return false;
      const rows=JSON.parse(raw);
      if(!rows||Array.isArray(rows)||typeof rows!=='object'||
          !Object.entries(rows).every(([id,r])=>valid(id,r)))throw Error('bad data');
      items=rows;
      baseline=raw;
      saved=true;
      return true;
    }catch{saved=false;store=null}
    return false;
  }
  try{store=window.localStorage;saved=true;load()}catch{saved=false}
  function save(){
    if(load())return false;
    try{
      const raw=JSON.stringify(items);
      store.setItem(key,raw);
      baseline=raw;
      saved=true;
    }
    catch{saved=false;toast('本次能练，记录暂时存不住')}
    return true;
  }
  // The original first day determines the only on-time calendar day.
  // Check again before recording, including when the page crosses midnight.
  function snapshot(){
    load();
    const s=log.summary(),now=today(),queue=[];
    const out={base:0,solo:0,due:0,recorded:0,onTime:0,kept:0,late:0,helped:0,early:0,
      soloFuture:0,soloToday:0,soloTested:0,soloMissed:0,soloPracticed:0,soloUnknown:0,
      skipped:0,rehearsed:0,eligible:0,dueToday:0,pending:0,saved:saved&&s.saved!==false};
    C.test.forEach((_,id)=>{
      const source=s.test[id],due=dueDay(source?.firstDay);
      if(!firstKinds.includes(source?.first)||!due)return;
      out.base++;
      const solo=source.first==='solo';
      if(solo){
        out.solo++;
        if(source.practicedBeforeDue===true)out.soloPracticed++;
        else if(source.practicedBeforeDue!==false)out.soloUnknown++;
        if(due>now)out.soloFuture++;
      }
      if(due>now)return;
      const stored=items[id];
      const row=stored?.base===source.firstDay&&stored.initial===source.first?stored:null;
      // 固定看首答独立的同一组。过期补做和当天跳过都没有如期作答。
      if(solo){
        out.eligible++;
        if(row?.day===due&&row.pick!==-1)out.soloTested++;
        else if(!row?.day&&due===now)out.soloToday++;
        else out.soloMissed++;
      }
      if(!row?.day){
        // due 是全部待练，等于今天到期的 dueToday 加上逾期未做的 pending。
        out.due++;
        if(due===now)out.dueToday++;
        else out.pending++;
        queue.push({id,due,source,row});
        return;
      }
      out.recorded++;
      if(row.day===due)out.onTime++;
      else out.late++;
      if(row.pick===-1)out.skipped++;
      else if(!row.heard)out.early++;
      if(row.help)out.helped++;
      if(row.prior)out.rehearsed++;
      if(solo&&row.day===due&&row.heard&&!row.help&&!row.prior&&row.pick===row.target)out.kept++;
    });
    return {out,queue,now};
  }
  const summary=()=>snapshot().out;

  function run({back=home,complete=back,lateOnly=false}={}){
    const {out,queue,now}=snapshot();
    // 一次只练一批。今天的题做完就返回，让学习者自行决定要不要补练。
    const catchUp=lateOnly||!out.dueToday;
    const ids=mix(queue.filter(x=>catchUp?x.due<now:x.due===now)).map(x=>x.id);
    let n=0;
    function next(){
      while(n<ids.length){
        const id=ids[n++];
        const batch=snapshot(),item=batch.queue.find(q=>q.id===id);
        if(!item||catchUp!==(item.due<batch.now))continue;
        show(id,n,ids.length,item.due<batch.now,back,next);
        if(!out.saved)toast('本次能练，记录暂时存不住');
        return;
      }
      complete(summary());
    }
    next();
  }

  function show(id,n,total,late,back,next){
    const source=C.test[id],task=C.recall[id],goal=source.labels[0];
    let closed=false,heard=false,reading=false,done=false,attempted=false,turn=0,tries=0;
    let buttons,options;
    const leave=()=>{closed=true;turn++};
    view('activity','<div class="activityArt" style="background-image:url('+art(task.bg)+')"></div>'+
      top((late?'补练 ':'七天 ')+n+'/'+total,true)+'<section class="work">'+tell(task.question,'repeat','question')+
      '<div id="board"></div><div id="result" role="status"></div><div class="tools" id="tools"></div></section>',
      back,leave);

    function advance(){
      if(closed)return;
      leave();V.stop();next();
    }
    // A hint survives backing out or reloading before an answer. Read storage
    // before an attempt so an already committed choice in another tab wins.
    function record(pick){
      if(closed)return false;
      if(attempted)return true;
      const {queue,now}=snapshot(),current=queue.find(q=>q.id===id);
      if(!current){advance();toast('这道题的进度已更新');return false}
      const t=current.source;
      const row=current.row||{base:t.firstDay,initial:t.first,help:false};
      if(pick===undefined)row.help=true;
      else{
        const prior=[t.lastDay,t.practicedOn,t.viewedOn].includes(now);
        Object.assign(row,{day:now,target:options.indexOf(goal),pick,heard,prior});
      }
      items[id]=row;
      if(!save()){
        back();toast('进度已更新，请重新进入');
        return false;
      }
      attempted=pick!==undefined;
      return true;
    }

    async function ask(first=false){
      const ticket=++turn;
      heard=false;
      const ok=await V.say(first?['retention',task.say]:task.say,$('repeat'));
      if(!closed&&ticket===turn&&ok===true&&!document.hidden)heard=true;
    }
    function draw(){
      const order=mix([...source.labels]);
      // Never display the answer-key order or keep the help screen unchanged.
      if(order.every((x,i)=>x===source.labels[i]))[order[1],order[2]]=[order[2],order[1]];
      if(options&&options.indexOf(goal)===order.indexOf(goal))order.push(order.shift());
      options=order;
      buttons=SceneBoard.render($('board'),{kind:task.kind,title:task.title,labels:options,
        variant:id%2,onPick:pick});
      reading=false;
      $('result').textContent='';
      tools();
    }
    function tools(){
      $('tools').innerHTML=(reading?btn('choose','ok','我来选','action gold'):btn('help','ear','帮我读','action calm'))+
        btn('pass','right','先放放','action muted');
      bind('pass',()=>{if(record(-1))advance()});
      if(reading)bind('choose',()=>{draw();ask()});
      else bind('help',listen);
    }
    function listen(){
      if(!record())return;
      turn++;reading=true;
      buttons.forEach(b=>b.classList.remove('wrong'));
      $('result').textContent='点哪一块，就听哪一块';
      tools();V.say('listenMode',$('choose'));
    }
    function explain(label,button){
      pocket?.exposed(label);
      const entry=C.words[label];
      const message=entry.gloss?label+' · '+entry.gloss:label;
      $('result').innerHTML=tell(message,'longWord','gloss');
      const read=()=>V.say(entry.explain||entry.read,$('longWord'));
      bind('longWord',read);
      buttons.forEach(b=>b.classList.toggle('spoken',b===button));
      read();
      $('tools').scrollIntoView({block:'nearest'});
    }
    function pick(i){
      if(closed)return;
      const word=options[i],button=buttons[i];
      if(reading||done){explain(word,button);return}
      if(!record(i))return;
      turn++;
      buttons.forEach(b=>b.classList.remove('wrong'));
      if(word===goal){
        done=true;
        button.classList.add('win');
        $('tools').innerHTML=btn('advance','next',n===total?'走完了':'下一件','action gold');
        bind('advance',advance);swipe(advance);
        explain(word,button);
      }else{
        button.classList.add('wrong');
        if(++tries>=2){listen();return}
        $('result').textContent='再看看，点耳朵能听意思';
        $('help').classList.add('beckon');
        V.say(['testWrong','tryTap'],$('help'));
      }
    }
    draw();bind('repeat',()=>ask());ask(n===1);
  }
  return Object.freeze({summary,run});
};
