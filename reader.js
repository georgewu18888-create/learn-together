'use strict';
/* The file, the bitmap, and all recognized strings have page-local lifetime. */
window.Reader=({lines:coach,pocket,notices,$,C,V,log,icon,esc,view,top,btn,round,tell,rows,bind,say,toast,home,strip,tile,ear,mix,topics,swipe,wordKeys,art,fieldStart,wordDecision})=>{
const demos=[
  ['问询处','寄存处','售票处','商场入口','walk'],
  ['取件口','寄件','查询物流','小区快递柜','parcel'],
  ['失物招领','站台','检票口','公园门口','home'],
  ['暂停服务','正常通行','自助服务','便民服务点','studio'],
  ['营业时间','到达','发车时间','店门口','veggie']
];
const official=w=>Object.prototype.hasOwnProperty.call(C.words,w)?C.words[w]:null;
// The real-world reader can still look up any exact term. The course never
// suggests the independent trial's choices as part of unrelated practice.
const held=new Set((C?.test||[]).flatMap(t=>t.labels));
let gaveStarTip=false;
let worker=null,busy=false,releaseTimer=null,photoOpen=false,resetPhoto=null;
function release(){
  clearTimeout(releaseTimer);
  if(worker)worker.terminate();
  worker=null;busy=false;
}
// A history-cache restore can otherwise revive both the image and its callbacks.
// Include nested words and practice screens whose back action returns to a photo.
function photoView(cls,html,back,cleanup,reset=null){
  view(cls,html,back,()=>{photoOpen=false;resetPhoto=null;cleanup?.()});
  photoOpen=true;resetPhoto=reset;
}
window.addEventListener('pagehide',()=>{
  if(photoOpen){
    for(const c of document.querySelectorAll('#app canvas'))c.width=0;
    if(resetPhoto)resetPhoto();else hub(0,false,false);
  }
  release();
});
function pauseWorker(){clearTimeout(releaseTimer);releaseTimer=setTimeout(release,50000)}
function boot(){
  clearTimeout(releaseTimer);
  if(!worker){
    worker=new Worker('./read-worker.js');
    worker.onerror=()=>release();
    worker.postMessage({});
  }
}
function hub(which=0,play=true,warm=true,field=null){
  const sample=demos[which];
  const guide=field?(field.lead?['walkOwnTry']:['field4Start','field4Demo']):['camera'];
  view('paper',top(field?'我来查一回':'拍字听')+'<section class="pad cameraPage">'+
    tell(field?.lead?'这一回，你自己试':field?'找块牌子，拍全一行':'拍清一行字，四边留点空')+
    (field?'<p class="fieldNotice">别拍人脸、证件、密码和号码</p>':'')+
    '<div class="duo lens">'+btn('shoot','camera','拍照','action gold')+btn('album','photo','选照片','action')+'</div>'+
    (field?.lead?btn('lensHint','light','听听怎么查','stay'):'')+
    '<div class="notes"><button id="photoHelp">'+icon('hear')+' 怎么拍</button><button id="screenHelp">'+icon('phone')+' 用截图</button></div>'+
    (notices?strip('signs','book','看牌子办事','手边没有照片，跟她走一趟'):'')+
    '<input hidden id="take" type="file" accept="image/*" capture="environment"><input hidden id="select" type="file" accept="image/*">'+
    '<button id="sample" class="demo" style="background-image:url('+art(sample[4])+')"><span>'+sample[0]+'</span><strong>'+icon('play')+(field?' 用示例练一遍':' 拿这张试试')+'</strong></button>'+
    strip('browse','zoom','点图找字','没开相机，也能找')+
    '<button class="privacy" id="privacy">'+icon('safe')+'<span>照片在本机识别，不上传<br>相册可能保留原图，避开私人信息</span>'+icon('hear')+'</button></section>',field?.back||home);
  function attach(key,id,source){
    const el=$(id);
    bind(key,()=>{V.stop();el.value='';el.click()});
    const cancelled=()=>{if(el.isConnected)V.say(field?.lead?'walkOwnTry':'noCamera',$('browse'))};
    el.oncancel=cancelled;
    el.onchange=()=>{
      if(!el.isConnected)return;
      const file=el.files[0];el.value='';
      if(file)scan({file,source,which,field:field?.photo(source)});
      else cancelled();
    };
  }
  attach('shoot','take','camera');attach('album','select','album');
  if($('signs'))bind('signs',()=>notices().menu(()=>hub(which,false,false,field)));
  bind('sample',()=>scan({source:'demo',which,field:field?.photo('demo')}));
  if(!field)swipe(()=>$('sample').click());
  bind('browse',field?.manual||(()=>browse(()=>hub(which,false))));
  if($('lensHint'))bind('lensHint',()=>{field.onHint();V.say(['field4Start','field4Demo'],$('lensHint'))});
  bind('photoHelp',()=>{field?.onHint();frameLesson(which,field)});
  bind('screenHelp',()=>{field?.onHint();frameLesson(which,field,2)});
  say('privacy',['privacy','safePick','albumNote']);
  say('repeat',['safePick',...guide,...(!field&&notices?['routeTrial']:[])]);
  if(play)$('repeat').click();
  if(warm)try{boot();pauseWorker()}catch{}
}
// Choose between practice pictures first. Neither the camera nor the photo
// picker opens until the learner explicitly taps its own control on the hub.
function frameLesson(which,field,step=0){
  const sample=demos[which],word=sample[0];
  const [heading,label,voice,miss,feedback,style]=[
    ['拍全一行','哪张两头都拍全了？','walkFrame','walkCropped','这张没拍全，往后一点','cropped'],
    ['先拿稳','哪张看得清？','walkSharp','walkBlur','这张有些糊，再看一张','blurred'],
    ['手机里的字','哪张只有要查的字？','walkScreen','walkPrivate','有私人消息，先不选','privateNote']
  ][step];
  const back=()=>{
    hub(which,false,false,field);
    V.say(step===2?'screen':'instructions',$('repeat'));
  },order=mix([true,false]);
  const card=(ok,i)=>'<button class="frameExample '+(ok?'normal':style)+'" id="frame'+i+'" aria-label="第'+(i+1)+'张练习图" '+
    'style="background-image:url('+art(sample[4])+')"><span>'+esc(word)+'</span>'+
    (!ok&&step===2?'<small>'+icon('safe')+' 私人消息 · · ·</small>':'')+'</button>';
  view('paper',top(heading,true)+'<section class="pad framePractice">'+
    tell(label)+'<div class="frameChoices">'+rows(order,card)+'</div>'+
    '<p id="framingNote" role="status">用练习图试试</p>'+
    (step===2?btn('shotKeys','phone','先学怎么截屏','action'):'')+
    btn('frameless','back','回去拍字','action calm')+'</section>',back);
  const hint=$('repeat');
  let solved=false;
  order.forEach((ok,i)=>bind('frame'+i,()=>{
    if(solved||!hint.isConnected)return;
    if(!ok){
      $('framingNote').textContent=feedback;
      $('frame'+i).classList.add('dimmed');
      V.say(miss,hint);return;
    }
    solved=true;
    $('frame'+i).classList.add('chosen');
    const voice=step===0?'walkFull':step===1?'walkClear':'walkNoPrivate';
    $('framingNote').outerHTML=btn('frameNext','next',step===0?'再挑一张':'用这张练','action gold');
    const next=$('frameNext');
    const go=()=>{
      if(!next.isConnected)return;
      if(!step)frameLesson(which,field,1);
      else scan({source:'demo',which,field:field?.photo('demo')});
    };
    bind('frameNext',go);swipe(go);
    next.scrollIntoView({block:'nearest'});
    say('repeat',voice);hint.click();
  }));
  bind('frameless',back);
  if(step===2)bind('shotKeys',()=>screenshotLesson(which,field));
  say('repeat',step===2?[voice,'shotOffer']:voice);hint.click();
}

// The learner presses their phone's own keys. This page never captures the
// screen or opens a picker by itself. Only our practice sign can pass this path.
function screenshotLesson(which,field){
  const types=[
    ['安卓手机','开机键','音量小','shotAndroid'],
    ['苹果 · 没有圆键','右侧键','音量大','shotFace'],
    ['苹果 · 有圆键','开机键','圆键','shotHome']
  ];
  const back=()=>frameLesson(which,field,2);
  const sample=()=>scan({source:'demo',which,field:field?.photo('demo')});
  function list(){
    view('paper',top('怎样截屏',true)+'<section class="pad shotList">'+tell('先选自己的手机')+
      rows(types,([name,power,key],i)=>'<div class="pair">'+strip('shotType'+i,'phone',name,power+' 和 '+key)+
        round('shotSay'+i,'hear','听'+name)+'</div>')+btn('useDemo','photo','用练习图','action calm')+'</section>',back);
    types.forEach(([,,,cue],i)=>{bind('shotType'+i,()=>method(i));say('shotSay'+i,cue)});
    bind('useDemo',sample);say('repeat','shotPick');$('repeat').click();
  }
  function method(i){
    const [name,power,key,cue]=types[i];
    const badge=i===2?icon('homeKey'):icon('hear')+'<b>'+(i?'＋':'−')+'</b>';
    view('paper',top(name,true)+'<section class="pad shotList">'+tell('同时轻按，马上松开')+
      '<div class="twoKeys"><div><span>'+icon('power')+'</span>'+power+'</div><b>＋</b><div><span>'+badge+'</span>'+key+'</div></div>'+
      '<p>按手机上的按键，只按一下。不同手机的按键位置可能不同。</p>'+
      btn('shotStart','next','用练习牌试试','action gold')+btn('pickOther','phone','换一种手机','action calm')+'</section>',list);
    bind('shotStart',()=>trial(i));bind('pickOther',list);
    say('repeat',[cue,'shotTap','shotStart']);$('repeat').click();
  }
  function trial(i){
    const back=()=>method(i);
    view('shotTrial','<div class="trialTop">'+round('back','back','回去')+round('repeat','hear','再听按键方法')+'</div>'+
      '<span class="trialSign">'+esc(demos[which][0])+'</span>'+
      '<div class="trialBottom">'+btn('chooseShot','photo','选刚截的图','action gold')+
      '<input id="shotFile" type="file" accept="image/*" hidden></div>',back);
    const file=$('shotFile');
    bind('chooseShot',()=>{V.stop();file.value='';file.click()});
    const cancelled=()=>{if(file.isConnected)match(i,null)};
    file.oncancel=cancelled;
    file.onchange=()=>{
      if(!file.isConnected)return;
      if(!file.files[0])return cancelled();
      const picture=file.files[0];file.value='';
      scan({source:'exercise',file:picture,which,capture:ok=>match(i,ok)});
    };
    say('repeat',[types[i][3],'shotTap','shotTry','shotSafe']);V.say(['shotTry','shotSafe'],$('repeat'));
  }
  function match(i,ok){
    const empty=ok===null;
    view('paper',top('截屏练习',true)+'<section class="pad shotList">'+
      tell(ok?'找到了这块练习牌':empty?'这回没选图':'没对上这块练习牌')+
      '<div class="trialSign">'+esc(demos[which][0])+'</div>'+
      btn('shotNext','next',ok?'用这块牌子查字':empty?'再试一次':'再截一次','action gold')+
      (ok?'':btn('useDemo','photo','用练习图','action calm'))+
      '<p>这里只认练习牌。请不要选有私人消息的图片。</p></section>',list);
    bind('shotNext',ok?sample:()=>trial(i));
    if(!ok)bind('useDemo',sample);
    say('repeat',empty?'shotNone':[ok?'shotGot':'shotMiss','albumNote']);$('repeat').click();
  }
  list();
}

function sampleCanvas(index){
  const c=document.createElement('canvas');c.width=720;c.height=240;
  const ctx=c.getContext('2d'),label=demos[index][0];
  ctx.fillStyle=index%2?'#fff':'#12584e';ctx.fillRect(0,0,720,240);
  ctx.fillStyle=index%2?'#152622':'#fff';
  ctx.font='700 112px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  const m=ctx.measureText(label);
  const y=(240+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
  ctx.fillText(label,360,Number.isFinite(y)?y:165);
  return c;
}


async function drawFile(file,signal,practice=false){
  if(file.size>32*1024*1024)throw Error('tooBig');
  if(!file.size||/svg/i.test(file.type))throw Error('noFile');
  const url=URL.createObjectURL(file),img=new Image();
  let cancel;
  try{
    await new Promise((ok,no)=>{
      cancel=()=>no(Error('cancel'));
      signal.addEventListener('abort',cancel,{once:true});
      img.onload=ok;img.onerror=no;img.src=url;
    });
    if(Math.min(img.naturalWidth,img.naturalHeight)<10)throw Error('noFile');
    const scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
    const c=document.createElement('canvas');
    const w=img.naturalWidth,h=img.naturalHeight;
    const offset=practice?Math.floor(h*.28):0,band=h-2*offset;
    c.width=Math.round(w*scale);c.height=Math.round(band*scale);
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,offset,w,band,0,0,c.width,c.height);
    return c;
  }finally{signal.removeEventListener('abort',cancel);img.removeAttribute('src');URL.revokeObjectURL(url)}
}
function scan({source,file,which,field,capture}){
  const demo=source==='demo',controller=new AbortController();
  let live=true,alarm,startVoice;
  const again=capture?()=>capture(false):field?.again||(()=>hub(which,false));
  const leave=()=>{live=false;controller.abort();clearTimeout(alarm);clearTimeout(startVoice);if(busy)release();else pauseWorker()};
  if(!field&&!capture)log.look(source);
  photoView('paper',top('看一看')+'<section class="pad">'+
    '<div class="scanning" role="status">'+icon('zoom')+'<h2 id="scanMsg">正在这台设备上认字</h2></div>'+
    '<progress id="meter"></progress>'+btn('leave','back','返回','action calm')+'</section>',again,leave,field?.again);
  bind('leave',again);
  function fail(reason){
    if(!live)return;
    if(busy)release();
    if(capture){capture(false);return}
    if(field&&demo&&reason==='notReady'){
      // The built-in example has a known caption even on devices without OCR.
      field.inspect(sampleCanvas(which),[{text:demos[which][0]}]);
    }else if(field)field.stop(reason);
    else problem(reason,again,!demo);
  }
  startVoice=setTimeout(()=>{if(live)V.say('loading')},1100);
  alarm=setTimeout(()=>fail('notReady'),50000);
  (async()=>{
    const canvas=demo?sampleCanvas(which):await drawFile(file,controller.signal,!!capture);
    file=null;
    if(!live)return;
    // Keep the entire source off-screen until all recognized rows have been checked.
    try{
      boot();busy=true;
      worker.onmessage=e=>{
        if(!live)return;
        const d=e.data;
        if(d.kind==='error'){fail('notReady');return}
        if(d.kind==='progress'){
          $('meter').max=d.total;$('meter').value=d.n;
        }else if(d.kind==='result'){
          busy=false;
          worker.onmessage=null;worker.onerror=release;
          const lines=d.lines.filter(x=>x.text&&x.text.trim());
          if(capture){
            // This is always a demonstration. Do not show, pronounce or save
            // any part of the chosen picture, including failed matches.
            canvas.width=0;
            capture(lines.length===1&&!lines[0].weak&&lines[0].score>=.95&&lines[0].text===demos[which][0]);
            return;
          }
          if(!lines.length){fail('bad');return}
          if(demo&&(lines.length!==1||lines[0].weak||lines[0].text!==demos[which][0])){fail('unclear');return}
          const reviewed=demo?lines:prepareReading(canvas,lines);
          const present=rows=>field?field.inspect(canvas,rows):results(canvas,rows,demo,which);
          if(!demo&&reviewed.length===1&&confirmShape(canvas,reviewed[0],present,again))return;
          present(reviewed);
        }
      };
      worker.onerror=()=>fail('notReady');
      const {width,height}=canvas,rgba=canvas.getContext('2d').getImageData(0,0,width,height).data.buffer;
      worker.postMessage({width,height,rgba},[rgba]);
    }catch{fail('notReady')}
  })().catch(e=>fail(e.message==='tooBig'?'tooBig':'noFile'));
}

function problem(reason,again,picked=false,checks=[]){
  const messages={dose:'用药请问医生或药师',longNumber:'长数字，请核对原文',bad:'没看见清楚的字',unclear:'这行字没看准',notReady:'识字包还没准备好',tooBig:'照片太大了',noFile:'这张照片打不开',personal:'可能有私人信息，先不读',shorter:'这行字太长了',
    clinicHelp:'请现场医护人员帮忙',supplyCheck:'先不要操作，核对完整说明',
    loneSound:'一个字有几种读法，请拍完整的词',multi:'不能拆开读，请只拍完整的一行',erase:'可能会删掉东西，先停下来',remote:'别让陌生人看屏幕或操作手机'};
  const cue=reason==='multi'?'bad':reason==='remote'?'helpSafety':reason==='erase'?'eraseWarn':reason;
  const sensitive=reason==='personal'||reason==='longNumber'||checks.includes('money');
  const care=reason==='clinicHelp';
  log.look('retry');
  view('paper',top('换个办法')+'<section class="pad">'+tell(messages[reason])+caution(checks)+
    (reason==='dose'?'<article><h2>不要凭照片用药</h2><p>相机会认错，也可能漏字。请把完整的原包装和说明交给医生或药师核对。</p></article>':
    '<article><h2>安全的地方再拍</h2><p>别切掉头尾，避开反光、人脸和私人资料。</p><p>遇到钱、用药和危险，先问清楚。</p></article>')+
    btn('retake','camera','换张图','action gold')+strip('browse','book','点图找字','不用相机')+
    btn('ask',sensitive?'safe':'talk',care?'请人找医护人员':reason==='dose'?'请人找药师':sensitive?'听保护提醒':'请人帮我读','action calm')+'</section>',again);
  if(checks.length)say('caution',checks);
  say('repeat',[...checks,cue,'readerBack',...(picked?['albumNote']:[])]);$('repeat').click();
  say('ask',care?'clinicAsk':reason==='dose'?'medAsk':sensitive?'safePick':'ask');
  bind('retake',again);bind('browse',()=>browse(again));
}
// Medication quantities and schedules can be made unsafe by a single missing glyph.
// Test both a line and adjacent lines. No dose is ever inferred from a picture.
function dosage(s){
  // Mask clothing and service nouns only in the check, never in the user's text.
  s=s.replace(/衣服|校服|西服|工作服|礼服|客服|防护服|制服|舒服/g,'□□').replace(/服(?=务|装|饰|从)/g,'□');
  // In this test we only need to know if a number exists, never its value.
  s=s.replace(/[壹贰貳叁參肆伍陆陸柒捌玖拾佰仟萬兩俩幺]/g,'一')
     .replace(/[⁄∕／|]/g,'/').replace(/([一二两三四五六七八九十百千万半零〇\d])(?:大|中|小|平|满)(?=袋|包|颗|瓶|杯|勺|匙|支|粒|丸|片|滴|盒|管|剂|贴)/g,'$1');
  if(/^(?:买|拿|取)?[一二两三四五六七八九十半\d]+(?:支(?:笔|铅笔|钢笔|圆珠笔)|片(?:面包|吐司|西瓜|饼干))$/.test(s))return false;
  // On a cropped label the frequency can follow the quantity, or the unit
  // may be missing. Withhold that photo even when no drug name was captured.
  if(/(?:每隔?|间隔)[一二两三四五六七八九十百半零〇\d.]+个?(?:小时|钟头|分钟|时)(?:各|约|服|用|喷|吸|滴)*[一二两三四五六七八九十半零〇\d]*[次回服]/.test(s))return true;
  if(/(?:一日|一天|每日|每天|每晚|每周|早晚|隔日|隔天)(?:各|共|分|约)*[一二两三四五六七八九十半零〇\d]+[服回]/.test(s))return true;
  if(/(?:鼻孔|鼻腔|喷鼻|喷入|喷雾|吸入|喷).{0,5}[一二两三四五六七八九十半零〇\d]+(?:下|口|揿)|[一二两三四五六七八九十半零〇\d]揿/.test(s))return true;
  if(/[一二两三四五六七八九十百千万半零〇\d][余多]?(?:袋|包|颗|克|g|瓶|杯|勺|匙|吸|贴|管|盒|剂|安瓿|单位|次)[/每]?[一二两三四五六七八九十\d]*(?:次|日|天|周|晚|小时|餐|顿|时)/i.test(s))return true;
  if(/(?:早晚|早中晚|饭前|饭后|睡前|空腹|晨起|每日|每天|每早|每晚|每餐|每顿|每次|每周|隔日|隔天)(?:各|共|约|服|用|为|不超过){0,3}[一二两三四五六七八九十半零〇\d./]+$/.test(s))return true;
  // An explicit dose unit, including quantities split over adjacent lines.
  if(/[一二两三四五六七八九十百千万半零〇\d][余多]?(?:片|粒|丸|滴|支|毫升|毫克|微克|胶囊|喷|mg|ml|mcg|[μµ]g|国际单位)/i.test(s))return true;
  // Missing verbs are common on labels. Bags and grams alone can be groceries.
  if(/(?:早晚|早中晚|早午晚|早上|中午|晚上|睡前|临睡|饭前|饭后|餐前|餐后|空腹|晨起|每日|每天|每早|每晚|每顿|每餐|每次|一次|一日|一天|每周|隔日|隔天|每隔|每[一二两三四五六七八九十\d]+小时|顿服|分服|日用量|日服|用量|剂量|服|吞|含化|吸入|兑水|注射|滴眼|滴鼻|用药).{0,7}[一二两三四五六七八九十百千万半零〇\d][余多]?(?:袋|包|颗|克|g|瓶|杯|勺|匙|吸|贴|管|盒|剂|安瓿|单位|粒|支|丸|片|滴)/i.test(s))return true;
  if(/(?:每日|每天|一日|一天|隔日|隔天|每周|每晚|早晚|每隔|日服|分服|服).{0,6}次|(?:早晚|睡前|临睡|饭前|饭后|餐前|餐后|空腹|晨起|早中晚|每日|每天|每晚|一日|按时|间隔).{0,6}(?:服|用药|含化|冲水|滴眼|滴鼻|吸入)/.test(s))return true;
  return /(?:用量|剂量|服用|服药|每服|口服|外敷|注射|滴入|喷入|吞服|冲服).{0,5}[一二两三四五六七八九十半零〇\d]|(?:每次|一次)[约各]?[一二两三四五六七八九十半零〇\d.]+$/.test(s);
}
const remote=s=>/远程(?:协助|控制|操作|操控|桌面|访问)|共享(?:屏幕|桌面)|(?:屏幕|桌面)共享/.test(s.replace(/[^\p{L}]/gu,''));
function risks(s){
  const kinds=[];
  const words=s.replace(/[\s，,、。；;：:·]/g,'');
  if(dosage(words)||/药|医院|剂|服用|注射|用量|胶囊|处方|毫升|毫克|外用|内用|口服|禁用|过敏|病|急诊|饭前|饭后|餐前|餐后|睡前|空腹|忌|吞服|冲服|涂抹|含服|外敷|滴入|混悬|糖浆|遵医嘱|mg|ml|mcg|g\//i.test(words))kinds.push('medicine');
  if(remote(words)||/付|收款|钱|元(?!旦|宵)|¥|￥|金额|单价|价格|售价|费用|欠费|借贷|刷脸|账|密码|银行|交易|扫码|二维码|码(?!头)|转款|转帐|缴|余额|扣费|支付|链接|取款|退款|结算|收费|刷卡|保险|验证|充值|贷款|投资|利息|账户|客服|汇款|打款|欠款|押金|定金|预交|预存|转入|转出|现金|借款|订金|汇入|结清|还款/.test(words.replace(/单元/g,'□')))kinds.push('money');
  // In the phone label 挂断电话, 断 and 电 belong to different words.
  if(s!=='挂断电话'&&/禁|勿|当心|小心|注意|危|险|开关|通行|远离|进入|靠近|触|安全|紧急|绕行|施工|检修|设备维修|维修期间|设备故障|电源|电压|警|不得|湿滑|毒|明火|火(?!车|锅|腿|龙果)|有电|带电|高压|高温|烫|燃|爆|腐蚀|辐射|坠|落石|水深|滑倒|塌|雷击|落物|有害|漏电|请止步|切勿|吊装|高空|落水|溺水|电闸|送电|断电|供电|防护罩|拆除|总阀|阀门|煤气|电线|电箱|配电|电缆|盖板|防护栏|钻孔|合闸|拉闸/.test(words))kinds.push('danger');
  return kinds;
}
const warnings={medicine:'用药要问医生或药师',money:'钱和密码，先停下核对',danger:'先看现场，别靠近危险'};
const caution=keys=>keys.length?tell(keys.map(k=>warnings[k]).join('。'),'caution','attention'):'';
const clean=t=>t.normalize('NFKC').replace(/[\s\u200b-\u200f\u2060\ufeff]/g,'');
// Only a fully marked decimal price can bypass the long-number filter.
// Preserve every digit and the point. For speech, pronounce a leading ¥ as a final 元.
function priceSpeech(t){
  const match=clean(t).match(/^((?:(?:金额|单价|总价|售价|价格|合计|总计|应付|实付|收款|付款|找零|优惠价):?)?)(¥)?((?:0|[1-9]\d{0,3})\.\d{1,2})(元)?$/);
  return match&&(match[2]||match[4])?match[1]+match[3]+'元':null;
}
// For suppression only. A label or a short code can span several OCR boxes,
// and punctuation, whitespace or a weak row must not hide the connection.
function privateMark(context){
  const joined=context.replace(/[^\p{L}\p{N}]/gu,'');
  return /共享(?:实时|当前|我的)?(?:位置|定位)|位置共享|实时位置|实时定位|我的位置|当前位置|所在位置|地理位置|精确位置|(?:上传|访问|获取|读取|同步|使用)(?:手机|您的|我的)?通讯录|位置信息|位置权限|(?:发送|分享|上传)(?:我的|所在|当前)?位置|人脸(?:信息|识别|验证|照片)|姓名|名字|姓氏|实名|联系人|联系电话|联系方式|手机号|电话号|证件|身份证|卡号|用户号|账号|帐号|户名|开户名|银行卡|收件人|收货人|寄件人|发件人|快递单号|订单号|运单号|住址|地址(?!簿)|门牌号|聊天|私人消息|私信|对话记录|短信内容|微信号|邮箱|收款|付款人|收钱码|付款码|密钥|密码|口令|验证码|校验码|取件码|取货码|提货码|安全码|动态码|登录码|短信码|取件号/.test(joined)||
    /[A-Za-z0-9._%+-]+@|https?:|www\.|\b(?:otp|pin)\b/i.test(context);
}
function classify(lines){
  // Labels and sensitive numbers can occupy different boxes, including weak
  // boxes. Use them for suppression only. Never concatenate them into speech.
  const text=lines.map(l=>clean(l.text));
  const context=text.join('');
  const dosing=dosage(context.replace(/[，,、。；;：:·]/g,''));
  const drug=/用药|用法|服药|服用|剂量|口服|处方|外用|药片|注射/.test(context);
  const date=/(?:^|[^\d])(?:19|20)\d{2}(?:(?:0[1-9]|1[012])(?:0[1-9]|[12]\d|3[01])|[年./-](?:0?[1-9]|1[012])[月./-](?:0?[1-9]|[12]\d|3[01])[日号]?)(?:$|[^\d])/;
  const pieces=text.map(s=>priceSpeech(s)?'元':s.replace(/[^\p{L}\p{N}]/gu,'').replace(/[零〇一二三四五六七八九两兩幺壹贰貳叁參肆伍陆陸柒捌玖]/g,'0'));
  const code=/\p{Nd}{4}/u.test(pieces.join(''))||pieces.filter(s=>/^\p{Nd}+$/u.test(s)).join('').length>=4;
  const erase=/清空|清除(?:全部|数据|所有|记录|存储|缓存)|永久删除|彻底删除|删除(?:所有|全部|文件|照片|数据|记录)|格式化|恢复出厂|抹掉|无法恢复|不可恢复|注销账号/.test(context.replace(/[^一-鿿]/g,''));
  const compact=context.replace(/[^一-鿿]/g,'');
  const care=/急诊|手术|知情同意书|医疗同意书|住院同意|住院申请|病历|检查报告单/.test(compact);
  const supply=/插座|插头|插排|电源线|接线|拆电|清洁剂|清洗剂|除垢剂|洁厕剂|消毒剂|漂白剂|混合使用|混用|使用前请?摇匀/.test(compact);
  const block=dosing?'dose':privateMark(context)?'personal':!drug&&date.test(context)?'longNumber':code?'personal':remote(context)?'remote':erase?'erase':
    care?'clinicHelp':supply?'supplyCheck':null;
  return lines.map((line,i)=>{
    const s=text[i];
    if(block)return {reason:block};
    if(line.weak)return {reason:'unclear'};
    const digits=/[\d零〇一二两三四五六七八九十半]/;
    if(drug&&digits.test(s)&&!priceSpeech(s))return {reason:'dose'};
    if(!priceSpeech(s)){
      if(/¥|\d[,。·]\d|\d\.\d(?:\d)?(?:元|$)/.test(s))return {reason:'unclear'};
    }
    if(Array.from(line.text).length>32)return {reason:'shorter'};
    return line;
  });
}
// A common recognition conflict needs the learner's eyes. Never silently
// change a character, pronounce a guess, or count the correction as independent.
function confirmShape(canvas,line,present,again){
  if(!line.shapeCheck||!(line.min<.94))return false;
  const first=/^[未末]班车[一-鿿]{0,6}$/.test(line.text);
  if(!first&&!/^(今日|今天|今日已|本品已)?售[馨罄]$/.test(line.text))return false;
  const wanted=first?'末'+line.text.slice(1):line.text.slice(0,-1)+'罄';
  if((line.text===wanted&&!line.weak&&(!first||line.min>=.86))||risks(wanted).length||
     !(official(wanted)?.gloss||coach?.().match(wanted)))return false;
  const chars=mix(first?['未','末']:['馨','罄']);
  photoView('paper',top('放大对一对',true)+'<section class="pad phrasePage">'+
    '<div id="sourceImage"></div><div class="shapeZoom" id="shapeZoom"></div>'+tell(first?'第一个字，和哪个一样？':'最后一个字，和哪个一样？')+
    '<div class="duo shapeChoice">'+rows(chars,(c,i)=>'<button id="shape'+i+'">'+c+'</button>')+'</div>'+
    btn('retake','try','看不清，重新拍','action calm')+btn('unsure','talk','都不像，先问问','stay')+
    '</section>',again,null,again);
  $('sourceImage').append(canvas);
  if(line.box?.length===5){
    const [x,y,w,h,a]=line.box,cell=w/line.text.length;
    const offset=(w-cell)*(first?-.5:.5);
    const zoom=cropPhoto({canvas,box:[x+offset*Math.cos(a),y+offset*Math.sin(a)*canvas.width/canvas.height,
      cell*1.24,h*1.1,a]});
    $('shapeZoom').append(zoom);
  }
  const repeat=$('repeat');
  const ask=()=>{canvas.width=0;problem('unclear',again,true)};
  bind('retake',again);bind('unsure',ask);
  chars.forEach((c,i)=>bind('shape'+i,()=>{
    if(!repeat.isConnected)return;
    if(c!==(first?'末':'罄')){ask();return}
    present([{...line,text:wanted,weak:false,manualFix:true}]);
  }));
  repeat.onclick=()=>V.say(first?'shapeFirst':'shapeClose',repeat,true);
  repeat.click();
  return true;
}
// No substring search here. Both passes must preserve every character. A new
// reading is limited to a single ordinary, reviewed phrase. Check risks first.
function prepareReading(canvas,lines){
  if(!coach||lines.length>2)return lines;
  const text=lines.map(l=>clean(l.text)).join('');
  if(risks(text).length||classify(lines).some(l=>l.reason&&l.reason!=='unclear'))return lines;
  if(lines.length===1){
    const line=lines[0];
    // A high OCR score alone cannot make a tiny label easy to compare.
    if(line.box&&coach().match(line.text)){
      const [,,w,h]=line.box,n=Array.from(line.text.replace(/[ ，,。]/g,'')).length;
      if(n&&Math.min(w*canvas.width/n,h*canvas.height)<22)return [{...line,weak:true,shapeCheck:false}];
    }
    return line.weak&&line.stable&&coach().match(line.text)&&(/^[一-鿿，,]+$/.test(line.text)||/^营业时间[，,：:]上午[0-9]点至下午5点$/.test(line.text)&&line.min>=.96)?
      [{...line,weak:false}]:lines;
  }
  // Only stitch two complete clauses that form one known notice. Do not
  // concatenate arbitrary rows, extracted buttons or pieces of a number.
  if(!lines.every(l=>!l.weak&&l.score>=.965&&l.min>=.84&&l.box?.length===5&&
      Math.abs(l.box[4])<.15&&/^[一-鿿]{3,12}[，,。]?$/.test(l.text)))return lines;
  const [a,b]=[...lines].sort((x,y)=>x.box[1]-y.box[1]);
  const [x,y,w,h]=a.box,[p,q,u,v]=b.box;
  if(Math.abs(x-p)>.18||q-y<(h+v)*.5||q-y>3*Math.max(h,v)||Math.min(h,v)<.55*Math.max(h,v))return lines;
  if(![a,b].every(({box:[cx,cy,bw,bh]})=>Math.min(cx-bw/2,1-cx-bw/2,cy-bh/2,1-cy-bh/2)>.01&&bh*canvas.height>20))return lines;
  const left=a.text.replace(/[，,。]$/,''),both=left+'，'+b.text;
  if(!coach().match(left)||!coach().match(both)||risks(both).length)return lines;
  return [{text:both,score:Math.min(a.score,b.score),min:Math.min(a.min,b.min),weak:false,two:[a.text,b.text]}];
}
const publicSigns=new Set(['问询处','服务台','咨询台','问讯处','候车室','卫生间','洗手间','公共厕所',
  '寄存处','失物招领','试衣间','取件口','售票处','检票口','电梯','直梯','入口','出口','进站口','出站口',
  '上车口','下车口','楼梯','扶梯','停车场','服务中心','挂号处','自助取号']);
// Only complete public labels can stand alone. Never let the learner tap a
// command without its negative prefix, or a number without its decimal point.
function standaloneSigns(lines){
  return lines.length<=4&&lines.every(({text})=>publicSigns.has(text)||
    /^[一二三四五六七八九十1-9](?:楼|层)(?:[东西南北左右]侧)?$/.test(text)||
    Object.prototype.hasOwnProperty.call(C.signs?.pairs||{},text));
}
function results(canvas,lines,demo,which){
  const again=()=>hub(which,false),checks=risks(lines.map(l=>clean(l.text)).join(' '));
  lines=classify(lines);
  const reason=lines.find(l=>l.reason)?.reason||(lines.length>1&&!standaloneSigns(lines)?'multi':null);
  if(reason){
    canvas.width=0;
    problem(reason,again,!demo,['multi','remote','unclear'].includes(reason)?checks:[]);
    return;
  }
  const label=demo?'试着点下面的字':'对照照片，字一样再听';
  const show=(announce=true)=>{
    photoView('paper',top(demo?'试着查一次':'对照原图')+'<section class="pad photoResult">'+
      '<div id="sourceImage"></div>'+tell(label)+
      caution(checks)+
      '<div class="readlines">'+rows(lines,(line,i)=>'<button class="lineChoice" id="line'+i+'">'+icon('hear')+'<span>'+esc(line.text)+'</span>'+icon('right')+'</button>')+'</div>'+
      '<div class="duo">'+btn('retake','camera','换照片','action calm')+btn('browse','book','点图找字')+'</div></section>',again);
    $('sourceImage').append(canvas);
    if(lines.length===1){
      $('sourceImage').onclick=()=>$('line0').click();
      swipe(()=>$('line0').click());
    }
    bind('retake',again);bind('browse',()=>browse(again));
    if(checks.length)say('caution',checks);
    const cue=demo?'sample'+which:lines.length>1?'many':lines[0].two?'lineCheck':'compare';
    say('repeat',[...checks,cue,...(demo?[]:['albumNote'])]);
    if(announce)$('repeat').click();
    lines.forEach((l,i)=>bind('line'+i,()=>{
      const entry=!demo&&!checks.length&&lines.length===1&&coach?.().match(l.text);
      if(entry){
        const back=()=>show(false);
        // Return from a consent screen to a reviewed lesson, never save the input image.
        coach().explain(entry,{render:photoView,back,again,heard:()=>log.look('meaning'),
          attempt:entry.focus?(w,retell)=>word(w,retell,null,true,photoView):null,
          practiceText:'认一认这个词',source:'对过原图 · 听一听'});
        return;
      }
      let sounds;
      if(!demo&&!checks.length&&lines.length===1&&!official(l.text)&&!paired(l.text)){
        const samples=fromGlyph(canvas,l,again);
        if(samples){
          inWord(l.text,()=>show(false),again,wordDecision,photoView,0,'',false,samples);
          return;
        }
        if(needsContext(l.text)){
          canvas.width=0;problem('loneSound',again,true);return;
        }
        sounds=singleSounds(canvas,l);
      }
      word(l.text,()=>show(false),{canvas,checks,which,demo,box:l.box,sounds});
    }));
  };
  show();
}


function cropPhoto({canvas,box}){
  if(!box)return canvas;
  const [x,y,w,h,angle]=box;
  const snip=document.createElement('canvas');
  const tw=Math.ceil(w*canvas.width),th=Math.ceil(h*canvas.height),edge=Math.max(14,Math.round(Math.min(tw,th)*.25));
  snip.width=tw+edge*2;snip.height=th+edge*2;
  const ctx=snip.getContext('2d');
  ctx.translate(snip.width/2,snip.height/2);ctx.rotate(-angle);
  ctx.drawImage(canvas,-x*canvas.width,-y*canvas.height);
  return snip;
}
function fragments(text){
  let found=[];
  for(let i=0;i<text.length;i++){
    for(let j=Math.min(text.length,i+12);j>i;j--){
      const w=text.slice(i,j);
      if(official(w)){
        if(!found.includes(w))found.push(w);
        i=j-1;break;
      }
    }
  }
  return found;
}
// Prefer examples from different situations instead of repeating a single phrase.
function examples(c){
  const shared={
    '未':['未连接','未付款','未接听','未读'],
    '已':['已连接','已付款','已送达','已签收'],
    '待':['待付款','待收货','待取件','待领取'],
    '中':['下载中','通话中','退款中','维修中'],
    '不':['不允许','不点链接','不方便接听','此路不通'],
    '没':['没收到','我还没到'],
    '关':['关闭','关门','关机','请随手关门'],
    '开':['开门','开机','打开相册','开放时间'],
    '取':['取号','取件','取药处','取餐号'],
    '禁':['禁止通行','禁止吸烟','禁止触摸','禁用'],
    '勿':['请勿靠近','请勿拍照','请勿吸烟','请勿关闭'],
    '每':['每斤','每盒','每人限购','每袋'],
    '过':['过号','过期']
  };
  if(shared[c])return shared[c].filter(official);
  const known=wordKeys.filter(x=>x.includes(c)&&x!==c&&!held.has(x)&&C.words[x].domain!=='换地方');
  known.sort((x,y)=>x.length-y.length);
  const diverse=[...new Set(known.map(x=>C.words[x].domain))].map(d=>known.find(x=>C.words[x].domain===d));
  return Array.from(new Set([...diverse,...known])).slice(0,4);
}
function paired(c){return c.length===1&&C.families?.[c]}
// For an isolated letter, give a course example only. Never pronounce a
// polyphone out of context or attribute the example to the original sign.
function needsContext(text){
  if(!/^[一-鿿]$/.test(text))return false;
  try{return window.pinyinPro.polyphonic(text,{type:'array',toneType:'num',v:true})[0].length!==1}
  catch{return true}
}
function fromGlyph(canvas,line,retake){
  const c=line.text;
  if(!pocket||!coach||line.weak||!line.box||!(line.score>=.98&&line.min>=.95)||
     !/^[一-鿿]$/.test(c)||/[药钱款密码证毒火危禁电燃烫剂片针户签删]/.test(c))return;
  const [x,y,w,h,a]=line.box,W=canvas.width,H=canvas.height;
  if(!(Math.abs(a)<.32&&w*W>=24&&h*H>=24&&w*W>=.6*h*H&&w*W<=1.35*h*H&&
       Math.min((Math.min(x,1-x)-w/2)*W,(Math.min(y,1-y)-h/2)*H)>=.2*h*H))return;
  return courseWords(c,retake);
}
function courseWords(c,retake,source=''){
  const allowed=pocket().allowed;
  const pool=[...new Set([...Object.keys(C.words),...Object.keys(C.signs?.parts||{})])];
  const samples=pool.filter(w=>w!==source&&w.includes(c)&&/^[一-鿿]{2,6}$/.test(w)&&allowed(w)&&
    !held.has(w)&&!risks(w).length&&window.Tones?.plan(w)[w.indexOf(c)]?.file);
  if(!samples.length)return;
  const rank=w=>w.length-(C.decisions?.[w]?2:0);
  samples.sort((a,b)=>rank(a)-rank(b));
  const first=samples[0],second=samples.find(w=>w.indexOf(c)!==first.indexOf(c))||samples[1];
  return {words:second?[first,second]:[first],retake};
}
function exampleOnly(again,back){
  // A generic lesson, with no character, cropped image or answer from the
  // unrecognized photograph. It never records an outcome in the field log.
  inWord('票',back,again,null,view,0,'',false,{demo:true,words:['售票处','检票口'],retake:again});
}
function nearby(text){
  const w=official(text);
  if(!w||text.length<2||text.length>5||held.has(text)||['安全','就医','换地方'].includes(w.domain)||
     /[勿禁不未非无别免没停忌谢拒限仅慎严防切莫缺暂]/.test(text)||risks(clean(text)).length)return [];
  return [...new Set(Array.from(text))].filter(paired);
}
function word(text,onBack,photo=null,auto=true,render=photo?photoView:view){
  const demo=photo?.demo,own=risks(clean(text));
  const checks=own.length?own:(photo?.checks||[]);
  const risky=checks.length>0,readOnly=!!photo&&risky;
  const fee=readOnly&&checks.length===1&&checks[0]==='money'&&/费用|金额|单价|价格|售价|收费|欠费/.test(text);
  const recording=official(text),chosen=readOnly?null:recording;
  // A positive fragment of a negative, incomplete, or safety-related instruction can reverse its meaning.
  const limited=/[勿禁不未非无别免没停忌谢拒限仅慎严防切莫缺暂]/.test(text)||
    /不能|请先|务必|当心|必须|禁止|失败|例外|除外|取[消缔]|不再|请问|能否|是否|[?？]/.test(text);
  const parts=chosen||limited||risky?[]:fragments(text).filter(w=>w.length>1&&!risks(w).length);
  const key=chosen?wordKeys.indexOf(text):-1;
  const keys=[...new Set(Array.from(text))].filter(c=>official(c));
  const linked=chosen&&text.length===1?examples(text):[];
  const related=chosen&&text.length>1?(limited||risky?keys.filter(c=>'未勿禁待已中'.includes(c)):[...keys,...nearby(text)]):linked;
  const byChar=Array.from(text);
  const amount=photo&&priceSpeech(text);
  const plan=window.Tones?.plan(text)||byChar.map(()=>null);
  if(amount)byChar.forEach((c,i)=>{if(/[¥￥]/.test(c))plan[i]=window.Tones?.plan('元')[0]||null});
  const speech=amount?window.Tones?.plan(amount)||[]:plan;
  const speakable=amount?!!speech[amount.indexOf('.')]?.file&&speech.every(Boolean):
    !!recording||speech.every(Boolean)&&speech.some(p=>p.file);
  if(photo&&!speakable){problem('unclear',()=>hub(photo.which,false));return}
  const legacy=!!chosen&&log.summary().stars.includes(key);
  const canKeep=!!chosen&&!risky&&pocket?.().allowed(text);
  const star=legacy||canKeep;
  const study=canKeep&&coach&&!held.has(text);
  const pair=paired(text)&&!risky&&!limited;
  const toWords=chosen&&!photo&&C.glyphs?.[text]||pair;
  const transfer=study&&!demo&&!toWords&&wordDecision&&C.decisions?.[text]&&fieldCases(text).length===2;
  const join=()=>word(text,onBack,photo,false,render);
  render('paper',top(photo?'看一看，听一听':'听读音和意思',true)+
    '<section class="pad wordPage">'+
    (photo?'<div id="smallPhoto"></div>':'')+
    caution(checks)+
    '<div class="glyphs'+(text.length>6?' crowded':'')+'">'+
    rows(byChar,(c,i)=>'<button id="char'+i+'" '+(!readOnly&&plan[i]?.file?'':'disabled')+'>'+esc(c)+'</button>')+
    '</div>'+(photo?.sounds?'<div id="letterExample"></div>':'')+
    '<div class="tools">'+btn('repeat','hear',readOnly?'只读整行':chosen?'读一遍':'逐字听','action gold')+
    (chosen?btn('meaning','light','听意思'):btn('ask','talk',pair?'听怎样认':fee?'请人当面说明':'请人读'))+'</div>'+
    (chosen?'<p class="meaning">'+esc(chosen.gloss)+'</p>':
    '<p class="meaning">'+(readOnly?'这里只读字，不能照着做。请拿原文找人核实。':pair?'认同一个字，分别听两个词的意思。':speakable?'这句话还没有解释，读音也要核对。':'有的字没把握，只念能点的字。')+'</p>')+
    (parts.length?'<h2>这几个词可以听意思</h2><div id="parts" class="smallWords">'+rows(parts,(w,i)=>btn('part'+i,'hear',esc(w),'mini'))+'</div>':'')+
    (!chosen?strip('manual','book','点图找相近的词','意思没把握，核实完整原文'):'')+
    (toWords?btn('practice','next','放到词里认一认','action gold'):transfer?btn('practice','next','用这个词办事','action gold'):demo||chosen?strip('practice','compass',demo?'换个地方找一找':'换个样子认一认',''):'')+
    (study?coach().magnify(chosen):'')+
    '<div class="wordFoot">'+(star?btn('star','mark','留下这个词','stay'):'')+
    (photo?btn('newPhoto','camera','换张图','stay'):btn('return','back','回去','stay'))+'</div>'+
    (related.length?'<section class="connections">'+tell(linked.length?'换个词，再听这个字':'这些字，别处也能用','linksCue')+
       '<div class="smallWords">'+rows(related,(w,i)=>btn('link'+i,'hear',esc(w),'mini'))+'</div></section>':'')+
    (photo?'<p class="fine">照片里的字可能认错，请核对原文。重要的事，找人确认。</p>':'')+'</section>',onBack);

  if(chosen)pocket?.().exposed?.(chosen.word);
  if(study)coach().bindZoom(chosen,join,render);
  if(photo){
    $('smallPhoto').append(cropPhoto(photo));
    bind('newPhoto',()=>hub(photo.which,false));
  }else bind('return',onBack);
  const listen=async intro=>{
    if(speakable){
      const reading=recording&&!amount?[recording.read]:speech;
      // One utterance on both entry and replay: no bare action, amount or syllable.
      const ok=await V.say(readOnly?[...checks,'riskReadOnly',...reading,'riskReadOnly']:reading,$('repeat'));
      if(!ok)return;
      log.look('heard');
      if(readOnly)return;
    }
    if(pair){V.say('walkWordNext',$('practice'));return}
    if(!chosen){
      const cue=parts.length?'unknownPart':limited||risky?'uncertain':'unknown';
      V.say([photo?.sounds&&$('useLetter')?'pieceSound':cue,'helpAsk'],$('ask'));return;
    }
    if(intro)explain();
  };
  const explain=async()=>{
    if(await V.say(chosen.explain,$('meaning'))){
      log.look('meaning');
      const cue=toWords?'walkWordNext':transfer?'walkWordUse':demo?'sampleStep':null;
      const zoom=study&&$('zoomChars');
      if(cue){
        if(!await V.say(cue,$('practice')))return;
      }else if(star&&!legacy&&!pocket().has(text)&&!log.summary().stars.length&&!gaveStarTip){
        if(!await V.say('lineStore',$('star')))return;
        gaveStarTip=true;
      }
      if(zoom?.isConnected)V.say('shapeAccess',zoom);
    }
  };
  if(checks.length)say('caution',checks);
  bind('repeat',()=>listen(false));
  if(chosen)bind('meaning',()=>explain());
  else {say('ask',pair?'walkPairFirst':fee?'counterAsk':'ask');bind('manual',()=>browse(()=>hub(0,false)))}
  if(photo?.sounds)letterExamples(text,photo.sounds,()=>hub(photo.which,false),join);
  else if(!readOnly)plan.forEach((part,i)=>{if(part?.file)say('char'+i,part)});
  parts.forEach((w,i)=>bind('part'+i,()=>word(w,join,null,true,render)));
  if(star){
    const kept=legacy||pocket().has(text);
    $('star').innerHTML=icon('mark')+(kept?'已留下':'留下这个词');
    $('star').setAttribute('aria-pressed',String(kept));
    bind('star',()=>{
      if(legacy)pocket().earlier(key,text,join);
      else if(canKeep)pocket().offer(text,join);
    });
  }
  if(toWords)bind('practice',()=>inWord(text,join,onBack,wordDecision,render));
  else if(transfer)bind('practice',()=>{
    // A dictionary lookup is a rehearsal, even if it started with a photo.
    // Do not submit its result to the field diary.
    log.look('practice');
    journey({back:join,decide:wordDecision,practiceWord:chosen.word,complete:()=>onBack()});
  });
  else if(chosen)bind('practice',()=>practice(text,join,demo?photo.which:null,onBack,render));
  if(chosen)swipe(()=>$('practice').click());
  if(related.length){
    say('linksCue',linked.length?'sameKey':'learnChar');
    related.forEach((w,i)=>bind('link'+i,()=>paired(w)?
      inWord(w,join,join,wordDecision,render,0,text):word(w,join,null,true,render)));
  }
  if(auto)listen(true);
}
// Every example is authored. Recognizing a character inside a provided word
// is practice only and can never raise the real-photo application count.
function inWord(char,previous,done,choose,render=view,n=0,from='',covered=false,samples=null){
  const pair=paired(char),base=samples?.words||pair||C.glyphs[char];
  const options=base[0]===from&&base.length===2?[base[1],base[0]]:base;
  const sample=options[n],entry=official(sample)||C.mini[sample]||C.signs.parts[sample];
  const more=options.length>1,decision=typeof choose==='function'&&!!C.decisions[sample];
  const prompt=samples?window.Tones.plan(sample)[sample.indexOf(char)]:official(char)?.read||window.Tones.plan(char)[0];
  let solved=false;
  const show=()=>inWord(char,previous,done,choose,render,n,from,false,samples);
  const other=()=>inWord(char,previous,done,choose,render,1-n,from,!!pair&&!n&&solved,samples);
  render('paper',top(samples?'先看课里的例子':'放到词里',true)+'<section class="pad fieldPage">'+
    '<div class="carryGlyph"><img src="'+art('smile')+'" alt=""><b id="sourceGlyph"'+(covered?' hidden':'')+'>'+esc(char)+'</b>'+
      (covered?btn('revealGlyph','light','','coveredGlyph','给我看这个字'):'')+'</div>'+
    tell(covered?'听一听，自己找':'这个字藏在哪里？')+
    '<div id="fieldLetters" class="glyphs spot'+(n?' printed':'')+'" style="--letters:'+sample.length+'">'+
      rows(Array.from(sample),(c,i)=>'<button id="spot'+i+'">'+esc(c)+'</button>')+
    '</div><p id="glyphExplain" class="meaning" role="status" hidden></p>'+
    '<div id="glyphNext"></div>'+
    (more?btn('glyphSwap','try','换一个词','action calm'):'')+
    (samples?btn('glyphRetake','camera',samples.demo?'我去试试':'拍全一行','action calm'):'')+
    btn('glyphDone','flag','先到这里','pill')+'</section>',previous);
  const cue=$('repeat'),gloss=$('glyphExplain');
  const reveal=()=>{
    if(!cue.isConnected||!$('sourceGlyph').hidden)return;
    $('sourceGlyph').hidden=false;$('revealGlyph').hidden=true;
  };
  if(covered)bind('revealGlyph',()=>{reveal();V.say([prompt,'walkSpotAgain'],cue)});
  if(more)bind('glyphSwap',()=>{if(cue.isConnected)other()});
  if(samples)bind('glyphRetake',()=>{if(cue.isConnected)samples.retake()});
  bind('glyphDone',()=>{if(cue.isConnected)done()});
  say('repeat',samples?.demo&&!n?'piecePractice':samples?'pieceTry':covered?['walkSpotBySound',prompt]:pair&&!n?['walkPairFirst',prompt,'walkSpot']:[prompt,'walkSpot']);
  Array.from(sample).forEach((c,i)=>bind('spot'+i,async()=>{
    if(!cue.isConnected)return;
    reveal();
    if(c!==char){
      if(!solved)V.say(samples?'pieceAgain':['walkSpotAgain',prompt],cue);
      return;
    }
    solved=true;
    $('spot'+i).classList.add('matched');
    pocket?.().exposed?.(sample);
    gloss.textContent=entry.gloss;gloss.hidden=false;
    if(!$('glyphAction')){
      const keep=!!samples&&!samples.demo&&!decision&&coach;
      $('glyphNext').innerHTML=btn('glyphAction','next',decision?'用这个词办事':more?'换个词再认':'接着走','action gold')+
        (keep?coach().star(sample):'');
      if(keep)coach().bindStar(sample,show);
      $('glyphAction').disabled=true;
      bind('glyphAction',()=>{
        if(!cue.isConnected||$('glyphAction').disabled)return;
        if(decision)choose(sample,{back:show,complete:()=>done()});
        else if(more&&n===0)other();else done();
      });
      if(!decision&&more&&n)$('glyphAction').innerHTML=icon('next')+'接着走';
    }
    const next=$('glyphAction');
    if(samples){
      cue.innerHTML=icon('hear')+'<span>再听这个词</span>';
      cue.setAttribute('aria-label','再听这个词');
    }
    next.scrollIntoView({block:'nearest'});
    const read=async()=>{
      const speech=samples?[entry.explain||entry.say,'pieceHear',prompt]:entry.explain;
      if(await V.say(speech,cue,true)&&next.isConnected){
        next.disabled=false;
        const guide=decision?'walkWordUse':samples?.demo?'pieceOwn':samples?more&&!n?'pieceNext':'pieceRetake':more&&n===0?'walkMoreWord':'walkSpotDone';
        V.say(guide,samples?.demo?$('glyphRetake'):next);
      }
    };
    bind('repeat',read);await read();
  }));
  cue.click();
}
function practice(text,returnTo,which,done,render){
  const demo=Number.isInteger(which),entry=official(text);
  const others=wordKeys.filter(x=>x!==text&&!held.has(x)&&
    (entry.domain==='换地方'?C.words[x].domain!=='换地方':C.words[x].domain===entry.domain));
  const similar=mix(others).sort((a,b)=>Math.abs(a.length-text.length)-Math.abs(b.length-text.length));
  const labels=mix(demo?demos[which].slice(0,3):[text,...similar.slice(0,2)]);
  const cue=demo?'transfer'+which:entry.read;
  render('activity','<div class="activityArt" style="background-image:url('+art(demo?demos[which][4]:topics[entry.domain]?.[1]||'studio')+')"></div>'+
    top('换个地方找一找',true)+'<section class="work">'+tell(demo?'听听看，这次要找哪儿？':'再听一次，找这个词','repeat','question')+
    '<div id="board"></div><div id="result" role="status"></div><div class="tools" id="tools">'+
    btn('backWord','book','再看一遍','action calm')+btn('homeAgain','home','回首页','action muted')+'</div></section>',returnTo);
  bind('backWord',returnTo);bind('homeAgain',home);
  let found=false;
  const buttons=SceneBoard.render($('board'),{
    kind:demo&&which===1?'kiosk':'sign',title:demo?demos[which][3]:'认一认',labels,variant:Math.floor(Math.random()*4),onPick:i=>{
      if(found)return;
      for(const b of buttons)b.classList.remove('wrong');
      if(labels[i]!==text){
        buttons[i].classList.add('wrong');$('result').textContent='再听听，再选一次';
        V.say(['practiceMiss',cue],$('repeat'));return;
      }
      found=true;buttons[i].classList.add('win');log.look('practice');
      pocket?.().exposed?.(entry.word);
      $('result').textContent=entry.gloss;
      const last=demo&&which+1===demos.length;
      const next=()=>last?fieldStart():demo?scan({source:'demo',which:which+1}):done();
      $('tools').innerHTML=btn('camera','camera','拍字听','action calm')+btn('next','next',last?'自己办':demo?'换一张':'继续','action gold');
      bind('camera',()=>hub());bind('next',next);swipe(next);
      V.say([entry.explain,last?'skillLink':demo?'nextSample':'practiceOK'],$('repeat'));
    }
  });
  say('repeat',cue);$('repeat').click();
}


function browse(onBack=home,lookup=null,help=null){
  if(!lookup)log.look('manual');
  view('paper',top(lookup?'点图练习':'点图找字')+'<section class="pad">'+tell('点一张相像的图')+
    btn('followFind','next','跟我找一回','action gold')+
    '<div class="topics">'+rows(Object.keys(topics),area=>tile('look'+area,topics[area][0],topics[area][1],area))+
    (lookup?'':tile('kept','mark','rice','留下的词')+
      (log.summary().stars.length?tile('keptBefore','book','studio','以前留下的词'):''))+'</div></section>',onBack);
  const back=()=>browse(onBack,lookup,help);
  for(const area of Object.keys(topics))bind('look'+area,()=>list(area,back,0,true,0,lookup,help));
  bind('followFind',()=>{help?.();findTogether(back)});
  if(!lookup){
    bind('kept',()=>pocket?pocket().open(back):shelf(back));
    if($('keptBefore'))bind('keptBefore',()=>shelf(back));
  }
  say('repeat',['headGuide','readerBack']);$('repeat').click();
}
// Optional rehearsal using the same word lists as the visual index.
// The final sample is deliberately absent. No assessment or progress credit.
function findTogether(back,turn=0){
  const target=['未连接','一袋','一捆'][turn],final=turn===2;
  const area=turn?'购物':'手机';
  const pool=Object.keys(C.words).filter(w=>!held.has(w)&&C.words[w].domain===area&&w.length===target.length);
  const starts=Array.from(new Set(pool.map(w=>w[0]))).filter(c=>c!==target[0]);
  const heads=mix([target[0],...mix(starts).slice(0,7)]);
  const matches=mix(pool.filter(w=>w[0]===target[0]));
  const directions=['有几个字，就点几','点放大镜','找开头的字','每个字都一样吗？'];
  function show(step){
    const first=step===2,compare=step===3,done=step===4;
    const cards=first?heads:matches;
    const cue=[turn?'headVeg':'headCount','headZoom','headOne',final?'headCheck':'headCompare'][step];
    const squares=rows(Array.from(target),(c,i)=>'<b'+(i===0&&first?' class="lit"':'')+'>'+esc(c)+'</b>');
    const panel=step===0?'<div class="wordFilter">'+rows([1,2,3,4],n=>numberButton(n,0))+'</div>':
      step===1?btn('headOpen','zoom','按第一个字找','stay headOpen'):
      done?'<p class="meaning">'+(final?'摊主说，几根葱绑在一起，就是一捆。':esc(C.words[target].gloss))+'</p>'+
        btn('headNext','next',final?'我自己找':'再换一张','action gold'):
      '<div class="'+(first?'headGrid':'smallWords')+'">'+rows(cards,(w,i)=>
        '<button id="tryHead'+i+'" class="'+(first?'oneHead':'mini')+'">'+esc(w)+'</button>')+'</div>'+
        (compare?btn('headAsk','talk','请人读','stay askHere'):'');
    view('paper',top('跟我找 · '+(turn+1)+'/3',true)+'<section class="pad tryHeads">'+
      '<button id="repeat" class="headModel"><img alt="" src="'+art('hello')+'"><span>'+squares+'</span>'+icon('hear')+'</button>'+
      '<h2 id="headDirection" role="status">'+(done?final?'听听怎么问':'找到了':directions[step])+'</h2>'+panel+
      btn('endGuide','back','回到找字','pill')+'</section>',back);
    const repeat=$('repeat');
    const again=(text,cue)=>{$('headDirection').textContent=text;V.say(cue,repeat,true)};
    bind('endGuide',back);
    if(done){
      if(!final)pocket?.().exposed(target);
      say('repeat',final?['headNo','ask','headAnswer','headClose']:['headDone',C.words[target].explain]);
      bind('headNext',()=>final?back():findTogether(back,turn+1));
    }else say('repeat',cue);
    if(!step)for(const n of [1,2,3,4])bind('measure'+n,()=>{
      if(n===target.length)show(1);else again('从左边再数一次','headCountTry');
    });
    if(step===1)bind('headOpen',()=>show(2));
    if(first||compare)cards.forEach((w,i)=>bind('tryHead'+i,()=>{
      if(first){
        if(w===target[0])show(3);else again('照着黄格子找','headOneTry');
      }else if(w===target)show(4);
      else{
        const k=Array.from(w).findIndex((c,j)=>c!==target[j]);
        const mark=t=>esc(t.slice(0,k))+'<u>'+esc(t[k])+'</u>'+esc(t.slice(k+1));
        $('headDirection').innerHTML=mark(target)+'　'+mark(w);
        $('app').scrollTop=0;
        V.say('headDiff',repeat,true);
      }
    }));
    if(compare)bind('headAsk',()=>{
      if(final)show(4);else again('也可以请人读',['ask','headAskTry']);
    });
    repeat.click();
  }
  show(final?3:0);
}
function numberButton(n,selected){
  const count=n?'<span class="dots" aria-hidden="true">'+'<i></i>'.repeat(n)+'</span>':'';
  return '<button id="measure'+n+'" aria-pressed="'+(n===selected)+'">'+count+(!n?'全部':n===4?'4 字以上':n+' 字')+'</button>';
}
// A visual index into the same course words. No OCR, typing, guessed readings
// or shortened labels. Selecting an initial never counts as reading a word.
function byFirst(ids,back,lookup,help){
  const counts=new Map();
  for(const w of ids)counts.set(w[0],(counts.get(w[0])||0)+1);
  const heads=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a));
  function show(first,previous,scroll=0,announce=true){
    const opts=first?ids.filter(w=>w[0]===first):heads;
    view('paper',top(first?'“'+esc(first)+'”开头':'找第一个字')+'<section class="pad headPage">'+
      tell(first?'每个字都一样，再点':'第一个字，和哪个一样？')+
      '<div class="'+(first?'smallWords':'headGrid')+'">'+rows(opts,(w,i)=>
        '<button id="head'+i+'" class="'+(!first?'oneHead':w.length>5?'mini wide':'mini')+'">'+esc(w)+'</button>')+'</div>'+
      '<div class="duo headTools">'+btn('headBack','back',first?'换个字':'回去找','stay')+
      btn('headAsk','talk','请人读','stay')+'</div></section>',previous);
    bind('headBack',previous);
    bind('headAsk',()=>{help?.();V.say('ask',$('headAsk'))});
    opts.forEach((w,i)=>bind('head'+i,()=>{
      const y=$('app').scrollTop,restore=()=>show(first,previous,y,false);
      if(!first)show(w,restore);
      else if(lookup)lookup(w,restore);
      else word(w,restore);
    }));
    $('app').scrollTop=scroll;
    say('repeat',first?'headMatch':'headPick');
    if(announce)$('repeat').click();
  }
  show('',back);
}
function list(area,onBack,scroll=0,announce=true,length=0,lookup=null,help=null){
  const stored=!area;
  const all=stored?log.summary().stars.map(i=>wordKeys[i]).filter(w=>official(w)):Object.keys(C.words).filter(w=>C.words[w].domain===area&&!held.has(w));
  const measures=[1,2,3,4].filter(n=>all.some(w=>Math.min(4,w.length)===n));
  const ids=all.filter(w=>!length||Math.min(4,w.length)===length);
  const byShape=!stored&&length!==1&&ids.length>0;
  const filters=stored?'':'<div class="wordFilter">'+rows([0,...measures],n=>numberButton(n,length))+'</div>';
  view('paper',top(area||'以前留下的词')+'<section class="pad">'+
    tell(ids.length?'照着字样找，点一下听':'看见想记的词，点星星')+filters+
    (byShape?btn('headOpen','zoom','按第一个字找','stay headOpen'):'')+
    (ids.length?'<div class="smallWords">'+rows(ids,(w,i)=>'<button class="mini'+(w.length>5?' wide':'')+'" id="listen'+i+'">'+esc(w)+'</button>')+'</div>':strip('browse','book','点图找字','留下常用的词'))+'</section>',onBack);
  if(!ids.length)bind('browse',()=>browse(onBack));
  if(byShape)bind('headOpen',()=>{
    const y=$('app').scrollTop;
    byFirst(ids,()=>list(area,onBack,y,false,length,lookup,help),lookup,help);
  });
  if(!stored)for(const n of [0,...measures])bind('measure'+n,()=>{
    if(n!==length)list(area,onBack,0,false,n,lookup,help);
    V.say('size'+n,$('measure'+n));
  });
  ids.forEach((w,i)=>bind('listen'+i,()=>{
    const y=document.getElementById('app').scrollTop;
    const previous=()=>list(area,onBack,y,false,length,lookup,help);
    if(lookup)lookup(w,previous);else word(w,previous);
  }));
  document.getElementById('app').scrollTop=scroll;
  say('repeat',stored?[ids.length?'point':'shelfEmpty','readerBack']:[topics[area][0],length===1?'size1':'matchLength','readerBack']);
  if(announce)$('repeat').click();
}
function shelf(onBack){list(null,onBack)}

