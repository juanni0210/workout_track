const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog')
const paths={Today:'M3 10L12 3L21 10V21H15V14H9V21H3Z',Plan:'M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15H9M14 15H15',History:'M3 11A9 9 0 1 1 5 18M3 5V11H9M12 7V13L16 15',Profile:'M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7M4 21Q4 14 12 14T20 21',lift:'M4 10V14M7 7V17M17 7V17M20 10V14M7 12H17',clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 7V12L16 14',arrow:'M4 12H20M14 6L20 12L14 18',check:'M4 12L10 18L20 6'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'}
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let data=JSON.parse(localStorage.getItem('tempo1')||'{"history":[],"index":0}'),page='Today',p,s,t
function save(){try{localStorage.setItem('tempo1',JSON.stringify(data))}catch{alert('Device storage unavailable. Changes only last until reload.')}}
const date=d=>new Date(d).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})
function go(next){
 page=next;p=data.profile||defaults;s=data.active;t=s?.plan||plan(p,data.index)
 $('header').innerHTML='<strong><img width="34" src="icon.svg">tempo</strong><button aria-label="Profile" onclick="go(\'Profile\')">'+icon('Profile')+'</button>'
 $('nav').innerHTML=['Today','Plan','History','Profile'].map(k=>`<button class="${k===page?'on':''}" onclick="go('${k}')">${icon(k)}${k}</button>`).join('')
 main.innerHTML=({Today:today,Plan:week,History:historyView,Profile:profile,Log:log})[page]()
 window.scrollTo(0,0)
}
function today(){
 let now=new Date(),start=new Date(now);start.setHours(0,0,0,0);start.setDate(start.getDate()-(start.getDay()+6)%7)
 let count=data.history.filter(h=>h.time>=start).length
 return `<div class="line"><h1>Today</h1><span>${date(now)}</span></div>
 <div class="week">${Array.from({length:7},(_,i)=>{let d=new Date(start);d.setDate(d.getDate()+i);let done=data.history.some(h=>new Date(h.time).toDateString()===d.toDateString());return `<div class="${d.toDateString()===now.toDateString()?'current':''}">${'MTWTFSS'[i]}<b>${d.getDate()}</b>${done?'✓':' '}</div>`}).join('')}</div>
 <section class="hero"><small>${s?'IN PROGRESS':data.profile?'UP NEXT':'SAMPLE WORKOUT'}</small><h1>${t.title}</h1><div class="meta">${icon('clock')} ~${t.sets*10+5} min &nbsp; ${icon('lift')} ${t.moves.length} exercises</div><button class="primary" onclick="begin()">${s?'Resume':'Start'} workout ${icon('arrow')}</button></section>
 ${!data.profile&&!s?'<button class="setup" onclick="go(\'Profile\')">Personalize your plan '+icon('arrow')+'</button>':''}
 <div class="line"><h2>This week</h2><span>${count} / ${p.days} workouts</span></div><progress value="${count}" max="${p.days}"></progress>
 <div class="line"><h2>Exercises</h2><span>${p.level}</span></div>${exercises(t)}`
}
function exercises(a){return a.moves.map((name,i)=>`<div class="row"><i>${icon('lift')}</i><b>${name}</b><span>${a.sets} × ${a.reps} reps</span></div>`).join('')}
function week(){return `<h1>${data.profile?'Your':'Sample'} plan</h1><p>${p.goal} · ${p.level} · ${p.gear}</p><p>Cycle through these workouts in order, allowing time for recovery between sessions. Count reps per side for alternating movements.</p>${Array.from({length:p.days},(_,i)=>{let a=plan(p,i),current=i===data.index%p.days;return `<details ${current?'open':''}><summary>Day ${i+1} · ${a.title} ${current?' • Next':''}</summary>${exercises(a)}</details>`}).join('')}<button class="primary" onclick="begin()">${s?'Resume':'Start'} workout</button><button onclick="go('Profile')">Edit profile</button>`}
function profile(){
 const field=(key,label,values)=>`<label>${label}${Array.isArray(values)?`<select name="${key}">${values.map(v=>`<option ${p[key]==v?'selected':''}>${v}</option>`).join('')}</select>`:`<input name="${key}" type="number" required value="${p[key]}" ${values}>`}</label>`
 return `<h1>Profile</h1><p>${s?'Finish or discard your workout before editing.':'Create a weekly plan for your goals. Your data stays in this browser.'}</p><form id="settings"><fieldset ${s?'disabled':''}>
 ${field('goal','Training goal',['Build muscle','Gain strength','Improve endurance','General fitness'])}
 ${field('level','Experience',['Beginner','Intermediate','Advanced'])}
 <div class="grid">${field('days','Days per week',[2,3,4,5,6])}${field('gear','Equipment',['Dumbbells','Bodyweight'])}</div>
 ${field('unit','Units',['kg','lb'])}
 <div class="grid">${field('age','Age','min=18 max=110')}${field('weight','Weight ('+p.unit+')','min=1 max=1500 step=0.1')}${field('height','Height ('+(p.unit==='kg'?'cm':'in')+')','min=1 max=300 step=0.1')}</div>
 <p>For beginners aged 65+ or with a calculated BMI of 30+, the plan includes supported leg movements. This is a general starting point. Saving restarts the plan at day one and keeps history.</p>
 <button class="primary">Save my plan</button></fieldset></form>`
}
document.onchange=e=>{
 if(e.target.name==='unit'){
 const f=e.target.form.elements,kg=e.target.value==='kg'
 for(let k of ['weight','height']){
 let factor=k==='weight'?.453592:2.54
 f[k].value=(f[k].value*(kg?factor:1/factor)).toFixed(1)
 f[k].parentNode.firstChild.data=k==='weight'?'Weight ('+e.target.value+')':'Height ('+(kg?'cm':'in')+')'
 }}
}
document.onsubmit=e=>{
 e.preventDefault()
 if(e.target.id==='settings'){
 let profile=Object.fromEntries(new FormData(e.target))
 for(let k of ['days','age','height','weight'])profile[k]=Number(profile[k])
 data.profile=profile;data.index=0;save();go('Plan')
 }else{
 let name=e.target.elements.move.value.trim()
 if(!name||s.items.some(i=>i.name.toLowerCase()===name.toLowerCase()))return alert('Enter a new exercise name.')
 s.items.push({name,rows:[[null,0]]});save();main.innerHTML=log();$('.add').scrollIntoView()
 }
}
function begin(){
 data.active||={unit:p.unit,plan:t,items:t.moves.map(name=>({name,rows:Array.from({length:t.sets},()=>[null,0])}))}
 save();go('Log')
}
function log(){return `<h1>${t.title}</h1><p>Enter reps for each completed set and the total weight lifted in ${s.unit}. Use 0 for bodyweight. Blank reps skip a set.</p>
 ${s.items.map((item,i)=>`<article><h3>${esc(item.name)}</h3>${t.moves.includes(item.name)?'<p>Target · '+t.sets+' × '+t.reps+' reps</p>':''}
 <div class="sets">Set<b>Reps</b><b>${s.unit}</b></div>
 ${item.rows.map((r,j)=>`<div class="sets">${j+1}${r.map((v,k)=>`<input aria-label="${k?s.unit:'Reps'} set ${j+1}" type="number" inputmode="${k?'decimal':'numeric'}" min="${k?0:1}" max="9999" step="${k?'any':1}" value="${v??''}" oninput="s.items[${i}].rows[${j}][${k}]=this.value===''?null:Number(this.value);save()">`).join('')}<button aria-label="Remove set" onclick="change(${i},${j})">×</button></div>`).join('')}
 <button onclick="change(${i})">+ Add set</button></article>`).join('')}
 <form class="add"><input required maxlength="60" name="move" placeholder="Other exercise"><button>+ Add</button></form>
 <button class="primary" onclick="finish()">Finish workout</button><button onclick="if(confirm('Discard all sets in this workout?')){delete data.active;save();go('Today')}">Discard workout</button>`}
