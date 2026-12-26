# ProG KG v1.5.3

**Stroke prognosis after endovascular treatment · Aggregate visualization**

This bilingual explorer summarizes 30,019 machine-extracted records from 2,723 publication entries. Its 909 predictor labels and 216 outcomes form 3,585 distinct pairs. The default graph emphasizes frequent nodes. All nodes are available in the selectors.

Open index.html locally, or serve the directory as a static site. No installation or external data service is required. Use Node.js 24 and run node check.cjs to verify the aggregate snapshot.

## Explore the graph

1. Search a term such as NIHSS. Select a predictor or an outcome to explore its neighbors. Use arrows to browse additional neighbors.
2. Select a connecting line or pair name for a single pair. The study type panel shows record counts. Click a grade chip to filter and click it again to clear.
3. Export JSON to save the matching aggregates across all result pages. The top counters describe the full snapshot. Pair totals and distributions follow the active filters.

## Data availability

The release includes normalized labels and grouped counts from the v1.5.0 research snapshot. It omits publication identifiers, article text, individual evidence rows, numerical effects and private review files. No minimum group size was applied. There are 2,505 pairs with a single indexed publication. All shipped counts and labels are downloadable.

See [methods and limitations](METHODS.md). Extraction grades describe data completeness. These counts cannot support clinical decisions or establish association strength or causality. The source collection has not completed independent review. No blanket license for third-party content is granted.

## 中文说明

本版展示卒中血管内治疗预后图谱的真实汇总数据。下载后解压，双击 index.html。上方总数固定，筛选后的组合数和配对记录数在右侧更新。节点数字是当前范围内的记录数，包含屏幕外的相邻关系。

选择任意节点后可翻页浏览邻居。点击连线、右侧组合名称或同时指定两端来聚焦组合。返回恢复上一层，全图解除节点限制，全部重置清除筛选。可按记录数或组合内去重文献数排序。导出的 JSON 包括全部匹配组合。英文界面保留原始规范化术语。

引用软件时请注明 ProG KG、版本 v1.5.3 和实际使用的版本地址。数据尚待独立人工复核，仅供研究。
