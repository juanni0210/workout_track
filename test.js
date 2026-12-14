const {plan,feedback,defaults}=require('./plan')
const assert=require('node:assert/strict')
for(let days=2;days<=6;days++)for(let i=0;i<days;i++)for(let level of ['Beginner','Intermediate','Advanced']){
 let a=plan({...defaults,days,level},i)
 assert.equal(new Set(a.moves).size,4)
 assert.deepEqual(a,plan({...defaults,days,level},i+days))
 let items=a.moves.map(name=>({name,rows:Array(a.sets).fill([a.reps,5])}))
 let f=feedback({plan:a,items})
 assert.equal(f.hit,f.goal)
 assert.equal(f.volume,f.goal*a.reps*5)
 items[0]={name:'Extra',rows:[[10,0]]}
 assert.equal(feedback({plan:a,items}).hit,3*a.sets)
}
assert.equal(plan({...defaults,age:70},0).moves[0],'Chair squat')
const vm=require('node:vm'),fs=require('node:fs')
const nodes={},storage={}
const context=vm.createContext({
 document:{querySelector:k=>nodes[k]??={showModal(){},querySelectorAll:()=>[]},querySelectorAll:()=>[]},
 window:{scrollTo(){}},location:{protocol:'file:'},
 localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},
 FormData:class{constructor(){return Object.entries({...defaults,goal:'Gain strength'})}},
 assert
})
for(const file of ['plan.js','app.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context)
vm.runInContext(`
go('Profile')
document.onsubmit({preventDefault(){},target:{id:'settings'}})
assert.equal(t.reps,6)
begin()
s.items[0].rows[0]=[6,12]
save()
go('Today')
begin()
finish()
assert.match(modal.innerHTML,/72 kg/)
assert.equal(JSON.parse(localStorage.getItem('tempo1')).history.length,1)
`,context)