// Each pair asks about a different situation. Never turn a partial OCR match
// or a word pronounced in the question into evidence of understanding.
function fieldCases(text){
  const roles=[
    [['问询处','问讯处','服务台','咨询台'],
     ['field4Ask','车站','我迷路了，想找人问路。','transit','寄存处','售票处'],
     ['transfer0','商场入口','我来商场问路，去哪儿？','walk','洗手间','电梯']],
    [['取件口','取件'],
     ['field4Parcel','快递点','我来拿自己的包裹。','home','寄件','查询物流'],
     ['transfer1','快递柜','换个柜子，在哪儿拿包裹？','parcel','寄件','退货']],
    [['失物招领'],
     ['field4Lost','商场','我丢了帽子，去哪儿问？','studio','寄存处','楼层索引'],
     ['transfer2','公园','我想问问有没有人捡到钥匙。','walk','公共厕所','停车场']],
    [['暂停服务','暂停使用'],
     ['field4Pause','办事大厅','哪一行说现在办不了？','waiting','服务时间','正常营业'],
     ['transfer3','另一台机器','哪一行说暂时不能办事？','studio','已开启','自助服务']],
    [['营业时间'],
     ['field4Hours','店门口','我想知道店里每天开到几点。','veggie','商品分类','售后服务'],
     ['transfer4','另一家店','我想知道几点钟开门。','fresh','称重处','服务台']],
    [['卫生间','洗手间'],
     ['field4Toilet','商场','我想上厕所，找哪块牌子？','studio','服务台','电梯'],
     ['field4Rest','休息区','我想去趟厕所，找哪块牌子？','transit','停车场','出口处']]
  ];
  const match=roles.find(([words])=>words.includes(text));
  if(match)return match.slice(1).map(([say,title,question,bg,a,b])=>({
    say,title,question,bg,kind:say==='transfer1'?'kiosk':'sign',labels:[text,a,b]
  }));
  const extra=(C.extras||[]).filter(t=>t.labels[0]===text&&
    t.labels.every(w=>official(w)?.gloss&&!risks(clean(w)).length));
  // Do not borrow questions from the 100 lessons or the delayed tests.
  if(extra.length)return extra.slice(0,2);
  // No authored situation for this label. Offer a visual match, scored separately.
  const entry=official(text);
  const area=entry.domain==='换地方'?'出行':entry.domain;
  const other=wordKeys.filter(w=>w!==text&&!held.has(w)&&official(w).domain===area&&!risks(clean(w)).length);
  const nearest=mix(other).sort((a,b)=>Math.abs(a.length-text.length)-Math.abs(b.length-text.length));
  return [{shape:true,say:['wordPractice',entry.read],title:'只练认字',question:'找一找刚才听到的词。',
    kind:'sign',bg:topics[entry.domain]?.[1]||'walk',labels:[text,...nearest.slice(0,2)]}];
}

