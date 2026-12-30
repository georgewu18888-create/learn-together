/* swbuild.py stamps this file after the rest of the course is assembled. */
(function(){
  'use strict';
  const RELEASE='69449cc48edfa80268498fa2';
  // Loaded last. The app normally replaces this screen synchronously.
  const opening=document.getElementById('opening');
  if(opening){
    opening.textContent='还没打开，点圆箭头再试';
    opening.className='interrupted';
  }
  const sw=navigator.serviceWorker;
  let current={phase:'loading',percent:0},reg,watched,ticket=0;
  function report(phase,percent=current.percent){
    percent=phase==='ready'?100:Math.min(99,Math.max(0,Math.floor(percent)));
    if(phase===current.phase&&percent===current.percent)return;
    current={phase,percent};
    window.dispatchEvent(new Event('offlinechange'));
  }
  function fail(){++ticket;report('error')}
  function retry(){
    if(current.phase==='refresh'){location.reload();return}
    if(current.phase!=='unsupported')return start();
  }
  window.Offline=Object.freeze({state:()=>({...current}),retry});
  if(!sw||!window.isSecureContext||!('caches' in window)||!window.crypto?.subtle){
    report('unsupported');return;
  }

  // Only the active controller can certify its cache. An installing worker's
  // progress or the previous service worker's ready promise is insufficient.
  function inspect(){
    if(!reg)return;
    const check=++ticket;
    const worker=reg.installing||reg.waiting||reg.active;
    if(!worker||worker.state==='redundant'){fail();return}
    if(worker!==watched){
      watched=worker;
      report('loading',0);
      worker.addEventListener('statechange',()=>{
        if(watched!==worker)return;
        if(worker.state==='activated')inspect();
        if(worker.state==='redundant')fail();
      });
    }
    if(worker.state!=='activated')return;
    const controller=sw.controller,ch=new MessageChannel();
    const timer=setTimeout(()=>{
      ch.port1.close();
      if(check===ticket)fail();
    },120000);
    ch.port1.onmessage=({data})=>{
      clearTimeout(timer);ch.port1.close();
      if(check!==ticket)return;
      if(reg.installing||reg.waiting||controller!==sw.controller||worker!==reg.active){inspect();return}
      if(!data?.complete){fail();return}
      report(worker===sw.controller&&data.release===RELEASE?'ready':'refresh',99);
    };
    try{worker.postMessage({type:'life100-check'},[ch.port2])}
    catch{clearTimeout(timer);ch.port1.close();fail()}
  }
  function changed(){if(this===reg)inspect()}
  async function start(){
    const attempt=++ticket;
    report('loading',0);
    try{
      const existing=await sw.getRegistration('./');
      const entry=new URL('./sw.js',location.href).href;
      const theirs=existing?.installing||existing?.waiting||existing?.active;
      const reuse=theirs?.scriptURL===entry;
      const next=reuse?existing:await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
      if(attempt!==ticket)return;
      if(reg!==next){
        reg?.removeEventListener('updatefound',changed);
        reg=next;
        reg.addEventListener('updatefound',changed);
      }
      if(reuse&&reg.active&&!reg.installing&&!reg.waiting&&navigator.onLine){
        // Wi-Fi may be connected without a route to the server.
        try{await reg.update()}catch{if(!sw.controller)throw Error('no controller')}
      }
      if(attempt===ticket)inspect();
    }catch{if(attempt===ticket)fail()}
  }
  sw.addEventListener('controllerchange',inspect);
  sw.addEventListener('message',({source,data})=>{
    if(data?.type!=='life100-progress'||source!==watched)return;
    if(data.failure){fail();return}
    if(data.finished){
      if(source===sw.controller&&source.state==='activated')inspect();
      return;
    }
    report('loading',current.phase==='loading'?Math.max(current.percent,data.percent):data.percent);
  });
  window.addEventListener('online',()=>{if(current.phase==='error'||current.phase==='ready')retry()});
  window.addEventListener('pageshow',e=>{if(e.persisted)inspect()});
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&current.phase==='ready')inspect();
  });
  start();
})();
