'use strict';
// Published study. These scores never enter the course results array.
let bs=4,metric=0,benchIndex=4;
function bench(){
 const base=benchmarks[bs].SPIN,full=benchmarks[bs].CATANet;
 const fmt=v=>v.toFixed(metric?4:2),unit=metric?'':' dB';
 const diffs=datasets.map((_,i)=>Number(fmt(full.scores[i*2+metric]-base.scores[i*2+metric])));
 const max=metric?.009:.35;
 tabs('bScale',bs,n=>{bs=n;benchIndex=n===4?4:3;bench()});
 $('diffTitle').textContent=metric?'SSIM gain':'PSNR gain (dB)';
 $('benchBars').replaceChildren();
 datasets.forEach((d,i)=>{
  const button=document.createElement('button'),v=diffs[i];
  button.setAttribute('aria-pressed',i===benchIndex);
  button.innerHTML='<span>'+d+'</span><i><em style="width:'+100*v/max+'%"></em></i><b>'+(v>0?'+':'')+fmt(v)+'</b>';
  button.onclick=e=>{benchIndex=i;bench();if(!e.detail)$('benchBars').children[i].focus({preventScroll:true})};
  $('benchBars').append(button)
 });
 const at=benchIndex*2+metric;
 $('bName').textContent=datasets[benchIndex]+'   /   ×'+bs+'   /   '+(metric?'SSIM':'PSNR · dB');
 $('spinVal').textContent=fmt(base.scores[at]);$('cataVal').textContent=fmt(full.scores[at]);
 const delta=diffs[benchIndex];
 $('bNote').textContent=(delta?'CATANet leads by '+fmt(delta)+unit+'. ':'The reported scores are tied. ')+(metric?'SSIM measures similarity in luminance, contrast and structure.':'The largest gain is 0.33 dB on Urban100 ×3 and Manga109 ×4.');
 $('bParams').textContent='Parameters · SPIN '+base.params+'K / CATANet '+full.params+'K'
}
choose('bMetric',n=>{metric=n;bench()});bench();
// Attention uses one pre-recorded query per scene and scale, independent of free point selection.
let probeScene='brick',probeScale=4,probeLayer=0,head=0,heat=true,paintId=0;
let probeInfo=null;
const probeCanvas=$('weightMap'),pc=probeCanvas.getContext('2d');
for(const key in names)$('qScene').add(new Option(names[key],key));
$('qScene').value=probeScene;
$('qScene').onchange=()=>{probeScene=$('qScene').value;inspectWeights()};
function meanHead(arr){return head?arr[head-1]:arr[0].map((_,j)=>arr.reduce((sum,row)=>sum+row[j],0)/arr.length)}
function pct(v){return (v*100).toFixed(2)+'%'}
function crossMark(x,y,color,r){
 pc.beginPath();pc.arc(x,y,r,0,Math.PI*2);
 pc.lineWidth=6;pc.strokeStyle='#09231fd9';pc.stroke();pc.strokeStyle=color;pc.lineWidth=3;pc.stroke()
}
// The cursor reads a key for the fixed query. It never changes the selected query.
function readWeight(x,y){
 const q=probeInfo;if(!q)return;
 q.x=Math.min(q.w-1,Math.max(0,x));q.y=Math.min(q.h-1,Math.max(0,y));
 const j=q.record.ids.indexOf(q.y*q.w+q.x);
 const val=j<0?'Outside this query’s key window':('Weight '+(q.local[j]>0&&q.local[j]<.000001?'below 0.0001%':(q.local[j]*100).toFixed(4)+'%'));
 $('weightRead').textContent='Key ('+q.x+', '+q.y+')  ·  '+val
}
function pointKey(e){
 const r=probeCanvas.getBoundingClientRect();
 readWeight(Math.floor(probeInfo.w*(e.clientX-r.left)/r.width),Math.floor(probeInfo.h*(e.clientY-r.top)/r.height))
}
probeCanvas.onpointerdown=pointKey;
probeCanvas.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)pointKey(e)};
probeCanvas.onpointerleave=e=>{if(e.pointerType==='mouse')readWeight(probeInfo.tx,probeInfo.ty)};
probeCanvas.onkeydown=e=>arrow(e,(dx,dy)=>readWeight(probeInfo.x+dx,probeInfo.y+dy));
function inspectWeights(){
 const time=++paintId,prefix=probeScene+'-'+probeScale;
 const record=traces[prefix][probeLayer],local=meanHead(record.pixel),global=meanHead(record.center);
 const [x,y]=anchorXY[probeScene].map(n=>Math.floor(n/probeScale)),w=432/probeScale;
 const peak=Math.max(...local),top=record.ids[local.indexOf(peak)],tx=top%w,ty=Math.floor(top/w);
 probeInfo={w,h:288/probeScale,record,local,tx,ty,x:tx,y:ty};
 readWeight(tx,ty);
 $('queryHint').textContent='Query ('+x+', '+y+')';
 $('centerHint').textContent='Top 5 of '+global.length+' centers';
 $('qPeak').textContent='Peak '+pct(peak);
 $('switchHeat').textContent=heat?'Show input':'Show weights';
 $('switchHeat').setAttribute('aria-pressed',heat);
 $('weightMap').setAttribute('aria-label',names[probeScene]+' query '+x+','+y+', highest-weight key '+tx+','+ty+'. ');
 const ranks=global.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v).slice(0,5);
 $('centerList').innerHTML=ranks.map(item=>'<div><span>Center '+(item.i+1)+'</span><i><em style="width:'+item.v*100+'%"></em></i><b>'+pct(item.v)+'</b></div>').join('');
 $('weightTake').innerHTML='Among '+record.ids.length+' visible keys, <b>('+tx+', '+ty+')</b> has the largest weight at '+pct(peak)+'. Center '+(ranks[0].i+1)+' leads the other branch at '+pct(ranks[0].v)+'. Each branch normalizes its weights separately.';
 tabs('qScale',probeScale,n=>{probeScale=n;inspectWeights()});
 Array.from($('qLayers').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===probeLayer));
 const photo=new Image();photo.onload=()=>{
  if(time!==paintId)return;
  pc.imageSmoothingEnabled=true;pc.drawImage(photo,0,0,864,576);
  if(heat){
   pc.fillStyle='rgba(2,24,26,.69)';pc.fillRect(0,0,864,576);
   const step=probeScale*2;
   record.ids.forEach((id,j)=>{
    const t=Math.sqrt(local[j]/peak);
    const red=25+230*t,green=125+117*t,blue=162-73*t;
    pc.fillStyle='rgba('+red+','+green+','+blue+','+(.22+.78*t)+')';
    pc.fillRect((id%w)*step,Math.floor(id/w)*step,step,step)
   });
   crossMark((tx+.5)*step,(ty+.5)*step,'#ffda54',15)
  }
  crossMark((x+.5)*probeScale*2,(y+.5)*probeScale*2,'white',10)
 };photo.src=png(prefix+'-lr')
}
for(let i=0;i<8;i++){
 const b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0');
 b.setAttribute('aria-label','Residual group '+(i+1)+' ');b.onclick=()=>{probeLayer=i;inspectWeights()};$('qLayers').append(b)
}
choose('heads',i=>{head=i;inspectWeights()});$('heads').children[0].click();
$('switchHeat').onclick=()=>{heat=!heat;inspectWeights()};
$('jumpQuery').onclick=()=>{
 ts=probeScene;mult=probeScale;const [x,y]=anchorXY[ts];
 px=(Math.floor(x/mult)+.5)*mult/432;py=(Math.floor(y/mult)+.5)*mult/288;
 $('layer').value=probeLayer+1;group();$('modes').children[1].click();go('tokens')
};
const topHeader=document.querySelector('header');
function tintHeader(){topHeader.classList.toggle('inkHeader',scrollY<Math.max(20,$('cover').offsetHeight-12)&&!!$('cover').getClientRects().length)}
addEventListener('scroll',tintHeader,{passive:true});addEventListener('resize',tintHeader);tintHeader();