// An OCR score alone cannot distinguish names, private messages or instructions.
// For sound-only practice require a complete ordinary place or object name.
const publicNoun=/^(?:儿童|亲子|少年|青年|学生|老年|居民|社区|市民|校园|临时|自助|电子|综合|休闲)?(?:(?:图书|图画|阅读|阅览|报刊|书报|读书|学习|自习|活动|休息|咨询|接待|会议|展览|展品|博物|美术|绘画|书画|艺术|钢琴|舞蹈|排练|手工|运动|篮球|足球|羽毛球|乒乓球|游泳|健身|广播|门卫)(?:室|厅|馆|园|亭|站|屋|楼|中心)|(?:文具|玩具|礼品|服装|面包|早餐|糕点|牛奶|奶茶|茶叶|咖啡|果汁|水果|蔬菜|花卉|花草|花|书|茶)(?:店|摊|屋|馆)|公交站点?|邮局|邮政局|客厅|厨房|餐厅|花园)$/;
const objectNoun=/^(?:儿童|家用|小型|便携|透明|塑料|金属|玻璃|竹|木|纸|布|陶瓷)?(?:(?:图书|杂志|报刊|书报|行李|储物|杂物|玩具|工具|纸巾|垃圾|文具|铅笔|书|笔|餐具|毛巾|鞋)(?:架|包|箱|盒|桶|袋|筒|篮|柜)|(?:花|茶|水|保温)?(?:杯|瓶|盆|壶)|碗|碟|毛巾|纸巾|浴巾|抹布|肥皂|牙刷|牙膏|镜子|键盘|鼠标|耳机|闹钟|日历|台灯|风扇|窗帘|地毯)$/;
function singleSounds(canvas,line){
  const {text,score,min,box}=line;
  if(line.weak||!(score>=.98&&min>=.95)||!box||!/^[\u4e00-\u9fff]{2,6}$/.test(text))return;
  if(!publicNoun.test(text)&&!objectNoun.test(text))return;
  const [x,y,w,h,angle]=box,W=canvas.width,H=canvas.height;
  const width=w*W/text.length,height=h*H;
  const margin=Math.min((Math.min(x,1-x)-w/2)*W,(Math.min(y,1-y)-h/2)*H);
  if(!(Math.abs(angle)<.32&&margin>=.2*height&&Math.min(width,height)>=22&&
      width>=.63*height&&width<=1.23*height))return;
  try{
    const variants=window.pinyinPro.polyphonic(text,{type:'array',toneType:'num',v:true});
    const plan=window.Tones.plan(text);
    if(plan.length!==text.length||variants.length!==text.length)return;
    for(let i=0;i<text.length;i++){
      const options=variants[i],part=plan[i],own=window.Tones.plan(text[i])[0];
      if(options.length!==1||!/^[a-z]+[1-4]$/.test(options[0])||!own?.file||
          own.file!==part?.file||own.start!==part.start||own.length!==part.length)return;
    }
    return plan;
  }catch{/* Leave the stop screen in place if pronunciation is unavailable. */}
}

