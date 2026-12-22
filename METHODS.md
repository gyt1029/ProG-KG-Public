# Methods and data dictionary

Each edge connects a predictor to an outcome. An arrow represents the direction of the query. It makes no causal claim. Multiple edges may share a study.

| Field | Meaning |
| --- | --- |
| synthetic, version | Demo flag and software version |
| study_id, id | Fictional SIM-S study key and SIM-E edge key |
| study_type, secondary, population_scope | Keyword-based design category, review indicator and synthetic scope |
| factor, outcome, relation | Predictor, endpoint and relationship category |
| model, metric | Simulated model and measure. OR, HR and RR stand for odds ratio, hazard ratio and risk ratio |
| estimate, ci_low, ci_high, p | Example point estimate, lower and upper limits of the simulated 95% interval, and P value with operator. Missing values are null or blank |
| aligned, flags | Simulated source position available and machine warnings |
| multiplicity, duplicate_group, possible_duplicate | Number of inputs represented, first edge in the group and unresolved duplication indicator |
| quality | Machine extraction grade |

## Rules

1. classify uses title and design keywords. A label is provisional.
2. dedup groups equal serialized fields except id. It merges only rows with the same nonempty source key. Supply consistent field order. Missing keys preserve separate records.
3. clean mutates the record. It checks positive ratios, bounded performance metrics, correlation limits, intervals and P values. A suspect interval is hidden while an otherwise admissible estimate remains visible. The original input is in build.cjs.
4. grade uses the U category for unpaired rows and D for warnings, potential duplicates, pending mapping, exclusions or missing source identifiers. A denotes aligned estimates with intervals. B denotes estimates or abstract support. C denotes other relationship clues. The demo simulates source availability in memory. Grades describe extraction completeness and do not assess clinical evidence strength.

The graph uses only paired rows. A missing estimate cannot establish absence of association. These rules do not verify model choice, sample overlap or statistical consistency across all fields.
