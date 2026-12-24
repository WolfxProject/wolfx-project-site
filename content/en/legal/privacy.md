---
title: "Wolfx Project Privacy Policy"
description: "How Wolfx Project handles information across its public services."
locale: en
layout: legal
updated: 2026-12-24
source: privacy_policy_en.html
---
Wolfx Project (the “Project”) is an independently operated, unofficial project. This Policy explains how the Project handles information on its main website and through its public APIs, WebSocket services, SeisJS, and services that distribute or display earthquake and tsunami information (the “Services”).

## 1. Scope

This Policy applies to information received or handled by the Project through the Services. Third-party websites, applications, and services are governed by their own privacy policies.

The Japanese version of this Policy is authoritative. The Simplified Chinese and English versions are translations. This does not limit your rights under applicable law.

## 2. Information We Handle

- **Access and communications information**: IP address, request time, path and method, HTTP headers such as the user agent and referrer, response status, API and WebSocket request and connection details (such as subscription paths, filters, query commands, and connection IDs), and error, security, and access logs.
- **Information provided by users**: content and contact details expressly submitted through email inquiries or other means.
- **SeisJS information**: ground motion measurements calculated from device sensors, station identifiers, authentication data, settings, and connection details. In public mode, SeisJS also processes location data from the browser with your permission, coordinates you enter or have saved on your device, and place names. Section 8 explains what is transmitted and made public.
- **IP address lookups**: on the Project’s `api.wolfx.jp` host, `/ip` returns the public IP address of the connection. `/geoip` looks up the region associated with that address or with an address the user supplies in the `ip` parameter. In public mode, if geolocation fails and neither usable coordinates nor a valid cache entry is available, SeisJS may use Wolfx GeoIP to estimate the region of the connection.

Request content may be processed by a server to generate a response and complete a communication, but this does not mean that all processed content is retained. Some features cause the user’s browser or client to connect directly to a third-party service.

## 3. Purposes of Use

- To operate the websites, APIs, WebSocket services, and SeisJS, and to distribute earthquake and tsunami information and SeisJS observations;
- To control access, protect security, prevent abuse, investigate faults, and restore service;
- To measure performance, stability, and service use, and to maintain and improve the Services;
- To look up place names from station coordinates and respond to IP address queries; and
- To respond to inquiries and comply with obligations under applicable law.

The Project obtains consent where required by law and separately requests any permissions needed to use device features.

## 4. Storage Location and Processing Outside Japan

The servers the Project manages are in Japan, except for its dedicated SeisJS servers in Hong Kong.

These locations do not apply to information stored on a user’s device or information that third parties process or retain in their own systems. Communications may pass through other countries. Cloudflare and other third parties may deliver content, process requests for security purposes, or retain their own logs outside Japan.

## 5. Retention

The Project retains information only for as long as necessary for the purposes described in this Policy. It keeps logs from the services it manages for no more than seven days. For other information, the retention period depends on the type of information, service and security needs, technical constraints, and obligations under applicable law. When information is no longer needed, the Project will delete or anonymize it using reasonable methods. Logs retained independently by third parties are subject to their own retention practices.

## 6. Third-Party Services and External Transmissions

The Services may use the following third-party services or categories of services:

- **Cloudflare** provides DNS, content delivery, reverse proxy, security, and network error reporting services. Where the site uses Workers Assets, the Worker handles only requests needed for static file delivery. Cloudflare may receive IP addresses, HTTP headers such as the user agent and referrer, cookies or identifiers, and communications and error information. It may process its own access and security logs. Retention depends on Cloudflare’s settings, contracts, and applicable policies.
- **Cloudflare performance measurement**: depending on the site’s delivery settings, the browser may load a measurement script from `static.cloudflareinsights.com`. The script sends the page’s domain and path and performance data such as display and load times to Cloudflare through `wolfx.jp/cdn-cgi/rum`.
- **SeisJS place-name lookups**: in public mode, SeisJS may request your location as soon as you open the page. With permission, the browser may update it periodically. To look up a place name from browser geolocation, the browser sends the latitude, longitude, and language setting to BigDataCloud. It sends them to GeoNames if BigDataCloud is unavailable or when using manually entered or saved coordinates. In addition to precise coordinates, these providers may receive your IP address and HTTP headers.
- **External links**: opening a link on the main website to GitHub, Seismic Stations Viewer, the donation platform Afdian, or another external site connects the browser to that site. After leaving this website, the destination processes information under its own privacy policy.

