const defaults={age:30,weight:70,height:170,level:'Beginner',goal:'Build muscle',gear:'Dumbbells',days:3,unit:'kg'}
function plan(p,index){
 const day=index%p.days, beginner=p.level==='Beginner', strength=p.goal==='Gain strength'
 const sets=2+['Beginner','Intermediate','Advanced'].indexOf(p.level)
 const reps=strength?6:p.goal==='Build muscle'?10:12
 const db=p.gear==='Dumbbells'
 const moves=db?['Goblet squat','Dumbbell floor press','Bent-over row','Dumbbell deadlift','Shoulder press','Reverse lunge','Hammer curl','Calf raise']:['Chair squat',beginner?'Wall push-up':'Push-up','Prone W raise','Glute bridge','Incline push-up','Reverse lunge','Bird dog','Calf raise']
 const split=p.days>=4
 const ids=split?(day%2?[0,3,5,7]:[1,2,4,6]):[[0,1,2,3],[5,4,3,6],[3,2,1,7]][day]
 const mass=p.unit==='kg'?p.weight:p.weight*.453592
 const height=p.unit==='kg'?p.height*0.01:p.height*.0254
 if(beginner && (p.age>=65||mass/height**2>=30)){moves[0]='Chair squat';moves[5]='Supported split squat'}
 return {title:(split?(day%2?'Lower body':'Upper body'):'Full body')+' '+String.fromCharCode(65+Math.floor(day/(split?2:1))),sets,reps,moves:ids.map(i=>moves[i])}
}
function feedback(s){
 const rows=s.items.flatMap(i=>i.rows),goal=s.plan.sets*s.plan.moves.length
 const hit=s.plan.moves.reduce((n,name)=>n+(s.items.find(i=>i.name===name)?.rows.filter(r=>r[0]>=s.plan.reps).slice(0,s.plan.sets).length||0),0)
 return {count:rows.length,reps:rows.reduce((n,r)=>n+r[0],0),volume:rows.reduce((n,r)=>n+r[0]*r[1],0),hit,goal,note:hit===goal?'You met every rep target. If the last set felt comfortable, try one extra rep next time.':hit?'You reached part of your target. Repeat this session and aim to complete another set with steady form.':'You logged a session. For a closer comparison, use the planned exercises and track each set against its rep target.'}
}
if(typeof module!=='undefined')module.exports={plan,feedback,defaults}
