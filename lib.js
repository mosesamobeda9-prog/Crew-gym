// Exercise library, muscle map drawing and training maths. No app state in here.
const MUSCLES={chest:'Chest',shoulders:'Shoulders',triceps:'Triceps',biceps:'Biceps',forearms:'Forearms',traps:'Traps',upperback:'Upper back',lats:'Lats',lowerback:'Lower back',abs:'Abs',obliques:'Obliques',glutes:'Glutes',quads:'Quads',hams:'Hamstrings',adductors:'Adductors',calves:'Calves'};
const EQUIP={barbell:'Barbell',ez:'EZ bar',dumbbell:'Dumbbell',machine:'Machine',cable:'Cable',body:'Bodyweight',other:'Other'};
const STEP={barbell:2.5,ez:2.5,dumbbell:2,machine:5,cable:5,body:2.5,other:2.5};

// id | name | equipment | main muscles | helping muscles
const LIB=Object.fromEntries(`
squat|Squat|barbell|quads,glutes|hams,lowerback,abs
front-squat|Front Squat|barbell|quads|glutes,abs,upperback
leg-press|Leg Press|machine|quads,glutes|hams
hack-squat|Hack Squat|machine|quads|glutes
leg-extension|Leg Extension|machine|quads|
lying-leg-curl|Lying Leg Curl|machine|hams|calves
seated-leg-curl|Seated Leg Curl|machine|hams|calves
romanian-deadlift|Romanian Deadlift|barbell|hams,glutes|lowerback,forearms
bulgarian-split-squat|Bulgarian Split Squat|dumbbell|quads,glutes|hams,adductors
walking-lunge|Walking Lunge|dumbbell|quads,glutes|hams,adductors
hip-thrust|Hip Thrust|barbell|glutes|hams
hip-adduction|Hip Adduction|machine|adductors|
hip-abduction|Hip Abduction|machine|glutes|
calf-raise|Calf Raise|machine|calves|
seated-calf-raise|Seated Calf Raise|machine|calves|
deadlift|Deadlift|barbell|hams,glutes,lowerback|quads,traps,lats,forearms
sumo-deadlift|Sumo Deadlift|barbell|glutes,adductors,hams|quads,lowerback,traps
bench-press|Bench Press|barbell|chest|shoulders,triceps
incline-bench-press|Incline Bench Press|dumbbell|chest,shoulders|triceps
incline-barbell-press|Incline Barbell Press|barbell|chest,shoulders|triceps
decline-bench-press|Decline Bench Press|barbell|chest|triceps,shoulders
dumbbell-bench-press|Dumbbell Bench Press|dumbbell|chest|shoulders,triceps
chest-press|Chest Press Machine|machine|chest|shoulders,triceps
flys|Flys|cable|chest|shoulders
pec-deck|Pec Deck|machine|chest|shoulders
dips|Dips|body|chest,triceps|shoulders
push-up|Push Up|body|chest|triceps,shoulders,abs
overhead-press|Overhead Press|barbell|shoulders|triceps,traps
arnold-press|Arnold Press|dumbbell|shoulders|triceps,traps
dumbbell-shoulder-press|Dumbbell Shoulder Press|dumbbell|shoulders|triceps,traps
shoulder-press-machine|Shoulder Press Machine|machine|shoulders|triceps
lateral-raise|Lateral Raise|dumbbell|shoulders|traps
cable-lateral-raise|Cable Lateral Raise|cable|shoulders|traps
rear-delt-fly|Rear Delt Fly|machine|shoulders|upperback
face-pull|Face Pull|cable|shoulders,upperback|traps
shrug|Shrug|dumbbell|traps|forearms
tricep-extension|Tricep Extension|cable|triceps|forearms
overhead-tricep-extension|Overhead Tricep Extension|cable|triceps|
tricep-pushdown|Tricep Pushdown|cable|triceps|
skull-crusher|Skull Crusher|ez|triceps|
close-grip-bench|Close Grip Bench Press|barbell|triceps|chest,shoulders
lat-pull-down|Lat Pull Down|machine|lats|biceps,upperback,forearms
pull-up|Pull Up|body|lats|biceps,upperback,forearms
chin-up|Chin Up|body|lats,biceps|upperback,forearms
bent-over-row|Bent Over Row|barbell|lats,upperback|biceps,lowerback,forearms
low-row|Low Row|machine|lats,upperback|biceps,forearms
seated-cable-row|Seated Cable Row|cable|lats,upperback|biceps,forearms
single-arm-row|Single Arm Row|dumbbell|lats,upperback|biceps,forearms
t-bar-row|T-Bar Row|machine|lats,upperback|biceps,lowerback
straight-arm-pulldown|Straight Arm Pulldown|cable|lats|triceps
back-extension|Back Extension|body|lowerback|glutes,hams
close-grip-curl|Close Grip Curl|ez|biceps|forearms
wide-grip-curl|Wide Grip Curl|ez|biceps|forearms
dumbbell-curl|Dumbbell Curl|dumbbell|biceps|forearms
hammer-curl|Hammer Curl|dumbbell|biceps,forearms|
preacher-curl|Preacher Curl|ez|biceps|forearms
cable-curl|Cable Curl|cable|biceps|forearms
wrist-curl|Wrist Curl|dumbbell|forearms|
cable-crunch|Cable Crunch|cable|abs|obliques
hanging-leg-raise|Hanging Leg Raise|body|abs|obliques
russian-twist|Russian Twist|other|obliques|abs
`.trim().split('\n').map(l=>{const [id,name,eq,p,s]=l.split('|');return [id,{id,name,eq,p:p.split(','),s:s?s.split(','):[]}]}));

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(n,d=1)=>(+n||0).toLocaleString('en-GB',{maximumFractionDigits:d});
const e1rm=(kg,r)=>r<=0?0:r===1?kg:kg*(1+r/30);

/* Muscle map: each half is drawn right of x=100 and mirrored. */
const BASE='M100 8Q116 9 116 28Q114 42 107 47L107 56L93 56L93 47Q86 42 84 28Q84 9 100 8Z';
const LEG='M114 262L136 262Q137 286 133 300L115 300Q112 284 114 262ZM119 336L131 336L130 382L118 382Z';
const HAND='M161 206L169 204Q176 214 171 226Q164 226 161 216Z',FOOT='M118 377L130 377Q138 390 134 395L118 395Z';
const FRONT=[
['traps','M108 54Q113 60 124 63L105 67Z'],
['shoulders','M127 64Q146 63 150 83Q152 95 147 103Q137 94 129 85Q122 73 127 64Z'],
['chest','M102 71L121 68Q126 83 137 96Q131 112 116 112Q104 111 102 105Z'],
['biceps','M140 102Q149 106 151 120Q153 136 148 146Q141 140 138 124Q137 110 140 102Z'],
['triceps','M152 103Q160 118 156 139Q154 120 151 107Z'],
['forearms','M148 151Q157 146 160 158Q166 178 168 201L161 203Q150 178 148 151Z'],
['abs','M102 117L114 117Q115 124 114 129L102 129ZM102 132L114 132L114 144L102 144ZM102 147L114 147L115 160L102 160ZM102 163L116 163Q114 180 102 193Z'],
['obliques','M118 116Q129 114 134 106Q134 128 131 146Q130 160 134 173L120 181Q117 150 118 116Z'],
['quads','M122 191Q139 180 142 201Q146 236 136 272Q130 278 127 268Q120 230 122 191ZM118 204Q122 240 124 270Q118 280 112 270Q107 244 113 218Z'],
['adductors','M103 199L116 188Q113 208 107 238Q103 216 103 199Z'],
['calves','M132 296Q140 316 134 350L129 373Q126 340 128 300ZM115 298Q110 318 116 344L123 371Q124 330 122 300Z']];
const BACK=[
['traps','M102 50L107 53Q111 62 126 66Q118 84 110 96L102 128Z'],
['shoulders','M129 66Q146 63 150 83Q152 95 147 103Q136 92 125 80Q124 72 129 66Z'],
['upperback','M122 83Q130 88 137 99Q124 104 112 109Q115 95 122 83Z'],
['lats','M111 113Q126 108 138 103Q138 132 126 156Q116 160 108 148Q103 138 105 130Z'],
['triceps','M141 104Q152 104 154 122Q156 138 150 148Q142 142 139 126Z'],
['forearms','M148 152Q157 147 160 158Q166 178 168 201L161 203Q150 178 148 152Z'],
['lowerback','M102 134L106 151Q114 164 124 161L126 175Q112 176 102 188Z'],
['glutes','M102 193Q114 178 130 181Q144 196 138 216Q122 226 103 218Z'],
['hams','M124 226Q136 222 140 221Q142 250 134 280L127 283Q122 250 124 226ZM104 224L121 226Q119 256 123 283L115 285Q106 256 104 224Z'],
['calves','M127 292Q138 290 140 312Q138 334 130 346Q125 320 127 292ZM114 292Q123 290 124 296Q123 326 126 348Q114 336 111 316Z']];
const half=(parts,lv,x)=>{
 const d=parts.map(p=>p[1]).join('')+HAND+FOOT+LEG;
 const sil=`<path d="${d}" class="sil"/>`, m=`<path d="${LEG}" style="--l:0%"/><path d="${parts.filter(p=>p[0]==='quads'||p[0]==='hams'||p[0]==='calves').map(p=>p[1]).join('')}" class="gap"/>`+parts.map(([k,p])=>`<path d="${p}" style="--l:${Math.round((lv[k]||0)*100)}%"/>`).join('')+`<path d="${HAND}${FOOT}" style="--l:0%"/>`;
 const both=g=>g+`<g transform="matrix(-1 0 0 1 200 0)">${g}</g>`;
 return `<g transform="translate(${x} 0)"><path d="${BASE}" class="sil"/>${both(sil)}<path d="${BASE}" style="--l:0%"/>${both(m)}</g>`};
function bodyMap(lv,label='Muscles worked, front and back'){
 return `<svg class="body" viewBox="22 2 326 400" role="img" aria-label="${esc(label)}">${half(FRONT,lv,0)}${half(BACK,lv,170)}</svg>`}

/* credit: main muscle = 1 set, helping muscle = half a set */
function muscleSets(items,getEx){
 const m={};
 for(const it of items){const x=getEx(it.ex),n=it.sets.filter(s=>s.done!==false&&!s.warm).length;
  x.p.forEach(k=>m[k]=(m[k]||0)+n);x.s.forEach(k=>m[k]=(m[k]||0)+n/2)}
 return m}
