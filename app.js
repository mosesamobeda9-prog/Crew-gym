{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], view=$('#view'), dlg=$('#dlg'), dock=$('#dock');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=o=>JSON.parse(JSON.stringify(o));
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('gym.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('gym.'+k,JSON.stringify(v))}catch{}}};
const ICON={user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',chat:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',send:'M4 12L20 4l-4 16-4-7zM12 13l8-9',book:'M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z',video:'M3 6h12v12H3zM15 10l6-3v10l-6-3',library:'M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z',today:'M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12',history:'M4 5h16v15H4zM4 10h16M8 3v4M16 3v4',progress:'M4 20V10M10 20V4M16 20v-7M21 20H3',routines:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',gear:'M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',back:'M15 5l-7 7 7 7',fwd:'M9 5l7 7-7 7',up:'M6 15l6-6 6 6',down:'M6 9l6 6 6-6',x:'M6 6l12 12M18 6L6 18',more:'M5 12h.01M12 12h.01M19 12h.01',check:'M5 12.5l4.5 4.5L19 7.5',plus:'M12 5v14M5 12h14',swap:'M4 8h14l-3-3M20 16H6l3 3',info:'M4 19V11M10 19V5M16 19v-6M21 19H3',warm:'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z',clock:'M12 8v4l3 2M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0',note:'M5 4h14v11l-5 5H5zM14 20v-5h5',aim:'M12 12h.01M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0',link:'M10 14l4-4M9 8l2-2a4 4 0 0 1 6 6l-2 2M15 16l-2 2a4 4 0 0 1-6-6l2-2',flame:'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z',play:'M8 5l11 7-11 7z',spark:'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',cup:'M7 4h10v5a5 5 0 0 1-10 0zM12 14v4M8 20h8M7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4',pen:'M5 19l1-4L16 5l3 3L9 18z',del:'M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4'};
const ico=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
/* a photo of the exercise when the library has one, else the muscle silhouette */
const pic=(x,cls='',anim=false)=>x.img?`<span class="ph ${cls} ${anim?'anim':''} ${VID[x.id]?'vid':''}" ${VID[x.id]?`data-g="${VID[x.id][0]}" data-s="${VID[x.id][1]}" data-e="${VID[x.id][2]}"`:''}><img loading="lazy" alt="" src="${SB.MEDIA}img/${esc(x.id)}.jpg">${VID[x.id]?`<video playsinline muted preload="none" aria-hidden="true"></video><i class="pv">${ico('play')}</i>`:''}</span>`:x.p?.length?fig(x):`<span class="ph ${cls} none">${ico('today')}</span>`;
const pile=l=>`<span class="pile" aria-hidden="true">${l.slice(0,4).map(x=>pic(x)).join('')}</span>`;
const ban=(l,cap)=>{const xs=l.map(i=>ex(i.ex)),v=xs.find(x=>VID[x.id]),f=v||xs.find(x=>x.img);return `<div class="ban">${f?(v?vid(v,'wide'):pic(f,'wide')):''}<div class="cap">${cap}</div></div>`};

/* ---------- look and motion ---------- */
let enter=false, popped=null;
/* a number whose digits roll into place, like a counter */
const DIG='0\n1\n2\n3\n4\n5\n6\n7\n8\n9';
const odo=t=>`<span class="sr">${esc(t)}</span><span class="odo" aria-hidden="true">${[...String(t)].map(c=>/\d/.test(c)?`<span class="od"><i style="--d:${c}">${DIG}</i></span>`:`<span>${esc(c)}</span>`).join('')}</span>`;
function setOdo(e,t){const shape=s=>s.replace(/\d/g,'0');if(shape(e.dataset.t||'')===shape(t)){e.firstChild.textContent=t;const i=e.querySelectorAll('.od i');[...t].filter(c=>/\d/.test(c)).forEach((c,k)=>i[k].style.setProperty('--d',c))}else e.innerHTML=odo(t);e.dataset.t=t}
/* segmented control: the thumb starts where it was and slides to the new choice */
const segWas={};
const seg=(name,list,val)=>{const i=list.findIndex(o=>o[0]===val),was=segWas[name]??i;segWas[name]=i;return `<div class="seg" style="--n:${list.length};--i:${was}" data-to="${i}">${list.map(([v,t])=>`<button data-a="${name}" data-v="${v}" aria-pressed="${v===val}">${t}</button>`).join('')}</div>`};
const slide=()=>$$('.seg[data-to]').forEach(e=>{void e.offsetWidth;e.style.setProperty('--i',e.dataset.to)});


/* ---------- storage: a local copy for no-signal gyms, plus an outbox that syncs ---------- */
const cols=['workouts','routines','exercises','state','exnotes','weights','profiles'];
const server={...Object.fromEntries(cols.map(c=>[c,{}])),...ls.get('server',{})};
let outbox=ls.get('outbox',{}), db=null, answered=false, flushing=false, syncMsg='';
const table=c=>{const t={...server[c]};for(const [p,v] of Object.entries(outbox)){const [k,id]=p.split('/');if(k===c){if(v.d===null)delete t[id];else t[id]=v.d}}return t};
/* ---------- people: one profile each, same routines, own weights and history ---------- */
const PRIMARY='me', HUES=['#1a5ff0','#d8468b','#0f9d58','#f2742a','#7a49e6','#1397a5','#c7a008','#e03b3b'];
let who=PRIMARY;let authState={state:'boot'},authMsg='',authMode='in';
const profiles=()=>{const l=Object.values(table('profiles')).sort((a,b)=>a.order-b.order);return l.length?l:[{id:PRIMARY,name:'Moses',order:0,level:'intermediate'}]};
const me=()=>profiles().find(p=>p.id===who)||profiles()[0];
const hue=p=>p.hue||HUES[Math.max(0,profiles().findIndex(x=>x.id===p.id))%HUES.length];
const ava=(p,cls='')=>`<span class="ava ${cls}" style="--c:${hue(p)}" aria-hidden="true">${esc((p.name||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase())}</span>`;
const K=id=>who===PRIMARY?id:who+'~'+id;
const mine=k=>who===PRIMARY?!k.includes('~'):k.startsWith(who+'~');
const unK=k=>who===PRIMARY?k:k.slice(who.length+1);
const aKey=()=>who===PRIMARY?'active':'active-'+who;
const pKey=()=>who===PRIMARY?'prefs':'prefs-'+who;
function switchWho(id){if(id===who)return;if(active)saveActive(true);who=id;ls.set('who',who);cache={};
 const a=ls.get(aKey(),null),s=table('state')[aKey()];const pick=s&&(!a||s.t>a.t)?{w:s.w,t:s.t}:a;
 active=pick?.w?clone(pick.w):null;activeT=pick?.t||0;sel=[0,0];if(active)firstOpen();timer=null;ls.set('timer',null);pad=null;stopRest()}
function put(path,data){outbox[path]={d:data===null?null:clone(data),n:uid()};ls.set('outbox',outbox);cache={};flush()}
function setSync(m){syncMsg=m;const e=$('#sync');e.textContent=m;e.hidden=!m}
let retry=0;
async function flush(){
 if(!db||flushing)return;flushing=true;
 try{for(let p;p=Object.keys(outbox)[0];){const job=outbox[p],ref=db.doc(p);
   await(job.d===null?ref.delete():ref.set(job.d));
   const [c,id]=p.split('/');if(job.d===null)delete server[c][id];else server[c][id]=job.d;
   if(outbox[p]?.n===job.n)delete outbox[p];
   ls.set('outbox',outbox);ls.set('server',server)}
  retry=0;if(answered)setSync('')}
 catch(e){setSync(e?.code==='quota_exceeded'?'Storage is full. New workouts are only on this device.':'Saved on this device. Will sync when it can.');
  if(retry<8)setTimeout(flush,Math.min(60000,3000*2**retry++))}
 finally{flushing=false}}
addEventListener('online',()=>{retry=0;flush()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){retry=0;flush();tick()}});
async function connect(){
 const t=setTimeout(()=>{if(!answered){setSync('Showing what is saved on this device. Not synced yet.');late=true;draw()}},10000);
 let s=null;try{s=await SB.start()}catch(e){s={state:'error'}}
 clearTimeout(t);authState=s||{state:'out'};
 if(s?.state!=='in'){db=null;late=true;setSync('');tab='auth';return draw()}
 db=s.db;if(tab==='auth')tab='today';chatConnect();
 const t2=setTimeout(()=>{if(!answered){setSync('Showing what is saved on this device. Not synced yet.');late=true;draw()}},10000);
 const got=new Set();
 for(const c of cols)db.collection(c).limit(1000).onSnapshot(s=>{
   if(s.metadata.fromCache&&!s.docs.length)return;
   server[c]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));cache={};ls.set('server',server);
   if(!s.metadata.fromCache){got.add(c);if(got.size===cols.length){answered=true;clearTimeout(t2);if(!Object.keys(outbox).length)setSync('')}}
   if(c==='state')pullActive();
   if(!busy())draw()},
  ()=>{clearTimeout(t2);late=true;setSync('Sync stopped. Reopen the app to reconnect; your sets are safe on this device.');draw()});
 flush()}
const busy=()=>(active&&tab==='session')||dlg.open||tab==='edit';
let late=false,cache={};

/* ---------- derived data ---------- */
const ex=id=>LIB[id]||table('exercises')[id]||{id,name:id,eq:'other',p:[],s:[]};
const stretches=()=>Object.values(LIB).filter(x=>x.k==='st');
const allEx=()=>[...Object.values(LIB).filter(x=>x.k!=='st'),...Object.values(table('exercises'))].sort((a,b)=>a.name.localeCompare(b.name));
const works=()=>cache.w??=Object.values(table('workouts')).filter(w=>(w.who||PRIMARY)===who).sort((a,b)=>b.start-a.start);
const routines=()=>cache.r??=Object.values(table('routines')).sort((a,b)=>a.order-b.order);
const prefs=()=>({goal:10,rest:120,look:'',skipEq:[],light:0,bar:20,includesBar:false,...table('state')[pKey()]});
const good=s=>s.done!==false&&!s.warm&&s.r>0;
const vol=w=>w.items.reduce((a,i)=>a+i.sets.filter(good).reduce((b,s)=>b+s.kg*s.r,0),0);
const reps=w=>w.items.reduce((a,i)=>a+i.sets.filter(good).reduce((b,s)=>b+s.r,0),0);
/* lighter-week sessions never set the pace for the next one */
const lastOf=(id,before=Infinity)=>{for(const w of works())if(w.start<before&&!w.light&&w.id!==active?.id){const i=w.items.find(i=>i.ex===id&&i.sets.some(good));if(i)return {w,sets:i.sets.filter(good)}}};
function best(id,before=Infinity,skip){let b=null;
 for(const w of works())if(w.start<before&&w.id!==skip)for(const i of w.items)if(i.ex===id)for(const s of i.sets)if(good(s)){b??={kg:0,rm:0,vol:0};b.kg=Math.max(b.kg,s.kg);b.rm=Math.max(b.rm,e1rm(s.kg,s.r));b.vol=Math.max(b.vol,s.kg*s.r)}
 return b}
/* records set inside one workout, against everything logged before it */
function records(w){const out=[];
 for(const id of new Set(w.items.map(i=>i.ex))){const b=best(id,w.start,w.id);if(!b)continue;
  const m={kg:0,rm:0,vol:0};let k,r,v;
  for(const i of w.items)if(i.ex===id)for(const s of i.sets)if(good(s)){if(s.kg>m.kg){m.kg=s.kg;k=s}if(e1rm(s.kg,s.r)>m.rm){m.rm=e1rm(s.kg,s.r);r=s}if(s.kg*s.r>m.vol){m.vol=s.kg*s.r;v=s}}
  if(m.kg>b.kg)out.push({ex:id,s:k,t:`${num(m.kg,2)} kg`,l:'Heaviest weight'});
  if(m.rm>b.rm+.01)out.push({ex:id,s:r,t:`${num(m.rm)} kg`,l:'Best estimated 1-rep max'});
  if(m.vol>b.vol)out.push({ex:id,s:v,t:`${num(m.vol)} kg`,l:'Most weight moved in a set'})}
 return out}
const nextUp=()=>{const r=routines();if(!r.length)return;const pt=typeof plannedToday==='function'&&plannedToday();if(pt)return pt;const l=works().find(w=>r.some(x=>x.id===w.routine));return r[l?(r.findIndex(x=>x.id===l.routine)+1)%r.length:0]};
const day=t=>new Date(t).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
const midnight=t=>{const d=new Date(t);d.setHours(0,0,0,0);return d};
const ago=t=>{const n=Math.round((midnight(Date.now())-midnight(t))/864e5);return n<1?'today':n===1?'yesterday':n+' days ago'};
const count=n=>`${n} exercise${n===1?'':'s'}`;
const hm=m=>m>=60?`${Math.floor(m/60)}h ${String(Math.round(m%60)).padStart(2,'0')}m`:`${Math.round(m)} min`;
const tons=k=>k>=10000?num(k/1000,1)+'t':num(k,0);
const kgs=k=>num(k,2);

/* ---------- weeks, notes, body weight ---------- */
const monday=t=>{const d=midnight(t);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()};
const weekBack=(m,n)=>{const d=new Date(m);d.setDate(d.getDate()-7*n);return d.getTime()};
const savePrefs=o=>put('state/'+pKey(),{...prefs(),...o});
const lightNow=()=>prefs().light===monday(Date.now());
const xnote=id=>table('exnotes')[K(id)]||{};
const saveNote=(id,o)=>{const n={...xnote(id),...o};put('exnotes/'+K(id),n)};
const restFor=id=>xnote(id).rest||prefs().rest;
const weights=()=>Object.entries(table('weights')).filter(([k])=>mine(k)).map(([k,v])=>{const d=unK(k);return {d,kg:v.kg,t:new Date(d+'T12:00').getTime()}}).sort((a,b)=>a.t-b.t);
const isoDay=t=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
/* weeks in a row with training, and whether four solid ones earn a lighter week */
function streak(){const s=new Set(works().map(w=>monday(w.start)));let m=monday(Date.now()),n=0;if(!s.has(m))m=weekBack(m,1);while(s.has(m)){n++;m=weekBack(m,1)}return n}
function needsLight(){const p=prefs(),now=monday(Date.now());if(p.light&&p.light>weekBack(now,4)||p.lightAsk===now)return false;
 return [1,2,3,4].every(n=>works().filter(w=>monday(w.start)===weekBack(now,n)).length>=2)}

/* ---------- active workout ---------- */
let active=null, activeT=0, sel=[0,0], timer=null, pad=null;
{const a=ls.get(aKey(),null);if(a){active=a.w;activeT=a.t;sel=a.sel||[0,0]}timer=ls.get('timer',null)}
let saveT;
function saveActive(now){activeT=Date.now();ls.set(aKey(),{w:active,t:activeT,sel});clearTimeout(saveT);
 const go=(k=aKey())=>put('state/'+k,{w:active,t:activeT});now?go():saveT=setTimeout(go,1500)}
function pullActive(){const a=table('state')[aKey()];if(a&&a.t>activeT){active=a.w?clone(a.w):null;activeT=a.t;pad=null;timer=null;ls.set('timer',null);ls.set(aKey(),{w:active,t:activeT,sel});if(active)firstOpen();if(tab==='session'&&!dlg.open)draw()}}
const open=it=>it.sets.findIndex(s=>!s.done);
function firstOpen(){const i=active.items.findIndex(it=>open(it)>=0);sel=i>=0?[i,open(active.items[i])]:[Math.max(0,active.items.length-1),0]}
const usedKg=id=>new Set(works().flatMap(w=>w.items.filter(i=>i.ex===id).flatMap(i=>i.sets.filter(good).map(s=>s.kg))));
const top=i=>i.hi||(i.r||10)+2;
function newItem(id,n=3,r=10,hi=r+2,ss=false){const l=lastOf(id),u=usedKg(id),x=ex(id),light=lightNow(),days=l?Math.round((midnight(Date.now())-midnight(l.w.start))/864e5):0;
 if(light)n=Math.max(2,Math.ceil(n*.6));
 return {ex:id,n,r,hi,...(ss?{ss:true}:{}),sets:Array.from({length:n},(_,k)=>{const p=l?.sets[Math.min(k,l.sets.length-1)];let t=target(x,p,r,hi,days,u);
  if(light&&p?.kg)t={kg:roundTo(p.kg*.85,PLATED[x.eq]),r,why:'Lighter week, so about 15% less than usual. Leave plenty in the tank.'};
  return {kg:t.kg,r:t.r,done:false,t}})}}
const fromRoutine=r=>r.items.map(i=>newItem(i.ex,i.n,i.r,top(i),i.ss));
function start(name,routine,items){if(active)return note('Finish the workout you have open first.');
 active={id:uid(),name,routine:routine||null,start:Date.now(),items,who,...(lightNow()?{light:true}:{})};
 sel=[0,0];pad=null;stopRest();saveActive(true);go('session')}
function isPR(id,s){if(!s.done||!good(s))return false;const b=best(id,active.start,active.id);return !!b&&(s.kg>b.kg||e1rm(s.kg,s.r)>b.rm+.01)}
/* a superset is a run of exercises, each linked to the next with ss */
function group(i){const a=active.items;let s=i,e=i;while(s>0&&a[s-1].ss)s--;while(a[e]?.ss&&e<a.length-1)e++;return [s,e]}

/* ---------- rest timer ---------- */
let audio;
const feelSet=()=>{const [i,j]=timer?.set||[],s=active?.items[i]?.sets[j];return s?.done&&!s.warm?s:null};
const FEEL=[['easy','Easy','3+ reps left'],['ok','Good','1 or 2 left'],['hard','Hard','none left']];
const feelHTML=v=>FEEL.map(([k,t,d])=>`<button data-a="feel" data-v="${k}" aria-pressed="${v===k}">${t}<span>${d}</span></button>`).join('');
function startRest(set,secs){timer={set,len:secs,end:Date.now()+secs*1000,rang:false};ls.set('timer',timer);
 try{audio??=new (window.AudioContext||webkitAudioContext)();audio.resume()}catch{}drawDock()}
function stopRest(){timer=null;ls.set('timer',null);if($('#bigring'))dlg.close();drawDock()}
function beep(){try{[0,.25,.5].forEach(d=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;g.gain.value=.25;o.connect(g).connect(audio.destination);o.start(audio.currentTime+d);o.stop(audio.currentTime+d+.14)})}catch{}}
const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
const clock2=s=>s>=3600?`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(Math.floor(s%60)).padStart(2,'0')}`:clock(s);
const ring=(id,size,font)=>id==='bigring'?`<div class="ring" id="${id}" style="width:${size}px;height:${size}px;max-width:100%"><svg viewBox="0 0 100 100" aria-hidden="true">${Array.from({length:60},(_,i)=>`<line x1="91" x2="98" y1="50" y2="50" transform="rotate(${i*6} 50 50)"/>`).join('')}</svg><b style="font-size:${font}px"></b></div>`
 :`<button data-a="bigrest" aria-label="Open rest timer" class="ring" id="${id}" style="width:${size}px;height:${size}px"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/><circle cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="100"/></svg><b style="font-size:${font}px"></b></button>`;
const amt=(s,typed)=>{const t=pad.buf||kgs(s[pad.k]);return [...t].map((c,i)=>`<span class="${typed&&i===t.length-1?'in':''}">${c}</span>`).join('')+`<small>${pad.k==='kg'?'kg':'reps'}</small>`};
function tick(){
 if(active&&tab==='session'){const c=$('#clock');if(c)c.textContent=clock2((Date.now()-active.start)/1000)}
 if(!timer||!active)return;
 const left=(timer.end-Date.now())/1000,over=left<=0,t=over?'+'+clock(-left):clock(Math.ceil(left));
 if(over&&!timer.rang){timer.rang=true;ls.set('timer',timer);if(left>-5)beep()}
 $$('.ring').forEach(e=>{e.classList.toggle('over',over);e.querySelector('b').textContent=t;const f=over?1:Math.min(1,left/timer.len),c=e.querySelectorAll('circle');if(c[1])c[1].style.strokeDashoffset=100-100*f;else e.querySelectorAll('line').forEach((l,i)=>l.classList.toggle('lit',i<f*60))});
 const p=$('#padrest');if(p)p.textContent=(over?'Rest over ':'Rest ')+t}
setInterval(tick,500);

/* ---------- number pad and rest, docked at the bottom ---------- */
const cur=()=>active.items[sel[0]]?.sets[sel[1]];
function drawDock(){
 const live=active&&tab==='session',s=live&&pad&&active.items[sel[0]]?.sets[pad.j];
 view.classList.toggle('live',!!live);view.classList.toggle('pad',!!s);
 dock.hidden=!(s||(live&&timer));if(dock.hidden){dock.innerHTML='';return}
 if(s){const it=active.items[sel[0]],x=ex(it.ex),st=pad.k==='kg'?STEP[x.eq]:1;
  dock.innerHTML=`<div class="row" style="min-height:58px;margin-bottom:8px;padding-left:8px"><div style="flex:none"><div class="amt" id="amt" aria-live="polite">${amt(s)}</div><div class="small dim" id="padrest" style="margin-top:3px">Set ${pad.j+1}</div></div><div class="grow" id="rack">${pad.k==='kg'?rack(x,s):''}</div><button class="ico" data-a="padx" aria-label="Close number pad">${ico('down')}</button></div>
  <div class="keys">${[1,2,3].map(key).join('')}<button class="f" data-a="step" data-v="${st}">+${kgs(st)}</button>${[4,5,6].map(key).join('')}<button class="f" data-a="step" data-v="${-st}">−${kgs(st)}</button>${[7,8,9].map(key).join('')}<button class="f" data-a="padnext">${pad.k==='kg'?'Reps':'Weight'}</button>${pad.k==='kg'?key('.'):'<span></span>'}${key(0)}<button data-a="key" data-v="back" aria-label="Delete">${ico('del')}</button><button class="main" data-a="tick" data-j="${pad.j}" aria-label="Log set ${pad.j+1}">${ico('check')}</button></div>`}
 else{const f=feelSet();dock.innerHTML=`<div class="row">${ring('ring',64,17)}<div class="grow"><h3>Rest</h3><div class="small dim clamp">${cur()&&!cur().done?`Next: ${esc(ex(item().ex).name)}, ${kgs(cur().kg)} × ${cur().r}`:''}</div></div><button data-a="rest" data-v="15">+15</button><button class="main" data-a="norest">Skip</button></div>${f?`<div class="feel">${feelHTML(f.e)}</div>`:''}`}
 tick()}
const key=k=>`<button data-a="key" data-v="${k}">${k}</button>`;
function press(k){const s=active.items[sel[0]].sets[pad.j];let b=pad.buf??'';
 if(k==='back')b=pad.buf===null?String(s[pad.k]).slice(0,-1):b.slice(0,-1);else if(k==='.'){if(pad.k==='r'||b.includes('.'))return;b=(b||'0')+'.'}else b=(b==='0'?'':b)+k;
 if(b.replace('.','').length>5||/\.\d{3}/.test(b))return;
 pad.buf=b;s[pad.k]=Math.min(pad.k==='kg'?2000:999,parseFloat(b)||0);valueChanged()}
