# Cloudflare cache guidance

Workers Assets serves the contents of `.output/public` for `wolfx.jp`. The WolfxMC pages use the same host under `/mc`.

In Workers Builds, use the repository root, build with `pnpm build` and deploy with `pnpm exec wrangler deploy --config wrangler.jsonc`. Check the build log for the `static` preset. To inspect the entry point locally, run `pnpm exec wrangler deploy --config wrangler.jsonc --dry-run --outdir .wrangler/dry-run --metafile .wrangler/dry-run/meta.json`. The metafile should list `worker/index.ts` as the entry point. The dry-run output lists the assets directory and the `ASSETS` binding. Builds using Nitro's `cloudflare-module` preset can write `.wrangler/deploy/config.json` pointing at an SSR Worker with a runtime content database dependency. An explicit Wrangler configuration selects the repository entry point even when an old configuration pointer exists. [Generated Wrangler configuration](https://developers.cloudflare.com/workers/wrangler/configuration/#generated-wrangler-configuration)

After release, check the active version and traffic allocation under **Deployments** and the `wolfx.jp` mapping under **Settings → Domains & Routes**. With `curl -i -H 'Cache-Control: no-cache' 'https://wolfx.jp/zh/?ref=release'`, expect a single 307 to `/zh?ref=release`. Repeat for English. Add `-L --max-redirs 1` to check the final 200 and localized canonical. Check that each home's preload and payload refer to the ID in `/_nuxt/builds/latest.json`. A missing page should return the static multilingual 404.

The generated top-level JavaScript and CSS bundles in `/_nuxt/` have content-hashed filenames. `public/_headers` gives those bundles a one-year browser lifetime with `immutable`. Keep the default revalidation policy for HTML, `_payload.json`, `/_nuxt/builds/latest.json`, API examples, legal pages, sitemaps and the search index. An updated release can change the content at any of those URLs.

The same prerendered 404 document serves missing pages and bundles. It includes recovery links for each language and works with JavaScript disabled. Its headers allow revalidation even when the requested path looks like a fingerprinted bundle.

Workers Assets applies `_headers` by path. A POST to an existing hashed bundle receives 405 with the bundle's cache header. The response has no `Content-Location`, which HTTP requires for a cached POST response to satisfy a later GET or HEAD. [RFC 9110, section 9.3.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.3)

Check the zone's Cache Rules before publishing. A dashboard rule for all of `/_nuxt/*` can give the build manifest a stale one-year lifetime. Limit any edge TTL overrides to successful responses for the fingerprinted bundles. [Cloudflare static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/)
