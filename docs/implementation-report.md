# Implementation report

## Delivery

Angular 22.3.2, CLI/SSR 22.3.0 and strict TypeScript. Home, service, pricing, guide index, two guides and privacy are prerendered. Contact and missing routes use SSR. The Netlify target serves static files from dist/viklovanjemotora/browser, runs SSR at the edge and handles optional photo intake in a Node function. The standalone Express target remains available.

One consolidated homepage owns rewinding and Smederevo. The price page explains quote inputs and exclusions. No unverified rates, specialist promises or separate Beograd landing page were published. The city, business spelling, contact details, hours, registration identifiers and founding date came from the owner. The street and working days remain private or unspecified.

The visual direction uses a stator-coil mark and a cropped motor image, dark navy and copper, with a native motor-type selector linking into contact. The single image is an AI-generated illustration. Replace it with an approved workshop photograph when available. The “One motif” design draw used seed 1426624915. The implementation retained the brief’s industrial palette, supplied locally licensed fonts and omitted speculative testimonials and pricing plans.

## Executed checks

| Check | Result |
|---|---|
| TypeScript and ESLint | Passed locally. |
| Production build | Seven prerendered routes. Initial JS and CSS total 285.60 kB raw, 79.73 kB estimated transfer in the measured build. The 275 kB warning threshold fired. The 350 kB error threshold was satisfied. |
| Source HTML and HTTP | Audited eight public pages. Titles, descriptions, canonicals, language, semantic H1, JSON-LD, social metadata, internal links, sitemap, robots, redirects and custom 404 passed. Staging noindex headers were checked separately. |
| Quote unit tests | Five test groups passed, including invalid input, honeypot, byte limit, image processing, idempotency, missing credentials and delivery failures. |
| Node HTTP integration | Passed multipart, SSR delivery modes, missing config, oversized image, origin, validation, confirmed submission, failure and rate-limit paths. Used a local provider double. |
| Netlify regression | Invoked the actual 4.0.0 adapter pre-build and build hooks with the configured directory. Verified edge function generation, request-time contact, 404, redirect, API handoff and isolated function acceptance. |
| Client behavior | Hydration, menu interaction and contact validation checked using the built HTML and JavaScript in a DOM emulator on home, contact, pricing and one article. |
| Browser audits | Local Chromium startup hit Windows process/IPC restrictions. Browser/axe tests and Lighthouse reports are included in GitHub Actions. Consult the workflow run for real-browser results. No local Lighthouse score or real-user CWV claim. |

For live acceptance, check the Netlify production deploy, external TLS/DNS, published Rich Results Test and the operator mailbox after mail credentials are set. The site's phone and email draft modes use the confirmed contact details without a provider key. Search Console, Business Profile, GA4 and actual lead baselines require the owner's accounts.
