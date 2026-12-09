# Djordjevic · viklovanjemotora.rs

Serbian Latin-script Angular 22.3.2 site for the motor workshop in Smederevo. Seven public pages are prerendered. Contact and unknown URLs use request-time Angular SSR. Click-to-call and direct email use the owner's details. The form opens a prefilled email draft until server delivery is configured.

## Netlify

Za povezani Git repozitorijum Netlify koristi konfiguraciju iz [netlify.toml](netlify.toml). [Uputstvo za objavu na srpskom](docs/netlify.md).

## Setup

Install Node 24.23.0 (see .nvmrc). Development dependencies also pin this runtime so npm scripts can select a compatible Node. Install from the lockfile.

```sh
npm ci
npm start
```

Development runs on localhost:4200. For production output:

```sh
npm run lint
npm run typecheck
npm test
npm run build:node
npm run serve
```

SSR defaults to 127.0.0.1:4000. In another terminal run `npm run audit` and `npm run audit:browser`. Browser checks use installed Chrome. Set BROWSER_CHANNEL=msedge for Edge or CDP_URL to attach to a dedicated Chromium debugging instance. AUDIT_URL selects the origin. Staging is the default. Production indexing requires SITE_ENV=production on the Node service.

## Public information and form delivery

Edit src/app/business.json and rebuild to change public facts, verified services, Search Console token or GA4 ID. Owner-confirmed name **Djordjevic**, workshop in **Smederevo**, phone **+381 65 977 5995**, email **n.dobrosavljevic01@gmail.com**, hours **09.00–17.00**, founded **14 July 1992**, PIB **102096256**, MB **50440737**. Keep the street and postal code empty. The owner requested city-only publication. Working days, specialist pump work, approved rates and pickup arrangements are unconfirmed.

Direct mode posts multipart data to /api/upit. The API validates fields, enforces a honeypot, origin check, per-IP quota and bounded body. Sharp decodes, resizes and re-encodes photos in memory. Success requires a provider receipt. Monitor bounces and the actual inbox. There is no public upload directory or local lead database. In draft mode visitors add attachments and send from their own mail client.

Set RESEND_API_KEY, QUOTE_FROM (verified sender) and QUOTE_TO (real operator mailbox) privately on the host. Never place secrets in Angular config. [Resend API](https://resend.com/docs/api-reference/emails/send-email)

## Project guide

- [Competitor analysis](docs/competitor-analysis.md), [query observations](docs/search-sample.md) and [keyword ownership](docs/keyword-research.md)
- [Local SEO and growth roadmap](docs/seo-strategy.md)
- [90-day editorial calendar](docs/content-plan.md)
- [Hosting, DNS, Search Console and GA4](docs/deployment.md)
- [Implementation and QA report](docs/implementation-report.md)
- [Contributor conventions](AGENTS.md)

The stator image is an AI-generated illustration supplied in three local WebP sizes. Replace it with an approved workshop photograph when available. Barlow and Barlow Condensed are self-hosted with their OFL notices in public/fonts.
