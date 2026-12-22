function classify({scope,design,title},review){
 const t=title||'',d=design||''
 const secondary=review||scope==='二次研究'||/系统综述|荟萃/.test(d)||/meta[- ]?analys|systematic review|umbrella review|scoping review/i.test(t)
 let study_type=
 /撤稿隔离|范围外|版本合并|人工限制/.test(scope)?'excluded':
 /\bprotocol\b/i.test(t)&&/study protocol|protocol for|trial protocol|protocol of/i.test(t)?'protocol':
 /meta[- ]?analys/i.test(t)?'meta_analysis':
 /systematic review/i.test(t)?'systematic_review':
 secondary?'review_candidate':
 /试验二次分析/.test(d)||/post[- ]?hoc|secondary analysis/i.test(t)?'secondary_analysis':
 /case (report|series)/i.test(t)?'case_report_series':
 /randomi[sz]ed (controlled |clinical )?trial/i.test(t)&&!/(non[- ]?random|observational)/i.test(t)?'randomized_trial_candidate':
 /试验/.test(d)?'trial_candidate':
 /回顾性|前瞻性|登记|队列|观察性/.test(d)?'observational_candidate':'unclassified'
 return {study_type,secondary,population_scope:scope}
}
function dedup(rows,anchors,table,links){
 const groups=new Map(),out=[]
 for(const {id,...rest} of rows){
  const key=JSON.stringify(rest)
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push({id,...rest})
 }
 for(const g of groups.values()){
  const seen=new Map(),group=g.length>1?g[0].id:''
  for(const r of g){
   const k=anchors[r.id]?.[0]||r.id
   if(!seen.has(k)){seen.set(k,r);r.multiplicity=0;out.push(r)}
   const rep=seen.get(k)
   rep.multiplicity++
   if(group)links.push({dataset:table,original_id:r.id,retained_id:rep.id,group_id:group})
  }
  for(const r of seen.values()){
   r.duplicate_group=group
   r.possible_duplicate=seen.size>1
  }
 }
 return out
}
function issues(r){
 const {estimate:e,ci_low:l,ci_high:h,metric:m,p}=r,flags=[]
 const bad=v=>v!=null&&(!Number.isFinite(v)||(/^(OR|RR|HR|有序OR|common OR|cOR|aOR|acOR|aHR|rate ratio|Common odds ratio)$/i.test(m)&&v<=0)||(/^(AUC|C统计量)$/.test(m)&&(v<0||v>1))||(/相关系数/.test(m)&&Math.abs(v)>1))
 if(e!=null&&(!m||/[|/]|待核/.test(m)))flags.push('指标不明确')
 if(bad(e))flags.push('估计越界')
 if(bad(l)||bad(h)||(l==null)!=(h==null)||l!=null&&(l>h||e==null))flags.push('区间无效')
 if(e!=null&&l!=null&&h!=null&&(e<l||e>h))flags.push('估计在区间外')
 if(p&&!/^(?:[<>]=?|=|≤|≥)?(?:0(?:\.\d+)?|1(?:\.0+)?)$/.test(p))flags.push('P格式异常')
 if(/^([=<≤]?)0(\.0+)?$/.test(p))flags.push('P零值待核')
 return flags
}
function clean(r){
 const f=issues(r)
 if(f.includes('估计越界')){r.estimate=null;r.relation='关联线索'}
 if(f.some(x=>/区间|估计越界/.test(x)))r.ci_low=r.ci_high=null
 if(f.some(x=>x.startsWith('P')))r.p=''
 r.flags=[...new Set([...r.flags,...f])]
 return f
}
function grade(r,study,paired){
 if(!paired)return 'U_未配对'
 if(r.flags.length||r.possible_duplicate||r.mapping==='术语待核'||study.study_type==='excluded'||!(study.doi||study.pmid||study.pmcid))return 'D_待核'
 if(r.estimate!=null&&r.ci_low!=null&&r.aligned)return 'A_定位及区间齐全'
 if(r.estimate!=null||['联网摘要','摘要'].includes(r.basis))return 'B_数值或摘要支持'
 return 'C_关系线索'
}
module.exports={classify,dedup,issues,clean,grade}