The main website (`wolfx.jp`) uses fonts available on your device. It does not use external font services or load behavioral tracking scripts, ads, or promotional iframes. Site search loads a static index and runs in your browser without sending search terms to the Project or an external search provider.

On the Open API documentation page, your browser automatically fetches the WebSocket connection count from the Project’s `api.wolfx.jp` and loads status charts as needed for display. These HTTPS requests, including manual refreshes, transmit your IP address, HTTP headers, and other ordinary request metadata.

A direct browser connection does not necessarily constitute the Project providing its stored personal data to a third party. However, the third party may process technical information generated by the connection under its own policy and may process or retain that information outside Japan.

## 7. Cookies and Local Storage

The main website uses localStorage to save your theme as `wolfx-color-mode` and language choice as `wolfx-locale`. Each language has its own URLs. Opening a URL without a language prefix directly may take you to the page in your saved language. Search terms and results are not written to localStorage and do not persist across a page reload.

The site may cache public content and its version information in localStorage when loading a page. If a site update or loading error triggers a reload, the site may temporarily save the destination path and page state in sessionStorage. You can clear local data in your browser settings.

The main website’s code does not set cookies or use cookies or web beacons for advertising or behavioral tracking. Cloudflare and other third parties may set or receive cookies or similar identifiers needed for security or service delivery.

## 8. Additional Information About SeisJS

SeisJS processes sensor readings on your device. Once measurement starts, it sends calculated measurements, authentication data, the station’s privacy setting, and related information to the Project over an encrypted WebSocket connection. Authentication uses a station identifier generated on your device from browser attributes.

- **In public mode**, SeisJS also sends available coordinates and place names. Third parties can obtain the station UUID, region, latitude and longitude, measurements, update times, and other fields through the [public API](/en/docs/seisjs-api).
- **With Private Station enabled**, the v32 client makes no new geolocation, place-name, or GeoIP requests and omits the actual place name and coordinates from uploads. It still sends measurements, authentication data, and part of the station UUID. The server can still see your IP address, and observations may be linked to earlier public reports. Switching modes cannot recall information already sent.

The server determines which data appears in the public API. If you switch back to public mode, SeisJS may again use saved location data for place-name lookups and include it in station uploads.

SeisJS stores the identifier, coordinates, region, language, and privacy setting in localStorage without automatic expiry. If saving the private setting fails, it tries sessionStorage. Place-name and GeoIP cache entries expire after seven days but may remain on the device until refreshed or cleared.

You can change sensor and location permissions in your device or browser settings. The [SeisJS Privacy Notice](https://seis.wolfx.jp/PrivatePolicy/en_US) supplements this Policy with further details.

## 9. Sharing and Disclosure

The Project does not sell personal information. It may engage third parties under appropriate oversight to process information only as necessary to provide, operate, protect, or troubleshoot the Services. Where legal requirements are met, the Project may disclose information to authorities or other parties as necessary to comply with the law, protect people or property, safeguard rights, or keep the Services secure. See Section 6 for direct browser connections to third parties and Section 8 for public station data.

## 10. Security Measures and Security Incidents

The Project applies reasonable safeguards according to the nature and risk of the information, including access controls, least privilege, protections in transit, log and anomaly monitoring, software and system maintenance, and backups and recovery measures where necessary.

If a security incident occurs, the Project will promptly investigate, contain its effects, and keep necessary records according to the nature of the incident. Where required by applicable law, the Project will report to the competent authority and notify affected individuals in a timely manner.

## 11. User Rights

Users may request access to, correction or deletion of, cessation of use of, or otherwise exercise rights regarding their information under applicable law. The Project may request reasonable information to verify the requester’s identity. A request may not be fulfilled in whole or in part because of a legal obligation, security needs, third-party rights, technical limitations, or because the Project does not hold the relevant information. The Project will handle such requests in accordance with applicable law.

## 12. Changes to This Policy

The Project may update this Policy in response to changes in the Services or applicable law. The updated Policy will be published on this website, and material changes will be highlighted through reasonable means. Where applicable law requires consent, the Project will obtain it separately.

## 13. Contact Information

If you have any questions about this Privacy Policy or our data handling practices, you can contact us via email at: [contact@wolfx.jp](mailto:contact@wolfx.jp)
