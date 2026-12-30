// 除练习编号、结果和本地日期以外，不记用户输入、图片、词句或识别结果。
window.WalkRecord=function({size,topics}){
  const key='read-together-walk-1';
  const fields=['photo','manual','demo','compared','heard','understood','applied','uncertain','noSteps','assisted','selfUsed','completeUse'];
  const choices=['solo','checked','hint','miss','early','skip'];
  const counts=()=>Object.fromEntries(fields.map(k=>[k,0]));
  const number=x=>Number.isSafeInteger(x)&&x>=0;
  const table=x=>x&&typeof x==='object'&&!Array.isArray(x);
  const today=()=>{
    const d=new Date();
    return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  };
  const empty=()=>({stage:0,place:null,seek:0,topic:0,discover:{},days:{}});
  let state=empty(),store,saved=false,latest;
  const copy=v=>JSON.parse(JSON.stringify(v));
  // 分题记录先于足迹写入。旧页面中途被打断时，不能拿后来练对的答案顶替首答。
  function original(i,first){
    if(!store||!['solo','checked'].includes(first))return first;
    try{
      const prior=JSON.parse(store.getItem('read-together-find3-v1-'+i))?.first;
      if(choices.includes(prior))return prior;
    }catch{}
    return first;
  }
  function sync(){
    if(!store)return;
    try{
      const raw=store.getItem(key);
      if(raw===latest)return;
      if(latest!==undefined&&!saved)throw Error();
      const old=raw===null?empty():JSON.parse(raw);
      if(![0,1,2,3,4].includes(old.stage)||!number(old.seek)||old.seek>=size||
        (old.place!=null&&(!number(old.place)||old.place>=100))||
        !number(old.topic)||old.topic>=topics||!table(old.discover)||!table(old.days))throw Error();
      for(const [i,item] of Object.entries(old.discover)){
        if(!/^(0|[1-9]\d*)$/.test(i)||+i>=size||!table(item)||!number(item.rounds)||
          ![item.first,item.last].every(v=>choices.includes(v)))throw Error();
        const first=original(i,item.first);
        if(first!==item.first){
          item.first=first;
          // 只能核实首选，不能把重练时的操作倒填到第一次。
          item.looked=item.compared=item.applied=item.checkedUsed=item.safeStop=false;
        }
      }
      for(const [d,t] of Object.entries(old.days)){
        if(!/^\d{4}-\d\d-\d\d$/.test(d)||!table(t))throw Error();
        for(const k of ['noSteps','assisted','selfUsed','completeUse'])if(!(k in t))t[k]=0;
        if(!fields.every(k=>number(t[k])))throw Error();
      }
      // Normalize drafts from the former day/episode/topic format.
      for(const k of ['triedVisit','helpedVisit']){
        const m=typeof old[k]==='string'&&/^\d{4}-\d\d-\d\d\/(\d+)\/\d+$/.exec(old[k]);
        if(m)old[k]=Number(m[1]);
      }
      state=old;latest=raw;saved=true;
    }catch{store=null;saved=false} // 损坏的旧文件不覆盖，本次可以继续。
  }
  // 成绩和下一步一起写。遇到别页更新，丢弃未提交的副本，在最新记录上重算一次操作。
  function update(change){
    for(let n=0;n<3;n++){
      sync();
      const next=copy(state);
      change(next);
      if(store)try{
        const text=JSON.stringify(next);
        if(store.getItem(key)===latest){
          store.setItem(key,text);
          state=next;latest=text;saved=true;
          return;
        }
        if(n<2)continue;
      }catch{}
      state=next;saved=false;return;
    }
  }
  try{store=window.localStorage;sync();if(latest===null)update(()=>{})}catch{}
  function move(stage,i){
    if(![1,2,3,4].includes(stage))return;
    update(next=>{
      next.stage=stage;
      if(stage===2)next.place=number(i)&&i<100?i:null;
      if(stage===3&&number(i)&&i<size)next.seek=i;
      if(stage===4&&number(i)&&i<topics)next.topic=i;
    });
  }
  function lookup(i,result){
    if(!number(i)||i>=size||!choices.includes(result.first))return;
    const day=today();
    update(next=>{
      const row=next.discover[i]??={rounds:0,first:original(i,result.first),day};
      row.rounds++;row.last=result.first;
      for(const k of ['looked','compared','applied','checkedUsed','safeStop']){
        if(row.rounds===1)row[k]=row.first===result.first&&result[k]===true;
        if(result[k]===true)row['ever_'+k]=true;
      }
      row.repeatDay=day;
      if(i+1===size)next.stage=4;
      else{next.stage=3;next.seek=i+1}
    });
  }
  // A different topic, tab or date does not start a new episode. Only the
  // position survives, never the image, text or identity of the chosen word.
  function position(s){
    const done=Object.values(s.days).reduce((n,t)=>n+t.photo+t.demo+t.manual,0);
    return Math.max(0,done-(number(s.preview)?s.preview:0));
  }
  function markVisit(id,help=false){
    if(!number(id))return false;
    const key=help?'helpedVisit':'triedVisit';
    let fresh=false;
    update(next=>{
      fresh=false;
      if(id!==position(next))return;
      fresh=next[key]!==id;
      next[key]=id;
    });
    return fresh;
  }
  function outside(result,preview=false){
    if(!['photo','manual','demo'].includes(result.kind))return;
    const day=today();
    update(next=>{
      // A second open tab may have already finished this exact episode.
      const tracked=number(result.visit);
      if(tracked&&result.visit!==position(next))return;
      const r=next.days[day]??=counts();
      r[result.kind]++;
      if(result.uncertain)r.uncertain++;
      const aided=result.aided||tracked&&next.helpedVisit===result.visit;
      if(result.kind==='photo'){
        if(result.lead)r.noSteps++;
        if(aided)r.assisted++;
      }
      if(result.kind==='photo'&&result.compared){
        r.compared++;
        if(result.heard){
          r.heard++;
          if(result.understood&&!result.uncertain){
            r.understood++;
            if(result.applied){
              r.applied++;
              if(!preview&&!aided){
                r.completeUse++;
                if(result.lead)r.selfUsed++;
              }
            }
          }
        }
      }
      if(preview)next.preview=(number(next.preview)?next.preview:0)+1;
      else{delete next.triedVisit;delete next.helpedVisit;next.stage=4;next.topic=(next.topic+1)%topics}
    });
  }
  function read(){
    sync();
    const sums=counts();
    for(const t of Object.values(state.days))for(const k of fields)sums[k]+=t[k];
    const discover=Object.values(state.discover);
    const find=Object.fromEntries(choices.map(k=>[k,discover.filter(r=>r.first===k).length]));
    find.attempted=discover.length;
    find.used=discover.filter(r=>r.ever_applied).length;
    find.looked=discover.filter(r=>r.looked).length;
    find.compared=discover.filter(r=>r.compared).length;
    // The last two episodes ask when to stop. They never count as a completed lookup.
    find.checkedUsed=Object.entries(state.discover).filter(([i,r])=>+i<size-2&&
      r.first==='checked'&&r.looked===true&&r.compared===true&&r.applied===true&&
      r.checkedUsed===true).length;
    find.safe=Object.entries(state.discover).filter(([i,r])=>+i>=size-2&&r.safeStop===true).length;
    const date=today();
    const earlier=!state.days[date]&&Object.entries(state.days).some(([day,v])=>day<date&&v.heard>0);
    return copy({...state,saved,sums,find,date,earlier,visits:position(state)});
  }
  return Object.freeze({read,move,lookup,outside,markVisit});
};
