const main=document.querySelector('main'),note=document.querySelector('#note'),form=document.querySelector('form')
const day=86400000, shades=['#312e44','#554483','#8262dc','#b8a1ff','#60edcb']
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function stats(repos){
 const langs=new Map()
 for(const r of repos)if(r.language)langs.set(r.language,(langs.get(r.language)||0)+1)
 return {stars:repos.reduce((n,r)=>n+r.stargazers_count,0),languages:[...langs].sort((a,b)=>b[1]-a[1]),top:[...repos].sort((a,b)=>b.stargazers_count-a.stargazers_count).slice(0,4)}
}
function activity(events){
 const today=Math.floor(Date.now()/day)
 return Array.from({length:84},(_,i)=>{
 const date=new Date((today-83+i)*day).toISOString().slice(0,10)
 const n=events.filter(e=>e.created_at.startsWith(date)).length
 return '<div title="'+date+' · '+n+' events" style="background:'+shades[Math.min(4,n)]+'"></div>'
 }).join('')
}
async function profile(name){
 async function get(path){
 const res=await fetch('https://api.github.com/users/'+name+path)
 if(!res.ok)throw Error(res.status===404?'Username not found: '+name:[403,429].includes(res.status)?'GitHub request limit reached. Try again later.':'GitHub unavailable. Try again.')
 return res.json()
 }
 const [user,repos,events]=await Promise.all([get(''),get('/repos?sort=updated&per_page=100&type=owner'),get('/events/public?per_page=100').catch(()=>null)])
 return {user,repos,events}
}
function render({user,repos,events,example=false}){
 const {stars,languages,top}=stats(repos),id=user.login
 const lead=languages[0]?.[0]||'No language data'
 const caption=languages.length>0?lead+' leads in '+languages[0][1]+' of '+repos.length+' sampled repositories.':'No primary language reported.'
 const panel=document.createElement('article')
 panel.innerHTML='<section><div><h2>'+safe(user.name||id)+'</h2>@'+safe(id)+'</div><button>Save card ↓</button></section>'+
 '<aside class="stats">'+[ [user.public_repos,'Public repos'],[stars,'Stars¹'],[user.followers,'Followers'] ].map(([v,l])=>'<center><b>'+v+'</b>'+l+'</center>').join('')+'</aside>'+
 '<aside><h3>Language mix</h3><p>'+safe(caption)+'</p>'+languages.slice(0,6).map(([l,n],i)=>'<div class="line">'+safe(l)+'<span>'+n+' repos</span></div><i style="width:'+100*n/repos.length+'%;background:'+['#ab8aff','#5ce5cb','#ff98c4','#faba73','#8aacff','#c8d983'][i]+'"></i>').join('')+'</aside>'+
 '<aside><h3>Public activity</h3><p>Last 84 days · UTC · oldest on left</p>'+(events?'<div class="grid">'+activity(events)+'</div><p>Dark = 0 returned events · Mint = 4+ per day. Up to 100 recent public events. Earlier days may be missing.</p>':'Activity unavailable.')+'</aside>'+
 '<aside><h3>Most starred</h3>'+ (top.map(r=>'<div class="line">'+(example?safe(r.name):'<a target="_blank" rel="noopener" href="https://github.com/'+encodeURIComponent(id)+'/'+encodeURIComponent(r.name)+'">'+safe(r.name)+'</a>')+'<span>★ '+r.stargazers_count+'</span></div>').join('')||'No public repositories.')+'</aside><p>¹ Stars, rankings and languages use up to 100 recently updated public repos, including forks. Each repo counts once by primary language.</p>'
 panel.querySelector('button').onclick=()=>{
 const c=document.createElement('canvas');c.width=1200;c.height=630
 const g=c.getContext('2d'),bg=g.createLinearGradient(0,0,1200,630)
 bg.addColorStop(0,'#100e24');bg.addColorStop(1,'#502792');g.fillStyle=bg;g.fillRect(0,0,1200,630)
 function line(s,y,size,color){g.fillStyle=color;g.font='bold '+size+'px system-ui';g.fillText(s,72,y,1050)}
 line('CodeDNA  /  '+(example?'DEMO':'GITHUB'),110,36,'#bcafff')
 line('@'+id,260,85,'white');line(lead,365,54,'#66f4da')
 line(user.public_repos+' public repos    '+stars+' sampled stars    '+user.followers+' followers',530,40,'white')
 const a=document.createElement('a');a.href=c.toDataURL();a.download=id+'-CodeDNA.png';a.click()
 }
 main.append(panel)
}
let run=0
function demo(){
 run++;main.replaceChildren();note.textContent='Example data · Enter a GitHub username to see live results.'
 render({example:true,user:{login:'sample-dev',name:'Mira Rao',public_repos:12,followers:87},repos:Array.from({length:12},(_,i)=>({name:['Orbit','LeafMap','Dawn','PixelLab'][i]||'Example',language:i<6?'Python':i<10?'JavaScript':'Go',stargazers_count:Math.floor(48/(i+1))})),events:Array.from({length:100},(_,i)=>({created_at:new Date(Date.now()-(i*i%83)*day).toISOString()}))})
}
form.onsubmit=async e=>{
 e.preventDefault();const token=++run
 const names=[...form.querySelectorAll('input')].map(i=>i.value.trim()).filter(Boolean)
 if(!names.length||names.some(s=>!/^[a-z0-9-]{1,39}$/i.test(s))){note.textContent='Enter a GitHub username without @ or a URL.';return}
 note.textContent='Reading GitHub…';main.replaceChildren()
 try{const results=await Promise.all(names.map(profile));if(run!==token)return
 note.textContent='Public GitHub snapshot · '+new Date().toLocaleString();results.forEach(render)
 }catch(err){if(run===token)note.textContent=err.message==='Failed to fetch'?'Check your connection and retry on HTTPS.':err.message}
}
document.querySelector('#demo').onclick=demo
demo()
