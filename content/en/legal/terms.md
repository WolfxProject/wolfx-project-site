---
title: "Wolfx Project Terms of Service"
description: "Terms governing use of services provided by Wolfx Project."
locale: en
layout: legal
updated: 2026-12-24
source: tos_en.html
---
These Terms apply to the main website, public APIs, WebSocket services, SeisJS, and earthquake and tsunami information services of Wolfx Project (the “Project”). Please read and agree to these Terms before using the services. See the [Privacy Policy](/en/legal/privacy) for how the Project handles information.

## 1. Using the Services and Crediting the Data Source

You may use the services for commercial or noncommercial purposes. See each service's documentation for connection methods and technical limits.

You may use SeisJS observations for lawful research, development, data analysis, and visualization, and to build and operate applications and services. These uses, including displaying observations in public web apps and on real-time station maps, require no special permission from the Project.

If you use data supplied by Wolfx Project to publish or display information to others, send notifications, or provide related services, **you must identify Wolfx Project as the source from which you obtained the data.** Give this credit in a way that is reasonable for the medium and easy for users to find.

A single credit in an appropriate place is sufficient. Examples include a website footer, an About or Help page, app settings, a bot profile, or a channel or livestream description. You need not repeat the credit for each item, notification, or page.

For information issued by agencies such as the Japan Meteorological Agency, Wolfx Project is the distribution channel. Distinguish it from the original issuer and follow any applicable terms set by the issuer or rights holder, including requirements to credit the original source or identify modifications.

## [2. Redistribution of JMA EEW JSON API Data]{#eew-distribution}

This section applies only to data from the **JMA Earthquake Early Warning JSON API (`jma_eew`) provided by Wolfx Project**, however you receive it. This includes HTTP, WebSocket, and aggregate channels such as `all_eew`. The restrictions do not extend to SeisJS observations or other API data received or displayed alongside it.

Assess each feature separately based on who receives the data, what they deliver, how, and to whom. The platform name, audience size, or technical implementation alone does not determine whether permission is required. Existing valid individual permissions remain in effect and take precedence over this section only within their express scope and conditions.

### Prohibited independent data services

**You must not offer the data as an independent feed** that third parties can access and reuse in their own software or services. This includes public APIs, WebSocket feeds, mirrors, and equivalent services delivered through bots or file downloads. You may not bypass these rules by changing the format, fields, or protocol, or by making similar changes.

The test is whether you give third parties a way to obtain and reuse the data independently of your display or notification features. A bot that offers a warning data subscription for other programs is one example. The fact that software can parse an ordinary post, or that an app uses structured data internally, does not by itself make the service an independent data source.

### Uses that need no prior permission

Provided you do not offer an independent data source, the following uses require no prior permission from the Project.

- End users’ browsers or apps connecting directly to the Wolfx API and processing, caching, analyzing, or displaying data or generating notifications locally.
- Self-hosting a service solely for yourself or your household. Connections confined to that use do not count as providing data to third parties.
- Publishing articles or social media posts for people to read, or showing information in videos or livestreams.
- Sending notifications that people can read directly in a social or messaging platform through bots, channels, groups, or similar features. This includes services such as Discord, Telegram, LINE, and QQ, even when a bot server processes the data or sends messages to many recipients.

### Distribution that requires prior express permission

Outside these exceptions, if your server receives the data centrally and relays, distributes, or pushes updates to users of a public website, web app, client application, or other service you operate, **you must obtain express permission from the Project operator before distribution begins**.

For example, your server might update a live warning panel on your website, update a map in your app, or push notifications to app users as warnings arrive. You need permission even if you only display information or send notifications and offer no external API. A web app opened from a bot message is assessed separately from the message itself.

Processing or caching data on a server alone does not constitute distribution. Permission for centralized distribution does not cover offering an independent data source.

## 3. Unofficial Status and Safety

Wolfx Project is an independent, unofficial project. It is not affiliated with and does not represent government, meteorological, or earthquake authorities. References to data sources do not imply official partnership or endorsement.

Earthquake and tsunami information may be delayed, incorrect, or missing. The services do not replace official warnings or evacuation information. Check the latest information from official authorities and do not rely on these services as the sole source for decisions involving life or safety.

When sharing information, watch for corrections and cancellations. Take care to distinguish drills, tests, and historical reports from current alerts.

## 4. Protecting the Services

The following conduct is prohibited:

- Attacking systems, gaining unauthorized access, or disrupting services through excessive requests or connections.
- Bypassing rate limits, access restrictions, or other security measures.
- Using the services for unlawful activities, impersonating Wolfx Project or an official authority, or presenting altered information as authentic original information.

The Project may limit request rates and connections to maintain stable operation, and restrict or suspend access involving abuse or a violation of these Terms. Advance notice may not be possible in an emergency.

## 5. Rights and Information You Submit

Third-party rights and applicable terms remain in force whether or not the Project requires permission. Separate licenses for software, text, images, logos, or other materials apply where provided. Follow the laws applicable to your use, including relaying information or issuing your own forecasts. Obtain any required regulatory approvals and third-party permissions separately.

Submit information through SeisJS or other services only if you have the right to do so lawfully. You retain your rights, and the Project processes that information only as necessary to provide, maintain, protect, and improve the services.

## 6. Service Changes and Liability

The Project does not guarantee accuracy, completeness, timeliness, continuous availability, or fitness for a particular purpose. Services may change, be suspended, or end because of maintenance, changes in upstream sources or operating circumstances, or similar reasons. Significant changes or discontinuation will be announced in advance where possible, or when notice becomes possible in an emergency.

In cases of the Project's ordinary negligence (excluding gross negligence), the Project is not liable, to the extent permitted by law, for indirect or special loss arising from use of or inability to use the services. This limitation does not apply to intentional misconduct, gross negligence, or any other liability that cannot lawfully be limited.

## 7. Application, Updates, and Contact

These Terms are governed by Japanese law. The Japanese version is authoritative. The Simplified Chinese and English versions are translations, except that the Simplified Chinese text governs any region-specific provision set out only in that version, solely within the scope of that provision. These provisions do not limit rights that cannot lawfully be excluded, including consumer protections in your place of habitual residence.

The Project may revise these Terms if the changes benefit users generally or if they are consistent with the purpose of the agreement and reasonable in light of their necessity, substance, and impact on users. The Project will give advance notice of the changes and when they take effect through channels such as its website or official social media accounts. It will obtain separate consent where required by law.

If the Project separately announces an effective date or time, the revised Terms take effect then. Otherwise, they take effect when published on the Project’s website. Earlier use remains subject to the terms in force at the time of use.

For permission requests or questions, email [contact@wolfx.jp](mailto:contact@wolfx.jp). Please describe the data, how you receive it, who will receive it from you, and the features you provide. Sending a request does not grant permission.