const levels=m=>{const mx=Math.max(1,...Object.values(m));return Object.fromEntries(Object.entries(m).map(([k,v])=>[k,v?.18+.82*v/mx:0]))};

/* plates for one side of the bar */
const PLATES=[[25,'#d3202f',100],[20,'#2456c7',100],[15,'#f2be1a',88],[10,'#2f8f4e',74],[5,'#f4f1ec',54],[2.5,'#8b8586',42],[1.25,'#bdb7b7',32]];
function plates(side){const out=[];let r=Math.round(side*100)/100;for(const p of PLATES)while(r>=p[0]-.001){out.push(p);r-=p[0]}return {out,left:r}}

/* ---------- coaching ---------- */
/* Next weight up: the next one already used on a machine or cable stack, otherwise one normal step. */
function heavier(x,kg,used){
 if(x.eq==='machine'||x.eq==='cable'){const n=[...used].filter(k=>k>kg).sort((a,b)=>a-b)[0];if(n&&n<=kg*1.25)return n}
 return Math.round((kg+STEP[x.eq])*100)/100}
/* Target for one set, from the matching set last time. lo-hi is the rep range, days is the gap since. */
function target(x,p,lo,hi,days,used){
 if(!p)return {kg:0,r:lo,why:`First time here. Pick a weight you can lift ${lo} times with good form.`};
 const did=`${p.r} × ${num(p.kg,2)} kg last time`;
 if(!p.kg)return {kg:0,r:p.r+1,why:`You did ${p.r} last time. Go for one more.`};
 if(days>42){const st=x.eq==='dumbbell'?2:2.5;return {kg:Math.max(st,Math.floor(p.kg*.9/st)*st),r:lo,why:`${days} days since your last one, so ease back in a little lighter. You did ${did}.`}}
 if(days>21)return {kg:p.kg,r:p.r,why:`${days} days since your last one, so match it first. You did ${did}.`};
 if(p.e==='hard')return {kg:p.kg,r:Math.max(lo,p.r),why:`You did ${did} and called it hard. ${p.r<lo?`Build up to ${lo}`:'Match it'} before adding more.`};
 if(p.r>=hi||(p.e==='easy'&&p.r>=lo)){const kg=heavier(x,p.kg,used);return {kg,r:lo,why:`You did ${did}${p.e==='easy'?' and it felt easy':`, the top of your ${lo} to ${hi} range`}. Time to go heavier.`}}
 if(p.r<lo)return {kg:p.kg,r:lo,why:`You did ${did}. Same weight, get to ${lo}.`};
 return {kg:p.kg,r:p.r+1,why:`You did ${did}. One more rep, and at ${hi} you go heavier.`}}

/* Rough recovery: a hard session (8+ sets) empties a muscle, big muscles refill in 72 hours and small ones in 48. */
const BIG=new Set(['chest','lats','upperback','lowerback','glutes','quads','hams']);
function recovery(works,getEx,now=Date.now()){
 const tired={};
 for(const w of works){const h=(now-w.start)/36e5-(w.mins||0)/60;if(h>96)continue;
  for(const [k,n] of Object.entries(muscleSets(w.items,getEx)))tired[k]=(tired[k]||0)+Math.min(1,n/8)*Math.max(0,1-Math.max(0,h)/(BIG.has(k)?72:48))}
 return Object.fromEntries(Object.keys(MUSCLES).map(k=>[k,Math.max(0,Math.round(100*(1-(tired[k]||0))))]))}

/* Closest replacements: shared main muscles first, then shared helpers, then different equipment. */
function alternatives(x,all,skip){
 return all.filter(y=>y.id!==x.id&&!skip.has(y.id)&&y.p.some(k=>x.p.includes(k))).map(y=>{
  const main=y.p.filter(k=>x.p.includes(k)).length;
  return {y,score:(y.p[0]===x.p[0]?2:0)+2*main/Math.max(x.p.length,y.p.length)+y.s.filter(k=>x.s.includes(k)).length*.3+(y.eq!==x.eq?.2:0)}}).sort((a,b)=>b.score-a.score).slice(0,6).map(o=>o.y)}

/* One-sided, zoomed-in figure used as an exercise picture. */
const BACKSIDE=new Set(['traps','upperback','lats','triceps','lowerback','glutes','hams','calves']);
function fig(x){const k=x.p[0],back=BACKSIDE.has(k),lv={};x.s.forEach(m=>lv[m]=.35);x.p.forEach(m=>lv[m]=1);
 const vb=k==='calves'?'40 262 120 120':['quads','hams','glutes','adductors'].includes(k)?'35 160 130 130':['abs','obliques','forearms','lowerback'].includes(k)?'25 88 150 150':'25 34 150 150';
 return `<svg class="body fig" viewBox="${vb}" aria-hidden="true">${half(back?BACK:FRONT,lv,0)}</svg>`}

const roundTo=(kg,st)=>Math.max(st,Math.round(kg/st)*st);
const PLATED={barbell:2.5,ez:2.5,dumbbell:2,machine:5,cable:5,body:2.5,other:2.5};
/* Warm-up ladder for the first working weight. */
function warmups(x,kg){if(kg<20)return [];
 return [[.5,8],[.7,5],[.85,3]].slice(0,kg>=60?3:2).map(([f,r])=>({kg:roundTo(kg*f,PLATED[x.eq]),r,done:false,warm:true})).filter((s,i,a)=>s.kg<kg&&(!i||s.kg>a[i-1].kg))}

const FOCUS={auto:null,push:['chest','shoulders','triceps'],pull:['lats','upperback','traps','biceps','forearms','lowerback'],legs:['quads','hams','glutes','calves','adductors'],upper:['chest','shoulders','triceps','lats','upperback','biceps'],full:['chest','lats','upperback','shoulders','quads','hams','glutes','biceps','triceps','abs']};
/* Build a workout: rested muscles that are short of their weekly sets first, exercises you know preferred. */
function build({all,rec,week,goal,known,focus,count,skipEq,seed=0}){
 const need={};for(const k of Object.keys(MUSCLES)){const want=FOCUS[focus];
  need[k]=want?(want.includes(k)?goal:0):(rec[k]>=70?Math.max(1,goal-(week[k]||0))*(['forearms','traps','obliques','adductors'].includes(k)?.4:1):0)}
 const out=[],pool=all.filter(x=>!skipEq.includes(x.eq)&&x.p.length);
 while(out.length<count){
  const s=pool.filter(x=>!out.includes(x)&&x.p.some(k=>need[k]>0)).map((x,i)=>({x,v:(x.p.reduce((a,k)=>a+Math.max(0,need[k]),0)+x.s.reduce((a,k)=>a+Math.max(0,need[k])*.3,0))*(known.has(x.id)?1.4:1)*(1+seed*.35*(((i*7919+seed*104729)%97)/97))})).sort((a,b)=>b.v-a.v)[0];
  if(!s)break;out.push(s.x);s.x.p.forEach(k=>need[k]=need[k]*.35-.5);s.x.s.forEach(k=>need[k]*=.75)}
 return out.sort((a,b)=>(b.p.length+b.s.length)-(a.p.length+a.s.length))}

