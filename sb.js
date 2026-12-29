/* Storage and sign-in for the crew's gym app: Supabase (Postgres + email sign-in). Same tiny interface the app used before: db.collection(c).onSnapshot, db.doc(path).set/delete. */
const SB=(()=>{
const URL_='https://rairzqnylelmcakkpnjj.supabase.co',KEY='sb_publishable_l7zpmyPuCHexUA9GnZjUtQ_HK1YsYQB',MEDIA='';
const sb=window.supabase.createClient(URL_,KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
let me=null,member=null,coach=null,members=[],dbi=null;
async function loadMembers(){const {data}=await sb.from('members').select('uid,name,hue,level,is_coach,joined_at').order('joined_at');members=data||[];member=members.find(m=>m.uid===me?.id)||null;coach=members.find(m=>m.is_coach)?.uid||null;return members}
async function start(){const {data:{session}}=await sb.auth.getSession();me=session?.user||null;if(!me)return {state:'out'};await loadMembers();if(!member)return {state:'join',email:me.email||''};return {state:'in',db:mkdb(),member}}
async function signIn(email,pw){const {error}=await sb.auth.signInWithPassword({email,password:pw});if(error)throw error;return start()}
async function signUp(email,pw){const {data,error}=await sb.auth.signUp({email,password:pw});if(error)throw error;if(!data.session)return {state:'confirm',email};return start()}
async function join(code,name,level){const {error}=await sb.rpc('join_crew',{code,nm:name,lvl:level||'intermediate'});if(error)throw error;return start()}
async function signOut(){try{await sb.auth.signOut()}catch{}for(const k of Object.keys(localStorage))if(k.startsWith('gym.'))localStorage.removeItem(k);location.reload()}
function mkdb(){
 if(dbi)return dbi;
 const subs={};
 const snap=rows=>({metadata:{fromCache:false},docs:rows.map(r=>({id:r.id,data:()=>r.data}))});
 async function fetchCol(c){
  if(c==='profiles')return [{id:'me',data:{id:'me',name:member.name,level:member.level,hue:member.hue||undefined,order:0}}];
  const ids=[me.id];if(c==='routines'&&coach&&coach!==me.id)ids.push(coach);
  const {data,error}=await sb.from('docs').select('uid,id,data').eq('col',c).in('uid',ids).limit(2000);if(error)throw error;
  const out=new Map();for(const r of data)if(r.uid===me.id)out.set(r.id,r);for(const r of data)if(r.uid!==me.id&&!out.has(r.id))out.set(r.id,r);return [...out.values()]}
 sb.channel('docs').on('postgres_changes',{event:'*',schema:'public',table:'docs'},p=>{const c=(p.new||p.old)?.col;subs[c]?.refresh()}).on('postgres_changes',{event:'*',schema:'public',table:'members'},()=>loadMembers().then(()=>subs.profiles?.refresh())).subscribe();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)Object.values(subs).forEach(s=>s.refresh())});
 return dbi={
  collection:c=>{const o={limit(){return o},onSnapshot(cb,err){let t;const refresh=()=>{clearTimeout(t);t=setTimeout(()=>fetchCol(c).then(r=>cb(snap(r))).catch(e=>err&&err(e)),60)};subs[c]={refresh};refresh();return ()=>{delete subs[c]}}};return o},
  doc:p=>{const [c,id]=p.split('/');return {
   async set(d){if(c==='profiles'){const {error}=await sb.from('members').update({name:d.name,level:d.level,hue:d.hue||null}).eq('uid',me.id);if(error)throw error;await loadMembers();subs.profiles?.refresh();return}
    const {error}=await sb.from('docs').upsert({uid:me.id,col:c,id,data:d,updated_at:new Date().toISOString()});if(error)throw error},
   async delete(){if(c==='profiles')return;const {error}=await sb.from('docs').delete().match({uid:me.id,col:c,id});if(error)throw error}}}}}
const chat={
 async list(){const {data,error}=await sb.from('messages').select('id,uid,text,at').order('at',{ascending:false}).limit(300);if(error)throw error;return data.reverse().map(m=>({id:m.id,u:m.uid,t:m.text,at:+new Date(m.at)}))},
 async send(id,text){const {error}=await sb.from('messages').insert({id,uid:me.id,text});if(error)throw error},
 onChange(cb){sb.channel('chat').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},()=>cb()).subscribe()}};
async function crewLast(){const {data}=await sb.from('docs').select('uid,data').eq('col','workouts').order('updated_at',{ascending:false}).limit(400);const m={};for(const r of data||[]){const s=+r.data?.start||0;if(s>(m[r.uid]||0))m[r.uid]=s}return m}
return {sb,start,signIn,signUp,join,signOut,chat,crewLast,MEDIA,members:()=>members,me:()=>me,member:()=>member,coach:()=>coach,isCoach:()=>!!member?.is_coach};
})();
