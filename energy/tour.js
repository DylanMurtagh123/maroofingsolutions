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
function go(i){stop();if(i===6||i===7)return jump(i===6?'#savings':'#quote');scrollTo({top:i===8?height():($('#savings').getBoundingClientRect().top+scrollY-window.innerHeight)*scenes[Math.max(0,i)%9][0]/2.28,behavior:reduced.matches?'instant':'smooth'})}
scenes.forEach(([t,title],i)=>{let b=document.createElement('button');b.textContent=title;b.onclick=()=>go(i);if(i===8)return;if(i)$('nav').append(b);});
$('#brand').onclick=()=>go(0);$('#action').onclick=()=>go(scene===8?0:1);$('#prev').onclick=()=>go(scene-1);$('#next').onclick=()=>go(scene+1);
function tick(now){if(!auto)return;let t=clamp((now-epoch)/63480);scrollTo({top:t*height(),behavior:'instant'});if(t===1)stop();else requestAnimationFrame(tick)}
$('#play').onclick=()=>{if(auto)return stop();epoch=performance.now()-63480*(p>2.75?0:scrollY/height());auto=true;$('#play').textContent='Ⅱ';$('#play').ariaLabel='Pause tour';requestAnimationFrame(tick)};
for(const e of ['wheel','touchstart','keydown'])addEventListener(e,stop,{passive:true});
const cache=new Map(),videos=new Map(),starts=[0,121,243,364,425];
const group=i=>starts.filter(x=>x<=i).pop();
let videoMode=document.body.hasAttribute('data-video'),direction=1,prevP=0;
const small=()=>innerWidth<760||navigator.connection?.saveData;
function load(i){
 if(cache.has(i)){const hit=cache.get(i);if(i===wanted)hit.fetchPriority='high';return hit}
 const im=new Image();cache.set(i,im);
 im.decoding='async';im.fetchPriority=i===wanted?'high':'low';
 im.onload=async()=>{
  try{await im.decode()}catch{}
  if(cache.get(i)!==im)return;
  if(i===wanted||(!videoMode&&group(i)===group(wanted)&&Math.abs(i-wanted)<Math.abs(shown-wanted)))paint(i)
 };
 im.onerror=()=>{if(cache.get(i)===im&&i===wanted)$('#error').textContent='Frame unavailable. Please reload.'};
 im.src='energy/frames/'+String(i).padStart(3,'0')+'.jpg';return im
}
function clip(start){
 if(videos.has(start))return videos.get(start);
 const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';
 videos.set(start,v);
 v.onloadedmetadata=v.onloadeddata=v.onseeked=()=>{
  if(!videoMode||group(wanted)!==start||wanted===0||wanted===363||v.seeking)return;
  if(v.readyState>=2&&v.frame!=null){draw(v,v.frame);shown=v.frame}
  seek(v,start)
 };
 v.onerror=()=>{videoMode=false;$('#error').textContent='Using original frames instead of video';update()};
 v.src='energy/clips/'+start+'.mp4';return v
}
function seek(v,start){
 if(!v.readyState||v.seeking)return;
 if(v.frame===wanted){if(v.readyState>=2){draw(v,wanted);shown=wanted}return}
 v.frame=wanted;v.currentTime=(wanted-start+.25)/24
}
function stream(i){
 const forward=p>=prevP;
 if(i!==wanted)direction=group(i)===group(wanted)?Math.sign(i-wanted):(p>1.41&&p<=1.65||p>2.21)?-1:1;
 prevP=p;wanted=i;
 for(const id of ['loft','night']){
  const el=$('#'+id);if(!el.hasAttribute('src')&&(id==='loft'?p>.86&&p<1.67:p>2.01))el.src=el.dataset.src
 }
 const keep=new Set([0]);
 const add=j=>{if(j>=0&&j<547){keep.add(j);load(j)}};
 const still=reduced.matches||i===0||i===363;
 if(!videoMode||still){add(i);if(shown!==i||i===0)paint(i)}
 if(!reduced.matches){
  const start=group(i);
  if(videoMode){
   if(!still)seek(clip(start),start);
   const next=p>.39&&p<.45?121:p>.66&&p<.72?243:p>1.32&&p<1.41?0:p>1.56&&p<1.65?425:p>2.13&&p<2.21?0:null;
   if(next!==null&&forward&&!navigator.connection?.saveData)clip(next);
   for(const [k,v] of videos)if(k!==start&&k!==next){v.onloadedmetadata=v.onloadeddata=v.onseeked=v.onerror=null;v.removeAttribute('src');v.load();videos.delete(k)}
  }else{
   const ahead=small()?4:8;
   for(let k=1;k<=ahead;k++){
    const j=i+k*direction;
    if(j>=0&&j<547&&group(j)===start)add(j)
   }
   for(let k=1;k<=3;k++){const j=i-k*direction;if(cache.has(j))keep.add(j)}
   const next=p>.39&&p<.45?121:p>.66&&p<.72?243:p>1.32&&p<1.41?120:p>1.56&&p<1.65?425:p>2.13&&p<2.21?25:null;
   if(next!==null&&forward)add(next)
  }
  if(i===363&&p<1.09)for(let k=355;k<=363;k++)add(k)
 }
 for(const [k,im] of cache)if(!keep.has(k)){cache.delete(k);im.onload=im.onerror=null;if(im.complete===false)im.removeAttribute('src')}
}
let cropped=true;
$('#crop').onclick=()=>{cropped=!cropped;$('#crop').textContent=cropped?'Show original':'Show crop';paint(wanted)};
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

