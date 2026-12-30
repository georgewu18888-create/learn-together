/* On-device PP-OCRv4. Only this worker sees the resized pixels; messages contain
   buffers, never URLs. One WASM thread keeps it usable without cross-origin isolation. */
'use strict';
importScripts('./engine/ort.wasm.min.js');
ort.env.wasm.numThreads=1;
ort.env.wasm.simd=true;
ort.env.wasm.proxy=false;
ort.env.wasm.wasmPaths=new URL('./engine/',self.location.href).href;
ort.env.logLevel='error';
let initializing,det,rec,keys;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
async function openModel(name){
 const response=await fetch('./engine/'+name+'.onnx');
 if(!response.ok)throw Error('model');
 return ort.InferenceSession.create(new Uint8Array(await response.arrayBuffer()),{
   executionProviders:['wasm'],graphOptimizationLevel:'all',
   enableCpuMemArena:false,enableMemPattern:false,
 });
}
async function boot(){
 keys=await (await fetch('./engine/alphabet.json')).json();
 if(keys.length!==6625)throw Error('alphabet');
 det=await openModel('det');
 rec=await openModel('rec');
}
async function infer(session,t,w,h){
 const feed=new ort.Tensor('float32',t,[1,3,h,w]);
 const y=await session.run({[session.inputNames[0]]:feed});
 return y[session.outputNames[0]];
}
// Sample an oriented rectangle using bilinear interpolation. PP-OCR expects BGR.
function pixels(src,rect,w,h,pad,detMode=false){
 const {width:W,height:H,data:d}=src,plane=pad*h;
 const output=new Float32Array(plane*3);
 const ax=Math.cos(rect.a),ay=Math.sin(rect.a);
 const sx=rect.w/w,sy=rect.h/h,dx=ax*sx,dy=ay*sx;
 const bias=detMode?[.485,.456,.406]:[.5,.5,.5],sd=detMode?[.229,.224,.225]:[.5,.5,.5];
 for(let j=0;j<h;j++){
   const v=(j+.5)*sy-rect.h/2;
   let x=rect.x+ax*(.5*sx-rect.w/2)-ay*v-.5;
   let y=rect.y+ay*(.5*sx-rect.w/2)+ax*v-.5;
   for(let i=0,k=j*pad;i<w;i++,k++,x+=dx,y+=dy){
     const X=clamp(x,0,W-1.001),Y=clamp(y,0,H-1.001),u=X|0,m=Y|0;
     const s=X-u,r=Y-m,p=(m*W+u)*4,q=p+W*4;
     for(let c=0;c<3;c++){
       const channel=2-c;
       const top=d[p+channel]+(d[p+channel+4]-d[p+channel])*s;
       const bot=d[q+channel]+(d[q+channel+4]-d[q+channel])*s;
       output[c*plane+k]=((top+(bot-top)*r)/255-bias[c])/sd[c];
     }
   }
 }
 return output;
}
// Segment high-probability "ink" into lines. Estimate baseline from the principal
// direction, then restore the border removed by DB's shrink transform.
function regions(scores,w,h,W,H){
 const on=new Uint8Array(w*h),queue=new Int32Array(w*h),boxes=[];
 for(let i=0;i<on.length;i++)on[i]=scores[i]>.28;
 for(let i=0;i<on.length;i++){
   if(!on[i])continue;
   let n=1,sum=0,X=0,Y=0,XX=0,XY=0,YY=0;
   on[i]=0;queue[0]=i;
   for(let j=0;j<n;j++){
     const u=queue[j],x=u%w,y=(u/w)|0;
     X+=x;Y+=y;XX+=x*x;XY+=x*y;YY+=y*y;sum+=scores[u];
     for(let row=Math.max(0,y-1);row<=Math.min(h-1,y+1);row++){
       for(let l=Math.max(0,x-1)+row*w,end=Math.min(w-1,x+1)+row*w;l<=end;l++){
         if(on[l]){queue[n++]=l;on[l]=0}
       }
     }
   }
   if(n<14||sum/n<.48)continue;
   const vx=XX-X*X/n,vy=YY-Y*Y/n,cov=XY-X*Y/n;
   let a=.5*Math.atan2(2*cov,vx-vy);
   const shape=Math.sqrt((vx-vy)**2+4*cov*cov)/(vx+vy+.01);
   // Use a vertical frame for a column of upright glyphs, not a sideways row.
   if(Math.abs(a)>1.19)a-=Math.sign(a)*Math.PI/2;
   if(shape<.53||Math.abs(a)<.022)a=0;
   const c=Math.cos(a),s=Math.sin(a);
   let xl=Infinity,yl=Infinity,xh=-Infinity,yh=-Infinity;
   for(let j=0;j<n;j++){
     const p=queue[j],x=p%w,y=(p/w)|0,tx=x*c+y*s,ty=-x*s+y*c;
     xl=Math.min(xl,tx);xh=Math.max(xh,tx);yl=Math.min(yl,ty);yh=Math.max(yh,ty);
   }
   const dw=xh-xl+1,dh=yh-yl+1;
   if(Math.min(dw,dh)<3||n/(dw*dh)<.19)continue;
   const x=(xl+xh)/2,y=(yl+yh)/2;
   const margin=1.62*dw*dh/(dw+dh);
   const sx=W/w,sy=H/h;
   const box={x:(x*c-y*s+.5)*sx,y:(x*s+y*c+.5)*sy,
      w:(dw+margin)*sx,h:(dh+margin)*sy,a:Math.atan2(s*sy,c*sx),det:sum/n,area:n};
   if(box.h>=9&&box.w>=7)boxes.push(box);
 }
 // A cropped list could leave a small warning or private label off the check.
 if(boxes.length>22)return [];
 return boxes.sort((a,b)=>Math.abs(a.y-b.y)<Math.min(a.h,b.h)*.42?a.x-b.x:a.y-b.y);
}
async function detect(src){
 const M=Math.max(src.width,src.height),scale=Math.min(1.8,736/M);
 const rnd=x=>Math.max(32,32*Math.round(x*scale/32));
 const w=rnd(src.width),h=rnd(src.height);
 const buf=pixels(src,{x:src.width/2,y:src.height/2,w:src.width,h:src.height,a:0},w,h,w,true);
 const pred=await infer(det,buf,w,h);
 const boxes=regions(pred.data,pred.dims.at(-1),pred.dims.at(-2),src.width,src.height);
 pred.dispose?.();return boxes;
}
// Reflections can hide a whole character without lowering the confidence
// of the remaining letters. Check for a wide blown-out band *inside* the line.
function whiteGap(image,w,stride){
 let run=0,ink=false,space=null;
 for(let x=0;x<w;x++){
    let bright=true;
    for(let y=7;y<42&&bright;y+=3){
      const p=y*stride+x,plane=stride*48;
      bright=Math.min(image[p],image[p+plane],image[p+plane*2])>.91;
    }
    if(bright){run++;continue}
    if(ink&&run>=26){
      if(space!==null||run>61)return -1;
      space=(x-run/2)/48;
    }
    ink=true;run=0;
 }
 return space;
}
// Pack a column of upright glyphs into one horizontal row. The recognizer
// keeps its word context and runs once per layout, rather than once per glyph.
function packColumn(src,b,n,stride){
 const h=b.h/n,image=new Float32Array(stride*48*3);
 for(let j=0;j<n;j++){
   const offset=h*(j+.5)-b.h/2;
   const cell={...b,h,x:b.x-Math.sin(b.a)*offset,y:b.y+Math.cos(b.a)*offset};
   const square=pixels(src,cell,48,48,48);
   for(let row=0;row<48*3;row++)image.set(square.subarray(row*48,row*48+48),row*stride+j*48);
 }
 return image;
}
async function readLine(src,b,nCells=0){
 const w=nCells*48||clamp(Math.ceil(48*b.w/b.h),16,1088);
 const stride=Math.max(320,Math.ceil(w/32)*32);
 const image=nCells?packColumn(src,b,nCells,stride):pixels(src,b,w,48,stride);
 const pred=await infer(rec,image,stride,48);
 const logits=pred.data,n=pred.dims.at(-1);
 if(n!==keys.length){pred.dispose?.();throw Error('alphabet')}
 let last=0,text='',confidence=[],previous=0,gap=false,blank=whiteGap(image,w,stride),comma=false;
 const step=stride/(logits.length/n)/48;
 for(let start=0;start<logits.length;start+=n){
    let best=0;
    for(let k=1;k<n;k++)if(logits[start+k]>logits[start+best])best=k;
    if(best>0&&best!==last&&keys[best]!==' '){
      // A missing glyph can leave a wide time gap even when its neighbours score 99%.
      const pos=start/n*step;
      if(pos-previous>1.45)gap=true;
      if(/[，,：:]/.test(keys[best])&&blank>0&&Math.abs(blank-pos)<.66)comma=true;
      previous=pos;
      text+=keys[best];confidence.push(logits[start+best]);
    }
    last=best;
 }
 pred.dispose?.();
 const score=confidence.reduce((s,x)=>s+x,0)/(confidence.length||1);
 gap=gap||w/48-previous>1.5;
 return {...b,text,score,confidence,gap:gap||blank!==null,commaOnly:comma&&!gap};
}
async function readColumn(src,b){
 const ratio=b.h/b.w;
 if(ratio>11)return null;
 // The detector adds side margins, so counting square cells by rounding
 // the height/width ratio alone often drops one character.
 const first=clamp(Math.round(ratio*1.1),2,10);
 for(const n of [first,first-1,first+1]){
    if(n<2||n>10||ratio/n<.66||ratio/n>1.35)continue;
    const t=await readLine(src,b,n);
    const score=Math.min(...t.confidence);
    if(t.confidence.length===n&&score>=.95&&!t.gap)return {...t,score};
 }
 return null;
}
// A reflection may erase the first or last glyph entirely. Look for a
// saturated strip just beyond the detected line on a darker background.
function washedEdge(src,t){
 if(t.h>t.w*1.55)return false;
 const dx=Math.cos(t.a),dy=Math.sin(t.a);
 for(const sign of [-1,1]){
    const at=offset=>{
       const d=sign*(t.w*.5+t.h*offset);
       return pixels(src,{x:t.x+d*dx,y:t.y+d*dy,w:t.h*.46,h:t.h*.55,a:t.a},6,5,6);
    };
    // Tight line boxes can still include the edge of a stroke in the
    // innermost sample. Probe more than one position across a glyph.
    if([.36,.56,.78].some(d=>at(d).every(x=>x>.976))&&
       [1.65,2].some(d=>at(d).every(x=>x<.976)))return true;
 }
 return false;
}
function uncertain(src,t,lines,layoutOnly=false){
 const c=Math.abs(Math.cos(t.a)),s=Math.abs(Math.sin(t.a));
 const dx=(t.w*c+t.h*s)/2,dy=(t.w*s+t.h*c)/2;
 // Do not treat a cropped prefix or a broken number as a complete label.
 if(Math.min(t.x-dx,src.width-t.x-dx,t.y-dy,src.height-t.y-dy)<.11*Math.min(t.w,t.h))return true;
 if(t.gap||washedEdge(src,t)||t.det<.6)return true;
 if(!layoutOnly&&(t.score<.9||t.confidence.some(x=>x<.72)))return true;
 // One small box may be an icon; there is no neighbouring language context.
 if(t.confidence.length===1&&(t.det<.975||t.score<.98))return true;
 return lines.some(b=>{
    if(b===t)return false;
    const h=Math.max(t.h,b.h);
    if(Math.abs(t.y-b.y)>.45*h||Math.min(t.h,b.h)<.65*h)return false;
    const left=t.x<b.x?t:b,right=t.x<b.x?b:t;
    const start=left.x+left.w*.5,gap=right.x-right.w*.5-start;
    // Strongly overlapping fragments can belong to one broken instruction.
    // Do not read either fragment as a standalone label.
    if(gap<-.15*h)return true;
    if(gap>2*h||gap<0)return false;
    if(/^[.,。，、:：]/.test(right.text))return true;
    // A wider reflection may split one sign into two plausible fragments.
    if(gap<.35*h)return false;
    const strip={x:start+gap*.5,y:(t.y+b.y)*.5,w:gap*.8,h:h*.6,a:0};
    if(!pixels(src,strip,8,5,8).every(x=>x>.95))return false;
    // A white phone screen also has white gutters. Check its background.
    const side={x:left.x,y:left.y+.64*left.h,w:left.w*.65,h:.08*left.h,a:0};
    return /^[0-9]/.test(right.text)||pixels(src,side,6,2,6).some(x=>x<=.95);
 });
}
async function scan(src){
 const lines=await detect(src);
 const readable=[];
 let incomplete=false;
 // Only two reviewed confusions have a side-by-side visual check. Any other
 // disagreement, or a second ambiguous glyph, still requires a retake.
 const sale=/^(今日|今天|今日已|本品已)?售[罄馨]$/;
 const bus=/^[未末]班车[一-鿿]{0,6}$/;
 const shapePair=(a,b)=>sale.test(a)&&sale.test(b)&&a.slice(0,-1)===b.slice(0,-1)||
   bus.test(a)&&bus.test(b)&&a.slice(1)===b.slice(1);
 for(let i=0;i<lines.length;i++){
   let b=lines[i];
   if(b.h>b.w*1.55){
     const column=await readColumn(src,b);
     if(column)readable.push(column);else incomplete=true;
   }else{
     let t=await readLine(src,b);
     if(t.score<.85){
       const smaller=await readLine(src,{...b,w:b.w*.94,h:b.h*.86});
       if(smaller.text!==t.text){
         if(!shapePair(t.text,smaller.text))incomplete=true;
       }else if(smaller.score>t.score&&!smaller.gap){
         // Preserve the original boundaries and any original gap evidence.
         t.score=smaller.score;t.confidence=smaller.confidence;
       }
     }
     // Never substitute a different word. Only send a corroboration flag
     // for identical ordinary labels, checked again by the reviewed lexicon.
     if(lines.length===1&&t.score>=.87&&t.det>=.88&&/^[一-鿿]{2,16}$/.test(t.text)&&
        !t.gap&&t.confidence.some(c=>c<.72)){
       const tests=[];
       for(const scale of [1.11,1.17]){
         const alt=await readLine(src,{...b,w:b.w*(scale===1.11?1.02:1),h:b.h*scale});
         if(alt.text!==t.text){
           if(!shapePair(t.text,alt.text))incomplete=true;
           break;
         }
         if(alt.score<.96||alt.confidence.some(c=>c<.86)||alt.gap)break;
         tests.push(alt);
       }
       t.repeated=tests.length===2;
     }
     // Even a weak row may contain a dose, negation, private label or code.
     if(t.text.trim())readable.push(t);else incomplete=true;
   }
   if(lines.length>2)postMessage({kind:'progress',n:i+1,total:lines.length});
 }
 return readable.map(t=>({
   text:t.text,score:t.score,weak:incomplete||uncertain(src,t,readable),
   stable:!incomplete&&readable.length===1&&!!(t.repeated||t.commaOnly&&t.score>=.97&&t.confidence.every(c=>c>=.84))&&
     !uncertain(src,{...t,gap:false},[],true),
   shapeCheck:!incomplete&&readable.length===1&&(
     sale.test(t.text)&&t.confidence.slice(0,-1).every(x=>x>=.75)||
     bus.test(t.text)&&t.confidence.slice(1).every(x=>x>=.9))&&
     t.score>=.69&&Math.min(...t.confidence)>=.35&&t.det>=.88&&
     !uncertain(src,t,[],true),
   box:[t.x/src.width,t.y/src.height,t.w/src.width,t.h/src.height,t.a],
   min:Math.min(...t.confidence)
 }));
}
self.onmessage=async e=>{
 try{
   if(!initializing)initializing=boot().catch(err=>{initializing=null;throw err});
   await initializing;
   const {width,height,rgba}=e.data;
   if(!rgba){postMessage({kind:'ready'});return}
   if(width<3||height<3||width*height>4400000||rgba.byteLength!==width*height*4)throw Error('size');
   const payload={width,height,data:new Uint8ClampedArray(rgba)};
   const lines=await scan(payload);
   postMessage({kind:'result',lines});
 }catch(err){
   postMessage({kind:'error',error:String(err?.message||'offline').slice(0,120)});
 }
};
