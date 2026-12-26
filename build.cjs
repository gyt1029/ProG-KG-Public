'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const types=['observational_candidate','secondary_analysis','trial_candidate','randomized_trial_candidate','meta_analysis','systematic_review','review_candidate','case_report_series','protocol','unclassified']
const grades=['A','B','C','D']
function aggregate(rows){
 const factors=[],outcomes=[],pairs=new Map(),papers=new Map()
 function index(labels,v){
  assert(typeof v==='string'&&v.length>0&&v.length<=80&&!/10\.\d{4,9}\/|PMC\d+|PMID|[RS][0-9a-f]{12}|https?:|\w+@[\w.-]+\.[a-z]{2,}|[<>\r\n]/i.test(v), 'Review vocabulary before building')
  if(!labels.includes(v))labels.push(v)
  return labels.indexOf(v)
 }
 for(const r of rows){
  const f=index(factors,r.factor),o=index(outcomes,r.target||r.outcome),key=f+':'+o
  const type=types.indexOf(r.study_type),grade=grades.indexOf(r.quality[0])
  assert(type>=0&&grade>=0&&r.study_id)
  if(papers.has(r.study_id))assert.equal(papers.get(r.study_id),type)
  papers.set(r.study_id,type)
  if(!pairs.has(key))pairs.set(key,{f,o,groups:new Map()})
  const {groups}=pairs.get(key)
  if(!groups.has(type))groups.set(type,{papers:new Set(),counts:[0,0,0,0],byGrade:grades.map(()=>new Set())})
  const group=groups.get(type)
  group.papers.add(r.study_id)
  group.counts[grade]++
  group.byGrade[grade].add(r.study_id)
 }
 const data=Array.from(pairs.values(),({f,o,groups})=>[f,o,Array.from(groups,([type,g])=>[type,g.papers.size,...g.counts,...g.byGrade.map(s=>s.size)])])
 return {version:'1.5.3',factors,outcomes,types,grades,publications:papers.size,records:rows.length,data}
}
if(require.main===module){
 if(!process.argv[2])throw Error('Pass an external JSON file containing reviewed structured rows')
 const result=aggregate(JSON.parse(fs.readFileSync(process.argv[2],'utf8')))
 fs.writeFileSync(__dirname+'/graph.js','const graphData = '+JSON.stringify(result)+';\n')
}
module.exports={aggregate}

