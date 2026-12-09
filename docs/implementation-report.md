# Implementation report

## Delivery

Angular 22.3.2, CLI/SSR 22.3.0 and strict TypeScript. Home, service, pricing, guide index, two guides and privacy are prerendered. Contact and missing routes use SSR. The Netlify target serves static files from dist/viklovanjemotora/browser, runs SSR at the edge and handles optional photo intake in a Node function. The standalone Express target remains available.

One consolidated homepage owns rewinding and Smederevo. The price page explains quote inputs and exclusions. No unverified rates, specialist promises or separate Beograd landing page were published. The city, business spelling, contact details, hours, registration identifiers and founding date came from the owner. The street and working days remain private or unspecified.

The visual direction uses a stator-coil mark and a cropped motor image, dark navy and copper, with a native motor-type selector linking into contact. The single image is an AI-generated illustration. Replace it with an approved workshop photograph when available. The “One motif” design draw used seed 1426624915. The implementation retained the brief’s industrial palette, supplied locally licensed fonts and omitted speculative testimonials and pricing plans.

## Executed checks

| Check | Result |
|---|---|
| TypeScript and ESLint | Passed locally. |
| Production build | Seven prerendered routes. Initial JS and CSS total 285.64 kB raw, 79.73 kB estimated transfer in the measured build. The 275 kB warning threshold fired. The 350 kB error threshold was satisfied. |
| Source HTML and HTTP | Audited eight public pages. Titles, descriptions, canonicals, language, semantic H1, JSON-LD, social metadata, internal links, sitemap, robots, redirects and custom 404 passed. Staging noindex headers were checked separately. |
| Quote unit tests | Five test groups passed, including invalid input, honeypot, byte limit, image processing, idempotency, missing credentials and delivery failures. |
| Node HTTP integration | Passed multipart, SSR delivery modes, missing config, oversized image, origin, validation, confirmed submission, failure and rate-limit paths. Used a local provider double. |
| Netlify regression | Invoked the actual 4.0.0 adapter pre-build and build hooks with the configured directory. Verified edge function generation, request-time contact, 404, redirect, API handoff and isolated function acceptance. |
| Client behavior | Hydration, menu interaction and contact validation checked using the built HTML and JavaScript in a DOM emulator on home, contact, pricing and one article. |
| Browser audits | GitHub Actions ran Chrome at 1440, 768 and 390 px on the production build. Responsive layout, axe WCAG checks, contact validation, motor choice, menu navigation, console and consent checks passed. Screenshots and Lighthouse JSON are attached to the workflow run. |

The public Netlify release check matched build 237ffd16c7fe9d4cfd06277ff01a1218458a6ecb and verified homepage, contact, robots and HTTP 404 over HTTPS. Custom-domain DNS, published Rich Results Test and the operator mailbox after mail configuration still require verification. The site's phone and email draft modes use the confirmed contact details without a provider key. Search Console, Business Profile, GA4 and actual lead baselines require the owner's accounts.

## Mobile Lighthouse results

Single lab samples from the served production build on the CI runner. SEO scores measure technical checks. Field INP and commercial rankings require real traffic.

| Page | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---:|---:|---:|---:|---:|---:|
| Homepage | 99 | 100 | 100 | 100 | 2.3 s | 0.013 |
| Pricing | 100 | 100 | 100 | 100 | 0.6 s | 0 |
| Contact | 100 | 100 | 100 | 100 | 0.8 s | 0 |

[Release verification, browser screenshots and Lighthouse reports](https://github.com/dobrosavljevicnenad/viklovanjemotora/actions/runs/48419919441)
