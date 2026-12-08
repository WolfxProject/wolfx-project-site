---
title: "Wolfx SeisJS API reference"
description: "SeisJS WebSocket connection details and units for seismic intensity and ground motion readings."
locale: en
layout: docs
updated: 2026-12-08
source: seisapi_en.html
---

## Overview

SeisJS station observations are available over WebSocket. The delivery interval depends on how often the station uploads.

Station data reports intensity on two scales: the Japan Meteorological Agency (JMA) seismic intensity scale and the Chinese seismic intensity scale (CSIS, GB/T 17742-2020).

The server sends a `heartbeat` when you connect and every minute thereafter. We recommend replying with `ping`, though the reply is optional.

**Usage restriction.** This API provides only SeisJS station data. Use is limited to lawful research and development. All other uses are prohibited.

## WebSocket Endpoint

Use a single connection to receive JSON data from all stations.

```text
wss://seisjs.wolfx.jp/all_seis
```

## Observation fields

| Field | Description |
| --- | --- |
| `type` | Station UUID (string) |
| `region` | Station location (string) |
| `latitude` | Station latitude. Both are `0` when the location is private or coordinates are incomplete (number) |
| `longitude` | Station longitude (number) |
| `version` | SeisJS version running on the station (number) |
| `PGA` | Composite Peak Ground Acceleration (cm/s²) (number) |
| `PGV` | Composite Peak Ground Velocity (cm/s) (number) |
| `PGD` | Composite Peak Ground Displacement (cm) (number) |
| `PGA_EW` | East-West Peak Ground Acceleration (cm/s²) (number) |
| `PGV_EW` | East-West Peak Ground Velocity (cm/s) (number) |
| `PGD_EW` | East-West Peak Ground Displacement (cm) (number) |
| `PGA_NS` | North-South Peak Ground Acceleration (cm/s²) (number) |
| `PGV_NS` | North-South Peak Ground Velocity (cm/s) (number) |
| `PGD_NS` | North-South Peak Ground Displacement (cm) (number) |
| `PGA_UD` | Vertical Peak Ground Acceleration (cm/s²) (number) |
| `PGV_UD` | Vertical Peak Ground Velocity (cm/s) (number) |
| `PGD_UD` | Vertical Peak Ground Displacement (cm) (number) |
| `Max_PGA` | Max composite PGA (cm/s²) (number) |
| `Max_PGV` | Max composite PGV (cm/s) (number) |
| `Max_PGD` | Max composite PGD (cm) (number) |
| `Max_PGA_EW` | Max East-West PGA (cm/s²) (number) |
| `Max_PGV_EW` | Max East-West PGV (cm/s) (number) |
| `Max_PGD_EW` | Max East-West PGD (cm) (number) |
| `Max_PGA_NS` | Max North-South PGA (cm/s²) (number) |
| `Max_PGV_NS` | Max North-South PGV (cm/s) (number) |
| `Max_PGD_NS` | Max North-South PGD (cm) (number) |
| `Max_PGA_UD` | Max Vertical PGA (cm/s²) (number) |
| `Max_PGV_UD` | Max Vertical PGV (cm/s) (number) |
| `Max_PGD_UD` | Max Vertical PGD (cm) (number) |
| `Shindo` | Composite intensity on the JMA scale (string) |
| `Max_Shindo` | Maximum intensity on the JMA scale (string) |
| `CalcShindo` | Composite instrumental seismic intensity (JMA) (number) |
| `Max_CalcShindo` | Maximum instrumental seismic intensity (JMA) (number) |
| `Intensity` | Composite intensity on the CSIS scale (number) |
| `Max_Intensity` | Maximum intensity on the CSIS scale (number) |
| `LPGM` | Long-period ground motion class (number) |
| `Max_LPGM` | Maximum long-period ground motion class (number) |
| `Sva30` | Maximum horizontal absolute velocity response over the preceding 30 seconds, across oscillator periods of 1.6 to 7.8 seconds at 5% damping (cm/s, number) |
| `Max_Sva30` | Highest `Sva30` (cm/s, number) |
| `error_code` | Error codes reported by station (array of numbers) |
| `private` | Whether the station location is private (boolean) |
| `is_desktop` | Indicates if the client is a desktop (boolean) |
| `High_Precision` | Whether the server identified the station as an iOS device (boolean) |
| `update_at` | Station data time (UTC+8, string) |
| `create_at` | Time the server generated the JSON, in server local time (string) |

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
| `timestamp` | Unix time the message was sent, in milliseconds (number) |

### Reply to ping (`pong`)

| Field | Description |
| --- | --- |
| `type` | `pong` (string) |
| `timestamp` | Unix time the message was sent, in milliseconds (number) |