/* ---------- library: exercises.json beside the page (free-exercise-db, public domain), stretches per muscle, programmes ---------- */
const COOL={"chest":["chest-and-front-of-shoulder-stretch","behind-head-chest-stretch","elbows-back"],"shoulders":["shoulder-stretch","seated-front-deltoid","overhead-stretch"],"triceps":["overhead-triceps","triceps-stretch","tricep-side-stretch"],"biceps":["seated-biceps","standing-biceps-stretch"],"forearms":["kneeling-forearm-stretch","side-wrist-pull"],"traps":["side-neck-stretch","chin-to-chest-stretch"],"upperback":["upper-back-stretch","middle-back-stretch","upper-back-leg-grab"],"lats":["overhead-lat","one-handed-hang","child-s-pose"],"lowerback":["child-s-pose","hug-knees-to-chest","knee-across-the-body","seated-spinal-twist"],"abs":["one-half-locust","upward-stretch"],"obliques":["standing-lateral-stretch","side-lying-floor-stretch","seated-spinal-twist"],"glutes":["lying-glute","seated-glute","ankle-on-the-knee"],"quads":["standing-elevated-quad-stretch","lying-prone-quadriceps","kneeling-hip-flexor","on-your-side-quad-stretch"],"hams":["hamstring-stretch","seated-floor-hamstring-stretch","leg-up-hamstring-stretch","90-90-hamstring"],"adductors":["adductor-groin","side-lying-groin-stretch","the-straddle"],"calves":["calf-stretch-hands-against-wall","seated-calf-stretch","standing-soleus-and-achilles-stretch"]};
const HOLD=30; /* seconds a side, two rounds: ACSM says 10 to 30 s static holds, about 60 s a muscle */
/* Programmes follow the research summary: each muscle twice a week, roughly 10 to 20 hard sets a week, 5 to 20 reps, a rep or two short of failure, add weight when you reach the top of the range. Items are [exercise, sets, reps from, reps to]. */
const PROGRAMS=[
{id:'ppl',name:'Push / Pull / Legs',days:'3 or 6 days a week',level:'Intermediate',who:'You already train and want more sets per muscle.',
 blurb:'The split you already use. Push is chest, shoulders and triceps; Pull is back and biceps; Legs is legs. Run it once a week for about 10 sets per muscle, or twice for 15 to 20.',
 rounds:[['Push',[['bench-press',4,6,8],['incline-bench-press',3,8,12],['dumbbell-shoulder-press',3,8,12],['lateral-raise',4,12,15],['tricep-pushdown',3,10,15],['overhead-tricep-extension',3,10,15]]],
  ['Pull',[['deadlift',3,5,6],['lat-pull-down',3,8,12],['seated-cable-row',3,8,12],['face-pull',3,15,20],['dumbbell-curl',3,10,12],['hammer-curl',3,10,12]]],
  ['Legs',[['squat',4,6,8],['romanian-deadlift',3,8,10],['leg-press',3,10,12],['lying-leg-curl',3,10,12],['leg-extension',3,12,15],['calf-raise',4,12,15]]]]},
{id:'ul',name:'Upper / Lower',days:'4 days a week',level:'Intermediate',who:'Four gym days, every muscle twice.',
 blurb:'Two upper days and two lower days. The first pair is heavier and lower in reps, the second pair lighter and higher, so you get strength and size in the same week.',
 rounds:[['Upper A',[['bench-press',4,5,8],['bent-over-row',4,6,8],['overhead-press',3,6,10],['lat-pull-down',3,8,12],['dumbbell-curl',2,10,12],['skull-crusher',2,10,12]]],
  ['Lower A',[['squat',4,5,8],['romanian-deadlift',3,8,10],['leg-press',3,10,12],['lying-leg-curl',3,10,12],['calf-raise',4,10,15],['cable-crunch',3,12,15]]],
  ['Upper B',[['incline-bench-press',3,8,12],['seated-cable-row',3,10,12],['dumbbell-shoulder-press',3,10,12],['pull-up',3,6,10],['lateral-raise',3,12,15],['cable-curl',3,12,15],['tricep-pushdown',3,12,15]]],
  ['Lower B',[['deadlift',3,5,6],['bulgarian-split-squat',3,8,12],['leg-extension',3,12,15],['seated-leg-curl',3,12,15],['hip-thrust',3,8,12],['seated-calf-raise',4,12,15]]]]},
{id:'fb',name:'Full body, 3 days',days:'3 days a week',level:'Beginner to intermediate',who:'Three days a week, or coming back after a break.',
 blurb:'Every workout trains the whole body with one big lift per pattern. Three sessions give each muscle three light touches a week, which beginners grow well from.',
 rounds:[['Full body A',[['squat',3,6,10],['bench-press',3,6,10],['seated-cable-row',3,8,12],['lateral-raise',3,12,15],['hammer-curl',2,10,12]]],
  ['Full body B',[['deadlift',3,5,8],['overhead-press',3,6,10],['lat-pull-down',3,8,12],['leg-press',3,10,12],['tricep-pushdown',2,10,15]]],
  ['Full body C',[['front-squat',3,6,10],['incline-bench-press',3,8,12],['single-arm-row',3,8,12],['romanian-deadlift',3,8,10],['dumbbell-curl',2,10,12],['cable-crunch',2,12,15]]]]},
{id:'s55',name:'Strength 5×5',days:'3 days a week, A and B in turn',level:'Beginner',who:'You want the big lifts to go up fast.',
 blurb:'Three barbell lifts a session, five sets of five, and you add 2.5 kg every time you get all the reps. Simple, proven, and it builds the base for everything else.',
 rounds:[['5×5 A',[['squat',5,5,5],['bench-press',5,5,5],['bent-over-row',5,5,5]]],['5×5 B',[['squat',5,5,5],['overhead-press',5,5,5],['deadlift',1,5,5]]]]},
{id:'db',name:'Dumbbells only',days:'3 days a week',level:'Any',who:'Home, hotel, or a busy gym where the racks are taken.',
 blurb:'A full programme with nothing but a pair of dumbbells and a bench. Same rules: two sets short of failure, add weight at the top of the range.',
 rounds:[['Dumbbell push',[['dumbbell-bench-press',4,8,12],['dumbbell-shoulder-press',3,8,12],['incline-bench-press',3,10,12],['lateral-raise',3,12,15],['tricep-dumbbell-kickback',3,12,15]]],
  ['Dumbbell pull',[['single-arm-row',4,8,12],['dumbbell-incline-row',3,10,12],['shrug',3,10,15],['dumbbell-curl',3,10,12],['hammer-curl',3,10,12]]],
  ['Dumbbell legs',[['goblet-squat',4,10,12],['walking-lunge',3,10,12],['stiff-legged-dumbbell-deadlift',3,10,12],['dumbbell-step-ups',3,10,12],['standing-dumbbell-calf-raise',4,12,20]]]]},
{id:'mach',name:'Machines first',days:'3 days a week',level:'Beginner',who:'New to the gym and want to learn the moves safely.',
 blurb:'Machines fix the path of the weight, so you can push hard without worrying about balance. Run it for six to eight weeks, then move to Full body or Upper / Lower.',
 rounds:[['Machines A',[['leg-press',3,10,12],['chest-press',3,10,12],['lat-pull-down',3,10,12],['shoulder-press-machine',3,10,12],['seated-leg-curl',3,12,15],['cable-crunch',2,12,15]]],
  ['Machines B',[['hack-squat',3,10,12],['pec-deck',3,12,15],['low-row',3,10,12],['leg-extension',3,12,15],['rear-delt-fly',3,12,15],['tricep-pushdown',2,12,15],['cable-curl',2,12,15]]]]}];
async function loadDB(){try{const r=await fetch('exercises.json');if(!r.ok)return false;const l=await r.json();
 for(const x of l){const o=LIB[x.id];if(o)Object.assign(o,{k:x.k,lvl:x.lvl,mech:x.mech,force:x.force,steps:x.steps,img:x.img});else LIB[x.id]={...x,p:x.p.filter(k=>MUSCLES[k]),s:x.s.filter(k=>MUSCLES[k])}}
 return true}catch{return false}}

const VID={"front-dumbbell-raise":["shoulders",0,8.08],"overhead-press":["shoulders",8.08,18.08],"barbell-shoulder-press":["shoulders",8.08,18.08],"front-cable-raise":["shoulders",18.08,28.08],"cable-seated-lateral-raise":["shoulders",28.08,34.08],"reverse-flyes":["shoulders",34.08,43.54],"upright-barbell-row":["shoulders",43.54,53.54],"shrug":["shoulders",53.54,62.58],"dumbbell-shoulder-press":["shoulders",62.58,72.58],"shoulder-press-machine":["shoulders",72.58,82.58],"leverage-shoulder-press":["shoulders",72.58,82.58],"rear-delt-fly":["shoulders",82.58,89.88],"cable-lateral-raise":["shoulders",89.88,99.88],"lateral-raise":["shoulders",99.88,109.88],"barbell-shrug":["shoulders",109.88,119.88],"middle-back-shrug":["shoulders",119.88,129.88],"face-pull":["shoulders",129.88,138.29],"flys":["chest",0,10.0],"dumbbell-flyes":["chest",0,10.0],"incline-cable-flye":["chest",10.0,20.0],"machine-bench-press":["chest",20.0,30.0],"low-cable-crossover":["chest",30.0,40.0],"flat-bench-cable-flyes":["chest",40.0,49.67],"incline-cable-chest-press":["chest",49.67,59.67],"leverage-incline-chest-press":["chest",59.67,69.67],"bench-press":["chest",69.67,79.67],"dips":["chest",79.67,89.67],"dumbbell-bench-press":["chest",89.67,99.67],"incline-barbell-press":["chest",99.67,109.67],"incline-bench-press":["chest",109.67,119.67],"chest-press":["chest",119.67,123.38],"bent-over-row":["back",0,10.0],"single-arm-row":["back",10.0,20.0],"bent-over-two-dumbbell-row":["back",20.0,30.0],"lat-pull-down":["back",30.0,40.0],"seated-cable-row":["back",40.0,50.0],"straight-arm-pulldown":["back",50.0,60.0],"leverage-high-row":["back",60.0,70.0],"deadlift":["back",70.0,80.0],"low-row":["back",80.0,90.0],"v-bar-pullup":["back",90.0,100.0],"pull-up":["back",100.0,110.0],"sumo-deadlift":["legs",0,10.0],"squat":["legs",10.0,20.0],"smith-machine-squat":["legs",20.0,30.0],"smith-single-leg-split-squat":["legs",30.0,40.0],"bulgarian-split-squat":["legs",40.0,50.0],"hack-squat":["legs",50.0,60.0],"hip-abduction":["legs",60.0,70.0],"romanian-deadlift":["legs",70.0,80.0],"seated-calf-raise":["legs",80.0,90.0],"calf-raise":["legs",90.0,100.0],"front-squat":["legs",100.0,110.0],"barbell-lunge":["legs",110.0,120.0],"dumbbell-rear-lunge":["legs",120.0,130.0],"walking-lunge":["legs",130.0,140.0],"barbell-walking-lunge":["legs",140.0,150.0],"lying-leg-curl":["legs",150.0,160.0],"seated-leg-curl":["legs",160.0,170.0],"standing-leg-curl":["legs",170.0,180.0],"leg-press":["legs",180.0,190.0],"hip-thrust":["legs",190.0,200.0],"hip-adduction":["legs",200.0,210.0],"triceps-pushdown-v-bar-attachment":["arms",0,10.0],"tricep-pushdown":["arms",10.0,18.33],"triceps-overhead-extension-with-rope":["arms",18.33,28.33],"dumbbell-alternate-bicep-curl":["arms",28.33,38.33],"lying-triceps-press":["arms",38.33,48.33],"skull-crusher":["arms",48.33,58.33],"tricep-dumbbell-kickback":["arms",58.33,68.33],"close-grip-curl":["arms",68.33,78.33],"wide-grip-curl":["arms",68.33,78.33],"barbell-curl":["arms",68.33,78.33],"preacher-curl":["arms",78.33,88.33],"cable-curl":["arms",88.33,98.33],"cable-hammer-curls-rope-attachment":["arms",98.33,105.67],"overhead-tricep-extension":["arms",105.67,115.67],"lying-dumbbell-tricep-extension":["arms",115.67,125.67],"one-arm-dumbbell-preacher-curl":["arms",125.67,134.0],"dumbbell-curl":["arms",134.0,144.0],"hammer-curl":["arms",144.0,154.0],"tricep-extension":["arms",154.0,164.0],"cable-one-arm-tricep-extension":["arms",164.0,173.0]};
const VBY={"dumbbell-alternate-bicep-curl":"Goulart","barbell-lunge":"Goulart","barbell-walking-lunge":"Goulart","bench-press":"Goulart","dumbbell-bench-press":"Goulart","single-arm-row":"Goulart","bent-over-two-dumbbell-row":"Goulart","bent-over-row":"Goulart","rear-delt-fly":"Goulart","cable-curl":"Goulart","close-grip-curl":"Goulart","wide-grip-curl":"Goulart","barbell-curl":"Goulart","dumbbell-curl":"Goulart","bulgarian-split-squat":"Goulart","incline-cable-chest-press":"Goulart","flat-bench-cable-flyes":"Goulart","incline-cable-flye":"Goulart","deadlift":"Goulart","dips":"Goulart","dumbbell-rear-lunge":"Goulart","walking-lunge":"Goulart","overhead-tricep-extension":"Goulart","face-pull":"Goulart","machine-bench-press":"Goulart","flys":"Goulart","dumbbell-flyes":"Goulart","front-cable-raise":"Goulart","front-dumbbell-raise":"Goulart","front-squat":"Goulart","hack-squat":"Goulart","hammer-curl":"Goulart","cable-hammer-curls-rope-attachment":"Goulart","hip-thrust":"Goulart","incline-barbell-press":"Goulart","incline-bench-press":"Goulart","lat-pull-down":"Goulart","lateral-raise":"Goulart","cable-lateral-raise":"Goulart","lying-leg-curl":"Goulart","seated-leg-curl":"Goulart","standing-leg-curl":"Goulart","leg-press":"Goulart","leverage-incline-chest-press":"Goulart","chest-press":"gustavo5","low-cable-crossover":"Goulart","hip-abduction":"Goulart","cable-seated-lateral-raise":"Goulart","cable-one-arm-tricep-extension":"Goulart","triceps-overhead-extension-with-rope":"Goulart","reverse-flyes":"Goulart","preacher-curl":"Goulart","v-bar-pullup":"Goulart","pull-up":"Goulart","romanian-deadlift":"Goulart","low-row":"Goulart","seated-cable-row":"Goulart","hip-adduction":"Goulart","overhead-press":"Goulart","barbell-shoulder-press":"Goulart","dumbbell-shoulder-press":"Goulart","shoulder-press-machine":"Goulart","leverage-shoulder-press":"Goulart","middle-back-shrug":"Goulart","barbell-shrug":"Goulart","shrug":"Goulart","one-arm-dumbbell-preacher-curl":"Goulart","seated-calf-raise":"Goulart","lying-dumbbell-tricep-extension":"Goulart","skull-crusher":"Goulart","smith-single-leg-split-squat":"Goulart","smith-machine-squat":"Goulart","squat":"Goulart","calf-raise":"Goulart","straight-arm-pulldown":"Goulart","sumo-deadlift":"Goulart","tricep-dumbbell-kickback":"Goulart","tricep-pushdown":"Goulart","tricep-extension":"Goulart","triceps-pushdown-v-bar-attachment":"Goulart","upright-barbell-row":"Goulart","lying-triceps-press":"Goulart","leverage-high-row":"Goulart"};

