---
title: "プロジェクト"
description: "Wolfx Open API、SeisJS などの公開サービスと、地震・防災情報を扱うオープンソースプロジェクトを紹介します。"
locale: ja
layout: landing
updated: 2026-12-10
---

::page-intro{.projects-intro}
# プロジェクト

地震・防災情報を扱う公開サービスとオープンソースプロジェクトを紹介します。

[オープンソースを見る](#open-source)
::

::project-grid{title="公開サービス" heading-id="public-services" layout="services"}
:::project-card{title="Wolfx Open API" href="/docs/open-api" image="/images/cards/API.webp" action="API ドキュメント"}
地震・気象情報、IP アドレスの情報、サーバー時刻を取得できます。一部のデータは WebSocket にも対応しています。
:::
:::project-card{title="Wolfx SeisJS" href="https://seis.wolfx.jp/" image="/images/cards/seisJS.webp" action="観測に参加する"}
端末の加速度計で地面の揺れを観測します。記録は観測点 API から取得できます。
:::
:::project-card{title="Seismic Stations Viewer" href="https://ssv.wolfx.jp" image="/images/cards/SSV.webp" action="ビューアーを開く"}
SeisJS の観測点ごとに、観測値や波形を見られます。
:::
::

::project-grid{title="オープンソース" heading-id="open-source" layout="catalog"}
:::project-card{id="mceew" title="MCEEW" subtitle="サーバー・プロキシ用プラグイン" href="https://github.com/TenkyuChimata/MCEEW/releases/latest" action="プラグインをダウンロード" icon="i-lucide-gamepad-2" source-href="https://github.com/TenkyuChimata/MCEEW" source-label="ソースコード"}
Wolfx から受け取った地震の早期警報や地震情報、気象庁の津波情報を Minecraft のチャットや画面に表示します。Spigot・Paper・Folia のほか、Velocity・BungeeCord・Waterfall にも対応しています。
:::
:::project-card{id="sceew" title="SCEEW" subtitle="デスクトップアプリ" href="https://github.com/TenkyuChimata/SCEEW/releases/latest" action="アプリをダウンロード" icon-image="/images/cards/SCEEW.webp" source-href="https://github.com/TenkyuChimata/SCEEW" source-label="ソースコード"}
Python と Qt 6 を使い、四川省地震局の地震早期警報を Wolfx 経由で受信します。設定地点での揺れの強さと S 波の到達までの時間を概算して表示します。Windows・Linux 向けのパッケージがあります。
:::
:::project-card{id="hoshiguard" title="HoshiGuard" subtitle="衛星通報受信システム" href="https://github.com/TenkyuChimata/HoshiGuard/blob/main/docs/deployment.md" action="セットアップ・運用ガイド" icon="i-lucide-satellite-dish" source-href="https://github.com/TenkyuChimata/HoshiGuard" source-label="ソースコード"}
STM32 と u-blox MAX-M10S で、みちびき（QZSS）の L1S 信号を受信します。Linux 上の Python プログラムが災害・危機管理通報（DCR / DCX）をデコードし、HTTP / WebSocket API で JSON を配信します。
:::
:::project-card{id="eewparser-rust" title="EEWParser-Rust" subtitle="Rust ライブラリ・CLI" href="https://github.com/TenkyuChimata/EEWParser-Rust/blob/main/README.md#クイックスタート" action="使い方を見る" icon="i-lucide-file-code" source-href="https://github.com/TenkyuChimata/EEWParser-Rust" source-label="ソースコード"}
気象庁の緊急地震速報 XML とコード電文をオフラインで解析します。どちらの形式も共通の Rust 型で扱えます。CLI では解析結果を JSON で出力できます。
:::

#header-link
[Wolfx Project の GitHub](https://github.com/WolfxProject)
::
