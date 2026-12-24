---
title: "Wolfx SeisJS API reference"
description: "Terms for using SeisJS observations, WebSocket connection details, and units for seismic intensity and ground motion readings."
locale: en
layout: docs
updated: 2026-12-24
source: seisapi_en.html
---

## Overview

SeisJS station observations are available over WebSocket. The delivery interval depends on how often the station uploads.

Stations report seismic intensity on both the Japan Meteorological Agency (JMA) scale and the Chinese seismic intensity scale (CSIS, GB/T 17742-2020).

The server sends a `heartbeat` when you connect and every minute thereafter. We recommend replying with `ping`, though the reply is optional.

The dedicated SeisJS servers managed by Wolfx Project are in Hong Kong. The [SeisJS Privacy Notice](https://seis.wolfx.jp/PrivatePolicy/en_US) explains what stations send and which data may be public.

## [Use of observation data]{#observation-data-use}

You may use SeisJS observations for research, development, analysis, visualization, public display, and the operation of apps and services without individual permission from Wolfx Project. This includes receiving observations centrally and providing users with continuous updates, for example on a public map of station readings.

This permission takes precedence over the prior permission requirement in [Section 2 of the Terms of Service](/en/legal/terms#data-redistribution) only for the uses of SeisJS observations described above. Any other data you use alongside them remains subject to its own terms.

Under Section 2, you still need prior permission to supply or relay data privately for use as a data source by an independently operated third-party app or service. The ban on public substitute data sources and the [attribution requirements in Section 1](/en/legal/terms#use-and-attribution) still apply.

## WebSocket Endpoint

Use a single connection to receive JSON data from all stations.

```text
wss://seisjs.wolfx.jp/all_seis
```

## Observation fields

| Field | Description |
| --- | --- |
| `type` | Station UUID (string) |
| `region` | Station location. When the location is private, do not interpret this field as an actual place name (string) |
| `latitude` | Station latitude. Latitude and longitude are both `0` when the location is private or the coordinates are incomplete (number) |
| `longitude` | Station longitude (number) |
| `version` | SeisJS version running on the station (number) |
| `PGA` | Composite peak ground acceleration (cm/s²) (number) |
| `PGV` | Composite peak ground velocity (cm/s) (number) |
| `PGD` | Composite peak ground displacement (cm) (number) |
| `PGA_EW` | East–west peak ground acceleration (cm/s²) (number) |
| `PGV_EW` | East–west peak ground velocity (cm/s) (number) |
| `PGD_EW` | East–west peak ground displacement (cm) (number) |
| `PGA_NS` | North–south peak ground acceleration (cm/s²) (number) |
| `PGV_NS` | North–south peak ground velocity (cm/s) (number) |
| `PGD_NS` | North–south peak ground displacement (cm) (number) |
| `PGA_UD` | Vertical peak ground acceleration (cm/s²) (number) |
| `PGV_UD` | Vertical peak ground velocity (cm/s) (number) |
| `PGD_UD` | Vertical peak ground displacement (cm) (number) |
| `Max_PGA` | Maximum composite PGA (cm/s²) (number) |
| `Max_PGV` | Maximum composite PGV (cm/s) (number) |
| `Max_PGD` | Maximum composite PGD (cm) (number) |
| `Max_PGA_EW` | Maximum east–west PGA (cm/s²) (number) |
| `Max_PGV_EW` | Maximum east–west PGV (cm/s) (number) |
| `Max_PGD_EW` | Maximum east–west PGD (cm) (number) |
| `Max_PGA_NS` | Maximum north–south PGA (cm/s²) (number) |
| `Max_PGV_NS` | Maximum north–south PGV (cm/s) (number) |
| `Max_PGD_NS` | Maximum north–south PGD (cm) (number) |
| `Max_PGA_UD` | Maximum vertical PGA (cm/s²) (number) |
| `Max_PGV_UD` | Maximum vertical PGV (cm/s) (number) |
| `Max_PGD_UD` | Maximum vertical PGD (cm) (number) |
| `Shindo` | Composite intensity on the JMA scale (string) |
| `Max_Shindo` | Maximum intensity on the JMA scale (string) |
| `CalcShindo` | Composite instrumental seismic intensity (JMA) (number) |
| `Max_CalcShindo` | Maximum instrumental seismic intensity (JMA) (number) |
| `Intensity` | Composite intensity on the CSIS (number) |
| `Max_Intensity` | Maximum intensity on the CSIS (number) |
| `LPGM` | Long-period ground motion class (number) |
| `Max_LPGM` | Maximum long-period ground motion class (number) |
| `Sva30` | Maximum horizontal absolute velocity response over the preceding 30 seconds, across oscillator periods of 1.6 to 7.8 seconds at 5% damping (cm/s, number) |
| `Max_Sva30` | Highest `Sva30` (cm/s, number) |
| `error_code` | Error codes reported by the station (array of numbers) |
| `private` | Whether the station location is private (boolean) |
| `is_desktop` | Whether the client is a desktop computer (boolean) |
| `High_Precision` | Whether the server identified the station as an iOS device (boolean) |
| `update_at` | Station data time (UTC+8, string) |
| `create_at` | Time the server generated the JSON, in the server’s local time (string) |

## Connection check

```text
ping
```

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
