---
title: "Wolfx SeisJS API reference"
description: "Terms for using SeisJS observations, WebSocket connection details, and units for seismic intensity and ground motion readings."
locale: en
layout: docs
updated: 2026-12-28
source: seisapi_en.html
---

## How updates work

The server sends updated JSON whenever a SeisJS station reports new observations. It sends a `heartbeat` when you connect and every minute thereafter. No reply is needed.

Reporting intervals vary by station but are typically one second. The server sends at most one update per station per clock second unless the station’s location privacy setting changes.

The [SeisJS Privacy Notice](https://seis.wolfx.jp/PrivatePolicy/en_US) explains what stations send and which data may be public.

## [Use of observation data]{#observation-data-use}

You may use SeisJS observations for research, development, analysis, visualization, public display, and the operation of apps and services without individual permission from Wolfx Project. This includes receiving observations centrally and providing users with continuous updates, for example on a public map of station readings.

This permission takes precedence over the prior permission requirement in [Section 2 of the Terms of Service](/en/legal/terms#data-redistribution) only for the uses of SeisJS observations described above. Any other data you use alongside them remains subject to its own terms.

Under Section 2, you still need prior permission to supply or relay data privately for use as a data source by an independently operated third-party app or service. The ban on public substitute data sources and the [attribution requirements in Section 1](/en/legal/terms#use-and-attribution) still apply.

## WebSocket endpoint

```text
wss://seisjs.wolfx.jp/all_seis
```

Use one connection to receive live observations from all stations. The server does not replay past observations. Reuse existing connections and avoid reconnecting in rapid succession.

## Observation fields

Stations report seismic intensity on both the Japan Meteorological Agency (JMA) scale and the Chinese seismic intensity scale (CSIS, GB/T 17742-2020).

Use `private` to determine whether the location is hidden. When it is `true`, the station still publishes observations, but `region` contains the last 12 characters of the station UUID and both coordinates are `0`. Public coordinates are rounded to one decimal place. Both are also `0` until a location is available.

Each `Max_*` field gives the station’s maximum for that metric over the last 240 seconds, including the current value.

| Field | Description |
| --- | --- |
| `type` | Station UUID (string) |
| `version` | SeisJS version reported by the station client (number) |
| `private` | Whether the station location is private (boolean) |
| `region` | Station region, which may be an empty string even for a public location (string) |
| `latitude` | Station latitude in degrees (number) |
| `longitude` | Station longitude in degrees (number) |
| `PGA` | Composite peak ground acceleration (cm/s², number) |
| `PGV` | Composite peak ground velocity (cm/s, number) |
| `PGD` | Composite peak ground displacement (cm, number) |
| `PGA_EW` | East–west peak ground acceleration (cm/s², number) |
| `PGV_EW` | East–west peak ground velocity (cm/s, number) |
| `PGD_EW` | East–west peak ground displacement (cm, number) |
| `PGA_NS` | North–south peak ground acceleration (cm/s², number) |
| `PGV_NS` | North–south peak ground velocity (cm/s, number) |
| `PGD_NS` | North–south peak ground displacement (cm, number) |
| `PGA_UD` | Vertical peak ground acceleration (cm/s², number) |
| `PGV_UD` | Vertical peak ground velocity (cm/s, number) |
| `PGD_UD` | Vertical peak ground displacement (cm, number) |
| `Max_PGA` | Maximum composite PGA (cm/s², number) |
| `Max_PGV` | Maximum composite PGV (cm/s, number) |
| `Max_PGD` | Maximum composite PGD (cm, number) |
| `Max_PGA_EW` | Maximum east–west PGA (cm/s², number) |
| `Max_PGV_EW` | Maximum east–west PGV (cm/s, number) |
| `Max_PGD_EW` | Maximum east–west PGD (cm, number) |
| `Max_PGA_NS` | Maximum north–south PGA (cm/s², number) |
| `Max_PGV_NS` | Maximum north–south PGV (cm/s, number) |
| `Max_PGD_NS` | Maximum north–south PGD (cm, number) |
| `Max_PGA_UD` | Maximum vertical PGA (cm/s², number) |
| `Max_PGV_UD` | Maximum vertical PGV (cm/s, number) |
| `Max_PGD_UD` | Maximum vertical PGD (cm, number) |
| `Shindo` | JMA intensity category corresponding to `CalcShindo` (string) |
| `Max_Shindo` | Maximum intensity on the JMA scale (string) |
| `CalcShindo` | Estimated JMA instrumental seismic intensity over the last 30 seconds. Values can be negative. `-3` indicates no usable ground motion (number) |
| `Max_CalcShindo` | Maximum JMA instrumental seismic intensity (number) |
| `Intensity` | Chinese seismic intensity (CSIS, 1–12) estimated from composite peak acceleration and velocity over the last 30 seconds (number) |
| `Max_Intensity` | Maximum intensity on the CSIS (number) |
| `Sva30` | Maximum horizontal absolute velocity response over the preceding 30 seconds, across oscillator periods of 1.6 to 7.8 seconds at 5% damping (cm/s, number) |
| `Max_Sva30` | Highest `Sva30` (cm/s, number) |
| `LPGM` | Long-period ground motion class (0–4) derived from `Sva30` (number) |
| `Max_LPGM` | Maximum long-period ground motion class (number) |
| `High_Precision` | High-precision station flag based on device type and other information (boolean) |
| `quantized_10gal` | Whether the readings show signs of quantization in 10 Gal steps (boolean or `null`) |
| `create_at` | Time the server generated the message (string) |
| `update_at` | Station sample time (string) |

## Connection checks and rate limits

You can send the text command `ping` to check the connection. The time between sending `ping` and receiving `pong` is the round-trip latency.

The server replies to `ping` with a JSON `pong` message and ignores repeated requests for the next 500 milliseconds. The `ping` text command is independent of WebSocket Ping/Pong control frames.

## WebSocket message format

### Common field

| Field | Description |
| --- | --- |
| `type` | Message type or station UUID (string) |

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
