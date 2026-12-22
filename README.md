# ProG KG

**Stroke prognosis after endovascular treatment · v1.5.1**

[Open the interactive demo](https://gyt1029.github.io/ProG-KG-Public/) · [Methods and fields](METHODS.md) · [Contribute](CONTRIBUTING.md) · [Changes](CHANGELOG.md)

ProG KG connects predictors and outcomes in a searchable graph. This public software preview uses **synthetic data only**. Its six fictional studies illustrate twelve associations, including missing estimates and a flagged interval. All numbers and relationships are invented. Do not use them for research conclusions or clinical care.

## Explore

Open the demo, select English, then choose a predictor or outcome. Filter by design or extraction grade and export the matching examples as JSON. Select grade D to see how the program handles an estimate outside its interval.

To run offline, download and extract the repository, then open index.html in a browser. No packages, tracking scripts or data services are required.

## Reproduce the demo

With Node.js 24, run the following commands from the project directory.

    node build.cjs
    node check.cjs

The builder recreates demo.js from the invented inputs in build.cjs. The checks validate the snapshot, graph references, deduplication, statistical flags and grades. The public code starts with structured rows. Article retrieval, text extraction and private source matching are outside this release.

## Data availability and citation

The research database, source documents, evidence excerpts and internal review files are withheld pending review of provenance and permissions. This repository contains no research dataset or dataset DOI. The project team has not selected a software license for this preview.

Suggested software citation — ProG KG, version 1.5.1, interactive software preview. https://github.com/gyt1029/ProG-KG-Public

## 中文说明

ProG KG 是卒中血管内治疗预后知识图谱。本版仅使用模拟数据展示预测因素与结局的关联、统计异常处理和提取质量分级。所有研究、关系与数值均为虚构，不能用于临床决策或科研推断。

点击节点可查看对应记录。选择 D 级可查看异常区间的处理结果。导出内容使用固定的字段和中文术语，切换语言只影响页面显示。下载解压后双击 index.html 即可离线使用。

真实研究数据库、原始文献和内部核查材料暂未公开。引用本软件时请注明项目名、版本号和仓库地址。
