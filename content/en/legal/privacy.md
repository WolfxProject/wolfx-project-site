---
title: "Wolfx Project Privacy Policy"
description: "How Wolfx Project handles access and SeisJS station data, what it shares and keeps, and how to exercise your rights."
locale: en
layout: legal
updated: 2026-12-24
source: privacy_policy_en.html
---
This Policy explains how Wolfx Project handles information on its main website and through its public APIs, WebSocket services, SeisJS, and earthquake and tsunami information services.

## 1. Information We Handle and Why

- **Access and communications.** To display pages, respond to requests, and deliver information, we process IP addresses, timestamps, request contents, HTTP headers such as browser and referrer information, response status, and API and WebSocket connection, subscription, and query details.
- **Operations and security.** We use communications data and access, error, and security logs to control access, prevent abuse, investigate problems, and restore service. We also use them to assess usage, performance, and stability and to maintain and improve the services.
- **IP address lookups.** Depending on your query, we return your public IP address or look up the approximate region associated with it or another IP address you specify.
- **Information you submit.** We use the contents of your messages and your contact details to answer questions and handle requests.

Processing a request does not mean we keep everything in it. We also use information as necessary to meet legal obligations. We obtain consent where required by law and separately request any permissions needed to use device features.

## 2. Main Website and Browser Storage

The main website (`wolfx.jp`) stores your theme and language preferences in your browser to adjust the display and select a language. It may cache public content and temporarily save the destination and page state during a reload. You can clear this data in your browser settings.

Site search runs in your browser without sending search terms to us or to an external search provider. Search terms and results do not persist after a reload. To display service status, the Open API documentation page automatically connects to our server at `api.wolfx.jp`, sending your IP address, HTTP headers, and other connection details.

Our website code does not set cookies. The site uses no external font services, ads, or promotional iframes. We do not use scripts or web beacons for behavioral tracking.

## [3. SeisJS Observations and Location]{#seisjs}

When measurement starts, your device sends us ground motion measurements calculated from sensor readings, station authentication data, privacy settings, and related information. Third parties can obtain station identifiers, measurements, update times, and other station data through the [public API](/en/docs/seisjs-api). The server determines which data appears there.

- **Public mode.** SeisJS may request your location as soon as the page opens. It can use browser location data with your permission, coordinates you enter, or coordinates saved on your device. Precise coordinates and place names may be uploaded and made public with observations. For place-name lookups, your browser sends coordinates and a language preference directly to BigDataCloud or GeoNames. These providers may also receive your IP address and HTTP headers. SeisJS may use Wolfx GeoIP to estimate your region.
- **Private Station.** This setting is designed to limit disclosure of the station’s location. Your device still sends measurements, authentication data, and related information. The server may infer an approximate location from your IP address. Station identifiers may link observations to earlier public records. Changing modes cannot recall information already sent.

SeisJS may reuse saved location data when you return to public mode. You can change sensor and location permissions in your device or browser settings. The [SeisJS Privacy Notice](https://seis.wolfx.jp/PrivatePolicy/en_US) details what each mode transmits, which external services it uses, and what stays on your device.

## 4. External Services and Information Sharing

We use **Cloudflare** for DNS, content delivery, reverse proxy services, security, and network error reporting. Cloudflare may receive IP addresses, HTTP headers, cookies or other identifiers, and communications and error data. It may process its own access and security logs. Depending on delivery settings, your browser may load a script that sends Cloudflare the domain and path of the page you visit and how long it takes to display and load.

Cloudflare and other providers may set or receive cookies or similar identifiers needed for delivery and security. Opening an external link connects your browser to the destination site. Third-party services handle information under their own privacy policies.

We do not sell personal information. We may engage third parties under appropriate supervision to process information only as needed to provide, operate, protect, or troubleshoot the services. Where legal requirements are met, we may disclose information to authorities or other parties as necessary to comply with the law, protect people or property, safeguard rights, or keep the services secure.

## 5. Storage Locations and Retention

The servers we manage are in Japan, except for dedicated SeisJS servers in Hong Kong. These locations do not cover your device or third-party systems. Communications may pass through other countries. Third parties may deliver content, process requests for security, or keep logs outside Japan.

We keep information only as long as needed for the stated purposes and take reasonable steps to delete or anonymize it once it is no longer needed. **We keep logs of services we manage for no more than seven days.** Retention of other information depends on its type, operational and security needs, technical constraints, and legal obligations. Third parties apply their own retention policies to logs they keep independently.

## 6. Security

According to the nature of the information and the risks involved, we limit access to what is necessary, protect data in transit, monitor logs and anomalies, maintain systems, and provide for backup and recovery as needed.

We promptly investigate security incidents, contain their effects, and keep necessary records. Where required by law, we report to the relevant authorities and notify affected people in a timely manner.

## 7. Your Rights and How to Contact Us

Under applicable law, you may request access to your information or ask us to correct, delete, or stop using it. To exercise these or other rights or ask how we handle information, email [contact@wolfx.jp](mailto:contact@wolfx.jp).

We may ask for reasonable information to verify your identity. We may be unable to meet all or part of a request if we do not hold the information or because of legal obligations, security needs, third-party rights, or technical constraints. We handle all requests in accordance with applicable law.

## 8. Updates and Language Versions

We may update this Policy as the services or laws change. We publish updates on the main website, give notice of material changes by reasonable means, and obtain separate consent where required by law.

The Japanese version is authoritative. The Simplified Chinese and English versions are translations. Your rights under applicable law remain unaffected.