function valueChanged(){const s=active.items[sel[0]].sets[pad.j],c=$(`#v-${pad.j}-${pad.k}`);if(c)c.textContent=pad.buf||kgs(s[pad.k]);const m=$('#amt');if(m)m.innerHTML=amt(s,true);const r=$('#rack');if(r&&pad.k==='kg')r.innerHTML=rack(ex(active.items[sel[0]].ex),s);saveActive()}
document.addEventListener('keydown',e=>{if(!pad||dlg.open||tab!=='session'||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;
 if(/^[0-9]$/.test(e.key)||e.key==='.'||e.key===',')press(e.key===','?'.':e.key);else if(e.key==='Backspace')press('back');else if(e.key==='Escape')A.padx();else if(e.key==='Enter'&&(e.target===document.body||e.target.closest('.set .v')))A.tick({j:pad.j});else return;e.preventDefault()});
function rack(x,s){if(x.eq!=='barbell'||!s.kg)return '';
 const p=prefs(),side=(p.includesBar?s.kg-p.bar:s.kg)/2;if(side<0)return `<span class="small dim">Lighter than your ${kgs(p.bar)} kg bar</span>`;
 const {out,left}=plates(side);
 return `<div class="rack" role="img" aria-label="${out.map(o=>o[0]).join(' + ')||'No plates'} each side"><i style="width:14px"></i><i style="width:5px;height:18px;margin-right:2px"></i>${out.map(([k,c,h])=>`<span class="p" style="height:${h/2}px;background:${c};${k>=20?'color:#fff;':''}width:${k<5?26:22}px">${k<5?String(k).replace('0.','.'):k}</span>`).join('')}<i style="width:14px"></i><span class="small dim" style="margin-left:6px">each side${left>.01?`, ${kgs(left)} short`:''}</span></div>`}

/* ---------- today ---------- */
let tab='today', openId=null, edit=null, fresh=false, month=0;
const S={};
S.auth=()=>{const st=authState,msg=authMsg?`<p class="msg small" role="status">${esc(authMsg)}</p>`:'<p class="msg"></p>';
 const head=(eyebrow,title,sub)=>`<p class="eyebrow">${eyebrow}</p><h1>${title}</h1>${sub?`<p class="dim" style="margin-top:12px">${sub}</p>`:''}`;
 if(st.state==='boot')return `<div class="auth">${head('Crew gym log','Loading','Checking your sign-in…')}</div>`;
 if(st.state==='error')return `<div class="auth">${head('Crew gym log','Offline','Could not reach the log. Check your connection and reopen the app.')}<button class="main wide tall" style="margin-top:20px" data-a="signin">Try again</button></div>`;
 if(st.state==='confirm')return `<div class="auth">${head('One more step','Check your email',`A confirmation link went to ${esc(st.email||'your email')}. Open it, then come back and sign in.`)}<button class="main wide tall" style="margin-top:20px" data-a="authmode" data-v="in">Sign in</button></div>`;
 if(st.state==='join')return `<div class="auth">${head('Nearly there','Join the crew',`Signed in as ${esc(st.email||'you')}. Enter your name and the invite code from the coach.`)}<form class="stack" data-a="join"><label>Your name<input id="jnm" maxlength="30" autocomplete="name" required></label><label>Invite code<input id="jcode" autocomplete="off" autocapitalize="characters" required></label><label>Training experience<select id="jlvl">${[['beginner','New, under a year'],['intermediate','1 to 3 years'],['advanced','3 years or more']].map(([k,t])=>`<option value="${k}" ${k==='intermediate'?'selected':''}>${t}</option>`).join('')}</select></label>${msg}<button class="main wide tall" type="submit">Join</button><button type="button" class="text" data-a="signout">Use a different account</button></form></div>`;
 const up=authMode==='up';
 return `<div class="auth">${head('Train together',up?'Create your account':'Welcome back',up?'Your own log, the crew routines, and the group chat.':'Sign in to your log.')}<form class="stack" data-a="${up?'signup':'signin'}"><label>Email<input id="aem" type="email" autocomplete="email" inputmode="email" required></label><label>Password<input id="apw" type="password" autocomplete="${up?'new-password':'current-password'}" minlength="8" required></label>${msg}<button class="main wide tall" type="submit">${up?'Create account':'Sign in'}</button><button type="button" class="text" data-a="authmode" data-v="${up?'in':'up'}">${up?'I already have an account':'New here? Create an account'}</button></form></div>`};

/* ---------- chat: one shared stream for the crew, each message signed by whoever is signed in ---------- */
let chatList=[],chatText='',chatErr='',myUid=null,chatOn=false;
const chatMsgs=()=>chatList;
const chatName=m=>SB.members().find(x=>x.uid===m.u)?.name||'Someone';
async function chatConnect(){myUid=SB.me()?.id||null;if(chatOn)return;chatOn=true;const pull=async()=>{try{chatList=await SB.chat.list();if(tab==='chat'&&!busy())draw()}catch{}};await pull();SB.chat.onChange(pull)}
async function chatPost(t){t=t.trim().slice(0,500);if(!t||!db||!myUid)return;const m={id:uid(),u:myUid,t,at:Date.now()};chatList=[...chatList,m];chatText='';chatErr='';draw();
 try{await SB.chat.send(m.id,t)}catch(e){chatList=chatList.filter(x=>x!==m);chatErr='Could not send. Check your connection and try again.';draw()}}
const whenAt=t=>{const d=new Date(t),same=+midnight(t)===+midnight(Date.now());return (same?'Today':d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}))+' '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})};
S.chat=()=>{const l=chatMsgs(),last=works()[0];
 let prev=null;const rows=l.map(m=>{const mine=m.u===myUid,n=chatName(m),mem=SB.members().find(x=>x.uid===m.u),hd=!prev||prev.u!==m.u||m.at-prev.at>600000;prev=m;
  return `<div class="msg ${mine?'me':''}">${hd?`<div class="row" style="gap:8px;margin-top:14px">${ava({id:m.u,name:n,hue:mem?.hue},'sm')}<b class="small">${esc(n)}${mem?.is_coach?' <span class="dim">· coach</span>':''}</b><span class="small dim">${whenAt(m.at)}</span></div>`:''}<p class="bub">${esc(m.t)}</p></div>`}).join('');
 const can=db&&myUid;
 const share=last&&can?`<button class="act" style="margin-top:12px" data-a="chatshare">${ico('spark')}Share ${esc(last.name)} · ${last.items.reduce((a,i)=>a+i.sets.filter(good).length,0)} sets, ${num(vol(last),0)} kg</button>`:'';
 return `<div class="row top"><div class="grow"><p class="eyebrow">Train together</p><h1>Chat</h1></div><button class="ico disc" data-a="who" aria-label="The crew">${ico('user')}</button></div>

 ${l.length?`<div class="chatlog">${rows}</div>`:db?`<div class="card" style="margin-top:16px"><h3>Nothing here yet</h3><p class="small dim">Say hi, or share a finished workout. Only the crew can read this.</p></div>`:''}
 ${share}${chatErr?`<p class="small" style="color:var(--hot);margin-top:10px">${esc(chatErr)}</p>`:''}
 ${can?`<form class="compose" data-a="chatsend"><input id="chatin" maxlength="500" placeholder="Message the crew" autocomplete="off" value="${esc(chatText)}" aria-label="Message"><button class="main" type="submit" aria-label="Send">${ico('send')}</button></form>`:''}`};

const plan=x=>levels(muscleSets(x.items.map(i=>({ex:i.ex,sets:Array(i.n).fill({r:1})})),ex));
const dayB=(t,w,out)=>{const on=w.has(+t);return `<b class="${on?'on ':''}${+t===+midnight(Date.now())?'now ':''}${out?'out':''}" aria-label="${day(t)}${on?', trained':''}">${t.getDate()}</b>`};
S.today=()=>{
 const w=works(),r=nextUp(),rec=recovery(w,ex),goal=prefs().goal,t0=midnight(Date.now());
 const ready=x=>[...new Set(x.items.flatMap(i=>ex(i.ex).p))].filter(k=>rec[k]<70).sort((a,b)=>rec[a]-rec[b]);
 const tired=r?ready(r):[],fresher=tired.length?routines().find(x=>x!==r&&!ready(x).length):null,low=Object.keys(MUSCLES).filter(k=>rec[k]<100).sort((a,b)=>rec[a]-rec[b]);
 const done=r&&w.find(x=>x.routine===r.id),loaded=answered||late,n=active?active.items.flatMap(i=>i.sets):[],nd=n.filter(s=>s.done).length;
 const figs=l=>`<div class="row" style="gap:7px;margin-top:16px" aria-hidden="true">${l.slice(0,6).map(i=>ex(i.ex).p.length?fig(ex(i.ex)):'').join('')}</div>`;
 const names=l=>l.slice(0,4).map(i=>esc(ex(i.ex).name)).join(', ')+(l.length>4?` and ${l.length-4} more`:'');
 const next=active?`<div class="hero photo">${ban(active.items,`<span class="lo small">In progress · ${nd} of ${n.length} sets</span><h2 class="huge">${esc(active.name)}</h2>`)}<div class="row" style="margin-top:14px">${pile(active.items.map(i=>ex(i.ex)))}<span class="grow small dim">${names(active.items)}</span></div><button class="main wide tall" style="margin-top:14px" data-a="tab" data-v="session">Continue workout</button></div>`
 :r?`<div class="hero photo">${ban(r.items,`<span class="lo small">Next up · ${done?`last done ${ago(done.start)}`:'not done yet'}</span><h2 class="huge">${esc(r.name)}</h2>`)}<div class="row" style="margin-top:14px">${pile(r.items.map(i=>ex(i.ex)))}<span class="grow small dim">${count(r.items.length)}, ${r.items.reduce((a,i)=>a+i.n,0)} sets<br>${names(r.items)}</span><span style="width:60px;flex:none">${bodyMap(plan(r),'Muscles this routine works')}</span></div>
  <p class="small" style="margin-top:12px;font-weight:600">${tired.length?`Still recovering: ${tired.slice(0,3).map(k=>MUSCLES[k].toLowerCase()).join(', ')}.${fresher?` ${esc(fresher.name)} is fully rested.`:''}`:'These muscles are rested and ready.'}</p><button class="main wide tall" style="margin-top:14px" data-a="start" data-v="${esc(r.id)}">Start workout</button></div>`
 :loaded?`<div class="hero photo"><h2 class="huge">Set up your first routine</h2><p class="lo" style="margin:10px 0 18px">Pick your exercises once, or take a programme from the library.</p><div class="pair"><button class="main tall" data-a="newroutine">New routine</button><button class="tall" data-a="tab" data-v="library">Programmes</button></div></div>`:`<div class="card"><p class="dim">Opening your log…</p></div>`;
 /* last seven days, ending today */
 const days=Array.from({length:7},(_,i)=>{const d=new Date(t0);d.setDate(d.getDate()-6+i);return d}),dv=days.map(d=>w.filter(x=>+midnight(x.start)===+d).reduce((a,x)=>a+vol(x),0)),dn=days.map(d=>w.some(x=>+midnight(x.start)===+d)),mv=Math.max(1,...dv),wk=w.filter(x=>x.start>=+days[0]),ms=muscleSets(wk.flatMap(x=>x.items),ex),keys=Object.keys(MUSCLES),pct=Math.floor(keys.reduce((a,k)=>a+Math.min(goal,ms[k]||0),0)/keys.length/goal*100),hit=keys.filter(k=>(ms[k]||0)>=goal).length;
 const week=`<div class="deep" style="margin-top:12px"><div class="row"><div class="grow"><p class="lo">Weekly goal</p><p class="kpi" style="margin-top:8px">${odo(pct)}<small class="lo">%</small></p><p class="lo small" style="margin-top:8px">${hit} of 16 muscles at ${goal} sets</p></div><svg class="goal ${pct>=100?'full':''}" viewBox="0 0 100 100" aria-hidden="true" style="--p:${pct*2.576}"><g transform="rotate(-90 50 50)"><circle cx="50" cy="50" r="41"/>${pct?'<circle cx="50" cy="50" r="41"/>':''}</g></svg></div>
  <div class="bars">${days.map((d,i)=>`<div class="${i===6?'now':''}"><span role="img" aria-label="${day(d)}: ${dn[i]?num(dv[i],0)+' kg lifted':'rest day'}">${dn[i]?`<i style="--h:${Math.max(18,dv[i]/mv*100)}%"></i>`:''}</span><small class="${i===6?'':'lo'}" style="font-size:14px">${i===6?'Today':d.toLocaleDateString('en-GB',{weekday:'short'}).slice(0,2)}</small></div>`).join('')}</div>
  <div class="foot3"><div><b>${wk.length}</b><span class="lo">workout${wk.length===1?'':'s'}</span></div><div><b>${tons(wk.reduce((a,x)=>a+vol(x),0))}${wk.reduce((a,x)=>a+vol(x),0)>=10000?'':' kg'}</b><span class="lo">lifted</span></div><div><b>${streak()}</b><span class="lo">week streak</span></div></div></div>`;
 const mon=monday(Date.now()),wd=Array.from({length:7},(_,i)=>{const d=new Date(mon);d.setDate(d.getDate()+i);return d}),nowI=(new Date().getDay()+6)%7,wkN=w.filter(x=>x.start>=mon).length,planN=Math.max(1,routines().length);
 const sub=active?'A workout is still open. Pick up where you left off.':wkN>=planN?'Plan done for the week. Anything more is a bonus.':wkN>=2?`${wkN} down this week. You are crushing it.`:wkN===1?'One down this week. Keep it rolling.':'Fresh week. Let us get the first one in.';
 const wkRow=`<div class="wk" role="img" aria-label="${wkN} workouts this week">${wd.map((d,i)=>{const dn=w.some(x=>+midnight(x.start)===+midnight(d));return `<span class="${dn?'done':''} ${i===nowI?'now':''}">${dn?ico('check'):'MTWTFSS'[i]}</span>`}).join('')}</div>`;
 return `<div class="row top"><div class="grow"><h1 class="greet">Good ${['morning','afternoon','evening'][new Date().getHours()<12?0:new Date().getHours()<17?1:2]}, ${esc(me().name.split(' ')[0])}</h1><p class="dim small" style="margin-top:4px">${sub}</p></div><button class="ava lg" style="--c:${hue(me())}" data-a="who" aria-label="Switch person, now ${esc(me().name)}">${esc(me().name.trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase())}</button><button class="ico disc" data-a="settings" aria-label="Settings">${ico('gear')}</button></div>${wkRow}
 ${r||active?`<div class="plan"><span>${esc(active?active.name:new Date().toLocaleDateString('en-GB',{weekday:'long'}))}</span><button data-a="tab" data-v="routines">${active?'In progress':'Change plan'}</button></div>`:''}
 ${lightNow()?`<div class="card" style="margin-top:16px"><h3>Lighter week</h3><p class="small dim">Fewer sets and about 15% less weight until Sunday.</p><button class="text" data-a="lightoff">Go back to normal</button></div>`:!active&&needsLight()?`<div class="card" style="margin-top:16px"><h3>Four solid weeks in a row</h3><p class="small dim" style="margin-bottom:12px">A lighter week now helps you recover, then push on. Fewer sets, about 15% less weight.</p><div class="pair"><button class="main" data-a="lighton">Make it lighter</button><button data-a="lightskip">Not now</button></div></div>`:''}
 <section style="margin-top:16px">${next}${w.length?week:''}</section>${coachCard()}
 ${active?'':`<div class="pair" style="margin-top:12px"><button class="act" data-a="builder">${ico('spark')}Build a workout</button><button class="act" data-a="empty">${ico('plus')}Empty workout</button></div>`}
 ${!active&&routines().length>1?`<section><h2>Your routines</h2><div class="duo" style="margin-top:14px">${routines().filter(x=>x!==r).map(x=>{const l=w.find(y=>y.routine===x.id);return `<div class="card"><button data-a="editr" data-v="${esc(x.id)}">${ban(x.items,``).replace('class="ban"','class="ban" style="margin:-14px -14px 10px;aspect-ratio:5/3;border-radius:22px 22px 0 0"')}<h2>${esc(x.name)}</h2><span class="dim small">${count(x.items.length)}<br>${l?ago(l.start):'Not done yet'}</span></button><button class="wide" style="margin-top:12px" data-a="start" data-v="${esc(x.id)}" aria-label="Start ${esc(x.name)}">Start</button></div>`}).join('')}</div></section>`:''}
 ${w.length?`<section><div class="row"><h2 class="grow">Recovery</h2><span class="tag" style="background:var(--okbg)">${16-low.length} of 16 rested</span></div><div class="card" style="margin-top:14px">
 ${low.length?`<div class="row wrap"><div style="width:200px;margin:auto">${bodyMap(Object.fromEntries(low.map(k=>[k,Math.min(1,(100-rec[k])/60)])),'Tired muscles in red')}</div><div style="flex:1 1 220px">${low.slice(0,8).map(k=>`<div class="hb rec"><span>${MUSCLES[k]}</span><span class="tr"><i style="width:${rec[k]}%"></i></span><b>${rec[k]}%</b></div>`).join('')}</div></div><p class="small dim" style="margin-top:10px">Red is still tired. Estimated from your sets and the hours since.</p>`:`<div class="row"><div style="width:110px;flex:none">${bodyMap({})}</div><p>Every muscle is rested. Train whatever you like.</p></div>`}</div></section>`:''}`};

/* ---------- workout screen ---------- */
S.session=()=>{if(!active){tab='today';return S.today()}
 return `<div class="live-top"><div class="row"><button class="ico" style="margin-left:-10px" data-a="tab" data-v="today" aria-label="Back to Today, keeps the workout going">${ico('down')}</button><dl id="live"></dl><button class="main" data-a="finish">${active.editing?'Save':'Finish'}</button></div><div class="prog"><i id="prog"></i></div></div><div id="sess">${sessHTML()}</div>`};
function sessHTML(){
 const it=active.items[sel[0]];
 const strip=`<div class="strip">${active.items.map((o,i)=>{const d=o.sets.filter(s=>s.done).length,all=o.sets.length&&d===o.sets.length;return `<button data-a="goex" data-i="${i}" aria-current="${i===sel[0]}" aria-label="${esc(ex(o.ex).name)}, ${d} of ${o.sets.length} sets done">${pic(ex(o.ex))}${all?`<em>${ico('check')}</em>`:''}<u><i style="width:${o.sets.length?d/o.sets.length*100:0}%"></i></u></button>${o.ss&&i<active.items.length-1?'<span class="link"></span>':''}`}).join('')}<button data-a="addex" aria-label="Add exercise">${ico('plus')}</button></div>`;
 if(!it)return strip+`<section><h2>What are you training?</h2><p class="dim" style="margin:6px 0 14px">Add exercises as you go. Your last numbers fill in for you.</p><button class="main wide" data-a="addex">Add exercises</button></section>`;
 const x=ex(it.ex),l=lastOf(it.ex,active.start),b=best(it.ex,active.start,active.id),nt=xnote(it.ex).note,[gs,ge]=group(sel[0]);
 let wi=0;const pend=open(it);
 const rows=it.sets.map((s,j)=>{if(!s.warm)wi++;const p=s.warm?null:l?.sets[wi-1],c=j===sel[1]&&!s.done,aim=c&&s.t&&!s.warm;
  return `<div class="set ${popped===j&&s.done?'pop':''} ${s.done?'done':''} ${c?'cur':''} ${isPR(it.ex,s)?'pr':''}"><button class="k ${s.warm?'w':''}" data-a="setmenu" data-j="${j}" aria-label="Set ${j+1} options">${s.warm?'W':s.drop?'D':wi}</button><span class="prev">${p?`${kgs(p.kg)} × ${p.r}`:'–'}</span><button class="v ${pad?.j===j&&pad.k==='kg'?'ed':''}" id="v-${j}-kg" data-a="pad" data-j="${j}" data-k="kg" aria-label="Weight ${s.kg} kg">${kgs(s.kg)}</button><button class="v ${pad?.j===j&&pad.k==='r'?'ed':''}" id="v-${j}-r" data-a="pad" data-j="${j}" data-k="r" aria-label="${s.r} reps">${s.r}</button><button class="t" data-a="tick" data-j="${j}" aria-pressed="${!!s.done}" aria-label="${s.done?'Undo':'Log'} set ${j+1}">${ico('check')}</button>${aim?`<button class="aim" data-a="useaim" data-j="${j}">${ico('aim')}<span><b>${s.t.kg?`Aim for ${kgs(s.t.kg)} kg × ${s.t.r}.`:s.t.r+' reps.'}</b> ${esc(s.t.why)}</span></button>`:''}</div>`}).join('');
 const allDone=active.items.every(i=>open(i)<0);
 return `${strip}<button class="livehero" data-a="info" aria-label="About ${esc(x.name)}">${x.img||VID[x.id]?vid(x,'wide'):fig(x)}<span class="ov">${EQUIP[x.eq]}</span><span class="ov r">Set ${Math.min(it.sets.length,it.sets.filter(s=>s.done).length+1)} of ${it.sets.length}</span></button><div class="row" style="margin-top:12px;align-items:flex-start"><div class="grow"><h1 style="font-size:24px">${esc(x.name)}</h1><p class="dim" style="margin-top:5px">${EQUIP[x.eq]}, ${it.r} to ${top(it)} reps${b?`, best ${kgs(b.kg)} kg`:''}${ge>gs?`, superset ${sel[0]-gs+1} of ${ge-gs+1}`:''}</p></div><button class="ico disc" data-a="exmenu" aria-label="More options">${ico('more')}</button></div>
 ${nt?`<p class="row" style="margin-top:10px;align-items:flex-start;color:var(--blue)">${ico('note')}<span>${esc(nt)}</span></p>`:''}
 <div class="pills" style="margin-top:12px"><button data-a="info">${ico('info')}How to</button>${active.editing?'':`<button data-a="xswap" data-i="${sel[0]}">${ico('swap')}Swap</button>`}<button data-a="warmup" aria-pressed="${it.sets.some(s=>s.warm)}">${ico('warm')}Warm-up</button><button data-a="exrest">${ico('clock')}${clock(restFor(it.ex))}</button><button data-a="exnote">${ico('note')}Note</button></div>
 <div class="card sets"><div class="sh"><span>Set</span><span>Previous</span><span>kg</span><span>Reps</span><span></span></div>${rows}<button class="wide" style="margin-top:8px;background:none;color:var(--blue)" data-a="addset">Add set</button></div>
 ${allDone?`<button class="main wide tall" style="margin-top:14px" data-a="finish">${active.editing?'Save changes':'Finish workout'}</button>`:pend<0?`<button class="main wide tall" style="margin-top:14px" data-a="nextex">Next exercise</button>`:''}
 <label for="wnote" style="margin-top:22px">Workout notes<textarea id="wnote" rows="2">${esc(active.note)}</textarea></label>`}
function liveBits(){const e=$('#live');if(!e)return;const sets=active.items.flatMap(i=>i.sets),d=sets.filter(s=>s.done).length;
 e.innerHTML=`${active.editing?`<div><dt>Editing</dt><dd>${day(active.start)}</dd></div>`:`<div><dt>Time</dt><dd id="clock"></dd></div>`}<div><dt>Volume</dt><dd>${num(vol({items:active.items.map(i=>({sets:i.sets.filter(s=>s.done)}))}),0)} kg</dd></div><div><dt>Sets</dt><dd>${d}/${sets.length}</dd></div>`;
 $('#prog').style.width=(sets.length?d/sets.length*100:0)+'%';tick()}