function draw(im,index){
let w=canvas.width,h=canvas.height,s=Math.max(w/1440,h/810),W=1440*s,H=810*s;
let focus=index>=425?.545+.13*Math.sin(Math.PI*(index-425)/121):index<=120?.545:index<243?.545+.25*Math.sin(Math.PI*(index-121)/121):.55+.15*Math.sin(Math.PI*(index-243)/120)-.06*(index-243)/120;
let x=Math.min(0,Math.max(w-W,w*.5-W*focus)),y=(h-H)*.5;
if(w<h){W*=.75;H*=.75;W=Math.max(W,w);H=W*9/16;y=h*.075;x=Math.min(0,Math.max(w-W,w*.5-W*focus));ctx.fillStyle='#0b1520';ctx.fillRect(0,0,w,h)}
if(index===0){const r=w/innerWidth;Object.assign($('#night').style,{left:x/r+'px',top:y/r+'px',width:W/r+'px',height:H/r+'px'})}
ctx.imageSmoothingQuality="high";
if(index>=364&&index<425){
 const f=index-364;
 const t=smooth(f/22),q=smooth((f-25)/96);
 const width=1-.5*t+.5*q;
 const left=cropped?(1-width)*.53*smooth((f-70)/24):0;
 const top=cropped?(1-width)*(1-smooth((f-16)/27)):0;
 x=(w-W)*(.49+.05*q);y=w<h?h*.075:(h-H)*.5;
 ctx.drawImage(im,left*(im.videoWidth||im.width),top*(im.videoHeight||im.height),width*(im.videoWidth||im.width),width*(im.videoHeight||im.height),x,y,W,H)
}else {ctx.drawImage(im,x,y,W,H);}if(index===0)dusk(x,y,W,H);return [x,y,W,H]}
function paint(i){let im=cache.get(i);if(!im?.naturalWidth)return;draw(im,i);shown=i}
const motes=$('#motes');
let seed=795;
const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
for(let j=0;j<72;j++){
 const el=document.createElement('i'),depth=rnd(),size=.6+depth**3*1.9;
 el.style.cssText='left:'+(8+38*(rnd()+rnd()))+'%;top:'+(21+27*(rnd()+rnd()))+'%;width:'+size+'px;height:'+size+'px;--time:'+(5+rnd()*10)+'s;--delay:-'+(rnd()*25)+'s;--bend:'+(rnd()*14-7)+'px;--dx:'+(rnd()*26-13)+'px;--end:'+(rnd()*39-18)+'px;--dy:-'+(17+depth*36)+'px;--glint:'+(.24+rnd()*.48);
 motes.append(el)
}
const film=$('#film'),fc=film.getContext('2d'),loftCache=new Map();
let frameGoal=-1,lastFrame=-1,way=1;
function showFrame(j,im){
 if(!im.naturalWidth||frameGoal<0||loftCache.get(j)!==im)return;
 if(j!==frameGoal&&lastFrame>=0&&Math.abs(j-frameGoal)>=Math.abs(lastFrame-frameGoal))return;
 if(j!==lastFrame)fc.drawImage(im,0,0,1920,1080);
 lastFrame=j;film.hidden=false;
}
function animateLoft(variant){
 const active=variant!=='A'&&!reduced.matches&&p>.94&&p<1.63;
 const target=active?Math.round(120*range(1.112,1.54)):-1;
 if(!active){frameGoal=lastFrame=-1;film.hidden=true;loftCache.clear();return}
 if(target===frameGoal)return;
 way=frameGoal<0?(target>60?-1:1):Math.sign(target-frameGoal);
 frameGoal=target;
 const ahead=small()?3:6;
 for(const [k,im] of loftCache){
  const delta=(k-target)*way;
  if(delta < -2||delta>ahead){loftCache.delete(k);im.onload=im.onerror=null;if(im.complete===false)im.removeAttribute('src')}
 }
 for(let n=0;n<=ahead;n++){
  const k=target+n*way;
  if(k<0||k>120)break;
  if(loftCache.has(k)){if(n===0)showFrame(k,loftCache.get(k));continue}
  const im=new Image();loftCache.set(k,im);im.decoding='async';
  im.fetchPriority=n?'low':'high';
  im.onload=()=>showFrame(k,im);
  im.onerror=()=>{if(k===frameGoal){film.hidden=true;lastFrame=-1}};
  im.src='energy/loft-film/'+String(k).padStart(3,'0')+'.jpg';
  if(im.complete&&im.naturalWidth)showFrame(k,im)
 }
}
const chooser=$('#versions');
if(chooser)chooser.onchange=()=>{frameGoal=lastFrame=-1;film.hidden=true;loftCache.clear();update()};

