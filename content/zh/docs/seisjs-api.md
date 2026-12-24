---
title: "Wolfx SeisJS API 使用指南"
description: "SeisJS 观测数据的使用许可、WebSocket 接入方式，以及震度、烈度和地面运动观测值的单位。"
locale: zh
layout: docs
updated: 2026-12-24
source: seisapi_zh.html
---

## 简介

可以通过 WebSocket 接收 SeisJS 测站的观测数据。推送间隔取决于测站的上报频率。

震度采用日本气象厅震度分级，烈度参考《中国地震烈度表》（GB/T 17742-2020）计算。

服务器在连接建立时发送一次 `heartbeat`，之后每分钟发送一次。建议客户端回复 `ping`，但不作强制要求。

Wolfx Project 自管的 SeisJS 专用服务器位于香港。测站数据的上传与公开范围详见 [SeisJS 隐私说明](https://seis.wolfx.jp/PrivatePolicy/zh_CN)。

## [观测数据使用许可]{#observation-data-use}

SeisJS 观测数据可用于研究、开发、分析、可视化、公开展示及应用和服务的运营，无须 Wolfx Project 个别授权。集中接收数据并通过公开观测地图等持续向用户展示最新观测结果，也在许可范围内。

本许可仅就上述用途中的 SeisJS 观测数据优先于[服务条款第二条](/zh/legal/terms#data-redistribution)的事先授权要求。混合使用的其他数据仍适用各自的使用条件。

非公开提供或中继数据，供第三方独立运营的应用或服务用作数据源，仍须按第二条事先取得授权。禁止公开提供替代数据源的规定和[第一条的来源标注要求](/zh/legal/terms#use-and-attribution)仍然适用。

## WebSocket 连接地址

通过一个连接即可接收所有测站的 JSON 数据。

```text
wss://seisjs.wolfx.jp/all_seis
```

## 观测数据字段

| 字段 | 说明 |
| --- | --- |
| `type` | 测站 UUID（字符串型） |
| `region` | 测站所在位置。位置不公开时，请勿将此字段视为真实地名（字符串型） |
| `latitude` | 测站纬度。位置不公开或坐标不完整时，经纬度均为 `0`（数值型） |
| `longitude` | 测站经度（数值型） |
| `version` | 测站运行的 SeisJS 版本（数值型） |
| `PGA` | 合成峰值地面加速度（cm/s²）（数值型） |
| `PGV` | 合成峰值地面速度（cm/s）（数值型） |
| `PGD` | 合成峰值地面位移（cm）（数值型） |
| `PGA_EW` | 东西向峰值地面加速度（cm/s²）（数值型） |
| `PGV_EW` | 东西向峰值地面速度（cm/s）（数值型） |
| `PGD_EW` | 东西向峰值地面位移（cm）（数值型） |
| `PGA_NS` | 南北向峰值地面加速度（cm/s²）（数值型） |
| `PGV_NS` | 南北向峰值地面速度（cm/s）（数值型） |
| `PGD_NS` | 南北向峰值地面位移（cm）（数值型） |
| `PGA_UD` | 竖直向峰值地面加速度（cm/s²）（数值型） |
| `PGV_UD` | 竖直向峰值地面速度（cm/s）（数值型） |
| `PGD_UD` | 竖直向峰值地面位移（cm）（数值型） |
| `Max_PGA` | 最大合成 PGA（cm/s²）（数值型） |
| `Max_PGV` | 最大合成 PGV（cm/s）（数值型） |
| `Max_PGD` | 最大合成 PGD（cm）（数值型） |
| `Max_PGA_EW` | 最大东西向 PGA（cm/s²）（数值型） |
| `Max_PGV_EW` | 最大东西向 PGV（cm/s）（数值型） |
| `Max_PGD_EW` | 最大东西向 PGD（cm）（数值型） |
| `Max_PGA_NS` | 最大南北向 PGA（cm/s²）（数值型） |
| `Max_PGV_NS` | 最大南北向 PGV（cm/s）（数值型） |
| `Max_PGD_NS` | 最大南北向 PGD（cm）（数值型） |
| `Max_PGA_UD` | 最大竖直向 PGA（cm/s²）（数值型） |
| `Max_PGV_UD` | 最大竖直向 PGV（cm/s）（数值型） |
| `Max_PGD_UD` | 最大竖直向 PGD（cm）（数值型） |
| `Shindo` | 合成分量计算的日本气象厅震度（字符串型） |
| `Max_Shindo` | 最大日本气象厅震度（字符串型） |
| `CalcShindo` | 合成分量计算的日本气象厅计测震度（数值型） |
| `Max_CalcShindo` | 最大日本气象厅计测震度（数值型） |
| `Intensity` | 合成分量计算的中国地震烈度（CSIS）（数值型） |
| `Max_Intensity` | 最大烈度（CSIS）（数值型） |
| `LPGM` | 长周期地震动等级（数值型） |
| `Max_LPGM` | 最大长周期地震动等级（数值型） |
| `Sva30` | 水平地震动的绝对速度反应谱最大值。在自振周期 1.6～7.8 秒、阻尼比 5% 的条件下，取最近 30 秒内的最大值（cm/s，数值型） |
| `Max_Sva30` | `Sva30` 最大值（cm/s，数值型） |
| `error_code` | 测站端错误代码（数值型数组） |
| `private` | 是否将测站位置设为不公开（布尔型） |
| `is_desktop` | 是否为桌面端（布尔型） |
| `High_Precision` | 服务端是否将测站识别为 iOS 设备（布尔型） |
| `update_at` | 测站数据时间（UTC+8，字符串型） |
| `create_at` | 服务端生成 JSON 的时间（服务端本地时间，字符串型） |

## WebSocket 手动查询命令

```text
ping
```

## WebSocket 消息格式

### 通用字段

| 字段 | 说明 |
| --- | --- |
| `type` | 消息类型或测站 UUID（字符串型） |

### 心跳消息（`heartbeat`）

| 字段 | 说明 |
| --- | --- |
| `type` | `heartbeat`（字符串型） |
| `ver` | 服务端版本号（数值型） |
| `id` | 本次连接的 ID（字符串型） |
| `timestamp` | 发送时间的 Unix 时间戳（毫秒，数值型） |

### ping 响应（`pong`）

| 字段 | 说明 |
| --- | --- |
| `type` | `pong`（字符串型） |
| `timestamp` | 发送时间的 Unix 时间戳（毫秒，数值型） |
