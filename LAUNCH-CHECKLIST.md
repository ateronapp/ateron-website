# ateron.in — launch checklist (the yellow boxes)

Everything still marked in yellow on the new website, grouped so we can go
through it one by one. Tick an item (`[x]`) and write the answer next to it
once it's decided. Started 2026-12-10.

## A. Business identity (legally required; Razorpay checks these)

| Done | # | What is needed | Appears on | Suggestion / note | Answer |
|---|---|---|---|---|---|
| [x] | 1 | Legal name of the seller | Terms, Contact, Privacy | Until a company is registered: "Srikanth Jasti, trading as Ateron" | Ateron (owner’s choice 2026-12-20) |
| [x] | 2 | Business address (street, city, state, PIN) | Terms, Contact, Privacy | Must match the Razorpay / PAN address | City only: "Hyderabad, Telangana" — owner chose 2026-12-23; add the full address if Razorpay asks |
| [x] | 3 | City for legal disputes | Terms | Usually your own city | Hyderabad, Telangana |
| [x] | 4 | GST number, or "not registered" | Contact, Pricing, Terms | If not registered, remove the line and show prices without GST | Not mentioned for now — GST line removed |
| [x] | 5 | Phone / WhatsApp number | Contact | Or "email only" | Email only — no phone on the site |
| [x] | 6 | Support hours | Contact | e.g. Mon–Sat, 10 am–6 pm IST | Monday to Friday, 10 am – 6 pm IST |
| [x] | 7 | Reply time we promise | Contact, Terms | Drafted as 2 working days | 2 working days |
| [ ] | 8 | Date the Terms and Refund pages take effect | Terms, Refund | The launch date | Launch day — fill in at go-live |

## B. Plans and prices

**Decided 2026-12-23: the pricing page is HIDDEN at launch** (Ateron free for 90 days). Show it again around the end of January 2027: set `SHOW_PRICING = true` in tools/build-site.js and rebuild — the page, the menu item, the footer link and every "See pricing" link come back together. Decided 2026-12-23: first year of service included; renewal is MANUAL with a reminder (email + in-app before the year ends; never auto-charged) — app/server work needed: send those reminders. INTRODUCTORY 50% OFF for ~3 months after pricing goes live (2026-12-23): regular Solo ₹5,999 · Pro ₹7,999 · Studio ₹13,999 → shown 50% off at ₹2,999 / ₹3,999 / ₹6,999, with an end date (`INTRO_OFFER`, `INTRO_ENDS`); the regular prices must really apply afterwards (festival offers OK) — a fake "was" price is illegal. PLUS launch offer for the first 100 studios — YES: Solo ₹1,999 · Pro ₹2,999 · Studio ₹4,999 one-time; yearly service unchanged; counter once Razorpay is live (`LAUNCH_OFFER` in build-site.js).

| Done | # | What is needed | Note | Answer |
|---|---|---|---|---|
| [x] | 9 | Plan names (Solo / Studio / Studio Plus, or others) | Or only 2 plans at launch | Solo / Pro / Studio at launch; Studio Plus hidden until the owner plans it (2026-12-22) |
| [x] | 10 | Price of each plan (₹) | Discussed lower prices for Indian studios | Solo ₹2,999 · Pro ₹3,999 + ₹1,499/yr · Studio ₹6,999 + ₹2,999/yr (2026-12-23) |
| [x] | 11 | One-time or yearly, per plan | Idea so far: Solo one-time; Studio plans with a yearly renewal | One-time for the app; yearly for the service (cloud backup, phones away). First year of service INCLUDED — owner confirmed 2026-12-23 |
| [x] | 12 | Prices include GST, or plus GST | Depends on item 4 | No GST shown (owner, item 4) |
| [x] | 13 | Computers per plan | Drafted as 1 / 2 / 4 | Solo 1 · Pro 1 · Studio 2 (Main + Companion) · Studio Plus 5 (1 Main + 4 Companions, later) |
| [x] | 14 | Phones per plan | Drafted as 0 / 5 / 15 | Solo 0 · Pro 3 (view only: drives, library, client details) · Studio 10 (full team access) · Studio Plus 20 (later) |
| [x] | 15 | What happens if a yearly plan isn't renewed | Suggested: the app keeps working; cloud backup and phone access away from the studio stop | App keeps working in the studio incl. Companion + phones on Wi-Fi; only cloud backup and away-from-studio phones stop |