function redraw(){const x=$('.strip')?.scrollLeft||0,y=scrollY;$('#sess').innerHTML=sessHTML();const s=$('.strip');s.scrollLeft=x;
 const c=s.querySelector('[aria-current=true]');if(c){const l=c.offsetLeft-s.offsetLeft;if(l<x+16||l+76>x+s.clientWidth)s.scrollLeft=l-60}
 scrollTo(0,y);liveBits();drawDock();if(pad)$('.set .ed')?.closest('.set').scrollIntoView({block:'nearest'})}
const change=()=>{saveActive();redraw()};

/* ---------- history ---------- */
S.history=()=>{const w=works();if(openId){const x=w.find(y=>y.id===openId);if(x)return detail(x);openId=null}
 const trained=new Set(w.map(x=>+midnight(x.start))),f=new Date();f.setDate(1);f.setHours(0,0,0,0);f.setMonth(f.getMonth()+month);const mo=f.getMonth(),c=new Date(f);c.setDate(1-(f.getDay()+6)%7);let cells='';
 for(let i=0;i<42;i++){if(i%7===0&&i>27&&c.getMonth()!==mo)break;cells+=`<div>${dayB(new Date(c),trained,c.getMonth()!==mo)}</div>`;c.setDate(c.getDate()+1)}
 const inM=w.filter(x=>{const d=new Date(x.start);return d.getMonth()===mo&&d.getFullYear()===f.getFullYear()});
 let m='';return `<h1 class="top">History</h1><div class="card" style="margin-top:16px"><div class="row" style="margin-bottom:10px"><button class="ico" style="margin-left:-8px" data-a="mon" data-v="-1" aria-label="Previous month">${ico('back')}</button><h2 class="grow" style="text-align:center">${f.toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</h2><button class="ico" style="margin-right:-8px" data-a="mon" data-v="1" ${month<0?'':'disabled'} aria-label="Next month">${ico('fwd')}</button></div><div class="week">${[...'MTWTFSS'].map(d=>`<span>${d}</span>`).join('')}${cells}</div>
 <div class="row small" style="margin-top:14px;padding-top:14px;border-top:1px solid var(--line)"><span class="grow dim">This month</span><b>${inM.length} workout${inM.length===1?'':'s'}, ${num(inM.reduce((a,x)=>a+vol(x),0),0)} kg</b></div></div>
 ${w.length?w.map(x=>{const n=new Date(x.start).toLocaleDateString('en-GB',{month:'long',year:'numeric'}),h=n!==m?`<h2 style="margin:28px 0 14px">${m=n}</h2>`:'',pr=records(x).length+(x.records||[]).length;
 return h+`<button class="log" data-a="open" data-v="${esc(x.id)}"><span class="m">${pile([...new Set(x.items.map(i=>i.ex))].slice(0,3).map(ex))}</span><span class="grow"><span class="row"><h2 class="grow">${esc(x.name)}</h2>${pr?`<span class="tag gold">${ico('cup')}${pr}<span class="sr"> records</span></span>`:''}</span><span class="dim small">${day(x.start)}, ${hm(x.mins)}</span><br><b style="font-size:17px;font-weight:600">${num(vol(x),0)} kg</b> <span class="dim small">in ${x.items.reduce((a,i)=>a+i.sets.filter(good).length,0)} sets</span></span></button>`}).join(''):`<p class="dim" style="margin-top:18px">${answered||late?'Workouts you finish show up here.':'Opening your log…'}</p>`}`};
function detail(w){const rec=records(w),ms=muscleSets(w.items,ex),mt=Object.entries(ms).sort((a,b)=>b[1]-a[1])[0],prs=new Set(rec.map(r=>r.s));
 const all=[...rec.map(r=>({n:ex(r.ex).name,t:r.t,l:r.l})),...(w.records||[]).map(r=>({n:ex(r.ex).name,t:r.t,l:r.l+', from Wotive'}))],prev=works().find(x=>x.start<w.start&&x.routine&&x.routine===w.routine&&!x.light),d=prev?Math.round((vol(w)/vol(prev)-1)*100):null;
 return `<div class="row top" style="min-height:68px">${fresh?'<h1>Workout complete</h1>':`<button class="ico disc" data-a="close" aria-label="All workouts">${ico('back')}</button><p class="dim">${day(w.start)}</p>`}</div>
 <div class="hero ${fresh?'won':''}" style="margin-top:12px"><div class="row" style="align-items:flex-start"><div class="grow"><h2 class="huge" style="font-size:clamp(34px,10vw,46px)">${esc(w.name)}</h2><p class="lo" style="margin-top:8px">${mt?`Mostly ${MUSCLES[mt[0]].toLowerCase()}`:''}</p></div><div style="width:44%;max-width:190px;flex:none">${bodyMap(levels(ms))}</div></div>
 <p class="kpi" style="margin-top:14px">${odo(num(vol(w),0))}<small class="lo"> kg lifted</small></p>${d===null?'':`<p class="tag" style="margin-top:12px">${d>=0?'Up':'Down'} ${Math.abs(d)}% on last time</p>`}</div>
 <div class="card" style="margin-top:12px"><div class="stats">${[[hm(w.mins),'time'],[w.items.reduce((a,i)=>a+i.sets.filter(good).length,0),'sets'],[reps(w),'reps'],[w.items.length,'exercises'],['~'+Math.round(w.kcal??w.mins*5.3),'kcal'],[kgs(Math.max(0,...w.items.flatMap(i=>i.sets.filter(good).map(s=>s.kg))))+' kg','heaviest']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></div>
 ${all.length?`<section><h2>${all.length} record${all.length>1?'s':''}</h2><div class="recs">${all.map(r=>`<div>${ico('cup')}<b>${esc(r.t)}</b>${esc(r.n)}<br><span class="small">${esc(r.l)}</span></div>`).join('')}</div></section>`:''}
 ${fresh?`<div class="pair" style="margin-top:18px"><button class="main tall" data-a="finished">Done</button><button class="tall" data-a="cooldown" data-v="${esc(w.id)}">Stretch now</button></div>`:''}
 <section><h2>Exercises</h2>${w.items.map(i=>`<div class="card" style="margin-top:12px"><div class="row"><button class="ph" style="padding:0;min-height:0" data-a="openex" data-v="${esc(i.ex)}" aria-label="About ${esc(ex(i.ex).name)}">${ex(i.ex).img?`<img loading="lazy" alt="" src="${SB.MEDIA}img/${esc(i.ex)}.jpg">`:fig(ex(i.ex))}</button><div class="grow"><h3>${esc(ex(i.ex).name)}</h3><span class="dim small">${num(i.sets.filter(good).reduce((a,s)=>a+s.kg*s.r,0),0)} kg</span></div></div><div class="chips">${i.sets.map(s=>`<span class="${s.warm?'warm':prs.has(s)?'pr':''}">${kgs(s.kg)} × ${s.r}</span>`).join('')}</div></div>`).join('')}${w.note?`<p style="margin-top:14px">${esc(w.note)}</p>`:''}</section>
 <div class="pair" style="margin-top:20px">${fresh?'':`<button class="main" data-a="again" data-v="${esc(w.id)}">Do it again</button>`}<button data-a="cooldown" data-v="${esc(w.id)}">Stretches</button><button data-a="editw" data-v="${esc(w.id)}">Edit</button><button data-a="asroutine" data-v="${esc(w.id)}">Save as routine</button><button data-a="delw" data-v="${esc(w.id)}">Delete</button></div>`}

/* ---------- progress ---------- */
let span=7, pex=null, metric='rm';
/* every training day in as many weeks as the screen fits */
function heat(){const n=Math.min(26,Math.floor((Math.min(innerWidth,680)-68+4)/22)),d=new Date(weekBack(monday(Date.now()),n-1)),t0=+midnight(Date.now()),by={};let on=0,cells='';const first=new Date(d);
 for(const w of works())by[+midnight(w.start)]=(by[+midnight(w.start)]||0)+w.items.reduce((a,i)=>a+i.sets.filter(good).length,0);
 for(let i=0;i<n*7;i++){const s=by[+d]||0;if(s)on++;cells+=`<i class="${+d>t0?'no':s?'l'+(s<12?1:s<20?2:3):''} ${+d===t0?'now':''}"></i>`;d.setDate(d.getDate()+1)}
 const mon=t=>new Date(t).toLocaleDateString('en-GB',{month:'long'});
 return `<section><div class="row"><h2 class="grow">Last ${n} weeks</h2><span class="tag" style="background:var(--okbg)">${on} training day${on===1?'':'s'}</span></div><div class="card" style="margin-top:14px"><div class="months" style="margin-top:0"><span>${mon(first)}</span><span>${mon(t0)}</span></div><div class="heat" role="img" aria-label="${on} training days in the last ${n} weeks">${cells}</div><p class="small dim" style="margin-top:12px">Each square is a day, Monday at the top. Stronger green means more sets.</p></div></section>`}
S.progress=()=>{const w=works();if(!w.length)return `<h1 class="top">Progress</h1><p class="dim" style="margin-top:12px">Finish a workout and your charts start here.</p>`;
 const since=span?Date.now()-span*864e5:0,m=muscleSets(w.filter(x=>x.start>since).flatMap(x=>x.items),ex),rows=Object.keys(MUSCLES).map(k=>[k,m[k]||0]).sort((a,b)=>b[1]-a[1]),goal=prefs().goal,mx=Math.max(span===7?goal:1,rows[0][1]),hit=rows.filter(r=>r[1]>=goal).length;
 const ids=[...new Set(w.flatMap(x=>x.items.map(i=>i.ex)))].sort((a,b)=>ex(a).name.localeCompare(ex(b).name));if(!ids.includes(pex))pex=ids.reduce((a,b)=>hist(b).length>hist(a).length?b:a);
 const bw=weights(),lastW=bw.at(-1),d=bw.length>1?lastW.kg-bw[0].kg:0;
 return `<h1 class="top">Progress</h1><div class="hero" style="margin-top:16px"><div class="row"><span class="grow lo" id="vl"></span><span class="tag" id="vd"></span></div><p class="kpi" style="margin-top:10px"><span id="vn"></span><small class="lo"> kg</small></p><svg class="ch" id="cv" role="img" aria-label="Weight lifted in recent workouts" style="margin-top:14px"></svg></div>
 <div class="card" style="margin-top:12px"><div class="stats"><div><b>${w.length}</b><span>workouts</span></div><div><b>${num(w.reduce((a,x)=>a+vol(x),0)/1000)}t</b><span>lifted in total</span></div><div><b>${streak()}</b><span>week streak</span></div></div></div>
 ${heat()}
 <section><h2>Sets per muscle</h2><div style="margin:14px 0 12px">${seg('span',[[7,'7 days'],[28,'28 days'],[0,'All time']],span)}</div><div class="card"><div style="max-width:270px;margin:0 auto 14px">${bodyMap(levels(m))}</div>${rows.map(([k,v])=>`<div class="hb"><span>${MUSCLES[k]}</span><span class="tr ${span===7?'goal':''}" style="--g:${goal/mx*100}%"><i style="width:${v/mx*100}%"></i></span><b>${num(v)}</b></div>`).join('')}<p class="small dim" style="margin-top:10px">${span===7?`The line marks your goal of ${goal} sets a week. ${hit} of 16 muscles are there. `:''}A helping muscle counts as half a set.</p></div></section>
 <section><h2>By exercise</h2><div class="card" style="margin-top:14px"><div class="stack"><select id="pex" aria-label="Exercise">${ids.map(i=>`<option value="${esc(i)}" ${i===pex?'selected':''}>${esc(ex(i).name)}</option>`).join('')}</select>${segMetric()}</div>${exBlock(pex)}</div></section>
 <section><div class="row"><h2 class="grow">Body weight</h2><button data-a="weigh">Add weight</button></div>${lastW?`<div class="card" style="margin-top:14px"><p><b class="kpi" style="font-size:44px">${num(lastW.kg)}<small class="dim"> kg</small></b></p><p class="dim small" style="margin-top:6px">${day(lastW.t)}${bw.length>1?`, ${d>0?'up':'down'} ${num(Math.abs(d))} kg since ${day(bw[0].t)}`:''}</p>${bw.length>1?'<svg class="ch" id="cw" role="img" aria-label="Body weight over time"></svg>':''}</div>`:'<p class="dim" style="margin-top:6px">Add your weight now and then to see the trend.</p>'}</section>
 <section><h2>Your records</h2><p class="small dim">Counted from the workouts in this log.</p><div class="card" style="margin-top:14px;padding-block:8px"><table><tr><th>Exercise</th><th>Heaviest kg</th><th>Est. 1RM</th></tr>${ids.map(i=>{const b=best(i);return b?`<tr><td>${esc(ex(i).name)}</td><td>${kgs(b.kg)}</td><td>${num(b.rm)}</td></tr>`:''}).join('')}</table></div></section>`};
const segMetric=()=>seg('metric',[['rm','Est. 1RM'],['kg','Top weight'],['vol','Volume']],metric);
const exBlock=id=>{const h=hist(id);return h.length?`<svg class="ch" data-ex="${esc(id)}" role="img" aria-label="Progress on this exercise"></svg>${h.length<2?'<p class="small dim">One session so far. The line starts with your next one.</p>':''}<table style="margin-top:8px"><tr><th>Date</th><th>Sets, kg × reps</th></tr>${h.slice(-6).reverse().map(o=>`<tr><td>${day(o.t)}</td><td>${o.sets.map(s=>`${kgs(s.kg)}×${s.r}`).join(' &nbsp;')}</td></tr>`).join('')}</table>`:'<p class="dim" style="margin-top:12px">Nothing logged yet.</p>'};
const hist=id=>works().map(w=>{const sets=w.items.filter(i=>i.ex===id).flatMap(i=>i.sets.filter(good));return {t:w.start,sets,rm:Math.max(0,...sets.map(s=>e1rm(s.kg,s.r))),kg:Math.max(0,...sets.map(s=>s.kg)),vol:sets.reduce((a,s)=>a+s.kg*s.r,0)}}).filter(h=>h.sets.length).reverse();
/* drag a finger across a chart to read any point; let go and it returns to the latest */
function scrub(b,n,xs,show){const at=e=>{const x=e.clientX-b.getBoundingClientRect().left,p=xs();let k=0;p.forEach((v,i)=>{if(Math.abs(v-x)<Math.abs(p[k]-x))k=i});show(k)};let on=false;
 b.addEventListener('pointerdown',e=>{on=true;b.classList.remove('draw');at(e)});b.addEventListener('pointermove',e=>{if(on||e.pointerType==='mouse')at(e)});
 for(const t of ['pointerup','pointercancel','pointerleave'])b.addEventListener(t,()=>{on=false;show(null)})}
const dm=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
function charts(){
 const a=$('#cv');if(a&&a.clientWidth&&a._w!==a.clientWidth){const W=a._w=a.clientWidth,d=works().slice(0,Math.max(5,Math.floor(W/52))).reverse(),mx=Math.max(1,...d.map(vol)),bw=Math.min(76,(W+8)/d.length),last=d.length-1;
  const show=k=>{k??=last;const w=d[k],p=works().find(x=>x.start<w.start&&x.routine&&x.routine===w.routine&&!x.light),c=p?Math.round((vol(w)/vol(p)-1)*100):null;$('#vl').textContent=`${w.name}, ${day(w.start)}`;setOdo($('#vn'),num(vol(w),0));$('#vd').textContent=c===null?'':`${c>=0?'Up':'Down'} ${Math.abs(c)}%`;a.querySelectorAll('rect').forEach((r,i)=>r.setAttribute('fill-opacity',i===k?1:.34))};
  a.innerHTML=d.map((w,i)=>{const h=Math.max(6,vol(w)/mx*140),x=i*bw;return `<rect style="--k:${i}" x="${x}" y="${144-h}" width="${bw-8}" height="${h}" rx="12" fill="#fff"/><text x="${x+(bw-8)/2}" y="163" text-anchor="middle">${bw>46?dm(w.start):new Date(w.start).getDate()}</text>`}).join('');
  if(!a._on){a._on=true;a.classList.add('draw');scrub(a,d.length,()=>d.map((_,i)=>i*bw+(bw-8)/2),k=>show(k))}show(null)}
 $$('svg[data-ex]').forEach(e=>line(e,hist(e.dataset.ex).slice(-20).map(h=>[h.t,h[metric]])));
 const bw=$('#cw');if(bw)line(bw,weights().slice(-40).map(o=>[o.t,o.kg]))}
/* smooth curve that never overshoots its points */
function curve(p){const n=p.length;if(n<3)return p.map(([x,y],i)=>(i?'L':'M')+x+','+y).join('');
 const s=[];for(let i=0;i<n-1;i++)s.push((p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]||1));const m=p.map((_,i)=>i===0?s[0]:i===n-1?s[n-2]:s[i-1]*s[i]<=0?0:2*s[i-1]*s[i]/(s[i-1]+s[i]));
 return p.map(([x,y],i)=>{if(!i)return `M${x},${y}`;const [a,b]=p[i-1],h=(x-a)/3;return `C${a+h},${b+m[i-1]*h} ${x-h},${y-m[i]*h} ${x},${y}`}).join('')}
let gid=0;
function line(b,d){const W=b.clientWidth;if(!W||!d.length||b._w===W)return;b._w=W;
 const v=d.map(p=>p[1]),hi=Math.max(...v),lo=Math.min(...v),gap=(hi-lo)*.25||hi*.1||1,t0=d[0][0],tw=d.at(-1)[0]-t0||1,id='g'+gid++;
 const X=i=>d.length<2?W/2:30+(d[i][0]-t0)/tw*(W-60),Y=k=>165-(k-lo+gap)/(hi-lo+2*gap)*130,pts=v.map((k,i)=>[X(i),Y(k)]);
 const lab=d.length<2?[0]:[...new Set([0,v.indexOf(hi),d.length-1])].filter((i,n,s)=>n===s.length-1||s.slice(n+1).every(j=>Math.abs(X(j)-X(i))>56));
 const text=i=>`<text class="v" x="${X(i)}" y="${Y(v[i])-13}" text-anchor="middle">${num(v[i])} kg</text><text x="${X(i)}" y="192" text-anchor="middle">${dm(d[i][0])}</text>`;
 b.innerHTML=`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--blue)" stop-opacity=".3"/><stop offset="1" stop-color="var(--blue)" stop-opacity="0"/></linearGradient></defs><line x1="0" x2="${W}" y1="172" y2="172" stroke="var(--line)"/>${d.length>1?`<path class="ar" d="${curve(pts)}L${X(d.length-1)},172L${X(0)},172Z" fill="url(#${id})"/><path class="ln" pathLength="1" d="${curve(pts)}" fill="none" stroke="var(--blue)" stroke-width="3" stroke-linecap="round"/>`:''}${pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${d.length>12?3:4.5}" fill="var(--blue)" stroke="var(--card)" stroke-width="2"/>`).join('')}<g class="at">${lab.map(text).join('')}</g>`;
 const g=b.querySelector('.at'),rest=g.innerHTML;
 if(!b._on){b._on=true;b.classList.add('draw');if(d.length>1)scrub(b,d.length,()=>pts.map(p=>p[0]),k=>{if(k===null){g.innerHTML=rest;return}const x=Math.min(W-62,Math.max(62,X(k)));
  g.innerHTML=`<line x1="${X(k)}" x2="${X(k)}" y1="34" y2="172" stroke="var(--dim)" stroke-dasharray="3 4"/><circle cx="${X(k)}" cy="${Y(v[k])}" r="8" fill="var(--blue)" stroke="var(--card)" stroke-width="3"/><rect x="${x-62}" y="2" width="124" height="28" rx="14" fill="var(--ink)" style="animation:none"/><text class="inv" x="${x}" y="21" text-anchor="middle">${num(v[k])} kg, ${dm(d[k][0])}</text>`})}}
const ro=new ResizeObserver(charts);ro.observe(view);

/* ---------- routines ---------- */
S.routines=()=>`<div class="row top"><h1 class="grow">Routines</h1><button class="main" data-a="newroutine">New</button></div><p class="dim" style="margin-top:6px">Today suggests them in this order. Need ideas? <button class="text tap" data-a="tab" data-v="library">Browse ${PROGRAMS.length} programmes</button>.</p>${routines().map((r,i)=>{const l=works().find(y=>y.routine===r.id);return `<div class="card" style="margin-top:14px">${ban(r.items,`<h2 style="font-size:26px;color:#fff">${esc(r.name)}</h2><span class="lo small">${count(r.items.length)}, ${r.items.reduce((a,x)=>a+x.n,0)} sets · ${l?`last done ${ago(l.start)}`:'not done yet'}</span>`)}<div class="row" style="margin-top:14px;align-items:flex-start">${pile(r.items.map(x=>ex(x.ex)))}<p class="small dim grow">${r.items.map(x=>esc(ex(x.ex).name)).join(', ')}</p><span style="width:56px;flex:none">${bodyMap(plan(r))}</span></div><div class="row" style="margin-top:14px"><button class="main grow" data-a="start" data-v="${esc(r.id)}">Start</button><button class="grow" data-a="editr" data-v="${esc(r.id)}">Edit</button><button class="ico" style="background:var(--up)" data-a="rup" data-v="${esc(r.id)}" ${i?'':'disabled'} aria-label="Move ${esc(r.name)} up">${ico('up')}</button></div></div>`}).join('')}`;
S.edit=()=>edit?`<div class="row top"><button class="text" data-a="canceledit">Cancel</button><span class="grow"></span><button class="main" data-a="saver">Save routine</button></div>
 <label for="rname" style="margin-top:12px">Name<input id="rname" maxlength="40" value="${esc(edit.name)}"></label><p class="small dim" style="margin-top:10px">Reach the top of a rep range and the app gives you a heavier weight next time.</p>${edit.items.map((x,i)=>`<div class="card" style="margin-top:10px"><div class="row"><span style="--sil:var(--card)">${pic(ex(x.ex))}</span><h3 class="grow">${esc(ex(x.ex).name)}</h3><button class="ico" data-a="eup" data-i="${i}" ${i?'':'disabled'} aria-label="Move up">${ico('up')}</button><button class="ico" data-a="edel" data-i="${i}" aria-label="Remove ${esc(ex(x.ex).name)}">${ico('x')}</button></div><div class="row" style="margin-top:8px"><label class="grow">Sets<input id="en${i}" data-e="n" data-i="${i}" inputmode="numeric" value="${x.n}"></label><label class="grow">Reps from<input id="er${i}" data-e="r" data-i="${i}" inputmode="numeric" value="${x.r}"></label><label class="grow">to<input id="eh${i}" data-e="hi" data-i="${i}" inputmode="numeric" value="${top(x)}"></label></div>${i<edit.items.length-1?`<button class="text" style="margin-top:6px" data-a="ess" data-i="${i}">${x.ss?'Undo superset with the next one':'Superset with the next one'}</button>`:''}</div>`).join('')}
 <button class="wide" style="margin-top:16px" data-a="eadd">Add exercises</button>${edit.isNew?'':`<button class="text" style="margin-top:12px" data-a="delr">Delete routine</button>`}`:(tab='routines',S.routines());

function look(){document.body.classList.remove('dark','light');const l=prefs().look;if(l==='dark'||l==='light')document.body.classList.add(l)}
const TABS=[['today','Today'],['history','History'],['progress','Progress'],['chat','Chat'],['routines','Routines'],['library','Library']];
function drawNav(){const nav=$('#nav');nav.hidden=tab==='session'||tab==='auth';
 if(!nav.lastElementChild)nav.innerHTML=`<button class="resume" data-a="tab" data-v="session"></button><div>${TABS.map(([k,t])=>`<button data-a="tab" data-v="${k}">${ico(k)}${t}</button>`).join('')}</div>`;
 const at=tab==='edit'?'routines':tab==='cool'?'history':tab,b=nav.firstElementChild;b.hidden=!active||tab==='today';if(active)b.innerHTML=`${ico('play')}<span>Back to ${esc(active.name)}</span>`;
 nav.lastElementChild.style.setProperty('--i',Math.max(0,TABS.findIndex(o=>o[0]===at)));
 nav.querySelectorAll('div button').forEach(e=>e.dataset.v===at?e.setAttribute('aria-current','page'):e.removeAttribute('aria-current'));document.documentElement.style.setProperty('--navh',(nav.hidden?0:nav.offsetHeight)+'px')}
function draw(){
 const y=scrollY;look();view.classList.remove('enter');view.innerHTML=(S[tab]||S.today)();
 if(enter){void view.offsetWidth;view.classList.add('enter');enter=false}
 drawNav();slide();charts();if(tab==='session')liveBits();drawDock();tick();scrollTo(0,y)}
function go(t){tab=t;enter=true;pad=null;if(t!=='history'&&t!=='cool'){openId=null;fresh=false}if(t!=='library')exId=null;if(t!=='edit')try{history.replaceState(null,'','#'+t)}catch{}draw();scrollTo(0,0)}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(S[h]&&h!==tab&&h!=='edit')go(h)});
let nt;function note(t){const n=$('#note');n.textContent=t;n.style.display='none';void n.offsetWidth;n.style.display='block';n.classList.toggle('hi',tab==='session');clearTimeout(nt);nt=setTimeout(()=>n.style.display='none',2400)}

/* ---------- sheets ---------- */
function sheet(title,html){dlg.innerHTML=`<div class="dt row"><h2 class="grow">${esc(title)}</h2><button class="ico" data-a="shut" aria-label="Close">${ico('x')}</button></div><div class="in">${html}</div>`;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.style.translate='';slide()}
let yes=null,onPick=null,picked=[],multi=false;
function ask(title,text,btn,fn){yes=fn;sheet(title,`<div class="stack"><p>${esc(text)}</p><button class="main" data-a="yes">${esc(btn)}</button><button data-a="shut">Cancel</button></div>`)}
function pick(fn,many=true){onPick=fn;picked=[];multi=many;sheet(many?'Add exercises':'Pick an exercise',`<div class="stack"><input id="q" type="search" placeholder="Search" aria-label="Search exercises" autocomplete="off"><div class="pair"><select id="qm" aria-label="Muscle"><option value="">All muscles</option>${opts(MUSCLES)}</select><select id="qe" aria-label="Equipment"><option value="">All equipment</option>${opts(EQUIP)}</select></div><div id="ql"></div><button data-a="custom">Make a new exercise</button><div class="foot" id="pf" hidden><button class="main wide" data-a="addpicked"></button></div></div>`);qlist()}
const xrow=(x,a,extra='')=>`<button class="item pickrow" data-a="${a}" data-v="${esc(x.id)}" ${extra}>${pic(x)}<span class="grow"><h3>${esc(x.name)}</h3><span class="dim small">${EQUIP[x.eq]}, ${x.p.map(k=>(MUSCLES[k]||'').toLowerCase()).join(', ')}</span></span></button>`;
function qlist(){const q=$('#q').value.trim().toLowerCase(),m=$('#qm').value,e=$('#qe').value,l=allEx().filter(x=>(!q||q.split(/\s+/).every(t=>(x.name+' '+EQUIP[x.eq]).toLowerCase().includes(t)))&&(!m||x.p.includes(m))&&(!e||x.eq===e));
 const seen=[...new Set(works().flatMap(w=>w.items.map(i=>i.ex)))],a=l.filter(x=>seen.includes(x.id)).sort((x,y)=>seen.indexOf(x.id)-seen.indexOf(y.id)),b=l.filter(x=>!seen.includes(x.id));
 const r=x=>xrow(x,'pick',`aria-pressed="${picked.includes(x.id)}"`);
 $('#ql').innerHTML=(a.length?`<h3 class="dim">You've done</h3>${a.map(r).join('')}`:'')+(b.length?`<h3 class="dim" style="margin-top:14px">${a.length?'Everything else':'All exercises'}</h3>${b.map(r).join('')}`:'')||'<p class="dim">No match. You can make it below.</p>'}
