'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs')
const source=fs.readFileSync(__dirname+'/graph.js','utf8').trim()
assert(source.startsWith('const graphData = ')&&source.endsWith(';'))
const kg=JSON.parse(source.slice(18,-1))
assert.deepEqual(Object.keys(kg),['version','factors','outcomes','types','grades','publications','records','data'])
assert.equal(kg.version,'1.5.3')
const {factors,outcomes,types,grades,data}=kg
assert.deepEqual([factors.length,outcomes.length,data.length,kg.publications,kg.records],[909,216,3585,2723,30019])
assert.deepEqual(grades,['A','B','C','D'])
for(const a of [factors,outcomes,types]){
 assert.equal(a.length,new Set(a).size)
 assert(a.every(v=>typeof v==='string'&&v.length>0&&v.length<81))
}
assert(!/10\.\d{4,9}\/|PMC\d+|PMID|[RS][0-9a-f]{12}|https?:|[<>]|study_id|ci_low|estimate|evidence_id/i.test(source))
const sums=[0,0,0,0],keys=new Set(),fSet=new Set(),oSet=new Set()
let singles=0
for(const pair of data){
 assert.equal(pair.length,3)
 const [f,o,groups]=pair
 assert(Number.isInteger(f)&&Number.isInteger(o)&&factors[f]&&outcomes[o]&&groups.length)
 fSet.add(f);oSet.add(o);keys.add(f+':'+o)
 const used=new Set()
 let publications=0
 for(const group of groups){
 assert(group.length===10&&group.every(n=>Number.isSafeInteger(n)&&n>=0))
 const [k,docs]=group
 assert(types[k]&&!used.has(k)&&docs>0)
 used.add(k);publications+=docs
 assert(docs<=group.slice(6).reduce((a,b)=>a+b,0))
 for(let j=0;j<4;j++){
  const count=group[j+2],papers=group[j+6]
  assert(papers<=count&&papers<=docs&&Boolean(count)===Boolean(papers))
  sums[j]+=count
 }
 }
 if(publications===1)singles++
}
assert.deepEqual([keys.size,fSet.size,oSet.size],[3585,909,216])
assert.deepEqual(sums,[12973,564,9376,7106])
console.log('PASS',sums, singles,'single-publication pairs')