/* ---------- more programmes. Sets × rep range per exercise; the app turns each day into a routine. ---------- */
const GOALS={beginner:'Starting out',muscle:'Build muscle',strength:'Get stronger',focus:'Focus areas',time:'Short on time',home:'Home and dumbbells',group:'Train together'};
const G0={ppl:'muscle',ul:'muscle',fb:'beginner',s55:'strength',db:'home',mach:'beginner'};
PROGRAMS.forEach(p=>p.goal??=G0[p.id]||'muscle');
PROGRAMS.push(
{id:'start3',goal:'beginner',name:'Beginner barbell A / B',days:'3 days a week',level:'Beginner',who:'Your first months with a barbell.',blurb:'Two short sessions that alternate: A, B, A one week and B, A, B the next. Five main lifts, five reps, add weight every session while it keeps moving.',
 rounds:[['Beginner A',[['squat',3,5,5],['bench-press',3,5,5],['deadlift',1,5,5],['plank',3,30,45]]],['Beginner B',[['squat',3,5,5],['overhead-press',3,5,5],['bent-over-row',3,5,5],['chin-up',3,5,8]]]]},
{id:'fb2',goal:'beginner',name:'Full body, twice a week',days:'2 days a week',level:'Beginner',who:'Two gym days is all you have.',blurb:'Research shows two full-body days keep you growing when each muscle gets enough hard sets. Every session hits the whole body, with the second day swapping the big lifts.',
 rounds:[['Full body 1',[['squat',3,6,10],['bench-press',3,6,10],['seated-cable-row',3,8,12],['romanian-deadlift',3,8,12],['lateral-raise',3,12,15],['cable-crunch',3,12,15]]],['Full body 2',[['leg-press',3,10,12],['overhead-press',3,6,10],['lat-pull-down',3,8,12],['lying-leg-curl',3,10,12],['dumbbell-curl',3,10,12],['tricep-pushdown',3,10,12]]]]},
{id:'learn',goal:'beginner',name:'First month: learn the moves',days:'3 days a week',level:'Beginner',who:'You want to learn technique before loading up.',blurb:'Machines and dumbbells, higher reps, a weight you could do three more with. Watch the clip on each exercise, then add a little every week.',
 rounds:[['Learn: legs and core',[['goblet-squat',3,10,12],['leg-press',3,12,15],['lying-leg-curl',3,12,15],['calf-raise',3,12,15],['dead-bug',3,8,10]]],['Learn: push',[['chest-press',3,10,12],['dumbbell-shoulder-press',3,10,12],['pec-deck',3,12,15],['tricep-pushdown',3,12,15],['plank',3,30,45]]],['Learn: pull',[['lat-pull-down',3,10,12],['seated-cable-row',3,10,12],['face-pull',3,15,20],['dumbbell-curl',3,12,15],['back-extension',3,12,15]]]]},
{id:'w531',goal:'strength',name:'Main lift plus assistance',days:'4 days a week',level:'Intermediate',who:'You like one big lift a day and steady monthly progress.',blurb:'Each day is built around one of the four main lifts, trained heavy in a 3 to 5 rep range, then 5 sets of lighter work on the same lift, then assistance. Add 2.5 kg to upper lifts and 5 kg to lower lifts each month.',
 rounds:[['Squat day',[['squat',3,3,5],['squat',5,8,10],['lying-leg-curl',3,10,12],['hanging-leg-raise',3,10,15]]],['Bench day',[['bench-press',3,3,5],['bench-press',5,8,10],['bent-over-row',4,8,10],['dips',3,8,12]]],['Deadlift day',[['deadlift',3,3,5],['deadlift',5,6,8],['front-squat',3,6,8],['back-extension',3,12,15]]],['Press day',[['overhead-press',3,3,5],['overhead-press',5,8,10],['chin-up',4,6,10],['lateral-raise',3,12,15]]]]},
{id:'pb4',goal:'strength',name:'Powerbuilding',days:'4 days a week',level:'Intermediate',who:'You want big numbers and the physique to match.',blurb:'Heavy compound first, 4 sets of 4 to 6, then size work in the 8 to 15 range. Upper and lower, twice each.',
 rounds:[['Power upper',[['bench-press',4,4,6],['bent-over-row',4,4,6],['overhead-press',3,6,8],['lat-pull-down',3,8,12],['skull-crusher',3,8,12],['dumbbell-curl',3,8,12]]],['Power lower',[['squat',4,4,6],['romanian-deadlift',3,6,8],['leg-press',3,10,12],['lying-leg-curl',3,10,12],['calf-raise',4,10,12]]],['Build upper',[['incline-bench-press',4,8,12],['seated-cable-row',4,8,12],['lateral-raise',4,12,15],['flys',3,12,15],['face-pull',3,15,20],['hammer-curl',3,10,12],['tricep-pushdown',3,10,15]]],['Build lower',[['deadlift',3,4,6],['hack-squat',3,8,12],['walking-lunge',3,10,12],['leg-extension',3,12,15],['seated-calf-raise',4,12,15],['cable-crunch',3,12,15]]]]},
{id:'tier',goal:'strength',name:'Three tiers',days:'3 days a week',level:'Intermediate',who:'You want strength and size in one simple rule.',blurb:'Tier 1 is the main lift, heavy, 5 sets of 3. Tier 2 is a second compound, 3 sets of 10. Tier 3 is isolation, 3 sets of 15. When you hit every rep, add weight to that tier.',
 rounds:[['Tier day 1',[['squat',5,3,3],['bench-press',3,10,10],['lat-pull-down',3,15,15],['lateral-raise',3,15,15]]],['Tier day 2',[['overhead-press',5,3,3],['deadlift',3,10,10],['dumbbell-curl',3,15,15],['leg-extension',3,15,15]]],['Tier day 3',[['bench-press',5,3,3],['squat',3,10,10],['seated-cable-row',3,15,15],['tricep-pushdown',3,15,15]]]]},
{id:'texas',goal:'strength',name:'Volume, light, intensity',days:'3 days a week',level:'Advanced',who:'Beginner gains have stopped and you want a weekly wave.',blurb:'Monday is volume: 5 sets of 5 at 90 percent of your best 5. Wednesday is light and quick. Friday is one heavy set of 5 that beats last week.',
 rounds:[['Volume day',[['squat',5,5,5],['bench-press',5,5,5],['deadlift',1,5,5],['bent-over-row',3,8,10]]],['Light day',[['squat',2,5,5],['overhead-press',3,5,5],['chin-up',3,8,10],['back-extension',3,10,12]]],['Intensity day',[['squat',1,5,5],['bench-press',1,5,5],['deadlift',1,3,5],['lateral-raise',3,12,15]]]]},
{id:'ppl6',goal:'muscle',name:'Push / Pull / Legs, A and B',days:'6 days a week',level:'Advanced',who:'You train six days and want variety across the week.',blurb:'Six different sessions. The A days are heavier and barbell-led, the B days are lighter with more dumbbell and cable work, so every muscle gets two different angles each week.',
 rounds:[['Push A',[['bench-press',4,5,8],['overhead-press',3,6,10],['incline-bench-press',3,8,12],['lateral-raise',3,12,15],['skull-crusher',3,8,12]]],['Pull A',[['deadlift',3,4,6],['pull-up',3,6,10],['bent-over-row',3,6,10],['face-pull',3,15,20],['close-grip-curl',3,8,12]]],['Legs A',[['squat',4,5,8],['romanian-deadlift',3,8,10],['leg-press',3,10,12],['lying-leg-curl',3,10,12],['calf-raise',4,10,12]]],['Push B',[['dumbbell-bench-press',4,8,12],['arnold-press',3,10,12],['low-cable-crossover',3,12,15],['cable-lateral-raise',4,12,20],['overhead-tricep-extension',3,10,15],['tricep-pushdown',2,12,15]]],['Pull B',[['lat-pull-down',4,8,12],['seated-cable-row',3,10,12],['single-arm-row',3,10,12],['rear-delt-fly',3,15,20],['hammer-curl',3,10,12],['preacher-curl',2,12,15]]],['Legs B',[['hack-squat',4,8,12],['bulgarian-split-squat',3,10,12],['seated-leg-curl',3,12,15],['leg-extension',3,12,15],['hip-thrust',3,10,12],['seated-calf-raise',4,12,15]]]]},
{id:'phul',goal:'muscle',name:'Power and hypertrophy, upper / lower',days:'4 days a week',level:'Intermediate',who:'Two heavy days, two pump days.',blurb:'Power upper and power lower in the 3 to 5 rep range early in the week, then hypertrophy upper and lower at 8 to 15 reps later, when you are fresher for volume than for weight.',
 rounds:[['Power upper',[['bench-press',4,3,5],['bent-over-row',4,3,5],['overhead-press',3,5,8],['lat-pull-down',3,6,10],['close-grip-curl',3,6,10],['skull-crusher',3,6,10]]],['Power lower',[['squat',4,3,5],['deadlift',3,3,5],['leg-press',4,10,15],['lying-leg-curl',4,6,10],['calf-raise',4,6,10]]],['Hypertrophy upper',[['incline-barbell-press',4,8,12],['flys',3,10,12],['seated-cable-row',4,8,12],['single-arm-row',3,10,12],['lateral-raise',3,8,12],['dumbbell-curl',3,10,15],['tricep-extension',3,10,15]]],['Hypertrophy lower',[['front-squat',4,8,12],['bulgarian-split-squat',3,10,12],['leg-extension',3,10,15],['seated-leg-curl',3,10,15],['seated-calf-raise',4,8,12]]]]},
{id:'bro5',goal:'muscle',name:'One muscle a day',days:'5 days a week',level:'Intermediate',who:'You like to destroy one body part per session.',blurb:'The classic bodybuilding split: chest, back, shoulders, legs, arms. Each muscle gets 15 to 20 sets in one go and a full week to recover. Works best when you can train five days without missing.',
 rounds:[['Chest',[['bench-press',4,6,10],['incline-bench-press',4,8,12],['decline-bench-press',3,8,12],['flys',3,12,15],['low-cable-crossover',3,12,15],['push-up',2,15,20]]],['Back',[['deadlift',3,5,6],['pull-up',4,6,10],['bent-over-row',4,8,10],['lat-pull-down',3,10,12],['seated-cable-row',3,10,12],['straight-arm-pulldown',3,12,15]]],['Shoulders',[['overhead-press',4,6,10],['dumbbell-shoulder-press',3,8,12],['lateral-raise',4,12,15],['front-dumbbell-raise',3,12,15],['rear-delt-fly',4,15,20],['shrug',4,10,12]]],['Legs',[['squat',4,6,10],['leg-press',4,10,12],['romanian-deadlift',3,8,12],['leg-extension',3,12,15],['lying-leg-curl',3,12,15],['calf-raise',5,10,15]]],['Arms',[['close-grip-bench',4,6,10],['close-grip-curl',4,8,10],['skull-crusher',3,10,12],['preacher-curl',3,10,12],['tricep-pushdown',3,12,15],['hammer-curl',3,12,15],['wrist-curl',3,15,20]]]]},
{id:'arnold',goal:'muscle',name:'Chest and back / shoulders and arms / legs',days:'6 days a week',level:'Advanced',who:'Antagonist pairs, high volume, old-school.',blurb:'Chest with back, shoulders with arms, then legs, each twice a week. Pair the chest and back moves as supersets to keep the pace high.',
 rounds:[['Chest and back',[['bench-press',4,6,10],['pull-up',4,6,10],['incline-bench-press',3,8,12],['bent-over-row',3,8,12],['flys',3,12,15],['seated-cable-row',3,10,12]]],['Shoulders and arms',[['overhead-press',4,6,10],['lateral-raise',4,12,15],['rear-delt-fly',3,15,20],['close-grip-curl',3,8,12],['skull-crusher',3,8,12],['hammer-curl',3,10,12],['tricep-pushdown',3,10,15]]],['Legs',[['squat',4,6,10],['romanian-deadlift',3,8,12],['leg-press',3,10,12],['leg-extension',3,12,15],['lying-leg-curl',3,12,15],['calf-raise',5,10,15]]]]},
{id:'ul5',goal:'muscle',name:'Upper / lower / push / pull / legs',days:'5 days a week',level:'Intermediate',who:'Five days, every muscle twice, no day repeated.',blurb:'The two most popular splits joined together. Upper and lower early in the week, then push, pull and legs. Every muscle gets hit twice and nothing is trained on back-to-back days.',
 rounds:[['Upper',[['bench-press',4,5,8],['bent-over-row',4,5,8],['overhead-press',3,8,10],['lat-pull-down',3,8,12],['dumbbell-curl',2,10,12],['tricep-pushdown',2,10,12]]],['Lower',[['squat',4,5,8],['romanian-deadlift',3,8,10],['leg-press',3,10,12],['seated-leg-curl',3,10,12],['calf-raise',4,10,15]]],['Push',[['incline-bench-press',4,8,12],['dumbbell-shoulder-press',3,8,12],['flys',3,12,15],['lateral-raise',4,12,15],['overhead-tricep-extension',3,10,15]]],['Pull',[['deadlift',3,4,6],['pull-up',3,6,10],['seated-cable-row',3,10,12],['face-pull',3,15,20],['hammer-curl',3,10,12],['preacher-curl',2,12,15]]],['Legs',[['hack-squat',4,8,12],['bulgarian-split-squat',3,10,12],['lying-leg-curl',3,12,15],['leg-extension',3,12,15],['hip-thrust',3,10,12],['seated-calf-raise',4,12,15]]]]},
{id:'fb3',goal:'muscle',name:'Full body, three days',days:'3 days a week',level:'Intermediate',who:'Three days and you want every muscle three times a week.',blurb:'Each day has a squat, a push, a pull and a hinge, in different forms, so your whole body gets about 12 hard sets a week per muscle.',
 rounds:[['Full body A',[['squat',4,6,8],['bench-press',4,6,8],['seated-cable-row',3,8,12],['romanian-deadlift',3,8,10],['lateral-raise',3,12,15],['cable-crunch',3,12,15]]],['Full body B',[['deadlift',3,4,6],['overhead-press',4,6,10],['lat-pull-down',3,8,12],['leg-press',3,10,12],['dumbbell-curl',3,10,12],['tricep-pushdown',3,10,12]]],['Full body C',[['front-squat',3,6,8],['incline-bench-press',3,8,12],['bent-over-row',3,8,10],['lying-leg-curl',3,10,12],['face-pull',3,15,20],['calf-raise',4,10,15]]]]},
{id:'arms',goal:'focus',name:'Arm specialisation',days:'2 extra days a week',level:'Intermediate',who:'Your arms lag behind the rest of you.',blurb:'Two arm days to add to a split, pushing biceps and triceps to about 20 sets a week each for six to eight weeks. Keep everything else at maintenance while you do.',
 rounds:[['Arms: heavy',[['close-grip-bench',4,6,8],['close-grip-curl',4,6,8],['skull-crusher',3,8,10],['preacher-curl',3,8,10],['wrist-curl',3,12,15]]],['Arms: pump',[['tricep-pushdown',4,12,15],['cable-curl',4,12,15],['overhead-tricep-extension',3,12,15],['hammer-curl',3,12,15],['concentration-curls',2,15,20],['tricep-extension',2,15,20]]]]},
{id:'glutes',goal:'focus',name:'Glutes and legs focus',days:'4 days a week',level:'Intermediate',who:'Lower body first, upper body kept ticking over.',blurb:'Three lower days built around hip thrusts, squats and hinges, with one upper day to keep the top half. Glutes grow from heavy thrusts and deep squats, not from tiny kickbacks alone.',
 rounds:[['Glutes: thrust',[['hip-thrust',4,8,12],['bulgarian-split-squat',3,10,12],['romanian-deadlift',3,8,12],['hip-abduction',3,15,20],['glute-kickback',3,12,15]]],['Upper, maintain',[['bench-press',3,6,10],['lat-pull-down',3,8,12],['dumbbell-shoulder-press',3,8,12],['seated-cable-row',3,10,12],['dumbbell-curl',2,10,12],['tricep-pushdown',2,10,12]]],['Glutes: squat',[['squat',4,6,10],['leg-press',3,10,15],['walking-lunge',3,10,12],['leg-extension',3,12,15],['calf-raise',4,12,15]]],['Glutes: hinge',[['sumo-deadlift',4,5,8],['good-morning',3,8,10],['lying-leg-curl',3,10,12],['single-leg-glute-bridge',3,12,15],['back-extension',3,12,15]]]]},
{id:'chestback',goal:'focus',name:'Chest and back builder',days:'4 days a week',level:'Intermediate',who:'You want a bigger chest and a wider back.',blurb:'Chest and back each get two days and about 20 sets a week, in heavy and light flavours. Legs and shoulders stay on one day each.',
 rounds:[['Chest heavy',[['bench-press',4,5,8],['incline-barbell-press',4,6,10],['dips',3,8,12],['lateral-raise',3,12,15],['tricep-pushdown',3,10,15]]],['Back heavy',[['deadlift',3,4,6],['bent-over-row',4,6,8],['pull-up',4,6,10],['face-pull',3,15,20],['close-grip-curl',3,8,12]]],['Chest and shoulders light',[['incline-bench-press',4,10,12],['flys',3,12,15],['low-cable-crossover',3,12,15],['dumbbell-shoulder-press',3,10,12],['rear-delt-fly',3,15,20]]],['Back and legs light',[['lat-pull-down',4,10,12],['seated-cable-row',3,10,12],['straight-arm-pulldown',3,12,15],['leg-press',3,10,12],['lying-leg-curl',3,10,12],['hammer-curl',3,10,12]]]]},
{id:'delts',goal:'focus',name:'Shoulders and upper chest',days:'4 days a week',level:'Intermediate',who:'You want the wide, capped look.',blurb:'Side delts respond to lots of sets, so lateral raises appear three times a week. Upper chest leads the pressing. Legs and back are kept, not pushed.',
 rounds:[['Delts: press',[['overhead-press',4,5,8],['incline-bench-press',4,8,12],['lateral-raise',4,12,15],['front-dumbbell-raise',3,12,15],['overhead-tricep-extension',3,10,15]]],['Back and biceps',[['pull-up',4,6,10],['seated-cable-row',3,10,12],['rear-delt-fly',4,15,20],['face-pull',3,15,20],['dumbbell-curl',3,10,12]]],['Delts: raise',[['arnold-press',3,8,12],['cable-lateral-raise',4,12,20],['incline-barbell-press',3,8,12],['upright-barbell-row',3,10,12],['lateral-raise',3,15,20],['tricep-pushdown',3,10,15]]],['Legs',[['squat',4,6,10],['romanian-deadlift',3,8,10],['leg-press',3,10,12],['lying-leg-curl',3,10,12],['calf-raise',4,10,15]]]]},
{id:'core',goal:'focus',name:'Core and carry',days:'2 extra days a week',level:'Beginner',who:'A stronger middle for every other lift.',blurb:'Two short add-on sessions. One is about resisting movement, planks and anti-rotation, the other about moving under load. Do them after a lift or on rest days.',
 rounds:[['Core: brace',[['plank',3,30,60],['pallof-press',3,10,12],['dead-bug',3,8,12],['back-extension',3,12,15]]],['Core: move',[['cable-crunch',4,12,15],['hanging-leg-raise',3,10,15],['russian-twist',3,15,20],['crunches',3,15,20]]]]},
{id:'min30',goal:'time',name:'30-minute express',days:'3 days a week',level:'Intermediate',who:'In and out in half an hour.',blurb:'Five exercises a session, paired as supersets: do one, go straight to the other, then rest 60 to 90 seconds. Four sets of each and you are done in thirty minutes.',
 rounds:[['Express: legs and push',[['squat',4,6,10],['bench-press',4,6,10],['romanian-deadlift',3,8,12],['dumbbell-shoulder-press',3,8,12],['cable-crunch',3,12,15]]],['Express: pull and arms',[['deadlift',3,4,6],['lat-pull-down',4,8,12],['seated-cable-row',3,8,12],['dumbbell-curl',3,10,12],['tricep-pushdown',3,10,12]]],['Express: full body',[['leg-press',4,10,12],['incline-bench-press',4,8,12],['single-arm-row',3,10,12],['lateral-raise',3,12,15],['lying-leg-curl',3,10,12]]]]},
{id:'lean',goal:'time',name:'Lean out circuits',days:'4 days a week',level:'Intermediate',who:'Dropping fat without losing muscle.',blurb:'Two strength days keep your muscle while you eat less, and two circuit days burn energy: run the exercises as a circuit, 30 seconds rest, three rounds. Lifting heavy is what keeps the muscle. The circuits are the extra.',
 rounds:[['Lean: strength upper',[['bench-press',4,5,8],['bent-over-row',4,5,8],['overhead-press',3,6,10],['lat-pull-down',3,8,12]]],['Lean: circuit A',[['goblet-squat',3,15,15],['push-up',3,12,15],['walking-lunge',3,12,12],['seated-cable-row',3,12,15],['russian-twist',3,20,20]]],['Lean: strength lower',[['squat',4,5,8],['romanian-deadlift',3,6,10],['leg-press',3,10,12],['calf-raise',3,10,15]]],['Lean: circuit B',[['dumbbell-step-ups',3,12,12],['dumbbell-shoulder-press',3,12,15],['dumbbell-squat',3,15,15],['face-pull',3,15,20],['plank',3,45,60]]]]},
{id:'body',goal:'home',name:'No equipment at all',days:'3 days a week',level:'Beginner',who:'Travelling, or no gym this week.',blurb:'Bodyweight only. Progress by adding reps, slowing the lowering, or moving the feet higher on push-ups. Log reps and use 0 kg, or your body weight, as the load.',
 rounds:[['Bodyweight A',[['bodyweight-squat',4,15,20],['push-up',4,10,15],['single-leg-glute-bridge',3,12,15],['plank',3,30,60],['dead-bug',3,8,12]]],['Bodyweight B',[['walking-lunge',3,12,15],['push-ups-with-feet-elevated',3,8,12],['push-ups-close-triceps-position',3,8,12],['step-up-with-knee-raise',3,10,12],['crunches',3,15,20]]],['Bodyweight C',[['bodyweight-squat',4,15,25],['decline-push-up',3,8,12],['glute-kickback',3,12,15],['russian-twist',3,15,20],['plank',3,45,60]]]]},
{id:'joints',goal:'home',name:'Joint-friendly',days:'3 days a week',level:'Beginner',who:'Knees, shoulders or back complain at heavy barbell work.',blurb:'Machines, cables and dumbbells in the 10 to 15 range, no deep barbell loading. Still enough volume to grow. Stop a rep short of grinding, and stretch after every session.',
 rounds:[['Gentle: legs',[['leg-press',3,10,15],['seated-leg-curl',3,12,15],['leg-extension',3,12,15],['hip-abduction',3,15,20],['seated-calf-raise',3,12,15]]],['Gentle: push',[['chest-press',3,10,12],['shoulder-press-machine',3,10,12],['pec-deck',3,12,15],['cable-lateral-raise',3,12,15],['tricep-pushdown',3,12,15]]],['Gentle: pull',[['lat-pull-down',3,10,12],['seated-cable-row',3,10,12],['face-pull',3,15,20],['cable-curl',3,12,15],['back-extension',3,12,15]]]]},
{id:'athlete',goal:'strength',name:'Athletic strength',days:'3 days a week',level:'Intermediate',who:'You play a sport and want to be stronger on the pitch.',blurb:'Compound lifts, single-leg work and carries. Lower reps on the big lifts, nothing to failure, two days between sessions so you can still train your sport.',
 rounds:[['Athlete 1',[['squat',4,3,5],['bench-press',4,4,6],['bulgarian-split-squat',3,6,8],['chin-up',3,6,10],['pallof-press',3,10,12]]],['Athlete 2',[['deadlift',4,3,5],['overhead-press',4,4,6],['dumbbell-step-ups',3,6,8],['bent-over-row',3,6,8],['hanging-leg-raise',3,8,12]]],['Athlete 3',[['front-squat',4,3,5],['dumbbell-bench-press',3,6,8],['hip-thrust',3,6,8],['single-arm-row',3,8,10],['plank',3,30,60]]]]},
{id:'crew3',goal:'group',name:'Train together, three days',days:'3 days a week',level:'All levels',who:'A group who lift the same session at their own weights.',blurb:'Built for a crew. Every exercise has a machine or dumbbell version anyone can scale, no spotter needed, and sets are even so you can rotate stations. Each person logs their own weights and the coach advises each of you separately.',
 rounds:[['Crew: push',[['chest-press',4,8,12],['incline-bench-press',3,8,12],['dumbbell-shoulder-press',3,8,12],['lateral-raise',3,12,15],['tricep-pushdown',3,10,15]]],['Crew: pull',[['lat-pull-down',4,8,12],['seated-cable-row',3,8,12],['single-arm-row',3,10,12],['face-pull',3,15,20],['dumbbell-curl',3,10,12]]],['Crew: legs',[['leg-press',4,8,12],['goblet-squat',3,10,12],['lying-leg-curl',3,10,12],['leg-extension',3,12,15],['calf-raise',4,12,15]]]]},
{id:'crew4',goal:'group',name:'Train together, four days',days:'4 days a week',level:'All levels',who:'Your crew trains four days and shares one plan.',blurb:'Upper and lower twice, with heavier work first in the week. Everything scales from a first-timer to an experienced lifter, so you all do the same session side by side.',
 rounds:[['Crew: upper heavy',[['bench-press',4,5,8],['bent-over-row',4,6,8],['dumbbell-shoulder-press',3,8,10],['lat-pull-down',3,8,10],['close-grip-curl',2,8,10],['skull-crusher',2,8,10]]],['Crew: lower heavy',[['squat',4,5,8],['romanian-deadlift',3,6,8],['leg-press',3,8,10],['lying-leg-curl',3,8,10],['calf-raise',4,8,12]]],['Crew: upper pump',[['incline-bench-press',3,10,12],['seated-cable-row',3,10,12],['pec-deck',3,12,15],['lateral-raise',3,12,15],['hammer-curl',3,12,15],['tricep-pushdown',3,12,15]]],['Crew: lower pump',[['hack-squat',3,10,12],['walking-lunge',3,10,12],['leg-extension',3,12,15],['seated-leg-curl',3,12,15],['hip-thrust',3,10,12],['seated-calf-raise',3,12,15]]]]},
{id:'arnold',goal:'muscle',name:'Arnold split',days:'6 days a week, 3 in turn',level:'Advanced',who:'You can train six days and want every muscle twice.',blurb:'Chest with back, shoulders with arms, then legs, each twice a week. Opposing muscles in one session keep the pace high and the pump honest.',
 rounds:[['Chest and back',[['bench-press',4,6,10],['bent-over-row',4,6,10],['incline-dumbbell-flyes',3,10,12],['v-bar-pulldown',3,10,12],['dumbbell-flyes',3,12,15],['straight-arm-pulldown',3,12,15]]],
  ['Shoulders and arms',[['overhead-press',4,6,10],['arnold-press',3,10,12],['lateral-raise',4,12,15],['reverse-flyes',3,12,15],['ez-bar-curl',3,8,12],['skull-crusher',3,8,12],['hammer-curl',2,10,12],['tricep-pushdown',2,10,15]]],
  ['Legs',[['squat',4,6,10],['romanian-deadlift',3,8,10],['walking-lunge',3,10,12],['lying-leg-curl',3,10,12],['leg-extension',3,12,15],['calf-raise',4,12,15]]]]},
{id:'phul',goal:'strength',name:'Power and size, upper / lower',days:'4 days a week',level:'Intermediate',who:'You want to get stronger and bigger in the same week.',blurb:'Two heavy days in the 3 to 5 rep range for strength, then two higher-rep days for size. The classic power-hypertrophy upper-lower layout.',
 rounds:[['Upper power',[['bench-press',4,3,5],['bent-over-row',4,3,5],['overhead-press',3,5,8],['lat-pull-down',3,6,10],['ez-bar-curl',2,6,10],['skull-crusher',2,6,10]]],
  ['Lower power',[['squat',4,3,5],['deadlift',3,3,5],['leg-press',3,8,12],['lying-leg-curl',3,8,12],['calf-raise',4,8,12]]],
  ['Upper size',[['incline-dumbbell-flyes',3,10,15],['dumbbell-bench-press',4,8,12],['seated-cable-row',4,8,12],['lateral-raise',3,12,15],['dumbbell-curl',3,10,15],['overhead-tricep-extension',3,10,15]]],
  ['Lower size',[['front-squat',3,8,12],['stiff-legged-dumbbell-deadlift',3,10,12],['bulgarian-split-squat',3,10,12],['seated-leg-curl',3,12,15],['leg-extension',3,12,15],['seated-calf-raise',4,12,15]]]]},
{id:'glute',goal:'focus',name:'Glutes and legs first',days:'3 days a week',level:'All levels',who:'Your goal is a stronger, rounder lower body.',blurb:'Hip thrusts, squats and hinges three times a week with upper-body work kept to maintenance. Glutes respond to frequency, so they get hit every session.',
 rounds:[['Glutes A',[['hip-thrust',4,8,12],['squat',3,6,10],['romanian-deadlift',3,8,12],['bulgarian-split-squat',3,10,12],['glute-kickback',3,12,15],['bench-press',2,8,12]]],
  ['Glutes B',[['sumo-deadlift',4,5,8],['leg-press',3,10,15],['walking-lunge',3,10,12],['single-leg-glute-bridge',3,12,15],['seated-leg-curl',3,12,15],['lat-pull-down',2,8,12]]],
  ['Glutes C',[['barbell-glute-bridge',4,10,15],['goblet-squat',3,10,15],['good-morning',3,8,12],['dumbbell-step-ups',3,10,12],['calf-raise',3,12,15],['dumbbell-shoulder-press',2,8,12]]]]},
{id:'bw',goal:'home',name:'Bodyweight at home',days:'3 days a week',level:'All levels',who:'No gym and no kit, or you are travelling.',blurb:'Push-ups, squats, rows and core in three short sessions. Log reps; when a set passes 20 clean reps, move to the harder version in the library.',
 rounds:[['Home A',[['push-up',4,8,20],['bodyweight-squat',4,12,20],['chin-up',3,3,10],['bodyweight-walking-lunge',3,10,15],['plank',3,20,60]]],
  ['Home B',[['decline-push-up',4,6,15],['bulgarian-split-squat',3,8,15],['dips',3,5,12],['single-leg-glute-bridge',3,10,15],['hanging-leg-raise',3,8,15]]],
  ['Home C',[['push-ups-with-feet-elevated',3,6,15],['freehand-jump-squat',3,8,12],['pull-up',3,3,10],['dumbbell-rear-lunge',3,10,15],['side-bridge',3,20,45]]]]},
{id:'pbuild',goal:'strength',name:'Powerbuilding',days:'4 days a week',level:'Intermediate',who:'You chase squat, bench and deadlift numbers and still want to look like you lift.',blurb:'Each day opens with one heavy barbell lift in low reps, then two or three size movements for the same muscles. Add 2.5 kg to the main lift every week it moves well.',
 rounds:[['Squat day',[['squat',5,3,5],['leg-press',3,8,12],['lying-leg-curl',3,10,12],['calf-raise',4,10,15],['cable-crunch',3,12,15]]],
  ['Bench day',[['bench-press',5,3,5],['incline-dumbbell-flyes',3,10,12],['dumbbell-shoulder-press',3,8,12],['tricep-pushdown',3,10,15],['lateral-raise',3,12,20]]],
  ['Deadlift day',[['deadlift',4,2,4],['romanian-deadlift',3,6,10],['lat-pull-down',3,8,12],['back-extension',3,10,15],['hammer-curl',3,10,12]]],
  ['Press day',[['overhead-press',5,3,5],['close-grip-bench',3,6,10],['seated-cable-row',3,8,12],['face-pull',3,15,20],['ez-bar-curl',3,8,12]]]]},
{id:'min2',goal:'time',name:'Two days a week',days:'2 days a week',level:'All levels',who:'Life is busy. Two full-body sessions still build muscle.',blurb:'Research shows most of the gains come from the first few hard sets. Two sessions, five lifts each, every muscle twice a week.',
 rounds:[['Day 1',[['squat',3,6,10],['bench-press',3,6,10],['seated-cable-row',3,8,12],['romanian-deadlift',3,8,10],['dumbbell-curl',2,10,15]]],
  ['Day 2',[['deadlift',3,4,6],['overhead-press',3,6,10],['lat-pull-down',3,8,12],['leg-press',3,10,15],['tricep-pushdown',2,10,15]]]]},
{id:'joint',goal:'beginner',name:'Easy on the joints',days:'3 days a week',level:'Beginner or returning',who:'Sore knees, shoulders or back, or coming back after time off.',blurb:'Machines and dumbbells in a comfortable range, higher reps, nothing heavy overhead or off the floor. Build the habit and the tissue first, then move on to the barbell plans.',
 rounds:[['Easy A',[['leg-press',3,12,15],['machine-bench-press',3,12,15],['seated-cable-row',3,12,15],['seated-leg-curl',3,12,15],['lateral-raise',2,12,20],['plank',3,20,45]]],
  ['Easy B',[['goblet-squat',3,10,15],['lat-pull-down',3,12,15],['dumbbell-shoulder-press',3,10,15],['back-extension',3,12,15],['cable-curl',2,12,15],['dead-bug',3,8,12]]],
  ['Easy C',[['hack-squat',3,10,15],['incline-push-up',3,10,15],['v-bar-pulldown',3,12,15],['hip-thrust',3,12,15],['tricep-pushdown',2,12,15],['pallof-press',3,10,12]]]]},
{id:'hybrid',goal:'focus',name:'Strong and fit',days:'3 lifts, plus your own cardio',level:'Intermediate',who:'You run, cycle or play sport and want strength without living in the gym.',blurb:'Three full-body sessions built around one hard lift and explosive work, with the legs kept fresh for your sport. Add two easy cardio sessions on the other days.',
 rounds:[['Lift A',[['squat',4,4,6],['pull-up',4,4,8],['dumbbell-bench-press',3,8,12],['freehand-jump-squat',3,6,8],['pallof-press',3,10,12]]],
  ['Lift B',[['deadlift',4,3,5],['overhead-press',4,5,8],['dumbbell-step-ups',3,8,12],['seated-cable-row',3,8,12],['hanging-leg-raise',3,8,15]]],
  ['Lift C',[['front-squat',3,5,8],['bench-press',4,5,8],['dumbbell-rear-lunge',3,8,12],['chin-up',3,5,10],['russian-twist',3,12,20]]]]},
{id:'arms',goal:'focus',name:'Arms and shoulders focus',days:'4 days a week',level:'Intermediate',who:'Chest and back are fine; you want the arms to catch up.',blurb:'Arms get three touches a week on top of a short upper / lower base. Direct arm volume climbs to around 16 sets a week, which is where the research shows growth.',
 rounds:[['Upper and arms',[['bench-press',3,6,10],['bent-over-row',3,6,10],['ez-bar-curl',4,8,12],['skull-crusher',4,8,12],['lateral-raise',3,12,15]]],
  ['Lower',[['squat',4,6,10],['romanian-deadlift',3,8,10],['leg-press',3,10,12],['calf-raise',4,12,15],['cable-crunch',3,12,15]]],
  ['Shoulders and arms',[['overhead-press',4,6,10],['arnold-press',3,10,12],['incline-dumbbell-curl',3,10,12],['overhead-tricep-extension',3,10,12],['reverse-flyes',3,12,15],['hammer-curl',3,10,12],['tricep-pushdown',3,12,15]]],
  ['Back and arms',[['pull-up',4,5,10],['seated-cable-row',3,8,12],['preacher-curl',3,10,12],['close-grip-bench',3,8,12],['face-pull',3,15,20]]]]},
{id:'core',goal:'focus',name:'Core and posture add-on',days:'2 short extras a week',level:'All levels',who:'A desk job, a sore lower back, or abs you want to see.',blurb:'Ten-minute finishers to add after any session: anti-rotation, hinges and carries that research links to a healthier back, plus direct ab work.',
 rounds:[['Core A',[['pallof-press',3,10,12],['dead-bug',3,8,12],['back-extension',3,12,15],['cable-crunch',3,12,15]]],
  ['Core B',[['plank',3,30,60],['side-bridge',3,20,40],['hanging-leg-raise',3,8,15],['face-pull',3,15,20]]]]}
);

