---
title: "Wolfx WebSocket API"
description: "Subscribe to earthquake and tsunami feeds, filter the all_eew stream, and request cached JSON using text commands."
locale: en
layout: docs
updated: 2026-12-27
source: wsapi_en.html
---

## How updates work

The server sends updated JSON whenever a feed you subscribe to changes. It sends a `heartbeat` when you connect and every minute thereafter. No reply is needed.

The [rules on data use and redistribution](/en/legal/terms#data-redistribution) in the Terms of Service also apply to data received over WebSocket.

## Reusing connections

Reuse existing connections and avoid reconnecting in rapid succession. To receive updates from several sources over one connection, use the `all_eew` channel.

## Aggregate subscriptions and filters

```text
wss://ws-api.wolfx.jp/all_eew
```

The optional `exclude` query parameter takes a comma-separated list of feeds to omit. Use the feed names from the individual subscription URL paths.

```text
wss://ws-api.wolfx.jp/all_eew?exclude=cenc_eew
```

```text
wss://ws-api.wolfx.jp/all_eew?exclude=sc_eew,fj_eew,cq_eew
```

Set `exclude` when connecting. It applies only to automatic updates on that `all_eew` connection. Reconnect to change the list. If a source name is unknown, the server returns `HTTP 400` during the WebSocket handshake.

You can still request cached JSON for an excluded public source by sending its query command over the same connection.

## Individual subscriptions and query commands

Connect to an individual feed below to receive its updates. To retrieve its cached JSON, send the corresponding command over that connection or over `all_eew`.

You can query different feeds in quick succession over the same `all_eew` connection. Request cached data as needed when you connect or reconnect, then rely on the server to push updates.

| Source | Subscription endpoint | Query command |
| --- | --- | --- |
| JMA Earthquake Early Warnings | `wss://ws-api.wolfx.jp/jma_eew` | `query_jmaeew` |
| CEA Earthquake Early Warnings | `wss://ws-api.wolfx.jp/cenc_eew` | `query_cenceew` |
| Sichuan Earthquake Early Warnings | `wss://ws-api.wolfx.jp/sc_eew` | `query_sceew` |
| Chongqing Earthquake Early Warnings | `wss://ws-api.wolfx.jp/cq_eew` | `query_cqeew` |
| Fujian Earthquake Early Warnings | `wss://ws-api.wolfx.jp/fj_eew` | `query_fjeew` |
| JMA Earthquake Information | `wss://ws-api.wolfx.jp/jma_eqlist` | `query_jmaeqlist` |
| CENC Earthquake Information | `wss://ws-api.wolfx.jp/cenc_eqlist` | `query_cenceqlist` |
| JMA Tsunami Information | `wss://ws-api.wolfx.jp/jma_tsunami` | `query_jmatsunami` |
| JMA Nankai Trough and Hokkaido/Sanriku Information | `wss://ws-api.wolfx.jp/jma_special_eq` | `query_jmaspecialeq` |

For the JSON fields in each feed, see the [Open API reference](/en/docs/open-api) and the [API homepage](https://api.wolfx.jp).

## Connection checks and rate limits

You can send the text command `ping` to check the connection. The time between sending `ping` and receiving `pong` is the round-trip latency.

The server applies separate rate limits to `ping` and data queries. It may ignore commands sent too frequently. Avoid reconnecting repeatedly after a single missed response.

## WebSocket message format

### Common field

| Field | Description |
| --- | --- |
| `type` | Message type or data source (string) |

### Heartbeat (`heartbeat`)

| Field | Description |
| --- | --- |
| `type` | `heartbeat` (string) |
| `ver` | Server version (number) |
| `id` | Connection ID (string) |
| `timestamp` | Unix timestamp in milliseconds when the message was sent (number) |

### Reply to ping (`pong`)

| Field | Description |
| --- | --- |
| `type` | `pong` (string) |
| `timestamp` | Unix timestamp in milliseconds when the message was sent (number) |