function update(){
 const bounds=host.getBoundingClientRect();
 document.body.classList.toggle('in-energy',bounds.bottom>window.innerHeight-2);
 host.style.setProperty('--bar',Math.max(0,bounds.top-cap+10)+'px');
 if(bounds.bottom<0){stop();return}
p=timeline();host.classList.toggle('end',p>=2.28&&p<2.74);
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
const variant=chooser?chooser.value:'C';const loft=$('#loftLayer');animateLoft(variant);
loft.style.opacity=reduced.matches?lift:range(1.085,1.237)-range(1.47,1.55);
const glide=reduced.matches?0:range(1.085,1.55);
loft.style.transformOrigin='65% 43%';
loft.style.transform='scale('+(1+(variant==='A'?.085:0)*glide)+')';
motes.hidden=variant==="B"||reduced.matches||+loft.style.opacity===0;
motes.style.opacity=+loft.style.opacity*(variant==="C"?.76:1);
motes.style.transformOrigin='65% 43%';
motes.style.transform='scale('+(1+.17*glide)+')';
canvas.style.transformOrigin='50% 0%';
canvas.style.transform=lift>0&&p<1.41?'scale('+(1+.045*lift)+')':'none';
canvas.style.filter=lift>0&&lift<1&&p<1.41?'brightness('+(1-.45*lift)+')':'none';
$('#crop').hidden=true;
stream(i);
if(i===363&&p<1.09&&!timer&&!reduced.matches){for(let k=355;k<=363;k++)load(k);timer=setInterval(()=>{if(shown!==363||document.hidden)return;let im=cache.get(355+fan++%9);if(!im?.naturalWidth||!cache.get(363)?.naturalWidth)return;let [x,y,W,H]=draw(cache.get(363),363);ctx.save();try{ctx.beginPath();ctx.ellipse(x+.486*W,y+.506*H,.068*W,.226*H,0,0,7);ctx.clip();ctx.drawImage(im,x,y,W,H);}finally{ctx.restore()}},1000/24)}
if((i!==363||p>=1.09||reduced.matches)&&timer){clearInterval(timer);timer=0;paint(i)}}
function resize(){measure();let r=Math.min(2,devicePixelRatio,3200/innerWidth);canvas.width=Math.round(tourStage.clientWidth*r);canvas.height=Math.round(tourStage.clientHeight*r);shown=-1;update()}
addEventListener('resize',resize);let pending=false;addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;update()})}},{passive:true});reduced.addEventListener('change',update);
$('#night').onload=()=>{if(wanted===0)paint(0)};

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
 const first=$('#savings').getBoundingClientRect().top+scrollY-window.innerHeight;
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