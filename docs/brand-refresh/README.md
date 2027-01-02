# Official Teviq brand refinement — preview only

Base: b8b64c48c2d3329933e889cfacf7b4b5d6628b92 (released public website).
Scope: public website presentation. No production deployment authorized by this task.

## Brand sources

Founder reference: https://drive.google.com/drive/folders/1hnU8iqEjnEgUSAJ_MqtaWL7sTQTqWDnH
Official LOGO folder: https://drive.google.com/drive/folders/1frIzN09PkOOFAG7oWfvD_COPbTGVYETa
- `Teviq_Transparent_Black_Text.png` (19MOc5-QLanOIzA3ljg4c9qkR_TqyYW5G): unchanged source bytes, navigation and footer.
- `Teviq_Transparent_White_Text.png` (1LrRHXg2EfXUjbbesWA4XiPxNT2jbh11-): unchanged source bytes for dark surface variant.
- `bot.jpg` (1Xj4wcsLu933P93i0NF_wxYxUVyNpd1kC): inspected against the existing approved transparent `teviq-mascot.webp`; reused that existing 8.52 KB asset with no identity changes.
- Dashboard/reference folder inventories inspected for context; no private customer screenshots or records published.

## Changes

Official wordmarks replace the old text logo, with fixed intrinsic dimensions. Static official mascot replaces generic product illustration icons and the generated customer artwork in the closing CTA. Cream, ink and restrained violet surfaces improve brand consistency and text contrast. A compact approach strip explains knowledge grounding, shared conversations and human control without certification claims. Mobile and tablet hero remain text-first through 1024px; desktop composition is retained.

Pricing, launch restrictions, policies, lead capture, 404 routing, SEO, security headers, widget code, launcher animation and one-second greeting are unchanged. No backend/dashboard/payment configuration edits. Existing dirty work in the original website checkout was left untouched.

## Verification

- `npm run build` passes.
- `node --test tests/*.test.js`: 3/3 pass.
- `npm run test:booking`: passes; no real enquiry sent.
- `npm audit --omit=dev --audit-level=high`: zero vulnerabilities. Installation still reports one pre-existing moderate development finding, outside this visual change.
- Browser widths: 320, 375, 390, 430, 768, 1024, 1440. No horizontal overflow or page errors; logo/mascot loaded. See responsive.json.
- Both currencies, closed pricing FAQs, explicit availability terms, mobile menu/Escape focus, greeting/chat opening and close button checked. No live chat message submitted. See interactions.json.
- Undefined-route UI and existing hosting rewrite tests pass. Local Vite status is not claimed as hosted HTTP 404 verification.
- Independent read-only review found mascot CSS specificity/alignment issues; corrected before final screenshots.

## Founder correction — mascot cutout

The square visible behind the knowledge-section mascot came from the inherited rectangular `box-shadow` on the former icon container. The WebP already has transparent corners. Clearing the shadow on all static `brand-assistant` containers removes the artifact without altering the artwork, geometry, launcher motion or chatbot code. The closing mascot's image-shaped shadow remains unchanged.

Verified at 390px and 1440px: all three static mascot containers have transparent backgrounds, zero borders and no box shadow; images load, with no horizontal overflow or page errors. See `mascot-correction.json`. Before/after screenshot comparison and independent review confirm the cutout. Build and all three routing/pricing regression tests pass. Updated screenshots are in the shared workspace `output/brand-refinement/mascot-cutout-{390,1440}.png` and `knowledge-{390,1440}.png`.

Separate demo correction: widget draft PR https://github.com/codexshivansh/Teviq-Support-AI-Widget/pull/3 changes only the demo title to `Vastra Demo` and navbar to `Vastra`. No widget attribution, connection configuration or runtime changes. Both corrections remain preview-only.

Preview for founder visual approval; do not merge or deploy production until approved.
