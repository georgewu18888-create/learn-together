/* Two different notices per outing. This is rehearsal, not a real-world outcome. */
'use strict';
window.Notices=({C,V,$,view,art,top,esc,round,tell,icon,btn,bind,mix,strip,home,lines,pocket,read})=>{
  const trips=C.trips,key='read-together-notices-1',count=trips.length*2;
  let memory={},saves=true;
  const fields=['read','explain','option','done','miss','solo','spoke','help'];
  function load(){
    try{
      const raw=JSON.parse(localStorage.getItem(key)||'{}');
      if(!raw||Array.isArray(raw)||typeof raw!=='object')throw Error('data');
      for(const [k,v] of Object.entries(raw)){
        if(!/^\d+$/.test(k)||String(+k)!==k||+k>=count||!v||typeof v!=='object'||Array.isArray(v)||
          !Object.entries(v).every(([name,val])=>fields.includes(name)&&val===true))throw Error('data');
      }
      if(saves)memory=raw;
    }catch{saves=false}
    return memory;
  }
  // Persist help at the time of use, including if the learner exits before choosing.
  function record(i,action){
    const all=load(),r=all[i]??={};
    if(!r.done&&!r.miss){
      if(action==='miss')r.miss=true;
      else if(action==='done'){
        if(r.explain)r.help=true;
        else if(r.read||r.option)r.spoke=true;
        else r.solo=true;
      }else r[action]=true;
    }
    if(action==='done')r.done=true;
    if(saves)try{localStorage.setItem(key,JSON.stringify(all))}catch{saves=false}
  }
  function summary(){
    const all=load(),rows=Object.values(all);
    const tally=k=>rows.filter(r=>r[k]).length;
    const next=Array.from({length:count},(_,i)=>i).find(i=>!all[i]?.done);
    return {count,done:tally('done'),miss:tally('miss'),solo:tally('solo'),spoke:tally('spoke'),help:tally('help'),next,saves};
  }
  function menu(back=home){
    const s=summary(),has=s.next!==undefined,rows=load();
    const open=i=>play(i,()=>menu(back),back);
    view('paper',top('看牌子办事')+'<section class="pad noticeList">'+
      tell('只在这里练，不会操作手机')+
      btn('noticeStart','next',has?'跟我走':'再走一趟','action gold')+
      '<small>十件事，每件换两块牌子。已练对 '+s.done+' / '+count+' 张。</small>'+
      trips.map((t,i)=>'<div class="pair">'+strip('notice'+i,null,esc(t.title),
        (rows[i*2]?.done?1:0)+(rows[i*2+1]?.done?1:0)+' / 2',t.bg)+round('listenNotice'+i,'hear','听听要办的事')+'</div>').join('')+
      '<p class="sim">第一次怎么选的，能在足迹里看。练习结果不代表已经独立办成。</p></section>',back);
    const repeat=$('repeat');
    repeat.onclick=()=>V.say(has?'routeMenu':['routeMenu','routeAgain'],repeat);
    bind('noticeStart',()=>open(s.next??0));
    trips.forEach((t,i)=>{
      bind('notice'+i,()=>open(i*2+(rows[i*2]?.done&&!rows[i*2+1]?.done?1:0)));
      bind('listenNotice'+i,()=>V.say(t.ask,$('listenNotice'+i)));
    });
    repeat.click();
  }
  function play(i,back,exit){
    const j=Math.floor(i/2),step=i%2,t=trips[j],entry=C.phrases[t.signs[step]];
    const labels=t.labels,answer=t.answers[step];
    const row=(k,kind='')=>'<div class="stepOption '+kind+'"><button class="doThing" id="goPlace'+k+'">'+
      artToken(j,k)+esc(labels[k])+'</button>'+round('hearPlace'+k,'hear','听一听'+labels[k])+'</div>';
    const order=[0,1,4].includes(j)?[0,1,2]:mix([0,1,2]);
    const board=entry.text||entry.word;
    let open=true,ready=false,closed=false,lastGuide=false;
    const intro=step?['routeOther',t.ask]:[...(i===0?['routeStart']:[]),t.ask,'routeChoose'];
    const reset=()=>play(i,back,exit);
    view('paper doNotice',top(esc(t.title)+' · '+(step+1)+'/2',true)+
      '<section class="pad noticePad">'+
      '<div class="noticeScene '+(step?'second':'')+'" style="background-image:url('+art(t.bg)+')">'+
        '<div class="streetLabel'+(board.length>10?' longer':'')+'">'+esc(board)+'</div>'+
      '</div>'+tell(t.question)+
      '<div class="duo">'+btn('noticeRead','hear','听原话','action calm')+btn('noticeHelp','ear','听意思','action calm')+'</div>'+
      '<div id="noticeDetail" role="status" hidden></div>'+
      '<div class="noticeActions">'+order.map(k=>row(k)).join('')+'</div>'+
      '<p class="sim">模拟练习 · 点图试一试，也能先听</p>'+
      '</section>',back,()=>{open=false});
    const repeat=$('repeat'),box=$('noticeDetail');
    const enable=on=>{
      ready=on;
      for(let k=0;k<labels.length;k++)$('goPlace'+k).disabled=!on;
    };
    async function ask(){
      if(!open||closed)return;
      enable(false);
      if(await V.say(lastGuide?[t.ask]:intro,repeat,true)&&open){enable(true);lastGuide=true}
    }
    function hear(id,what,cue){
      const b=$(id);
      b.onclick=async()=>{
        if(!open||closed)return;
        record(i,what);
        if(what==='explain'){
          if(entry.focus)pocket.exposed(entry.focus);
          box.textContent=entry.gloss;
          box.hidden=false;
          box.scrollIntoView({block:'nearest'});
        }
        if(!ready){
          // A request to hear a word must not leave the action buttons locked.
          if(await V.say(cue,b)&&open)ask();
        }else V.say(cue,b);
      };
    }
    hear('noticeRead','read',entry.read);
    hear('noticeHelp','explain',[entry.read,entry.explain]);
    labels.forEach((label,k)=>{
      hear('hearPlace'+k,'option',t.spoken[k]);
      bind('goPlace'+k,async()=>{
        if(!open||!ready||closed)return;
        if(k!==answer){
          record(i,'miss');enable(false);
          box.textContent='再读一遍，留意变了的字';box.hidden=false;
          if(await V.say('routeMiss',repeat,true)&&open)enable(true);
          return;
        }
        closed=true;record(i,'done');
        after(i,back,exit,reset,false);
      });
    });
    repeat.onclick=ask;
    repeat.click();
  }
  function after(i,back,exit,reset,seen){
    const t=trips[Math.floor(i/2)],step=i%2;
    const entry=C.phrases[t.signs[step]];
    const keep=entry.focus;
    const next=()=>{
      if(!step)return play(i+1,back,exit);
      observe(i,back,exit);
    };
    view('paper',top('回想一下',true)+'<section class="pad noticed">'+
      '<img class="panorama" alt="" src="'+art('smile')+'">'+
      tell('哪几个字让你拿定了主意？')+
      '<button id="noticeShow" class="statement">'+icon('hear')+'<span>点这里，再看原话</span></button>'+
      '<p id="whyNow" hidden></p>'+
      btn('noticeNext','next',step?'看看身边':'换块牌子','action gold')+
      '<div id="noticeStudy" hidden>'+lines.magnify(entry)+'</div>'+lines.star(keep)+btn('noticeRetry','try','再来一次','action calm')+
      '<p class="sim">自己说给自己听就行，这里不会录音。</p></section>',back);
    const repeat=$('repeat'),statement=$('noticeShow'),why=$('whyNow');
    const show=sound=>{
      statement.querySelector('span').textContent=entry.text||entry.word;
      why.hidden=false;why.textContent=t.why[step];
      $('noticeStudy').hidden=false;
      if(keep)pocket.exposed(keep);
      if(sound)V.say([entry.read,t.say[step],...($('saveTerm')?['lineWord']:[])],statement);
    };
    bind('noticeShow',()=>show(true));
    bind('noticeNext',next);bind('noticeRetry',reset);
    lines.bindZoom(entry,()=>after(i,back,exit,reset,true));
    lines.bindStar(keep,()=>after(i,back,exit,reset,true));
    repeat.onclick=()=>V.say('routeFinish',repeat);
    if(seen)show(false);else repeat.click();
  }
  function observe(i,back,exit){
    const t=trips[Math.floor(i/2)],k=summary().next;
    view('paper',top('回到生活里')+'<section class="pad noticed">'+
      '<img src="'+art(t.bg)+'" class="panorama" alt="">'+tell(t.real)+
      btn('lookOutside','camera','我有字想查','action calm')+
      btn('noticeNext','next',k===undefined?'回去挑一件':'再试一件','action gold')+
      btn('noticeExit','home','先到这里','action calm')+'</section>',back);
    const repeat=$('repeat');
    bind('lookOutside',read);
    bind('noticeNext',k===undefined?back:()=>play(k,back,exit));
    bind('noticeExit',home);
    repeat.onclick=()=>V.say([t.observe,'routeSee'],repeat,true);repeat.click();
  }
  function artToken(j,k){
    if(j===1||j===4||j===0&&k!==2)return '<b class="numberBadge">'+(k+1)+'</b>';
    if(j===2)return k===0?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 4h20l-3 5H5zM7 9l-3 12h16L17 9zm5 6 2-2"/><circle cx="12" cy="15" r="4"/></svg>':
      k===1?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 8h16l1 13H3zm4 2V6a4 4 0 018 0v4"/></svg>':icon('buy');
    return icon(['talk','up','buy','photo','calendar','talk','book','road','phone','home'][j]);
  }
  return Object.freeze({menu,summary});
};
