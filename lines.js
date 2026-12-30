/* A sentence is only shown for a reviewed whole label. Never store an OCR string. */
'use strict';
window.LineCoach=({C,$,V,view,top,btn,icon,bind,esc,art,strip,home,tell,pocket,mix})=>{
  const own=(o,k)=>o&&Object.prototype.hasOwnProperty.call(o,k)?o[k]:null;
  function match(text){
    if(typeof text!=='string')return;
    text=text.replace(/^营业时间[：:](?=上午)/,'营业时间');
    if(!text||text.length>32||!/^[一-鿿0-9 ，,]+[。.]?$/.test(text))return;
    const name=text.replace(/ /g,'').replace(/[。.]$/,'');
    if(/^[，,]|[，,]$|[，,]{2}|\d[，,]\d/.test(name))return;
    const entry=own(C.phrases,name.replace(/[，,]/g,''));
    if(entry){
      if(/[，,]/.test(name)&&name.replace(/,/g,'，')!==entry.text)return;
      return entry;
    }
    const canonical=name.replace(/[，,]/g,'');
    const rule=own(C.patterns?.entries,canonical);
    if(rule){
      const [ids,focus,reading]=rule;
      const parts=ids.map(id=>C.patterns.clips[id]);
      if(name!==canonical&&name.replace(/,/g,'，')!==parts.map(p=>p[0]).join('，'))return;
      return {word:canonical,focus,read:[reading],explain:parts.map(p=>p[2]),
        gloss:parts.map(p=>p[1]).join('，')+'。'};
    }
    const n=own(C.signs?.pairs,name);
    if(!n){
      // A label learned inside a compound can also be seen on its own.
      // Standard entries retain their authored action exercises.
      const item=own(C.signs?.parts,name);
      if(!item||own(C.words,name)||!pocket.allowed(name))return;
      const canTransfer=Object.entries(C.signs.pairs).some(([w,i])=>w.slice(0,i)===name||w.slice(i)===name);
      return {word:name,parts:[name],focus:name,read:[item.read],explain:[item.say],canTransfer};
    }
    const parts=[name.slice(0,n),name.slice(n)],definitions=parts.map(k=>C.signs.parts[k]);
    const candidates=parts.filter(w=>!['文件','袋','盒'].includes(w)&&pocket.allowed(w));
    const repeats=w=>Object.entries(C.signs.pairs).some(([k,n])=>k!==name&&(k.slice(0,n)===w||k.slice(n)===w));
    const focus=candidates.find(w=>['入口','出口'].includes(w))||
      candidates.slice().reverse().find(w=>w.length>=2&&repeats(w))||candidates.find(repeats)||candidates[0]||'';
    return {word:name,parts,read:[C.signs.whole[name]],explain:definitions.map(x=>x.say),
      focus,canTransfer:!!focus&&repeats(focus)};
  }
  function star(word){
    if(!pocket.allowed(word))return '';
    const label=pocket.has(word)?'已留下':'留下这个词';
    return btn('saveTerm','mark',label+' · '+esc(word),'stay stash');
  }
  function bindStar(word,back){
    const b=$('saveTerm');
    if(b)b.onclick=()=>{if(b.isConnected)pocket.offer(word,back)};
  }
  // Use only course entries. No image, OCR row, lookup history or test answer
  // is added to the vocabulary. Match the sound in context, including polyphones.
  const same=(a,b)=>!!a?.file&&a.file===b?.file&&a.start===b.start&&a.length===b.length;
  let library;
  function example(word,c,sound){
    if(!library){
      const known=[...new Set([...Object.keys(C.words),...Object.keys(C.signs?.parts||{})])].filter(pocket.allowed);
      const labels=[...Object.keys(C.phrases||{}),...Object.keys(C.patterns?.entries||{}),...Object.keys(C.signs?.pairs||{})];
      library=[...new Set([...known,...labels])].filter(w=>/^[一-鿿]{2,9}$/.test(w));
    }
    const names=library.filter(w=>w!==word&&!word.includes(w)&&!w.includes(word)&&w.includes(c));
    const score=w=>w.length+Array.from(w).filter(k=>k!==c&&word.includes(k)).length*3;
    for(const name of mix(names).sort((a,b)=>score(a)-score(b))){
      const parts=window.Tones.plan(name);
      if(!same(sound,parts[name.indexOf(c)])||Array.from(name).some((v,i)=>v!==c&&same(parts[i],sound)))continue;
      const spot=pocket.allowed(name)&&(own(C.words,name)||own(C.signs?.parts,name));
      if(spot)return {word:name,focus:name,read:spot.read,explain:spot.explain||spot.say,gloss:spot.gloss};
      const line=match(name);
      if(line)return line;
    }
  }
  function magnify(entry){
    return entry&&entry.word.length>1&&window.Tones?.plan(entry.word).some(x=>x?.file)?
      btn('zoomChars','zoom','挑个字听','action calm'):'';
  }
  function bindZoom(entry,back,render=view,again=null,help=()=>{}){
    const open=$('zoomChars');
    if(!open)return;
    const title=entry.text||entry.word,chars=Array.from(title);
    const renderPanel=(heading,body,previous)=>render('paper',top(heading,true)+
      '<section class="pad phrasePage letterDesk">'+body+btn('deskBack','back','回到原话','action')+
      '</section>',previous,null,again);
    function desk(){
      const sounds=window.Tones.plan(title);
      renderPanel('挑个字听',tell('哪个字不认识？点一下')+
        '<div class="fingerLine">'+chars.map((c,i)=>sounds[i]?.file&&/^[一-鿿]$/.test(c)?
          '<button id="letter'+i+'" aria-pressed="false">'+esc(c)+'</button>':'<span>'+esc(c)+'</span>').join('')+'</div>'+
        '<div id="selectedLetter" role="status"></div>'+
        btn('deskWhole','hear','再听整句','action calm'),back);
      const repeat=$('repeat'),place=$('selectedLetter');
      bind('deskBack',back);bind('deskWhole',()=>V.say(entry.read,$('deskWhole')));
      repeat.onclick=()=>V.say('shapeFind',repeat,true);
      chars.forEach((c,i)=>{
        const button=$('letter'+i);
        if(!button)return;
        button.onclick=()=>{
          if(!button.isConnected)return;
          chars.forEach((_,j)=>$('letter'+j)?.setAttribute('aria-pressed',String(j===i)));
          const next=example(entry.word,c,sounds[i]);
          place.innerHTML='<button id="heardGlyph">'+icon('hear')+esc(c)+'</button>'+
            (next?btn('deskOther','next','换个地方找','action gold'):'<p>放回整句，再听一听</p>');
          if(next)bind('deskOther',()=>search(c,sounds[i],next));
          bind('heardGlyph',()=>V.say(sounds[i],$('heardGlyph')));
          V.say([sounds[i],next?'shapeMore':'shapeAlone'],button);
          place.scrollIntoView({block:'nearest'});
        };
      });
      repeat.click();
    }
    function search(c,sound,next){
      const letters=Array.from(next.word);
      renderPanel('换个地方找',tell('听一听，点出刚才的字')+
        '<p class="sim">另一个例子 · 意思可能不同</p>'+
        '<div class="fingerLine otherPrint">'+letters.map((k,i)=>'<button id="seek'+i+'">'+esc(k)+'</button>').join('')+
        '</div>'+btn('peekGlyph','zoom','看一眼刚才的字','action calm')+
        '<div id="foundGlyph" role="status"></div>'+btn('anotherGlyph','ear','再挑个字','action calm'),desk);
      const repeat=$('repeat'),found=$('foundGlyph');
      let done=false;
      bind('deskBack',back);bind('anotherGlyph',desk);
      bind('peekGlyph',()=>{$('peekGlyph').textContent=c;V.say(sound,$('peekGlyph'))});
      repeat.onclick=()=>V.say(['shapeElse',sound],repeat,true);
      letters.forEach((k,i)=>bind('seek'+i,()=>{
        if(done||!repeat.isConnected)return;
        if(k!==c){V.say(['shapeMiss',sound],repeat);return}
        done=true;
        letters.forEach((v,j)=>{if(v===c)$('seek'+j).classList.add('found')});
        $('peekGlyph').hidden=true;
        const gloss=next.gloss||next.parts.map(w=>w+'，'+C.signs.parts[w].gloss).join('。');
        for(const word of next.parts||[next.focus])if(word)pocket.exposed(word);
        // A notice can focus on a different word. Offer a known word
        // with the letter and sound the learner chose, never an OCR row.
        const target=[next.focus,...(next.parts||[]),entry.focus,...(entry.parts||[]),entry.word]
          .find(w=>pocket.allowed(w)&&w.includes(c)&&same(sound,window.Tones.plan(w)[w.indexOf(c)]));
        found.innerHTML='<p class="meaning plainWords">'+esc(gloss)+'</p>'+star(target);
        bindStar(target,desk);
        repeat.querySelector('span').textContent='再听这一句';
        const cue=[next.read,next.explain].flat();
        repeat.onclick=()=>V.say(cue,repeat,true);
        V.say(['shapeFound',...cue,'shapeEnd'],repeat);
        found.scrollIntoView({block:'nearest'});
      }));
      repeat.click();
    }
    open.onclick=()=>{if(open.isConnected){help();desk()}};
  }
  function marked({word,focus,parts,text}){
    word=text||word;
    if(parts)return parts.map((w,i)=>'<button id="piece'+i+'">'+esc(w)+icon('hear')+'</button>').join('');
    if(!focus)return esc(word);
    const i=word.indexOf(focus);
    return esc(word.slice(0,i))+'<button id="piece0">'+esc(focus)+icon('hear')+'</button>'+esc(word.slice(i+focus.length));
  }
  // Transfer a known part to a different complete name, never to an
  // auto-generated action. No score is awarded for matching shapes.
  function practicePart(entry,options,retell){
    const {render=view,complete,again}=options,word=entry.focus;
    const choices=Object.keys(C.signs.pairs).filter(k=>k!==entry.word&&k.includes(word))
      .map(k=>match(k)).filter(x=>x.parts.includes(word));
    if(!choices.length)return complete?complete():retell();
    const next=mix(choices)[0];
    render('paper',top('换个地方找',true)+'<section class="pad phrasePage">'+
      '<div class="carryGlyph"><img src="'+art('smile')+'" alt=""><b>'+esc(word)+'</b></div>'+
      tell('在新牌子里，找到刚才的词')+
      '<div class="sentenceBoard glance">'+next.parts.map((w,i)=>'<button id="findPiece'+i+'">'+esc(w)+'</button>').join('')+'</div>'+
      '<p id="showPiece" class="meaning" role="status" hidden></p>'+
      btn('finish','ok','我找到了','action gold')+
      btn('pieceBack','ear','回去再听','action calm')+'</section>',retell,null,again);
    const repeat=$('repeat'),end=$('finish'),note=$('showPiece');
    end.hidden=true;
    end.onclick=()=>{if(!end.hidden&&end.isConnected)(complete||retell)()};
    bind('pieceBack',retell);
    repeat.onclick=()=>V.say(['splitFocus',C.signs.parts[word].read],repeat,true);
    next.parts.forEach((w,i)=>{
      const b=$('findPiece'+i);
      b.onclick=()=>{
        if(!repeat.isConnected)return;
        const same=w===word;
        note.hidden=false;note.textContent=same?next.word+' · '+C.signs.parts[word].gloss:'再看看上面的字';
        if(same){
          pocket.exposed(word);b.classList.add('win');end.hidden=false;
          V.say([...next.read,C.signs.parts[word].say],b);
        }else V.say([C.signs.parts[w].read,'splitFocus',C.signs.parts[word].read],b);
      };
    });
    repeat.click();
  }
  function explain(entry,{render=view,back=home,again,attempt,complete,first=false,heard=()=>{},help,onHint,practiceText,source='身边的字'}){
    const {word,gloss,focus,parts}=entry;
    const retell=()=>explain(entry,{render,back,again,attempt,complete,heard,help,onHint,practiceText,source});
    const header=first?'先自己想一想':parts?.length===1?'认一认这个词':parts?'拆开来认':'听懂这句话';
    const meaning=parts?parts.map(w=>'<div><b>'+esc(w)+'</b>'+esc(C.signs.parts[w].gloss)+'</div>').join(''):esc(gloss);
    const line=first?esc(entry.text||word):marked(entry);
    const exercise=parts?entry.canTransfer:attempt&&focus;
    const place=exercise?btn('practice','next',parts?'换个地方找':practiceText||'换个地方试试','action gold'):
      complete?btn('finish','ok','我想好了','action gold'):'';
    render('paper',top(header,true)+'<section class="pad phrasePage">'+
      '<div class="phraseTop"><img alt="" src="'+art('hello')+'"><small>'+esc(source)+'</small></div>'+
      '<div class="sentenceBoard'+(parts?' pieces':'')+(word.length>8?' multi':'')+'">'+line+'</div>'+
      (first?tell('先用自己的话说说看')+btn('reveal','ear','听听意思','action gold')+
        '<p class="sim">不用打字，也不录音</p>':
        '<div class="meaning plainWords">'+meaning+'</div>'+
        tell('再听一遍')+place+magnify(entry)+star(focus))+
      '<div class="duo">'+btn('retake','camera','换张图','action calm')+
        (help?btn('ask','talk','拿不准','action calm'):btn('lineBack','back','回去','action calm'))+
      '</div><p class="sim">回到原图再对一对。没把握，问清楚。</p></section>',back,null,again);
    bind('retake',again);
    if(help)bind('ask',help);else bind('lineBack',back);
    const repeat=$('repeat');
    if(first){
      bind('reveal',retell);
      repeat.onclick=()=>V.say('lineWait',repeat,true);
      repeat.click();return;
    }
    for(const word of parts||[focus])if(word)pocket.exposed(word);
    bindZoom(entry,retell,render,again,onHint);
    const forward=$('practice')||$('finish');
    const play=async()=>{
      const cue=[entry.read,...(parts?.length>1?['splitNotice']:[]),entry.explain].flat();
      if(!await V.say(cue,repeat,true)||!repeat.isConnected)return;
      heard();
      if(forward)forward.disabled=false;
      const guide=parts&&exercise?'splitTap':focus&&$('saveTerm')?'lineFocus':forward&&attempt?'lineRead':'lineNoFocus';
      V.say($('zoomChars')?[guide,'shapeAccess']:guide,repeat);
    };
    if(forward){
      forward.disabled=true;
      forward.onclick=()=>{
        if(forward.disabled||!forward.isConnected)return;
        if(parts&&exercise)return practicePart(entry,{render,complete,again},retell);
        if(exercise)return attempt(focus,retell);
        complete();
      };
    }
    for(const [i,name] of (parts||[focus]).entries()){
      const b=$('piece'+i);
      if(b)b.onclick=async()=>{
        onHint?.();
        const ok=await V.say(parts?C.signs.parts[name].say:C.words[name].explain,b);
        if(ok&&forward?.disabled&&repeat.isConnected)play();
      };
    }
    bindStar(focus,retell);
    repeat.onclick=play;repeat.click();
  }
  return Object.freeze({match,star,bindStar,explain,magnify,bindZoom});
};
