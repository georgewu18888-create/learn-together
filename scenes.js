/* Illustrated practice screens. No answers, scores, media or data collection live here. */
(function(){
  'use strict';
  const paths = {
    app:'M3 6h7m5 0h6M3 12h11m5 0h2M3 18h3m5 0h10M15 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm4 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm-8 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
    strip:'M6 3h12v18H6zM10 6h4m-3 12h2',
    dialog:'M3 5h18v12H10l-5 4v-4H3zM12 8v3m0 2.5v.2',
    shelf:'M6 9 10 3m8 6-4-6M2 9h20l-3 11H5zM9 13v3m6-3v3',
    receipt:'M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6m-6 4h4',
    label:'M3 4h10l9 9-9 9-10-10zM10 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    sign:'M3 4h18v13H3zM8 17v4m8-4v4M7 9h10m-10 4h5',
    kiosk:'M3 3h18v14H3zM8 21h8m-4-4v4M9 10h6m-3-3v6',
    locker:'M3 3h18v18H3zM3 12h18M12 3v18M8.5 6.5v2m7-2v2m-7 7v2m7-2v2',
    queue:'M3 4h18v14H3zM8 21h8M6 8h4m-4 4h3m8-2h1m-4 0h.3',
    call:'M4 3h4l2 5-2 2c1.5 3 3 4.5 6 6l2-2 5 2v4C11 24 0 12 4 3Z',
    chat:'M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9l-6 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 9h8m-8 4h5',
    ticket:'M6 19v2m12-2v2M4 6q0-3 3-3h10q3 0 3 3v12H4zM4 7h16M4 13h16m-13 2.5h1m8 0h1',
    switch:'M12 2v10m-5.4-7a9 9 0 1 0 10.8 0',
    warning:'M12 3 1.8 21h20.4L12 3Zm0 6v5m0 3v.2',
    wrong:'m9 5-5 5 5 5M4 10h10a5 5 0 1 1 0 10h-3',
    focus:'M12 2v4m0 12v4M2 12h4m12 0h4m-3 0a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
    win:'m4 12 5 5L20 6',
    spoken:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12'
  };
  function node(tag,cls,txt){
    const el=document.createElement(tag);
    el.className=cls;
    if(txt!=null)el.textContent=txt;
    return el;
  }
  function icon(name){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class','sb-'+name+'-icon');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const p=document.createElementNS(svg.namespaceURI,'path');
    p.setAttribute('d',paths[name]);svg.append(p);return svg;
  }
  const twoPart={
    shelf:/^(.+?元)(.{1,3})$/,
    receipt:/^(.{2,}?)([零一二两三四五六七八九十百]+元)$/,
    queue:/^(.{1,4}号)(.{1,3})$/
  };
  function render(host,{kind,title,labels,variant=0,onPick}){
    if(!Object.prototype.hasOwnProperty.call(paths,kind))kind='app';
    const max=Math.max(...labels.map(x=>Array.from(x).length));
    const v=Math.abs(Math.trunc(variant))%4;
    const toolbar=kind==='strip'||kind==='call';
    // If just one label wraps, it stands out before the learner reads a word.
    const uniformRows=max<4||labels.every(x=>x.length===4);
    const cols=uniformRows&&((toolbar&&v!==1)||(kind==='switch'&&v===1)||(kind==='kiosk'&&v===3));
    const divided=twoPart[kind]&&labels.every(x=>twoPart[kind].test(x));
    // Alternatives are separate examples, never one medicine label or queue.
    const separate=kind==='queue'||kind==='ticket'||(kind==='receipt'&&!divided)||
      (kind==='label'&&labels.some(x=>/口服|外用|注射|条形码|冷藏|冷冻/.test(x)));
    const locker=kind==='kiosk'&&labels.some(x=>/取件|寄件|快递|物流/.test(x));
    const wrap=node('div','sceneBoard');
    wrap.dataset.kind=kind;
    wrap.dataset.v=String(v);
    wrap.classList.toggle('sb-cols',cols);
    wrap.classList.toggle('sb-separate',separate);
    wrap.classList.toggle('sb-split',!!divided);
    wrap.style.setProperty('--sb-length',Math.max(4,max));
    const panel=node('div','sb-panel'),header=node('div','sb-head');
    header.append(icon(locker?'locker':kind),node('span','sb-title',title));
    const choices=node('div','sb-choices');
    const buttons=labels.map((value,i)=>{
      const b=node('button','sb-option');
      b.type='button';b.setAttribute('aria-label',value);
      const txt=node('span','sb-text');
      if(divided){
        const [,prefix,tail]=value.match(twoPart[kind]);
        txt.append(node('span','sb-first',prefix),node('span','sb-last',tail));
      }else if(cols&&value.length===4){
        txt.append(node('span','sb-first',value.slice(0,2)),node('span','sb-last',value.slice(2)));
      }else txt.textContent=value;
      const mark=node('span','sb-state');
      mark.setAttribute('aria-hidden','true');
      for(const state of ['spoken','wrong','focus','win'])mark.append(icon(state));
      b.append(txt,mark);
      b.addEventListener('click',()=>onPick(i));
      choices.append(b);
      return b;
    });
    panel.append(header,choices);wrap.append(panel);host.replaceChildren(wrap);
    return buttons;
  }
  window.SceneBoard=Object.freeze({render});
})();
