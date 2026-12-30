(()=>{
const host=document.getElementById('energy-tour'),root=host.attachShadow({mode:'open'});
root.append(document.getElementById('energy-template').content.cloneNode(true));
const siteHeader=document.getElementById('header'),tourStage=root.querySelector('main');
let cap=0;
function measure(){cap=siteHeader.querySelector('.header__inner').offsetHeight+1;host.style.setProperty('--cap',cap+'px')}

const $=q=>root.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=[[0, "Home", "Home energy · Braintree & Essex", "It starts with<br>your roof.", "Explore solar panels, battery storage, heat pumps, loft insulation and EV charging for your home."], [0.265, "Solar", "01 / Solar panels", "Put your roof<br>to work.", "Which way does your roof face? Where does the shade fall? We’ll look at the tiles, the available space and how much electricity you use before recommending a layout."], [0.682, "Battery", "02 / Battery storage", "Save the sunshine<br>for supper.", "Out while your panels are generating? A battery can store surplus electricity for cooking, washing and the rest of your evening."], [1, "Heat pump", "03 / Air source heat pumps", "Warm rooms.<br>Hot showers.", "A heat pump draws warmth from outdoor air for heating and hot water. The right size depends on how much heat your home loses and the radiators you have."], [1.38, "Loft", "04 / Loft insulation", "A warmer home<br>starts upstairs.", "We’ll check the depth of your existing insulation, look for gaps and see where a top-up could help, while keeping the loft ventilated."], [1.93, "EV charging", "05 / Home EV charging", "Park up.<br>Plug in.", "Choose a charger that suits your car and where you park. Schedule it for cheaper hours if your tariff offers them, or use surplus solar with a compatible charger."], [2.4, "Savings", "06 / Savings", "", ""], [2.53, "Free survey", "07 / Survey", "", ""], [2.76, "Home", "Braintree · Essex", "Let’s look at<br>your home.", "Arrange a free survey with MA Roofing Solutions Ltd."]];
let p=0,scene=-1,auto=false,epoch=0,wanted=0,shown=-1,timer=0,fan=0;
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),range=(a,b)=>smooth((p-a)/(b-a)),height=()=>host.getBoundingClientRect().bottom+scrollY-window.innerHeight;
function stop(){auto=false;$('#play').textContent='▶';$('#play').ariaLabel='Play tour'}
function go(i){stop();if(i===6||i===7)return jump(i===6?'#savings':'#quote');scrollTo({top:i===8?height():($('#savings').getBoundingClientRect().top+scrollY-tourStage.clientHeight-cap)*scenes[Math.max(0,i)%9][0]/2.28,behavior:reduced.matches?'instant':'smooth'})}
scenes.forEach(([t,title],i)=>{let b=document.createElement('button');b.textContent=title;b.onclick=()=>go(i);if(i===8)return;if(i)$('nav').append(b);});
$('#brand').onclick=()=>go(0);$('#action').onclick=()=>go(scene===8?0:1);$('#prev').onclick=()=>go(scene-1);$('#next').onclick=()=>go(scene+1);
function tick(now){if(!auto)return;let t=clamp((now-epoch)/63480);scrollTo({top:t*height(),behavior:'instant'});if(t===1)stop();else requestAnimationFrame(tick)}
$('#play').onclick=()=>{if(auto)return stop();epoch=performance.now()-63480*(p>2.75?0:scrollY/height());auto=true;$('#play').textContent='Ⅱ';$('#play').ariaLabel='Pause tour';requestAnimationFrame(tick)};
for(const e of ['wheel','touchstart','keydown'])addEventListener(e,stop,{passive:true});
const compact=navigator.maxTouchPoints>0||matchMedia('(max-width: 760px), (pointer: coarse)').matches||innerWidth<760;
const quality=compact?540:1080;
const stills=new Map(), movies=new Map();
const group=i=>i<121?0:i<243?121:i<364?243:425;
const endpoints={0:120,121:242,243:363,425:546};
let lastSource=null,frameGoal=-1,nightLevel=-1;
// On phones, a seek can resolve before the decoded pixels are available.
const frameBuffer=document.createElement('canvas'),probe=document.createElement('canvas');
frameBuffer.width=compact?960:1;frameBuffer.height=compact?540:1;
probe.width=12;probe.height=8;
const staging=frameBuffer.getContext('2d',{willReadFrequently:true}),sample=probe.getContext('2d',{willReadFrequently:true});
function verified(v,i,loft=false){
 if(!compact)return v;
 const key=loft?'loft':group(i),m=movies.get(key);
 if(!m||m.v!==v)return null;
 const valid=()=>{
  try{
   staging.clearRect(0,0,960,540);
   staging.drawImage(v,0,0,960,540);
   sample.clearRect(0,0,12,8);
   sample.drawImage(frameBuffer,0,0,12,8);
   const pixels=sample.getImageData(0,0,12,8).data;
   let lit=0;
   for(let j=0;j<pixels.length;j+=4)
    if(pixels[j+3]>230&&Math.max(pixels[j],pixels[j+1],pixels[j+2])>20)lit++;
   return lit>=5
  }catch{return false}
 };
 if(valid()){m.bad=0;clearTimeout(m.retry);return frameBuffer}
 clearTimeout(m.retry);
 if(m.badIndex!==i){m.badIndex=i;m.bad=0}
 if(++m.bad<=3)m.retry=setTimeout(()=>{
  if(movies.get(key)!==m||v.seeking||m.busy||v.readyState<2)return;
  if(loft&&frameGoal===i)showLoft(m);
  else if(!loft&&wanted===i)present(v,i)
 },45);
 else if(!loft&&wanted===i){
  const im=still(i);if(im.ready)present(im,i);
  if(i!==0&&i!==endpoints[key]&&(i<355||i>425))stills.delete(i)
 }
 return null
}
function showLoft(m){
 const source=verified(m.v,m.requested,true);
 if(source){fc.drawImage(source,0,0,film.width,film.height);film.hidden=false}
}
function present(im,i){
 if(!im||!(im.videoWidth||im.naturalWidth))return;
 if(im.videoWidth&&(im.seeking||im.readyState<2))return;
 const source=im.videoWidth?verified(im,i):im;
 if(!source)return;
 draw(source,i);lastSource=source===frameBuffer?null:im;shown=i;
}
function still(i){
 if(stills.has(i))return stills.get(i);
 const im=new Image();stills.set(i,im);
 im.onload=()=>{
  im.ready=true;
  if(i===wanted||shown===-1&&i===0||fallback()===i&&group(shown)!==group(wanted))present(im,i);
 };
 im.src='energy/frames/'+String(i).padStart(3,'0')+'.jpg';
 return im
}
function fallback(){const a=group(wanted);return wanted-a>60?endpoints[a]:a}
function release(k){
 const m=movies.get(k);if(!m)return;
 clearTimeout(m.retry);movies.delete(k);const v=m.v;
 v.onloadeddata=v.onseeked=v.oncanplay=v.onerror=null;v.removeAttribute('src');v.load()
}
function movie(k){
 if(movies.has(k))return movies.get(k);
 const v=document.createElement('video');
 const m={v,k,busy:false,requested:0,ready:false,failed:false};
 movies.set(k,m);v.muted=true;v.playsInline=true;v.preload='auto';
 const settle=()=>{
  if(v.seeking||v.readyState<2||!v.videoWidth)return;
  m.busy=false;m.ready=true;
  if(k==='loft'){
   if(frameGoal<0)return;
   showLoft(m);
  }else if(group(wanted)===k&&wanted!==0&&wanted!==363&&wanted!==endpoints[k]){
   if(shown<0||group(shown)!==k||Math.abs(m.requested+k-wanted)<=Math.abs(shown-wanted))present(v,k+m.requested);
  }
  seek(m)
 };
 v.onloadeddata=v.onseeked=v.oncanplay=settle;
 v.onerror=()=>{m.failed=true;if(k!=='loft'&&group(wanted)===k)drawFallback()};
 v.src='energy/motion/'+k+'-'+quality+'.mp4';v.load();
 return m
}
function drawFallback(){const i=fallback(),im=still(i);if(im.ready&&shown!==i)present(im,i)}
function seek(m){
 const {v,k}=m;
 if(!m.ready||m.failed||m.busy||v.seeking)return;
 if(k==='loft'?frameGoal<0:group(wanted)!==k)return;
 const local=k==='loft'?frameGoal:wanted-k;
 if(local===m.requested){
  if(k==='loft'&&film.hidden&&v.readyState>=2){showLoft(m)}
  else if(k!=='loft'&&shown!==wanted&&wanted!==0&&wanted!==endpoints[k])present(v,wanted);
  return
 }
 m.busy=true;m.requested=local;
 try{v.currentTime=Math.min((local+.25)/24,v.duration-.002)}
 catch{m.failed=true;m.busy=false;if(k!=='loft')drawFallback()}
}
// A bounded strip cache shared by manual scrolling and Play on touch devices.
const strips=new Map(), positions=new Map();
let loftShown=-1;
function strip(k,n){
 if(n<0||n>20)return;
 const id=k+'-'+n;
 let item=strips.get(id);
 if(item){strips.delete(id);strips.set(id,item);return item}
 const im=new Image();item={im};strips.set(id,item);
 if(strips.size>6)strips.delete(strips.keys().next().value);
 im.onload=async()=>{
  try{if(im.decode)await im.decode()}catch{if(!im.naturalWidth)return}
  if(strips.get(id)!==item)return;
  item.ready=true;
  const i=k==='loft'?frameGoal:wanted-k;
  if((k==='loft'||group(wanted)===k)&&Math.floor(i/6)===n)renderStrip(k,i);
 };
 im.onerror=()=>{if(strips.get(id)===item){strips.delete(id);if(k!=='loft'&&group(wanted)===k)drawFallback()}};
 im.src='energy/sheets/'+id+'.jpg';
 return item
}
function renderStrip(k,i){
 const loft=k==='loft',index=loft?i:k+i;
 if(!loft&&(index===0||index===endpoints[k]))return;
 if(loft?loftShown===i&&!film.hidden:shown===index)return;
 const tile=strip(k,Math.floor(i/6));
 if(!tile?.ready)return;
 const sx=i%2*960,sy=Math.floor(i%6/2)*540;
 if(loft){
  fc.drawImage(tile.im,sx,sy,960,540,0,0,film.width,film.height);
  film.hidden=false;loftShown=i;
 }else{
  draw(tile.im,index,[sx,sy,960,540]);shown=index;lastSource=null
 }
}
function mobileFrame(k,i){
 const n=Math.floor(i/6),prev=positions.get(k);
 const direction=prev&&i<prev.i?-1:prev&&i===prev.i?prev.direction:1;
 positions.set(k,{i,direction});
 strip(k,n);renderStrip(k,i);
 strip(k,n+direction);strip(k,n+2*direction);
 if(k===0&&p>.33&&p<.45)strip(121,0);
 if(k===121&&p>.60)strip(243,0);
 if(k===243&&p>.95)strip('loft',0);
 if(k==='loft'&&p>1.27&&p<1.41)strip(0,19);
 if(k===0&&p>1.55&&p<1.65)strip(425,0);
 if(k===425&&p>2.12)strip(0,4)
}
function stream(i){
 wanted=i;
 const k=group(i);
 for(const id of ['loft','night']){
  const el=$('#'+id);
  if(!el.hasAttribute('src')&&(id==='loft'?p>.86&&p<1.67:p>2.01))el.src=el.dataset.src
 }
 const level=+$('#night').style.opacity;
 if(i===0||i===endpoints[k]||reduced.matches){
  const im=still(i);
  if(im.ready&&(i!==shown||level!==nightLevel))present(im,i)
 }
 nightLevel=level;
 if(reduced.matches)return;
 if(compact){
  if(p<2.3&&(p<.97||p>1.41))mobileFrame(k,i-k);
  return
 }
 const keep=new Set([k]);
 if(p>.30&&p<.45)keep.add(121);
 if(p>.57&&p<.72)keep.add(243);
 if(p>.96&&p<1.63)keep.add('loft');
 if(p>1.23&&p<1.41||p>2.02&&p<2.28)keep.add(0);
 if(p>1.47&&p<1.65)keep.add(425);
 if(movies.has(0)&&p>=.45&&p<.52)keep.add(0);
 if(p>2.3)keep.clear();
 for(const key of movies.keys())if(!keep.has(key))release(key);
 for(const key of keep){
  const m=movie(key);
  if(key===k){
   if(m.failed||!m.ready&&group(shown)!==k)drawFallback();
   else seek(m);
  }
 }
}
function animateLoft(){
 frameGoal=reduced.matches||p<.97||p>1.6?-1:Math.round(120*range(1.112,1.54));
 if(frameGoal<0){film.hidden=true;return}
 if(compact){if(p<=1.55)mobileFrame('loft',frameGoal);return}
 seek(movie('loft'))
}
function dusk(x,y,W,H){
 const t=+$('#night').style.opacity;
 if(!t)return;
 const warm=Math.sin(Math.PI*t)**2;
 ctx.save();
 try{
 ctx.translate(x,y);ctx.scale(W/960,H/540);
 function wash(mode,opacity,colour){
 ctx.globalCompositeOperation=mode;ctx.globalAlpha=opacity;ctx.fillStyle=colour;ctx.fillRect(0,0,960,540)
 }
 const sky=ctx.createLinearGradient(0,0,0,540);
 sky.addColorStop(0,'#082154');sky.addColorStop(.27,'#233565');sky.addColorStop(.48,'#364367');sky.addColorStop(1,'#252b46');
 wash('multiply',t,sky);
 const sun=ctx.createRadialGradient(872,132,0,872,132,730);
 sun.addColorStop(0,'#ff9b42');sun.addColorStop(.44,'#e58156');sun.addColorStop(1,'#957aa1');
 wash('multiply',warm*.89,sun);
 const haze=ctx.createRadialGradient(892,114,0,892,114,300);
 haze.addColorStop(0,'#ffae4e');haze.addColorStop(1,'rgba(255,111,28,0)');
 wash('screen',warm*.48,haze);
 const im=$('#night');
 if(!im.naturalWidth)return;
 ctx.globalCompositeOperation='source-over';
 for(const [a,b,c,d,on] of [[568,377,102,76,.45],[262,360,86,70,.50],[560,238,116,65,.60],[426,240,48,57,.68],[262,240,85,57,.72],[356,348,172,150,.54]]){
 const light=smooth((t-on)/.13);if(!light)continue;
 ctx.globalAlpha=light;
 if(a===356){
 if(!dusk.porch){
 const layer=document.createElement('canvas');layer.width=720;layer.height=480;
 const g=layer.getContext('2d');g.scale(2,2);
 g.drawImage(im,-260,-300,960,540);
 g.globalCompositeOperation='destination-in';
 g.translate(180,140);g.scale(1.6,1);
 const soft=g.createRadialGradient(0,0,32,0,0,100);
 soft.addColorStop(0,'#fff');soft.addColorStop(.56,'rgba(255,255,255,.83)');soft.addColorStop(1,'transparent');
 g.fillStyle=soft;g.fillRect(-120,-150,240,260);dusk.porch=layer;
 }
 ctx.drawImage(dusk.porch,260,300,360,240);continue;
 }
 ctx.drawImage(im,a*im.naturalWidth/960,b*im.naturalHeight/540,c*im.naturalWidth/960,d*im.naturalHeight/540,a,b,c,d)
 }
 }finally{ctx.restore()}
}

function draw(im,index,crop){
let w=canvas.width,h=canvas.height,s=Math.max(w/1440,h/810),W=1440*s,H=810*s;
let focus=index>=425?.545+.13*Math.sin(Math.PI*(index-425)/121):index<=120?.545:index<243?.545+.25*Math.sin(Math.PI*(index-121)/121):.55+.15*Math.sin(Math.PI*(index-243)/120)-.06*(index-243)/120;
let x=Math.min(0,Math.max(w-W,w*.5-W*focus)),y=(h-H)*.5;
if(w<h){W*=.75;H*=.75;W=Math.max(W,w);H=W*9/16;y=h*.075;x=Math.min(0,Math.max(w-W,w*.5-W*focus));ctx.fillStyle='#0b1520';ctx.fillRect(0,0,w,y);ctx.fillRect(0,y+H,w,h)}
if(index===0){const r=w/innerWidth;Object.assign($('#night').style,{left:x/r+'px',top:y/r+'px',width:W/r+'px',height:H/r+'px'})}
ctx.imageSmoothingQuality="high";
if(crop)ctx.drawImage(im,...crop,x,y,W,H);else ctx.drawImage(im,x,y,W,H);if(index===0)dusk(x,y,W,H);return [x,y,W,H]}
const motes=$('#motes');
let seed=795;
const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
for(let j=0;j<(compact?32:72);j++){
 const el=document.createElement('i'),depth=rnd(),size=.6+depth**3*1.9;
 el.style.cssText='left:'+(8+38*(rnd()+rnd()))+'%;top:'+(21+27*(rnd()+rnd()))+'%;width:'+size+'px;height:'+size+'px;--time:'+(5+rnd()*10)+'s;--delay:-'+(rnd()*25)+'s;--bend:'+(rnd()*14-7)+'px;--dx:'+(rnd()*26-13)+'px;--end:'+(rnd()*39-18)+'px;--dy:-'+(17+depth*36)+'px;--glint:'+(.24+rnd()*.48);
 motes.append(el)
}
const film=$('#film'),fc=film.getContext('2d');
film.width=quality*16/9;film.height=quality;
function update(filtered=timeline()){
 const bounds=host.getBoundingClientRect();
 document.body.classList.toggle('in-energy',bounds.bottom>window.innerHeight-2);
 host.style.setProperty('--bar',Math.max(0,bounds.top-cap+10)+'px');
 if(bounds.bottom<0){stop();return}
p=filtered;host.classList.toggle('end',p>=2.28&&p<2.74);
let n=p<.14?0:p<.48?1:p<.82?2:p<1.21?3:p<1.65?4:p<2.28?5:p<2.49?6:p<2.74?7:8;
if(n!==scene){$('#heroQuote').hidden=n!==0&&n!==8;scene=n;let [t,title,label,heading,copy]=scenes[n];$('small').textContent=label;$('h1').innerHTML=heading;$('p').textContent=copy;$('#action').style.display=n===8?'inline-block':'none';$('#action').textContent='Replay the tour ↑';[...$('nav').children].forEach((b,j)=>b.setAttribute('aria-current',n===j+1));$('footer span').textContent='0'+(n+1)+' / 09  ·  '+(n===8?'Replay':'Scroll to explore');$('#prev').disabled=!n;$('#next').textContent=n===8?'↺':'↓'}
let opacity=[1-range(.035,.132),range(.155,.225)-range(.308,.39),range(.53,.632)-range(.72,.81),range(.86,.965)-range(1.02,1.10),range(1.29,1.36)-range(1.41,1.49),range(1.82,1.90)-range(1.97,2.04),range(2.30,2.41)-range(2.53,2.60),0,range(2.74,2.76)][n];
$('article').style.opacity=reduced.matches?1:opacity;$('article').inert=!reduced.matches&&opacity<.2;$('#action').disabled=!reduced.matches&&opacity<.2;
$('#progress').style.width=p/2.76*100+'%';
let i=Math.round(p<.45?120*(range(.045,.235)-range(.31,.45)):p<.72?121+121*range(.45,.64):243+120*range(.72,.955));
if(p>1.04)i=363;
if(p>1.41)i=120-Math.round(95*range(1.44,1.65));
if(p>1.65)i=425+Math.round(121*range(1.65,1.89));
if(p>1.97)i=546-Math.round(121*range(1.97,2.21));
if(p>2.21)i=Math.round(25*(1-range(2.21,2.28)));
$('#night').style.opacity=reduced.matches?Number(n===6):range(2.30,2.46)-range(2.54,2.72);
if(reduced.matches)i=[0,120,242,363,363,546,0,0,0][n];
const lift=reduced.matches?Number(n===4):range(1.035,1.24);
const variant='C';const loft=$('#loftLayer');animateLoft(variant);
loft.style.opacity=reduced.matches?lift:range(1.085,1.237)-range(1.47,1.55);
const glide=reduced.matches?0:range(1.085,1.55);
loft.style.transformOrigin='65% 43%';
loft.style.transform='scale('+(1+(variant==='A'?.085:0)*glide)+')';
motes.hidden=variant==="B"||reduced.matches||+loft.style.opacity===0;
motes.style.opacity=+loft.style.opacity*(variant==="C"?.76:1);
motes.style.transformOrigin='65% 43%';
motes.style.transform='scale('+(1+.17*glide)+')';
canvas.style.transformOrigin='50% 0%';
canvas.style.transform=!compact&&lift>0&&p<1.41?'scale('+(1+.045*lift)+')':'none';
canvas.style.filter=!compact&&lift>0&&lift<1&&p<1.41?'brightness('+(1-.45*lift)+')':'none';
$('#crop').hidden=true;
stream(i);

 if(i===363&&p<1.09&&!reduced.matches&&!timer){
  for(let j=355;j<363;j++)still(j);
  timer=setInterval(()=>{
   if(shown!==363||document.hidden||compact&&p>1.035)return;
   const im=stills.get(355+fan++%9);
   if(!im?.ready||!stills.get(363)?.ready)return;
   const [x,y,W,H]=draw(stills.get(363),363);
   ctx.save();ctx.beginPath();ctx.ellipse(x+.486*W,y+.506*H,.068*W,.226*H,0,0,7);ctx.clip();ctx.drawImage(im,x,y,W,H);ctx.restore()
  },1000/24)
 }
 if(timer&&(i!==363||p>=1.09||reduced.matches)){clearInterval(timer);timer=0;for(let j=355;j<363;j++)stills.delete(j)}
}
let queued=false,stamp=0;
function schedule(){if(!queued){queued=true;requestAnimationFrame(step)}}
function step(now){
 queued=false;
 const goal=timeline(),delta=goal-p;
 const dt=now-stamp>55?16:Math.max(8,Math.min(30,now-stamp));stamp=now;
 const ease=!reduced.matches&&Math.abs(delta)<.48&&Math.abs(delta)>.00035&&goal<2.28;
 update(ease?p+delta*(1-Math.exp(-dt/68)):goal);
 if(ease&&host.getBoundingClientRect().bottom>=0)schedule()
}
function resize(){
 measure();
 const r=Math.min(compact?1.6:2,devicePixelRatio,3200/innerWidth);
 const w=Math.round(tourStage.clientWidth*r),h=Math.round(tourStage.clientHeight*r);
 if(w&&h&&(canvas.width!==w||canvas.height!==h)){
  const copy=document.createElement('canvas');
  if(shown>=0){copy.width=canvas.width;copy.height=canvas.height;copy.getContext('2d').drawImage(canvas,0,0)}
  canvas.width=w;canvas.height=h;
  if(shown>=0){
   ctx.drawImage(copy,0,0,w,h);
   if(lastSource)present(lastSource,shown);
   copy.width=copy.height=1
  }
 }
 schedule()
}
addEventListener('resize',resize);addEventListener('scroll',schedule,{passive:true});reduced.addEventListener('change',resize);
$('#night').onload=()=>{if(wanted===0)present(stills.get(0),0)};
const services=['Solar panels','Battery storage','Loft insulation','Heat pump','EV charger','Help me decide'];
const form=$('#enquiry'),sets=[...form.querySelectorAll('fieldset')],bill=$('#bill');
const boxes=(id,n)=>services.slice(0,n).map((name,i)=>'<label><input type="checkbox" '+(id==='systems'&&i===0?'checked':'')+'>'+name+'</label>').join('');
$('#systems').innerHTML=boxes('systems',4);$('#choices').innerHTML=boxes('choices',6);
const systems=[...$('#systems').querySelectorAll('input')],choices=[...$('#choices').querySelectorAll('input')];
const pounds=n=>'£'+Math.round(n).toLocaleString('en-GB');
function calculate(){
 const monthly=Number(bill.value);
 const rates=[20,systems[0].checked?10:6,8,6];
 let balance=monthly;
 systems.forEach((box,i)=>{if(box.checked)balance*=1-rates[i]/100});
 const amount=Math.min(monthly*.6,monthly-balance);
 $('#cost').textContent=pounds(monthly);
 const target=Math.round(amount*12),el=$('#annual');
 const initial=Number(el.textContent.replace(/[^0-9]/g,''))||0;
 const seq=++counter;
 if(!initial||reduced.matches||initial===target)el.textContent=pounds(target);
 else {
 const start=performance.now();
 function roll(t){if(seq!==counter)return;const u=clamp((t-start)/250);el.textContent=pounds(initial+(target-initial)*(1-(1-u)**3));if(u<1)requestAnimationFrame(roll)}
 requestAnimationFrame(roll)
 }
 $('#monthly').textContent=amount?pounds(amount)+' per month · '+pounds(amount*180)+' over 15 years':'Select an upgrade to see example savings.';
}
let counter=0;
bill.oninput=calculate;$('#systems').onchange=calculate;calculate();
$('#property').innerHTML=[['Property type','Detached','Semi-detached','Terraced','Bungalow','Flat','Business or farm'],['Ownership','Homeowner','Landlord','Tenant','Other'],['Monthly energy bill','Under £100','£100–£199','£200–£299','£300 or more','Unsure'],['Timescale','Within 3 months','3–12 months','Just researching']].map(([title,...items])=>'<label>'+title+'<select required><option value="">Choose…</option>'+items.map(v=>'<option>'+v+'</option>').join('')+'</select></label>').join('');
let stage=0;
function showStage(k){
 stage=k;sets.forEach((f,i)=>f.hidden=k!==i);
 $('#step').textContent=k===3?'Preview complete':'Step '+(k+1)+' of 3';
 $('.track div').style.width=Math.min(100,(k+1)*100/3)+'%';
 $('#back').hidden=k===0||k===3;
 $('#nextStep').textContent=['Continue →','Continue →','Preview enquiry →','Start again'][k];
 $('#notice').textContent=k===3?'Preview complete. No information has been sent to MA Roofing.':'';
}
showStage(0);
function reveal(){if(form.getBoundingClientRect().top<cap+10||form.getBoundingClientRect().bottom>window.innerHeight)scrollTo({top:scrollY+form.getBoundingClientRect().top-(cap+12),behavior:'instant'})}
form.onchange=e=>{if(choices.includes(e.target)&&e.target.checked){if(e.target===choices[5])choices.slice(0,5).forEach(x=>x.checked=false);else choices[5].checked=false;$('#notice').textContent=''}};
form.onsubmit=e=>{
 e.preventDefault();stop();
 if(stage===3){form.reset();showStage(0);reveal();return}
 if(!stage&&!choices.some(x=>x.checked)){$('#notice').textContent='Choose a service or select “Help me decide”.';return}
 for(const el of sets[stage].elements)if(!el.reportValidity())return;
 showStage(stage+1);if(stage===3)form.reset();reveal()
};
$('#back').onclick=()=>{showStage(stage-1);reveal()};
function jump(id){stop();scrollTo({top:scrollY+$(id).getBoundingClientRect().top-(cap+16),behavior:reduced.matches?'instant':'smooth'})}
$('#estimate').onclick=()=>{showStage(0);systems.forEach((el,i)=>choices[i].checked=el.checked);choices[5].checked=!choices.slice(0,5).some(el=>el.checked);$('#property').querySelectorAll('select')[2].selectedIndex=Math.min(4,1+Math.floor(bill.value/100));jump('#quote')};
$('#survey').onclick=$('#heroQuote').onclick=()=>jump('#quote');
$('#journey').addEventListener('pointerdown',stop);
function timeline(){
 const first=$('#savings').getBoundingClientRect().top+scrollY-tourStage.clientHeight-cap;
 const last=$('#quote').getBoundingClientRect().top+scrollY-(cap+16);
 if(scrollY<first)return 2.28*scrollY/first;
 if(scrollY<last)return 2.28+.25*(scrollY-first)/(last-first);
 return 2.53+.23*clamp((scrollY-last)/Math.max(1,height()-last))
}

resize()
if('ResizeObserver' in window)new ResizeObserver(resize).observe(siteHeader);
if(location.hash==="#calculator")requestAnimationFrame(()=>scrollTo({top:$('#savings').getBoundingClientRect().top+scrollY-(cap+16),behavior:"instant"}));
if(location.hash==="#pump")requestAnimationFrame(()=>scrollTo({top:($('#savings').getBoundingClientRect().top+scrollY-window.innerHeight)/2.28,behavior:"instant"}));

})();