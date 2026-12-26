'use strict'
const $=id=>document.getElementById(id)
const designs={observational_candidate:'观察性研究候选',trial_candidate:'试验候选',randomized_trial_candidate:'随机试验候选',secondary_analysis:'二次分析',meta_analysis:'荟萃分析',systematic_review:'系统综述',review_candidate:'综述候选',protocol:'研究方案',excluded:'排除',unclassified:'未分类',case_report_series:'病例报告或系列'}
function el(parent,tag,text,cls=''){
 const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n
}
function select(id,caption,values){
 const s=$(id),v=s.value
 s.replaceChildren(new Option(caption,''),...values.map(([value,name])=>new Option(name,value)))
 s.setAttribute('aria-label',caption);s.value=v
}
function navigate(pair){
 trail.push({pair:focusPair,offset,page})
 focusPair=pair;offset=page=0;filter()
}
function network(){
 const groups=new Map(),counts=new Map()
 for(const {i,n} of found){
  const [f,o]=links[i],key=f+'|'+o
  groups.set(key,(groups.get(key)||0)+n)
  const weight=n;for(const n of [f,o])counts.set(n,(counts.get(n)||0)+weight)
 }
 const [f,o]=focusPair,local=!!(f||o),size=7
 const buckets=[[],[]]
 for(const id of [...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)))buckets[id[0]==='F'?0:1].push(id)
 const total=local?Math.max(...buckets.map(v=>v.length)):0
 offset=Math.min(offset,Math.max(0,Math.ceil(total/size)-1))
 const sides=buckets.map((v,k)=>v.slice(focusPair[k]?0:offset*size,(focusPair[k]?0:offset*size)+size))
 const svg=$('links');svg.replaceChildren()
 const paths=[]
 const hover=(id,on)=>{for(const [path,a,b] of paths)path.classList.toggle('hot',on&&(a===id||b===id))}
 sides.forEach((items,k)=>{
 const panel=$(k?'right':'left');panel.replaceChildren()
 for(const id of items){
 const btn=el(panel,'button','')
 el(btn,'span',label(id));el(btn,'b',fmt(counts.get(id)))
 btn.title=label(id)+' · '+fmt(counts.get(id));btn.setAttribute('aria-pressed',String(focusPair[k]===id))
 btn.onmouseenter=()=>hover(id,true);btn.onmouseleave=()=>hover(id,false)
 btn.onclick=()=>navigate(focusPair[k]===id&&!focusPair[1-k]?['','']:k?['',id]:[id,''])
 }
 })
 sides[0].forEach((a,i)=>sides[1].forEach((b,j)=>{
 const n=groups.get(a+'|'+b)
 if(!n)return
 const path=document.createElementNS(svg.namespaceURI,'path'),y=(i+.5)*420/sides[0].length,z=(j+.5)*420/sides[1].length
 path.setAttribute('d','M194 '+y+' C300 '+y+' 300 '+z+' 406 '+z)
 path.setAttribute('class','edge');path.style.strokeWidth=(local?2:1.3)+Math.log2(n)*(local ? .54 : .33);path.style.opacity=local?'.78':'.38'
 const msg=label(a)+' → '+label(b)+' · '+fmt(n)
 const title=document.createElementNS(svg.namespaceURI,'title');title.textContent=msg;path.append(title)
 path.onmouseenter=()=>{$('hint').textContent=msg;path.classList.add('hot')}
 path.onmouseleave=()=>{$('hint').textContent=note;path.classList.remove('hot')}
 path.onclick=()=>navigate([a,b])
 svg.append(path);paths.push([path,a,b])
 }))
 const note=!found.length?t('无匹配，请调整筛选','No matches'):local?(f&&o?t('已聚焦单个组合','One pair'):t('相邻节点 ','Neighbors ')+(offset*size+1)+'–'+Math.min(total,(offset+1)*size)+' / '+total):t('高频节点概览 · 全部组合 ','Top nodes · total pairs ')+fmt(groups.size)
 $('hint').textContent=note
 $('graphnote').textContent=local?t('选择相邻节点切换中心，点击连线锁定组合。','Select a neighbor to pivot. Select a link to isolate a pair.'):t('左右各显示最多 7 个高频节点。下拉框可选全部节点。','Up to seven top nodes per side. Pick any node above.')
 $('prev').disabled=!offset;$('next').disabled=(offset+1)*size>=total
}
const per=20
function pager(items,current,id,prev,next){
 $(id).textContent=items.length?(current+1)+' / '+Math.ceil(items.length/per)+'　·　'+fmt(items.length):'0'
 $(prev).disabled=!current;$(next).disabled=(current+1)*per>=items.length
 return items.slice(current*per,(current+1)*per)
}
const {factors,outcomes,types,grades,data,records,publications}=graphData
const links=data.map(([f,o])=>['F'+f,'O'+o])
const label=id=>id?(id[0]==='F'?factors:outcomes)[Number(id.slice(1))]:''
const fmt=n=>n.toLocaleString('en')
let en=false,focusPair=['',''],trail=[],offset=0,page=0,found=[]
const t=(zh,english)=>en?english:zh
const design=k=>en?k.replaceAll('_',' '):designs[k]||k
const words={
 tag:['公开可视化版　/　文献汇总','PUBLIC EDITION  /  AGGREGATED EVIDENCE'],
 title:['卒中血管内治疗预后知识图谱','Stroke prognosis after endovascular treatment'],
 sub:['选择节点展开局部网络，点击连线或组合名称查看研究类型和提取等级分布。','Select a node to explore its neighbors. Select a link or pair to view design and extraction grades. Labels remain in Chinese.'],
 map:['关系图谱','Graph'],reset:['全部重置','Reset all'],export:['导出汇总','Export totals'],
 back:['返回','Back'],home:['全图','Overview'],
 how:['如何理解记录数和提取等级','Reading the counts and grades'],
 guide:['文献数按组合内文献编号去重。不同组合可能引用同一文献，文献数不可直接相加。连线粗细表示记录数，不能说明关联强度、方向或因果。A 表示有定位、估计和区间，B 表示有估计或摘要依据，C 为关系线索，D 为待核。分级仅描述自动提取完整性。研究类型为自动标注。','Publications are counted once within a pair and may occur in other pairs. Width indicates record count only. A indicates a locator, estimate and interval. B indicates an estimate or abstract support. C is a clue. D needs review. Grades measure extraction completeness. Study types are automated.'],
 footer:['ProG KG v1.5.3　·　汇总自 v1.5.0 配对数据　·　未完成独立人工复核，仅供研究。','ProG KG v1.5.3 · Aggregated from v1.5.0 · Pending independent review. Research use only.']
}
function init(){
 document.documentElement.lang=t('zh-CN','en')
 document.querySelectorAll('[data-t]').forEach(n=>n.textContent=t(...words[n.dataset.t]))
 $('language').textContent=t('English','中文')
 $('stats').replaceChildren()
 for(const [num,title] of [[publications,t('有配对的文献','Publications')],[factors.length+outcomes.length,t('节点','Nodes')],[data.length,t('组合','Pairs')],[records,t('配对记录','Records')]]){
 const div=el($('stats'),'div','');el(div,'b',fmt(num));div.append(title)
 }
 $('search').placeholder=t('搜索预测因素或结局，如 NIHSS、死亡','Search predictors or outcomes, e.g. NIHSS')
 $('search').setAttribute('aria-label',$('search').placeholder)
 select('sort',t('按记录数排序','Most records'),[['papers',t('按文献数排序','Most publications')]])
 select('grade',t('全部提取等级','All grades'),grades.map((v,i)=>[v,v+' · '+t(['定位及区间齐全','数值或摘要支持','关系线索','待核'][i],['Located + interval','Estimate or abstract','Clue','Review'][i])]))
 select('design',t('全部研究类型','Study types'),types.map(k=>[k,design(k)]))
 for(const [k,id] of ['F','O'].entries()){
 const items=(k?outcomes:factors).map((v,i)=>[id+i,v]).sort((a,b)=>a[1].localeCompare(b[1],'zh'))
 select(id,(k?t('全部结局','Outcomes'):t('全部预测因素','Predictors'))+' · '+items.length,items)
 }
 for(const id of ['prev','before','next','after'])$(id).setAttribute('aria-label',['prev','before'].includes(id)?t('上一页','Previous'):t('下一页','Next'))
 filter()
}
function filter(){
 const q=$('search').value.trim().toLowerCase(),g=grades.indexOf($('grade').value),d=types.indexOf($('design').value)
 const [f,o]=focusPair
 $('F').value=f;$('O').value=o
 $('back').disabled=!trail.length;$('home').disabled=!(f||o)
 found=[]
 const totals=[0,0,0,0],byType=types.map(()=>0)
 data.forEach(([, ,groups],i)=>{
 const [a,b]=links[i]
 if(f&&f!==a||o&&o!==b||q&&!(label(a)+' '+label(b)).toLowerCase().includes(q))return
 let n=0,papers=0
 const counts=[0,0,0,0],distribution={}
 for(const group of groups){
 const k=group[0]
 if(d>=0&&k!==d)continue
 let size=0
 for(let j=0;j<4;j++)if(g<0||j===g){
 const c=group[j+2]
 counts[j]+=c;totals[j]+=c;size+=c
 }
 if(!size)continue
 distribution[types[k]]=size
 n+=size;byType[k]+=size;papers+=g<0?group[1]:group[6+g]
 }
 if(n)found.push({i,n,papers,counts,distribution})
 })
 found.sort((a,b)=>($('sort').value?b.papers-a.papers:0)||b.n-a.n||a.i-b.i)
 const total=totals.reduce((a,b)=>a+b,0)
 $('count').textContent=t('组合 · ','Pairs · ')+fmt(found.length)
 $('context').textContent=fmt(total)+t(' 条匹配记录，文献数在每个组合内去重。',' matching records. Publications counted per pair.')
 $('export').disabled=!found.length
 const summary=$('summary');summary.replaceChildren()
 el(summary,'b',t('提取等级','Grades'))
 const bar=el(summary,'div','','bartrack')
 totals.forEach((n,i)=>{
 const seg=el(bar,'div','',grades[i]);seg.style.width=(total?n*100/total:0)+'%'
 const item=el(summary,'button',grades[i]+'  '+fmt(n),'chip '+grades[i])
 item.setAttribute('aria-pressed',String(i===g));item.onclick=()=>{$('grade').value=g===i?'':grades[i];refilter()}
 })
 const breakbox=$('breakdown');breakbox.replaceChildren()
 const details=el(breakbox,'details','')
 details.open=found.length===1
 el(details,'summary',t('研究类型分布 · 记录数','Study types · records'))
 byType.map((v,i)=>[i,v]).filter(([,v])=>v).sort((a,b)=>b[1]-a[1]).forEach(([i,v])=>{
 const line=el(details,'div','','line')
 el(line,'span',design(types[i]));const track=el(line,'div','','bartrack')
 el(track,'div','','A').style.width=v*100/total+'%'
 el(line,'b',fmt(v))
 })
 network();list()
}
function refilter(){trail=[];offset=page=0;filter()}
function list(){
 const panel=$('list');panel.replaceChildren()
 if(!found.length)el(panel,'p',t('没有匹配组合，请调整条件或重置。','No matches. Adjust filters or reset.'))
 for(const {i,n,papers,counts,distribution} of pager(found,page,'page','before','after')){
 const [f,o]=links[i],box=el(panel,'article','')
 const pair=el(box,'button',label(f)+' → '+label(o),'pair')
 pair.onclick=()=>navigate([f,o])
 el(box,'div',fmt(papers)+t(' 篇文献　·　',' publications · ')+fmt(n)+t(' 条记录',' records'),'num')
 const line=el(box,'div','','badges')
 counts.forEach((v,i)=>{if(v)el(line,'span',grades[i]+' '+fmt(v),'grade '+grades[i])})
 const details=el(box,'details','')
 el(details,'summary',t('研究类型','Study types')+' · '+Object.keys(distribution).length)
 for(const [k,v] of Object.entries(distribution))el(details,'small',design(k)+' · '+fmt(v))
 }
 panel.scrollTop=0
}
$('language').onclick=()=>{en=!en;init()}
$('clear').onclick=()=>{
 for(const k of ['search','grade','design','sort'])$(k).value=''
 focusPair=['',''];refilter()
}
$('home').onclick=()=>navigate(['',''])
$('back').onclick=()=>{const s=trail.pop();if(s){focusPair=s.pair;offset=s.offset;page=s.page;filter()}}
for(const [i,k] of ['F','O'].entries())$(k).onchange=()=>{const pair=focusPair.slice();pair[i]=$(k).value;navigate(pair)}
for(const k of ['search','grade','design','sort'])$(k).oninput=refilter
for(const [id,delta] of [['before',-1],['after',1],['prev',-1],['next',1]]){
 $(id).onclick=()=>{if(id==='next'||id==='prev'){offset+=delta;network()}else{page+=delta;list()}}
}
$('export').onclick=()=>{
 const pairs=found.map(({i,n,papers,counts,distribution})=>({predictor:label(links[i][0]),outcome:label(links[i][1]),publications:papers,records:n,grades:Object.fromEntries(grades.map((k,j)=>[k,counts[j]])),designs:distribution}))
 const a=document.createElement('a')
 const data={version:graphData.version,aggregate:true,grade:$('grade').value,design:$('design').value,pairs}
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
 a.download='ProG-KG-aggregates-v1.5.3.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
init()
