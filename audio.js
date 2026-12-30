/* Only load course packs. Text and photos never become URLs. */
(() => {
'use strict';
let ac,token=0,playing=[],activeButton=null,slow=false,finishing=null;
let resumeCue=null;
const cache=new Map();
function unlock(){
  try{
    const AudioEngine=window.AudioContext||window.webkitAudioContext;
    if(!ac||ac.state==='closed'){
      ac=new AudioEngine();
      const empty=ac.createBufferSource();
      empty.buffer=ac.createBuffer(1,8,ac.sampleRate);
      empty.connect(ac.destination);empty.start();
    }
    if(ac.state!=='running')ac.resume().catch(()=>{});
    return ac;
  }catch{return null}
}
for(const e of ['pointerdown','touchend','keydown','click']){
  document.addEventListener(e,unlock,{capture:true,passive:true});
}
function stop(finished=false){
  token++;
  resumeCue=null;
  if(activeButton)activeButton.classList.remove('speaking');
  activeButton=null;
  for(const n of playing){
    n.onended=null;
    try{n.stop();n.disconnect()}catch{}
  }
  playing=[];
  const notify=finishing;finishing=null;
  if(notify)notify(finished);
}
function pack(file){
  if(!/^audio\/(?:tones|speech)\d{1,3}\.bin$/.test(file))throw Error('file');
  if(!cache.has(file)){
    const p=fetch('./'+file,{redirect:'error'}).then(r=>{
      if(!r.ok||r.redirected)throw Error('offline');
      return r.arrayBuffer();
    });
    p.catch(()=>{if(cache.get(file)===p)cache.delete(file)});
    cache.set(file,p);
  }
  const p=cache.get(file);
  cache.delete(file);cache.set(file,p);
  while(cache.size>5)cache.delete(cache.keys().next().value);
  return p;
}
async function clip(item){
  if(!item)throw Error('voice');
  let file,start,length,syllable=typeof item!=='string';
  if(syllable)({file,start,length}=item);
  else{
    const key=Course.tips[item]||item,entry=Course.speech[key];
    if(!entry)throw Error('missing');
    file='audio/speech'+String(entry[0]).padStart(2,'0')+'.bin';
    [,start,length]=entry;
  }
  const bytes=(await pack(file)).slice(start,start+length);
  if(bytes.byteLength!==length)throw Error('short');
  return bytes;
}
async function decode(item){
  if(item?.gap)return item;
  const bytes=await clip(item),syllable=typeof item!=='string';
  const buf=await new Promise((ok,bad)=>{
    ac.decodeAudioData(bytes,ok,bad)?.then?.(ok,bad);
  }).catch(()=>null);
  if(!buf)return null;
  let begin=0,end=buf.duration,peak=0;
  if(syllable){
    const samples=buf.getChannelData(0),rate=buf.sampleRate;
    for(const v of samples)peak=Math.max(peak,Math.abs(v));
    const cutoff=Math.min(.014,peak*.045);
    let a=0,b=samples.length-1;
    while(a<b&&Math.abs(samples[a])<=cutoff)a++;
    while(b>a&&Math.abs(samples[b])<=cutoff)b--;
    begin=Math.max(0,a/rate-.045);end=Math.min(end,b/rate+.065);
  }
  return {buf,begin,duration:end-begin,volume:syllable?Math.min(2.5,.77/Math.max(.35,peak)):1,syllable};
}
// Some in-app browsers can play MP3s but have no working AudioContext.
// Use the same local pack slices. Never send recognized text to a speech service.
async function playClips(items,ticket){
  const speaker=new Audio();
  let heard=false;
  for(const item of items){
    if(ticket!==token)return false;
    if(item?.gap){await new Promise(resolve=>setTimeout(resolve,item.gap));continue}
    const bytes=await clip(item);
    if(ticket!==token)return false;
    const url=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
    try{
      const done=await new Promise((resolve,reject)=>{
        finishing=resolve;
        speaker.onended=()=>resolve(true);
        speaker.onerror=reject;
        speaker.src=url;
        speaker.playbackRate=slow?.87:1;
        speaker.play().catch(reject);
      });
      if(!done||ticket!==token)return false;
      heard=true;
    }finally{
      if(ticket===token)finishing=null;
      speaker.onended=speaker.onerror=null;
      speaker.pause();speaker.removeAttribute('src');speaker.load();
      URL.revokeObjectURL(url);
    }
  }
  if(ticket!==token)return false;
  if(!heard)throw Error('empty');
  stop(true);
  return true;
}
async function say(input,button=null,resume=false){
  stop();
  const ticket=token;
  if(resume&&button?.id==='repeat')resumeCue=button;
  button?.classList.remove('hearAgain');
  try{
    if(document.hidden)return false;
    const context=unlock();
    activeButton=button;
    button?.classList.add('speaking');
    const items=Array.isArray(input)?input:[input];
    if(!context)return await playClips(items,ticket);
    const data=await Promise.all(items.map(decode));
    if(ticket!==token)return false;
    // Retry the entire utterance before starting any sound, even when
    // Web Audio is present but cannot decode a particular local clip.
    if(ac.state!=='running'||data.includes(null))return await playClips(items,ticket);
    let when=ac.currentTime+.018;
    for(const v of data){
      if(v.gap){when+=v.gap/1000;continue}
      const n=ac.createBufferSource(),gain=ac.createGain();
      n.buffer=v.buf;n.playbackRate.value=slow?.87:1;
      gain.gain.value=v.volume;
      n.connect(gain);gain.connect(ac.destination);
      n.start(when,v.begin,v.duration);
      playing.push(n);
      when+=v.duration/n.playbackRate.value+(v.syllable?(slow?.20:.08):.04);
    }
    if(!playing.length)throw Error('empty');
    return await new Promise(resolve=>{
      finishing=resolve;
      playing[playing.length-1].onended=()=>{if(ticket===token)stop(true)};
    });
  }catch{
    if(ticket===token){
      if(resumeCue?.isConnected)resumeCue.classList.add('hearAgain');
      stop();
      window.dispatchEvent(new Event('voiceerror'));
    }
    return false;
  }
}
// Only restart a gated teaching prompt. A stopped task, a new screen or a
// page exit cancels this. Never queue a photo, a word or an answer for replay.
document.addEventListener('visibilitychange',()=>{
  const button=resumeCue;
  if(document.hidden){
    stop();
    resumeCue=button;
  }else if(!activeButton){
    resumeCue=null;
    if(button?.isConnected)button.click();
  }
});
window.addEventListener('pagehide',()=>stop());
window.Voice=Object.freeze({say,stop:()=>stop(),slow:()=>slow,toggle:()=>{slow=!slow;return slow}});
})();
