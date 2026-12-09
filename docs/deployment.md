# Production deployment

For the preferred Netlify deployment follow [the Netlify guide](netlify.md). The following instructions cover self-hosting.

## Hosting and DNS

One maintained Linux Node process behind Caddy serves prerendered pages, request-time contact and the mail endpoint. It can share an existing server. Static hosting alone requires a separate intake service and dynamic contact implementation. A managed Node host saves OS maintenance but must support Sharp and an always-available process. Compare current monthly fees, bandwidth, mail quotas and sleep behavior before purchase.

1. Create a non-root service account named viklovanje. Install supported Node 24 LTS at /usr/bin/node or edit the sample unit. Build a new release on the target Linux architecture using `npm ci && npm run lint && npm run typecheck && npm test && npm run build:node`. Avoid copying Windows node_modules to Linux.
2. Keep dist and runtime dependencies together. Use `npm ci --omit=dev` in the runtime stage. Point /srv/viklovanjemotora/current to the tested release. Retain previous releases for rollback.
3. Install .env.example as /etc/viklovanjemotora.env, restrict file access and supply secrets through the host. Set HOST=127.0.0.1 and PORT=4000. Install deploy/viklovanjemotora.service in /etc/systemd/system. Run `systemctl daemon-reload` and `systemctl enable --now viklovanjemotora`. For local env files use `node --env-file=.env dist/viklovanjemotora/server/server.mjs`. Do not log request bodies.
4. Set apex A to the host IPv4, and AAAA only when IPv6 is working. Set www CNAME to the apex. Preserve MX, mail authentication and existing verification records. Open 80 and 443. Keep 4000 private.
5. Install deploy/Caddyfile as /etc/caddy/Caddyfile. Run `caddy validate --config /etc/caddy/Caddyfile` and reload. Test HTTP/HTTPS and apex/www variants with a path and query. Caddy manages certificates and compression. [Automatic HTTPS](https://caddyserver.com/docs/automatic-https)
6. On staging use SITE_ENV=staging and host authentication or IP restrictions. Node sends X-Robots-Tag noindex and disallows crawling. For a dedicated staging hostname add that exact hostname to Angular allowedHosts. Keep its proxy and caches separate. Canonicals stay on the public apex.
7. For production set SITE_ENV=production, restart, and run `npm run audit` against AUDIT_URL=https://viklovanjemotora.rs. Confirm an external 200 for each commercial page, an actual 404, SSL, robots, sitemap and canonical. Keep old hashed assets available during rollout. If a smoke check fails, switch the release symlink back and restart.
8. Monitor /kontakt, a static asset, a missing URL, mail failures, CPU and memory. A single-process quota fits this deployment. For multiple instances use shared rate limiting or a trusted edge quota. Keep the proxy as the only ingress.

## Enable direct intake

Verify the sender domain in Resend using the account's exact DNS records. Set a restricted key, verified QUOTE_FROM and the real workshop mailbox in QUOTE_TO. Restart and verify the contact page enables the optional photo. With the operator's authorization, send one labeled acceptance test and check the actual inbox and attachment. Test rejection and service failure in staging. Set mailbox access, retention and processor terms with the owner before launch. With empty credentials the site offers calls and user-sent email drafts.

## Search Console and schema

Create a Domain property for viklovanjemotora.rs and publish Google's exact TXT record at the apex. Keep the record after verification. For URL-prefix verification there is also a searchConsole token field in business.json. Rebuild after setting it. Submit https://viklovanjemotora.rs/sitemap.xml under Sitemaps. Inspect home, pricing, contact and an article in Live Test. Check the selected canonical after indexing. Record first index date and first full 28-day baseline. [Ownership](https://support.google.com/webmasters/answer/9008080) · [Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

Validate deployed URLs in Google's Rich Results Test and Schema Markup Validator. Check Service provider, visible breadcrumb positions, Article author, time and headline, and the workshop identity. LocalBusiness exposes only the approved city and country. Keep the street private even if a validator requests more detail. [Breadcrumb](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) · [Article](https://developers.google.com/search/docs/appearance/structured-data/article) · [LocalBusiness](https://developers.google.com/search/docs/appearance/structured-data/local-business)

## Analytics

Create a GA4 web stream for the apex. Disable enhanced measurement and automatic form interactions to avoid duplicate events. Add the actual G- ID to business.json and rebuild. Set retention and access with the owner. Use the direct integration without GTM. A footer preference permits or declines analytics. In a fresh browser verify that no Google requests occur before permission, then test accept and revoke. [GA4 setup](https://support.google.com/analytics/answer/9304153)

Verify page_view, phone_click, form_start and generate_lead in DebugView. Mark generate_lead as a key event. A phone click measures intent; confirm qualified calls from workshop records. Exclude test and staff traffic. Never include names, phone numbers, filenames, descriptions or query strings in events. Reconcile measured outcomes with deduplicated leads monthly.

## Performance monitoring

Run Lighthouse mobile on /, /cenovnik and /kontakt from a clean browser profile against served production output. Take multiple runs and record median scores and LCP, CLS and TBT. Check CrUX p75 and Search Console after enough real traffic accumulates. LCP <2.5 s, INP <200 ms and CLS <0.1 are field targets. Lab TBT cannot establish field INP. [Core Web Vitals](https://web.dev/articles/vitals)
