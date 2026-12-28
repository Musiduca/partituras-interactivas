'use strict';
(()=>{
const $=id=>document.getElementById(id), E={open:$('openFile'),demo:$('demo'),error:$('error'),controls:$('controls'),title:$('title'),play:$('play'),repeat:$('repeat'),metro:$('metro'),drumPanel:$('drumPanel'),rhythm:$('rhythm'),drumVolume:$('drumVolume'),drumOut:$('drumOut'),rhythmHint:$('rhythmHint'),beats:$('beats'),status:$('status'),tempo:$('tempo'),tempoOut:$('tempoOut'),master:$('master'),masterOut:$('masterOut'),voices:$('voiceControls'),scoreBox:$('scoreBox'),meterHint:$('meterHint'),zoom:$('zoom'),follow:$('followScore'),scroll:$('scroll'),stage:$('stage'),image:$('image'),measure:$('measure'),cursor:$('cursor'),guidePanel:$('guidePanel'),guideToggle:$('guideToggle'),guideNote:$('guideNote'),guideBody:$('guideBody'),guideInstrument:$('guideInstrument'),guideHint:$('guideHint'),guideSelect:$('guideSelect'),guidePicker:$('guidePicker')};
const AC=window.AudioContext||window.webkitAudioContext, T={recorder:'Frauta doce',xylo:'Xilófono',piano:'Piano'};
const natural=[60,62,64,65,67,69,71,72,74,76,77,79,81,83,84], colors={0:'#e46c72',2:'#eda056',4:'#e8cf64',5:'#83bc83',7:'#76c3d6',9:'#6796d5',11:'#e8a7c7'};
const pastel={0:'#fbe3e5',2:'#fce9d8',4:'#fff4cb',5:'#e1f1dc',7:'#dff4f8',9:'#dfe9fb',11:'#f9e3ef'};
const recorderCenters={60:33,62:98,64:151,65:217,67:274,69:335,71:389,72:455,74:512};
const recorderSprite='data:image/webp;base64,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';
const instQuery={frauta:'recorder',xilofono:'xylo',piano:'piano'};
const has=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
let guideMode=null,guideKeys=new Map(),guideVoice=0,guideFrame=[],guideText='';
let pianoPractice=false,previousTimbres=null,manualRun={nodes:new Set()},manualBus=null,manualPressed=new Map(),manualEpoch=0;
const handKeys={KeyA:48,KeyS:50,KeyD:52,KeyF:53,KeyG:55,KeyH:60,KeyJ:62,KeyK:64,KeyL:65,Semicolon:67};
const handLabels={48:'A',50:'S',52:'D',53:'F',55:'G',60:'H',62:'J',64:'K',65:'L',67:'Ñ'};
let score=null, trackUI=[],ctx=null,master=null,r=null,pending=false,token=0,timer=0,raf=0,lastText='',pulse=0,measureForce=-1;
let drumKit=null, rhythmCatalogPromise=null, rhythmChoices=[], rhythmEpoch=0;
const drumTypes=new Set(['kick','snare','hat','ride','clap','tamb']);
function validRhythm(d){
 if(!d||d.schema!=='agm-rhythm-v1'||!(/^[a-z0-9][a-z0-9-]{0,60}$/).test(d.id)||typeof d.label!=='string'||!AGM.validMeter(d.meter)||!Array.isArray(d.bars)||!d.bars.length||d.bars.length>64)return false;
 const len=AGM.duration(d.meter);
 return d.bars.every(b=>Array.isArray(b)&&b.length<=128&&b.every(e=>e&&Number.isFinite(e.at)&&e.at>=0&&e.at<len&&drumTypes.has(e.hit)&&Number.isFinite(e.vel)&&e.vel>=0&&e.vel<=1));
}
function getRhythms(){
 if(rhythmCatalogPromise)return rhythmCatalogPromise;
 rhythmCatalogPromise=(async()=>{
   if(Array.isArray(window.AGM_RHYTHMS))return window.AGM_RHYTHMS.filter(validRhythm);
   const response=await fetch('ritmos/index.json',{cache:'no-cache'});if(!response.ok)throw new Error('Índice de ritmos non dispoñible');
   const manifest=await response.json();if(manifest.schema!=='agm-rhythms-v1'||!Array.isArray(manifest.files))throw new Error('Índice de ritmos incorrecto');
   const files=[...new Set(manifest.files)].filter(f=>typeof f==='string'&&/^[a-z0-9][a-z0-9-]{0,60}\.json$/.test(f)).slice(0,100);
   const results=await Promise.allSettled(files.map(async f=>{const res=await fetch('ritmos/'+f,{cache:'no-cache'});if(!res.ok)throw new Error(f);const data=await res.json();if(!validRhythm(data)||data.id+'.json'!==f)throw new Error(f);return data}));
   return results.filter(x=>x.status==='fulfilled').map(x=>x.value);
 })().catch(()=>{rhythmCatalogPromise=null;return false});
 return rhythmCatalogPromise;
}
function defaultRhythm(){
 const q=new URLSearchParams(location.search).get('ritmo');
 if(q!==null)return q;
 if(typeof score.rhythm==='string')return score.rhythm;
 return /^Eye of the Tiger\b/i.test(score.title)?'rock':'none';
}
function updateRhythm(){
 E.drumOut.textContent=E.drumVolume.value+'%';
 E.drumVolume.disabled=E.rhythm.value==='none'||E.rhythm.disabled;
 if(!r)return;
 smooth(r.drum,Number(E.drumVolume.value)/100);
 for(const [id,bus] of r.rhythmGains)smooth(bus,id===E.rhythm.value?1:0);
}
async function setRhythms(){
 const epoch=++rhythmEpoch;rhythmChoices=[];E.rhythm.replaceChildren();E.rhythm.append(tag('option',{value:'none'},'Cargando ritmos…'));E.rhythm.value='none';E.rhythm.disabled=true;E.drumVolume.disabled=true;E.rhythmHint.hidden=true;E.drumPanel.hidden=false;E.play.disabled=true;
 const catalog=await getRhythms();
 if(epoch!==rhythmEpoch)return;
 E.rhythm.replaceChildren();E.rhythm.append(tag('option',{value:'none'},'Sen acompañamento'));
 rhythmChoices=(catalog||[]).filter(p=>p.meter.n===score.meter.n&&p.meter.d===score.meter.d);
 const ids=new Set();rhythmChoices=rhythmChoices.filter(p=>!ids.has(p.id)&&ids.add(p.id));
 rhythmChoices.forEach(p=>E.rhythm.append(tag('option',{value:p.id},p.label)));
 const wanted=defaultRhythm();E.rhythm.value=rhythmChoices.some(p=>p.id===wanted)?wanted:'none';
 E.rhythm.disabled=!rhythmChoices.length;E.drumPanel.hidden=!!catalog&&!rhythmChoices.length;
 if(!catalog){E.rhythmHint.hidden=false;E.rhythmHint.textContent='Non se puideron cargar os ritmos. A partitura pódese seguir tocando sen acompañamento.'}
 if(E.rhythm.value!=='none')E.metro.checked=false;
 E.play.disabled=false;updateRhythm();
}

function tag(t,props={},txt){const n=document.createElement(t);for(const [k,v] of Object.entries(props)){if(k==='class')n.className=v;else if(k==='value')n.value=v;else n.setAttribute(k,v)}if(txt)n.textContent=txt;return n}

let followScore=true, followMeasure=-1, layoutTicket=0, followAvailable=true;
const clampScore=(x,a,b)=>Math.max(a,Math.min(b,x));
function activeRect(){
 return score?.measures[followMeasure]?.rect||score?.measures.find(m=>m.rect)?.rect||null;
}
function setFollowUI(){
 E.follow.disabled=!followAvailable;
 E.follow.setAttribute('aria-pressed',String(followScore&&followAvailable));
 E.follow.textContent=followScore&&followAvailable?'Seguir compás ✓':'Seguir compás';
 E.follow.title=followAvailable?(followScore?'Desactiva para ver a partitura completa':'Activa para seguir o compás nunha ventá'):'Esta partitura non ten compases marcados';
 E.scroll.classList.toggle('follow',followScore&&followAvailable);
}
function fitScoreWindow(){
 if(!score||!E.stage.clientHeight)return;
 if(!followScore||!followAvailable){
   for(const k of ['--score-window','--score-pad-top','--score-pad-bottom'])E.scroll.style.removeProperty(k);
   return;
 }
 const rects=score.measures.map(m=>m.rect).filter(Boolean);
 const sh=E.stage.clientHeight;
 const largest=Math.max(...rects.map(rect=>rect.h*sh));
 // Fixed per score/zoom level (no resizing between bars); try to fit a complete system.
 const preferred=clampScore((window.innerHeight||800)*.31,175,300);
 const height=Math.ceil(Math.min(sh,Math.max(preferred,Math.min(450,largest+42))))+2;
 const css=(k,value)=>{const v=Math.round(value)+'px';if(E.scroll.style.getPropertyValue(k)!==v)E.scroll.style.setProperty(k,v)};
 css('--score-window',height);
 const vh=E.scroll.clientHeight||height;
 const centers=rects.map(rect=>(rect.y+rect.h/2)*sh);
 // Only the minimum blank space required at the extremes, to centre the first/last system.
 css('--score-pad-top',Math.max(0,vh/2-Math.min(...centers)));
 css('--score-pad-bottom',Math.max(0,vh/2-(sh-Math.max(...centers))));
}
function centreScore(rect,instant=false){
 if(!rect||!E.stage.clientHeight||!E.scroll.clientHeight)return;
 const sc=E.scroll,stage=E.stage;
 const sr=sc.getBoundingClientRect(),tr=stage.getBoundingClientRect();
 const sy=tr.top-sr.top-sc.clientTop+sc.scrollTop,sx=tr.left-sr.left-sc.clientLeft+sc.scrollLeft;
 const top=followScore&&followAvailable?clampScore(sy+stage.clientHeight*(rect.y+rect.h/2)-sc.clientHeight/2,0,Math.max(0,sc.scrollHeight-sc.clientHeight)):sc.scrollTop;
 const left=stage.classList.contains('zoom')?clampScore(sx+stage.clientWidth*(rect.x+rect.w/2)-sc.clientWidth/2,0,Math.max(0,sc.scrollWidth-sc.clientWidth)):0;
 // Do not start a fresh smooth scroll for tiny differences on the same line.
 if(Math.abs(top-sc.scrollTop)<3&&Math.abs(left-sc.scrollLeft)<3)return;
 sc.scrollTo({top,left,behavior:instant||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
function layoutScore(instant=true){
 if(!score)return;
 fitScoreWindow();
 if(followScore&&followAvailable||E.stage.classList.contains('zoom'))centreScore(activeRect(),instant);
}
function requestScoreLayout(){
 if(layoutTicket)cancelAnimationFrame(layoutTicket);
 layoutTicket=requestAnimationFrame(()=>{layoutTicket=0;layoutScore(true);});
}
function resetScorePosition(){
 followMeasure=-1;measureForce=-1;
 followAvailable=score.measures.some(m=>m.rect);
 setFollowUI();
 E.scroll.scrollLeft=0;E.scroll.scrollTop=0;
 requestScoreLayout();
}
E.image.addEventListener('load',requestScoreLayout);
window.addEventListener('resize',requestScoreLayout);
if(typeof ResizeObserver!=='undefined'){
 const ro=new ResizeObserver(requestScoreLayout);
 ro.observe(E.stage);
}
E.follow.addEventListener('click',()=>{
 if(!followAvailable)return;
 followScore=!followScore;setFollowUI();
 if(!followScore){
   // Full-score view: remove vertical crop and zoom to fit the width.
   E.stage.classList.remove('zoom');E.zoom.textContent='Ampliar partitura';E.scroll.scrollLeft=0;E.scroll.scrollTop=0;
 }
 measureForce=-1;requestScoreLayout();
});

function err(s){E.error.textContent=s;E.error.hidden=false}
function status(s){if(s!==lastText){E.status.textContent=s;lastText=s}}
function flash(i){Array.from(E.beats.children).forEach((e,j)=>e.classList.toggle('on',j===i))}
function clean(){showGuideFrame([],'Preparados?');E.measure.hidden=true;E.cursor.hidden=true;flash(-1);measureForce=-1}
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
 select.addEventListener('change',()=>{prepareGuideChoices(E.guideSelect.value);buildGuide()});
 on.addEventListener('change',()=>updateTrack(i));vol.addEventListener('input',()=>{out.textContent=vol.value+'%';updateTrack(i)});
}
function load(data){
 AGM.validate(data);stop();clearManual();pianoPractice=false;previousTimbres=null;guideVoice=0;
 score=data;document.title=score.title+' · A Guía Musical';E.title.textContent=score.title;E.image.src=score.image;E.image.alt='Partitura '+score.title;
 E.tempo.value=score.tempo;E.tempoOut.textContent=String(score.tempo);E.voices.replaceChildren();trackUI=[];score.voices.forEach(createVoice);
 E.voices.classList.toggle('single-voice',score.voices.length===1);
 const selected=instQuery[new URLSearchParams(location.search).get('instrumento')];
 if(score.voices.length===1&&selected)trackUI[0].timbre.value=selected;
 E.guideToggle.checked=true;guideFrame=[];guideText='Preparados?';const choice=new URLSearchParams(location.search).get('guia');prepareGuideChoices(choice==='ambas'?'both':'0');if(choice==='duas-mans'&&twoHandAllowed())setGuideChoice('hands');else buildGuide();
 pulse=AGM.pulseLength(score.meter);const pulses=Math.round(AGM.duration(score.meter)/pulse);
 E.beats.replaceChildren();for(let i=0;i<pulses;i++)E.beats.append(tag('span',{class:'beat'}));
 E.meterHint.textContent=score.meter.n+'/'+score.meter.d+' · '+score.measures.length+' compases · '+score.voices.length+(score.voices.length===1?' voz':' voces');
 E.controls.hidden=false;E.scoreBox.hidden=false;E.error.hidden=true;status('Preparados?');clean();resetScorePosition();setRhythms();
}

function noteName(p){return AGM.name(p).replace(/-?\d+$/,'')+(p>=84?'″':p>=72?'′':'')}
function usedNotes(i=guideVoice){
 if(!score?.voices[i])return [];
 return [...new Set(score.voices[i].bars.flat().flatMap(e=>e.notes))].sort((a,b)=>a-b);
}
function supportedGuide(mode,i=guideVoice){
 if(!score?.voices[i])return false;
 const notes=score.voices[i].bars.flat().filter(e=>e.notes.length);
 if(!notes.length||notes.some(e=>e.notes.length!==1))return false;
 return notes.every(e=>mode==='recorder'?has(recorderCenters,e.notes[0]):mode==='xylo'?natural.includes(e.notes[0]):mode==='piano'&&e.notes[0]>=60&&e.notes[0]<=84);
}
// A guía simultánea conserva as alturas e os timbres da partitura.
function combinedAllowed(){
 return score?.voices.length===2&&score.voices.every((v,i)=>supportedGuide('piano',i));
}
function combinedGuide(){return !pianoPractice&&E.guideSelect.value==='both'&&combinedAllowed()}
// O reto de cinco notas permite separar as mans nun teclado de dúas oitavas.
function twoHandAllowed(){
 return score?.voices.length===2&&score.voices.every((v,i)=>supportedGuide('piano',i)&&usedNotes(i).every(p=>[60,62,64,65,67].includes(p)));
}
function prepareGuideChoices(wanted){
 const select=E.guideSelect;select.replaceChildren();
 const choices=score.voices.map((v,i)=>({i,v})).filter(({i})=>supportedGuide(trackUI[i].timbre.value,i));
 choices.forEach(({i,v})=>select.append(tag('option',{value:String(i)},v.name)));
 if(combinedAllowed())select.append(tag('option',{value:'both'},'Ambas voces · piano'));
 if(twoHandAllowed())select.append(tag('option',{value:'hands'},'Piano a dúas mans (voz 2 grave)'));
 const valid=choices.some(({i})=>String(i)===wanted)||(wanted==='both'&&combinedAllowed())||(wanted==='hands'&&twoHandAllowed());
 const value=valid?wanted:(choices.length?String(choices[0].i):combinedAllowed()?'both':'');
 select.value=value;
 if(value!==''&&value!=='hands'&&value!=='both')guideVoice=Number(value)||0;
 E.guidePicker.hidden=score.voices.length<2||(!choices.length&&!combinedAllowed());
}
function setGuideChoice(value){
 const hands=value==='hands'&&twoHandAllowed();
 if(hands!==pianoPractice){
   if(r||pending)stop();
   clearManual();
   if(hands){
     previousTimbres=trackUI.map(t=>t.timbre.value);
     trackUI.forEach(t=>{t.timbre.value='piano';t.timbre.disabled=true});
   }else{
     trackUI.forEach((t,i)=>{t.timbre.disabled=false;t.timbre.value=previousTimbres?.[i]||t.timbre.value});
     previousTimbres=null;
   }
   pianoPractice=hands;
   prepareGuideChoices(hands?'hands':value);
 }else if(!hands&&value!=='both'){guideVoice=Number(value)||0}
 buildGuide();
}
E.guideSelect.addEventListener('change',()=>setGuideChoice(E.guideSelect.value));
function guideKey(p,cls,text){
 const key=tag('div',{class:cls,'aria-label':noteName(p)},text);
 guideKeys.set(p,key);return key;
}
function recorderDiagram(){
 const row=tag('div',{class:'recorder-keys'});
 // The supplied fingering chart is a sprite. Crop visually, without altering the source.
 for(const p of usedNotes()){
   const card=guideKey(p,'recorder-card'), diagram=tag('div',{class:'recorder-picture','aria-hidden':'true'});
   diagram.style.backgroundImage='url("'+recorderSprite+'")';
   diagram.style.backgroundPosition=(18-recorderCenters[p]*172/264)+'px -14px';
   const name=tag('strong',{},noteName(p));name.style.borderBottom='3px solid '+colors[p%12];
   card.append(diagram,name);row.append(card);
 }
 return row;
}
function keyboardRange(){
 const notes=combinedGuide()?[...new Set([...usedNotes(0),...usedNotes(1)])].sort((a,b)=>a-b):usedNotes();
 // Keep the entire octave: removing its unused notes would distort positions.
 // A second octave is only added if the melody needs it.
 const lo=notes[0]>=72&&notes[notes.length-1]>72?72:60, hi=notes[notes.length-1]>72?84:72;
 return natural.filter(p=>p>=lo&&p<=hi);
}
function xylophoneDiagram(){
 const range=keyboardRange(), row=tag('div',{class:'xylo-bars'});
 row.classList.toggle('wide-guide',range.length>8);
 range.forEach((p,i)=>{
   const bar=guideKey(p,'xylo-bar');
   const label=tag('span',{class:'xylo-name'},noteName(p));bar.append(label);
   bar.style.backgroundColor=colors[p%12];
   bar.style.height=(132-54*i/Math.max(1,range.length-1))+'px';
   row.append(bar)
 });return row;
}
function pianoDiagram(){
 const range=keyboardRange(), row=tag('div',{class:'piano-keys'});
 row.classList.toggle('wide-guide',range.length>8);
 row.classList.toggle('combined-piano',combinedGuide());
 const w=100/range.length;
 range.forEach(p=>{
   const key=guideKey(p,'piano-white');
   const label=tag('span',{class:'piano-label'},noteName(p));label.style.backgroundColor=pastel[p%12];
   key.style.width=w+'%';key.append(label);row.append(key)
 });
 range.forEach((p,i)=>{
   if(i===range.length-1||range[i+1]-p!==2)return;
   const key=guideKey(p+1,'piano-black');key.style.left=((i+1)*w)+'%';key.style.width=(w*.58)+'%';
   key.append(tag('span',{class:'black-key-name'},noteName(p+1)));row.append(key);
 });return row;
}
function handsDiagram(){
 const range=[48,50,52,53,55,57,59,60,62,64,65,67],row=tag('div',{class:'piano-keys practice-piano','aria-label':'Piano virtual para dúas mans'}),w=100/range.length;
 function key(p,cls){
   const el=tag('button',{class:cls,type:'button','aria-label':AGM.name(p)+(handLabels[p]?', tecla '+handLabels[p]:'')});
   guideKeys.set(p,el);
   el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){};manualStart(p,'p'+e.pointerId)});
   for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,e=>manualRelease('p'+e.pointerId));
   el.addEventListener('click',e=>{if(e.detail===0){manualStart(p,'c'+p);setTimeout(()=>manualRelease('c'+p),180)}});
   return el;
 }
 range.forEach(p=>{
   const el=key(p,'piano-white '+(p<60?'left-hand':'right-hand'));
   const label=tag('span',{class:'piano-label'},AGM.name(p));label.style.backgroundColor=pastel[p%12];
   if(handLabels[p])label.append(tag('small',{class:'practice-letter'},handLabels[p]));
   el.style.width=w+'%';el.append(label);row.append(el);
 });
 range.forEach((p,i)=>{
   if(i===range.length-1||range[i+1]-p!==2)return;
   const el=key(p+1,'piano-black');el.style.left=((i+1)*w)+'%';el.style.width=(w*.58)+'%';
   el.append(tag('span',{class:'black-key-name'},noteName(p+1)));row.append(el);
 });
 row.addEventListener('contextmenu',e=>e.preventDefault());
 return row;
}
function paintManual(){
 for(const [p,key] of guideKeys)key.classList.toggle('pressed',pianoPractice&&[...manualPressed.values()].includes(p));
}
function manualRelease(id){manualPressed.delete(id);paintManual()}
function clearManual(){
 ++manualEpoch;manualPressed.clear();paintManual();
 if(ctx)for(const o of manualRun.nodes)try{o.stop(ctx.currentTime+.02)}catch(_){}
 manualRun={nodes:new Set()};
}
async function manualStart(p,id){
 if(!pianoPractice||!E.guideToggle.checked||manualPressed.has(id))return;
 manualPressed.set(id,p);paintManual();const epoch=manualEpoch;
 try{
   if(!AC)throw new Error('Web Audio non dispoñible');
   if(!ctx){ctx=new AC();master=nodeGain(Number(E.master.value)/100*.8,ctx.destination)}
   await ctx.resume();
   if(epoch!==manualEpoch||!pianoPractice||document.hidden||!manualPressed.has(id))return;
   if(!manualBus)manualBus=nodeGain(.75,master);
   if(manualRun.nodes.size<80)sound(p,ctx.currentTime+.008,.65,manualBus,manualRun,'piano',2);
 }catch(e){err('Non foi posible tocar o piano. Revisa o son e volve probar.')}
}
document.addEventListener('keydown',e=>{
 if(!pianoPractice||!E.guideToggle.checked||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.target?.isContentEditable||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)||!has(handKeys,e.code))return;
 e.preventDefault();manualStart(handKeys[e.code],'k'+e.code);
});
document.addEventListener('keyup',e=>{if(has(handKeys,e.code))manualRelease('k'+e.code)});
window.addEventListener('blur',clearManual);
function paintGuide(){
 let pitches=[];
 if(pianoPractice){
   const right=guideFrame[0],left=guideFrame[1];
   if(Number.isFinite(right))pitches.push(right);
   if(Number.isFinite(left))pitches.push(left-12);
   E.guideNote.textContent=pitches.length?'Esq. '+(Number.isFinite(left)?AGM.name(left-12):'—')+' · Der. '+(Number.isFinite(right)?AGM.name(right):'—'):guideText;
 }else if(combinedGuide()){
   const first=guideFrame[0],second=guideFrame[1];
   if(Number.isFinite(first))pitches.push(first);
   if(Number.isFinite(second)&&second!==first)pitches.push(second);
   E.guideNote.textContent=pitches.length?'Voz 1: '+(Number.isFinite(first)?noteName(first):'—')+' · Voz 2: '+(Number.isFinite(second)?noteName(second):'—'):guideText;
 }else{
   const p=guideFrame[guideVoice];
   if(Number.isFinite(p))pitches.push(p);
   E.guideNote.textContent=pitches.length?noteName(pitches[0]):guideText;
 }
 const both=combinedGuide();
 for(const [p,key] of guideKeys){
   const active=pitches.includes(p);key.classList.toggle('active',active);
   const first=both&&guideFrame[0]===p,second=both&&guideFrame[1]===p;
   key.classList.toggle('guide-v1',first);key.classList.toggle('guide-v2',second);
   if(both){
     const marker=first&&second?'1 + 2':first?'1':second?'2':'';
     if(marker)key.setAttribute('data-voice-mark',marker);else key.removeAttribute('data-voice-mark');
     key.setAttribute('aria-label',noteName(p)+(marker?', voz '+marker:''));
   }
   if(guideMode==='piano'||pianoPractice)key.style.backgroundColor=active?(colors[p%12]||'#789994'):'';
 }
 paintManual();
 // Nunha guía dunha voz, desprazar só o instrumento, nunca toda a páxina.
 // Se se seguen ambas voces, tentar manter as dúas teclas visibles.
 const key=!pianoPractice&&guideKeys.get(pitches[0]),scroller=E.guideInstrument;
 if(key&&scroller.scrollWidth>scroller.clientWidth&&key.getBoundingClientRect&&scroller.getBoundingClientRect){
   const kr=key.getBoundingClientRect(),sr=scroller.getBoundingClientRect();
   const second=both&&guideKeys.get(pitches[1]);
   let lo=kr.left,hi=kr.right;
   if(second&&second.getBoundingClientRect){const rr=second.getBoundingClientRect();const l=Math.min(lo,rr.left),h=Math.max(hi,rr.right);if(h-l<=scroller.clientWidth-16){lo=l;hi=h}}
   if(lo<sr.left+4)scroller.scrollLeft+=lo-sr.left-8;
   else if(hi>sr.right-4)scroller.scrollLeft+=hi-sr.right+8;
 }
}
function showGuideFrame(pitches,text='Silencio'){
 if(text===guideText&&pitches.length===guideFrame.length&&pitches.every((p,i)=>p===guideFrame[i]))return;
 guideFrame=pitches;guideText=text;paintGuide();
}
function buildGuide(){
 const mode=trackUI[guideVoice]?.timbre.value;
 guideMode=pianoPractice||combinedGuide()?'piano':supportedGuide(mode,guideVoice)?mode:null;
 guideKeys=new Map();E.guideInstrument.replaceChildren();
 E.guidePanel.hidden=!guideMode&&E.guidePicker.hidden;
 E.guideBody.hidden=!guideMode||!E.guideToggle.checked;
 E.guidePanel.classList.toggle('collapsed',!E.guideToggle.checked||!guideMode);
 E.guideNote.hidden=!E.guideToggle.checked||!guideMode;
 if(!guideMode)return;
 if(pianoPractice){
   E.guideInstrument.append(handsDiagram());
   E.guideHint.textContent='Man esquerda: A S D F G (harmonía unha oitava máis grave). Man dereita: H J K L Ñ (melodía). Tamén podes premer as teclas do piano. Desmarca Escoitar nas dúas voces para tocar ti.';
 }else if(combinedGuide()){E.guideInstrument.append(pianoDiagram());E.guideHint.textContent='1: voz 1 · 2: voz 2 · 1 + 2: mesma tecla. Consérvanse as notas e os timbres da partitura.'}
 else if(mode==='recorder'){E.guideInstrument.append(recorderDiagram());E.guideHint.textContent='Cores: buratos tapados. Branco: abertos. O burato lateral representa o polgar.'}
 else if(mode==='xylo'){E.guideInstrument.append(xylophoneDiagram());E.guideHint.textContent='Toca a lámina que se ilumina.'}
 else{E.guideInstrument.append(pianoDiagram());E.guideHint.textContent='Toca a tecla que se ilumina.'}
 paintGuide();
}
E.guideToggle.addEventListener('change',()=>{
 if(!E.guideToggle.checked)clearManual();
 E.guideBody.hidden=!E.guideToggle.checked||!guideMode;E.guideNote.hidden=!E.guideToggle.checked||!guideMode;E.guidePanel.classList.toggle('collapsed',!E.guideToggle.checked||!guideMode);
});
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
// Percusión orixinal sintetizada localmente; sen mostras externas.
// Unha única xeración por AudioContext.
function prepareDrums(){
 if(drumKit)return drumKit;
 const sr=ctx.sampleRate;
 let seed=127039;
 function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
 function make(seconds,peak,render){
   const b=ctx.createBuffer(1,Math.ceil(sr*seconds),sr),a=b.getChannelData(0);
   let max=0;
   for(let i=0;i<a.length;i++){const t=i/sr,v=render(t,i)*Math.min(1,t/.0015)*Math.min(1,(seconds-t)/.012);a[i]=v;max=Math.max(max,Math.abs(v))}
   if(max>0)for(let i=0;i<a.length;i++)a[i]*=peak/max;
   return b;
 }
 let phase=0;
 const kick=make(.24,.34,t=>{
   phase+=2*Math.PI*(46+104*Math.exp(-t/.023))/sr;
   return Math.sin(phase)*Math.exp(-t/.073)+.115*noise()*Math.exp(-t/.006);
 });
 let snLow=0;
 const snare=make(.20,.29,t=>{
   const n=noise();snLow+=.18*(n-snLow);
   const body=.21*Math.sin(2*Math.PI*181*t)*Math.exp(-t/.041)+.10*Math.sin(2*Math.PI*323*t)*Math.exp(-t/.025);
   return body+.75*(n-snLow)*Math.exp(-t/.048);
 });
 let hatLow=0;
 const hat=make(.095,.12,t=>{
   const n=noise();hatLow+=.62*(n-hatLow);
   const metallic=(Math.sin(2*Math.PI*3893*t)+Math.sin(2*Math.PI*5219*t)+Math.sin(2*Math.PI*6937*t))*.09;
   return ((n-hatLow)*.9+metallic)*Math.exp(-t/.021);
 });
 let rideLow=0;
 const ride=make(.36,.14,t=>{
   const n=noise();rideLow+=.55*(n-rideLow);
   const metal=(Math.sin(2*Math.PI*2693*t)+.7*Math.sin(2*Math.PI*4111*t)+.43*Math.sin(2*Math.PI*6389*t))*.17;
   return ((n-rideLow)*.57*Math.exp(-t/.06)+metal*Math.exp(-t/.13));
 });
 let clapLow=0;
 const clap=make(.18,.28,t=>{
   const n=noise();clapLow+=.28*(n-clapLow);
   const burst=[0,.011,.023].reduce((s,d)=>s+(t>=d?Math.exp(-(t-d)/.012):0),0);
   return (n-clapLow)*(burst*.53+.32*Math.exp(-t/.05));
 });
 let tambLow=0;
 const tamb=make(.22,.22,t=>{
   const n=noise();tambLow+=.42*(n-tambLow);
   const metal=(Math.sin(2*Math.PI*3451*t)+.7*Math.sin(2*Math.PI*5187*t)+.44*Math.sin(2*Math.PI*7319*t))*.18;
   return (n-tambLow)*.73*Math.exp(-t/.05)+metal*Math.exp(-t/.08);
 });
 drumKit={kick,snare,hat,ride,clap,tamb};return drumKit;
}
function drumHit(hit,t,velocity,run,rhythm){
 const source=ctx.createBufferSource(),g=ctx.createGain();
 source.buffer=prepareDrums()[hit];g.gain.value=velocity;
 source.connect(g);g.connect(run.rhythmGains.get(rhythm));run.nodes.add(source);
 source.onended=()=>{run.nodes.delete(source);try{source.disconnect();g.disconnect()}catch(_){}};
 source.start(t);
}
function timeline(){
 const len=AGM.duration(score.meter), total=len*score.measures.length, events=[];
 for(let m=0;m<score.measures.length;m++){
   for(let b=0;b<len-.00001;b+=pulse)events.push({at:m*len+b,kind:'click',accent:b===0});
   for(const pattern of rhythmChoices){
     for(const e of pattern.bars[m%pattern.bars.length])events.push({at:m*len+e.at,kind:'drum',hit:e.hit,vel:e.vel,rhythm:pattern.id});
   }
 }
 // A ligadura de prolongación mantén o mesmo son sen volver atacar a nota.
 score.voices.forEach((v,i)=>{
   let prev=null,tiePending=false;
   for(let m=0;m<score.measures.length;m++){
     for(const e of v.bars[m]){
       if(!e.notes.length){prev=null;tiePending=false;continue;}
       const at=m*len+e.at;
       if(prev&&tiePending&&Math.abs(prev.at+prev.dur-at)<1e-5&&
         prev.notes.length===e.notes.length&&prev.notes.every((n,k)=>n===e.notes[k])){
         prev.dur+=e.dur;
       }else{
         prev={at,kind:'note',dur:e.dur,notes:e.notes,track:i};
         events.push(prev);
       }
       tiePending=e.tieNext===true;
     }
   }
 });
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
     else if(e.kind==='drum')drumHit(e.hit,at,e.vel,run,e.rhythm);
     else{const tr=e.track;for(const p of e.notes)sound(p-(pianoPractice&&tr===1?12:0),at,e.dur*run.sec,run.tracks[tr],run,trackUI[tr].timbre.value,e.notes.length)}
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
   showGuideFrame([],'Entrada');
   const i=Math.max(0,Math.floor((beat+run.countPulses*pulse)/pulse));status('Entrada: '+Math.min(run.countPulses,i+1)+' / '+run.countPulses);flash(i%run.pulsesPerMeasure);E.measure.hidden=true;E.cursor.hidden=true;
 }else{
   const t=beat%run.total,m=Math.min(score.measures.length-1,Math.floor(t/run.len)), local=t-m*run.len, box=score.measures[m], rect=box.rect;
   if(guideMode||!E.guidePicker.hidden){
     const pitches=score.voices.map(v=>{const ev=v.bars[m].find(e=>local+1e-6>=e.at&&local<e.at+e.dur-1e-6);return ev?.notes.length===1?ev.notes[0]:null});
     showGuideFrame(pitches);
   }
   status('Compás '+(m+1)+' de '+score.measures.length);flash(Math.min(run.pulsesPerMeasure-1,Math.floor(local/pulse)));
   if(rect){
     E.measure.hidden=false;E.cursor.hidden=false;
     E.measure.style.left=100*rect.x+'%';E.measure.style.top=100*rect.y+'%';E.measure.style.width=100*rect.w+'%';E.measure.style.height=100*rect.h+'%';
     let x=rect.x+rect.w*Math.min(.99,local/run.len);
     if(box.anchors?.length){x=box.anchors[0].x;for(const a of box.anchors)if(local+1e-6>=a.at)x=a.x}
     E.cursor.style.left=100*x+'%';E.cursor.style.top=100*rect.y+'%';E.cursor.style.height=100*rect.h+'%';
     followMeasure=m;
     if((followScore&&followAvailable||E.stage.classList.contains('zoom'))&&measureForce!==m){
       measureForce=m;centreScore(rect);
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
   if(rhythmChoices.length)prepareDrums();
   const bus=nodeGain(1,master);
   const run={len,total,events,sec,countPulses,pulsesPerMeasure,start:ctx.currentTime+.12+countPulses*pulse*sec,countIndex:0,eventIndex:0,cycle:0,endCycle:E.repeat.checked?Infinity:1,bus,nodes:new Set()};
   run.count=nodeGain(1,bus);run.metro=nodeGain(E.metro.checked?1:0,bus);run.drum=nodeGain(Number(E.drumVolume.value)/100,bus);run.rhythmGains=new Map(rhythmChoices.map(p=>[p.id,nodeGain(p.id===E.rhythm.value?1:0,run.drum)]));run.tracks=trackUI.map(t=>nodeGain(t.enabled.checked?Number(t.vol.value)/100:0,bus));r=run;
   E.tempo.disabled=true;E.play.textContent='■ Parar';E.play.classList.add('stop');status('Preparados…');clean();followMeasure=0;layoutScore(true);
   schedule(run);timer=setInterval(()=>schedule(run),25);raf=requestAnimationFrame(()=>draw(run));
 }catch(e){if(r)stop();err('Non foi posible iniciar o audio. Revisa o volume do dispositivo e volve probar.');resetUI()}
 finally{pending=false;E.play.disabled=false}
}
function stop(done=false){
 clearManual();++token;if(timer)clearInterval(timer);timer=0;if(raf)cancelAnimationFrame(raf);raf=0;
 const run=r;r=null;
 if(run){
   const now=ctx.currentTime;
   try{run.bus.gain.cancelScheduledValues(now);run.bus.gain.setTargetAtTime(0,now,.01)}catch(_){}
   for(const o of run.nodes)try{o.stop(now+.035)}catch(_){}
   setTimeout(()=>{for(const n of [...run.tracks,run.count,run.metro,...run.rhythmGains.values(),run.drum,run.bus])try{n.disconnect()}catch(_){}},100);
 }
 resetUI();status(done?'Moi ben!':'Preparados?');
}
E.play.addEventListener('click',()=>r?stop():start());
E.repeat.addEventListener('change',()=>{if(r)r.endCycle=E.repeat.checked?Infinity:Math.max(1,Math.floor(Math.max(0,currentBeat(r))/r.total)+1)});
E.metro.addEventListener('change',()=>{if(r)smooth(r.metro,E.metro.checked?1:0)});
E.rhythm.addEventListener('change',updateRhythm);
E.drumVolume.addEventListener('input',updateRhythm);
E.tempo.addEventListener('input',()=>E.tempoOut.textContent=E.tempo.value);
E.master.addEventListener('input',()=>{E.masterOut.textContent=E.master.value+'%';smooth(master,Number(E.master.value)/100*.8)});
E.zoom.addEventListener('click',()=>{const z=E.stage.classList.toggle('zoom');E.zoom.textContent=z?'Reducir ampliación':'Ampliar partitura';if(!z)E.scroll.scrollLeft=0;measureForce=-1;requestScoreLayout()});
E.demo.addEventListener('click',()=>{try{load(AGM_DEMO)}catch(e){err(e.message)}});
E.open.addEventListener('change',async()=>{const f=E.open.files[0];if(!f)return;try{if(f.size>40_000_000)throw new Error('Ficheiro demasiado grande.');load(JSON.parse(await f.text()))}catch(e){err(e.message)}finally{E.open.value=''}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearManual();if(r||pending)stop()}});window.addEventListener('pagehide',()=>{clearManual();if(r||pending)stop()});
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
