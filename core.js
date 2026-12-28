/* A Guía Musical · formato de partituras AGM v1 */
(function(root){
'use strict';
const EPS=1e-5, pitches={Do:0,Re:2,Mi:4,Fa:5,Sol:7,La:9,Si:11}, names=['Do','Do#','Re','Re#','Mi','Fa','Fa#','Sol','Sol#','La','La#','Si'];
const timbres=['recorder','xylo','marimba','piano'];
function fail(s){throw new Error(s)}
function number(v){return typeof v==='number'&&Number.isFinite(v)}
function midi(s){
 const m=/^(Do|Re|Mi|Fa|Sol|La|Si)([#b♯♭]?)(-?\d+)$/i.exec(s);
 if(!m)fail('Nota non recoñecida: '+s+' (exemplo: Sol4 ou Fa#4)');
 const note=m[1][0].toUpperCase()+m[1].slice(1).toLowerCase();
 const p=12*(Number(m[3])+1)+pitches[note]+(['#','♯'].includes(m[2])?1:['b','♭'].includes(m[2])?-1:0);
 if(p<0||p>127)fail('Nota fóra do rango MIDI: '+s);
 return p;
}
function name(p){return names[p%12]+(Math.floor(p/12)-1)}
function fmt(v){return String(Math.round(v*1000000)/1000000)}
function duration(meter){return meter.n*4/meter.d}
function validMeter(m){return m&&Number.isInteger(m.n)&&m.n>=1&&m.n<=16&&[2,4,8,16].includes(m.d)}
function pulseLength(m){return [6,9,12].includes(m.n)&&m.d===8?1.5:4/m.d}
function parseBars(text,meter){
 if(!validMeter(meter))fail('Compás non válido');
 const expected=duration(meter);
 const raw=String(text).trim().split('|');
 if(raw[0].trim()==='')raw.shift();
 if(raw.length&&raw[raw.length-1].trim()==='')raw.pop();
 if(!raw.length||raw.length>200)fail('Introduce entre 1 e 200 compases');
 return raw.map((entry,i)=>{
   const tokens=entry.trim().split(/\s+/).filter(Boolean);
   if(!tokens.length)fail('Compás '+(i+1)+' baleiro. Escribe S:'+fmt(expected)+' para un silencio de compás.');
   let at=0;
   const events=tokens.map(token=>{
     const x=token.split(':');if(x.length!==2)fail('Compás '+(i+1)+': usa nota:duración (Sol4:1).');
     const d=Number(x[1].replace(',','.'));
     if(!number(d)||d<=0||d>expected+EPS)fail('Duración incorrecta no compás '+(i+1)+': '+token);
     const notes=/^(s|-|silencio)$/i.test(x[0])?[]:x[0].split('+').map(midi);
     if(notes.length>8||new Set(notes).size!==notes.length)fail('Acorde non válido no compás '+(i+1));
     const ev={at,dur:d,notes};at+=d;return ev;
   });
   if(Math.abs(at-expected)>EPS)fail('Compás '+(i+1)+': suma '+fmt(at)+' negras; deben ser '+fmt(expected)+'.');
   return events;
 });
}
function barsText(bars){return bars.map(b=>b.map(e=>(e.notes.length?e.notes.map(name).join('+'):'S')+':'+fmt(e.dur)).join(' ')).join(' |\n')}
function fillBars(events,count,meter){
 const beat=duration(meter), list=Array.from({length:count},()=>[]);
 for(const e of events){if(e.m<0||e.m>=count)fail('Evento fóra do compás');list[e.m].push(e)}
 return list.map((bar,i)=>{
   bar.sort((a,b)=>a.at-b.at);let at=0,ret=[];
   for(const e of bar){
     if(e.at<at-EPS)fail('Hai notas superpostas na mesma voz no compás '+(i+1)+'. Separa as voces no ficheiro MusicXML.');
     if(e.at>at+EPS)ret.push({at,dur:e.at-at,notes:[]});
     if(e.at+e.dur>beat+EPS)fail('Compás '+(i+1)+' excede a duración do compás. Revisa cambios de compás ou anacruses.');
     ret.push({at:e.at,dur:e.dur,notes:e.notes});at=e.at+e.dur;
   }
   if(at<beat-EPS)ret.push({at,dur:beat-at,notes:[]});
   return ret;
 });
}
function validate(obj,{needImage=true,needRects=false}={}){
 if(!obj||obj.schema!=='agm-score-v1')fail('Formato de partitura AGM non recoñecido');
 if(typeof obj.title!=='string'||!obj.title.trim()||obj.title.length>150)fail('Escribe un título válido');
 if(!validMeter(obj.meter))fail('Compás non válido');
 if(!number(obj.tempo)||obj.tempo<30||obj.tempo>240)fail('Tempo entre 30 e 240 negras por minuto');
 if(needImage&&!(typeof obj.image==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(obj.image)&&obj.image.length<40_000_000))fail('Carga unha imaxe PNG, JPEG ou WebP válida.');
 if(!Array.isArray(obj.measures)||!obj.measures.length||obj.measures.length>200)fail('Número de compases non válido');
 let total=duration(obj.meter);const count=obj.measures.length;
 for(let i=0;i<count;i++){
   const m=obj.measures[i],r=m?.rect;
   if(!m||!number(m.duration)||Math.abs(m.duration-total)>EPS)fail('Duración do compás '+(i+1)+' incorrecta');
   if(needRects&&!r)fail('Falta marcar o compás '+(i+1));
   if(r){
     if(!['x','y','w','h'].every(k=>number(r[k]))||r.x<0||r.y<0||r.w<=.001||r.h<=.001||r.x+r.w>1+EPS||r.y+r.h>1+EPS)fail('Zona do compás '+(i+1)+' incorrecta');
     if(m.anchors!==undefined){
       if(!Array.isArray(m.anchors)||!m.anchors.length)fail('Marcadores incorrectos');
       let last=-1;
       for(const a of m.anchors){if(!number(a.at)||!number(a.x)||a.at<0||a.at>=total||a.at<=last||a.x<r.x-EPS||a.x>r.x+r.w+EPS)fail('Marcador do compás '+(i+1)+' incorrecto');last=a.at}
     }
   }
 }
 if(!Array.isArray(obj.voices)||!obj.voices.length||obj.voices.length>12)fail('Engade entre 1 e 12 voces');
 for(const v of obj.voices){
   if(typeof v.name!=='string'||!v.name.trim()||v.name.length>80||!timbres.includes(v.timbre)||!number(v.volume)||v.volume<0||v.volume>100||!Array.isArray(v.bars)||v.bars.length!==count)fail('Datos dunha voz incorrectos ou número de compases diferente');
   for(let i=0;i<count;i++){
     if(!Array.isArray(v.bars[i])||!v.bars[i].length)fail(v.name+': compás baleiro');
     let at=0;
     for(const e of v.bars[i]){
       if(!number(e.at)||!number(e.dur)||Math.abs(e.at-at)>EPS||e.dur<=0||!Array.isArray(e.notes)||e.notes.length>8||e.notes.some(p=>!Number.isInteger(p)||p<0||p>127)||new Set(e.notes).size!==e.notes.length)fail(v.name+': evento incorrecto no compás '+(i+1));
       at+=e.dur;
     }
     if(Math.abs(at-total)>EPS)fail(v.name+': duración incorrecta no compás '+(i+1));
   }
 }
 return obj;
}
function parseXML(text){
 const doc=new DOMParser().parseFromString(text,'application/xml');
 if(doc.querySelector('parsererror'))fail('O ficheiro XML non é válido.');
 const root=doc.documentElement;
 const children=(n,tag)=>Array.from(n.children).filter(x=>x.localName===tag);
 const child=(n,tag)=>children(n,tag)[0];
 const val=(n,tag)=>child(n,tag)?.textContent.trim()||'';
 if(root.localName!=='score-partwise')fail('Importa un MusicXML sen comprimir, de tipo score-partwise (.musicxml ou .xml).');
 const parts=children(root,'part');if(!parts.length)fail('Non hai partes no MusicXML.');
 const list=child(root,'part-list'), partNames=new Map();
 if(list)for(const p of children(list,'score-part'))partNames.set(p.getAttribute('id'),val(p,'part-name'));
 const title=child(root,'work')?val(child(root,'work'),'work-title'):val(root,'movement-title');
 const warnings=new Set();let meter=null,count=null,tempo=80,foundTempo=false;
 const voices=[];
 for(let pi=0;pi<parts.length;pi++){
   const part=parts[pi], measures=children(part,'measure');
   if(count===null)count=measures.length;
   if(measures.length!==count)fail('As partes do MusicXML teñen distinto número de compases.');
   const trackMap=new Map();let divisions=1,currentMeter=null;
   for(let mi=0;mi<measures.length;mi++){
     const measure=measures[mi];let pos=0,previous=null,maxPos=0;
     for(const n of Array.from(measure.children)){
       const tag=n.localName;
       if(tag==='attributes'){
         if(val(n,'divisions')){divisions=Number(val(n,'divisions'));if(!(divisions>0))fail('División MusicXML non válida.')}
         const time=child(n,'time');
         if(time){
           const m={n:Number(val(time,'beats')),d:Number(val(time,'beat-type'))};
           if(!validMeter(m))fail('Compás MusicXML non admitido.');
           if(meter&&(meter.n!==m.n||meter.d!==m.d))fail('Nesta versión non se admiten cambios de compás.');
           currentMeter=m;meter=m;
         }
       }else if(tag==='direction'){
         const sound=child(n,'sound'), t=Number(sound?.getAttribute('tempo'));
         if(t>0){if(!foundTempo){tempo=Math.max(30,Math.min(240,t));foundTempo=true}else if(Math.abs(t-tempo)>EPS)warnings.add('Os cambios de tempo non se reproducen.')}
       }else if(tag==='backup'||tag==='forward'){
         const d=Number(val(n,'duration'))/divisions;
         if(!(d>=0))fail('Duración MusicXML non válida');
         pos+=tag==='backup'?-d:d;maxPos=Math.max(maxPos,pos);if(pos<-EPS)fail('Posición negativa no compás');
         previous=null;
       }else if(tag==='barline'){
         if(child(n,'repeat')||child(n,'ending'))warnings.add('Non se expanden repeticións nin casillas: importa os compases xa desenvolvidos se precisas esa orde.');
       }else if(tag==='note'){
         if(child(n,'grace')){warnings.add('As notas de adorno non se reproducen.');continue}
         if(child(n,'tie')||children(child(n,'notations')||n,'tied').length)fail('Nesta primeira versión as ligaduras de prolongación deben prepararse manualmente; non se importarán con duración incorrecta.');
         const d=Number(val(n,'duration'))/divisions;
         if(!(d>0))fail('Nota sen duración no MusicXML.');
         const voice=val(n,'voice')||'1', staff=val(n,'staff')||'1', tr=staff+':'+voice;
         if(!trackMap.has(tr))trackMap.set(tr,[]);
         const events=trackMap.get(tr), chord=!!child(n,'chord');
         const pitch=child(n,'pitch'), rest=child(n,'rest');
         if(!pitch&&!rest)fail('A percusión sen altura non se admite nesta versión.');
         const p=pitch?12*(Number(val(pitch,'octave'))+1)+({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[val(pitch,'step')])+Number(val(pitch,'alter')||0):null;
         if(p!==null&&(!Number.isInteger(p)||p<0||p>127))fail('Altura MusicXML non válida.');
         if(chord){
           if(!previous||previous.track!==tr||Math.abs(previous.event.dur-d)>EPS||p===null||previous.event.notes.length===0)fail('Acorde con duracións distintas non admitido.');
           if(previous.event.notes.includes(p))fail('Nota duplicada nun acorde.');
           previous.event.notes.push(p);
         }else{
           const event={m:mi,at:pos,dur:d,notes:p===null?[]:[p]};
           events.push(event);previous={track:tr,event};pos+=d;maxPos=Math.max(maxPos,pos);
         }
       }
     }
     if(!currentMeter){currentMeter=meter||{n:4,d:4};if(!meter)meter=currentMeter}
     const expected=duration(meter);
     if(maxPos>expected+EPS)fail('O compás '+(mi+1)+' excede a duración esperada.');
     if(maxPos>0&&maxPos<expected-EPS)warnings.add('Algún compás está incompleto ou é unha anacruse; completouse con silencio ao final. Revisa a sincronización.');
   }
   let vi=0;for(const [tr,events] of trackMap){
     const label=partNames.get(part.getAttribute('id'))||'Parte '+(pi+1);
     voices.push({name:label+(trackMap.size>1?' · Voz '+(++vi):''),timbre:'recorder',volume:80,bars:fillBars(events,count,meter)});
   }
 }
 if(!voices.length)fail('Non se atoparon notas nin silencios');
 if(voices.length>12||count>200)fail('Máximo de 12 voces e 200 compases nesta versión.');
 return {title:title||'Partitura',tempo,meter,voices,measures:Array.from({length:count},()=>({duration:duration(meter),rect:null})),warnings:[...warnings]};
}
root.AGM={midi,name,fmt,duration,validMeter,pulseLength,parseBars,barsText,validate,parseXML,timbres};
})(typeof window==='undefined'?globalThis:window);
