'use strict'
const $=id=>document.getElementById(id)
let en=false,selected=''
const t=(zh,english)=>en?english:zh
const words={
 tag:['仅含模拟数据 · 交互演示','SYNTHETIC DATA ONLY'],
 title:['卒中血管内治疗预后知识图谱','Stroke prognosis after endovascular treatment'],
 about:['所有研究、关系和数值均为虚构，仅展示软件功能，不能用于临床决策。','All studies, links and estimates are invented to demonstrate the software. Do not use for clinical decisions.'],
 map:['关系图谱','Association map'],reset:['重置','Reset'],save:['导出 JSON','Export JSON'],
 help:['选择左侧因素或右侧结局查看关联。再次选择可取消。','Select a predictor or outcome to filter the list. Select it again to clear.'],
 predictor:['预测因素','Predictors'],outcome:['结局','Outcomes'],
 guide:['如何理解提取等级','Understanding extraction grades'],
 explain:['A 表示模拟定位及区间齐全，B 表示有点估计或摘要依据，C 表示关系线索，D 表示需要核查。等级描述信息完整性，不能衡量临床证据强度。空值表示缺失，连线不代表因果。','A indicates a simulated source position and interval. B indicates an estimate or abstract support. C is a relationship clue. D needs review. Grades describe extraction completeness. Missing values are unknown. Links do not imply causality.'],
 foot:['ProG KG  ·  v1.5.1　演示导出仅包含筛选后的模拟记录。','ProG KG  ·  v1.5.1　Exports contain filtered synthetic records only.']
}
const labels=new Map([...demo.factors,...demo.outcomes,'已调整','未调整','模型3','汇总'].map((s,i)=>[s,['Baseline score','Imaging index','Time interval','Perfusion','Collateral score','Lab marker','Recovery','Imaging change','Follow-up event','Hospital outcome','Adjusted','Unadjusted','Model 3','Pooled'][i]]))
const label=s=>en?labels.get(s)||s:s
const types={observational_candidate:['观察性研究','Observational'],trial_candidate:['试验候选','Trial candidate'],systematic_review:['系统综述','Systematic review']}
const type=e=>demo.studies.find(s=>s.study_id===e.study_id).study_type
function options(id,title,rows){
 const el=$(id),previous=el.value
 el.setAttribute('aria-label',title)
 el.replaceChildren(new Option(title,''),...rows.map(([k,v])=>new Option(v,k)))
 el.value=previous
}
function setup(){
 document.documentElement.lang=en?'en':'zh-CN'
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(...words[el.dataset.t]))
 $('language').textContent=t('English','中文')
 $('search').placeholder=t('搜索因素、结局、指标或编号','Search predictors, outcomes, metrics or IDs')
 $('search').setAttribute('aria-label',$('search').placeholder)
 options('study',t('全部研究类型','All designs'),Object.entries(types).map(([k,v])=>[k,t(...v)]))
 options('quality',t('全部提取等级','All grades'),[...'ABCD'].map(k=>[k,t(k+' 级','Grade '+k)]))
 $('stats').replaceChildren()
 for(const [n,title] of [[demo.studies.length,t('模拟研究','Studies')],[demo.factors.length+demo.outcomes.length,t('节点','Nodes')],[demo.edges.length,t('关系','Links')]]){
  const cell=document.createElement('div'),b=document.createElement('b')
  b.textContent=n;cell.append(b,title);$('stats').append(cell)
 }
 for(const [id,items] of [['left',demo.factors],['right',demo.outcomes]]){
  $(id).replaceChildren(...items.map(v=>{
   const btn=document.createElement('button')
   btn.textContent=label(v);btn.dataset.node=v
   btn.onclick=()=>{selected=selected===v?'':v;render()}
   return btn
  }))
 }
 render()
}
let matches=[]
function render(){
 const q=$('search').value.trim().toLowerCase()
 matches=demo.edges.filter(e=>(!selected||[e.factor,e.outcome].includes(selected))&&
  (!$('study').value||type(e)===$('study').value)&&(!$('quality').value||e.quality[0]===$('quality').value)&&
  [e.factor,e.outcome,label(e.factor),label(e.outcome),e.metric,e.id,e.study_id].join(' ').toLowerCase().includes(q))
 $('select').textContent=label(selected)
 $('count').textContent=t('模拟记录 · ','Demo records · ')+matches.length
 $('export').disabled=!matches.length
 $('links').replaceChildren()
 $('list').replaceChildren()
 document.querySelectorAll('[data-node]').forEach(btn=>{
  const v=btn.dataset.node
  btn.setAttribute('aria-pressed',String(v===selected))
  btn.classList.toggle('muted',v!==selected&&!matches.some(e=>[e.factor,e.outcome].includes(v)))
 })
 for(const e of matches){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path')
  const y=60*demo.factors.indexOf(e.factor)+30,z=90*demo.outcomes.indexOf(e.outcome)+45
  path.setAttribute('d','M170 '+y+' C300 '+y+' 300 '+z+' 430 '+z)
  path.setAttribute('class','edge');$('links').append(path)
  const item=document.createElement('article')
  function add(tag,value,cls=''){const el=document.createElement(tag);el.className=cls;el.textContent=value;item.append(el)}
  add('b',label(e.factor)+' → '+label(e.outcome))
  add('div',[e.estimate==null?t('关联线索 · 无估计值','Clue · estimate unavailable'):e.metric+' '+e.estimate,
    e.ci_low==null?'':'95% CI '+e.ci_low+'–'+e.ci_high,e.p?'P '+e.p:''].filter(Boolean).join('   ·   '))
  add('small',[e.study_id,e.id,t(...(types[type(e)]||['未分类','Unclassified'])),label(e.model)].filter(Boolean).join(' · '))
  add('em',t(e.quality[0]+' 级','Grade '+e.quality[0]))
  if(e.flags.length)add('small',t('点估计在区间外，已隐藏区间','Interval hidden because it excludes the estimate'),'flag')
  if(e.multiplicity>1)add('small',t('已合并同一位置的重复项','Merged duplicate at the same position'))
  $('list').append(item)
 }
 if(!matches.length)$('list').textContent=t('没有匹配项，请重置筛选。','No matches. Reset the filters to see all records.')
 $('list').scrollTop=0
}
$('language').onclick=()=>{en=!en;setup()}
for(const id of ['study','quality','search'])$(id).oninput=render
$('clear').onclick=()=>{selected='';for(const k of ['search','study','quality'])$(k).value='';render()}
$('export').onclick=()=>{
 const a=document.createElement('a')
 a.download='ProG-KG-synthetic-v1.5.1.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify({synthetic:true,version:demo.version,edges:matches},null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1200)
}
setup()

