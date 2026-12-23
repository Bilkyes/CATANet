'use strict';
const $=id=>document.getElementById(id), names={chelsea:'Cat',coffee:'Coffee',brick:'Brick',camera:'Camera',grass:'Grass'};
const focusNote={chelsea:'Cat · Look at the fine fur around the eye.',coffee:'Coffee · Follow the curve of the rim.',brick:'Brick · Compare the mortar lines.',camera:'Camera · Trace the tripod legs.',grass:'Grass · Look for individual blades.'};
const asset=key=>typeof embedded==='undefined'?key:embedded[key];
const png=k=>asset('media/'+k+'.png');
let scene='chelsea', scale=4, zoomed=false, ts='brick', mult=4, px=0.49, py=0.48, ds=4;
function tabs(id,num,change){
 const bar=$(id);bar.innerHTML='';
 [2,3,4].forEach(n=>{let b=document.createElement('button');b.textContent='×'+n;b.setAttribute('aria-pressed',n===num);b.onclick=e=>{change(n);if(!e.detail)bar.children[n-2].focus({preventScroll:true})};bar.appendChild(b)})
}
for(const key in names){
 let b=document.createElement('button');b.title=names[key];b.setAttribute('aria-label',names[key]);b.dataset.key=key;b.innerHTML='<img alt="'+names[key]+'" src="'+png(key)+'">';b.onclick=()=>{scene=key;show()};b.insertAdjacentHTML('beforeend','<span>'+names[key]+'</span>');$('scenes').appendChild(b);
 $('tscene').add(new Option(names[key],key))
}
let oldScene='';
function show(){
 if(oldScene!==scene){pin(false);[cx,cy]=anchors[scene];oldScene=scene}
 if(['bi','raster'].includes($('base').value))compareMode=$('base').value;
 lens();
 tabs('scales',scale,n=>{scale=n;show()});
 const p=scene+'-'+scale,base=$('base').value;
 $('shape').textContent=(432/scale)+' × '+(288/scale)+' → 432 × 288';
 $('before').src=png(base==='hr'?scene:p+'-'+base);$('after').src=png(p+'-sr');
 $('baselabel').textContent={bi:'Bicubic',raster:'Raster order',lr:'Low-res input',hr:'Reference'}[base];
 $('before').style.imageRendering=base==='lr'?'pixelated':'auto';
 for(const b of $('scenes').children)b.setAttribute('aria-pressed',b.dataset.key===scene);
 const r=results.find(r=>r.scale===scale&&r.scene===scene);
 $('finding').textContent=focusNote[scene].split(' · ')[1];
 $('currentLabel').textContent=names[scene];$('seq').textContent='0'+(1+Object.keys(names).indexOf(scene))+' / 05';
 const v=base==='raster'?r.order_gain:r.delta_db;$('gain').classList.toggle('minus',v<0);
 $('gain').textContent=base==='hr'?'PSNR  '+r.cat_psnr.toFixed(2)+' dB':base==='lr'?'Input  '+(432/scale)+' × '+(288/scale):(base==='raster'?'ΔPSNR  ':'ΔPSNR  ')+(v>0?'+':'')+v.toFixed(base==='raster'?3:2)+' dB';
 for(const im of [$('before'),$('after')]){

 im.style.objectFit='cover';im.style.width=zoomed?'200%':'100%';im.style.height=zoomed?'200%':'100%';im.style.left=zoomed?'-50%':'0';im.style.top=zoomed?'-50%':'0'}
 $('zoom').setAttribute('aria-label',zoomed?'Reset zoom':'Zoom into the center');$('zoom').textContent=zoomed?'Zoom out −':'Zoom in +';
 cut()
}
function cut(){
 let v=Number($('split').value);
 $('split').setAttribute('aria-valuetext','Left image '+Math.round(v)+'%');
 $('comp').style.setProperty('--cut',v+'%');
 $('before').style.clipPath='inset(0 '+(100-(zoomed?25+v/2:v))+'% 0 0)'
}
$('split').oninput=cut;$('base').onchange=show;$('zoom').onclick=()=>{zoomed=!zoomed;show()};
// Synchronized 72 x 72 detail comparison
let cx=180,cy=100, compareMode='bi';
const anchors={chelsea:[165,104],coffee:[262,106],brick:[237,142],camera:[186,84],grass:[220,130]};
// Decode the displayed PNGs from inline data. The file:// preview needs no server.
let pinned=false, patchStats=null,patchKey='',revision=0;
function pin(yes){
 pinned=yes;$('pin').setAttribute('aria-pressed',yes);$('pin').textContent=yes?'Unlock':'Lock crop';
 $('field').classList.toggle('pinned',yes)
}
$('pin').onclick=()=>pin(!pinned);
function localReadout(){
 if(!patchStats)return;
 const [base,full,d]=patchStats(cx,cy);
 $('localText').textContent=base.toFixed(2)+' → '+full.toFixed(2)+' dB';
 $('localGain').textContent=(d>0?'+':'')+d.toFixed(3)+' dB';
 $('localGain').classList.toggle('minus',d<0);
}
async function analyzePatch(prefix){
 const key=prefix+compareMode;if(key===patchKey)return;
 patchKey=key;patchStats=null;const version=++revision;
 $('best').disabled=$('worst').disabled=true;
 $('localText').textContent='Measuring…';$('localGain').textContent='';
 const factor=scale, keys=[scene,prefix+'-'+compareMode,prefix+'-sr'];
 try{
  const pics=await Promise.all(keys.map(k=>new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=png(k)})));
  if(version!==revision)return;
  const c=document.createElement('canvas');c.width=432;c.height=288;
  const context=c.getContext('2d',{willReadFrequently:true});
  const [ref,base,sr]=pics.map(im=>{context.drawImage(im,0,0);return context.getImageData(0,0,432,288).data});
  function error(img){
   // Summed-area table of squared BT.601 limited-range luma errors.
   const table=new Float64Array(433*289);
   for(let y=0;y<288;y++){let sum=0;
    for(let x=0;x<432;x++){
     const i=(y*432+x)*4,j=(y+1)*433+x+1;
     const e=(65.481*(img[i]-ref[i])+128.553*(img[i+1]-ref[i+1])+24.966*(img[i+2]-ref[i+2]))/255;
     sum+=e*e;table[j]=table[j-433]+sum;
    }
   }
   return table
  }
  const squares=[error(base),error(sr)];
  patchStats=(x,y)=>{
   const l=Math.max(x-36,factor),r=Math.min(x+36,432-factor),t=Math.max(y-36,factor)*433,b=Math.min(y+36,288-factor)*433;
   const [a,z]=squares.map(s=>10*Math.log10(65025*(r-l)*(b-t)/433/(s[b+r]-s[b+l]-s[t+r]+s[t+l])));
   return [a,z,z-a]
  };
  const candidates=[];
  for(let y=36;y<288;y+=72)for(let x=36;x<432;x+=72)candidates.push([x,y,patchStats(x,y)[2]]);
  candidates.sort((a,b)=>a[2]-b[2]);
  for(const [id,j] of [['worst',0],['best',23]]){
   $(id).disabled=false;$(id).onclick=()=>{pin(true);moveLens(...candidates[j])}
  }
  localReadout()
 }catch(err){if(version===revision){$('localText').textContent='Image unavailable. Choose another sample.';patchKey=''}}
}

