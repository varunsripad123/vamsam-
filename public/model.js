function model(t,root){
 const nodes=new Map(t.people.map(p=>[p.id,p])),edges=new Map(t.people.map(p=>[p.id,[]]))
 function connect(a,b,k,r){edges.get(a).push([b,k]);edges.get(b).push([a,r])}
 for(let p of t.people){
 for(let a of p.parents)connect(p.id,a,'P','C')
 for(let a of p.partners)connect(p.id,a,'W','W')
 for(let a of p.sibs)connect(p.id,a,'S','S')
 }
 let queue=[root],prev=new Map([[root,null]]),level=new Map([[root,0]])
 for(let a of queue)for(let [b,k] of edges.get(a))if(!prev.has(b)){
 prev.set(b,[a,k]);level.set(b,level.get(a)+(k==='P'?-1:k==='C'?1:0));queue.push(b)}
 function path(id){
 let steps=[]
 while(id!==root){let [a,k]=prev.get(id);steps.push([nodes.get(id),k]);id=a}
 return steps.reverse()}
 function relation(id){
 if(id===root)return ['నేను','Me']
 let steps=path(id),p=nodes.get(id),m=p.sex==='M',r=nodes.get(root),s=steps.map(x=>x[1]).join(''),a=steps[0][0],dad=a.sex==='M'
 s=s.replace(/S+/g,'S')
 let age=(p,q)=>p.birth&&q.birth&&p.birth!==q.birth?p.birth<q.birth?-1:1:0
 let order=age(p,r)
 if(s==='PC' || s==='S'){
 let shared=p.parents.filter(x=>r.parents.includes(x))
 if(shared.length===1&&p.parents.length===2&&r.parents.length===2)return ['ఒకే తల్లి లేదా తండ్రి',m?'Half-brother':'Half-sister']
 return order<0?m?['అన్నయ్య','Elder brother']:['అక్క','Elder sister']:order>0?m?['తమ్ముడు','Younger brother']:['చెల్లి','Younger sister']:m?['సోదరుడు','Brother']:['సోదరి','Sister']}
 if(s==='PPC'||s==='PS'){
 if(!dad&&m)return ['మేనమామ',"Mother’s brother"]
 if(dad&&!m)return ['మేనత్త',"Father’s sister"]
 let o=age(p,a)
 return dad?(o<0?['పెదనాన్న','Father’s elder brother']:o>0?['బాబాయి','Father’s younger brother']:['నాన్న సోదరుడు','Father’s brother']):(o<0?['పెద్దమ్మ','Mother’s elder sister']:o>0?['పిన్ని','Mother’s younger sister']:['అమ్మ సోదరి','Mother’s sister'])}
 if(s==='PPP')return [m?'ముత్తాత':'ముత్తవ్వ',m?'Great-grandfather':'Great-grandmother']
 if(s==='CCC')return [m?'మునిమనవడు':'మునిమనవరాలు',m?'Great-grandson':'Great-granddaughter']
 if(s==='PW')return [dad?'నాన్న జీవిత భాగస్వామి':'అమ్మ జీవిత భాగస్వామి',dad?'Father’s spouse':'Mother’s spouse']
 if(s==='WC')return [m?'భాగస్వామి కొడుకు':'భాగస్వామి కూతురు',m?'Spouse’s son':'Spouse’s daughter']
 if(s==='CP')return [m?'బిడ్డ తండ్రి':'బిడ్డ తల్లి',m?'Child’s father':'Child’s mother']
 return ({P:m?['నాన్న','Father']:['అమ్మ','Mother'],C:m?['కొడుకు','Son']:['కూతురు','Daughter'],W:m?['భర్త','Husband']:['భార్య','Wife'],
 PP:[m?'తాతయ్య':dad?'నానమ్మ':'అమ్మమ్మ',(dad?'Paternal ':'Maternal ')+(m?'grandfather':'grandmother')],
 CC:m?['మనవడు','Grandson']:['మనవరాలు','Granddaughter'],PCC:m?['మేనల్లుడు','Nephew']:['మేనకోడలు','Niece'],SC:m?['మేనల్లుడు','Nephew']:['మేనకోడలు','Niece'],PPCC:['కజిన్','Cousin'],PSC:['కజిన్','Cousin'],CW:m?['అల్లుడు','Son-in-law']:['కోడలు','Daughter-in-law'],WP:m?['మామగారు','Father-in-law']:['అత్తగారు','Mother-in-law']})[s]||[steps.map(([v,k])=>(v.sex==='M'?{P:'నాన్న',C:'కొడుకు',S:'సోదరుడు',W:'భర్త'}:{P:'అమ్మ',C:'కూతురు',S:'సోదరి',W:'భార్య'})[k]).join(' › '),steps.map(([v,k])=>term(v,k)).join(' › ')]
 }
 return {nodes,edges,level,path,relation}
}
function term(p,k){return (p.sex==='M'?{P:'Father',C:'Son',S:'Brother',W:'Husband'}:{P:'Mother',C:'Daughter',S:'Sister',W:'Wife'})[k]}
function createPerson(name,sex,birth='',pic=''){return {id:crypto.randomUUID(),name,sex,birth,pic,parents:[],partners:[],sibs:[],avatar:sex==='M'?4:5}}
function attach(t,base,p,kind,second,shared){
 if(kind==='C')p.parents=[base.id,...second?[second]:[]]
 if(kind==='W')p.partners=[base.id]
 if(kind==='S'){p.parents=[...base.parents];p.sibs=[base.id]}
 if(kind==='P'){
 let ids=new Set([base.id])
 if(shared){
 let adj=new Map(t.people.map(q=>[q.id,[]]))
 for(let q of t.people)for(let a of q.sibs){adj.get(a).push(q.id);adj.get(q.id).push(a)}
 for(let id of ids)for(let a of adj.get(id))ids.add(a)
 }
 let group=t.people.filter(q=>ids.has(q.id))
 if(group.some(q=>q.parents.length>=2))throw Error('A sibling already has two parents. Uncheck the sibling option.')
 for(let q of group)q.parents.push(p.id)
 if(second)p.partners=[second]
 }
 t.people.push(p)
}
if(typeof module!=="undefined")module.exports={createPerson,attach,model}
