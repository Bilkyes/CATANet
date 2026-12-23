'use strict';
// Navigation and large image comparison

function menu(open){
 $('nav').classList.toggle('open',open);
 $('navToggle').setAttribute('aria-expanded',String(open));
 $('navToggle').setAttribute('aria-label',open?'Close navigation':'Open navigation')
}
$('navToggle').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#navToggle'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){menu(false);$('navToggle').focus()}});
addEventListener('resize',()=>{if(innerWidth>960)menu(false);scrolled()});
let sweeping=0;
function pauseSweep(){
 cancelAnimationFrame(sweeping);sweeping=0;
 $('scan').setAttribute('aria-pressed','false');$('scan').lastElementChild.textContent='Auto slide'
}
function sweep(){
 if(sweeping){pauseSweep();return}
 const t0=performance.now(),phase=Math.asin(Math.min(1,Math.max(-1,(Number($('split').value)-50)/43)));
 const tick=t=>{
  $('split').value=50+43*Math.sin(phase+(t-t0)*Math.PI/3450);cut();
  sweeping=requestAnimationFrame(tick)
 };
 $('scan').setAttribute('aria-pressed','true');$('scan').lastElementChild.textContent='Pause';
 sweeping=requestAnimationFrame(tick)
}
$('scan').onclick=sweep;
for(const name of ['pointerdown','input','keydown'])$('split').addEventListener(name,pauseSweep);

