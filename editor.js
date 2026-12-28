'use strict';
(()=>{
const $=id=>document.getElementById(id), el={imageFile:$('imageFile'),xmlFile:$('xmlFile'),jsonFile:$('jsonFile'),demo:$('demo'),new:$('new'),notice:$('notice'),title:$('title'),num:$('num'),den:$('den'),tempo:$('tempo'),voices:$('voices'),add:$('addVoice'),validate:$('validate'),barCount:$('barCount'),mapStart:$('mapStart'),prev:$('prev'),next:$('next'),clear:$('clear'),mapStatus:$('mapStatus'),imageBox:$('imageBox'),image:$('image'),stage:$('stage'),regions:$('regions'),draft:$('draft'),zoom:$('zoom'),regionHint:$('regionHint'),export:$('export'),embedInfo:$('embedInfo')};
let image='', measures=[], mappedMeter='', mapping=false, active=0, gesture=null;
function note(msg,type='ok'){el.notice.textContent=msg;el.notice.className='notice '+type;el.notice.hidden=false}
function error(e){note(e.message||String(e),'error');el.notice.scrollIntoView({block:'nearest',behavior:'smooth'})}
function tag(t,props={},text){const n=document.createElement(t);for(const [k,v] of Object.entries(props)){if(k==='class')n.className=v;else if(k==='value')n.value=v;else n.setAttribute(k,v)}if(text)n.textContent=text;return n}
function opt(select,value,label){const n=tag('option',{value},label);select.append(n)}
function voice(data={}){
 const card=tag('article',{class:'voice-card'});
 const row=tag('div',{class:'voice-title'}), label=tag('strong',{},'Voz'), remove=tag('button',{type:'button'},'Eliminar');row.append(label,remove);
 const name=tag('input',{type:'text',maxlength:'80','aria-label':'Nome da voz',value:data.name||'Voz '+(el.voices.children.length+1)});
 const grid=tag('div',{class:'grid'}), timbre=tag('select',{'aria-label':'Timbre inicial da voz'});
 opt(timbre,'recorder','Frauta doce');opt(timbre,'xylo','Xilófono');opt(timbre,'marimba','Marimba');opt(timbre,'piano','Piano');timbre.value=data.timbre||'recorder';
 const vol=tag('input',{type:'number',min:'0',max:'100','aria-label':'Volume inicial da voz',value:String(data.volume??80)});
 const f1=tag('div',{class:'field'}),f2=tag('div',{class:'field'});f1.append(tag('span',{class:'label'},'Timbre inicial'),timbre);f2.append(tag('span',{class:'label'},'Volume inicial (%)'),vol);grid.append(f1,f2);
 const area=tag('textarea',{'aria-label':'Notas da voz '+name.value,placeholder:'Sol4:1 La4:1 | S:2'});
 area.value=data.bars?AGM.barsText(data.bars):(data.text||'S:2');
 card.append(row,name,grid,area);card._fields={name,timbre,vol,area};
 name.addEventListener('input',()=>{label.textContent=name.value||'Voz';area.setAttribute('aria-label','Notas de '+name.value)});
 label.textContent=name.value;
 remove.addEventListener('click',()=>{if(el.voices.children.length<=1){note('Debe quedar como mínimo unha voz.','warn');return}card.remove();dirty()});
 area.addEventListener('input',dirty);
 el.voices.append(card);
}
function dirty(){el.barCount.textContent='Comproba os compases';el.embedInfo.hidden=true}
function setImage(src,clear=true){
 image=src;el.imageBox.hidden=!src;
 if(src)el.image.src=src;else el.image.removeAttribute('src');
 if(clear){for(const m of measures){m.rect=null;delete m.anchors}endMapping()}
 renderRegions();
}
function loadScore(s){
 AGM.validate(s,{needImage:false});
 el.title.value=s.title;el.num.value=s.meter.n;el.den.value=s.meter.d;el.tempo.value=s.tempo;
 el.voices.replaceChildren();s.voices.forEach(voice);
 measures=structuredClone(s.measures);mappedMeter=s.meter.n+'/'+s.meter.d;
 setImage(s.image||'',false);active=0;endMapping();renderRegions();el.barCount.textContent=measures.length+' compases · '+s.voices.length+' voces';el.embedInfo.hidden=true;
}
function collect(){
 const meter={n:Number(el.num.value),d:Number(el.den.value)},tempo=Number(el.tempo.value),title=el.title.value.trim();
 if(!AGM.validMeter(meter))throw new Error('Compás non válido');
 const voices=Array.from(el.voices.children).map(c=>{
   const f=c._fields;return{name:f.name.value.trim(),timbre:f.timbre.value,volume:Number(f.vol.value),bars:AGM.parseBars(f.area.value,meter)}
 });
 const count=voices[0]?.bars.length||0;
 if(voices.some(v=>v.bars.length!==count))throw new Error('Todas as voces deben ter o mesmo número de compases.');
 const mk=meter.n+'/'+meter.d;
 if(mappedMeter!==mk||measures.length!==count){
   measures=Array.from({length:count},()=>({duration:AGM.duration(meter),rect:null}));mappedMeter=mk;active=0;endMapping();
 }
 const data={schema:'agm-score-v1',title,tempo,meter,image,voices,measures};
 AGM.validate(data,{needImage:false});
 el.barCount.textContent=count+' compases · '+voices.length+' voces';renderRegions();return data;
}
function position(n,r){n.style.left=(r.x*100)+'%';n.style.top=(r.y*100)+'%';n.style.width=(r.w*100)+'%';n.style.height=(r.h*100)+'%'}
function renderRegions(){
 el.regions.replaceChildren();
 measures.forEach((m,i)=>{
   if(!m.rect)return;
   const node=tag('div',{class:'region'+(mapping&&i===active?' current':'')});node.append(tag('span',{},String(i+1)));position(node,m.rect);el.regions.append(node);
 });
 const marked=measures.filter(m=>m.rect).length;
 el.mapStatus.textContent=measures.length?marked+' / '+measures.length+' compases marcados':'Aínda non hai unha partitura configurada.';
 el.regionHint.textContent=mapping?'Marca o compás '+(active+1)+' de '+measures.length+' arrastrando sobre a imaxe.':'Zonas dos compases marcadas en verde.';
 el.prev.disabled=!mapping||active<=0;el.next.disabled=!mapping||active>=measures.length-1;
 el.clear.disabled=!mapping||!measures[active]?.rect;
}
function endMapping(){mapping=false;gesture=null;el.draft.hidden=true;el.stage.classList.remove('mapping');el.mapStart.textContent='Comezar marcaxe';renderRegions()}
function startMapping(){
 if(mapping){endMapping();return}
 try{collect();if(!image)throw new Error('Carga primeiro a imaxe da partitura.');
   mapping=true;active=Math.max(0,measures.findIndex(m=>!m.rect));el.stage.classList.add('mapping');el.mapStart.textContent='Rematar marcaxe';renderRegions();el.stage.scrollIntoView({block:'nearest',behavior:'smooth'});
 }catch(e){error(e)}
}
function norm(ev){
 const r=el.stage.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(ev.clientY-r.top)/r.height))};
}
function rect(a,b){return{x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)}}
el.stage.addEventListener('pointerdown',ev=>{
 if(!mapping||gesture||ev.button!==0)return;ev.preventDefault();
 const p=norm(ev);gesture={id:ev.pointerId,start:p};el.stage.setPointerCapture(ev.pointerId);position(el.draft,{x:p.x,y:p.y,w:0,h:0});el.draft.hidden=false;
});
el.stage.addEventListener('pointermove',ev=>{
 if(!gesture||gesture.id!==ev.pointerId)return;ev.preventDefault();position(el.draft,rect(gesture.start,norm(ev)));
});
el.stage.addEventListener('pointerup',ev=>{
 if(!gesture||gesture.id!==ev.pointerId)return;ev.preventDefault();const r=rect(gesture.start,norm(ev));gesture=null;el.draft.hidden=true;
 if(el.stage.hasPointerCapture(ev.pointerId))el.stage.releasePointerCapture(ev.pointerId);
 if(r.w<.006||r.h<.006){note('Arrastra un rectángulo máis grande arredor do compás.','warn');return}
 measures[active].rect=r;delete measures[active].anchors;
 if(active<measures.length-1)active++;else{endMapping();note('Marcaxe rematada. Revisa as zonas antes de exportar.');}
 renderRegions();
});
function cancel(ev){if(gesture?.id===ev.pointerId){gesture=null;el.draft.hidden=true}}
el.stage.addEventListener('pointercancel',cancel);el.stage.addEventListener('lostpointercapture',cancel);
el.mapStart.addEventListener('click',startMapping);
el.prev.addEventListener('click',()=>{if(active>0)active--;renderRegions()});
el.next.addEventListener('click',()=>{if(active<measures.length-1)active++;renderRegions()});
el.clear.addEventListener('click',()=>{if(measures[active]){measures[active].rect=null;delete measures[active].anchors;renderRegions()}});
el.zoom.addEventListener('click',()=>{const z=el.stage.classList.toggle('zoom');el.zoom.textContent=z?'Ver imaxe completa':'Ampliar imaxe';if(!z)el.scroll.scrollLeft=0});
el.add.addEventListener('click',()=>{
 if(el.voices.children.length>=12){note('Nesta versión o máximo é de 12 voces.','warn');return}
 let text='S:'+AGM.fmt(AGM.duration({n:Number(el.num.value),d:Number(el.den.value)}));
 if(measures.length)text=Array(measures.length).fill(text).join(' |\n');
 voice({text});dirty()
});
el.validate.addEventListener('click',()=>{try{const d=collect();note('Correcto: '+d.measures.length+' compases, '+d.voices.length+' voces.')}catch(e){error(e)}});
el.num.addEventListener('input',dirty);el.den.addEventListener('change',dirty);
el.imageFile.addEventListener('change',async()=>{
 const file=el.imageFile.files[0];if(!file)return;
 try{
   if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>25*1024*1024)throw new Error('Usa unha imaxe PNG, JPG ou WebP de ata 25 MB.');
   const reader=new FileReader();const result=await new Promise((res,rej)=>{reader.onload=()=>res(reader.result);reader.onerror=rej;reader.readAsDataURL(file)});
   await new Promise((res,rej)=>{const probe=new Image();probe.onload=res;probe.onerror=()=>rej(new Error('Non se puido ler a imaxe.'));probe.src=result});
   setImage(result);note('Imaxe cargada. Agora sincroniza os compases.');
 }catch(e){error(e)}finally{el.imageFile.value=''}
});
el.xmlFile.addEventListener('change',async()=>{
 const f=el.xmlFile.files[0];if(!f)return;
 try{
   if(f.size>5*1024*1024)throw new Error('O MusicXML é demasiado grande para esta versión.');
   const r=AGM.parseXML(await f.text()),d={schema:'agm-score-v1',title:r.title.slice(0,150),tempo:r.tempo,meter:r.meter,image,voices:r.voices,measures:r.measures};
   loadScore(d);note('MusicXML importado. '+r.voices.length+' voces, '+r.measures.length+' compases.\n'+(r.warnings.length?r.warnings.join('\n')+'\n':'')+'Revisa as notas e marca os compases.',r.warnings.length?'warn':'ok');
 }catch(e){error(e)}finally{el.xmlFile.value=''}
});
el.jsonFile.addEventListener('change',async()=>{
 const f=el.jsonFile.files[0];if(!f)return;
 try{if(f.size>40_000_000)throw new Error('O ficheiro é demasiado grande.');const d=JSON.parse(await f.text());AGM.validate(d);loadScore(d);note('Partitura cargada.')}catch(e){error(e)}finally{el.jsonFile.value=''}
});
el.demo.addEventListener('click',()=>{loadScore(AGM_DEMO);note('Exemplo cargado. Podes modificar os datos ou probar o reprodutor.')});
el.new.addEventListener('click',()=>{
 if(!confirm('Crear unha partitura nova? Gardaches os cambios da anterior?'))return;
 const d={schema:'agm-score-v1',title:'Nova partitura',tempo:80,meter:{n:2,d:4},image:'',measures:[{duration:2,rect:null}],voices:[{name:'Voz 1',timbre:'recorder',volume:80,bars:[[{at:0,dur:2,notes:[]}]]}]};
 loadScore(d);note('Carga a imaxe e introduce ou importa as notas.');
});
function slug(t){return t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80)||'partitura'}
el.export.addEventListener('click',()=>{
 try{
   const data=collect();AGM.validate(data,{needRects:true});const name=slug(data.title);
   const blob=new Blob([JSON.stringify(data)],{type:'application/json'}),url=URL.createObjectURL(blob),a=tag('a',{href:url,download:name+'.json'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
   el.embedInfo.textContent='Nome do ficheiro: '+name+'.json · Ruta do reprodutor para publicar: index.html?partitura='+name;el.embedInfo.hidden=false;note('Partitura exportada. Ábrea no reprodutor para comprobar o resultado.');
 }catch(e){error(e)}
});
loadScore(AGM_DEMO);
})();