const opts=o=>Object.entries(o).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
/* sets already logged stay; the new exercise takes the ones still to do */
function swapIn(i,id){const o=active.items[i],done=o.sets.filter(s=>s.done),n=Math.max(1,o.sets.filter(s=>!s.done&&!s.warm).length),it=newItem(id,n,o.r,top(o),o.ss);
 if(done.length){o.sets=done;delete o.ss;active.items.splice(i+1,0,it);sel=[i+1,0]}else{active.items[i]=it;sel=[i,0]}
 pad=null;if(timer)timer.set=null;change()}

/* workout builder */
let plan2=null;
function runBuild(){const p=prefs(),o=plan2,w=works(),week=muscleSets(w.filter(x=>x.start>Date.now()-7*864e5).flatMap(x=>x.items),ex);
 o.list=build({all:allEx(),rec:recovery(w,ex),week,goal:p.goal,known:new Set(w.flatMap(x=>x.items.map(i=>i.ex))),focus:o.focus,count:Math.max(3,Math.round(o.mins/9)),skipEq:p.skipEq,seed:o.seed});
 const chip=(a,v,t,on)=>`<button data-a="${a}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
 sheet('Build me a workout',`<div class="stack"><div class="pills">${[['auto','Most rested'],['push','Push'],['pull','Pull'],['legs','Legs'],['upper','Upper'],['full','Full body']].map(([v,t])=>chip('bfocus',v,t,o.focus===v)).join('')}</div><div class="pills">${[30,45,60,75].map(v=>chip('bmins',v,v+' min',o.mins===v)).join('')}</div><h3>Equipment you have</h3><div class="pills">${Object.entries(EQUIP).filter(([k])=>k!=='other').map(([k,t])=>chip('bgear',k,t,!p.skipEq.includes(k))).join('')}</div>
 ${o.list.length?`<div class="row"><div class="grow"><h3>${count(o.list.length)}, 3 sets each</h3><p class="small dim">${o.focus==='auto'?'Rested muscles that are short on sets this week, leaning on exercises you know.':'Picked for this focus, leaning on exercises you know.'}</p></div><div style="width:130px;--sil:var(--card)">${bodyMap(levels(muscleSets(o.list.map(x=>({ex:x.id,sets:[{r:1},{r:1},{r:1}]})),ex)))}</div></div><div>${o.list.map(x=>`<div class="item">${pic(x)}<span class="grow"><h3>${esc(x.name)}</h3><span class="dim small">${EQUIP[x.eq]}</span></span></div>`).join('')}</div><div class="foot stack"><button class="main" data-a="bstart">Start this workout</button><div class="pair"><button data-a="bshuffle">Try another mix</button><button data-a="bsave">Save as routine</button></div></div>`:'<p>Nothing fits. Most muscles may still be tired, or too much equipment is switched off.</p>'}</div>`)}
const builtItems=()=>plan2.list.map(x=>{const known=routines().flatMap(r=>r.items).find(i=>i.ex===x.id);return {ex:x.id,n:3,r:known?.r||8,hi:known?top(known):12}});
const builtName=()=>({auto:'Built for you',push:'Push',pull:'Pull',legs:'Legs',upper:'Upper body',full:'Full body'})[plan2.focus];

/* ---------- library, exercise pages, programmes, cool-down ---------- */
let libQ='',libM='',libE='',libK='s',libN=60,libG='',exId=null,exTab='about',coolFor=null,coolDone={},holdT=null;
const cap1=s=>s?s[0].toUpperCase()+s.slice(1):'';
const META=x=>[EQUIP[x.eq],x.k==='st'?'Stretch':x.mech==='compound'?'Compound':x.mech==='isolation'?'Isolation':'',x.k==='st'?'':cap1(x.force),cap1(x.lvl)].filter(Boolean);
const ytq=x=>`https://www.youtube.com/results?search_query=${encodeURIComponent('how to do '+x.name+(x.k==='st'?' stretch':' proper form'))}`;
const ytLink=id=>`https://www.youtube.com/watch?v=${esc(id)}`;
const yt=x=>YTV[x.id]?`<div class="ytwrap" data-yt="${esc(YTV[x.id][0])}" data-name="${esc(x.name)}"><iframe class="yt" src="https://www.youtube-nocookie.com/embed/${esc(YTV[x.id][0])}?rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="How to do ${esc(x.name)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><p class="small dim" style="margin-top:8px">Coaching video by ${esc(YTV[x.id][1])} on YouTube. <a href="${ytLink(YTV[x.id][0])}" target="_blank" rel="noopener">Open in YouTube</a> · <a href="${ytq(x)}" target="_blank" rel="noopener">More videos</a></p>`:`<a class="btn" style="display:flex;gap:8px;justify-content:center" target="_blank" rel="noopener" href="${ytq(x)}">${ico('video')}Watch how-to videos</a>`;
/* if YouTube refuses to play inside the app (no referrer in a Home Screen app, embedding off, region block), swap the player for a card that opens the YouTube app */
const ytFail=w=>{if(!w.isConnected||w.dataset.failed)return;w.dataset.failed=1;const id=w.dataset.yt;w.innerHTML=`<a class="ytfail" href="${ytLink(id)}" target="_blank" rel="noopener" style="background-image:url(https://i.ytimg.com/vi/${esc(id)}/hqdefault.jpg)"><span class="pv big">${ico('play')}</span><span class="lbl">This one only plays in the YouTube app. Tap to open it.</span></a>`};
let ytApi=null;const ytReady=()=>ytApi??=new Promise(res=>{if(window.YT?.Player)return res();const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{prev?.();res()};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>res();document.head.appendChild(s)});
function mountYt(w){if(w.dataset.on)return;w.dataset.on=1;const f=w.querySelector('iframe');if(!f)return;ytReady().then(()=>{if(!window.YT?.Player||!w.isConnected)return;try{new YT.Player(f,{events:{onError:()=>ytFail(w)}})}catch{}})}
new MutationObserver(()=>$$('.ytwrap:not([data-on])').forEach(mountYt)).observe(document.body,{childList:true,subtree:true});
const coolFor1=k=>(COOL[k]||[]).map(id=>LIB[id]).filter(Boolean);
/* the stretches for a workout: one or two for each of the muscles it worked most */
function coolList(w){const ms=muscleSets(w.items,ex),keys=Object.entries(ms).filter(([,n])=>n>=1).sort((a,b)=>b[1]-a[1]).map(([k])=>k),out=[],used=new Set();
 for(const k of keys){const l=coolFor1(k).filter(x=>!used.has(x.id));if(l[0]){used.add(l[0].id);out.push({x:l[0],k})}if(out.length>=6)break}
 if(out.length<4)for(const k of keys){const l=coolFor1(k).filter(x=>!used.has(x.id));if(l[0]){used.add(l[0].id);out.push({x:l[0],k})}if(out.length>=5)break}
 return out}
const libRows=()=>{const q=libQ.toLowerCase(),all=libK==='st'?stretches():allEx(),seen=new Set(works().flatMap(w=>w.items.map(i=>i.ex)));
 const l=all.filter(x=>(!q||q.split(/\s+/).every(t=>(x.name+' '+EQUIP[x.eq]+' '+x.p.map(k=>MUSCLES[k]).join(' ')).toLowerCase().includes(t)))&&(!libM||x.p.includes(libM)||(libK==='st'&&(COOL[libM]||[]).includes(x.id)))&&(!libE||x.eq===libE));
 l.sort((a,b)=>(seen.has(b.id)-seen.has(a.id))||(!!b.img-!!a.img)||a.name.localeCompare(b.name));
 return `<p class="dim small" style="margin:12px 0 2px">${l.length} ${libK==='st'?'stretches':'exercises'}${seen.size&&libK==='s'?', the ones you have done first':''}</p>${l.slice(0,libN).map(x=>`<button class="xr" data-a="openex" data-v="${esc(x.id)}">${pic(x)}<span class="grow"><h3>${esc(x.name)}</h3><span class="dim small">${esc(META(x)[0])} · ${x.p.map(k=>MUSCLES[k]).join(', ')}</span></span>${ico('fwd')}</button>`).join('')}${l.length>libN?`<button class="wide" style="margin:10px 0" data-a="libmore">Show ${Math.min(60,l.length-libN)} more</button>`:''}${l.length?'':'<p class="dim" style="padding:12px 0">Nothing matches.</p>'}`};
S.library=()=>{if(exId)return exScreen(ex(exId));
 const chip=(a,v,t,on)=>`<button data-a="${a}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
 return `<div class="row top"><div class="grow"><p class="dim">${Object.keys(LIB).length} exercises and stretches, with photos and steps</p><h1>Library</h1></div></div>
 ${libQ||libM||libE?'':progShelves()}
 <section style="margin-top:22px"><div class="seg" style="--n:2;--i:${libK==='st'?1:0}"><button data-a="libk" data-v="s" aria-pressed="${libK==='s'}">Exercises</button><button data-a="libk" data-v="st" aria-pressed="${libK==='st'}">Stretches</button></div>
 <input id="lq" type="search" placeholder="Search by name or muscle" aria-label="Search the library" autocomplete="off" value="${esc(libQ)}" style="margin-top:12px">
 <div class="pills" style="margin-top:10px">${chip('libm','','All muscles',!libM)}${Object.entries(MUSCLES).map(([k,v])=>chip('libm',k,v,libM===k)).join('')}</div>
 ${libK==='st'?'':`<div class="pills" style="margin-top:8px">${chip('libe','','Any equipment',!libE)}${Object.entries(EQUIP).map(([k,v])=>chip('libe',k,v,libE===k)).join('')}</div>`}
 <div class="card" style="margin-top:14px;padding:4px 16px" id="ll">${libRows()}</div></section>`};
/* one exercise: photo, muscles, how to do it, your history, charts and records */
function exBody(x,inSheet){const b=best(x.id),h=hist(x.id),lv={};x.s.forEach(m=>lv[m]=.35);x.p.forEach(m=>lv[m]=1);
 const tabs=seg('extab',[['about','About'],['history','History'],['charts','Charts'],['records','Records']],exTab);
 const steps=x.steps?.length?`<h3 style="margin-top:18px">How to do it</h3><ol class="steps" style="margin-top:6px">${x.steps.map(s=>`<li><span>${esc(s)}</span></li>`).join('')}</ol>`:`<p class="dim" style="margin-top:14px">No written steps for this one yet. The video search below will show you.</p>`;
 const after=x.k==='st'?'':(()=>{const l=[...new Set(x.p.flatMap(k=>coolFor1(k)))].slice(0,3);return l.length?`<h3 style="margin-top:20px">Stretch afterwards</h3><div style="margin-top:4px">${l.map(y=>`<button class="xr" data-a="openex" data-v="${esc(y.id)}">${pic(y)}<span class="grow"><h3>${esc(y.name)}</h3><span class="dim small">Hold ${HOLD} s a side, twice</span></span>${ico('fwd')}</button>`).join('')}</div>`:''})();
 const about=`<div class="row" style="margin-top:16px;align-items:flex-start"><div style="width:120px;flex:none;--sil:var(--card)">${bodyMap(lv)}</div><div class="grow"><p><b>${x.k==='st'?'Stretches':'Works'}:</b> ${x.p.map(k=>MUSCLES[k]).join(', ')||'–'}</p>${x.s.length?`<p class="dim" style="margin-top:4px">Also: ${x.s.map(k=>MUSCLES[k]).join(', ')}</p>`:''}${x.k==='st'?`<p style="margin-top:8px">Ease in until you feel a stretch, not pain. Hold ${HOLD} s, breathe out, then swap sides. Twice each.</p>`:xnote(x.id).note?`<p style="margin-top:8px;color:var(--blue)">${esc(xnote(x.id).note)}</p>`:''}</div></div>${steps}<div style="margin-top:16px">${yt(x)}</div><p class="small dim" style="margin-top:8px">${VID[x.id]?'Want a longer breakdown? This opens':'Opens'} YouTube with a search for this ${x.k==='st'?'stretch':'exercise'}, so you can pick a coach you like.</p>${after}`;
 const history=h.length?`<div style="margin-top:8px">${[...h].reverse().slice(0,30).map(o=>`<div class="xr" style="display:block"><div class="row"><b class="grow">${day(o.t)}</b><span class="dim small">${num(o.vol,0)} kg</span></div><div class="chips" style="margin-top:6px">${o.sets.map(s=>`<span>${kgs(s.kg)} × ${s.r}</span>`).join('')}</div></div>`).join('')}</div>`:'<p class="dim" style="margin-top:14px">You have not logged this one yet.</p>';
 const charts=`<div style="margin-top:14px">${segMetric()}</div>${exBlock(x.id)}`;
 const mr=Math.max(0,...h.flatMap(o=>o.sets.map(s=>s.r)));
 const recs=b?`<div class="tiles" style="margin-top:14px"><div><b>${kgs(b.kg)} kg</b><span>Heaviest weight</span></div><div><b>${num(b.rm)} kg</b><span>Best est. 1RM</span></div><div><b>${num(b.vol,0)} kg</b><span>Best set volume</span></div><div><b>${mr}</b><span>Most reps in a set</span></div></div><p class="small dim" style="margin-top:10px">${h.length} session${h.length===1?'':'s'}, ${h.reduce((a,o)=>a+o.sets.length,0)} sets logged.</p>`:'<p class="dim" style="margin-top:14px">Records appear once you log a set.</p>';
 return `${x.k==='st'?'':tabs}${x.k==='st'?about:{about,history,charts,records:recs}[exTab]}`}
function exScreen(x){return `<div class="exhero"><div class="bar"><button class="ico disc" data-a="closeex" aria-label="Back to the library">${ico('back')}</button><span class="grow"></span>${active&&x.k!=='st'?`<button class="main" data-a="addthis" data-v="${esc(x.id)}">Add to workout</button>`:''}</div>${x.img||VID[x.id]?vid(x,'wide',true):`<div style="position:absolute;inset:0;display:grid;place-items:center;background:var(--soft);--sil:var(--soft)">${x.p?.length?fig(x):''}</div>`}<div class="cap"><h1>${esc(x.name)}</h1><div class="meta" style="margin-top:8px">${META(x).map(t=>`<span>${esc(t)}</span>`).join('')}</div></div></div>${vcap(x)}
 ${exBody(x)}`}
S.cool=()=>{const w=works().find(x=>x.id===coolFor)||active;if(!w){tab='today';return S.today()}
 const l=coolList(w),mins=Math.max(2,Math.round(l.length*2*2*HOLD/60));
 return `<div class="row top"><div class="grow"><p class="dim">${fresh?'Workout saved':esc(w.name)}</p><h1>Cool down</h1></div><button class="main" data-a="cooldone">${fresh?'Done':'Back'}</button></div>
 <p style="margin-top:10px">${l.length?`${l.length} stretches for the muscles you just worked, about ${mins} minutes. Hold each for ${HOLD} seconds a side and breathe out into it.`:'Nothing to stretch here.'}</p>
 <div class="cool">${l.map(({x,k},i)=>`<div class="card" id="cool-${i}">${ban([{ex:x.id}],`<span class="lo small">For your ${MUSCLES[k].toLowerCase()}</span><h2 style="color:#fff">${esc(x.name)}</h2>`)}
  <div class="pair" style="margin-top:14px"><button class="hold ${coolDone[x.id]?'did':''}" data-a="hold" data-v="${esc(x.id)}" data-i="${i}">${coolDone[x.id]?ico('check')+'Done':ico('clock')+'Hold '+HOLD+' s'}</button><button data-a="openex" data-v="${esc(x.id)}">How to</button></div>
  <details class="how"><summary>Steps</summary><ol class="steps">${(x.steps||[]).map(s=>`<li><span>${esc(s)}</span></li>`).join('')}</ol>${yt(x)}</details></div>`).join('')}</div>
 <p class="small dim" style="margin-top:16px">Static holds of 10 to 30 seconds after training, a few times a week, are what the ACSM guidelines suggest. Skip anything that hurts.</p>`};
const pcard=p=>`<button class="pcard" data-a="prog" data-v="${p.id}">${ban(p.rounds[0][1].map(i=>({ex:i[0]})),`<h3 style="color:#fff;font-size:19px">${esc(p.name)}</h3><span class="lo small" style="display:block;margin-top:6px">${esc(p.level)}</span>`)}<div class="pb"><span class="small dim">${esc(p.days)}</span></div></button>`;
function progShelves(){const pills=`<div class="pills" style="margin-top:12px"><button data-a="libg" data-v="" aria-pressed="${!libG}">All</button>${Object.entries(GOALS).map(([k,t])=>`<button data-a="libg" data-v="${k}" aria-pressed="${libG===k}">${t}</button>`).join('')}</div>`;
 if(libG){const l=PROGRAMS.filter(p=>p.goal===libG);return `<section style="margin-top:18px"><div class="row"><h2 class="grow">${esc(GOALS[libG])}</h2><span class="dim small">${l.length} programme${l.length===1?'':'s'}</span></div>${pills}<div class="stack" style="margin-top:14px">${l.map(p=>`<button class="card plist" data-a="prog" data-v="${p.id}">${ban(p.rounds[0][1].map(i=>({ex:i[0]})),`<h3 style="color:#fff;font-size:21px">${esc(p.name)}</h3><span class="lo small">${esc(p.days)} · ${esc(p.level)}</span>`)}<p class="small" style="margin-top:12px">${esc(p.who)}</p><p class="small dim" style="margin-top:4px">${p.rounds.length} session${p.rounds.length===1?'':'s'}: ${p.rounds.map(r=>esc(r[0])).join(', ')}</p></button>`).join('')}</div></section>`}
 return `<section style="margin-top:18px"><h2>Programmes</h2><p class="dim small" style="margin-top:4px">${PROGRAMS.length} plans, built on the research</p>${pills}${Object.entries(GOALS).map(([k,t])=>{const l=PROGRAMS.filter(p=>p.goal===k);return l.length?`<div class="row" style="margin-top:18px"><h3 class="grow">${t}</h3><button class="text" style="min-height:0;padding:0" data-a="libg" data-v="${k}">See all ${l.length}</button></div><div class="pcards" style="margin-top:10px">${l.map(pcard).join('')}</div>`:''}).join('')}</section>`}
function progSheet(p){const n=p.rounds.reduce((a,[,l])=>a+l.length,0);
 sheet(p.name,`<div class="stack"><p class="dim">${esc(p.days)} · ${esc(p.level)}</p><p>${esc(p.blurb)}</p><p class="small dim">Good if: ${esc(p.who)}</p>
 ${p.rounds.map(([name,l])=>`<div><div class="row"><h3 class="grow">${esc(name)} <span class="dim" style="font-weight:400">· ${l.reduce((a,i)=>a+i[1],0)} sets</span></h3><button class="text" style="min-height:36px" data-a="useday" data-v="${p.id}:${p.rounds.findIndex(r=>r[0]===name)}">Add this one</button></div><div style="margin-top:4px">${l.map(([id,n,r,hi])=>{const x=ex(id);return `<button class="xr" data-a="openex" data-v="${esc(id)}">${pic(x)}<span class="grow"><h3>${esc(x.name)}</h3><span class="dim small">${n} sets · ${r===hi?r:r+' to '+hi} reps</span></span>${ico('fwd')}</button>`}).join('')}</div></div>`).join('')}
 <div class="foot stack"><button class="main" data-a="useprog" data-v="${p.id}">Add these ${p.rounds.length} routines</button><p class="small dim" style="margin:0">They join your routines, nothing of yours is replaced. ${n} exercises in all.</p></div></div>`)}

/* ---------- coach: reads each person's log and says what to do next ---------- */
const WEEK=7*864e5;
function coach(){const w=works(),out=[],p=prefs(),now=Date.now();if(!w.length)return out;
 const byEx={};for(const x of w)for(const i of x.items){const g=i.sets.filter(good);if(g.length)(byEx[i.ex]??=[]).push({t:x.start,hi:top(i),sets:g})}
 const stuck=[];
 for(const [id,l] of Object.entries(byEx)){const x=ex(id),last=l[0];if(l.length<2||now-last.t>3*WEEK)continue;
  const topw=s=>Math.max(...s.map(o=>o.kg)),repsAt=s=>s.filter(o=>o.kg===topw(s)).reduce((a,o)=>a+o.r,0);
  const hitAll=last.sets.every(s=>s.r>=last.hi)&&!last.sets.some(s=>s.e==='hard');
  const prev=l[1],same=prev&&topw(prev.sets)===topw(last.sets)&&prev.sets.every(s=>s.r>=prev.hi);
  if(hitAll&&(same||last.sets.every(s=>s.e==='easy'))){const step=STEP[x.eq]||2.5;out.push({k:'up',ex:id,title:`Go heavier on ${x.name}`,body:`You hit ${last.hi} reps on every set${same?' two sessions running':' and it felt easy'}. Load ${kgs(topw(last.sets)+step)} kg next time.`});continue}
  if(l.length>=3){const a=l.slice(0,3);if(a.every(o=>topw(o.sets)===topw(a[0].sets))&&repsAt(a[0].sets)<=repsAt(a[2].sets)){stuck.push(id);const alt=alternatives(x,allEx(),new Set([id]))[0];
   out.push({k:'stuck',ex:id,title:`${x.name} has stalled`,body:`Same weight and no more reps for 3 sessions. Drop to ${kgs(topw(a[0].sets)*.9)} kg and build back up, ${alt?`or swap in ${alt.name} for a few weeks`:'or change the grip or tempo'}.`})}}}
 /* routine age */
 const r=routines(),first=r.map(x=>({r:x,t:w.filter(y=>y.routine===x.id).at(-1)?.start})).filter(o=>o.t),age=first.length?Math.max(...first.map(o=>now-o.t)):0,weeks=Math.floor(age/WEEK);
 if(weeks>=12||(weeks>=8&&stuck.length>=2)){const pr=PROGRAMS.find(x=>x.id!==(r.length>=3?'ppl':'fb'))||PROGRAMS[0];out.push({k:'switch',title:'Time for a new routine',body:`${weeks} weeks on the same plan${stuck.length?` and ${stuck.length} lifts stalled`:''}. Muscles stop adapting to the same stimulus. Try the ${pr.name} programme in the library for the next 8 weeks.`,prog:pr.id})}
 /* this week's volume */
 const mon=monday(now),ms=muscleSets(w.filter(x=>x.start>=mon).flatMap(x=>x.items),ex),dow=(new Date(now).getDay()+6)%7;
 const low=Object.keys(MUSCLES).filter(k=>(ms[k]||0)<p.goal*.5&&w.some(x=>x.items.some(i=>ex(i.ex).p.includes(k))));
 if(dow>=3&&low.length&&low.length<8)out.push({k:'volume',title:`Short on ${low.slice(0,3).map(k=>MUSCLES[k].toLowerCase()).join(', ')} this week`,body:`Each is under half your ${p.goal}-set goal with ${6-dow} day${6-dow===1?'':'s'} left. Add a few sets to your next session, or the builder will pick them.`});
 /* rest days */
 const gap=Math.floor((now-w[0].start)/864e5);
 if(gap>=4&&gap<30)out.push({k:'rest',title:`${gap} days since you trained`,body:'Strength holds for a week or two, but momentum does not. A short session today beats a perfect one next week.'});
 if(gap<=1&&w.filter(x=>now-x.start<WEEK).length>=6)out.push({k:'rest',title:'Six sessions this week',body:'Take a rest day. Muscle grows between sessions, and sleep does more for your numbers than a seventh workout.'});
 /* records */
 const recs=w.filter(x=>now-x.start<WEEK).flatMap(x=>records(x));
 if(recs.length)out.push({k:'pr',title:`${recs.length} record${recs.length>1?'s':''} this week`,body:recs.slice(0,3).map(o=>`${ex(o.ex).name} ${o.t}`).join(', ')+'. Keep the reps clean and the next one comes.'});
 const order={up:0,stuck:1,switch:2,volume:3,rest:4,pr:5};return out.sort((a,b)=>order[a.k]-order[b.k])}
const COACH_ICON={up:'up',stuck:'swap',switch:'spark',volume:'today',rest:'clock',pr:'cup'};
function coachCard(){const l=coach(),p=me();if(!works().length)return '';
 const top=l.slice(0,2);return `<section><div class="row"><h2 class="grow">Coach</h2><button class="text" data-a="review">Weekly review</button></div>
 <div class="card coach" style="margin-top:14px">${top.length?top.map(o=>`<button class="xr" data-a="${o.ex?'openex':o.prog?'prog':'review'}" data-v="${esc(o.ex||o.prog||'')}"><span class="ci ${o.k}">${ico(COACH_ICON[o.k])}</span><span class="grow"><h3>${esc(o.title)}</h3><span class="dim small">${esc(o.body)}</span></span></button>`).join(''):`<div class="xr"><span class="ci pr">${ico('check')}</span><span class="grow"><h3>On track, ${esc(p.name.split(' ')[0])}</h3><span class="dim small">Keep hitting your targets. The moment a lift is ready to go up, it shows here.</span></span></div>`}${l.length>2?`<button class="text" style="margin-top:4px" data-a="review">${l.length-2} more</button>`:''}</div></section>`}
function review(){const w=works(),now=Date.now(),mon=monday(now),last=weekBack(mon,1),tw=w.filter(x=>x.start>=mon),lw=w.filter(x=>x.start>=last&&x.start<mon),v=l=>l.reduce((a,x)=>a+vol(x),0),sets=l=>l.reduce((a,x)=>a+x.items.reduce((b,i)=>b+i.sets.filter(good).length,0),0),l=coach(),p=me();
 const d=(a,b)=>b?`${a>=b?'+':''}${Math.round((a/b-1)*100)}%`:'';
 sheet(`Weekly review, ${p.name.split(' ')[0]}`,`<div class="stack"><div class="tiles"><div><b>${tw.length}<small class="dim"> / ${lw.length}</small></b><span>workouts, this week / last</span></div><div><b>${tons(v(tw))}</b><span>lifted ${d(v(tw),v(lw))||'this week'}</span></div><div><b>${sets(tw)}</b><span>hard sets ${d(sets(tw),sets(lw))}</span></div><div><b>${streak()}</b><span>week streak</span></div></div>
 <h3>What to do next</h3><div>${l.length?l.map(o=>`<button class="xr" data-a="${o.ex?'openex':o.prog?'prog':'shut'}" data-v="${esc(o.ex||o.prog||'')}"><span class="ci ${o.k}">${ico(COACH_ICON[o.k])}</span><span class="grow"><h3>${esc(o.title)}</h3><span class="dim small">${esc(o.body)}</span></span></button>`).join(''):'<p class="dim">Nothing to change. Train, log, and check back on Monday.</p>'}</div>
 <p class="small dim">How the coach decides: a lift goes up when every set reaches the top of its rep range two sessions running, or feels easy. It is stalled after three sessions at the same weight with no extra reps. A plan is due a change after 8 weeks with two stalled lifts, or 12 weeks regardless. Weekly sets per muscle aim for your goal in Settings.</p></div>`)}
function whoSheet(){const l=SB.members(),meId=SB.me()?.id;sheet('The crew',`<div class="stack"><div id="crewlist">${l.map(p=>`<div class="xr" style="cursor:default">${ava({id:p.uid,name:p.name,hue:p.hue})}<span class="grow"><h3>${esc(p.name)}${p.uid===meId?' <span class="dim small">(you)</span>':''}</h3><span class="dim small" data-last="${esc(p.uid)}">${p.is_coach?'Coach · ':''}${cap1(p.level||'')}</span></span></div>`).join('')}</div><div class="pair"><button class="main" data-a="editwho">Edit my details</button><button data-a="signout">Sign out</button></div><p class="small dim">Everyone follows the coach's routines at their own weights. Each person keeps their own history, targets and coach tips. Invite code: ask ${esc(l.find(p=>p.is_coach)?.name||'the coach')}.</p></div>`);
 SB.crewLast().then(m=>{for(const [u,t] of Object.entries(m)){const e=dlg.querySelector(`[data-last="${CSS.escape(u)}"]`);if(e)e.textContent=(e.textContent?e.textContent+' · ':'')+'Trained '+ago(t)}}).catch(()=>{})}
function whoForm(p){sheet(p?'Edit '+p.name:'New person',`<div class="stack"><label>Name<input id="wn" maxlength="30" value="${esc(p?.name||'')}" autocomplete="off"></label><label>Training experience<select id="wl">${[['beginner','New, under a year'],['intermediate','1 to 3 years'],['advanced','3 years or more']].map(([k,t])=>`<option value="${k}" ${(p?.level||'intermediate')===k?'selected':''}>${t}</option>`).join('')}</select></label><label>Colour<div class="pills" id="wc">${HUES.map(h=>`<button data-a="whohue" data-v="${h}" aria-pressed="${(p?hue(p):HUES[profiles().length%HUES.length])===h}" style="background:${h};width:44px;min-width:44px;padding:0;box-shadow:none" aria-label="Colour"></button>`).join('')}</div></label><button class="main" data-a="savewho" data-v="me">Save</button></div>`)}

/* ---------- videos: real clips, packed per muscle group, played from a blob so iPhone seeks work ---------- */
const packs={};
const packURL=g=>Promise.resolve(SB.MEDIA+'vid/'+g+'.mp4');
const vcap=x=>VID[x.id]?`<p class="cred">Video: ${esc(VBY[x.id]||'wger')} via <a href="https://wger.de" target="_blank" rel="noopener">wger.de</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></p>`:'';
const vid=(x,cls='',big=false)=>{const v=VID[x.id];if(!v)return pic(x,cls,big);
 return `<span class="ph vid ${cls}" data-g="${v[0]}" data-s="${v[1]}" data-e="${v[2]}">${x.img?`<img alt="" src="${SB.MEDIA}img/${esc(x.id)}.jpg">`:''}<video playsinline muted preload="none" aria-label="${esc(x.name)} demonstration"></video><i class="pv">${ico('play')}</i></span>`};
function mountVid(el){if(el.dataset.on)return;el.dataset.on=1;const v=el.querySelector('video'),s=+el.dataset.s,e=+el.dataset.e,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const tryPlay=()=>v.play().then(()=>{el.classList.add('live');el.classList.remove('wait')}).catch(()=>{el.classList.add('wait')});
 packURL(el.dataset.g).then(u=>{if(!u||!el.isConnected)return;v.src=u+'#t='+s+','+e;v.addEventListener('loadedmetadata',()=>{v.currentTime=s;if(!still)tryPlay();else el.classList.add('wait')},{once:true});
  v.addEventListener('timeupdate',()=>{if(v.currentTime>=e-.05||v.currentTime<s-.5)v.currentTime=s});v.addEventListener('pause',()=>{if(el.isConnected&&!v.ended&&document.visibilityState==='visible'&&el.classList.contains('live')&&!still)v.play().catch(()=>{})});v.addEventListener('ended',()=>{v.currentTime=s;v.play().catch(()=>{})});v.addEventListener('error',()=>{el.classList.add('wait')});v.load()});
 el._play=tryPlay}
/* a tap anywhere is the user gesture iOS wants (Low Power Mode, Reduce Motion, data saver): start every clip that could not autoplay */
document.addEventListener('pointerdown',e=>{const hit=e.target.closest?.('.vid');$$('.vid[data-on]').forEach(el=>{const v=el.querySelector('video');if(v&&v.paused&&(el===hit||!el.classList.contains('live')))el._play?.()})},{passive:true,capture:true});
const vio='IntersectionObserver'in window?new IntersectionObserver(l=>l.forEach(o=>{if(o.isIntersecting)mountVid(o.target)}),{rootMargin:'120px'}):null;
new MutationObserver(()=>$$('.vid:not([data-on])').forEach(el=>vio?vio.observe(el):mountVid(el))).observe(document.body,{childList:true,subtree:true});

/* ---------- actions ---------- */
const item=()=>active.items[sel[0]];
const A={
 chatsend:()=>{const i=$('#chatin');chatText=i?i.value:'';chatPost(chatText)}, chatshare:()=>{const w=works()[0];if(!w)return;chatPost(`Finished ${w.name}: ${w.items.reduce((a,i)=>a+i.sets.filter(good).length,0)} sets, ${num(vol(w),0)} kg lifted${w.records?.length?', new record on '+ex(w.records[0].ex).name:''}.`)},
 tab:d=>go(d.v), start:d=>{const r=routines().find(r=>r.id===d.v);start(r.name,r.id,fromRoutine(r))}, empty:()=>{start('Workout',null,[])},
 open:d=>{openId=d.v;fresh=false;draw();scrollTo(0,0)}, close:()=>{openId=null;draw()}, finished:()=>go('today'), mon:d=>{month=Math.min(0,month+ +d.v);draw()},
 span:d=>{span=+d.v;draw()}, metric:d=>{metric=d.v;if(dlg.open)A.info();else draw()},
 lighton:()=>{savePrefs({light:monday(Date.now())});draw()}, lightoff:()=>{savePrefs({light:0,lightAsk:monday(Date.now())});draw()}, lightskip:()=>{savePrefs({lightAsk:monday(Date.now())});draw()},
 builder:()=>{plan2={focus:'auto',mins:60,seed:0};runBuild()}, bfocus:d=>{plan2.focus=d.v;runBuild()}, bmins:d=>{plan2.mins=+d.v;runBuild()}, bshuffle:()=>{plan2.seed++;runBuild()},
 bgear:d=>{const s=prefs().skipEq;savePrefs({skipEq:s.includes(d.v)?s.filter(x=>x!==d.v):[...s,d.v]});runBuild()},
 bstart:()=>{dlg.close();start(builtName(),null,builtItems().map(i=>newItem(i.ex,i.n,i.r,i.hi)))},
 bsave:()=>{edit={id:uid(),name:builtName(),order:Math.max(0,...routines().map(r=>r.order))+1,items:builtItems(),isNew:true};dlg.close();go('edit')},
 goex:d=>{const it=active.items[+d.i];sel=[+d.i,Math.max(0,open(it))];pad=null;change();scrollTo(0,0)},
 nextex:()=>{firstOpen();pad=null;change();scrollTo(0,0)},
 pad:d=>{sel[1]=item().sets[d.j].done?sel[1]:+d.j;pad={k:d.k,j:+d.j,buf:null};redraw()}, padx:()=>{pad=null;redraw()},
 padnext:()=>{pad={k:pad.k==='kg'?'r':'kg',j:pad.j,buf:null};redraw()}, key:d=>press(d.v),
 step:d=>{const s=item().sets[pad.j];s[pad.k]=Math.max(0,Math.round((s[pad.k]+ +d.v)*100)/100);pad.buf=null;valueChanged()},
 useaim:d=>{const s=item().sets[d.j];s.kg=s.t.kg;s.r=s.t.r;change()},
 tick:d=>{popped=null;const i=sel[0],j=+d.j,it=item(),s=it.sets[j];
  if(s.done){s.done=false;sel[1]=j;if(timer)timer.set=null;return change()}
  if(!s.r){pad={k:'r',j,buf:null};sel[1]=j;redraw();return note('Add your reps first.')}
  if(!s.kg&&!s.z&&ex(it.ex).eq!=='body'){s.z=true;pad={k:'kg',j,buf:null};sel[1]=j;redraw();return note('Add your weight, or tick again for none.')}
  s.done=true;pad=null;const pr=isPR(it.ex,s),[gs,ge]=group(i);let rest=true,moved=false;
  if(ge>gs){/* superset: go round the group, rest once it wraps */
   const order=[];for(let k=1;k<=ge-gs+1;k++)order.push(gs+(i-gs+k)%(ge-gs+1));
   const n=order.find(k=>open(active.items[k])>=0);if(n!==undefined){rest=n<=i;moved=n!==i;sel=[n,open(active.items[n])]}else{firstOpen();moved=true}}
  else{const n=it.sets.findIndex((x,k)=>k>j&&!x.done),f=n>=0?n:open(it);
   if(f>=0)sel=[i,f];else{const k=active.items.findIndex((x,m)=>m>i&&open(x)>=0);if(k>=0)sel=[k,open(active.items[k])];else firstOpen();moved=sel[0]!==i}}
  saveActive();if(!active.editing){if(rest)startRest([i,j],s.warm?Math.min(60,restFor(it.ex)):restFor(it.ex));else if(timer){timer=null;ls.set('timer',null)}}
  popped=moved?null:j;redraw();popped=null;if(moved)scrollTo(0,0);
  if(pr)note(`New record: ${ex(it.ex).name}, ${kgs(s.kg)} kg × ${s.r}`);else if(moved)note('Next: '+ex(item().ex).name)},
 feel:d=>{const s=d.j!==undefined?item().sets[d.j]:feelSet();if(!s)return;s.e=d.v;saveActive();$$('[data-a=feel]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===d.v)))},
 setmenu:d=>{const j=+d.j,s=item().sets[j],t=(k,n,on)=>`<button data-a="settype" data-j="${j}" data-v="${k}" aria-pressed="${on}">${n}</button>`;
  sheet('Set '+(j+1),`<div class="stack"><div class="seg" style="--n:3;--i:${s.warm?1:s.drop?2:0}">${t('work','Working',!s.warm&&!s.drop)}${t('warm','Warm-up',!!s.warm)}${t('drop','Drop set',!!s.drop)}</div>${s.done&&!s.warm?`<h3>How was it?</h3><div class="feel" style="margin:0">${feelHTML(s.e).replaceAll('data-a="feel"',`data-a="feel" data-j="${j}"`)}</div>`:''}<button data-a="delset" data-j="${j}">Remove set</button></div>`)},
 settype:d=>{const s=item().sets[d.j];delete s.warm;delete s.drop;if(d.v!=='work')s[d.v]=true;dlg.close();change()},
 delset:d=>{const it=item();it.sets.splice(+d.j,1);if(timer)timer.set=null;pad=null;if(!it.sets.length){active.items.splice(sel[0],1);firstOpen()}else sel[1]=Math.max(0,open(it));dlg.close();change()},
 addset:()=>{const it=item(),l=it.sets.at(-1);it.sets.push({kg:l?.kg||0,r:l?.r||it.r||10,done:false});sel[1]=Math.max(0,open(it));change()},
 warmup:()=>{const it=item();pad=null;if(timer)timer.set=null;
  if(it.sets.some(s=>s.warm&&!s.done))it.sets=it.sets.filter(s=>!s.warm||s.done);
  else{const f=it.sets.find(s=>!s.warm),w=warmups(ex(it.ex),f?.kg||0);if(!w.length)return note('Too light to need a warm-up ladder.');it.sets.unshift(...w);note(`${w.length} warm-up sets added.`)}
  if(!it.sets.length)it.sets.push({kg:0,r:it.r||10,done:false});sel[1]=Math.max(0,open(it));change()},
 exrest:()=>{const id=item().ex,R=[];for(let s=15;s<=360;s+=5)R.push(s);
  sheet('Rest for '+ex(id).name,`<div class="stack"><p class="amt" id="rv" style="text-align:center;font-size:64px"></p><div class="ruler"><div id="rl" role="slider" tabindex="0" aria-label="Rest time" aria-valuemin="15" aria-valuemax="360">${R.map(s=>`<i class="${s%30?'':'M'}">${s%60?'':`<span>${s/60}m</span>`}</i>`).join('')}</div></div><div class="pills">${[60,90,120,180].map(s=>`<button data-a="rulerto" data-v="${s}">${clock(s)}</button>`).join('')}</div><button class="main tall" data-a="setrest">Save</button></div>`);
  const l=$('#rl'),show=()=>{rulerV=Math.min(360,Math.max(15,15+5*Math.round(l.scrollLeft/14)));$('#rv').textContent=clock(rulerV);l.setAttribute('aria-valuenow',rulerV);l.setAttribute('aria-valuetext',clock(rulerV))};
  l.addEventListener('scroll',show,{passive:true});l.addEventListener('keydown',e=>{const k={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(k){e.preventDefault();A.rulerto({v:rulerV+k})}});A.rulerto({v:restFor(id)});show()},
 rulerto:d=>{const l=$('#rl');l.scrollLeft=(d.v-15)/5*14},
 setrest:()=>{saveNote(item().ex,{rest:rulerV});dlg.close();redraw()},
 exnote:()=>{const id=item().ex;sheet('Note on '+ex(id).name,`<div class="stack"><p class="dim">Shows every time you do this exercise. Good for seat height or grip.</p><textarea id="xn" rows="3" maxlength="500" aria-label="Note">${esc(xnote(id).note)}</textarea><button class="main" data-a="savenote">Save note</button></div>`)},
 savenote:()=>{saveNote(item().ex,{note:$('#xn').value.trim()});dlg.close();redraw()},
 info:d=>{const x=ex(d?.v||item().ex);infoId=x.id;sheet(x.name,`${x.img||VID[x.id]?`<div class="big" style="box-shadow:none">${vid(x,'wide',true)}</div>${vcap(x)}`:''}<div class="meta" style="margin-top:12px">${META(x).map(t=>`<span>${esc(t)}</span>`).join('')}</div>${exBody(x,true)}`);charts()},
 extab:d=>{exTab=d.v;if(dlg.open&&!exId)A.info({v:infoId});else draw()},
 openex:d=>{if(dlg.open&&active&&tab==='session'){dlg.close();return A.info(d)}exId=d.v;exTab='about';if(dlg.open)dlg.close();if(tab!=='library'){tab='library'}enter=true;draw();scrollTo(0,0)}, closeex:()=>{exId=null;enter=true;draw();scrollTo(0,0)},
 addthis:d=>{const n=active.items.length;active.items.push(newItem(d.v));if(n===0||active.items.slice(0,n).every(i=>open(i)<0))sel=[n,0];saveActive();note(ex(d.v).name+' added to your workout.');go('session')},
 libk:d=>{libK=d.v;libE='';libN=60;draw()}, libm:d=>{libM=d.v;libN=60;draw()}, libe:d=>{libE=d.v;libN=60;draw()}, libmore:()=>{libN+=60;$('#ll').innerHTML=libRows()},
 prog:d=>progSheet(PROGRAMS.find(p=>p.id===d.v)), libg:d=>{libG=d.v;draw();if(d.v)scrollTo(0,0)},
 useday:d=>{const [pid,i]=d.v.split(':'),p=PROGRAMS.find(x=>x.id===pid),[name,l]=p.rounds[+i],o=Math.max(0,...routines().map(r=>r.order));const r={id:uid(),name,order:o+1,items:l.map(([ex,n,r,hi])=>({ex,n,r,hi}))};put('routines/'+r.id,r);dlg.close();note(`${name} added to your routines.`);go('routines')},
 useprog:d=>{const p=PROGRAMS.find(x=>x.id===d.v);let o=Math.max(0,...routines().map(r=>r.order));for(const [name,l] of p.rounds){const r={id:uid(),name:p.rounds.length>1&&!name.startsWith(p.name)?name:name,order:++o,items:l.map(([ex,n,r,hi])=>({ex,n,r,hi}))};put('routines/'+r.id,r)}dlg.close();note(`${p.rounds.length} routines added.`);go('routines')},
 cooldown:d=>{coolFor=d.v;coolDone={};tab='cool';enter=true;draw();scrollTo(0,0)},
 cooldone:()=>{const id=coolFor;clearInterval(holdT);holdT=null;coolFor=null;tab='history';openId=id;enter=true;draw();scrollTo(0,0)},
 hold:(d,b)=>{if(holdT){clearInterval(holdT);holdT=null;$$('.hold.on').forEach(e=>{e.classList.remove('on');e.innerHTML=ico('clock')+'Hold '+HOLD+' s'})}
  if(coolDone[d.v]||b.classList.contains('on'))return;try{audio??=new (window.AudioContext||window.webkitAudioContext)()}catch{}let left=HOLD*2,side=1;b.classList.add('on');const show=()=>{b.innerHTML=`${ico('clock')}${side===1?'Left or first side':'Other side'} · ${left-(side===1?HOLD:0)} s`};show();
  holdT=setInterval(()=>{left--;if(left===HOLD){side=2;try{beep()}catch{}}if(left<=0){clearInterval(holdT);holdT=null;coolDone[d.v]=true;b.classList.remove('on');b.classList.add('did');b.innerHTML=ico('check')+'Done';try{beep()}catch{}const n=$$('.hold').find(e=>!e.classList.contains('did'));if(n)n.closest('.card').scrollIntoView({behavior:'smooth',block:'start'});return}show()},1000)},

 addex:()=>pick(l=>{const n=active.items.length;active.items.push(...l.map(id=>newItem(id)));if(n===0||active.items.slice(0,n).every(i=>open(i)<0))sel=[n,0];pad=null;change()}),
 exmenu:()=>{const i=sel[0],it=item(),b=(a,t,v='',dis=false)=>`<button data-a="${a}" data-i="${i}" data-v="${v}" ${dis?'disabled':''}>${t}</button>`;sheet(ex(it.ex).name,`<div class="stack">${b('xss',it.ss?'Undo superset with the next one':'Superset with the next one','',i>=active.items.length-1)}${b('xmove','Do it earlier',-1,!i)}${b('xmove','Do it later',1,i>=active.items.length-1)}${b('xdel','Remove from this workout')}</div>`)},
 xss:()=>{const it=item();it.ss?delete it.ss:it.ss=true;dlg.close();change()},
 xswap:d=>{const i=+d.i,x=ex(active.items[i].ex),l=alternatives(x,allEx(),new Set(active.items.map(o=>o.ex)));
  sheet('Swap '+x.name,`<div class="stack">${i<active.items.length-1?`<button class="main" data-a="xlater" data-i="${i}">Taken right now? Do it last</button>`:''}<div>${l.map(y=>xrow(y,'swapto',`data-i="${i}"`)).join('')||'<p class="dim">No close match in the list.</p>'}</div><button data-a="swapany" data-i="${i}">Pick any exercise</button></div>`)},
 swapto:d=>{dlg.close();swapIn(+d.i,d.v)}, swapany:d=>pick(l=>swapIn(+d.i,l[0]),false),
 xlater:d=>{const [o]=active.items.splice(+d.i,1);delete o.ss;active.items.push(o);if(timer)timer.set=null;pad=null;firstOpen();dlg.close();change();note(ex(o.ex).name+' moved to the end.')},
 xmove:d=>{const i=+d.i,j=i+ +d.v,a=active.items;if(timer)timer.set=null;[a[i],a[j]]=[a[j],a[i]];delete a[i].ss;delete a[j].ss;sel[0]=j;dlg.close();change()},
 xdel:d=>{if(timer)timer.set=null;pad=null;active.items.splice(+d.i,1);firstOpen();dlg.close();change()},
 rest:d=>{timer.end=Math.max(Date.now(),timer.end)+d.v*1000;timer.len=Math.max(timer.len||1,(timer.end-Date.now())/1000);timer.rang=false;ls.set('timer',timer);tick()}, norest:stopRest,
 bigrest:()=>{sheet('Rest',`<div class="stack" style="justify-items:center">${ring('bigring',280,68)}<div class="row" style="width:100%"><button class="grow" data-a="rest" data-v="-15">−15 s</button><button class="grow" data-a="rest" data-v="15">+15 s</button><button class="main grow" data-a="norest">Skip</button></div>${cur()&&!cur().done?`<p>Next: ${esc(ex(item().ex).name)}, ${kgs(cur().kg)} kg × ${cur().r}</p>`:''}</div>`);tick()},
 finish:()=>{const all=active.items.flatMap(i=>i.sets),done=all.filter(s=>s.done).length,left=all.length-done,r=routines().find(x=>x.id===active.routine);
  const shape=l=>l.map(i=>i.ex+':'+(i.sets?i.sets.filter(s=>!s.warm).length:i.n)+(i.ss?'+':'')).join(),diff=r&&!active.editing&&!active.light&&shape(active.items)!==shape(r.items);
  sheet(active.editing?'Save changes?':'Finish workout?',`<div class="stack"><p>${done} set${done===1?'':'s'} logged.${left?` ${left} not logged will be left out.`:''}</p>${diff?`<label class="row" style="min-height:44px"><input id="upr" type="checkbox" style="width:24px;min-height:24px;margin:0"> <span>Also save today's exercises to ${esc(r.name)}</span></label>`:''}<button class="main" data-a="dofinish" ${done?'':'disabled'}>${active.editing?'Save':'Finish'}</button><button data-a="shut">Keep going</button><button class="text" data-a="discard">${active.editing?'Drop my changes':'Throw this workout away'}</button></div>`)},
 dofinish:()=>{const w=clone(active),up=$('#upr')?.checked;w.who=w.who||who;if(up){const r=clone(routines().find(x=>x.id===w.routine));r.items=w.items.map(i=>({ex:i.ex,n:Math.max(1,i.sets.filter(s=>!s.warm).length),r:i.r||10,hi:top(i),...(i.ss?{ss:true}:{})}));put('routines/'+r.id,r)}
  w.items=w.items.map(i=>({ex:i.ex,...(i.r?{r:i.r,hi:top(i)}:{}),...(i.ss?{ss:true}:{}),sets:i.sets.filter(s=>s.done).map(s=>({kg:s.kg,r:s.r,...(s.warm?{warm:true}:{}),...(s.drop?{drop:true}:{}),...(s.e?{e:s.e}:{})}))})).filter(i=>i.sets.length);
  fresh=!w.editing;if(!w.editing)w.mins=Math.max(1,Math.round((Date.now()-w.start)/6e4));delete w.editing;
  put('workouts/'+w.id,w);active=null;pad=null;saveActive(true);stopRest();if(dlg.open)dlg.close();month=0;openId=w.id;if(fresh&&coolList(w).length){coolFor=w.id;coolDone={};go('cool')}else{const f=fresh;go('history');fresh=f;draw()}},
 discard:()=>ask(active.editing?'Drop changes?':'Throw it away?',active.editing?'The workout stays as it was.':'The sets you logged in this workout will be gone.',active.editing?'Drop changes':'Throw away',()=>{active=null;pad=null;saveActive(true);stopRest();go('today')}),
 again:d=>{const w=works().find(x=>x.id===d.v);start(w.name,w.routine,w.items.map(i=>{const g=i.sets.filter(good);return newItem(i.ex,Math.max(1,g.length),i.r||g[0]?.r||10,i.hi,i.ss)}))},
 asroutine:d=>{const w=works().find(x=>x.id===d.v);edit={id:uid(),name:w.name,order:Math.max(0,...routines().map(r=>r.order))+1,isNew:true,items:w.items.map(i=>{const g=i.sets.filter(good),r=i.r||Math.min(...g.map(s=>s.r),20);return {ex:i.ex,n:Math.max(1,g.length),r,hi:i.hi||r+2,...(i.ss?{ss:true}:{})}})};go('edit')},
 editw:d=>{if(active)return note('Finish the workout you have open first.');const w=clone(works().find(x=>x.id===d.v));w.editing=true;w.items.forEach(i=>{i.r??=Math.min(...i.sets.map(s=>s.r));i.sets.forEach(s=>s.done=true)});active=w;sel=[0,0];timer=null;saveActive(true);go('session')},
 delw:d=>ask('Delete this workout?','It will leave your history and charts. This cannot be undone.','Delete workout',()=>{put('workouts/'+d.v,null);openId=null;fresh=false;draw()}),
 newroutine:()=>{edit={id:uid(),name:'',order:Math.max(0,...routines().map(r=>r.order))+1,items:[],isNew:true};go('edit')},
 editr:d=>{edit=clone(routines().find(r=>r.id===d.v));go('edit')}, canceledit:()=>{edit=null;go('routines')},
 rup:d=>{const r=routines(),i=r.findIndex(x=>x.id===d.v),a=clone(r[i]),b=clone(r[i-1]);[a.order,b.order]=[b.order,a.order];put('routines/'+a.id,a);put('routines/'+b.id,b);draw()},
 eadd:()=>pick(l=>{edit.items.push(...l.map(id=>({ex:id,n:3,r:8,hi:12})));draw()}), edel:d=>{edit.items.splice(+d.i,1);draw()}, eup:d=>{const i=+d.i,a=edit.items;[a[i],a[i-1]]=[a[i-1],a[i]];delete a[i].ss;delete a[i-1].ss;draw()}, ess:d=>{const x=edit.items[d.i];x.ss?delete x.ss:x.ss=true;draw()},
 saver:()=>{edit.name=edit.name.trim();if(!edit.name)return note('Give the routine a name.');if(!edit.items.length)return note('Add at least one exercise.');edit.items.forEach((i,k)=>{i.n=Math.min(20,Math.max(1,Math.round(i.n)||3));i.r=Math.min(100,Math.max(1,Math.round(i.r)||10));i.hi=Math.min(100,Math.max(i.r,Math.round(top(i))||i.r+2));if(k===edit.items.length-1)delete i.ss});delete edit.isNew;put('routines/'+edit.id,edit);edit=null;go('routines')},
 delr:()=>ask('Delete '+edit.name+'?','Workouts you did with it stay in your history.','Delete routine',()=>{put('routines/'+edit.id,null);edit=null;go('routines')}),
 pick:(d,b)=>{if(!multi){dlg.close();return onPick([d.v])}const on=!picked.includes(d.v);picked=on?[...picked,d.v]:picked.filter(x=>x!==d.v);b.setAttribute('aria-pressed',String(on));const f=$('#pf');f.hidden=!picked.length;f.firstElementChild.textContent='Add '+count(picked.length)},
 addpicked:()=>{dlg.close();onPick(picked)},
 custom:()=>{const n=$('#q').value.trim();sheet('New exercise',`<div class="stack"><label>Name<input id="cn" maxlength="50" value="${esc(n)}"></label><label>Equipment<select id="ceq">${opts(EQUIP)}</select></label><label>Main muscle<select id="cm">${opts(MUSCLES)}</select></label><label>Helping muscle<select id="cs"><option value="">None</option>${opts(MUSCLES)}</select></label><button class="main" data-a="savecustom">Save and add</button></div>`)},
 savecustom:()=>{const name=$('#cn').value.trim();if(!name)return $('#cn').focus();const x={id:'c-'+uid(),name,eq:$('#ceq').value,p:[$('#cm').value],s:$('#cs').value&&$('#cs').value!==$('#cm').value?[$('#cs').value]:[]};put('exercises/'+x.id,x);dlg.close();onPick([...picked,x.id])},
 weigh:()=>sheet('Body weight',`<div class="stack"><label>Today, kg<input id="bwk" inputmode="decimal" autocomplete="off" value="${weights().at(-1)?.kg??''}"></label><button class="main" data-a="saveweigh">Save</button></div>`),
 saveweigh:()=>{const k=parseFloat($('#bwk').value.replace(',','.'));if(!(k>20&&k<400))return $('#bwk').focus();put('weights/'+K(isoDay(Date.now())),{kg:Math.round(k*10)/10});dlg.close();draw()},
 settings:()=>{const p=prefs(),sel1=(id,l,v)=>`<select id="${id}">${l.map(([k,t])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${t}</option>`).join('')}</select>`;sheet('Settings for '+me().name.split(' ')[0],`<div class="stack"><label>Look${sel1('slook',[['','Match my phone'],['dark','Dark'],['light','Light']],p.look)}</label><label>Rest between sets${sel1('srest',[45,60,90,120,150,180,240,300].map(s=>[s,clock(s)]),p.rest)}</label><label>Weekly goal per muscle${sel1('sgoal',[6,8,10,12,15,20].map(s=>[s,s+' sets']),p.goal)}</label><label>Barbell weights I log are${sel1('sinc',[[0,'Plates only, without the bar'],[1,'The total, with the bar']],p.includesBar?1:0)}</label><label>My bar weighs${sel1('sbar',[20,15,10,25].map(s=>[s,s+' kg']),p.bar)}</label><button class="main" data-a="savesettings">Save</button>${lightNow()?'':'<button data-a="lightset">Make this a lighter week</button>'}<button data-a="copy">Copy all my data</button><p class="small dim">Copies every workout and routine as text, so you always have your own backup.</p></div>`)},
 lightset:()=>{dlg.close();A.lighton()},
 savesettings:()=>{savePrefs({look:$('#slook').value,rest:+$('#srest').value,goal:+$('#sgoal').value,bar:+$('#sbar').value,includesBar:$('#sinc').value==='1'});dlg.close();draw()},
 copy:async()=>{try{await navigator.clipboard.writeText(JSON.stringify({workouts:works(),routines:routines(),exercises:Object.values(table('exercises')),notes:table('exnotes'),weights:table('weights')},null,1));note('Copied. Paste it somewhere safe.')}catch{note('Copying was blocked here.')}},
 yes:()=>{dlg.close();yes()}, shut:()=>dlg.close(),
 who:whoSheet, switchwho:d=>{dlg.close();if(d.v!==who){switchWho(d.v);note('Now logging for '+me().name+'.')}enter=true;draw()},
 addwho:()=>whoForm(null), editwho:()=>whoForm(me()),
 whohue:(d,b)=>{$$('#wc button').forEach(e=>e.setAttribute('aria-pressed',String(e===b)))},
 savewho:d=>{const name=$('#wn').value.trim();if(!name)return $('#wn').focus();const h=$('#wc [aria-pressed=true]')?.dataset.v;put('profiles/me',{id:'me',name,level:$('#wl').value,hue:h,order:0});dlg.close();draw()},
 signout:()=>SB.signOut(), authmode:d=>{authMode=d.v;authMsg='';draw()},
 signin:async()=>{const em=$('#aem').value.trim(),pw=$('#apw').value;if(!em||!pw){authMsg='Enter your email and password.';return draw()}authMsg='…';draw();try{authState=await SB.signIn(em,pw);authMsg='';if(authState.state==='in')return connect();draw()}catch(e){authMsg=e?.message||'Could not sign in.';draw()}},
 signup:async()=>{const em=$('#aem').value.trim(),pw=$('#apw').value;if(!em||pw.length<8){authMsg='Use your email and a password of at least 8 characters.';return draw()}authMsg='…';draw();try{authState=await SB.signUp(em,pw);authMsg='';if(authState.state==='in')return connect();draw()}catch(e){authMsg=e?.message||'Could not create the account.';draw()}},
 join:async()=>{const nm=$('#jnm').value.trim(),code=$('#jcode').value.trim();if(!nm||!code){authMsg='Enter your name and the invite code.';return draw()}authMsg='…';draw();try{authState=await SB.join(code,nm,$('#jlvl').value);authMsg='';if(authState.state==='in')return connect();draw()}catch(e){authMsg=/invite/i.test(e?.message||'')?'That invite code is not right.':(e?.message||'Could not join.');draw()}},
 review:()=>{review()}};
document.addEventListener('submit',e=>{const f=e.target.closest('form[data-a]');if(f){e.preventDefault();A[f.dataset.a](f.dataset,f)}});
document.addEventListener('click',e=>{if(e.target===dlg)return dlg.close();const b=e.target.closest('[data-a]');if(b&&b.tagName!=='FORM'&&!b.disabled)A[b.dataset.a](b.dataset,b)});
/* sheets follow the finger: pull the top down to close */
let rulerV=120, pull=null;
dlg.addEventListener('pointerdown',e=>{if(!e.target.closest('.dt')||e.target.closest('button'))return;pull={y:e.clientY,t:Date.now()};dlg.setPointerCapture(e.pointerId);dlg.style.transition='none'});
dlg.addEventListener('pointermove',e=>{if(pull)dlg.style.translate=`0 ${Math.max(0,e.clientY-pull.y)}px`});
for(const t of ['pointerup','pointercancel'])dlg.addEventListener(t,e=>{if(!pull)return;const dy=e.clientY-pull.y,fast=dy/(Date.now()-pull.t+1)>.6;pull=null;dlg.style.transition='';void dlg.offsetWidth;dlg.style.translate='';if(t==='pointerup'&&(dy>110||(fast&&dy>30)))dlg.close()});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='wnote'){active.note=t.value.slice(0,2000);saveActive()}
 else if(t.id==='rname')edit.name=t.value; else if(t.dataset.e)edit.items[t.dataset.i][t.dataset.e]=parseFloat(t.value)||0;
 else if(['q','qm','qe'].includes(t.id))qlist(); else if(t.id==='lq'){libQ=t.value;libN=60;$('#ll').innerHTML=libRows()} else if(t.id==='pex'){pex=t.value;draw()}});

/* keep an unsaved routine and the open screen across an app update */
const hot=window.claude?.hot;hot?.snapshot?.(()=>({edit,tab,openId,exId}));
const boot=d=>{edit=d.edit||null;exId=d.exId||null;const h=location.hash.slice(1);tab=d.tab||(S[h]&&h!=='edit'?h:active?'session':'today');openId=d.openId||null;enter=true;draw();connect()};
loadDB().then(ok=>{if(!ok)console.warn('exercises.json did not load; using the built-in list');hot?.ready?hot.ready(boot):boot(hot?.data??{})});
/* v11: installable app, gym days + reminders + catch-up, progression, muscle balance, push notifications.
   Loads after app.js and builds on its globals. Evidence: Pelland et al. 2025 (Sports Med) dose-response;
   detraining reviews (strength holds ~3 weeks); double progression / 2-for-2 rule. */
/* ===== v11 ===== */
const VAPID_PUB='BH0S4Id5ZzyHKKDFYh1JF0znIQqHTtPTQiCc68u4FPGzGM6KvJVqEPWtxUwn5NO-0aeiT2466gszyWEWpyRI5Gs';
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const dayIdx=t=>(new Date(t).getDay()+6)%7;
const tzName=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone}catch{return 'Europe/London'}};
const sched=()=>{const p=prefs();return {days:Array.isArray(p.days)?p.days:[],plan:p.plan||{},at:p.remindAt||'17:00',notify:{rest:true,chat:true,remind:true,...(p.notify||{})}}};
const plannedRoutine=di=>routines().find(r=>r.id===sched().plan[di])||null;
const dayName=t=>new Date(t).toLocaleDateString('en-GB',{weekday:'long'});
const nextPlanned=(from=Date.now())=>{const s=sched();if(!s.days.length)return null;const t0=midnight(from);for(let k=0;k<=7;k++){const d=new Date(t0);d.setDate(d.getDate()+k);const di=dayIdx(d);if(!s.days.includes(di)){continue}if(k===0&&works().some(x=>+midnight(x.start)===+d))continue;return {t:+d,di,k,r:plannedRoutine(di)}}return null};
const musclesOf=r=>new Set(r?r.items.flatMap(i=>ex(i.ex).p):[]);
const overlap=(a,b)=>{const A=musclesOf(a),B=musclesOf(b);if(!A.size)return 0;let n=0;A.forEach(k=>{if(B.has(k))n++});return n/A.size};

/* ---------- missed sessions and catch-up ---------- */
function missed(){const s=sched();if(!s.days.length)return [];const w=works(),last=w[0]?.start||0,t0=midnight(Date.now()),out=[];
 for(let k=1;k<=14;k++){const d=new Date(t0);d.setDate(d.getDate()-k);if(+d<=last)break;const di=dayIdx(d);if(s.days.includes(di))out.push({t:+d,di,r:plannedRoutine(di)})}
 return out}
function shortItems(r){const c=r.items.filter(i=>ex(i.ex).mech==='compound');const l=(c.length>=3?c:r.items).slice(0,4);return l.map(i=>newItem(i.ex,2,i.r,top(i),false))}
function catchUp(){const m=missed();if(!m.length)return null;const p=prefs();if(p.missAck&&p.missAck>=m[0].t)return null;
 const w=works(),gap=w.length?Math.floor((Date.now()-w[0].start)/864e5):0,m0=m[0],R=m0.r||nextUp();if(!R)return null;
 const n=nextPlanned(),RN=n?.r||(n?nextUp():null),todayPlanned=n&&n.k===0,sameSoon=n&&n.k<=1&&RN&&overlap(R,RN)>=.5;
 const o={ex:R,title:`You missed ${R.name} on ${DAYS[m0.di]}`,t:m0.t,full:true,short:true};
 if(gap>=21){o.title=`${gap} days since you last trained`;o.body='Strength holds for about three weeks, so very little is lost. Come back at about 85% of your old weights and two sets per exercise this week, then build. The lighter-week setting does that for you.';o.k='comeback';return o}
 if(m.length>=2&&gap>=7){o.body=`${m.length} sessions missed. A week off costs almost nothing: pick up ${R.name} at the same weights. If the first sets feel heavy, take 5% off and finish the session.`;o.k='week';return o}
 if(todayPlanned){if(RN&&overlap(R,RN)>=.5)o.body=`Skip it. Today is ${RN.name} as planned and it trains the same muscles. Doubling up only makes you tired. Weights stay the same.`;
  else o.body=`Today is ${RN?RN.name:'your next session'} as planned. Do that, and slot ${R.name} into your next free day only if a rest day still sits before its next turn. Never two sessions in one day.`;
  o.k='skip';o.full=false;o.short=false;return o}
 if(sameSoon){o.body=`Skip it. ${RN.name} ${n.k===0?'today':'tomorrow'} trains the same muscles, and back-to-back sessions for one muscle just add fatigue. Carry on with the plan at the same weights.`;o.k='skip';o.full=false;o.short=false;return o}
 o.body=`Today is free${n?` and ${RN?RN.name:'your next session'} is not until ${dayName(n.t)}`:''}, so do it today at the same weights. Short on time? The 30-minute version keeps the big lifts at two sets each: volume can drop by half for a few weeks without losing anything, as long as the weight stays.`;o.k='move';return o}
function catchCard(){const c=catchUp();if(!c||active)return '';
 return `<div class="card miss" style="margin-top:16px"><p class="eyebrow">Catch up</p><h3 style="margin-top:4px">${esc(c.title)}</h3><p class="small dim" style="margin:6px 0 12px">${esc(c.body)}</p><div class="${c.full&&c.short?'pair':''}">${c.k==='comeback'?`<button class="main" data-a="comeback" data-v="${esc(c.ex.id)}">Start lighter</button>`:c.full?`<button class="main" data-a="start" data-v="${esc(c.ex.id)}">Do ${esc(c.ex.name)}</button>`:''}${c.short?`<button data-a="short" data-v="${esc(c.ex.id)}">30-minute version</button>`:''}${!c.full&&!c.short?`<button class="main" data-a="missok">Got it</button>`:''}</div>${c.full||c.short?`<button class="text" style="margin-top:4px" data-a="missok">Dismiss</button>`:''}</div>`}

/* ---------- gym days sheet ---------- */
function daysSheet(){const s=sched(),rs=routines(),times=[];for(let h=5;h<=22;h++)for(const m of ['00','30'])times.push(`${String(h).padStart(2,'0')}:${m}`);
 sheet('Gym days',`<div class="stack"><p class="dim small">Pick the days you train. Today marks them, the coach plans around them, and reminders use them.</p><div class="dayrow" id="dayrow">${DAYS.map((d,i)=>`<button data-a="dayt" data-v="${i}" aria-pressed="${s.days.includes(i)}" aria-label="${d}">${d[0]}</button>`).join('')}</div><div id="dayplan">${dayPlanHTML(s,rs)}</div><label>Remind me at<select id="remat">${times.map(t=>`<option ${t===s.at?'selected':''}>${t}</option>`).join('')}</select></label><button class="main" data-a="savedays">Save</button><p class="small dim">Reminders arrive as notifications on gym days if you have not trained yet, and the morning after a missed one with your catch-up plan. Turn notifications on in Settings.</p></div>`)}
const dayOpt=(r,i,s)=>'<option value="'+esc(r.id)+'"'+(s.plan[i]===r.id?' selected':'')+'>'+esc(r.name)+'</option>';
const dayRow=(i,s,rs)=>'<label class="row" style="gap:10px"><span style="width:44px;flex:none">'+DAYS[i]+'</span><select data-day="'+i+'"><option value="">Next in order</option>'+rs.map(r=>dayOpt(r,i,s)).join('')+'</select></label>';
const dayPlanHTML=(s,rs)=>s.days.length&&rs.length?'<label>What you do on each day</label>'+[...s.days].sort((a,b)=>a-b).map(i=>dayRow(i,s,rs)).join(''):'';
function wkMark(html){const s=sched();if(!s.days.length)return html;const miss=new Set(missed().map(m=>m.di));let i=-1;
 return html.replace(/<span class="([^"]*)">/g,(m,c)=>{i++;if(i>6||!s.days.includes(i))return m;const cls=c+' gym'+(miss.has(i)?' miss':'');return `<span class="${cls.trim()}">`})}

/* ---------- progression: what to lift next and when ---------- */
const LOWER=['quads','hams','glutes','adductors'];
function stepFor(x){const lower=x.mech==='compound'&&x.p.some(k=>LOWER.includes(k));if(x.eq==='barbell')return lower?5:2.5;if(x.eq==='dumbbell')return 2;if(x.eq==='machine'||x.eq==='cable')return lower?10:5;return STEP[x.eq]||2.5}
function sessionsFor(id){const out=[];for(const w of works()){if(w.light||w.id===active?.id)continue;const i=w.items.find(i=>i.ex===id&&i.sets.some(good));if(i)out.push({t:w.start,sets:i.sets.filter(good),lo:i.r||8,hi:top(i)})}return out}
const topW11=s=>Math.max(...s.map(o=>o.kg));
function nextFor(id,lo,hi){const h=sessionsFor(id);if(!h.length)return null;const x=ex(id),l=h[0];lo=lo||l.lo;hi=hi||l.hi;const kg=topW11(l.sets),at=l.sets.filter(s=>s.kg===kg),step=stepFor(x);
 const repsAt=o=>{const k=topW11(o.sets);return o.sets.filter(s=>s.kg===k).reduce((a,s)=>a+s.r,0)};
 const allTop=at.every(s=>s.r>=hi)&&!at.some(s=>s.e==='hard'),hard=at.some(s=>s.e==='hard'),easy=at.length&&at.every(s=>s.e==='easy');
 const stall=h.length>=3&&h.slice(0,3).every(o=>topW11(o.sets)===kg)&&repsAt(h[0])<=repsAt(h[2]);
 const base={id,kg,step,lo,hi,last:l.t,sets:at.length};
 if(allTop||(easy&&at.every(s=>s.r>=lo)))return {...base,k:'up',nkg:roundTo(kg+step,PLATED[x.eq]),nr:lo,why:`Every set reached ${hi} reps at ${kgs(kg)} kg${easy?' and felt easy':''}. Add ${step} kg and start again at ${lo} reps.`};
 if(stall)return hard?{...base,k:'deload',nkg:roundTo(kg*.9,PLATED[x.eq]),nr:hi,why:`Three sessions stuck at ${kgs(kg)} kg and it feels hard. That is fatigue, not weakness: drop to 90% for one week, then climb back.`}
  :{...base,k:'push',nkg:kg,nr:lo,why:`Three sessions at the same numbers. Before adding weight, add one rep to the first set only, or a fourth set. If that fails twice, swap the exercise for a few weeks.`};
 const need=at.reduce((a,s)=>a+Math.max(0,hi-s.r),0),n=Math.max(1,Math.min(6,Math.ceil(need/Math.max(1,at.length))));
 return {...base,k:'hold',nkg:kg,nr:Math.min(hi,Math.min(...at.map(s=>s.r))+1),eta:n,why:`Keep ${kgs(kg)} kg and add a rep per set until all ${at.length||3} sets hit ${hi}. About ${n} session${n===1?'':'s'} to go, then ${kgs(roundTo(kg+step,PLATED[x.eq]))} kg.`}}
function etaDate(id,n){const s=sched(),rid=routines().find(r=>r.items.some(i=>i.ex===id))?.id;let t=midnight(Date.now()),c=0;
 for(let k=1;k<=42&&c<n;k++){const d=new Date(t);d.setDate(d.getDate()+k);const di=dayIdx(d);if(s.days.length){if(!s.days.includes(di))continue;const pr=s.plan[di];if(rid&&pr&&pr!==rid)continue}else if(k%3)continue;c++;if(c===n)return +d}return null}
function progRow(o){const x=ex(o.id),when=o.k==='hold'&&o.eta?etaDate(o.id,o.eta):null;
 return `<button class="xr" data-a="openex" data-v="${esc(o.id)}"><span class="ci ${o.k==='up'?'up':o.k==='deload'?'stuck':o.k==='push'?'stuck':'pr'}">${ico(o.k==='up'?'up':o.k==='hold'?'aim':'swap')}</span><span class="grow"><h3>${esc(x.name)}</h3><span class="dim small">Now ${kgs(o.kg)} kg · next ${kgs(o.nkg)} kg × ${o.nr}${when?` · up around ${day(when)}`:o.k==='up'?' · next session':''}</span></span>${ico('fwd')}</button>`}
function liftSheet(){const ids=[...new Set(routines().flatMap(r=>r.items.map(i=>[i.ex,i.r,top(i)])))];const seen=new Set(),rows=[];for(const [id,lo,hi] of ids){if(seen.has(id))continue;seen.add(id);const o=nextFor(id,lo,hi);if(o)rows.push(o)}
 const ord={up:0,deload:1,push:2,hold:3};rows.sort((a,b)=>ord[a.k]-ord[b.k]);
 sheet('Progression',`<div class="stack"><p class="dim small">Double progression: keep the weight until every set reaches the top of its rep range with a rep or two in reserve, then add the smallest jump and start again at the bottom of the range. Upper body barbells go up 2.5 kg, squats and deadlifts 5 kg, dumbbells 2 kg, machines one plate.</p>${rows.length?`<div>${rows.map(progRow).join('')}</div>`:'<p class="dim">Log a routine exercise and the next target appears here.</p>'}</div>`)}
function progCard(x){if(x.k==='st')return '';const it=routines().flatMap(r=>r.items).find(i=>i.ex===x.id),o=nextFor(x.id,it?.r,it?top(it):0);if(!o)return '';const when=o.k==='hold'&&o.eta?etaDate(o.id,o.eta):null;
 return `<div class="card soft" style="margin-top:14px;padding:14px"><p class="eyebrow">Next time</p><div class="row" style="margin-top:4px;align-items:baseline;gap:8px"><b style="font-size:26px">${kgs(o.nkg)} kg</b><span class="dim">× ${o.nr} reps${o.k==='hold'?`, aiming ${o.hi}`:''}</span></div><p class="small dim" style="margin-top:6px">${esc(o.why)}${when?` Around ${day(when)}.`:''}</p></div>`}

/* ---------- muscle balance ---------- */
const PUSH=['chest','shoulders','triceps'],PULL=['lats','upperback','biceps','traps'],LEGS=['quads','hams','glutes','calves','adductors'],MAJOR=['chest','lats','upperback','shoulders','quads','hams','glutes','biceps','triceps','calves','abs'];
const setsOf=rs=>muscleSets(rs.flatMap(r=>r.items.map(i=>({ex:i.ex,sets:Array(i.n).fill({r:1})}))),ex);
function planSets(){const s=sched(),rs=routines();if(!rs.length)return {};let plan;if(s.days.length){let k=0;plan=s.days.map(di=>plannedRoutine(di)||rs[k++%rs.length])}else plan=rs;return setsOf(plan)}
function logSets(){const w=works().filter(x=>Date.now()-x.start<28*864e5);if(!w.length)return null;const span=Math.max(1,Math.min(4,Math.ceil((Date.now()-w[w.length-1].start)/WEEK)));const m=muscleSets(w.flatMap(x=>x.items),ex);for(const k in m)m[k]=m[k]/span;return m}
const sum=(m,l)=>l.reduce((a,k)=>a+(m[k]||0),0);
function balance(){const P=planSets(),L=logSets(),use=L&&works().length>=4?L:P,src=use===L?'logged':'planned',goal=prefs().goal,issues=[];if(!Object.keys(use).length)return null;
 for(const k of MAJOR){const v=use[k]||0;if(v<4)issues.push({k:'low',m:k,v,sev:v<1?2:1});else if(v<goal*.7)issues.push({k:'low',m:k,v,sev:0})}
 const push=sum(use,PUSH),pull=sum(use,PULL),legs=sum(use,LEGS),upper=push+pull;
 if(push>=6&&pull<push*.67)issues.push({k:'ratio',m:'pull',v:pull,o:push,sev:1});
 if(pull>=6&&push<pull*.67)issues.push({k:'ratio',m:'push',v:push,o:pull,sev:1});
 if(upper>=10&&legs<upper*.4)issues.push({k:'legs',v:legs,o:upper,sev:2});
 if((use.quads||0)>=6&&(use.hams||0)<(use.quads||0)*.5)issues.push({k:'hams',v:use.hams||0,o:use.quads,sev:1});
 issues.sort((a,b)=>b.sev-a.sev);return {use,P,L,src,goal,push,pull,legs,issues}}
function pickEx(m,skip){const p=prefs(),inR=new Set(routines().flatMap(r=>r.items.map(i=>i.ex))),big=['chest','lats','upperback','quads','hams','glutes'].includes(m);
 const c=allEx().filter(x=>x.k!=='st'&&x.p.includes(m)&&!p.skipEq.includes(x.eq)&&!inR.has(x.id)&&!skip?.has(x.id));
 const score=x=>(VID[x.id]?4:0)+(YTV?.[x.id]?3:0)+(x.mech==='compound'?(big?3:0):(big?0:2))+(x.lvl==='beginner'?1:0)+(['barbell','dumbbell','machine','cable'].includes(x.eq)?1:0);
 return c.sort((a,b)=>score(b)-score(a))[0]||null}
function routineFor(m){const rs=routines();if(!rs.length)return null;const grp=PUSH.includes(m)?PUSH:PULL.includes(m)?PULL:LEGS.includes(m)?LEGS:['abs','obliques','lowerback'];
 return rs.map(r=>({r,n:sum(setsOf([r]),grp)})).sort((a,b)=>b.n-a.n)[0].r}
function balanceAdvice(b){const out=[],used=new Set();if(!b)return out;
 for(const i of b.issues.slice(0,5)){
  if(i.k==='legs'){const pr=PROGRAMS.find(p=>p.id==='ul');out.push({title:'Legs are getting less than half of your upper-body work',body:`${num(i.v,0)} leg sets a week against ${num(i.o,0)} for the upper body. Add a leg day: the Legs routine from Push / Pull / Legs, or switch to ${pr?pr.name:'Upper / Lower'}.`,a:'addday',v:'ppl|Legs',btn:'Add a Legs day'});continue}
  if(i.k==='hams'){const x=pickEx('hams',used);if(x){used.add(x.id);const r=routineFor('hams');out.push({title:'Hamstrings lag behind quads',body:`${num(i.v,0)} hamstring sets against ${num(i.o,0)} for quads. Knees stay healthier near 1:1. Add ${x.name} to ${r?r.name:'a leg day'}.`,a:'baladd',v:x.id+'|'+(r?.id||''),btn:'Add it',ex:x.id})}continue}
  if(i.k==='ratio'){const m=i.m==='pull'?'lats':'chest',x=pickEx(m,used);if(x){used.add(x.id);const r=routineFor(m);out.push({title:i.m==='pull'?'More pushing than pulling':'More pulling than pushing',body:`${num(i.v,0)} ${i.m} sets against ${num(i.o,0)} ${i.m==='pull'?'push':'pull'}. Shoulders stay balanced near 1:1. Add ${x.name} to ${r?r.name:'your routine'}.`,a:'baladd',v:x.id+'|'+(r?.id||''),btn:'Add it',ex:x.id})}continue}
  const x=pickEx(i.m,used);if(!x)continue;used.add(x.id);const r=routineFor(i.m);
  out.push({title:`${MUSCLES[i.m]}: ${i.v<1?'nothing':num(i.v,0)+' sets'} a week`,body:`${i.v<4?'Under 4 sets a week is below the dose that grows muscle in the research.':`Under your ${b.goal}-set goal.`} Add ${x.name}${r?` to ${r.name}`:''}, 3 sets of 8 to 12.`,a:'baladd',v:x.id+'|'+(r?.id||''),btn:'Add it',ex:x.id})}
 return out}
function balanceHTML(){const b=balance();if(!b)return '';const adv=balanceAdvice(b),rows=MAJOR.map(k=>[k,b.use[k]||0]);
 const col=v=>v<4?'none':v<b.goal*.7?'low':v>22?'high':'ok';
 return `<section style="margin-top:28px"><div class="row"><h2 class="grow">Balance</h2><span class="dim small">${b.src==='logged'?'last 4 weeks':'your plan'}, sets a week</span></div>
 <div class="card" style="margin-top:14px"><div class="bal">${rows.map(([k,v])=>`<div class="${col(v)}"><span>${MUSCLES[k]}</span><i><b style="width:${Math.min(100,v/24*100)}%"></b></i><em>${num(v,0)}</em></div>`).join('')}</div>
 <div class="tiles" style="margin-top:14px"><div><b>${num(b.push,0)}<small class="dim"> / ${num(b.pull,0)}</small></b><span>push / pull sets</span></div><div><b>${num(b.legs,0)}<small class="dim"> / ${num(b.push+b.pull,0)}</small></b><span>legs / upper sets</span></div></div>
 <p class="small dim" style="margin-top:12px">Research: growth starts at about 4 direct sets a muscle a week, 10 to 20 is the productive band, and more than that adds little. Push and pull near 1:1, hamstrings near quads.</p>
 ${adv.length?`<h3 style="margin-top:14px">Fix it</h3><div>${adv.map(o=>`<div class="xr" style="display:block"><div class="row" style="gap:10px"><span class="grow"><h3>${esc(o.title)}</h3><span class="dim small">${esc(o.body)}</span></span></div><div class="row" style="gap:8px;margin-top:8px">${o.ex?`<button class="text" style="min-height:36px" data-a="openex" data-v="${esc(o.ex)}">See it</button>`:''}<button class="main" style="min-height:40px;padding:0 16px;margin-left:auto" data-a="${o.a}" data-v="${esc(o.v)}">${esc(o.btn)}</button></div></div>`).join('')}</div>`:`<p class="small" style="margin-top:12px;color:var(--act)">Nothing out of balance. Every big muscle gets a working dose.</p>`}</div></section>`}

/* ---------- routine checks: sets per exercise, junk volume, duplicates ---------- */
function routineAdvice(b){const out=[],rs=routines(),goal=prefs().goal;
 for(const r of rs){const n=r.items.reduce((a,i)=>a+i.n,0);
  for(const i of r.items){const x=ex(i.ex);if(i.n<2)out.push({title:`${x.name}: only ${i.n} set`,body:`One set keeps strength but barely grows muscle. Three sets is the sweet spot for ${r.name}.`,a:'balsets',v:i.ex+'|'+r.id+'|3',btn:'Make it 3 sets',ex:i.ex,sev:1});
   else if(i.n>5)out.push({title:`${x.name}: ${i.n} sets in one session`,body:`Past 4 or 5 sets of one exercise the extra sets are mostly fatigue. Cut it to 4 in ${r.name} and use the time on a second movement.`,a:'balsets',v:i.ex+'|'+r.id+'|4',btn:'Make it 4 sets',ex:i.ex,sev:1})}
  if(n>26){const iso=[...r.items].reverse().find(i=>ex(i.ex).mech!=='compound')||r.items[r.items.length-1];const x=ex(iso.ex);out.push({title:`${r.name} is long: ${n} working sets`,body:`Sessions past about 25 hard sets run over 75 minutes and quality drops. Drop ${x.name} or move it to another day.`,a:'baldrop',v:iso.ex+'|'+r.id,btn:'Drop it',ex:iso.ex,sev:1})}
  const seen={};for(const i of r.items){const k=ex(i.ex).p.slice().sort().join()+'|'+ex(i.ex).mech;(seen[k]??=[]).push(i)}
  for(const l of Object.values(seen))if(l.length>=3){const i=l[l.length-1],x=ex(i.ex);out.push({title:`${x.name} is not needed in ${r.name}`,body:`${l.length} exercises in this session hit the same muscles the same way (${l.slice(0,-1).map(j=>ex(j.ex).name).join(', ')}). Drop it and put the sets into those.`,a:'baldrop',v:i.ex+'|'+r.id,btn:'Drop it',ex:i.ex,sev:1})}}
 if(b)for(const m of MAJOR){const v=b.use[m]||0;if(v>24){const cand=rs.flatMap(r=>r.items.filter(i=>ex(i.ex).p.includes(m)&&ex(i.ex).mech!=='compound').map(i=>({i,r}))).pop();if(cand)out.push({title:`${MUSCLES[m]}: ${num(v,0)} sets a week is more than you can use`,body:`Growth flattens past about 20 sets a muscle a week. Drop ${ex(cand.i.ex).name} from ${cand.r.name}, or cut it to 2 sets, and recover better.`,a:'baldrop',v:cand.i.ex+'|'+cand.r.id,btn:'Drop it',ex:cand.i.ex,sev:0})}}
 return out}
const balanceAdvice0=balanceAdvice;balanceAdvice=function(b){return [...balanceAdvice0(b),...routineAdvice(b)]};
function plannedToday(){const s=sched();if(!s.days.length)return null;const di=dayIdx(Date.now());if(works().some(x=>+midnight(x.start)===+midnight(Date.now())))return null;
 if(s.days.includes(di))return plannedRoutine(di);const n=nextPlanned();return n?.r||null}
Object.assign(A,{
 balsets:d=>{const [x,rid,n]=d.v.split('|');const r=routines().find(r=>r.id===rid);if(!r)return;put('routines/'+r.id,{...r,items:r.items.map(i=>i.ex===x?{...i,n:+n}:i)});note(ex(x).name+': now '+n+' sets.');draw()},
 baldrop:d=>{const [x,rid]=d.v.split('|');const r=routines().find(r=>r.id===rid);if(!r)return;put('routines/'+r.id,{...r,items:r.items.filter(i=>i.ex!==x)});note(ex(x).name+' removed from '+r.name+'.');draw()}
});

/* ---------- coach: progression and balance feed the cards ---------- */
const coach0=coach;
coach=function(){const old=coach0().filter(o=>o.k!=='up'&&o.k!=='stuck'),out=[];
 const c=catchUp();if(c)out.push({k:'missed',title:c.title,body:c.body});
 const seen=new Set();for(const r of routines())for(const i of r.items){if(seen.has(i.ex))continue;seen.add(i.ex);const o=nextFor(i.ex,i.r,top(i));if(!o||Date.now()-o.last>3*WEEK)continue;const x=ex(i.ex);
  if(o.k==='up')out.push({k:'up',ex:i.ex,title:`Go heavier on ${x.name}`,body:`${o.why}`});
  else if(o.k==='deload'||o.k==='push')out.push({k:'stuck',ex:i.ex,title:`${x.name} has stalled`,body:o.why})}
 const b=balance();if(b)for(const a of balanceAdvice(b).slice(0,2))out.push({k:'balance',title:a.title,body:a.body,ex:a.ex,bal:true});
 const order={missed:0,up:1,stuck:2,balance:3,switch:4,volume:5,rest:6,pr:7};return [...out,...old].sort((a,b)=>(order[a.k]??9)-(order[b.k]??9))};
COACH_ICON.missed='today';COACH_ICON.balance='spark';

/* ---------- notifications ---------- */
let swr=null,restJob=null;
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').then(r=>{swr=r}).catch(()=>{});navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.kind==='open'&&d.url){const h=new URL(d.url).hash.slice(1);if(S[h])go(h)}})}
const b64u=s=>{const b=atob((s+'='.repeat((4-s.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const canPush=()=>'Notification' in window&&'PushManager' in window&&'serviceWorker' in navigator;
const pushOn=()=>canPush()&&Notification.permission==='granted'&&!!prefs().pushOn;
async function pushCall(action,body){try{const {data,error}=await SB.sb.functions.invoke('push',{body:{action,...body}});if(error)throw error;return data}catch(e){console.warn('push',action,e?.message||e);return null}}
async function saveSub(sub){const s=sched();await SB.sb.from('push_subs').upsert({uid:SB.me().id,endpoint:sub.endpoint,sub:sub.toJSON(),prefs:s.notify,tz:tzName()},{onConflict:'endpoint'})}
async function enablePush(){if(!canPush())return note('Notifications are not available in this browser.');
 if(isIOS&&!standalone())return note('Add the app to your Home Screen first, then turn this on from there.');
 const p=await Notification.requestPermission();if(p!=='granted')return note('Notifications are blocked. Allow them for this app in your phone settings.');
 const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(VAPID_PUB)});
 try{await saveSub(sub)}catch(e){return note('Could not save the subscription. Check your connection.')}
 savePrefs({pushOn:true});note('Notifications are on.');pushCall('test',{});if(dlg.open)A.notify()}
async function syncSub(){if(!pushOn())return;try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub)await saveSub(sub)}catch{}}
async function disablePush(){try{const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.getSubscription();if(sub){await SB.sb.from('push_subs').delete().eq('endpoint',sub.endpoint);await sub.unsubscribe()}}catch{}savePrefs({pushOn:false});note('Notifications are off.');if(dlg.open)A.notify()}
function notifySheet(){const s=sched(),on=pushOn(),perm=canPush()?Notification.permission:'none',inst=standalone();
 const tog=(k,t,d)=>`<label class="row" style="gap:12px"><span class="grow"><b>${t}</b><span class="dim small" style="display:block">${d}</span></span><input type="checkbox" data-n="${k}" ${s.notify[k]!==false?'checked':''} style="width:28px;height:28px;min-height:0;accent-color:var(--act)"></label>`;
 sheet('Notifications',`<div class="stack">${isIOS&&!inst?`<div class="card soft" style="padding:14px"><h3>First, add the app to your Home Screen</h3><ol class="steps" style="margin-top:6px"><li><span>Tap the Share button in Safari (the square with an arrow).</span></li><li><span>Scroll and tap <b>Add to Home Screen</b>, then <b>Add</b>.</span></li><li><span>Open Gym log from the icon and come back here to turn notifications on.</span></li></ol><p class="small dim" style="margin-top:8px">iPhones only allow notifications for web apps opened from the Home Screen.</p></div>`:''}
 <div class="row" style="gap:12px"><span class="grow"><b>Push notifications</b><span class="dim small" style="display:block">${on?'On for this phone':perm==='denied'?'Blocked in your phone settings':'Off'}</span></span>${on?'<button data-a="pushoff">Turn off</button>':`<button class="main" data-a="pushon" ${isIOS&&!inst?'disabled':''}>Turn on</button>`}</div>
 ${tog('rest','Rest timer','When your rest is over, even with the phone locked.')}${tog('chat','Crew chat','A new message from the crew.')}${tog('remind','Gym days','A nudge on your gym days if you have not trained, and a catch-up plan the morning after a miss.')}
 ${on?'<button data-a="pushtest">Send me a test</button>':''}<p class="small dim">Set your gym days and reminder time under Gym days on the Today screen.</p></div>`)}
function restPush(secs){if(!pushOn()||sched().notify.rest===false||!active)return;const x=active.items[sel[0]]?ex(active.items[sel[0]].ex):null;const id=uid();restJob=id;pushCall('rest',{id,secs,title:'Rest over',body:x?`Back to ${x.name}.`:'Next set.'})}
const startRest0=startRest;startRest=function(set,secs){startRest0(set,secs);restPush(secs)};
const stopRest0=stopRest;stopRest=function(){const t=timer;stopRest0();if(restJob&&t&&t.end>Date.now()+3000){pushCall('cancel',{id:restJob})}restJob=null};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&navigator.clearAppBadge&&tab==='chat')navigator.clearAppBadge().catch(()=>{})});
/* chat: tell the crew, badge the icon */
const send0=SB.chat.send;SB.chat.send=async(id,t)=>{const r=await send0(id,t);if(sched().notify.chat!==false)pushCall('chat',{text:t});return r};
let seenChat=ls.get('seenChat',0);
function badge(){const n=(chatList||[]).filter(m=>m.at>seenChat&&m.u!==myUid).length,b=document.querySelector('#nav button[data-v=chat]');
 if(tab==='chat'&&chatList?.length){seenChat=Math.max(seenChat,...chatList.map(m=>m.at));ls.set('seenChat',seenChat)}
 const k=tab==='chat'?0:n;if(b){let d=b.querySelector('.dot');if(k){if(!d){d=document.createElement('i');d.className='dot';b.appendChild(d)}d.textContent=k>9?'9+':k}else d?.remove()}
 if(navigator.setAppBadge){(k?navigator.setAppBadge(k):navigator.clearAppBadge()).catch(()=>{})}}

/* ---------- install card ---------- */
let bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;if(tab==='today')draw()});
function installCard(){if(standalone()||prefs().instAck)return '';if(!isIOS&&!bip)return '';
 return `<div class="card soft" style="margin-top:16px;padding:14px"><div class="row" style="gap:12px"><img src="icon-192.png" alt="" width="44" height="44" style="border-radius:12px"><span class="grow"><h3>Get the app on your Home Screen</h3><span class="dim small">${isIOS?'Tap Share, then Add to Home Screen. Opens full screen, works offline and can send notifications.':'Installs like an app: full screen, offline, notifications.'}</span></span></div><div class="row" style="gap:8px;margin-top:10px">${bip?'<button class="main" style="min-height:40px" data-a="install">Install</button>':''}<button class="text" style="min-height:36px;margin-left:auto" data-a="instok">Not now</button></div></div>`}

/* ---------- screens: hook into Today, Progress, Settings, exercise page ---------- */
const today0=S.today;S.today=()=>{let h=today0();h=h.replace(/<div class="wk"[\s\S]*?<\/div>/,m=>wkMark(m));
 const s=sched(),dayBtn=`<button data-a="days">${s.days.length?s.days.length+' gym days':'Set gym days'}</button>`,extra=catchCard()+installCard();
 const re=/<div class="plan"><span>([\s\S]*?)<\/span>(<button[\s\S]*?<\/button>)<\/div>/;
 if(re.test(h))h=h.replace(re,(m,l,b)=>`<div class="plan"><span>${l}</span><span class="row" style="gap:14px">${dayBtn}${b}</span></div>${extra}`);
 else h=h.replace(/(<div class="wk"[\s\S]*?<\/div>)/,`$1<div class="plan"><span>${DAYS[dayIdx(Date.now())]}</span>${dayBtn}</div>${extra}`);
 return h};
const prog0=S.progress;S.progress=()=>prog0()+balanceHTML();
const exBody0=exBody;exBody=function(x,inSheet){let h=exBody0(x,inSheet);if(exTab==='about'&&x.k!=='st'){const c=progCard(x);if(c){const i=h.indexOf('<h3 style="margin-top:18px">How to do it</h3>');h=i>=0?h.slice(0,i)+c+h.slice(i):h+c}}return h};
const settings0=A.settings;A.settings=()=>{settings0();const st=dlg.querySelector('.stack');if(st)st.insertAdjacentHTML('afterbegin',`<div class="pair"><button data-a="notify">Notifications</button><button data-a="days">Gym days</button></div>`)};
const review0=review;review=function(){review0();const st=dlg.querySelector('.stack');if(st)st.insertAdjacentHTML('beforeend','<button data-a="progression">Every lift: what to lift next</button>')};
function polishToday(){document.body.dataset.tab=tab;if(tab!=='today')return;const hero=view.querySelector('.hero.photo'),ban=hero?.querySelector('.ban');if(!ban||view.querySelector('.tophero'))return;
 const top=view.querySelector('.row.top'),wk=view.querySelector('.wk'),plan=view.querySelector('.plan'),cap=ban.querySelector('.cap');
 const th=document.createElement('div');th.className='tophero';const bg=document.createElement('div');bg.className='bg';bg.appendChild(ban);
 const o1=document.createElement('div');o1.className='ov';if(top)o1.appendChild(top);if(wk)o1.appendChild(wk);
 const o2=document.createElement('div');o2.className='ov bot';if(cap)o2.appendChild(cap);if(plan)o2.appendChild(plan);
 th.append(bg,o1,o2);view.prepend(th);hero.classList.add('glass');const sec=hero.closest('section')||hero;th.after(sec)}
const draw0=draw;draw=function(){draw0();polishToday();badge()};
Object.assign(A,{
 days:()=>daysSheet(),
 dayt:(d,b)=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));const days=[...dlg.querySelectorAll('#dayrow button')].filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>+x.dataset.v);const s=sched();const plan={};dlg.querySelectorAll('#dayplan select').forEach(x=>{if(x.value)plan[x.dataset.day]=x.value});dlg.querySelector('#dayplan').innerHTML=dayPlanHTML({...s,days,plan:{...s.plan,...plan}},routines())},
 savedays:()=>{const days=[...dlg.querySelectorAll('#dayrow button')].filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>+x.dataset.v).sort((a,b)=>a-b),plan={};dlg.querySelectorAll('#dayplan select').forEach(x=>{if(x.value)plan[x.dataset.day]=x.value});
  savePrefs({days,plan,remindAt:dlg.querySelector('#remat').value,tz:tzName()});dlg.close();syncSub();note(days.length?`${days.length} gym days a week. Reminders at ${prefs().remindAt}.`:'No gym days set.');draw()},
 missok:()=>{savePrefs({missAck:Date.now()});draw()},
 short:d=>{const r=routines().find(r=>r.id===d.v);if(!r)return;savePrefs({missAck:Date.now()});start(r.name+' (short)',r.id,shortItems(r))},
 comeback:d=>{const r=routines().find(r=>r.id===d.v);savePrefs({missAck:Date.now(),light:monday(Date.now())});if(r)start(r.name,r.id,fromRoutine(r));else draw()},
 progression:()=>liftSheet(),
 notify:()=>notifySheet(), pushon:()=>enablePush(), pushoff:()=>disablePush(), pushtest:()=>{pushCall('test',{});note('Sent. It should arrive in a moment.')},
 install:async()=>{if(!bip)return;bip.prompt();try{await bip.userChoice}catch{}bip=null;draw()}, instok:()=>{savePrefs({instAck:true});draw()},
 baladd:d=>{const [x,rid]=d.v.split('|');const r=routines().find(r=>r.id===rid)||routines()[0];if(!r)return note('Make a routine first.');if(r.items.some(i=>i.ex===x))return note('Already in '+r.name+'.');put('routines/'+r.id,{...r,items:[...r.items,{ex:x,n:3,r:8,hi:12}]});note(ex(x).name+' added to '+r.name+'.');draw()},
 addday:d=>{const [pid,name]=d.v.split('|');const p=PROGRAMS.find(p=>p.id===pid),rd=p?.rounds.find(r=>r[0]===name);if(!rd)return;const o=Math.max(0,...routines().map(r=>r.order));const r={id:uid(),name:rd[0],order:o+1,items:rd[1].map(([ex,n,r,hi])=>({ex,n,r,hi}))};put('routines/'+r.id,r);note(r.name+' added to your routines.');go('routines')}
});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset?.n){const s=sched();savePrefs({notify:{...s.notify,[t.dataset.n]:t.checked}});syncSub()}});
setTimeout(syncSub,4000);


/* ===== v13: guided cool-down session + food ===== */
let coolI=0,coolVid=false;
const coolStep=(x,k,i,n)=>`<div class="card cool1" id="cool-${i}">${ban([{ex:x.id}],`<span class="lo small">${i+1} of ${n} · for your ${MUSCLES[k].toLowerCase()}</span><h2 style="color:#fff">${esc(x.name)}</h2>`)}
 <p style="margin-top:12px">Ease in until you feel a stretch, never pain. Hold ${HOLD} s each side and breathe out into it.</p>
 <div class="pair" style="margin-top:14px"><button class="main hold ${coolDone[x.id]?'did':''}" data-a="hold" data-v="${esc(x.id)}" data-i="${i}">${coolDone[x.id]?ico('check')+'Done':ico('clock')+'Hold '+HOLD+' s'}</button><button data-a="coolnext">${i+1<n?'Next':'Finish'}</button></div>
 ${x.steps?.length?`<details class="how" style="margin-top:12px"><summary>Steps</summary><ol class="steps">${x.steps.map(s=>`<li><span>${esc(s)}</span></li>`).join('')}</ol></details>`:''}
 <div style="margin-top:14px">${yt(x)}</div></div>`;
S.cool=()=>{const w=works().find(x=>x.id===coolFor)||active;if(!w){tab='today';return S.today()}
 const l=coolList(w),n=l.length,mins=Math.max(2,Math.round(n*2*2*HOLD/60)),done=l.filter(o=>coolDone[o.x.id]).length;
 if(coolI>n)coolI=n;
 const dots=`<div class="cdots" aria-hidden="true">${l.map((o,i)=>`<span class="${coolDone[o.x.id]?'did':i===coolI?'now':''}"></span>`).join('')}</div>`;
 const head=`<div class="row top"><div class="grow"><p class="dim">${fresh?'Workout saved':esc(w.name)}</p><h1>Cool down</h1></div><button class="${coolI>=n?'main':''}" data-a="cooldone">${fresh?'Done':'Back'}</button></div>`;
 if(!n)return head+`<p style="margin-top:10px">Nothing to stretch from this one. A short walk and some water will do.</p>`;
 const vidCard=`<div class="card soft" style="margin-top:14px"><div class="row"><div class="grow"><p class="lo">Or follow a video</p><p class="small dim" style="margin-top:4px">${esc(COOLVID[2])}, by ${esc(COOLVID[1])} on YouTube.</p></div><button data-a="coolvid">${coolVid?'Hide':'Play'}</button></div>${coolVid?`<div style="margin-top:12px">${yt({id:'__cool',name:COOLVID[2],k:'st'})}</div>`:''}</div>`;
 const body=coolI>=n?`<div class="card" style="margin-top:14px;text-align:center;padding:28px 16px"><p class="kpi">${done}/${n}</p><p class="lo" style="margin-top:6px">stretches held</p><p style="margin-top:12px">${done===n?'All done. Drink some water and eat something with protein in the next couple of hours.':'Good enough for today. The ones you skipped are below if you want them.'}</p><button class="main wide" style="margin-top:16px" data-a="cooldone">Done</button></div>`:coolStep(l[coolI].x,l[coolI].k,coolI,n);
 const rest=l.map((o,i)=>i===coolI?'':`<button class="xr" data-a="coolgo" data-v="${i}">${pic(o.x)}<span class="grow"><h3>${esc(o.x.name)}</h3><span class="dim small">${MUSCLES[o.k]} · ${coolDone[o.x.id]?'done':'Hold '+HOLD+' s a side'}</span></span>${coolDone[o.x.id]?ico('check'):ico('fwd')}</button>`).join('');
 return `${head}<p style="margin-top:10px">${n} stretches for the muscles you just worked, about ${mins} minutes, one at a time.</p>${dots}${body}${vidCard}
 <h3 style="margin-top:22px">${coolI>=n?'All of today\'s stretches':'Up next'}</h3><div class="card" style="margin-top:8px;padding:4px 16px">${rest}</div>
 <p class="small dim" style="margin-top:16px">Static holds of 10 to 30 seconds after training, a few times a week, are what the ACSM guidelines suggest. Skip anything that hurts.</p>`};
const coolAdvance=()=>{const w=works().find(x=>x.id===coolFor)||active;if(!w)return;const l=coolList(w);let j=l.findIndex((o,i)=>i>coolI&&!coolDone[o.x.id]);if(j<0)j=l.findIndex(o=>!coolDone[o.x.id]);coolI=j<0?l.length:j;draw();scrollTo({top:0,behavior:'smooth'})};
A.hold=(d,b)=>{if(holdT){clearInterval(holdT);holdT=null;$$('.hold.on').forEach(e=>{e.classList.remove('on');e.innerHTML=ico('clock')+'Hold '+HOLD+' s'})}
 if(coolDone[d.v]||b.classList.contains('on'))return;try{audio??=new (window.AudioContext||window.webkitAudioContext)()}catch{}let left=HOLD*2,side=1;b.classList.add('on');const show=()=>{b.innerHTML=`${ico('clock')}${side===1?'Left or first side':'Other side'} · ${left-(side===1?HOLD:0)} s`};show();
 holdT=setInterval(()=>{left--;if(left===HOLD){side=2;try{beep()}catch{}}if(left<=0){clearInterval(holdT);holdT=null;coolDone[d.v]=true;b.classList.remove('on');b.classList.add('did');b.innerHTML=ico('check')+'Done';try{beep()}catch{}if(tab==='cool')setTimeout(coolAdvance,900);return}show()},1000)};
const cooldown0=A.cooldown;A.cooldown=d=>{coolI=0;coolVid=false;cooldown0(d)};
Object.assign(A,{coolnext:()=>{if(holdT){clearInterval(holdT);holdT=null}coolI++;draw();scrollTo({top:0,behavior:'smooth'})},coolgo:d=>{if(holdT){clearInterval(holdT);holdT=null}coolI=+d.v;draw();scrollTo({top:0,behavior:'smooth'})},coolvid:()=>{coolVid=!coolVid;draw()}});
/* the follow-along video is not an exercise, so give yt() a fake id it can find */
YTV.__cool=[COOLVID[0],COOLVID[1]];
/* finishing a workout now lands straight on the stretch session */
const dofinish0=A.dofinish;A.dofinish=(...a)=>{coolI=0;coolVid=false;return dofinish0(...a)};

/* ---------- food ---------- */
const foodGoal=()=>prefs().foodGoal||'build';
const proteinLine=g=>{const kg=weights().at(-1)?.kg;const [lo,hi]=FOOD.goals[g].pro;return kg?`<p class="kpi">${Math.round(kg*lo)}<small class="lo"> to </small>${Math.round(kg*hi)}<small class="lo"> g</small></p><p class="lo small" style="margin-top:6px">protein a day at ${num(kg,1)} kg, that is ${lo} to ${hi} g per kilo</p>`:`<p class="kpi">${lo}<small class="lo"> to </small>${hi}<small class="lo"> g/kg</small></p><p class="lo small" style="margin-top:6px">protein a day per kilo of body weight. <button class="text tap" data-a="weigh">Log your weight</button> and this turns into grams.</p>`};
const flag=t=>t==='ng'?'<span class="tag ng">NG</span>':t==='eu'?'<span class="tag eu">EU</span>':'<span class="tag mix">NG/EU</span>';
function foodScreen(){const g=foodGoal(),G=FOOD.goals[g];
 const seg1=`<div class="seg" style="--n:3;--i:${['lose','build','lean'].indexOf(g)}">${['lose','build','lean'].map(k=>`<button data-a="foodgoal" data-v="${k}" aria-pressed="${k===g}">${FOOD.goals[k].name}</button>`).join('')}</div>`;
 const meals=FOOD.meals.map(m=>`<h3 style="margin-top:20px">${m.k}</h3><div class="card" style="margin-top:8px;padding:4px 16px">${m.o.filter(o=>!(g==='lose'&&/Fried|fried/.test(o[1])&&/sometimes/.test(o[1]))||true).map(o=>`<div class="xr food"><span class="grow"><h3>${esc(o[0])} ${flag(o[3])}</h3><span class="dim small">${esc(o[1])}</span></span><span class="pro">${esc(o[2])}</span></div>`).join('')}</div>`).join('');
 return `<section style="margin-top:16px">${seg1}
 <div class="deep" style="margin-top:14px"><p class="lo">${esc(G.name)}</p><p style="margin-top:6px">${esc(G.line)}</p><div style="margin-top:14px">${proteinLine(g)}</div><p class="small" style="margin-top:12px">${esc(G.cal)}</p></div>
 <h3 style="margin-top:20px">The rules that matter</h3><ol class="steps" style="margin-top:6px">${G.rules.map(r=>`<li><span>${esc(r)}</span></li>`).join('')}</ol>
 <h2 style="margin-top:26px">A day of eating</h2><p class="dim small" style="margin-top:4px">Pick one from each. Protein figures are for a normal portion. NG is Nigerian, EU is European.</p>${meals}
 <h2 style="margin-top:26px">Eat more of</h2><div class="card" style="margin-top:8px;padding:4px 16px">${FOOD.eat.map(([a,b])=>`<div class="xr food"><span class="grow"><h3>${esc(a)}</h3><span class="dim small">${esc(b)}</span></span></div>`).join('')}</div>
 <h2 style="margin-top:26px">Go easy on</h2><p class="dim small" style="margin-top:4px">Nothing is banned. These just cost a lot for what they give you. The swap is on the right.</p><div class="card" style="margin-top:8px;padding:4px 16px">${FOOD.limit.map(([a,b])=>`<div class="xr food"><span class="grow"><h3>${esc(a)}</h3><span class="small" style="color:var(--act)">Swap: ${esc(b)}</span></span></div>`).join('')}</div>
 <h2 style="margin-top:26px">Around training</h2><div class="card" style="margin-top:8px;padding:4px 16px">${FOOD.timing.map(([a,b])=>`<div class="xr food"><span class="grow"><h3>${esc(a)}</h3><span class="dim small">${esc(b)}</span></span></div>`).join('')}</div>
 <p class="small dim" style="margin-top:16px">General guidance for healthy adults, built on the ISSN and ACSM position stands. Not medical advice: if you have diabetes, kidney problems, are pregnant or take regular medication, check with a doctor or dietitian first.</p></section>`}
const lib0=S.library;S.library=()=>{if(exId)return lib0();let h=lib0();
 h=h.replace(/<div class="seg" style="--n:2;--i:[01]">[\s\S]*?<\/div>/,`<div class="seg" style="--n:3;--i:${libK==='food'?2:libK==='st'?1:0}"><button data-a="libk" data-v="s" aria-pressed="${libK==='s'}">Exercises</button><button data-a="libk" data-v="st" aria-pressed="${libK==='st'}">Stretches</button><button data-a="libk" data-v="food" aria-pressed="${libK==='food'}">Food</button></div>`);
 if(libK==='food'){const i=h.indexOf('<section style="margin-top:22px">'),m='</h1></div></div>',j=h.indexOf(m)+m.length;if(i>0&&j>m.length)h=h.slice(0,j)+h.slice(i);h=h.replace(/<input id="lq"[\s\S]*$/,foodScreen());h=h.replace('exercises and stretches, with photos and steps','exercises, stretches, and what to eat')}
 return h};
Object.assign(A,{food:()=>{libK='food';exId=null;go('library')},foodgoal:d=>{savePrefs({foodGoal:d.v});draw()}});
/* a way in from Today */
const today13=S.today;S.today=()=>{const h=today13();const g=FOOD.goals[foodGoal()];const card=`<button class="act" style="margin-top:12px;width:100%" data-a="food">${ico('spark')}<span class="grow"><b>Food for your goal</b><br><span class="small dim">${esc(g.name)}: meals to eat, meals to go easy on, and when to eat around training.</span></span>${ico('fwd')}</button>`;
 let i=h.indexOf('<h2 class="grow">Coach');if(i>0)i=h.lastIndexOf('<section',i);return i>0?h.slice(0,i)+card+h.slice(i):h+card};

}