/* Coaching videos on YouTube, one per exercise: [video id, channel]. Picked 28 Dec 2026 by title and channel; open in YouTube. */
const YTV={'incline-bench-press':['sh5ZsRpEZCw','All Strength Training'],squat:['VCYWKVzbZZk','HybridFitness'],deadlift:['VL5Ab0T07e4','Jeff Nippard'],'lat-pull-down':['rpkWBC1gCcE','Tim Bullici'],'leg-press':['tRV9hBDT3us','B2 Muscle Lab'],'lying-leg-curl':['-wtNnyXdWTc','Jayd Harrison'],'leg-extension':['xAUvXdHu1sI','Tim Bullici'],'calf-raise':['7ti1VEuyyBQ','KURU Footwear'],'bent-over-row':['FWJR5Ve8bnQ','Max Euceda'],'low-row':['f_r95UajQcg','REP'],'single-arm-row':['sGcKxAh1vdw','Jack L Graham'],'close-grip-curl':['oTkpQrzRVRo','B2 Muscle Lab'],'wide-grip-curl':['2LpuygMBn4Q','Andrew Kwong'],'tricep-extension':['IBGvZUzoQiQ','Fitness 19'],flys:['hZ0CGRaKwbQ','Hammer Fitness'],'decline-bench-press':['wP8KlqYCgpQ','Your House Fitness'],'arnold-press':['3VZGReJoRAM','Colossus Fitness']};
/* v13: coaching videos for the cool-down stretches (YouTube, credited on screen) */
Object.assign(YTV,{
'chest-and-front-of-shoulder-stretch':['YAtrTy1C2Fs','Melissa Cormier'],'behind-head-chest-stretch':['Vm8xjOHijek','Stylecraze Fitness'],'elbows-back':['nfxl4dLGtdE','Fitway'],
'shoulder-stretch':['BhqrrSRg1Uc','Julie Lohre'],'seated-front-deltoid':['dCDCtOWUEc4','Fitness Bug Training'],'overhead-stretch':['RY8hWUe538Y','Blind Athletes Exercise'],
'overhead-triceps':['o71LMT6ah48','Blind Athletes Exercise'],'triceps-stretch':['Uvk1Y8O1_yM','Baptist Health'],'tricep-side-stretch':['Uvk1Y8O1_yM','Baptist Health'],
'seated-biceps':['0EB8_f9mc7E','InvictusFitness'],'standing-biceps-stretch':['u8KplvVTrI8','Leap Fitness'],
'kneeling-forearm-stretch':['AxqumgNBTy8','Live Lean TV'],'side-wrist-pull':['gMl9dFSOehs','Rehab My Patient'],
'side-neck-stretch':['IjPta1mWWeg','Mobility Doc'],'chin-to-chest-stretch':['a9PaozftT-w','FueledByMuscle'],
'upper-back-stretch':['PTZy_4J0mBA','YouTube'],'middle-back-stretch':['VWe-UmuFZtw','workout nerdy'],'upper-back-leg-grab':['zrg5BtJw1mk','Psoas Massage + Bodywork'],
'overhead-lat':['MFCl9KQZQjs','Fitway'],'one-handed-hang':['FBBOkfyxmsk','Calixpert'],'child-s-pose':['jaCOZJPSy2g','Brett Larkin Yoga'],
'hug-knees-to-chest':['eSvNF-r0LCE','Blind Athletes Exercise'],'knee-across-the-body':['ucxY_Nq5cbA','Blind Athletes Exercise'],'seated-spinal-twist':['ciGK6HyYqV4','Yoga 15 with Abi'],
'one-half-locust':['2Navck6wvQQ','Yoga With Landon'],'upward-stretch':['92TzKYdAZqQ','mahalodotcom'],
'standing-lateral-stretch':['gOlXrhOXq6E','Live Lean TV'],'side-lying-floor-stretch':['G3JP3uXBf5Y','Leap Fitness'],
'lying-glute':['7psHL_Yn_R0','YouTube'],'seated-glute':['FcHu8mjKVV4','Sears'],'ankle-on-the-knee':['y3-p5gzwDcg','Signum Fitness & Nutrition'],
'standing-elevated-quad-stretch':['p57zRyOGVaA','U.S. Forces Fitness'],'lying-prone-quadriceps':['Ejv4aThjZqQ','LIFT Physiotherapy'],'kneeling-hip-flexor':['eEuMCk2x0r8','BSR Physical Therapy'],'on-your-side-quad-stretch':['Z9NPI_3HXUY','Coury & Buehler Physical Therapy'],
'hamstring-stretch':['LVY692zJK0A','Baptist Health'],'seated-floor-hamstring-stretch':['sctiIx9iWFQ','St. Peter\'s Health'],'leg-up-hamstring-stretch':['7Zdi41ng4Kk','Benjamin Boudro'],'90-90-hamstring':['h_yZV27H684','NASM'],
'adductor-groin':['Xf8W0Q3MePE','ReflexClinic'],'side-lying-groin-stretch':['nFYPzfXPnGA','YouTube'],'the-straddle':['xGfHM3gSAGE','Live Lean TV'],
'calf-stretch-hands-against-wall':['YTYQo4WvJHA','Travis Tarrant'],'seated-calf-stretch':['1375FbkPypQ','AccelerateSP'],'standing-soleus-and-achilles-stretch':['0WUfFXqbrmc','NeuStrength']});
/* one follow-along video for people who would rather stretch to a video than to cards */
const COOLVID=['qwcwu8447yY','Oliver Sjostrom','10 minute full-body cool-down'];

