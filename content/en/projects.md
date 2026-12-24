---
title: "Projects"
description: "Wolfx public services, including the Open API and SeisJS, and open-source projects for earthquake and disaster information."
locale: en
layout: landing
updated: 2026-12-24
---

::page-intro{.projects-intro}
# Projects

Public services and open-source projects for earthquake and disaster information.

[Browse open-source projects](#open-source)
::

::project-grid{title="Public services" heading-id="public-services" layout="services"}
:::project-card{title="Wolfx Open API" href="/en/docs/open-api" image="/images/cards/API.webp" action="Read the API reference"}
Get earthquake reports, early warnings, weather data, IP information, and server time. Some feeds also support WebSocket subscriptions.
:::
:::project-card{title="Wolfx SeisJS" href="https://seis.wolfx.jp/" image="/images/cards/seisJS.webp" action="Join SeisJS"}
Use a mobile accelerometer to record ground motion. Readings are available through the station API.
:::
:::project-card{title="Seismic Stations Viewer" href="https://ssv.wolfx.jp" image="/images/cards/SSV.webp" action="Open the viewer"}
View readings and waveforms from SeisJS stations.
:::
::

::project-grid{title="Open source" heading-id="open-source" layout="catalog"}
:::project-card{id="mceew" title="MCEEW" subtitle="Server and proxy plugin" href="https://github.com/TenkyuChimata/MCEEW/releases/latest" action="Download plugin" icon="i-lucide-gamepad-2" source-href="https://github.com/TenkyuChimata/MCEEW" source-label="Source code"}
Brings earthquake early warnings, earthquake reports, and JMA tsunami information from Wolfx into Minecraft chat and on-screen titles. Supports Spigot, Paper, and Folia servers, as well as Velocity, BungeeCord, and Waterfall proxies.
:::
:::project-card{id="sceew" title="SCEEW" subtitle="Desktop app" href="https://github.com/TenkyuChimata/SCEEW/releases/latest" action="Download app" icon-image="/images/cards/SCEEW.webp" source-href="https://github.com/TenkyuChimata/SCEEW" source-label="Source code"}
A Python and Qt 6 app that receives early warnings from the Sichuan Earthquake Administration through Wolfx. It estimates local shaking intensity and S-wave arrival time for a location you set. Packages are available for Windows and Linux.
:::
:::project-card{id="hoshiguard" title="HoshiGuard" subtitle="Satellite alert receiver" href="https://github.com/TenkyuChimata/HoshiGuard/blob/main/docs/deployment.md" action="Read the setup guide" icon="i-lucide-satellite-dish" source-href="https://github.com/TenkyuChimata/HoshiGuard" source-label="Source code"}
Uses an STM32 and a u-blox MAX-M10S to receive QZSS L1S signals. A Python program on a Linux host decodes disaster and crisis management messages (DCR and DCX) and serves them as JSON over HTTP and WebSocket.
:::
:::project-card{id="eewparser-rust" title="EEWParser-Rust" subtitle="Rust library and CLI" href="https://github.com/TenkyuChimata/EEWParser-Rust/blob/main/README.md#クイックスタート" action="Read the quickstart" icon="i-lucide-file-code" source-href="https://github.com/TenkyuChimata/EEWParser-Rust" source-label="Source code"}
Parses Japan Meteorological Agency earthquake early warning XML and coded bulletins offline. Both formats map to the same Rust type, and the command-line tool can output the parsed data as JSON.
:::

#header-link
[Wolfx Project on GitHub](https://github.com/WolfxProject)
::
