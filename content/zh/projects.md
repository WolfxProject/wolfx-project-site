---
title: "项目"
description: "Wolfx Open API、SeisJS 等公共服务，以及用于地震和防灾信息通知、接收与解析的开源项目。"
locale: zh
layout: landing
updated: 2026-12-10
---

::page-intro{.projects-intro}
# 项目

Wolfx 的公共服务和开源项目，涵盖地震观测、防灾信息查询、通知与解析。

[查看开源项目](#open-source)
::

::project-grid{title="公共服务" heading-id="public-services" layout="services"}
:::project-card{title="Wolfx Open API" href="/zh/docs/open-api" image="/images/cards/API.webp" action="查看 API 文档"}
查询地震预警、地震信息、天气、IP 归属地和服务器时间。部分数据源支持 WebSocket 订阅。
:::
:::project-card{title="Wolfx SeisJS" href="https://seis.wolfx.jp/" image="/images/cards/seisJS.webp" action="参与观测"}
用设备的加速度计记录地面振动。观测数据可通过测站 API 获取。
:::
:::project-card{title="Seismic Stations Viewer" href="https://ssv.wolfx.jp" image="/images/cards/SSV.webp" action="打开测站查看器"}
查看 SeisJS 各测站记录的振动波形。
:::
::

::project-grid{title="开源项目" heading-id="open-source" layout="catalog"}
:::project-card{id="mceew" title="MCEEW" subtitle="服务端与代理插件" href="https://github.com/TenkyuChimata/MCEEW/releases/latest" action="下载插件" icon="i-lucide-gamepad-2" source-href="https://github.com/TenkyuChimata/MCEEW" source-label="源代码"}
接收 Wolfx 提供的地震预警、地震信息和日本气象厅海啸信息，通过 Minecraft 聊天栏和屏幕标题通知玩家。支持 Spigot、Paper、Folia 服务端，以及 Velocity、BungeeCord、Waterfall 代理。
:::
:::project-card{id="sceew" title="SCEEW" subtitle="桌面应用" href="https://github.com/TenkyuChimata/SCEEW/releases/latest" action="下载应用" icon-image="/images/cards/SCEEW.webp" source-href="https://github.com/TenkyuChimata/SCEEW" source-label="源代码"}
基于 Python 和 Qt 6，通过 Wolfx 接收四川省地震局的地震预警。按用户设定的位置估算本地烈度和 S 波抵达时间，并在桌面窗口显示。提供 Windows 和 Linux 发行包。
:::
:::project-card{id="hoshiguard" title="HoshiGuard" subtitle="卫星通报接收系统" href="https://github.com/TenkyuChimata/HoshiGuard/blob/main/docs/deployment.md" action="查看搭建指南" icon="i-lucide-satellite-dish" source-href="https://github.com/TenkyuChimata/HoshiGuard" source-label="源代码"}
使用 STM32 和 u-blox MAX-M10S 接收准天顶卫星系统（QZSS）的 L1S 信号。Linux 主机上的 Python 程序解码灾害及危机管理通报（DCR / DCX），并通过 HTTP / WebSocket API 分发 JSON。
:::
:::project-card{id="eewparser-rust" title="EEWParser-Rust" subtitle="Rust 库与命令行工具" href="https://github.com/TenkyuChimata/EEWParser-Rust/blob/main/README.md#クイックスタート" action="查看使用指南" icon="i-lucide-file-code" source-href="https://github.com/TenkyuChimata/EEWParser-Rust" source-label="源代码"}
离线解析日本气象厅的紧急地震速报 XML 和代码电文。两种格式都解析为同一种 Rust 数据类型，命令行工具可将结果输出为 JSON。
:::

#header-link
[Wolfx Project GitHub 组织](https://github.com/WolfxProject)
::