function change(i,j){let rows=s.items[i].rows;if(j==null)rows.push([null,0]);else rows.splice(j,1);save();main.innerHTML=log()}
function finish(){
 for(let input of main.querySelectorAll('article input'))if(!input.reportValidity())return
 let items=s.items.map(i=>({...i,rows:i.rows.filter(r=>r[0]).map(([a,b])=>[a,b||0])})).filter(i=>i.rows.length)
 if(!items.length)return alert('Enter reps for at least one set.')
 let h={...s,items,time:Date.now()}
 data.history.unshift(h);delete data.active;data.index++;save();go('History')
 modal.innerHTML='<h2>Workout saved</h2>'+report(h)+'<button class="primary" onclick="modal.close()">Done</button>';modal.showModal()
}
function report(h){
 let a=feedback(h)
 return `<b>${a.count} sets · ${a.reps} reps · ${+a.volume.toFixed(2)} ${h.unit} volume</b><p>${a.hit} of ${a.goal} planned sets met the rep target. ${a.note}</p>${h.items.map(i=>`<h3>${esc(i.name)}</h3><p>${i.rows.map(r=>r[0]+' × '+r[1]+' '+h.unit).join(' · ')}</p>`).join('')}`
}
function historyView(){return '<h1>History</h1>'+(data.history.map((h,i)=>`<details ${i?'':'open'}><summary>${date(h.time)} · ${h.plan.title}</summary>${report(h)}</details>`).join('')||'<p>Finish your first workout to see your sets and feedback here.</p><button class="primary" onclick="begin()">Start workout</button>')}
go('Today')
if(location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