/* ---------- food: Nigerian-first, with a European mix ----------
   Protein ranges follow the ISSN position stand (1.4 to 2.0 g/kg for most lifters, up to 2.2 when cutting). Calorie guidance is qualitative on purpose: the app does not know anyone's exact burn. */
const FOOD={
 goals:{
  lose:{name:'Lose fat',line:'Keep protein high, eat a little less than you burn, lift as usual so the weight you lose is fat.',pro:[1.8,2.2],cal:'Roughly 300 to 500 kcal a day less than you burn. Aim to lose about 0.5% to 1% of your body weight a week; faster than that and you start losing muscle.',
   rules:['A palm of protein at every meal: eggs, fish, chicken, beans, moi moi, goat meat.','Half the plate vegetables or salad, a fist of swallow or rice, not a mountain.','Drink water or unsweetened zobo. Soft drinks, malt and juice are the easiest calories to cut.','Boil, grill, roast or steam. Fry only now and then.','Weigh yourself once a week, same morning, and let the trend guide you, not one day.']},
  build:{name:'Build muscle',line:'A small surplus, protein at every meal, carbs around training, and patience.',pro:[1.6,2.2],cal:'Roughly 200 to 400 kcal a day more than you burn. Aim to gain about 0.25 to 0.5 kg a week. If your waist grows faster than your lifts, pull the surplus back a little.',
   rules:['Three proper meals plus one or two snacks. Do not skip breakfast on training days.','Add one extra portion of carbs on the two meals nearest your workout: rice, yam, plantain, oats, bread.','Easy extra calories that still help: milk, peanut butter, groundnuts, eggs, avocado, olive oil on salad.','Protein every 3 to 5 hours: 30 to 40 g a time is the sweet spot.','Sleep 7 to 9 hours. Food builds nothing without it.']},
  lean:{name:'Stay lean and strong',line:'Eat about what you burn, keep protein steady, and let training shape the rest.',pro:[1.6,2.0],cal:'About the same as you burn. Eat a bit more on training days, a bit less on rest days, and keep your weight within a kilo or two.',
   rules:['Same plate rule: a palm of protein, a fist of carbs, half a plate of vegetables.','Carbs follow training: more on gym days, less on rest days.','Keep the treats, keep them small, keep them occasional.','Mostly home cooked. Buka and takeaway portions run large and oily.','Two litres of water a day, more when it is hot or you sweat a lot.']}},
 /* sample days: each option gives an approximate protein figure for a normal portion */
 meals:[
  {k:'Breakfast',o:[
   ['Boiled yam with egg sauce','2 eggs, tomatoes, onions, a spoon of oil','16 g','ng'],
   ['Pap (ogi) with moi moi','2 wraps of moi moi, pap without much sugar','18 g','ng'],
   ['Oats with milk, groundnuts and banana','Add a scoop of peanut butter to bulk','18 g','mix'],
   ['3 eggs, wholemeal bread and avocado','Scrambled or boiled, no need for butter','22 g','eu'],
   ['Sardines or titus on bread','One tin, squeeze of lime, pepper','22 g','mix'],
   ['Greek yoghurt with fruit and granola','Pick the plain yoghurt, add your own fruit','17 g','eu'],
   ['Akara with pap','4 to 5 balls. Fried, so a sometimes breakfast when losing fat','14 g','ng']]},
  {k:'Lunch',o:[
   ['Jollof rice with grilled chicken and coleslaw','A fist of rice, a palm of chicken, plenty of slaw','35 g','ng'],
   ['Beans porridge (ewa) with boiled plantain','Beans are protein and fibre in one pot','20 g','ng'],
   ['Eba, amala or fufu with efo riro','Fist-sized swallow, lots of vegetable, fish or chicken in the soup','30 g','ng'],
   ['Ofada rice with ayamase and lean beef','Skim the oil off the top of the sauce','28 g','ng'],
   ['Rice and beans with stew and fish','The beans lift the protein of plain rice','30 g','ng'],
   ['Grilled chicken salad or chicken wrap','Wholemeal wrap, lots of salad, light dressing','35 g','eu'],
   ['Pasta with tuna or chicken in tomato sauce','Two tins of tuna if bulking','35 g','eu']]},
  {k:'Dinner',o:[
   ['Catfish or goat pepper soup with a little yam','Light, warming, high in protein','30 g','ng'],
   ['Grilled tilapia or croaker with roasted plantain and salad','The best post-gym dinner on this list','40 g','ng'],
   ['Okra or ogbono soup with fish and a small swallow','Go easy on the palm oil','28 g','ng'],
   ['Moi moi with salad or coleslaw','2 to 3 wraps, add a boiled egg inside','22 g','ng'],
   ['Egusi with chicken and a small swallow','Egusi is calorie dense: a fist of swallow is enough','30 g','ng'],
   ['Chicken and vegetable stir-fry with rice','Use a wok or big pan, one spoon of oil','35 g','eu'],
   ['Vegetable omelette and a slice of bread','A light dinner for rest days when losing fat','20 g','eu']]},
  {k:'Snacks',o:[
   ['Roasted groundnuts, a handful','Or a small bag of kulikuli','7 g','ng'],
   ['Boiled eggs, two','The cheapest protein snack there is','12 g','mix'],
   ['Tiger nuts (aya) or boiled corn with ube','Fibre and slow energy','4 g','ng'],
   ['Lean suya, beef or chicken','Ask for less oil in the yaji; skip the fat pieces','25 g','ng'],
   ['Fruit: pawpaw, watermelon, orange, banana, pineapple','Banana or dates before training','1 g','mix'],
   ['Greek yoghurt or a glass of milk','Easy protein, easy calories when bulking','10 g','eu'],
   ['Protein shake with milk','Only if food is not possible: food first','30 g','eu'],
   ['Garden egg with groundnut paste','Classic for a reason','6 g','ng']]}],
 eat:[['Eggs','Cheap, complete protein. 2 to 4 a day is fine for most people.'],['Fish: titus (mackerel), sardines, tilapia, croaker, catfish','Protein plus omega-3 fats. Grill, boil or bake.'],['Chicken and turkey','Take the skin off when losing fat; keep it when bulking.'],['Beans, moi moi, akara (baked or air-fried)','Protein and fibre. Ewa agoyin counts, watch the oil.'],['Goat meat and lean beef','Iron and protein. Boil or grill rather than fry.'],['Ugu, efo, spinach, okra, garden egg, ewedu','Vegetables in every soup and on every plate.'],['Yam, sweet potato, boiled or unripe plantain','Good carbs around training.'],['Ofada or brown rice, oats, wholemeal bread','Slower carbs that keep you full.'],['Groundnuts, peanut butter, avocado','Healthy fats and easy calories when bulking.'],['Milk and Greek yoghurt','Protein and calcium. Plain, not sweetened.'],['Water, unsweetened zobo, tea without sugar','Drink through the day, especially in the heat.']],
 limit:[['Soft drinks, malt, sweet juice, sugary zobo','Water, or zobo without sugar.'],['Puff puff, buns, chin chin, meat pie, sausage roll','Moi moi, boiled eggs, groundnuts, fruit.'],['Fried yam, dodo in big portions, fried rice every day','Boiled or roasted yam and plantain, jollof with a palm of protein.'],['Soups swimming in palm oil or "ata dindin" with a layer of oil','Cook with less oil and skim what floats.'],['Shawarma, fatty suya, burger and chips','Lean suya, grilled chicken, a wrap made at home.'],['Indomie on its own, every day','Add two eggs and vegetables, and not every day.'],['Huge swallow portions with a little soup','A fist of swallow, more soup, more protein in the soup.'],['Alcohol, especially beer and sweet mixers','Keep it to occasions. It slows recovery and adds empty calories.'],['Skipping meals, then eating everything at night','Three meals and a snack spaced through the day.']],
 timing:[['1 to 3 hours before training','Carbs with some protein: rice and chicken, yam and eggs, oats and banana, bread and sardines.'],['Under an hour before','Something small and quick: a banana, dates, bread with honey. Leave the heavy food.'],['Within 2 hours after','30 to 40 g of protein with carbs: grilled fish and plantain, jollof and chicken, eggs and yam, a shake with milk if you cannot eat yet.'],['Through the day','Protein at every meal beats one huge portion. Water before, during and after.']]
};