// Both photo routes use only the unambiguous syllables admitted by singleSounds.
function letterExamples(text,sounds,again,back,onHint=()=>{}){
  let offered=false;
  sounds.forEach((part,i)=>{
    const button=$('char'+i),c=text[i];
    button.onclick=async()=>{
      if(!button.isConnected)return;
      const pane=$('letterExample');
      pane.innerHTML='';
      if(!await V.say(part,button)||!button.isConnected||!pocket||!coach)return;
      // Never imply that a course example explains the photographed words.
      const samples=courseWords(c,again,text);
      if(!samples)return;
      pane.innerHTML=btn('useLetter','zoom','在课里找“'+esc(c)+'”','action calm');
      const next=$('useLetter');
      next.onclick=()=>{
        if(!next.isConnected)return;
        onHint();
        inWord(c,back,back,null,photoView,0,'',false,samples);
      };
      if(!offered&&await V.say('pieceSound',next)&&next.isConnected)offered=true;
    };
  });
}

// Reopening the same exercise after a hint, a miss or a back gesture must not
// restore first-attempt credit. Only trusted dictionary objects, for this page.
const attemptedFields=new WeakSet();
function journey({back=home,complete,save,sampleIndex=0,decide=null,onPricePractice=null,lead=false,onHint=()=>{},firstTry=()=>true,frameFirst=false,practiceWord=null}){
  let closed=false;
  const sample=Number.isSafeInteger(sampleIndex)&&sampleIndex>=0?sampleIndex%demos.length:0;
  const again=()=>practiceWord?hub(0,false):hub(sample,false,false,route);
  const manual=()=>browse(again,(text,previous)=>attempt('manual',previous).manualWord(text),onHint);
  const route={back,manual,lead,onHint,photo:source=>attempt(source==='demo'?'demo':'photo',again)};

  function attempt(kind,previous){
    const real=kind==='photo';
    const title=kind==='demo'?'示例练习':kind==='manual'?'点图练习':'我的照片';
    let picked=real;
    function firstPhotoCue(cues){
      if(!picked)return cues;
      picked=false;
      return [...cues,'albumNote'];
    }
    let compared=false,heard=false,understood=false,independent=true;
    // All outgoing values are enumerated here. No pointer into the dictionary,
    // OCR text, file name or image is passed to the caller or to the diary.
    let outcome=null,wordExercise=false;
    function record(uncertain,applied){
      if(outcome)return;
      outcome={kind,heard:real&&heard,compared:real&&compared,
        understood:real&&!wordExercise&&understood,applied:real&&!wordExercise&&applied,uncertain};
      if(wordExercise)outcome.wordExercise=true;
      save?.(outcome);
    }
    function finish(uncertain=false,applied=false){
      if(closed)return;
      closed=true;
      record(uncertain,applied);
      view('paper','',back);
      complete(outcome);
    }
    function stop(reason='pause'){
      const notes={
        dose:'用药请让医生或药师核对',medicine:warnings.medicine,money:warnings.money,danger:warnings.danger,
        personal:'有私人信息，先不读',erase:'可能会删掉东西，先停下来',remote:'别让陌生人看屏幕或操作手机',longNumber:'有长数字，先核对原文',uncertain:'完整的意思没把握',pause:'没把握，先找人核对',
        clinicHelp:'请现场医护人员帮忙',supplyCheck:'先不要操作，核对完整说明',
        loneSound:'一个字有几种读法，请拍完整的词',bad:'请只拍清楚、完整的一行',unclear:'没看准，先不猜',shorter:'字太多，先不猜',
        tooBig:'照片太大了',noFile:'这张照片打不开',notReady:'暂时没法认照片'
      };
      const drug=reason==='dose'||reason==='medicine',care=reason==='clinicHelp';
      const sensitive=['personal','longNumber','money','remote'].includes(reason);
      const price=reason==='money'&&typeof onPricePractice==='function',lesson=reason==='uncertain';
      view('paper',top('先停下来')+'<section class="pad fieldPage">'+
        tell(notes[reason]||notes.uncertain,'repeat','attention')+
        '<p class="fieldNotice">重要的事，请拿完整原文核实。</p>'+
        btn('ask',sensitive?'safe':'talk',care?'请人找医护人员':drug?'请人找药师':sensitive?'听保护提醒':'请人帮我读','action gold')+
        (price?btn('priceAsk','talk','请人当面说明','action calm')+btn('pricePractice','book','用示例练'):'')+
        (lesson?btn('spotTry','zoom','试试单独认字','action calm'):'')+
        btn('retake','try','换张图试试','action calm')+
        strip('browse','book','点图找字','只练习，不代替原文')+
        btn('finish','flag','先停在这里','action')+'</section>',previous);
      const guide=reason==='erase'?['eraseWarn']:reason==='remote'?['money','helpSafety']:price?['money','privacy','walkSafePrice']:reason==='pause'?['field4Stop']:sensitive?[reason,'privacy']:[reason,'field4Stop'];
      if(lesson){
        const demo=$('spotTry');
        demo.onclick=()=>{if(demo.isConnected&&!closed){onHint();exampleOnly(again,()=>stop(reason))}};
        guide.push('pieceOffer');
      }
      if(price)guide.push('counterHelp');
      say('repeat',firstPhotoCue([...guide,'readerBack']));
      bind('ask',()=>{onHint();V.say(care?'clinicAsk':drug?'medAsk':sensitive?'privacy':'ask',$('ask'))});
      if(price){
        bind('priceAsk',()=>{onHint();V.say('counterAsk',$('priceAsk'))});
        const example=$('pricePractice');
        example.onclick=()=>{if(example.isConnected&&!closed)onPricePractice()};
      }
      bind('retake',again);bind('browse',manual);
      const end=$('finish');
      end.onclick=()=>{if(end.isConnected)finish(true)};
      $('repeat').click();
    }
    // Only exact public desk and room names can enter ordinary reading.
    // Dosages, drug names, personal labels and instructions remain blocked.
    const clinicLabel=/^(?:挂号|挂号处|挂号窗口|候诊区|候诊室|门诊|诊室|分诊台|导诊台|叫号|咨询台)$/;
    function risk(text){
      const flag=risks(clean(text))[0];
      if(flag)return flag;
      const area=official(text)?.domain;
      if(area==='就医'&&!clinicLabel.test(text))return 'medicine';
      if(area==='安全')return 'danger';
      if(/价|折扣|收银|找零|每公斤|每斤|每袋|每盒/.test(text))return 'money';
      if(/姓名|名字|住址|地址(?!簿)|联系人|电话号|证件|用户号|账号|帐号|取件码|快递单号/.test(text))return 'personal';
      return null;
    }
    // Only separated, whole, familiar public wayfinding labels can be split.
    // An unknown line or a warning anywhere in the frame blocks the whole image.
    function selectRow(canvas,lines){
      if(!real||lines.length<2||lines.length>4||new Set(lines.map(l=>l.text)).size!==lines.length)return false;
      if(!lines.every(l=>publicSigns.has(l.text)&&official(l.text)?.gloss&&!risk(l.text)&&l.score>=.97&&
          l.min>=.88&&l.box?.length===5&&Math.abs(l.box[4])<.18))return false;
      const list=[...lines].sort((a,b)=>a.box[1]-b.box[1]);
      let bottom=0;
      for(const {box:[x,y,w,h]} of list){
        if(!(h>0&&h*canvas.height>20&&w>0&&x-w/2>.01&&x+w/2<.99&&y-h/2>bottom&&y+h/2<.99))return false;
        bottom=y+h/2;
      }
      photoView('paper',top('想认哪一行？',true)+'<section class="pad fieldPage">'+
        '<div id="sourceImage"></div>'+tell('对着原图，挑一行')+
        '<div class="readlines">'+rows(list,(l,i)=>'<button class="lineChoice" id="row'+i+'">'+
          '<span>'+esc(l.text)+'</span>'+icon('right')+'</button>')+'</div>'+
        btn('retake','try','重新拍','action calm')+btn('ask','talk','看不准','stay')+'</section>',
        again,()=>{canvas.width=0},again);
      $('sourceImage').append(canvas);
      list.forEach((line,i)=>{
        const b=$('row'+i);
        bind(b.id,()=>{
          if(!b.isConnected||closed)return;
          const selected=cropPhoto({canvas,box:line.box});
          inspect(selected,[line]);
        });
      });
      bind('retake',again);bind('ask',()=>stop('unclear'));
      say('repeat',firstPhotoCue(['walkChooseLine']));$('repeat').click();
      return true;
    }
    function inspect(canvas,lines){
      const context=lines.map(l=>clean(l.text)).join('');
      // Suppress the whole image before splitting it. A weak first line must
      // never mask a warning or dosing pattern elsewhere in the same photo.
      const flags=[...classify(lines).map(l=>l.reason),risk(context),...risks(context),...lines.map(l=>risk(l.text))];
      const reason=['dose','personal','remote','erase','clinicHelp','supplyCheck','medicine','danger','longNumber','money','unclear','shorter'].find(k=>flags.includes(k))||flags.find(Boolean);
      if(!reason&&lines.length!==1){
        if(!selectRow(canvas,lines)){canvas.width=0;stop('bad')}
        return;
      }
      // Only an exact, whole label with a vetted explanation enters practice.
      const text=lines[0].text;
      const entry=!reason&&real&&coach?.().match(text);
      const known=entry||official(text)?.gloss;
      const alone=!reason&&real&&!known&&paired(text)&&lines[0].score>=.98&&lines[0].min>=.95;
      const samples=!reason&&real&&!known&&!alone&&fromGlyph(canvas,lines[0],again);
      const sounds=!reason&&real&&!known&&!alone&&!samples&&singleSounds(canvas,lines[0]);
      if(reason||(!known&&!sounds&&!alone&&!samples)){
        canvas.width=0;stop(reason||(needsContext(text)?'loneSound':'uncertain'));return;
      }
      photoView('paper',top(title+' · 对一对',true)+'<section class="pad fieldPage">'+
        '<div id="sourceImage"></div><p class="fieldText'+(lines[0].two?' doubleLine':text.length>7?' longLine':'')+'">'+
        (lines[0].two?rows(lines[0].two,v=>'<span>'+esc(v)+'</span>'):esc(text))+'</p>'+
        tell('每个字都一样吗？')+
        '<div class="duo">'+btn('retake','try','重新拍','action calm')+
        btn('compare','ok','都一样','action gold')+'</div>'+
        btn('ask','talk','看不准，先问问','stay')+'</section>',again,()=>{canvas.width=0},again);
      $('sourceImage').append(canvas);
      const same=$('compare');
      same.disabled=true;
      const guide=firstPhotoCue([lines[0].two?'lineWhole':lead?'walkOwnMatch':'field4Compare']);
      bind('repeat',async()=>{
        if(await V.say(guide,$('repeat'),true)&&same.isConnected)same.disabled=false;
      });
      bind('compare',()=>{
        if(same.disabled||!same.isConnected)return;
        compared=true;
        if(lines[0].manualFix){onHint();independent=false}
        if(entry){
          // A coached explanation is practice with the key word. It is never
          // evidence that the entire photographed sentence was understood.
          wordExercise=entry.parts?entry.canTransfer:!!entry.focus;
          const focus=entry.focus;
          const transfer=!entry.parts&&focus&&C.decisions?.[focus]&&fieldCases(focus).length===2;
          coach().explain(entry,{render:photoView,back:again,again,source:'我的照片',first:lead,
            heard:()=>{heard=true},help:()=>{onHint();stop()},onHint,complete:()=>finish(),
            attempt:!focus?null:(w,retell)=>{
              if(transfer){independent=false;quiz(w,fieldCases(w),0)}
              else read(w);
            },practiceText:transfer?'换个地方试试':'认一认这个词'});
        }else if(alone||samples){
          wordExercise=true;
          inWord(text,again,()=>finish(),decide,photoView,0,'',false,samples||null);
        }else if(sounds)letters(text,sounds);else read(text);
      });
      bind('retake',again);bind('ask',()=>stop('unclear'));
      $('repeat').click();
    }
    function letters(text,sounds){
      // A tapped syllable is neither a word reading nor a verified meaning.
      photoView('paper',top('只听单字',true)+'<section class="pad fieldPage">'+
        tell('点一个字，听它怎么念')+
        '<div class="glyphs" id="fieldLetters" style="--letters:'+sounds.length+'">'+rows(Array.from(text),(c,i)=>
          '<button id="char'+i+'">'+esc(c)+icon('hear')+'</button>')+'</div>'+
        '<div id="letterExample"></div><p class="fieldNotice">整行的意思，请人核实</p>'+
        btn('ask','talk','请人核对意思','action gold')+
        '<div class="duo">'+btn('retake','try','重新查','action calm')+
        btn('finish','flag','先停在这','action')+'</div>'+
        strip('browse','book','点图找字','另找词练习')+'</section>',again,null,again);
      letterExamples(text,sounds,again,()=>letters(text,sounds),onHint);
      bind('repeat',()=>V.say([$('useLetter')?'pieceSound':'unknown','helpAsk'],$('repeat')));
      bind('ask',()=>{onHint();V.say('ask',$('ask'))});
      bind('retake',again);bind('browse',manual);
      const end=$('finish');
      end.onclick=()=>{if(end.isConnected)finish(true)};
      $('repeat').click();
    }
    function manualWord(text){
      const flag=risk(text);
      if(flag||!official(text)?.gloss)stop(flag||'uncertain');
      else read(text);
    }
    function read(text){
      const entry=official(text),rounds=fieldCases(text),toWords=C.glyphs?.[text];
      const common=rounds[0].shape?nearby(text):[];
      const study=real&&coach&&pocket?.().allowed(entry.word)&&!risk(text)&&!held.has(text);
      photoView('paper',top(title+' · 听一听',true)+'<section class="pad fieldPage">'+
        '<p class="fieldText">'+esc(text)+'</p>'+
        tell('听读音和意思')+'<p class="meaning">'+esc(entry.gloss)+'</p>'+
        btn('practice',toWords?'next':'compass',toWords?'放到词里找':rounds[0].shape?'换个样子认一认':'换个地方试一试','action gold')+
        '<div class="duo">'+btn('retake','try','重新查','action calm')+
        btn('ask','talk','不确定','action calm')+'</div>'+
        (study?coach().magnify(entry):'')+(real&&coach&&!risk(text)?coach().star(text):'')+
        (common.length?'<section class="connections">'+tell('放进别的词里认','fieldLinks')+
          '<div class="smallWords">'+rows(common,(c,i)=>btn('near'+i,'hear',esc(c),'mini'))+'</div></section>':'')+
        '<p class="sim">只做认字练习，不代替现场判断。</p></section>',previous,null,again);
      if(!risk(text))pocket?.().exposed?.(entry.word);
      if(study)coach().bindZoom(entry,()=>read(text),photoView,again,()=>{
        onHint();independent=false;attemptedFields.add(entry);
      });
      if(real&&coach&&!risk(text))coach().bindStar(text,()=>read(text));
      const practice=$('practice');
      practice.disabled=true;
      if(common.length){
        // Tapping this cue early must not cancel the only read that enables the cards.
        bind('fieldLinks',()=>practice.disabled?$('repeat').click():V.say('walkTapChar',$('fieldLinks')));
        common.forEach((c,i)=>bind('near'+i,()=>{
          if(!$('near'+i)?.isConnected||!heard)return;
          inWord(c,()=>read(text),()=>{wordExercise=true;finish()},decide,photoView,0,text);
        }));
      }
      common.forEach((_,i)=>$('near'+i).disabled=true);
      bind('repeat',async()=>{
        if(!await V.say([entry.read,entry.explain],$('repeat'),true)||!practice.isConnected)return;
        heard=true;
        practice.disabled=false;
        common.forEach((_,i)=>$('near'+i).disabled=false);
        V.say(toWords?'walkWordNext':common.length?['field4Next','walkTapChar']:'field4Next',practice);
      });
      bind('practice',()=>{
        if(!heard||practice.disabled||!practice.isConnected)return;
        if(toWords)inWord(text,()=>read(text),()=>{wordExercise=true;finish()},decide,photoView);
        else quiz(text,rounds,0);
      });
      bind('retake',again);bind('ask',()=>{attemptedFields.add(entry);stop()});
      $('repeat').click();
    }
    function quiz(text,rounds,n){
      const item=rounds[n],labels=mix(item.labels),next=rounds[n+1];
      if(n===0&&!item.shape){
        if(real&&!wordExercise&&!firstTry())independent=false;
        const entry=official(text);
        if(attemptedFields.has(entry))independent=false;
        attemptedFields.add(entry);
      }
      let ready=false,correct=false;
      const review=()=>{onHint();independent=false;read(text)};
      photoView('activity fieldQuiz','<div class="activityArt" style="background-image:url('+art(item.bg)+')"></div>'+
        top((kind==='demo'?'示例 · ':kind==='manual'?'点图 · ':'')+
          (item.shape?'认字练习':n?'换个地方':'试着用一用'),true)+
        '<section class="work">'+tell(item.question,'repeat','question')+
        '<div id="board"></div><div id="result" role="status"></div>'+
        '<div class="tools" id="tools">'+btn('revisit','ear','再听词义','action calm')+
        btn('ask','talk','没把握','action muted')+'</div></section>',review,null,again);
      const cue=$('repeat');
      const buttons=SceneBoard.render($('board'),{
        kind:item.kind,title:item.title,labels,variant:n?3:0,onPick:pick
      });
      function setReady(value){
        ready=value;
        for(const b of buttons)b.disabled=!ready;
      }
      async function prompt(retry=false){
        if(correct)return;
        setReady(false);
        const voice=retry?['missionWrong',item.say].flat():item.say;
        if(await V.say(voice,cue,true)&&cue.isConnected)setReady(true);
      }
      function pick(i){
        if(!ready||correct||!cue.isConnected)return;
        setReady(false);
        for(const b of buttons)b.classList.remove('wrong');
        if(labels[i]!==text){
          independent=false;
          $('result').textContent='再想想。也能回去听词义。';
          buttons[i].classList.add('wrong');
          prompt(true);return;
        }
        correct=true;
        buttons[i].classList.add('win');
        if(!wordExercise&&!item.shape&&n===0&&heard&&compared&&independent)understood=true;
        const action=!item.shape&&!next&&n===1&&typeof decide==='function';
        $('result').textContent=item.shape?'字形对上了，意思还要核实。':next?'找到了。换个地方再试一次。':action?'找到了。该怎么做呢？':'找到了，下次换个地方再认认。';
        $('tools').innerHTML=btn('revisit','ear','再听词义','action calm')+
          btn(next?'next':'finish',next||action?'next':'ok',next?'换个地方':action?'我来做决定':'这回练完了','action gold');
        bind('revisit',review);
        const advance=$(next?'next':'finish');
        advance.onclick=()=>{
          if(advance.disabled||!advance.isConnected||closed)return;
          if(next){quiz(text,rounds,n+1);return}
          if(item.shape||n!==1||rounds.length!==2){finish();return}
          const eligible=real&&!wordExercise&&heard&&compared&&understood&&independent;
          // Recognizing the word twice cannot stand in for choosing what to do.
          if(typeof decide!=='function'){finish();return}
          // Pass only the canonical course entry. The photo and its OCR row
          // never reach the action question, and returning cancels its credit.
          const word=official(text)?.word;
          if(!word||word!==text){stop();return}
          advance.onclick=null;
          let returned=false;
          // Once a decision is confirmed, the learner can leave the recap
          // without losing it. Navigation must never increment it a second time.
          decide(word,{
            ...(save?{confirmed(ok){if(!returned&&!closed)record(false,eligible&&ok===true)}}:{}),
            back(){if(!returned&&!closed){returned=true;stop()}},
            complete(ok){if(!returned&&!closed){returned=true;finish(false,eligible&&ok===true)}}
          });
        };
        const feedback=async()=>{
          advance.disabled=true;
          if(await V.say(next?'missionMore':action?'walkDecide':'practiceOK',cue,true)&&advance.isConnected)advance.disabled=false;
        };
        bind('repeat',feedback);feedback();
      }
      bind('revisit',review);bind('ask',()=>stop());
      bind('repeat',()=>prompt());prompt();
    }
    return {again,inspect,manualWord,stop,rehearse:()=>quiz(practiceWord,fieldCases(practiceWord),0)};
  }
  if(practiceWord)return attempt('manual',back).rehearse();
  if(frameFirst)frameLesson(sample,route);else hub(sample,true,true,route);
}
return {hub,browse,word,shelf,journey,demo:()=>scan({source:'demo',which:0})};
};
