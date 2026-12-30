'use strict';
/* A day with the two plants. Each entry pairs a source with a second context.
   Only the authored signs are interactive here. No camera or network input. */
window.Discover=function({C,V,pocket,$,esc,icon,view,top,btn,mix,rows,bind,toast,home,swipe,art}){
  const stories=[
    ['楼下的通知','paper','home','doors','停水通知','停电通知',
      '今天给绿萝换盆。楼下这几个字，我先点一下听听。','活动室门口也贴了通知。今天要先备好什么？',
      '装一瓶水','备手电筒','停水通知。先接好水，浇花时就有水用了。'],
    ['手机亮了','phone','mobile','home','未接来电','未接听',
      '电话旁边这几个字，还记得怎么查吗？','换一条电话记录。这次我接到了吗？',
      '没接到','接到了','未接来电。有人打来，我没接到。留意开头的“未”。'],
    ['约个时间','chat','twins','mobile','明早','今晚',
      '邻居要送花来，我想记清楚她说的时间。','小铲子什么时候能去店里拿？',
      '明天早上','今天晚上','明早，就是明天早上。把取铲子这件事记到明早。'],
    ['准备出门','paper','lift','doors','维修中','维修处',
      '电梯门上新贴了几个字，我停下来看一眼。','洗衣店的机器上也有张纸。我要用哪台？',
      '另找一台','就用这台','维修中。机器还在修，先不用这台。'],
    ['回家的车','rail','transit','walk','末班车','首班车',
      '等车时，我也看看晚上回去的车。','另一条线路上，这几个字指哪一班？',
      '最后一班','第一班','末班车，是这一天最后一班车。看清时间，别错过。'],
    ['摊前的小牌','tag','twins','fresh','售罄','售价',
      '花店里，我看中的小花盆旁边有张牌。','再看面包摊。这款面包还能买到吗？',
      '卖完了','还能买到','售罄，就是卖完了。可以问问什么时候还有。'],
    ['挑花土','tag','studio','fresh','每袋','每斤',
      '买花土，价钱旁边还有两个字。','橘子标着三元。这是买多少的价钱？',
      '一袋','一斤','每袋三元，就是三元买一袋。一袋装了多少，还要看包装。'],
    ['活动中心','signpost','doors','studio','寄存处','失物招领',
      '到了活动中心，我手里提着大包。进门有块指路牌。','图书室的这块牌子，指的地方能帮我做什么？',
      '暂时存包','找丢的围巾','寄存处，能临时存放东西。找丢的围巾，可以问失物招领处。'],
    ['陪朋友认路','signpost','clinic','waiting','候诊区','等候区',
      '朋友在门诊，给我看了一块指路牌。','换一家门诊，这里一般是做什么的？',
      '等着看医生','领检查单','候诊区，是等着看医生的地方。领检查单可以问工作人员。'],
    ['桌上的模型','signpost','table','studio','请勿触摸','请勿拍照',
      '回到活动室，花根模型前有块小牌。','窗边的手工作品，想看细节可以怎么做？',
      '用眼睛看','拿在手里看','请勿触摸，就是不要用手碰。'],
    ['换好花盆了','phone','twins','mobile','已保存','未保存',
      '给绿萝拍了张照片。手机上出现了这几个字。','这是另一张照片的提示。能确定存好了吗？',
      '回去看全','肯定存好了','开头被挡住了。已保存和未保存，只差一个字，意思正好相反。'],
    ['给朋友看花','chat','mobile','twins','已送达','未送达',
      '我把花的近照发给邻居。消息下面有这几个字。','也发给了朋友。这些字能确定他看过照片了吗？',
      '还得问问','肯定看过了','已送达，只说明送到了。看过没有，还不能确定。']
  ];
  const places=['活动室','另一通电话','拿小铲子','洗衣店','另一条线','面包摊','买橘子','图书室','另一家门诊','手工作品','另一张照片','朋友的消息'];
  const offset=(C.intro?.length||0)+(C.chapters?.length||0);
  const title=i=>stories[i]?.[0]||'';
  const preview=i=>title(i)?'find3Q'+String(i+1).padStart(2,'0'):'';
  const memory=new Map();
  const answers=['solo','checked','hint','early','miss','skip'];
  const flags=['looked','read','meaning','compared','hint','unclear'];

  // A separate, small record per story prevents another tab, a back gesture
  // or a replay from clearing a hint or changing an already committed answer.
  function historyFor(i){
    if(memory.has(i))return memory.get(i);
    const key='read-together-find3-v1-'+i;
    const record={};
    let available=true;
    function refresh(){
      if(!available)return;
      try{
        const raw=JSON.parse(localStorage.getItem(key)||'{}');
        if(!raw||typeof raw!=='object'||Array.isArray(raw)||
           ['first','turn'].some(k=>k in raw&&!answers.includes(raw[k]))||
           flags.some(k=>k in raw&&typeof raw[k]!=='boolean'))throw Error('record');
        if(raw.first)record.first=raw.first;
        // A second tab can finish the pending round. Never carry its cleared
        // lookup steps, hint or first attempt into a fresh replay on this tab.
        for(const k of ['turn',...flags]){
          if(raw[k])record[k]=raw[k];
          else delete record[k];
        }
      }catch{available=false}
    }
    function write(){
      if(!available)return;
      try{localStorage.setItem(key,JSON.stringify(record))}
      catch{available=false;toast('暂时存不住，本次还能练')}
    }
    function mark(field){
      refresh();record[field]=true;write();
    }
    function choose(answer){
      refresh();
      record.first ||= answer;
      record.turn ||= answer;
      write();
    }
    function settle(){
      // Leave just the lifetime first choice once the parent receives a round.
      for(const k of flags)delete record[k];
      delete record.turn;write();
    }
    const state={record,mark,refresh,choose,settle,ok:()=>available};
    memory.set(i,state);
    return state;
  }

  function run(i,{back=home,complete,record:saveRound}){
    if(!Number.isInteger(i)||!stories[i])return back();
    const [name,kind,source,second,word,other,opening,question,a,b,reason]=stories[i];
    const dict=C.words[word],suffix=String(i+1).padStart(2,'0');
    const voice=key=>'find3'+key+suffix;
    const state=historyFor(i),{record,mark}=state;
    state.refresh();
    const replay=!!record.first, order=mix([0,1]);
    let closed=false,using=false;
    const safety=i===10||i===11;
    const fullLookup=()=>!!(record.looked&&record.read&&record.meaning&&record.compared);
    const button=(id,k,text,cls='action gold')=>btn(id,k,text,cls);
    const leave=()=>{if(!closed){closed=true;V.stop();back()}};
    let outcome=null;
    function commit(applied){
      if(outcome)return;
      if(!applied)state.choose('skip');
      const first=record.turn;
      // The parent retains the lifetime first and the latest round separately.
      // The two safety decisions concern missing evidence, even after a full lookup.
      outcome={first,looked:!!record.looked,compared:!!record.compared,applied,
        checkedUsed:applied&&!safety&&first==='checked'&&fullLookup(),
        safeStop:applied&&safety&&(first==='solo'||first==='checked')};
      saveRound?.(outcome);
      state.settle();
    }
    function finish(applied){
      if(closed)return;
      closed=true;V.stop();
      commit(applied);
      complete(outcome);
    }
    function frame(step,label,caption,controls,action='查一查'){
      const partial=using&&i===10;
      const letters=partial?'<i class="fd-missing"></i>保存':esc(word);
      const price=i===6?'<small>'+(using?'三元':'五元')+'</small>':'';
      const time=kind==='rail'?'<small>'+(using?'13:40':'16:15')+'</small>':'';
      const plate='<span class="fd-sign fd-'+kind+'">'+price+'<strong>'+letters+'</strong>'+time+'</span>';
      const crop=using&&i===5?' fd-stall':using&&i===6?' fd-market':using&&i===8?' fd-hall':'';
      const prompt=action?'<button id="fdWord" class="fd-word" aria-label="'+action+'">'+plate+
        '<span class="fd-lookup">'+icon(action==='听读音'?'hear':'zoom')+action+'</span></button>':plate;
      const badge=(replay?'再练 · ':'')+'第 '+(offset+i+1)+' 集';
      view('paper find3',top(using?places[i]:name,true)+
        '<section class="fd-body fd-'+step+(using?' fd-second':'')+'"><div class="fd-side">'+
        '<div class="fd-picture"><img class="fd-backdrop'+crop+'" alt="" src="'+art(using?second:source)+'">'+
        '<div class="fd-caption"><span>'+label+'</span><span>'+badge+'</span></div>'+prompt+'</div>'+
        '<button class="fd-speech" id="repeat"><img alt="" src="'+art(step==='result'?'smile':'hello')+'">'+
        '<span>'+esc(caption)+'</span>'+icon('hear')+'</button></div>'+
        '<div class="fd-controls">'+controls+'</div></section>',leave);
      if(!state.ok())toast('暂时存不住，本次还能练');
    }
    function narrate(line,{before=[],after,heard}={}){
      const el=$('repeat');
      const tell=async first=>{
        const ok=await V.say(first?[...before,line].flat():line,el,true);
        if(!ok||closed||!el.isConnected)return;
        if(heard)heard();
        if(after)V.say(typeof after==='function'?after():after,el,true);
      };
      bind('repeat',()=>tell(false));
      tell(true);
    }
    const skipButton=()=>button('fdLater','next','先放放','fd-quiet');
    function skip(returnTo){
      frame('skip','停一停','这件事先放一放？',button('fdStay','try','再试试')+
        button('fdSkip','next','先放放','action calm'),'');
      bind('fdStay',returnTo);bind('fdSkip',()=>finish(false));
      narrate('find3Skip');
    }
    function begin(){
      using=false;
      frame('start',i===0?'跟我查':i===1?'一起试':'你来试',opening,
        button('fdApply','next','我看懂了，去试试',i===0?'action calm':'action gold')+
        '<div class="fd-minor">'+button('fdHelp','ear','怎么查','fd-quiet')+skipButton()+'</div>',
        i===0?'点字听一听':'查一查');
      bind('fdWord',listen);
      bind('fdApply',()=>apply());
      bind('fdHelp',()=>{mark('hint');V.say('find3Help',$('fdHelp'))});
      bind('fdLater',()=>skip(begin));
      narrate(preview(i),{before:replay?['find3Replay']:[]});
    }
    function listen(){
      mark('looked');
      if(using&&i===10){
        frame('blur','再看一眼','我只能看清后两个字，前面被挡住了。',
          button('fdPossibilities','hear','听两种可能')+button('fdApply','next','我来判断','action calm'),'');
        bind('fdPossibilities',()=>{
          frame('blur','两种可能','已保存？未保存？',button('fdApply','next','我来判断'),'');
          bind('fdApply',()=>apply());
          pocket?.exposed(word);pocket?.exposed(other);
          narrate([dict.explain,C.words[other].explain],{heard:()=>mark('unclear')});
        });
        bind('fdApply',()=>apply());
        narrate('find3Blur',{heard:()=>mark('unclear')});
        return;
      }
      frame('read','听读音',i?'听听这几个字。':'这几个字念出来了。再听听它的意思。',
        button('fdMeaning','hear','听意思')+button('fdApply','next','我明白了，去试试','fd-quiet'),'听读音');
      bind('fdWord',()=>$('repeat').click());
      bind('fdMeaning',meaning);
      bind('fdApply',()=>apply());
      narrate(dict.read,{heard:()=>mark('read'),after:i<2?'find3Listen':null});
    }
    function meaning(){
      pocket?.exposed(word);
      frame('explain','听意思',word+'，'+dict.gloss,
        button('fdCompare','zoom','回原处对一对')+button('fdApply','next','直接去试试','fd-quiet'),'听读音');
      bind('fdWord',async()=>{
        const el=$('fdWord');
        if(!await V.say(dict.read,el)||closed||!el.isConnected)return;
        mark('read');
        if(i<2){
          if(record.meaning)V.say('find3Return',$('repeat'),true);
          else $('repeat').click();
        }
      });
      bind('fdCompare',compare);bind('fdApply',()=>apply());
      narrate(dict.explain,{heard:()=>mark('meaning'),after:i<2?'find3Return':null});
    }
    function compare(){
      const pair=mix([word,other]);
      frame('compare','对原图','哪组字跟原图完全一样？',
        '<div class="fd-pair">'+rows(pair,(line,n)=>'<button id="fdLine'+n+'">'+esc(line)+'</button>')+
        '</div><div id="fdFeedback" role="status" hidden></div>'+skipButton(),'');
      pair.forEach((line,n)=>bind('fdLine'+n,()=>{
        if(line!==word){
          mark('hint');feedback('再一个字一个字比一比','find3Again');return;
        }
        mark('compared');apply(true);
      }));
      bind('fdLater',()=>skip(compare));
      narrate(i===0?'find3Match':'find3Short');
    }
    function feedback(text,sound){
      const box=$('fdFeedback');
      box.hidden=false;box.textContent=text;
      box.scrollIntoView({block:'nearest'});
      V.say(sound);
    }
    // Keep completed listens when consulting the sign again within this run.
    const listened=new Set();
    const pickGuide=()=>listened.size===2?'find3Pick':'find3Choose';
    function apply(matched=false){
      const transfer=!using;
      using=true;
      let heard=false,selected=null,turn=0,done=false;
      frame('use','换个地方',question,
        '<div class="fd-choices">'+rows(order,(value,n)=>button('fdChoice'+n,'hear',value?b:a,'fd-choice'))+'</div>'+
        '<div id="fdFeedback" role="status" hidden></div>'+
        '<div class="fd-tools">'+button('fdExample','light','听她怎么想','action calm')+
        button('fdConfirm','ok','就这样')+'</div>'+skipButton());
      function paint(){
        $('fdConfirm').disabled=listened.size!==2||selected===null;
        order.forEach((value,n)=>{
          const el=$('fdChoice'+n);
          el.setAttribute('aria-pressed',String(value===selected));
          el.classList.toggle('heard',listened.has(value));
        });
      }
      function clear(){turn++;selected=null;paint()}
      paint();
      bind('fdWord',listen);
      bind('fdLater',()=>skip(()=>apply()));
      bind('fdExample',()=>{
        mark('hint');clear();pocket?.exposed(word);
        feedback(reason,voice('R'));
      });
      order.forEach((value,n)=>bind('fdChoice'+n,async()=>{
        if(closed||done)return;
        const el=$('fdChoice'+n),ticket=++turn;
        const choosing=listened.size===2;
        selected=choosing?value:null;
        $('fdFeedback').hidden=true;
        paint();
        if(choosing)$('fdConfirm').scrollIntoView({block:'nearest'});
        const ok=await V.say(voice(value?'B':'A'),el);
        if(!ok||closed||done||ticket!==turn||!el.isConnected||choosing)return;
        listened.add(value);
        paint();
        if(listened.size===2)V.say(pickGuide(),$('repeat'),true);
      }));
      bind('fdConfirm',()=>{
        if(done||closed||selected===null||listened.size!==2)return;
        state.refresh();
        // Inspecting the hidden character is useful but never verifies the whole word.
        const consulted=fullLookup()||(i===10&&record.unclear);
        state.choose(selected!==0?'miss':record.hint?'hint':
          !state.ok()||!heard?'early':!record.looked?'solo':consulted?'checked':'early');
        if(selected!==0){
          clear();feedback('换个想法，再试一次','find3Guess');return;
        }
        done=true;
        commit(true);
        pocket?.exposed(word);
        frame('result','用上了',reason,button('fdNext','next','接着走'),'');
        const next=()=>finish(true);
        bind('fdNext',next);swipe(next);
        narrate(voice('R'),{after:i<2?'find3Next':null});
      });
      narrate(voice('U'),{before:transfer&&matched&&i===0?['find3Same']:[],after:pickGuide,
        heard:()=>{heard=true}});
    }
    begin();
  }
  return Object.freeze({length:stories.length,title,preview,run});
};