for(let k in names)$('lensScene').add(new Option(names[k],k));
function moveLens(x,y){
 cx=Math.min(396,Math.max(36,Math.round(x)));cy=Math.min(252,Math.max(36,Math.round(y)));
 $('reticle').style.left=100*(cx-36)/432+'%';$('reticle').style.top=100*(cy-36)/288+'%';
 for(let k of ['cropA','cropB','cropC']){
  $(k).style.left=100*(36-cx)/72+'%';$(k).style.top=100*(36-cy)/72+'%'
 }
 localReadout();$('coord').textContent='x '+cx+'   /   y '+cy
}
function lens(){
 const f=scene+'-'+scale;
 $('lensScene').value=scene;$('lensMethod').value=compareMode;
 tabs('lensScale',scale,n=>{scale=n;show()});
 $('fieldImg').src=png(f+'-sr');$('cropA').src=png(f+'-'+compareMode);
 $('cropB').src=png(f+'-sr');$('cropC').src=png(scene);
 $('fieldName').textContent=names[scene]+'   ×'+scale;
 $('lensNote').textContent=focusNote[scene]+' All three crops share the same coordinates.';
 analyzePatch(f);moveLens(cx,cy)
}
$('lensMethod').onchange=()=>{compareMode=$('lensMethod').value;$('base').value=compareMode;show()};
$('lensScene').onchange=()=>{scene=$('lensScene').value;show()};
function probe(e){const rect=$('field').getBoundingClientRect();moveLens((e.clientX-rect.left)/rect.width*432,(e.clientY-rect.top)/rect.height*288)}
$('field').onpointermove=e=>{if((e.pointerType==='mouse'&&!pinned)||e.buttons)probe(e)};
$('field').onpointerdown=e=>{probe(e);pin(true)};
function arrow(e,cb){
 let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(d){e.preventDefault();cb(...d)}
}
$('field').onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();pin(!pinned)}else arrow(e,(x,y)=>{pin(true);moveLens(cx+x,cy+y)})};
$('carry').onclick=()=>{ts=scene;mult=scale;px=cx/432;py=cy/288;group();$('tokens').scrollIntoView()};
show();
// Vector animation: reversible mapping for one chosen query.
let pathMode=0;
const stages=[
 ['Start with the image grid','Each square represents one token. Pick a square to follow its path. Similar colors indicate similar features.'],
 ['Group similar tokens','Each token chooses the center with the highest cosine similarity. Sorting by center brings distant tokens together.'],
 ['Read keys and values','Each query can read its own subgroup and the next. The final window uses mirror padding.'],
 ['Restore the spatial order','The model adds the two weighted feature vectors and restores the original positions. Projection and convolution precede local attention.']
];
const svg=$('diagram'),NS='http://www.w3.org/2000/svg',colors=['#88e5c8','#ff966a','#ffd981','#98bfff'];
let nodes=[],step=0,loop=null,chosen=38,idx=[0,0,0,0];
function elt(t,obj,parent=svg){const e=document.createElementNS(NS,t);for(let k in obj)e.setAttribute(k,obj[k]);parent.appendChild(e);return e}
const guides=elt('g',{'pointer-events':'none'}),dots=elt('g',{}),lines=elt('g',{'pointer-events':'none'});
for(let i=0;i<72;i++){
 let x=i%12,y=Math.floor(i/12),c=(x+2*y+Math.floor(x/4)*2)%4;
 let tile=elt('rect',{width:29,height:29,rx:4,fill:colors[c],role:'button','aria-label':'Token '+(i+1),tabindex:i===chosen?0:-1},dots);
 let k=idx[c]++; nodes.push({tile,c,home:[39+x*39,43+y*39],group:[32+c*126+(k%3)*34,42+Math.floor(k/3)*39],rank:c*18+k});
 tile.onclick=()=>{chosen=i;stage(step)};
 tile.onkeydown=e=>arrow(e,(x,y)=>{chosen=Math.max(0,Math.min(71,chosen+x+12*y));stage(step);nodes[chosen].tile.focus()})
}
function stop(){clearInterval(loop);loop=null;$('play').textContent=step===3?'↻ Replay':'▶ Resume'}
function stage(i){
 step=i;guides.replaceChildren();lines.replaceChildren();
 const grouped=i===1||i===2, picked=nodes[chosen];
 const first=Math.floor(picked.rank/9),next=Math.min(7,first+1);
 const isBlock=i===2&&!pathMode;
 $('routeState').textContent=i!==2?'Step '+(i+1)+' of 4':pathMode?'IRCA · All 4 centers':first===7?'IASA · Block 8 + mirror padding':'IASA · Blocks '+(first+1)+' and '+(next+1);
 stages[2][1]=pathMode?'Each query reads keys and values from all four centers. Dashed lines show possible paths. The attention maps below show measured weights.':'Each query reads two consecutive blocks of nine. A window can cross a color boundary. The last block uses mirror padding. Repeated keys appear once.';
 $('steps').children[2].querySelector('small').textContent=stages[2][1];
 for(let j=0;j<4;j++){
  if(grouped)for(let half=0;half<2;half++){
   const id=j*2+half,active=isBlock&&(id===first||id===next);
   elt('rect',{x:23+j*126,y:35+half*117,width:115,height:112,rx:6,fill:colors[j],'fill-opacity':active?.20:.08,stroke:active?'#dcf9dd':'none','stroke-width':1.8,'stroke-dasharray':id===first?'0':'5 4'},guides);
   if(isBlock&&half===0)elt('text',{x:80+j*126,y:291,fill:'#cde7de','text-anchor':'middle','font-size':12},guides).textContent='Blocks '+(2*j+1)+' / '+(2*j+2)
  }
  if(grouped)elt('text',{x:80+j*126,y:19,fill:colors[j],'text-anchor':'middle','font-size':14},guides).textContent='Center '+(j+1);
 }
 nodes.forEach(({tile,c,home,group},j)=>{
  let [x,y]=grouped?group:home;tile.style.transform='translate('+x+'px,'+y+'px)';
  const sub=Math.floor(nodes[j].rank/9);
  tile.style.opacity=i!==2||j===chosen||isBlock&&(sub===first||sub===next)?1:.20;
  tile.setAttribute('stroke',j===chosen?'#fff':'none');tile.setAttribute('stroke-width','4');
  tile.setAttribute('tabindex',j===chosen?0:-1);
 });
 if(i===2&&pathMode===1){
  let x=picked.group[0]+14,y=picked.group[1]+14;
  for(let j=0;j<4;j++){const u=80+j*126;elt('path',{d:'M'+u+' 26 Q'+u+' '+y+' '+x+' '+y,fill:'none',stroke:'#fff','stroke-width':1.9,'stroke-dasharray':'4 6',class:'flow'},lines)}
 }
 $('tracking').textContent='Token '+(chosen+1)+' / Center '+(picked.c+1)+' / Rank '+(picked.rank+1);
 Array.from($('steps').children).forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);b.querySelector('small').style.display=i===j?'block':'none'})
}
stages.forEach(([a,b],i)=>{let btn=document.createElement('button');btn.innerHTML='0'+(i+1)+' · '+a+'<small>'+b+'</small>';btn.onclick=()=>{stop();stage(i);stop()};$('steps').appendChild(btn)});stage(0);
 choose('routes',m=>{pathMode=m;stage(2);stop()});
 $('play').onclick=()=>{if(loop){stop();return}if(step===3)stage(0);$('play').textContent='Ⅱ Pause';loop=setInterval(()=>{stage(step+1);if(step===3)stop()},4400)};
