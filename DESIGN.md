# ateron.in — design guide and how to work on the site

This is the reference for building and changing ateron.in. Every rule here
was decided with the owner (Srikanth) between 2026-12-07 and 2026-12-10; keep
new pages consistent with it.

## Branches: the "curtain"

- `master` = the **live** site (GitHub Pages serves it at https://ateron.in).
- `launch` = the new site, built **behind the curtain**. Nothing here is
  public until the owner says "take off the curtain"; then `launch` is merged
  into `master`.
- Never commit launch work to `master` directly.

## How the pages are made

- **Edit `tools/build-site.js`, not the generated `index.html` files.** It
  holds every page's content, the shared top bar, menu and footer, and the
  facts used on several pages (versions, download links, trial length,
  refund days, email).
- Rebuild: `node tools/build-site.js` (from the repo root). Commit the
  builder and the generated pages together.
- Placeholders the owner still has to give are wrapped in `fill('…')` and
  show as dashed yellow boxes. Search the builder for `fill(` before launch;
  there must be none left.
- Preview locally: serve the repo folder with any static server
  (e.g. `npx serve .`) and open it; absolute links like `/pricing/` need a
  server, not a double-clicked file.
- The privacy policy's text lives in `tools/privacy-body.html` (the
  published policy, moved into the new layout unchanged).

## Look and feel (decided)

| Topic | Decision | Why |
|---|---|---|
| Overall | Calm, professional, "a real software company" | Owner: "professional, attractive, decent — like Apple's quality, not Apple's look" |
| Not allowed | Copying Apple (SF font, centred giant headlines with a grey second line, black pill buttons, Mac traffic-light windows, iPhone Dynamic Island) | Rejected as a "cheap trick" Mac users would spot |
| Not allowed | AI-template tells: glowing purple "glass", serif headline with one italic coloured word, small all-caps labels above every heading, rows of identical icon cards, long dash-filled sentences | Rejected as looking AI-made |
| Font | **Geist** for everything (Google Fonts), system fallbacks | Owner picked option A of four (Geist / Instrument Sans / Schibsted Grotesk / Fraunces) |
| Brand colour | **Ateron blue `#0A64F6`**, hover `#0049D6`, cyan `#01B9FC` — sampled from the logo | Must match the logo, not an invented colour |
| Logo | The real logo (`assets/img/logo-mark-*.png`): the blue "A" on its **dark navy tile**, like the app icon. Made from the app's `Images/SplashLogo.png` | On a light page the logo's white dots disappear without the tile |
| Top bar | **Solid**, never see-through | A see-through bar let the blue panel swallow the blue logo |
| Tagline | "Apex. Index. Access." (from the logo), in the footer | — |
| Background | Currently warm cream `#FBF9F6` + sand sections. **A white version is being considered** (`tools/white-preview-sample.html`: white `#FFFFFF`, cool grey sections `#F4F6F9`) — owner to decide | Blue reads crisper on white |
| Dark band | The app's navy `#0A1020` (privacy section) | Matches the app and logo |
| Layout | Left-aligned headings; sections vary (big screenshot / plain list / side-by-side / fact table) | Avoids the repeated-template feel |

## Pictures

- **Only real screenshots of the real app** — never drawn mock-ups (the
  owner spotted that drawings didn't match the app).
- Screenshots use the made-up "Lumen Frames Studio" sample data, never a real
  studio. Windows: taken from a Debug build in demo mode — see the Windows
  repo `docs/APP_SHELL_UX.md` → "Demo mode for website screenshots".
- Files: `assets/img/app-<screen>.png` (Windows) and `mac-<screen>.png`
  (Mac). When a `mac-` file exists, the site automatically shows a
  **Windows / Mac** switch on that picture (Mac visitors see Mac first).
- Shown **smaller** than full width (max 760 px), so pictures support the text
  instead of dominating. **No hover zoom**: the owner removed it on 2026-12-10
  (it covered the Windows/Mac switch).
- Mac screenshots: done 2026-12-10 (Mac demo mode, same sample studio). Still needed: phone-app screenshots.

## Pages

Home, Features, Pricing, Download (with the Windows "More info → Run
anyway" help), FAQ, Contact, Terms of Sale, Refunds (full refund within 7
days), Privacy, 404, plus `robots.txt` and `sitemap.xml`. Share picture for
WhatsApp/social: `assets/img/og-image.png`.

## Roadmap for the site

1. Fill the yellow placeholders (legal name, address, GST, phone, prices,
   plans, one-time vs yearly…), one by one.
2. Add the **AMC — Ateron Mobile Client** (phone app) page/section.
3. Later: a **Products** menu for related Ateron products, then the
   long-term **"Ateron for all"** page.
4. Razorpay buy buttons; store links; Mac download.
5. "Take off the curtain": merge `launch` → `master`.

Owner's goal: **100 users within 3 months of public release.**
