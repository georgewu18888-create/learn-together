// Two spoken actions with different wording. A visual match alone cannot earn credit.
window.WordDecision=function({C,log,pocket,V,$,esc,icon,view,top,btn,tell,bind,say,mix,art,wordKeys}){
  // Includes word-family exercises and voluntary reviews in this page.
  // Never retain the photographed text or the identity of a learned word.
  const shown=new WeakSet();
  function due(){
    const s=log.summary(),now=new Date();
    const then=new Date(now.getFullYear(),now.getMonth(),now.getDate()-7,12);
    const limit=[then.getFullYear(),then.getMonth()+1,then.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
    return s.stars.filter(id=>C.decisions?.[wordKeys[id]]&&s.starDays[id]&&s.starDays[id]<=limit)
      .sort((a,b)=>s.starDays[a].localeCompare(s.starDays[b]));
  }
  function show(word,{back,complete,review=false,onHelp,confirmed}){
    const item=review?C.revisits?.[word]:C.decisions?.[word],entry=C.words[word],id=wordKeys.indexOf(word);
    if(!item||!entry?.explain||id===-1)return complete(false);
    const fresh=!shown.has(entry);
    shown.add(entry);
    let open=true,picked=null,help=false,first=null,ready=false;
    const heard=new Set(),order=mix([0,1]);
    const slot=i=>'decision'+i;
    const paint=()=>{
      for(const i of order){
        const b=$(slot(i));
        b.setAttribute('aria-pressed',String(i===picked));
        b.classList.toggle('heard',heard.has(i));
      }
      $('answerNow').disabled=!ready||heard.size!==2||picked===null||!heard.has(picked);
    };
    const leave=()=>{if(open){open=false;back()}};
    view('paper wordDecision',top(review?'再认一次':'你会怎么做',true)+
      '<section class="pad"><div class="decisionScene"><img src="'+art(item.bg)+'" alt=""><div><small>'+esc(item.title)+'</small><h2>'+esc(word)+'</h2></div></div>'+
      tell(item.question)+'<div class="decisionList">'+order.map(i=>btn(slot(i),'hear',esc(item.choices[i]),'action answerTile')).join('')+'</div>'+
      '<small id="listenBoth" role="status">两个都听听，选好点对勾</small>'+
      btn('answerNow','ok','选好了','action gold')+
      '<div class="duo decisionTools">'+btn('needMeaning','ear','再听意思','pill')+btn('decisionStop','flag','先放放','pill')+'</div></section>',
      leave,()=>{open=false});
    const message=t=>{if(open)$('listenBoth').textContent=t};
    const guide=()=>V.say(heard.size<2?'walkChoices':picked===null?'walkPick':'missionPick',$('repeat'),true);
    const prompt=async initial=>{
      if(!open)return;
      const heardAll=await V.say(initial&&review?['walkTeachTry',item.say]:item.say,$('repeat'),true);
      if(heardAll&&open){
        ready=true;
        for(const i of order)$(slot(i)).disabled=false;
        $('needMeaning').disabled=false;paint();
        guide();
      }
    };
    bind('repeat',()=>prompt(false));
    for(const i of order){
      $(slot(i)).disabled=true;
      bind(slot(i),async()=>{
        if(!ready||!open)return;
        // Listening is not a vote. Even the last option heard needs an explicit tap.
        const choosing=heard.size===2;
        picked=choosing?i:null;
        paint();
        if(await V.say(item.listen[i],$(slot(i)))&&open){
          heard.add(i);paint();
          if(!choosing&&heard.size===2){
            message('再点你选的那一个');
            guide();
          }else message(choosing?'想好了？点对勾':'再听另一个');
        }
      });
    }
    $('needMeaning').disabled=true;
    bind('needMeaning',()=>{
      if(!open)return;
      onHelp?.();help=true;pocket?.exposed(word);
      V.say(entry.explain,$('needMeaning'));
      if(!ready)message('点上面的喇叭，再听一遍');
    });
    bind('decisionStop',leave);
    paint();
    prompt(true);
    bind('answerNow',()=>{
      if(!open||!ready||picked===null||heard.size!==2||$('answerNow').disabled)return;
      pocket?.exposed(word);
      if(first===null)first=fresh&&picked===0&&!help;
      if(picked!==0){
        help=true;picked=null;paint();
        message('再听听它的意思，想想怎么办');
        V.say(['walkWrong',entry.explain],$('needMeaning'));
        return;
      }
      if(review)log.practicedStar(id);
      confirmed?.(first===true);
      recap();
    });
    function recap(){
      let finished=false;
      const next=()=>{if(!finished){finished=true;complete(first===true)}};
      const legacy=log.summary().stars.includes(id),keep=pocket?.allowed(word);
      const present=legacy||keep&&pocket.has(word);
      view('paper wordDecision',top('再看一眼',true)+'<section class="pad">'+
        '<div class="decisionScene"><img alt="" src="'+art(item.bg)+'"><h2>'+esc(word)+'</h2></div>'+
        tell(item.choices[0])+
        btn('meaningNow','hear','听这个词','action calm')+
        btn('actionDone','next','接着走','action gold')+
        (!review&&(legacy||keep)?'<button id="starAction" class="strip" aria-pressed="'+!!present+'">'+
          icon('mark')+'<span><strong>'+(legacy?'以前留下了 · 看看这个词':present?'已留下 · 看看这个词':'留下这个词')+
          '</strong><small>只在本机保存</small></span></button>':'')+
        '</section>',next,()=>{finished=true});
      if($('starAction'))bind('starAction',()=>{
        if(finished)return;
        if(legacy)pocket.earlier(id,word,recap);
        else pocket.offer(word,recap);
      });
      say('meaningNow',entry.explain);
      bind('actionDone',next);
      say('repeat',[item.listen[0],!review&&first&&keep&&!present?'walkSure':'practiceOK']);
      $('repeat').click();
    }
  }
  function review(back){
    const [id]=due();
    if(id===undefined)return back();
    const w=wordKeys[id],item=C.revisits?.[w];
    if(!item)return back();
    view('paper wordDecision',top('我来教你',true)+'<section class="pad">'+
      '<div class="decisionScene"><img src="'+art('offer')+'" alt=""><h2>'+esc(w)+'</h2></div>'+
      tell('先想一想，用自己的话说说看')+
      btn('wordRecall','next','换件事试试','action gold')+
      btn('notToday','flag','先放放','action calm')+
      '<small>不用录音。想不起来，下一步可以听意思。</small></section>',back);
    say('repeat','walkTeach');
    bind('wordRecall',()=>show(w,{back,complete:back,review:true}));
    bind('notToday',back);
    $('repeat').click();
  }
  return {show,due,review};
};
