'use strict';
(()=>{
const $=id=>document.getElementById(id), E={open:$('openFile'),demo:$('demo'),error:$('error'),controls:$('controls'),title:$('title'),play:$('play'),repeat:$('repeat'),metro:$('metro'),beats:$('beats'),status:$('status'),tempo:$('tempo'),tempoOut:$('tempoOut'),master:$('master'),masterOut:$('masterOut'),voices:$('voiceControls'),scoreBox:$('scoreBox'),meterHint:$('meterHint'),zoom:$('zoom'),scroll:$('scroll'),stage:$('stage'),image:$('image'),measure:$('measure'),cursor:$('cursor')};
const AC=window.AudioContext||window.webkitAudioContext, T={recorder:'Frauta doce',xylo:'Xilófono',piano:'Piano'};
let score=null, trackUI=[],ctx=null,master=null,r=null,pending=false,token=0,timer=0,raf=0,lastText='',pulse=0,measureForce=-1;
function tag(t,props={},txt){const n=document.createElement(t);for(const [k,v] of Object.entries(props)){if(k==='class')n.className=v;else if(k==='value')n.value=v;else n.setAttribute(k,v)}if(txt)n.textContent=txt;return n}
function err(s){E.error.textContent=s;E.error.hidden=false}
function status(s){if(s!==lastText){E.status.textContent=s;lastText=s}}
function flash(i){Array.from(E.beats.children).forEach((e,j)=>e.classList.toggle('on',j===i))}
function clean(){E.measure.hidden=true;E.cursor.hidden=true;flash(-1);measureForce=-1}
function resetUI(){E.play.textContent='▶ Comezar';E.play.classList.remove('stop');E.tempo.disabled=false;clean()}
function nodeGain(value,destination){const n=ctx.createGain();n.gain.value=value;n.connect(destination);return n}
function smooth(n,v){if(!n||!ctx)return;n.gain.cancelScheduledValues(ctx.currentTime);n.gain.setTargetAtTime(v,ctx.currentTime,.018)}
function updateTrack(i){if(!r?.tracks[i])return;const t=trackUI[i];smooth(r.tracks[i],t.enabled.checked?Number(t.vol.value)/100:0)}
function createVoice(v,i){
 const card=tag('article',{class:'voice-card'});
 const row=tag('div',{class:'voice-title'}), nm=tag('strong',{},v.name), check=tag('label',{class:'toggle'}), on=tag('input',{type:'checkbox','aria-label':'Escoitar '+v.name});on.checked=true;check.append(on,document.createTextNode(' Escoitar'));row.append(nm,check);
 const grid=tag('div',{class:'grid'}), a=tag('div',{class:'field'}), b=tag('div',{class:'field'}), select=tag('select',{'aria-label':'Timbre de '+v.name});
 for(const [k, label] of Object.entries(T))select.append(tag('option',{value:k},label));select.value=v.timbre;
 const vol=tag('input',{type:'range',min:'0',max:'100',value:String(v.volume),'aria-label':'Volume de '+v.name}), out=tag('output',{},v.volume+'%'), slider=tag('div',{class:'slider'});slider.append(vol,out);
 a.append(tag('span',{class:'label'},'Instrumento'),select);b.append(tag('span',{class:'label'},'Volume'),slider);grid.append(a,b);
 card.append(row,grid);E.voices.append(card);trackUI.push({enabled:on,timbre:select,vol});
 on.addEventListener('change',()=>updateTrack(i));vol.addEventListener('input',()=>{out.textContent=vol.value+'%';updateTrack(i)});
}
function load(data){
 AGM.validate(data);stop();
 score=data;document.title=score.title+' · A Guía Musical';E.title.textContent=score.title;E.image.src=score.image;E.image.alt='Partitura '+score.title;
 E.tempo.value=score.tempo;E.tempoOut.textContent=String(score.tempo);E.voices.replaceChildren();trackUI=[];score.voices.forEach(createVoice);
 pulse=AGM.pulseLength(score.meter);const pulses=Math.round(AGM.duration(score.meter)/pulse);
 E.beats.replaceChildren();for(let i=0;i<pulses;i++)E.beats.append(tag('span',{class:'beat'}));
 E.meterHint.textContent=score.meter.n+'/'+score.meter.d+' · '+score.measures.length+' compases · '+score.voices.length+' voces';
 E.controls.hidden=false;E.scoreBox.hidden=false;E.error.hidden=true;status('Preparados?');clean();E.scroll.scrollLeft=0;
}
function oscillator(f,start,end,amp,dest,run,shape){
 const o=ctx.createOscillator(),g=ctx.createGain();
 o.type='sine';o.frequency.value=f;
 const dur=end-start,attack=Math.min(shape.attack,dur*.2),release=Math.min(shape.release,dur*.3),hold=Math.max(attack+.001,dur-release);
 g.gain.setValueAtTime(.0001,start);
 g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),start+attack);
 const decay=Math.min(start+hold,start+attack+shape.decay);
 g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp*shape.sustain),decay);
 if(start+hold>decay)g.gain.setValueAtTime(Math.max(.0002,amp*shape.sustain),start+hold);
 g.gain.exponentialRampToValueAtTime(.0001,end);
 o.connect(g);g.connect(dest);run.nodes.add(o);
 o.onended=()=>{run.nodes.delete(o);try{o.disconnect();g.disconnect()}catch(_){}};
 o.start(start);o.stop(end+.008);
}
function sound(midi,start,duration,destination,run,timbre,polyCount){
 const f=440*2**((midi-69)/12),end=start+Math.max(.018,duration*.9);
 // Redución de amplitude para acordes e partituras con moitas voces.
 const scale=1/Math.sqrt(Math.max(1,polyCount))*Math.min(1,2.2/Math.sqrt(score.voices.length));
 let harmonics,shape;
 if(timbre==='xylo'){harmonics=[[1,.18],[3.99,.034],[8.95,.009]];shape={attack:.004,release:.03,decay:.07,sustain:.12}}
 else if(timbre==='piano'){harmonics=[[1,.15],[2,.035],[3,.018],[4,.01],[5,.004]];shape={attack:.006,release:.04,decay:.12,sustain:.28}}
 else{harmonics=[[1,.17],[2,.024],[3,.014],[4,.004]];shape={attack:.022,release:.045,decay:.04,sustain:.86}}
 for(const [h,a] of harmonics)if(f*h<ctx.sampleRate*.45)oscillator(f*h,start,end,a*scale,destination,run,shape);
}
function click(t,accent,destination,run){oscillator(accent?1260:880,t,t+.065,accent?.10:.065,destination,run,{attack:.003,release:.045,decay:.008,sustain:.38})}
function timeline(){
 const len=AGM.duration(score.meter), total=len*score.measures.length, events=[];
 for(let m=0;m<score.measures.length;m++){
   for(let b=0;b<len-.00001;b+=pulse)events.push({at:m*len+b,kind:'click',accent:b===0});
   score.voices.forEach((v,i)=>{for(const e of v.bars[m])if(e.notes.length)events.push({at:m*len+e.at,kind:'note',dur:e.dur,notes:e.notes,track:i})});
 }
 events.sort((a,b)=>a.at-b.at);return{len,total,events};
}
function schedule(run){
 if(r!==run||ctx.state!=='running')return;
 const now=ctx.currentTime,horizon=now+.16;
 while(run.countIndex<run.countPulses){
   const t=run.start+(run.countIndex-run.countPulses)*pulse*run.sec;
   if(t>horizon)break;
   const i=run.countIndex++;if(t>=now-.07)click(Math.max(now+.004,t),i%run.pulsesPerMeasure===0,run.count,run);
 }
 while(run.cycle<run.endCycle){
   const e=run.events[run.eventIndex], t=run.start+(run.cycle*run.total+e.at)*run.sec;
   if(t>horizon)break;
   if(t>=now-.07){
     const at=Math.max(now+.004,t);
     if(e.kind==='click')click(at,e.accent,run.metro,run);
     else{const tr=e.track;for(const p of e.notes)sound(p,at,e.dur*run.sec,run.tracks[tr],run,trackUI[tr].timbre.value,e.notes.length)}
   }
   if(++run.eventIndex>=run.events.length){run.eventIndex=0;run.cycle++}
 }
}
function currentBeat(run){return (ctx.currentTime-run.start)/run.sec}
function draw(run){
 if(r!==run)return;
 const beat=currentBeat(run);
 if(beat>=run.total*run.endCycle){stop(true);return}
 if(beat<0){
   const i=Math.max(0,Math.floor((beat+run.countPulses*pulse)/pulse));status('Entrada: '+Math.min(run.countPulses,i+1)+' / '+run.countPulses);flash(i%run.pulsesPerMeasure);E.measure.hidden=true;E.cursor.hidden=true;
 }else{
   const t=beat%run.total,m=Math.min(score.measures.length-1,Math.floor(t/run.len)), local=t-m*run.len, box=score.measures[m], rect=box.rect;
   status('Compás '+(m+1)+' de '+score.measures.length);flash(Math.min(run.pulsesPerMeasure-1,Math.floor(local/pulse)));
   if(rect){
     E.measure.hidden=false;E.cursor.hidden=false;
     E.measure.style.left=100*rect.x+'%';E.measure.style.top=100*rect.y+'%';E.measure.style.width=100*rect.w+'%';E.measure.style.height=100*rect.h+'%';
     let x=rect.x+rect.w*Math.min(.99,local/run.len);
     if(box.anchors?.length){x=box.anchors[0].x;for(const a of box.anchors)if(local+1e-6>=a.at)x=a.x}
     E.cursor.style.left=100*x+'%';E.cursor.style.top=100*rect.y+'%';E.cursor.style.height=100*rect.h+'%';
     if(E.stage.classList.contains('zoom')&&measureForce!==m){
       measureForce=m;const px=E.stage.clientWidth*(rect.x+rect.w/2),vw=E.scroll.clientWidth;E.scroll.scrollTo({left:Math.max(0,px-vw/2),behavior:'smooth'});
     }
   }else{E.measure.hidden=true;E.cursor.hidden=true}
 }
 raf=requestAnimationFrame(()=>draw(run));
}
async function start(){
 if(!score||pending||r)return;pending=true;const id=++token;E.play.disabled=true;E.error.hidden=true;
 try{
   if(!AC)throw new Error('Web Audio non dispoñible');
   if(!ctx){ctx=new AC();master=nodeGain(Number(E.master.value)/100*.8,ctx.destination)}
   await ctx.resume();if(id!==token||document.hidden)return;
   if(ctx.state!=='running')throw new Error('Audio suspendido');
   const {len,total,events}=timeline(),sec=60/Number(E.tempo.value),pulsesPerMeasure=Math.round(len/pulse);
   // Dous compases de entrada se hai un ou dous pulsos; un compás nos demais.
   const countPulses=pulsesPerMeasure<=2?pulsesPerMeasure*2:pulsesPerMeasure;
   const bus=nodeGain(1,master);
   const run={len,total,events,sec,countPulses,pulsesPerMeasure,start:ctx.currentTime+.12+countPulses*pulse*sec,countIndex:0,eventIndex:0,cycle:0,endCycle:E.repeat.checked?Infinity:1,bus,nodes:new Set()};
   run.count=nodeGain(1,bus);run.metro=nodeGain(E.metro.checked?1:0,bus);run.tracks=trackUI.map(t=>nodeGain(t.enabled.checked?Number(t.vol.value)/100:0,bus));r=run;
   E.tempo.disabled=true;E.play.textContent='■ Parar';E.play.classList.add('stop');status('Preparados…');clean();
   schedule(run);timer=setInterval(()=>schedule(run),25);raf=requestAnimationFrame(()=>draw(run));
 }catch(e){err('Non foi posible iniciar o audio. Revisa o volume do dispositivo e volve probar.');resetUI()}
 finally{pending=false;E.play.disabled=false}
}
function stop(done=false){
 ++token;if(timer)clearInterval(timer);timer=0;if(raf)cancelAnimationFrame(raf);raf=0;
 const run=r;r=null;
 if(run){
   const now=ctx.currentTime;
   try{run.bus.gain.cancelScheduledValues(now);run.bus.gain.setTargetAtTime(0,now,.01)}catch(_){}
   for(const o of run.nodes)try{o.stop(now+.035)}catch(_){}
   setTimeout(()=>{for(const n of [...run.tracks,run.count,run.metro,run.bus])try{n.disconnect()}catch(_){}},100);
 }
 resetUI();status(done?'Moi ben!':'Preparados?');
}
E.play.addEventListener('click',()=>r?stop():start());
E.repeat.addEventListener('change',()=>{if(r)r.endCycle=E.repeat.checked?Infinity:Math.max(1,Math.floor(Math.max(0,currentBeat(r))/r.total)+1)});
E.metro.addEventListener('change',()=>{if(r)smooth(r.metro,E.metro.checked?1:0)});
E.tempo.addEventListener('input',()=>E.tempoOut.textContent=E.tempo.value);
E.master.addEventListener('input',()=>{E.masterOut.textContent=E.master.value+'%';smooth(master,Number(E.master.value)/100*.8)});
E.zoom.addEventListener('click',()=>{const z=E.stage.classList.toggle('zoom');E.zoom.textContent=z?'Ver partitura completa':'Ampliar partitura';if(!z)E.scroll.scrollLeft=0;measureForce=-1});
E.demo.addEventListener('click',()=>{try{load(AGM_DEMO)}catch(e){err(e.message)}});
E.open.addEventListener('change',async()=>{const f=E.open.files[0];if(!f)return;try{if(f.size>40_000_000)throw new Error('Ficheiro demasiado grande.');load(JSON.parse(await f.text()))}catch(e){err(e.message)}finally{E.open.value=''}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(r||pending))stop()});window.addEventListener('pagehide',()=>{if(r||pending)stop()});
(async()=>{
 const slug=new URLSearchParams(location.search).get('partitura');
 if(!slug){load(AGM_DEMO);return}
 document.body.classList.add('embed');
 if(!/^[a-z0-9][a-z0-9-]{0,80}$/.test(slug)){err('Nome da partitura incorrecto.');return}
 if(location.protocol==='file:'&&slug==='para-tocar-xuntos'){load(AGM_DEMO);return}
 try{const response=await fetch('partituras/'+slug+'.json',{cache:'no-cache'});if(!response.ok)throw new Error('non atopada');load(await response.json())}
 catch(e){if(slug==='para-tocar-xuntos'){load(AGM_DEMO);return}err('Non se puido cargar a partitura «'+slug+'». Comproba que o JSON está na carpeta partituras.')}
})();
})();
