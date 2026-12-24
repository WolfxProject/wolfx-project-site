---
title: "Wolfx SeisJS API 利用ガイド"
description: "SeisJS の WebSocket 接続先、震度・地震動の観測値と単位。"
locale: ja
layout: docs
updated: 2026-12-24
source: seisapi.html
---

## 概要

SeisJS の観測点データは WebSocket で受信できます。配信間隔は観測点の送信頻度によります。

震度は気象庁震度階級、烈度は中国の震度階級（中国地震烈度表、GB/T 17742-2020）を基準に算出します。

サーバーは接続直後に `heartbeat` を送信し、その後も 1 分ごとに送信します。`ping` での応答を推奨しますが、必須ではありません。

SeisJS の観測データを研究・開発、分析、可視化、一般向けの表示、アプリやサービスの運営に利用する際は、Wolfx Project の個別許諾は不要です。出典表示については[利用規約](/legal/terms#use-and-attribution)をご覧ください。

Wolfx Project が管理する SeisJS 専用サーバーは香港にあります。観測点データの送信や公開範囲については、[SeisJS プライバシーに関するご案内](https://seis.wolfx.jp/PrivatePolicy/ja_JP)をご覧ください。

## WebSocket 接続アドレス

全観測点のデータを一つの接続で受信できます。

```text
wss://seisjs.wolfx.jp/all_seis
```

## 観測データのフィールド

| フィールド | 説明 |
| --- | --- |
| `type` | 観測点の UUID（文字列型） |
| `region` | 観測点の所在地。位置が非公開の場合は実際の地名として扱わないでください（文字列型） |
| `latitude` | 観測点の緯度。位置情報が非公開または不完全な場合は、緯度・経度ともに `0` です（数値型） |
| `longitude` | 観測点の経度（数値型） |
| `version` | 観測点で動作する SeisJS のバージョン（数値型） |
| `PGA` | 成分を合成した地動の最大加速度（cm/s²）（数値型） |
| `PGV` | 成分を合成した地動の最大速度（cm/s）（数値型） |
| `PGD` | 成分を合成した地動の最大変位（cm）（数値型） |
| `PGA_EW` | 東西成分の最大加速度（cm/s²）（数値型） |
| `PGV_EW` | 東西成分の最大速度（cm/s）（数値型） |
| `PGD_EW` | 東西成分の最大変位（cm）（数値型） |
| `PGA_NS` | 南北成分の最大加速度（cm/s²）（数値型） |
| `PGV_NS` | 南北成分の最大速度（cm/s）（数値型） |
| `PGD_NS` | 南北成分の最大変位（cm）（数値型） |
| `PGA_UD` | 上下成分の最大加速度（cm/s²）（数値型） |
| `PGV_UD` | 上下成分の最大速度（cm/s）（数値型） |
| `PGD_UD` | 上下成分の最大変位（cm）（数値型） |
| `Max_PGA` | 最大合成 PGA（cm/s²）（数値型） |
| `Max_PGV` | 最大合成 PGV（cm/s）（数値型） |
| `Max_PGD` | 最大合成 PGD（cm）（数値型） |
| `Max_PGA_EW` | 東西成分の最大 PGA（cm/s²）（数値型） |
| `Max_PGV_EW` | 東西成分の最大 PGV（cm/s）（数値型） |
| `Max_PGD_EW` | 東西成分の最大 PGD（cm）（数値型） |
| `Max_PGA_NS` | 南北成分の最大 PGA（cm/s²）（数値型） |
| `Max_PGV_NS` | 南北成分の最大 PGV（cm/s）（数値型） |
| `Max_PGD_NS` | 南北成分の最大 PGD（cm）（数値型） |
| `Max_PGA_UD` | 上下成分の最大 PGA（cm/s²）（数値型） |
| `Max_PGV_UD` | 上下成分の最大 PGV（cm/s）（数値型） |
| `Max_PGD_UD` | 上下成分の最大 PGD（cm）（数値型） |
| `Shindo` | 気象庁震度階級による合成震度（文字列型） |
| `Max_Shindo` | 最大震度（気象庁震度階級）（文字列型） |
| `CalcShindo` | 合成した計測震度（数値型） |
| `Max_CalcShindo` | 最大計測震度（数値型） |
| `Intensity` | 中国地震烈度表（CSIS）による合成烈度（数値型） |
| `Max_Intensity` | 最大烈度（CSIS）（数値型） |
| `LPGM` | 長周期地震動階級（数値型） |
| `Max_LPGM` | 最大長周期地震動階級（数値型） |
| `Sva30` | 水平動の絶対速度応答スペクトルの最大値。固有周期 1.6〜7.8 秒、減衰 5% の範囲で、直近 30 秒間の最大値を取ります（cm/s、数値型） |
| `Max_Sva30` | `Sva30` の最大値（cm/s、数値型） |
| `error_code` | 観測点側のエラーコード（数値型の配列） |
| `private` | 位置情報を非公開にする設定かどうか（真偽型） |
| `is_desktop` | デスクトップ端末かどうか（真偽型） |
| `High_Precision` | サーバーが iOS 端末と判定したかどうか（真偽型） |
| `update_at` | 観測点のデータ時刻（UTC+8、文字列型） |
| `create_at` | サーバーが JSON を生成した時刻（サーバーのローカル時刻、文字列型） |

## WebSocket 手動クエリコマンド

```text
ping
```

## WebSocket JSON データ仕様

### 共通フィールド

| フィールド | 説明 |
| --- | --- |
| `type` | メッセージの種類または観測点の UUID（文字列型） |

### ハートビート（`heartbeat`）

| フィールド | 説明 |
| --- | --- |
| `type` | `heartbeat`（文字列型） |
| `ver` | サーバーのバージョン（数値型） |
| `id` | 接続ごとの ID（文字列型） |
| `timestamp` | 送信時刻の Unix タイムスタンプ（ミリ秒、数値型） |

### ping への応答（`pong`）

| フィールド | 説明 |
| --- | --- |
| `type` | `pong`（文字列型） |
| `timestamp` | 送信時刻の Unix タイムスタンプ（ミリ秒、数値型） |
