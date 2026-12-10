---
title: "Wolfx Project Privacy Policy"
description: "How Wolfx Project handles information across its public services."
locale: en
layout: legal
updated: 2026-12-10
source: privacy_policy_en.html
---
Wolfx Project (the “Project”) is an independently operated, unofficial project. This Policy explains how the Project handles information on its main website and through its public APIs, WebSocket services, SeisJS, and services that distribute or display earthquake and tsunami information (the “Services”).

## 1. Scope

This Policy applies to information received or handled by the Project through the Services. Third-party websites, applications, and services are governed by their own privacy policies.

## 2. Information We Handle

- **Access and communications information**: IP address, request time, path and method, HTTP request headers, User-Agent, Referrer, response status, API and WebSocket request and connection metadata, and error, security, and access logs.
- **Information provided by users**: content and contact details expressly submitted through email inquiries or other means.
- **SeisJS information**: ground motion measurements calculated from device sensors, station location and region, station identifiers, settings, and connection information. A station’s location may come from browser geolocation with the user’s permission, manually entered coordinates, or coordinates saved on the device.
- **IP address lookups**: on the Project’s `api.wolfx.jp` host, `ip.php` returns the public IP address of the connection. `geoip.php` looks up the region associated with that address or with an address the user supplies in the `ip` parameter. SeisJS uses this API to look up the region of its connection when its cached IP location is missing or has expired.

Request content may be processed by a server to generate a response and complete a communication, but this does not mean that all processed content is retained. Some features cause the user’s browser or client to connect directly to a third-party service.

## 3. Purposes of Use

- To provide the websites, APIs, WebSocket services, SeisJS, and other features, and to transmit earthquake information and other responses;
- To control access, protect security, prevent abuse, investigate faults, and restore service;
- To measure performance, stability, and service use, and to maintain and improve the Services;
- To look up place names from station coordinates and respond to IP address queries; and
- To respond to inquiries and comply with obligations under applicable law.

Where applicable law requires consent, the Project will obtain the necessary consent or request the relevant device permission.

## 4. Storage Location and Processing Outside Japan

The servers the Project manages are in Japan, except for its dedicated SeisJS servers in Hong Kong.

These locations do not apply to information stored on a user’s device or information that third parties process or retain in their own systems. Communications may pass through other countries. Cloudflare and other third parties may deliver content, process requests for security purposes, or retain their own logs outside Japan.

## 5. Retention

The Project retains information only for as long as necessary for the purposes described in this Policy. It keeps logs from the services it manages for no more than seven days. For other information, the retention period depends on the type of information, service and security needs, technical constraints, and obligations under applicable law. When information is no longer needed, the Project will delete or anonymize it using reasonable methods. Logs retained independently by third parties are subject to their own retention practices.

## 6. Third-Party Services and External Transmissions

The Services may use the following third-party services or categories of services:

- **Cloudflare**: DNS, content delivery, reverse proxy, security, and network error reporting. Depending on the deployment environment, this website distributes static files through Workers Assets, and the Worker only handles requests as needed for static-file delivery. During communications, Cloudflare may receive IP addresses, HTTP headers, User-Agent, Referrer, cookies or identifiers, and communications and error information, and may independently process access and security logs. Retention depends on Cloudflare-side settings, contracts, and applicable policies, so this Policy does not promise a fixed number of days.
- **Cloudflare performance measurement**: when visiting the main website, the browser may load a measurement script from `static.cloudflareinsights.com`. The script sends the page URL and performance data, such as how long the page takes to display and load, to Cloudflare through `wolfx.jp/cdn-cgi/rum`.
- **Third-party reverse-geocoding services**: only when a user uses the relevant location or reverse-geocoding feature, SeisJS uses BigDataCloud as the primary reverse-geocoding service for Browser GPS and uses GeoNames as a fallback for GPS location and to reverse-geocode manually entered or stored coordinates. These services may receive precise latitude and longitude, a language parameter, and ordinary network-connection metadata such as the IP address and HTTP headers. Each third party's processing of information is also governed by its own privacy policy.
- **External links**: opening a link on the main website to GitHub (source code, downloads, and documentation), Seismic Stations Viewer, the donation platform Afdian, or another external site connects the browser to that site. After leaving this website, the destination processes information under its own privacy policy.

The main website (`wolfx.jp`) serves its own fonts and does not load behavioral-tracking scripts, advertising, or promotional iframes. Site search queries a build-time static index in the browser and does not send search terms to an external search provider or a Project search API.

The Open API documentation page automatically connects the browser to the Project's api.wolfx.jp to retrieve the WebSocket connection count and loads status charts as needed for display. These requests transmit the IP address, HTTP headers, and other ordinary request metadata.

A direct browser connection does not necessarily constitute the Project providing its stored personal data to a third party. However, the third party may process technical information generated by the connection under its own policy and may process or retain that information outside Japan.

## 7. Cookies and Local Storage

This website uses localStorage to save the theme setting as `wolfx-color-mode` and the language choice as `wolfx-locale`; language-specific pages are identified by their URLs. Search terms and results are not written to localStorage and do not persist across a page reload. This website’s code does not set cookies and does not use cookies or web beacons for advertising or behavioral tracking.

SeisJS derives a station identifier from browser attributes. The identifier can link observations from the same station over time. SeisJS stores it in localStorage along with coordinates, region, and settings. Users can remove local data through their browser settings. Cloudflare or another third party may set or receive cookies or similar identifiers necessary for security or service delivery.

## 8. Additional Information About SeisJS

In addition to this Policy, the [SeisJS Privacy Notice](https://seis.wolfx.jp/PrivatePolicy/en_US) applies to SeisJS. Please refer to that notice for information on data handling specific to SeisJS.

## 9. Sharing and Disclosure

The Project does not sell personal information. The Project may entrust information to third parties, under appropriate oversight and only to the extent necessary to provide, operate, protect, or troubleshoot the Services. The Project may also disclose information to competent authorities or other third parties where required by law, lawfully necessary to protect a person’s life, body, or property, or lawfully necessary to protect rights or service security. Entrusted processing, direct communications from a user’s browser to a third party, and a third-party provision under applicable law are handled according to their respective technical and legal relationships.

## 10. Security Measures and Security Incidents

The Project applies reasonable safeguards according to the nature and risk of the information, including access controls, least privilege, protections in transit, log and anomaly monitoring, software and system maintenance, and backups and recovery measures where necessary.

If a security incident occurs, the Project will promptly investigate, contain its effects, and keep necessary records according to the nature of the incident. Where required by applicable law, the Project will report to the competent authority and notify affected individuals in a timely manner.

## 11. User Rights

Users may request access to, correction or deletion of, cessation of use of, or otherwise exercise rights regarding their information under applicable law. The Project may request reasonable information to verify the requester’s identity. A request may not be fulfilled in whole or in part because of a legal obligation, security needs, third-party rights, technical limitations, or because the Project does not hold the relevant information. The Project will handle such requests in accordance with applicable law.

## 12. Changes to This Policy

The Project may update this Policy in response to changes in the Services or applicable law. The updated Policy will be published on this website, and material changes will be highlighted through reasonable means. Where applicable law requires consent, the Project will obtain it separately.

## 13. Contact Information

If you have any questions about this Privacy Policy or our data handling practices, you can contact us via email at: [contact@wolfx.jp](mailto:contact@wolfx.jp)
