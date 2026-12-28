---
title: "Wolfx SeisJS API 使用指南"
description: "SeisJS 观测数据的使用许可、WebSocket 接入方式，以及震度、烈度和地面运动观测值的单位。"
locale: zh
layout: docs
updated: 2026-12-28
source: seisapi_zh.html
---

## WebSocket 简介

SeisJS 测站更新观测数据时，服务器会推送新的 JSON。服务器在连接建立时主动发送一次 `heartbeat`，之后每分钟发送一次，客户端无需回复。

测站通常每秒上报一次，实际间隔因测站而异。按服务器时间计算，同一测站每秒最多推送一次，位置公开设置发生变化时除外。

测站数据的上传与公开范围详见 [SeisJS 隐私说明](https://seis.wolfx.jp/PrivatePolicy/zh_CN)。

## [观测数据使用许可]{#observation-data-use}

SeisJS 观测数据可用于研究、开发、分析、可视化、公开展示及应用和服务的运营，无须 Wolfx Project 个别授权。集中接收数据并通过公开观测地图等持续向用户展示最新观测结果，也在许可范围内。

本许可仅就上述用途中的 SeisJS 观测数据优先于[服务条款第二条](/zh/legal/terms#data-redistribution)的事先授权要求。混合使用的其他数据仍适用各自的使用条件。

非公开提供或中继数据，供第三方独立运营的应用或服务用作数据源，仍须按第二条事先取得授权。禁止公开提供替代数据源的规定和[第一条的来源标注要求](/zh/legal/terms#use-and-attribution)仍然适用。

## WebSocket 连接地址

```text
wss://seisjs.wolfx.jp/all_seis
```

通过一个连接即可接收所有测站的实时观测数据。服务器不回放历史数据。请尽量复用已有连接，避免频繁重连。

## 观测数据字段

震度采用日本气象厅震度分级，烈度参考《中国地震烈度表》（GB/T 17742-2020）计算。

根据 `private` 判断位置是否公开。设为 `true` 时，测站仍会推送观测数据，`region` 为测站 UUID 的最后 12 个字符，经纬度均为 `0`。公开坐标四舍五入至小数点后一位，尚未定位时经纬度也均为 `0`。

所有 `Max_*` 字段均表示该测站最近 240 秒内相应指标的最大值，包含当前值。

| 字段 | 说明 |
| --- | --- |
| `type` | 测站 UUID（字符串型） |
| `version` | 测站客户端的 SeisJS 版本号（数值型） |
| `private` | 是否隐藏测站位置（布尔型） |
| `region` | 测站所在地区，位置公开时也可能为空字符串（字符串型） |
| `latitude` | 测站纬度（°，数值型） |
| `longitude` | 测站经度（°，数值型） |
| `PGA` | 合成峰值地面加速度（cm/s²，数值型） |
| `PGV` | 合成峰值地面速度（cm/s，数值型） |
| `PGD` | 合成峰值地面位移（cm，数值型） |
| `PGA_EW` | 东西向峰值地面加速度（cm/s²，数值型） |
| `PGV_EW` | 东西向峰值地面速度（cm/s，数值型） |
| `PGD_EW` | 东西向峰值地面位移（cm，数值型） |
| `PGA_NS` | 南北向峰值地面加速度（cm/s²，数值型） |
| `PGV_NS` | 南北向峰值地面速度（cm/s，数值型） |
| `PGD_NS` | 南北向峰值地面位移（cm，数值型） |
| `PGA_UD` | 竖直向峰值地面加速度（cm/s²，数值型） |
| `PGV_UD` | 竖直向峰值地面速度（cm/s，数值型） |
| `PGD_UD` | 竖直向峰值地面位移（cm，数值型） |
| `Max_PGA` | 最大合成 PGA（cm/s²，数值型） |
| `Max_PGV` | 最大合成 PGV（cm/s，数值型） |
| `Max_PGD` | 最大合成 PGD（cm，数值型） |
| `Max_PGA_EW` | 最大东西向 PGA（cm/s²，数值型） |
| `Max_PGV_EW` | 最大东西向 PGV（cm/s，数值型） |
| `Max_PGD_EW` | 最大东西向 PGD（cm，数值型） |
| `Max_PGA_NS` | 最大南北向 PGA（cm/s²，数值型） |
| `Max_PGV_NS` | 最大南北向 PGV（cm/s，数值型） |
| `Max_PGD_NS` | 最大南北向 PGD（cm，数值型） |
| `Max_PGA_UD` | 最大竖直向 PGA（cm/s²，数值型） |
| `Max_PGV_UD` | 最大竖直向 PGV（cm/s，数值型） |
| `Max_PGD_UD` | 最大竖直向 PGD（cm，数值型） |
| `Shindo` | `CalcShindo` 对应的日本气象厅震度等级（字符串型） |
| `Max_Shindo` | 最大日本气象厅震度（字符串型） |
| `CalcShindo` | 最近 30 秒的日本气象厅计测震度估算值，可为负数。无有效地震动时为 `-3`（数值型） |
| `Max_CalcShindo` | 最大日本气象厅计测震度（数值型） |
| `Intensity` | 根据最近 30 秒的合成峰值加速度和速度估算的中国地震烈度（CSIS，1～12，数值型） |
| `Max_Intensity` | 最大烈度（CSIS，数值型） |
| `Sva30` | 水平地震动的绝对速度反应谱最大值。在自振周期 1.6～7.8 秒、阻尼比 5% 的条件下，取最近 30 秒内的最大值（cm/s，数值型） |
| `Max_Sva30` | `Sva30` 最大值（cm/s，数值型） |
| `LPGM` | 由 `Sva30` 确定的长周期地震动等级，取 0～4 的整数（数值型） |
| `Max_LPGM` | 最大长周期地震动等级（数值型） |
| `High_Precision` | 根据设备类型等信息判定的高精度测站标识（布尔型） |
| `quantized_10gal` | 是否检测到 10 Gal 量化特征（布尔型或 `null`） |
| `create_at` | 服务器生成消息的时间（字符串型） |
| `update_at` | 测站采样时间（字符串型） |

## 连接检测与频率限制

客户端可以主动发送文本命令 `ping` 检测连接状态。从发送 `ping` 到收到 `pong` 的时间就是往返延迟。

服务器以 JSON 消息 `pong` 响应 `ping`，并忽略随后 500 毫秒内的重复请求。文本命令 `ping` 与 WebSocket 的 Ping/Pong 控制帧相互独立。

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