// Read the exact sort order saved at inference. Unfold uses 2g keys per g queries.
const canvas=$('map'),ctx=canvas.getContext('2d'),overlay=document.createElement('canvas');
let onPaint=()=>{};
let version=0,raw=null,photo,perm,mode=0;
function windowFor(rank,n,g){
 const start=Math.floor(rank/g)*g,keys=new Set();
 for(let j=start;j<start+2*g;j++)keys.add(perm[j<n?j:2*n-1-j]);
 return keys
}
function paint(){
 if(!raw)return;
 const w=432/mult,h=288/mult,x=Math.floor(px*w),y=Math.floor(py*h),q=y*w+x,label=raw[q];
 const k=Number($('layer').value)-1, g=[256,128,64,32][k%4];
 const keys=windowFor(perm.indexOf(q),raw.length,g);
 overlay.width=w;overlay.height=h;
 const oc=overlay.getContext('2d'),m=oc.createImageData(w,h);
 let count=0,both=0;
 for(let j=0;j<raw.length;j++){
  const same=raw[j]===label,vis=keys.has(j);
  if(same)count++;if(same&&vis)both++;
  const tint=mode===0&&same?[255,102,35,180]:mode===1&&vis?[41,237,211,225]:mode===2&&same&&vis?[255,212,68,245]:[5,25,30,80];
  m.data.set(tint,j*4)
 }
 oc.putImageData(m,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(photo,0,0,864,576);ctx.imageSmoothingEnabled=false;ctx.drawImage(overlay,0,0,864,576);
 ctx.beginPath();ctx.arc((x+.5)*864/w,(y+.5)*576/h,12,0,Math.PI*2);ctx.strokeStyle='#162a30';ctx.lineWidth=7;ctx.stroke();ctx.lineWidth=4;ctx.strokeStyle='white';ctx.stroke();
 $('counts').textContent=[count,keys.size,both][mode].toLocaleString('en-US')+' / '+raw.length.toLocaleString('en-US');
 $('maptext').textContent='Query ('+x+', '+y+') · Group '+(label+1)+'. '+['Orange marks the full group.','Teal marks all distinct keys in the current window.','Yellow marks visible keys that share the center. Their share of the group is '+(100*both/count).toFixed(1)+'%.'][mode];
 onPaint(q,k);
 $('stats').innerHTML='<span>Group <b>'+count+'</b></span><span>Visible <b>'+keys.size+'</b></span><span>Both <b>'+both+'</b></span>'
}
function group(){
 const ver=++version;raw=null;$('tscene').value=ts;
 tabs('tscales',mult,n=>{mult=n;group()});
 const i=Number($('layer').value)-1,p=ts+'-'+mult,key=p+'-g'+i;
 $('layerNo').textContent='Layer '+(i+1)+' · '+[16,32,64,128][i%4]+' centers';
 const im=new Image();im.onload=()=>{if(ver!==version)return;photo=im;raw=Uint8Array.from(atob(groupData[key]),c=>c.charCodeAt(0));const bytes=atob(permData[key]);perm=new Uint16Array(raw.length);for(let j=0;j<raw.length;j++)perm[j]=bytes.charCodeAt(j*2)+256*bytes.charCodeAt(j*2+1);paint()};im.src=png(p+'-lr')
}
function choose(id,fn){let bs=Array.from($(id).children);bs.forEach((b,i)=>b.onclick=()=>{bs.forEach(t=>t.setAttribute('aria-pressed',b===t));fn(i)})}
choose('modes',i=>{mode=i;paint()});
$('tscene').onchange=()=>{ts=$('tscene').value;group()};$('layer').oninput=group;
const clamp=t=>Math.max(0,Math.min(.999999,t));
canvas.onclick=e=>{let r=canvas.getBoundingClientRect();px=clamp((e.clientX-r.left)/r.width);py=clamp((e.clientY-r.top)/r.height);paint()};
canvas.onkeydown=e=>arrow(e,(x,y)=>{px=clamp((Math.floor(px*(432/mult))+x+.5)/(432/mult));py=clamp((Math.floor(py*(288/mult))+y+.5)/(288/mult));paint()});
group();

let studyMode=0;
const signed=(v,p=3)=>(v>0?'+':'')+v.toFixed(p);
function jump(k){scene=k;scale=ds;zoomed=false;$('base').value=studyMode?'raster':'bi';$('split').value=46;show();$('top').scrollIntoView()}
function data(){
 tabs('dscales',ds,n=>{ds=n;data()});
 const a=results.filter(r=>r.scale===ds);
 const avg={};for(let k of ['bic_psnr','cat_psnr','delta_db','bic_ssim','cat_ssim','raster_psnr','raster_ssim','order_gain'])avg[k]=a.reduce((v,r)=>v+r[k],0)/a.length;
 const diff=studyMode?'order_gain':'delta_db',bp=studyMode?'raster_psnr':'bic_psnr',bs=studyMode?'raster_ssim':'bic_ssim';
 $('rows').innerHTML=[...a,avg].map(r=>'<tr><td>'+(r.scene?'<button data-scene="'+r.scene+'">'+names[r.scene]+' ↗</button>':'Mean')+'</td><td>'+r[bp].toFixed(3)+'</td><td>'+r.cat_psnr.toFixed(3)+'</td><td class="'+(r[diff]<0?'loss':'plus')+'">'+signed(r[diff])+'</td><td>'+r[bs].toFixed(4)+'</td><td>'+r.cat_ssim.toFixed(4)+'</td></tr>').join('');
 const zero=studyMode?33.333:0,unit=studyMode?100/.6:100/7;
 $('bars').innerHTML=a.map(r=>{
  let v=r[diff], left=zero+Math.min(v,0)*unit;
  return '<button data-scene="'+r.scene+'"><span>'+names[r.scene]+'</span><span class="track"><i style="left:'+zero+'%"></i><em style="left:'+left+'%;width:'+Math.abs(v)*unit+'%;background:'+(v<0?'#c95329':'#247b67')+'"></em></span><b>'+signed(v)+'</b></button>'
 }).join('')+'<div class="axis"><span>'+(studyMode?'−0.2':'0')+'</span><span>'+(studyMode?'0':'3.5')+'</span><span>'+(studyMode?'+0.4':'+7')+'</span></div>';
 $('bars').querySelector('.axis').style.setProperty('--zero',studyMode?'33.33%':'50%');
 $('meanDiff').classList.toggle('minus',avg[diff]<0);$('meanTitle').textContent='×'+ds+' / Mean gain';
 $('meanDiff').textContent=signed(avg[diff])+' dB';
 $('verdict').textContent=studyMode?{
 2:'Brick gains the most. On Camera, raster order scores 0.014 dB higher.',
 3:'Four gains are small. A 0.182 dB loss on Brick pulls down the mean.',
 4:'Four images improve. Cat loses 0.006 dB. Reordering alone explains only part of the gain over bicubic.'
 }[ds]:'Brick gains the most ('+signed(a[2][diff],2)+' dB) and Grass the least ('+signed(a[4][diff],2)+' dB). Switch to raster order to isolate the effect of sorting.';
 $('case').textContent='Compare Brick ×'+ds+' ↑';$('case').onclick=()=>jump('brick');
 document.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>jump(b.dataset.scene))
}
choose('baseline',i=>{studyMode=i;data()});data();
function scrolled(){const d=document.documentElement;$('progress').style.width=(100*d.scrollTop/(d.scrollHeight-innerHeight))+'%';const list=Array.from(document.querySelectorAll('nav a'));let cur=list[0];for(const a of list)if(document.querySelector(a.hash).getClientRects().length&&document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.39)cur=a;if(scrollY>0&&innerHeight+scrollY>=d.scrollHeight-16&&$('film').getClientRects().length)cur=list.at(-1);for(const a of list){a.classList.toggle('active',a===cur);if(a===cur)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}}
addEventListener('scroll',scrolled,{passive:true});scrolled();

