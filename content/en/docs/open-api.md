---
title: "Wolfx Open API reference"
description: "HTTP endpoints and response fields for earthquake reports, early warnings, tsunami bulletins, and weather data. Selected feeds also support WebSocket subscriptions."
locale: en
layout: docs
updated: 2026-12-24
source: apidoc_en.html
---

## Wolfx Open API Usage Guidelines

Earthquake data is for reference. In an emergency, follow the latest warnings and evacuation notices from the authorities.

Before using the API, review the [Terms of Service](/en/legal/terms), including the [rules on data use and redistribution](/en/legal/terms#data-redistribution), and the [Privacy Policy](/en/legal/privacy). For questions, email [contact@wolfx.jp](mailto:contact@wolfx.jp).

## WebSocket subscriptions

See the [WebSocket API guide](/en/docs/websocket) for subscription endpoints, filters, and query commands.

## JMA Earthquake Early Warning JSON API

Receive real-time Earthquake Early Warnings issued by the Japan Meteorological Agency. [t0729](https://x.com/t0729_) helps provide low-latency reception.

**HTTP GET**

```text
https://api.wolfx.jp/jma_eew.json
```

**WebSocket**

```text
wss://ws-api.wolfx.jp/jma_eew
```

| Field | Description |
| --- | --- |
| `type` | WebSocket only. The value is `jma_eew` (string) |
| `Title` | Earthquake Early Warning (EEW) title (string) |
| `CodeType` | EEW announcement category. Reports issued using the level method with only the maximum predicted seismic intensity are labeled "最大予測震度のみの緊急地震速報". This field does not provide a comprehensive classification of hypocenter estimation methods (string) |
| `Issue.Source` | Issuing meteorological office (string) |
| `Issue.Status` | Announcement status (string) |
| `EventID` | Earthquake Early Warning event ID (string) |
| `Serial` | Report number (number) |
| `AnnouncedTime` | Announcement time (UTC+9) (string) |
| `OriginTime` | Earthquake origin time (UTC+9). For the level method, this compatibility field contains detection time and may not represent the actual earthquake origin time (string) |
| `Hypocenter` | Hypocenter location (string) |
| `Latitude` | Latitude of the hypocenter (number) |
| `Longitude` | Longitude of the hypocenter (number) |
| `Magnitude` | Magnitude. An unknown magnitude is reported as `0` for compatibility. For formally assumed hypocenter parameters, the value is fixed at `1.0`. Neither value represents a measurement (number, recommended) |
| `Magunitude` | **Deprecated.** Legacy spelling retained for compatibility. It always has the same value as `Magnitude` and may be removed in the future. Use `Magnitude` in new and existing clients (number) |
| `Depth` | Hypocenter depth (km). The level method and formally assumed hypocenter parameters use an assumed depth of 10 km. An unknown depth is reported as `0` for compatibility (number) |
| `MaxIntensity` | Maximum predicted JMA seismic intensity, for example `5弱` (5 lower) or `6強` (6 upper). May be `不明` (unknown) (string) |
| `Accuracy.Epicenter` | Information about epicenter accuracy (string) |
| `Accuracy.Depth` | Information about depth accuracy (string) |
| `Accuracy.Magnitude` | Information about magnitude accuracy (string) |
| `MaxIntChange.String` | Description of the maximum intensity change (string) |
| `MaxIntChange.Reason` | Reason for the maximum intensity change (string) |
| `WarnArea` | List of forecast and warning areas (array) |
| `WarnArea[].Chiiki` | Forecast or warning area (string) |
| `WarnArea[].Shindo1` | Upper bound of the predicted seismic intensity in this area (string) |
| `WarnArea[].Shindo2` | Lower bound of the predicted seismic intensity in this area. May be `不明` (unknown) (string) |
| `WarnArea[].Time` | Predicted arrival time of strong shaking. For a PLUM prediction, this is the time the intensity was first predicted. Use `AnnouncedTime` for the issue time (UTC+9, `HHMMSS`, `//////` when unknown, string) |
| `WarnArea[].Type` | Bulletin category for the area. The JSON contains `予報` (forecast) or `警報` (warning) (string) |
| `WarnArea[].Arrive` | Description of the regional arrival prediction or PLUM category (string) |
| `isSea` | Whether the earthquake occurred in a sea area (boolean) |
| `isTraining` | Whether this is a training report (boolean) |
| `isAssumption` | Indicates the use of formally designated assumed hypocenter parameters as defined by JMA. The level method alone does not set this flag, and false does not rule out PLUM-based predictions in some areas. Cancellation retains the value from the previous valid report (boolean) |
| `isWarn` | Whether this is a warning (boolean) |
| `isFinal` | Whether this is the final report (boolean) |
| `isCancel` | Whether this is a cancellation report (boolean) |
| `OriginalText` | Original Earthquake Early Warning bulletin text. An empty string is returned when unavailable (string) |

**JSON Response Examples**

These historical bulletins are for development and testing. They do not show current warnings.

- [First Forecast](/examples/jma_eew/forecast_first.json){external}
- [Forecast Update](/examples/jma_eew/forecast_update.json){external}
- [Final Report](/examples/jma_eew/forecast_final.json){external}
- [EEW Warning](/examples/jma_eew/warning.json){external}
- [Level Method](/examples/jma_eew/level_method.json){external}
- [Forecast with PLUM](/examples/jma_eew/plum_forecast.json){external}
- [Warning with PLUM](/examples/jma_eew/plum_warning.json){external}
- [Cancellation](/examples/jma_eew/cancelled.json){external}
- [Assumed Hypocenter Parameters](/examples/jma_eew/assumed_hypocenter.json){external}
- [Offshore Earthquake](/examples/jma_eew/sea_earthquake.json){external}

## JMA Earthquake Information JSON API

Returns up to 50 recent earthquakes reported by the Japan Meteorological Agency (JMA).

**HTTP GET**

```text
https://api.wolfx.jp/jma_eqlist.json
```

**WebSocket**

```text
wss://ws-api.wolfx.jp/jma_eqlist
```

| Field | Description |
| --- | --- |
| `type` | WebSocket only. The value is `jma_eqlist` (string) |
| `No(1~50)` | 50 objects named `No1`–`No50`, holding up to 50 events ordered by known origin time, then event ID, descending; unused slots retain empty strings and other compatibility values (object) |
| `Title` | Publication title within each `NoN` (string) |
| `EventID` | Official event ID within each `NoN` (string) |
| `time` | Event time (UTC+9), `YYYY/MM/DD HH:mm` (string) |
| `time_full` | The same time with seconds, `YYYY/MM/DD HH:mm:ss` (UTC+9, string) |
| `location` | Hypocenter area, or `震源 調査中` when unknown (string) |
| `magnitude` | Magnitude, including `不明` and other legacy values (string) |
| `shindo` | Maximum intensity, retaining official strings such as `5-`, `5+`, and `不明` (string) |
| `max_lpgm` | Maximum long-period ground motion class, expressed as a string from `0` to `4`. `0` represents an observation explicitly reported by JMA. An empty string indicates that no valid observation is available (including missing or cancelled observations) or that the slot is unused (string) |
| `depth` | Depth, such as `30km` (string) |
| `latitude` | Latitude with one decimal place (string) |
| `longitude` | Longitude with one decimal place (string) |
| `info` | Official comments for this event (`ForecastComment/Text`), including tsunami outlooks. Comments are retained and filled in as they become available. Empty if JMA has not provided them or they have not yet been retrieved (string) |
| `md5` | Root update identifier: the existing implementation hashes compact UTF-8 JSON bytes for all `No1`–`No50` in their actual key order, excluding `md5` itself (string) |

## JMA Earthquake Detail JSON API

Returns the hypocenter, seismic intensity and long-period ground motion observations, official comments, and report status for each earthquake.

**HTTP GET**

```text
https://api.wolfx.jp/jma_earthquake_detail.json
```

| Field | Description |
| --- | --- |
| `events` | Up to 100 recent events, including cancelled and long-period-only events; HTTP only, with no WebSocket delivery (array of objects) |
| `events[].eventId` | Official event ID (string) |
| `events[].status` | `preliminary`: provisional summary only; `reported`: effective reports exist; `cancelled`: all retained product reports are cancelled (string) |
| `events[].completeness` | `pending`: history recovery in progress; `complete`: available history recovered; `partial`: some history cannot be recovered. `complete` does not guarantee values for every field (string) |
| `events[].hypocenters` | Deduplicated hypocenters; `name` and `code` are strings or null, with optional `description` for official wording such as ごく浅い (very shallow) (array of objects) |
| `events[].hypocenters[].latitude`, `events[].hypocenters[].longitude` | Coordinates in decimal degrees; null when unknown (number / null) |
| `events[].hypocenters[].depth` | Depth in km, positive downwards; null when unknown (number / null) |
| `events[].reports` | Latest state of each product and reports still supplying effective fields; not a complete archive (array of objects) |
| `events[].reports[].id` | Report telegram ID (string) |
| `events[].reports[].product` | Product code: `VXSE51`, `VXSE52`, `VXSE53`, `VXSE61`, or `VXSE62` (string) |
| `events[].reports[].time` | Publication time in RFC 3339 format (UTC), or `null` if unknown (string / null) |
| `events[].reports[].issuedAt`, `events[].reports[].targetTime` | Transmission and target times in RFC 3339 format (UTC), or `null` if unknown (string / null, optional) |
| `events[].reports[].status` | `issued`, `corrected`, or `cancelled`; cancellation applies to the corresponding product (string) |
| `events[].reports[].originTime`, `events[].reports[].arrivalTime` | Origin and detection times in UTC RFC 3339; do not treat them as interchangeable (string / null, optional) |
| `events[].reports[].hypocenter` | Index into this event's `hypocenters`; `0` is valid (integer, optional) |
| `events[].reports[].magnitude` | Magnitude; null for unknown or nonnumeric qualitative descriptions (number / null, optional) |
| `events[].reports[].magnitudeType`, `events[].reports[].magnitudeText`, `events[].reports[].magnitudeCondition` | Magnitude scale, such as `Mj`, qualitative description, and condition (string, optional) |
| `events[].reports[].observation` | This report's observations; do not merge different products or times into simultaneous measurements (object, optional) |
| `events[].reports[].observation.maxIntensity`, `events[].reports[].observation.maxLongPeriod` | Maximum seismic intensity and long-period ground motion class; intensity retains official strings such as `5-` and `5+` (string, optional) |
| `events[].reports[].observation.prefs` | Prefectures with `code`, `name`, and optional `int` (intensity), `lg` (long-period class), and related fields (array of objects, optional) |
| `events[].reports[].observation.areas` | Subregions; `pref` indexes this observation's `prefs`, with `0` valid (array of objects, optional) |
| `events[].reports[].observation.cities` | Municipalities; `area` indexes this observation's `areas`, with `0` valid (array of objects, optional) |
| `events[].reports[].observation.areas[].stations`, `events[].reports[].observation.cities[].stations` | Area/municipal stations with `code`, `name`, and optional `int`, `lg`; long-period data may include `sva` (number/null, cm/s) and `periods` (per-band `period`, `class`, `sva`) (array of objects, optional) |
| `events[].reports[].comments` | Official comments: optional `forecast`, `warning`, `note`, `text` strings and a `urls` string array (object, optional) |
| `events[].reports[].text` | Official body text or cancellation explanation (string, optional) |
| `events[].summary` | Provisional summary before raw telegrams are available: `originTime`, `hypocenter` index, `magnitude`, `maxIntensity`, and optional `magnitudeText` (object, optional) |
| `md5` | Hash identifying content changes (string) |

## JMA Tsunami Information JSON API

Returns the status of tsunami warnings, advisories, and forecasts across Japan, along with official observations.

**HTTP GET**

```text
https://api.wolfx.jp/jma_tsunami.json
```

**WebSocket**

```text
wss://ws-api.wolfx.jp/jma_tsunami
```

| Field | Description |
| --- | --- |
| `type` | WebSocket only. The value is `jma_tsunami` (string) |
| `status` | `uninitialized`: not yet obtained; `unknown`: state unknown, no assurance of safety; `active`: warning/advisory present; `forecast_only`: forecast only; `cleared`: officially lifted; `expired`: official validity elapsed, not lifted; `none_reported`: explicitly classified as no tsunami (string) |
| `reason` | Reason for the state; not an independent risk assessment (string) |
| `trusted` | Whether the data meets the trust criteria after comparison with the latest official information. A value of `true` does not rule out tsunami risk (boolean) |
| `validUntil` | Trust deadline in RFC 3339 format (UTC). Trust the data only when `trusted=true` and the deadline is present, valid, and in the future. Clients must enforce this deadline even after disconnection or when no new messages arrive (string / null) |
| `report` | Latest nationwide `VTSE41` snapshot: `id`, `product`, `time`, `status`, and `eventIds` (array of strings); timestamps use UTC RFC 3339 (object / null) |
| `areas` | Official warning/forecast areas with `code`, `name`, categories, wave information, and stations; an empty array does not mean safe (array of objects) |
| `areas[].level` | `major_warning`: Major Tsunami Warning; `warning`: Tsunami Warning; `advisory`: Tsunami Advisory; `forecast`: forecast; `cleared`: lifted; `none`: no tsunami (string) |
| `areas[].kind` | Official category code (string) |
| `areas[].previousKind` | Previous category code (string, optional) |
| `areas[].firstWave`, `areas[].maxWave` | First/maximum wave, with optional `time` (UTC RFC 3339), `height` (number/null, m), `text`, and conditions; 巨大, 高い, 10m超, and 以上 are qualitative/lower-bound descriptions, not precise measurements (object, optional) |
| `areas[].stations` | Area stations with `code`, `name`, and optional high-tide time `highTide`, `firstWave`, `maxWave`, and related fields (array of objects, optional) |
| `observations` | Latest relevant `VTSE51` and `VTSE52` observation reports with their own IDs, times, and cancellation states. The `VTSE51` example has its own `areas` array. Keep it separate from the `VTSE41` warning areas (array of objects) |
| `observations[].observed`, `observations[].estimated` | Measured/coastal-estimated areas, stations, and wave information; observation times may differ between reports (array of objects, optional) |
| `lastKnown` | Last known areas, observations, and comments when untrusted; reference only, not a currently valid warning (object, optional) |
| `comments` | Official comments: optional `forecast`, `warning`, `note`, `text` strings and a `urls` string array (object, optional) |
| `text` | Official body text (string, optional) |
| `md5` | Content-change identifier; trust-deadline renewal can also change it without a new JMA warning (string) |

**JSON Response Examples**

These samples are for development and testing. They do not show current tsunami warnings.

- [Tsunami Forecast](/examples/jma_tsunami/forecast_only.json){external}
- [Tsunami Advisory](/examples/jma_tsunami/advisory.json){external}
- [Tsunami Warning](/examples/jma_tsunami/warning.json){external}
- [Major Tsunami Warning](/examples/jma_tsunami/major_warning.json){external}
- [Cancellation](/examples/jma_tsunami/cancelled.json){external}
- [Warning or Advisory Lifted](/examples/jma_tsunami/cleared.json){external}
- [Expired](/examples/jma_tsunami/expired.json){external}
- [With Tsunami Observations](/examples/jma_tsunami/with_observations.json){external}

## JMA Special Earthquake Information JSON API

Returns the latest official reports on the Nankai Trough and the areas off Hokkaido and Sanriku.

**HTTP GET**

```text
https://api.wolfx.jp/jma_special_eq.json
```

**WebSocket**

```text
wss://ws-api.wolfx.jp/jma_special_eq
```

| Field | Description |
| --- | --- |
| `type` | WebSocket only. The value is `jma_special_eq` (string) |
| `reports` | Latest report per product, up to four in total; not a complete archive, and a retained report does not mean an alert is still in effect (array of objects) |
| `reports[].id` | Report telegram ID (string) |
| `reports[].product` | `VYSE50`: Nankai Trough Earthquake Extra Information; `VYSE51`: commentary on that extra information; `VYSE52`: Nankai Trough Earthquake-Related Commentary; `VYSE60`: Off the Coast of Hokkaido and Sanriku Subsequent Earthquake Advisory. Regular commentary does not indicate a temporary alert (string) |
| `reports[].time` | Official publication time (UTC RFC 3339) (string / null) |
| `reports[].status` | `issued`, `corrected`, or `cancelled`, preserving the latest report's corresponding state (string) |
| `reports[].eventIds` | Official associated event IDs (array of strings) |
| `reports[].kind`, `reports[].code`, `reports[].label`, `reports[].title` | Official information kind, serial code/name, and report title (string, optional) |
| `reports[].text`, `reports[].notice`, `reports[].next` | Official body text, supplementary text such as cancellation explanations, and next-publication information (string, optional) |
| `reports[].appendix` | Integer index into root `appendices`; `0` is valid (integer, optional) |
| `appendices` | Deduplicated official appendices (array of strings) |
| `md5` | Hash identifying content changes (string) |

## CENC Earthquake Information JSON API

Returns the 50 most recent earthquake reports from the China Earthquake Networks Center (CENC).

**HTTP GET**

```text
https://api.wolfx.jp/cenc_eqlist.json
```

**WebSocket**

```text
wss://ws-api.wolfx.jp/cenc_eqlist
```

| Field | Description |
| --- | --- |
| `type` | WebSocket only. The value is `cenc_eqlist` (string) |
| `No(1~50)` | Earthquake records ordered by publication time, keyed from `No1` to `No50` (object) |
| `type` | Report type within each `NoN`: `automatic` or `reviewed` (string) |
| `EventID` | Earthquake event ID (string) |
| `ReportTime` | Report time for this record, for example `2026-11-24 15:45:48` (string) |
| `time` | Origin time of the earthquake (UTC+8) (string) |
| `location` | Epicentral region with standardized place names (string) |
| `placeName` | Original place name supplied by the source (string) |
| `magnitude` | Magnitude (string) |
| `depth` | Depth of the hypocenter (string) |
| `latitude` | Latitude of the epicenter (string) |
| `longitude` | Longitude of the epicenter (string) |
| `intensity` | Maximum intensity on the Chinese seismic intensity scale (string) |
| `md5` | MD5 hash used to check for data updates (string) |

## CEA Earthquake Early Warning JSON API

Real-time early warnings from the China Earthquake Administration (CEA).

**HTTP GET**

```text
https://api.wolfx.jp/cenc_eew.json
```

**WebSocket**

```text
wss://ws-api.wolfx.jp/cenc_eew
```

| Field | Description |
| --- | --- |
| `type` | WebSocket only. The value is `cenc_eew` (string) |
| `ID` | EEW report ID (string) |
| `EventID` | EEW event ID (string) |
| `ReportTime` | EEW issue time (UTC+8) (string) |
| `ReportNum` | Report sequence number (number) |
| `OriginTime` | Earthquake origin time (UTC+8) (string) |
| `HypoCenter` | Hypocenter location (string) |
| `Latitude` | Latitude of the hypocenter (number) |
| `Longitude` | Longitude of the hypocenter (number) |
| `Magnitude` | Magnitude (number) |
| `Depth` | Hypocenter depth (number or `null`) |
| `MaxIntensity` | Maximum intensity on the Chinese seismic intensity scale (number) |

## Sichuan Earthquake Administration - Earthquake Early Warning JSON API

Real-time early warnings from the Sichuan Earthquake Administration.

**HTTP GET**

```text
https://api.wolfx.jp/sc_eew.json
```

**WebSocket**

```text
wss://ws-api.wolfx.jp/sc_eew
```

| Field | Description |
| --- | --- |
| `type` | WebSocket only. The value is `sc_eew` (string) |
| `ID` | EEW report ID (number) |
| `EventID` | EEW event ID (string) |
| `ReportTime` | EEW issue time (UTC+8) (string) |
| `ReportNum` | Report sequence number (number) |
| `OriginTime` | Earthquake origin time (UTC+8) (string) |
| `HypoCenter` | Hypocenter location (string) |
| `Latitude` | Latitude of the hypocenter (number) |
| `Longitude` | Longitude of the hypocenter (number) |
| `Magnitude` | Magnitude (number, recommended) |
| `Magunitude` | **Deprecated.** Legacy spelling retained for compatibility. It always has the same value as `Magnitude` and may be removed in the future. Use `Magnitude` in new and existing clients (number) |
| `Depth` | Hypocenter depth (number or `null`) |
| `MaxIntensity` | Maximum intensity on the Chinese seismic intensity scale (number) |

## Chongqing Earthquake Administration - Earthquake Early Warning JSON API

Real-time early warnings from the Chongqing Earthquake Administration.

**HTTP GET**

```text
https://api.wolfx.jp/cq_eew.json
```

**WebSocket**

```text
wss://ws-api.wolfx.jp/cq_eew
```

| Field | Description |
| --- | --- |
| `type` | WebSocket only. The value is `cq_eew` (string) |
| `ID` | EEW report ID (string) |
| `EventID` | EEW event ID (string) |
| `ReportTime` | EEW issue time (UTC+8) (string) |
| `ReportNum` | Report sequence number (number) |
| `OriginTime` | Earthquake origin time (UTC+8) (string) |
| `HypoCenter` | Hypocenter location (string) |
| `Latitude` | Latitude of the hypocenter (number) |
| `Longitude` | Longitude of the hypocenter (number) |
| `Magnitude` | Magnitude (number) |
| `Depth` | Hypocenter depth (number or `null`) |
| `MaxIntensity` | Maximum intensity on the Chinese seismic intensity scale (number) |

## Fujian Earthquake Administration - Earthquake Early Warning JSON API

Real-time early warnings from the Fujian Earthquake Administration.

**HTTP GET**

```text
https://api.wolfx.jp/fj_eew.json
```

**WebSocket**

```text
wss://ws-api.wolfx.jp/fj_eew
```

| Field | Description |
| --- | --- |
| `type` | WebSocket only. The value is `fj_eew` (string) |
| `ID` | EEW report ID (number) |
| `EventID` | EEW event ID (string) |
| `ReportTime` | EEW issue time (UTC+8) (string) |
| `ReportNum` | Report sequence number (number) |
| `OriginTime` | Earthquake origin time (UTC+8) (string) |
| `HypoCenter` | Hypocenter location (string) |
| `Latitude` | Latitude of the hypocenter (number) |
| `Longitude` | Longitude of the hypocenter (number) |
| `Magnitude` | Magnitude (number, recommended) |
| `Magunitude` | **Deprecated.** Legacy spelling retained for compatibility. It always has the same value as `Magnitude` and may be removed in the future. Use `Magnitude` in new and existing clients (number) |
| `isFinal` | Whether this is the final report (boolean, optional) |

## China Real-Time Weather Ranking JSON API

Ranks temperature, precipitation, and wind speed readings from national weather stations across China each hour.

**HTTP GET**

```text
https://api.wolfx.jp/weather_rank.json
```

| Field | Description |
| --- | --- |
| `YYYYMMDDHH00` | Hourly rankings for the past eight hours. Each key is an hour in UTC+8 and its value contains the three rankings below (object) |
| `tempRank` | The 10 highest temperatures nationwide, in descending order (array of objects) |
| `rainRank` | The 10 largest precipitation amounts nationwide, in descending order (array of objects) |
| `windSRank` | The 10 highest wind speeds nationwide, in descending order (array of objects) |
| `md5` | Checksum for verifying data updates (string) |

Each entry in `tempRank`, `rainRank`, and `windSRank` contains the region (`province`), city (`city`), and observed value (`value`). All three are strings. The `value` field includes the unit (℃ for temperature, mm for precipitation, and m/s for wind speed).

## IP Address Information Lookup JSON API

Looks up the location of the caller’s IP address or an address you specify. Unavailable location fields are `null`. If the address is missing from the database, the response may contain only an `error` field.

**HTTP GET**

```text
https://api.wolfx.jp/geoip
```

```text
https://api.wolfx.jp/geoip?ip=8.8.8.8
```

| Field | Description |
| --- | --- |
| `ip` | Queried IP address (string) |
| `country_code` | Country or region code (string / null) |
| `country_name` | Country or region name (string / null) |
| `country_name_zh` | Country or region name (in Chinese) (string / null) |
| `province_code` | Province or state code (string / null) |
| `province_name` | Province or state name (string / null) |
| `province_name_zh` | Province or state name (in Chinese) (string / null) |
| `city` | City name (string / null) |
| `city_zh` | City name (in Chinese) (string / null) |
| `latitude` | Latitude (number / null) |
| `longitude` | Longitude (number / null) |
| `error` | Message describing a failed lookup (string, optional) |

## Public IP Address Retrieval PLAIN API

Returns the caller’s public IP address as plain text.

**HTTP GET**

```text
https://api.wolfx.jp/ip
```

## Latest Server Time JSON API

Returns the current server time for clock synchronization.

**HTTP GET**

```text
https://api.wolfx.jp/ntp.json
```

| Field | Description |
| --- | --- |
| `JST` | Japan Standard Time (UTC+9) (object) |
| `CST` | China Standard Time (UTC+8) (object) |
| `JST.str`, `CST.str` | Local date and time in the corresponding time zone, formatted as `YYYY-MM-DD HH:mm:ss` (string) |
| `JST.int`, `CST.int` | Local date and time in the corresponding time zone, formatted as `YYYYMMDDHHmmss` (number) |
| `timestamp` | Current Unix timestamp in milliseconds (number) |

## Random Anime Image API

By default, the server redirects you to a random anime image. Set `return=img` for the JPEG image itself or `return=json` for a JSON response.

**HTTP GET**

```text
https://api.wolfx.jp/img
```

```text
https://api.wolfx.jp/img?return=img
```

```text
https://api.wolfx.jp/img?return=json
```

## API Status

::api-status-panel
::
