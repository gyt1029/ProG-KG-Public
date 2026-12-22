'use strict'
const {classify,dedup,clean,grade}=require('./rules.cjs')
const fs=require('node:fs')
const factors=['基线评分','影像指数','时间间隔','灌注指标','侧支评分','实验室指标']
const outcomes=['功能恢复','影像变化','随访事件','住院结局']
const designs=['队列','登记','试验','观察性','前瞻性','系统综述']
const studies=designs.map((design,i)=>({
  study_id:'SIM-S0'+(i+1),...classify({scope:'模拟人群',design,title:i===5?'Synthetic systematic review':''},false)
}))
// Invented scenarios only. The last two columns are synthetic source positions and model labels.
const examples=[
 [0,0,0,'OR',1.32,1.07,1.64,'=0.012',1,'已调整'],
 [0,1,1,'HR',0.84,0.63,1.12,'=0.24',2,'已调整'],
 [1,0,2,'RR',1.17,1.02,1.34,'=0.026',3,'未调整'],
 [1,2,1,'OR',0.78,null,null,'',4,'已调整'],
 [2,0,3,'OR',0.92,0.77,1.10,'=0.36',5,'模型3'],
 [2,3,2,'',null,null,null,'',6,''],
 [3,1,0,'RR',1.41,1.08,1.84,'=0.01',7,'已调整'],
 [3,3,4,'HR',1.25,1.31,1.64,'',8,'未调整'],
 [4,0,4,'OR',0.73,0.55,0.97,'=0.031',9,'模型3'],
 [4,2,5,'RR',0.96,0.67,1.37,'=0.82',10,'汇总'],
 [5,2,3,'',null,null,null,'',11,''],
 [5,3,5,'OR',1.12,0.89,1.41,'=0.33',12,'汇总'],
 [0,0,0,'OR',1.32,1.07,1.64,'=0.012',1,'已调整']
]
function build(){
 const anchors={},links=[]
 const raw=examples.map(([f,o,s,metric,estimate,ci_low,ci_high,p,pos,model],i)=>{
  const id='SIM-E'+String(i+1).padStart(2,'0')
  anchors[id]=['synthetic-position-'+pos]
  return {id,study_id:studies[s].study_id,factor:factors[f],outcome:outcomes[o],metric,
   estimate,ci_low,ci_high,p,model,flags:[],aligned:true,relation:estimate===null?'关联线索':'数值估计'}
 })
 const edges=dedup(raw,anchors,'synthetic',links)
 for(const e of edges){
  clean(e)
  const s=studies.find(s=>s.study_id===e.study_id)
  // Simulate a resolvable source for the grading example without issuing a real identifier.
  e.quality=grade(e,{...s,doi:'SIMULATED'},true)
 }
 return {version:'1.5.1',synthetic:true,factors,outcomes,studies,edges}
}
const serialize=()=> 'const demo = '+JSON.stringify(build(),null,2)+';\n'
if(require.main===module)fs.writeFileSync(__dirname+'/demo.js',serialize())
module.exports={build,serialize}

