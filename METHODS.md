# Counting rules and limitations

The source snapshot indexes 2,914 publication records. Only 2,723 contribute paired rows. The other 191 records and the unpaired supplement do not enter this graph. Publication IDs have been counted internally and discarded. A publication entry may describe several cohorts, groups, models or time points. Several papers can share the same cohort. Cross-publication duplicates have not been adjudicated.

Each combination uses the normalized predictor and displayed endpoint, preferring the supplementary target when present. A link combines all records for that pair. Within a pair, publications are counted once by source study key. Across pairs, never add publication counts. A source has one automated design label but can have records of several extraction grades. The combined count of publications across grades is stored separately to avoid double counting.

## Aggregate format

graph.js contains the label lists, type labels, grade labels and grouped counts. Each data item is [predictor index, outcome index, groups]. Within a pair each group is an array with ten nonnegative integers.

| Position (zero-based) | Meaning |
| --- | --- |
| 0 | Index into types |
| 1 | Distinct publications for this pair and design |
| 2 through 5 | Counts of records graded A through D |
| 6 through 9 | Distinct publications within each of grades A through D |

A requires source alignment, estimate and interval. B indicates estimate or abstract support. C covers remaining clues. D takes precedence for review flags or missing identifiers. These labels are provisional. Link width and distribution bars encode frequencies. No effect estimates are pooled.

## Reproduction

rules.cjs contains upstream heuristics retained for reference. build.cjs groups previously classified, paired records. To rebuild locally with your own reviewed input, use node build.cjs followed by the path to an external JSON array. Each row needs factor, outcome, study_id, study_type and quality. The target field is optional. Labels and grade codes must match the documented format. This command replaces graph.js. Keep source files outside this directory. The included checks target the distributed snapshot. The private dataset is not supplied.

## 统计说明

按规范因素和展示结局组成一对，文献数在该组合内按原库文献键去重。不同组合间或不同等级间的文献数不可直接相加。研究类型按文献标注，等级按记录标注。多个时间点、阈值、亚组和模型可能落在同一组合。可能存在尚未确认的重复文献。图谱不提供效应量、方向或临床证据强度判断。单篇文献对应的组合也保留在本版，公开前需评估小样本组合是否适合披露。
