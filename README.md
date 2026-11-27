# 瓦楞原纸框架供货的提货指令与价差归属

两条包装生产线的叫料资料与供应仓交收口径。纸卷为唯一货位实际件，定价合同用合成整分和整数千克。

## 本地运行

使用 Node.js 22.23.4 与 npm。项目使用 Node.js 标准库。

```sh
npm ci --offline
npm test
npm start
```

启动入口是本地合作方演练服务，默认监听 `127.0.0.1:8080`，可通过 `PORT` 更改端口。
测试会实际请求合作方接口，并核对各来源记录间的标识与时间。所有资料均为合成数据。

## 业务资料

- [`lines.json`](fixtures/lines.json) 记录产线经采购确认的适机条件。widthMm 为幅宽闭区间，gsm 是允许克重，gradeList 由产线明确许可。
- [`calloffs.json`](fixtures/calloffs.json) 记录车间叫料单，splitAllowed 表示接受分次履行，kg 是需求重量。
- [`supply.json`](fixtures/supply.json) 记录供应商各仓同一货主的实际卷。不同仓可能提供同一可交期，卷号跨仓保持唯一。massKg 是供应仓申报重量。
- [`contract-rates.json`](fixtures/contract-rates.json) 记录约定价格为每千克整分，时间左闭右开。每档最高可承诺重量，确认的替代也需按所选品级适用。

## 对端接口

`GET /health` 返回对端运行状态。`GET /feeds/{source}` 返回 `{ records: [...] }`。数组是源端报送顺序，业务发生时间以记录字段为准。

- `loading` 提供字段 `event`、`warehouse`、`loading`、`order`、`rolls`、`state`、`at`。
- `receiving` 提供字段 `receipt`、`revision`、`roll`、`order`、`weighedKg`、`decision`、`at`。

`POST /exchange/{source}` 接收 JSON 中的 `op` 和 `ref`，对应外部操作与流水。单个流水的连续请求逐次读取该流水的回执，之后重复返回最后一条。对端重启会重置本地回放位置。其他字段可随请求传给本地对端。回执的业务状态以正文为准，响应码仅表明本次交互。

| 来源 | op | ref | 业务含义 |
| --- | --- | --- | --- |
| `warehouse-west` | `dispatch` | `LD8` | 外仓确认是否按该提货指令发卷 |
| `warehouse-west` | `status` | `LD8` | 按提货批次查询发卷 |