const panel=$('theater');
$('expand').onclick=()=>{
 $('stageSlot').append($('lab'));panel.showModal();$('exitLarge').focus({preventScroll:true});
};
$('exitLarge').onclick=()=>panel.close();
panel.onclose=()=>{pauseSweep();$('labSlot').append($('lab'));$('expand').focus({preventScroll:true})};
panel.onclick=e=>{if(e.target===panel)panel.close()};
panel.onkeydown=e=>{
 if(e.target.matches('input,select'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();const keys=Object.keys(names);
  scene=keys[(keys.indexOf(scene)+(e.key==='ArrowRight'?1:4))%5];show()
 }
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseSweep();if(loop)stop()}});
new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&!panel.open)pauseSweep()}).observe($('comp'));
new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&loop)stop()}).observe($('method'));
// Each entry restores the exact experimental conditions, including the source image.
function go(id){$(id).scrollIntoView({block:'start'})}
$('fact1').onclick=()=>{ds=4;$('baseline').children[0].click();go('data')};
$('fact2').onclick=()=>{
 ts='brick';mult=4;px=52.5/108;py=34.5/72;
 $('layer').value=1;group();$('modes').children[2].click();go('tokens')
};
$('fact3').onclick=()=>{
 scene='brick';scale=3;zoomed=false;$('base').value='raster';
 $('split').value=46;pauseSweep();show();
 ds=3;$('baseline').children[1].click();
 pin(true);moveLens(36,252);go('detail')
};
// Select a stage to inspect the real implementation. Schematic icons depict operations.
const pipeline=[
 ['Input','3 × 3 Conv','From RGB to features','A 3 × 3 convolution maps the low-resolution RGB image to 40 features at each position. The image grid retains its original dimensions.','M3 6h15v14H3zM6 3h15v14M3 15l5-5 4 5 2-2 4 4'],
 ['Aggregation','TAB','Matching distant textures','Each token selects a center by cosine similarity. After sorting, IASA reads two consecutive subgroups while IRCA reads all centers. The block adds the two outputs, restores spatial order and applies a projection and a 1 × 1 convolution.','M4 3h5v5H4zM15 16h5v5h-5zM4 16h5v5H4zM15 3h5v5h-5zM6.5 8v8m11-8v8M9 12h6'],
 ['Local attention','LRSA + Conv','Local context','Overlapping windows capture nearby structure. Window widths cycle through 16, 20, 24 and 28 twice. Each residual group ends with a 3 × 3 convolution and adds its input back.','M3 3h18v18H3zM3 9h18M3 15h18M9 3v18m6-18v18M9 9l6 6M15 9l-6 6'],
 ['Upsampling','PixelShuffle','From channels to pixels','The network adds shallow and deep features. A convolution and PixelShuffle rearrange channels into pixels. The ×2 and ×3 models use one upsampling step. The ×4 model uses two successive ×2 steps.','M2 13h9v9H2zM14 2h8v8h-8zM2 10V2h8M14 22h8v-8M6 6l6 6'],
 ['Output','RGB Output','Adding the residual','The implementation adds the predicted residual to a bilinearly upsampled input. The paper calls this upsampling step Fᵤₚ. We use bicubic interpolation separately as a comparison baseline.','M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0M8 12h8m-4-4v8']
];
function chooseStage(i){
 const current=pipeline[i];
 [...$('pipeline').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('stageCode').textContent='0'+(i+1)+'   /   '+current[1];
 $('stageTitle').textContent=current[2];$('stageBody').textContent=current[3];
}
pipeline.forEach(([label,technical,title,description,path],i)=>{
 const b=document.createElement('button');
 b.innerHTML='<svg width="31" height="31" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg><span>'+label+'<small>'+technical+'</small></span>';
 b.onclick=()=>chooseStage(i);$('pipeline').append(b)
});chooseStage(1);
[...$('steps').children].forEach((button,i)=>button.addEventListener('click',()=>chooseStage(i===3?2:1)));
$('diagram').addEventListener('click',()=>{if(loop)stop()});
// At a fixed input position, recompute the fraction of same-centre keys in reach.
// Each layer uses its own centre assignments and permutation, never a shared label ID.
let sampleKey='',cached=[],lastQuery=-1;
function getLayers(){
 const id=ts+'-'+mult;
 if(sampleKey===id)return;
 sampleKey=id;lastQuery=-1;
 cached=Array.from({length:8},(_,i)=>{
  const key=id+'-g'+i,labels=Uint8Array.from(atob(groupData[key]),c=>c.charCodeAt(0));
  const bytes=atob(permData[key]),order=new Uint16Array(labels.length),inverse=new Uint16Array(labels.length),counts=new Uint32Array(256);
  for(let j=0;j<labels.length;j++){
   order[j]=bytes.charCodeAt(j*2)+256*bytes.charCodeAt(j*2+1);
   inverse[order[j]]=j;counts[labels[j]]++
  }
  return {labels,order,inverse,counts}
 })
}
function layerProportion(q,i){
 const {labels,order,inverse,counts}=cached[i],size=[256,128,64,32][i%4],n=order.length;
 const start=Math.floor(inverse[q]/size)*size,matching=new Set(),label=labels[q];
 for(let j=start;j<start+2*size;j++){
  const pixel=order[j<n?j:2*n-1-j];if(labels[pixel]===label)matching.add(pixel)
 }
 return {both:matching.size,total:counts[label],pct:100*matching.size/counts[label]}
}
for(let i=0;i<8;i++){
 const b=document.createElement('button');
 b.innerHTML='<strong></strong><span><i></i></span><small>L'+(i+1)+'</small>';
 b.onclick=()=>{$('layer').value=i+1;group()};$('layerChart').append(b)
}
onPaint=(q,k)=>{
 getLayers();
 const z=k%4;
 $('liveSizes').innerHTML=['RG '+(k+1),'Centers '+[16,32,64,128][z],'Block size '+[256,128,64,32][z],'Key slots '+[512,256,128,64][z],'Window '+[16,20,24,28][z]+' × '+[16,20,24,28][z]].map(t=>'<span>'+t+'</span>').join('');
 Array.from($('layerChart').children).forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(i===k));
  if(q===lastQuery)return;
  const v=layerProportion(q,i),val=v.pct.toFixed(1)+'%';
  b.firstElementChild.textContent=val;
  b.querySelector('i').style.height=v.pct+'%';
  b.title='Layer '+(i+1)+' · '+v.both+' / '+v.total+' same-group tokens visible';
  b.setAttribute('aria-label',b.title+', or '+val)
 });
 lastQuery=q
};
if(raw)paint();
// Chapters are synchronised to the four 108-frame segments, at 18 fps.
const film=$('movie');
const segments=[['Cat','Fine fur'],['Coffee','Rim highlights'],['Brick','Mortar lines'],['Grass','Thin blades']];
segments.forEach(([title,note],i)=>{
 const b=document.createElement('button');
 b.innerHTML='<small>00:'+String(i*6).padStart(2,'0')+'</small><b>'+title+'</b><span>'+note+'</span><i>▶</i>';
 b.onclick=()=>{film.currentTime=6*i;film.play().catch(()=>{film.focus()});markTime()};$('chapters').append(b)
});
function markTime(){
 const active=Math.min(3,Math.floor(film.currentTime/6));
 Array.from($('chapters').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))
}
film.addEventListener('timeupdate',markTime);markTime();
$('copyBib').onclick=async()=>{
 const s=$('bib').textContent;
 let copied=false;
 try{await navigator.clipboard.writeText(s);copied=true}catch{
  const selection=getSelection();selection.removeAllRanges();selection.selectAllChildren($('bib'));
  try{copied=document.execCommand('copy')}catch{}
  if(copied)selection.removeAllRanges()
 }
 $('copyBib').textContent=copied?'Copied':'Press Ctrl+C';
 setTimeout(()=>{$('copyBib').textContent='Copy BibTeX'},2600)
};