### Plan details decided 2026-12-22 (owner)

| | Solo | Pro | Studio | Studio Plus (hidden, later) |
|---|---|---|---|---|
| Computers | 1 Main | 1 Main | 2 (Main + Companion) | 5 (Main + 4 Companions) |
| Phones (AMC) | 0 | 3, view only | 10, full | 20 |
| Team access | no | no | full | full |
| Cloud backup | no (local backups only) | yes | yes | yes |
| Client workflow | no | no | yes | yes |

**App work needed before launch (Windows AND Mac, plus the phone app):** today every paid licence unlocks everything. Must add per-plan gating for client workflow, cloud backup, team access, Companion, phone count limit (3/10/20) and Pro's view-only phones; licence server plans.js needs the plan ids, maxDevices and prices; Studio Plus needs a real test of 1 Main + 4 Companions.

**Payment model decided 2026-12-23 (owner):** one-time payment for the app + yearly payment for the online service. Service = cloud backup and phones away from the studio. Without the service the app keeps working fully in the studio: local backups, workflow, phones on the studio Wi-Fi, and the **Companion syncing over the studio Wi-Fi** (owner decision; today the Companion syncs through the cloud, so this is new app work on Windows AND Mac).

## C. Waiting on something (not on information)

| Done | # | Item | Waiting for |
|---|---|---|---|
| [ ] | 16 | Buy buttons | Razorpay account approval |
| [ ] | 17 | Mac download button | Uploading the signed Mac installer (with the Mac session) |
| [ ] | 18 | App Store / Google Play links | App Store DONE 2026-12-20 ("Ateron Client", id6844452218, on Download page); Google Play still waiting |
| [x] | 19 | Mac screenshots | Done 2026-12-10 (Mac session, commit 6997c30); Windows/Mac switch live on the launch site |

## D. AMC — Ateron Mobile Client (the phone app) page

| Done | # | What is needed | Answer |
|---|---|---|---|
| [x] | 20 | Name on the stores: "Ateron Mobile Client", "AMC", or just "Ateron" | Ateron Client (same as App Store) |
| [x] | 21 | Who it's for: assistants, editors, the owner on the go? | Everyone in the studio |
| [x] | 22 | Free for everyone, or only with Studio plans? | Free download; connects on Studio / Studio Plus plans (and the trial) |
| [x] | 23 | Main things it does (Claude drafts from the app, owner confirms) | 8 features drafted from the app (Windows session) — owner to confirm on /phone-app/ |
| [x] | 24 | Phone screenshots (same made-up studio) | Done 2026-12-21: 5 shots from the Mac session (b5fdc03) on /phone-app/ |
| [x] | 25 | Minimum iPhone and Android versions (Claude finds these) | iOS 15 or later; Android 7.0 or later (minSdk 24) |

## F. Email (support@ateron.in) — owner will do later

- [x] Forwarding to Gmail works (checked 2026-12-10; testing from the same Gmail hides the copy — use another address to test)
- [x] Add the DKIM signature in Hostinger (Emails → ateron.in → DNS / Email authentication → Fix). Without it, replies from support@ may land in Spam. Claude can verify it once added — DONE: DKIM, SPF and DMARC confirmed live 2026-12-21
- [ ] Gmail "Send mail as" support@ateron.in via smtp.hostinger.com, port 465, SSL, untick "Treat as an alias"; choose "Reply from the same address the message was sent to"
- [ ] Every few months: clear old mail in Hostinger webmail (the forwarded originals stay there and the mailbox has a size limit)

## E. Later (not now)

- [ ] A **Products** menu for other Ateron products (e.g. SmartAlbum, Cloud Selection Platform)
- [ ] **"Ateron for all"**, the long-term vision page
- [ ] Decide the background: **white** or **cream** (sample: `tools/white-preview-sample.html`)
- [ ] Final review, then **"take off the curtain"** (make it live)

Goal: **100 users within 3 months of public release.**
