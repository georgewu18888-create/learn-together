// Optional practice. Hearing a word, choosing it and continuing are separate actions.
window.Families=function(env){
  'use strict';
  const {C,V,$,esc,icon,view,top,btn,round,tell,mix,rows,bind,say,swipe,art,home}=env;
  const list=C.bridges,words=C.words,guides=list[0].guides;
  const episode=i=>'第 '+(C.intro.length+i+1)+' 集';
  // These pairs illustrate the spoken clue. They are never selectable answers.
  const compare={拍:'扌 拍',冷:'冷 冻',话:'讠 话',洗:'洗 选',件:'亻 件',存:'未 末'};
  const marked=(word,char)=>rows([...word],c=>c===char?'<mark>'+esc(c)+'</mark>':esc(c));
  function menu(back=home,scroll=0){
    view('paper fmMenu',top('一个字，几个词',true)+'<section class="pad">'+tell(guides.menu.text)+
      rows(list,({pair},i)=>'<div class="pair"><button class="fmPick" id="fmPick'+i+'">'+
        '<img alt="" src="'+art(C.chapters[i].bg)+'"><span><small>'+episode(i)+'</small>'+
        rows(pair,w=>'<b>'+esc(w)+'</b>')+'</span>'+icon('right')+'</button>'+
        round('fmListen'+i,'hear','听第'+(C.intro.length+i+1)+'集的两个词')+'</div>')+'</section>',back);
    $('app').scrollTop=scroll;
    list.forEach(({pair},i)=>{
      say('fmListen'+i,pair.map(w=>words[w].read));
      bind('fmPick'+i,()=>{
        const y=$('app').scrollTop,leave=()=>menu(back,y);
        start(i,leave,leave);
      });
    });
    bind('repeat',()=>V.say(guides.menu.say,$('repeat'),true));
    $('repeat').click();
  }
  function start(i,back,done){
    const b=list[i],{pair,char,extra}=b;
    let left=false;
    function leave(action){
      if(left)return;
      left=true;
      action();
    }
    const next=()=>leave(done);
    function page(title,body,footer){
      view('paper fmBridge',top(episode(i)+' · '+title,true)+
        '<section class="pad fmBody">'+body+'<div class="fmFoot">'+footer+'</div></section>',()=>leave(back));
      if($('fmSkip'))bind('fmSkip',next);
    }
    const skip=btn('fmSkip','next','先跳过','pill fmSkip');
    const prompt=(lead,task)=>'<button id="repeat" class="fmTalk"><span class="fmFace">'+
      '<img alt="" src="'+art('hello')+'">'+icon('ear')+'</span><span id="fmLead">'+esc(lead.text)+
      '</span><strong>'+esc(task.text)+'</strong></button>';
    function narrate(...parts){
      const key=$('repeat');
      bind('repeat',()=>V.say(parts.map(p=>p.say),key,true));
      key.click();
    }
    function find(){
      const letters=[...pair[1]];
      page('找同字',prompt(b.intro,guides.find)+
        '<div class="fmSample"><img alt="" src="'+art(C.chapters[i].bg)+'">'+
        '<span>'+marked(pair[0],char)+'</span></div>'+
        '<div class="fmLetters">'+rows(letters,(c,j)=>'<button id="fmLetter'+j+'">'+esc(c)+'</button>')+'</div>',
        btn('fmRead','hear','听这个词','pill')+skip);
      say('fmRead',words[pair[1]].read);
      letters.forEach((c,j)=>bind('fmLetter'+j,()=>{
        if(c===char)return choose();
        $('fmLetter'+j).classList.add('fmTry');
        $('fmLead').textContent=guides.again.text;
        narrate(guides.again,guides.find);
      }));
      narrate(b.intro,guides.find);
    }
    function choose(){
      const order=mix([0,1]),shapes=compare[char];
      page('选个词',prompt(b.clue,b.question)+
        (shapes?'<div class="fmCompare" aria-hidden="true">'+shapes+'</div>':'')+
        '<div class="fmChoices">'+rows(order,(n,j)=>'<div class="pair">'+
          '<button id="fmWord'+j+'" class="fmWord">'+marked(pair[n],char)+'</button>'+
          round('fmHear'+j,'hear','听'+pair[n]+'的读音和意思')+'</div>')+'</div>',skip);
      order.forEach((n,j)=>{
        // The dictionary clip says the whole word first. Either side can be
        // checked deliberately, without turning a request for help into a pick.
        bind('fmHear'+j,()=>{
          env.pocket?.exposed(pair[n]);
          V.say(words[pair[n]].explain,$('fmHear'+j));
        });
        bind('fmWord'+j,()=>{
          if(n===b.answer)return apply();
          $('fmWord'+j).classList.add('fmTry');
          $('fmLead').textContent=b.retry.text;
          narrate(b.retry,b.question,guides.choose);
        });
      });
      narrate(b.clue,b.question,guides.choose);
    }
    function apply(){
      page('再认一个',prompt(b.why,b.apply)+
        '<button class="fmWord fmExtra" id="fmExtra" aria-label="听'+esc(extra)+'的读音和意思"><span>'+
        marked(extra,char)+'</span>'+icon('hear')+'</button>'+
        '<p id="fmMeaning" hidden>'+esc(words[extra].gloss)+'</p>',
        btn('fmNext','next','接着走','action gold'));
      env.pocket?.exposed(pair[b.answer]);
      bind('fmExtra',()=>{
        env.pocket?.exposed(extra);
        $('fmMeaning').hidden=false;
        V.say([words[extra].explain,guides.next.say],$('fmExtra'));
      });
      bind('fmNext',next);
      swipe(next);
      narrate(b.why,b.apply,guides.apply);
    }
    find();
  }
  return {start,menu};
};
