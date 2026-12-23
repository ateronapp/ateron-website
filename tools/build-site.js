// Builds every page of ateron.in from this one file, so the header, menu and
// footer stay identical everywhere. Run from the repo root:
//   node tools/build-site.js
// Edit the content HERE, not in the generated index.html files.
// Anything wrapped in fill('…') is a placeholder the owner still has to give
// (shown as a dashed yellow box) — search this file for "fill(" before launch.
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

// ─── Facts used on several pages (one place to change them) ────────────────
const SITE = 'https://ateron.in';
const EMAIL = 'support@ateron.in';
const WIN_VERSION = '1.5.0.8';
const WIN_URL = `https://ateron-licensing.web.app/updates/windows/AteronSetup-${WIN_VERSION}.exe`;
const WIN_SIZE = '77 MB';
const MAC_VERSION = '1.5.0';
const MAC_URL = `https://ateron-licensing.web.app/updates/mac/AteronBeta-${MAC_VERSION}.dmg`;
// Phone app (AMC). Set ANDROID_URL once it is on Google Play.
const IOS_URL = 'https://apps.apple.com/app/id6844452218'; // "Ateron Client", live since 2026-12-19
const ANDROID_URL = '';
const MAC_READY = false; // set true once the signed DMG is uploaded to Hosting
const TRIAL_DAYS = 90;
const REFUND_DAYS = 7;

// Owner 2026-12-23: Ateron is free for 90 days at launch; the pricing page and
// every link to it stay hidden until about the end of January. Set true to show.
const SHOW_PRICING = false;
// Prices and offers (owner 2026-12-22/23). Only ONE offer shows at a time, in
// this order: 'launch' (first 100 studios) → 'intro' (50% off for ~3 months) →
// 'regular' (festival offers later). The regular price must really be charged
// after the offers end — a never-charged "was" price is illegal in India.
const OFFER_STAGE = 'launch';
const INTRO_ENDS = () => fill('[end date, about 3 months after pricing goes live]');
const PRICES = {
  solo:   { regular: '₹5,999',  intro: '₹2,999', launch: '₹1,999', yearly: '' },
  pro:    { regular: '₹7,999',  intro: '₹3,999', launch: '₹2,999', yearly: '₹1,499' },
  studio: { regular: '₹13,999', intro: '₹6,999', launch: '₹4,999', yearly: '₹2,999' },
};
const PRICING_LINK = (text) => SHOW_PRICING ? `<a href="/pricing/">${text}</a>` : '';

const fill = (t) => `<mark class="fill">${t}</mark>`;
const LEGAL = 'Ateron';
const ADDRESS = 'Hyderabad, Telangana'; // owner chose city only (2026-12-23); add full address if Razorpay asks
const HOURS = 'Monday to Friday, 10 am – 6 pm IST';
const REPLY = '2 working days';
const EFFECTIVE = fill('[launch day — filled in when the site goes live]');

// ─── Icons (inline SVG, stroke style) ──────────────────────────────────────
const I = {
  drive: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 14h.01M11 14h6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  flow: '<path d="M4 6h10M4 12h16M4 18h7"/><circle cx="18" cy="6" r="2"/><circle cx="15" cy="18" r="2"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  log: '<path d="M8 4h11v16H8zM5 8h3M5 12h3M5 16h3M11 9h5M11 13h5"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z"/><rect x="10" y="12.5" width="4.5" height="4" rx="1"/><path d="M11 12.5v-1a1.25 1.25 0 0 1 2.5 0v1"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/>',
  pair: '<rect x="2.5" y="5" width="12" height="9" rx="1.5"/><path d="M6 18h5M8.5 14v4"/><rect x="16.5" y="8" width="5" height="10" rx="1.5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  wifi: '<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01"/>',
  download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 19.5h14"/>',
  windows: '<path d="M3 5.5 10.5 4.5v7H3zM12 4.3 21 3v8.5h-9zM3 12.5h7.5v7L3 18.5zM12 12.5h9V21l-9-1.3z"/>',
  apple: '<path d="M16.5 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8C7 7.4 5.6 8.3 4.8 9.7c-1.7 2.9-.4 7.2 1.2 9.5.8 1.1 1.7 2.4 2.9 2.4 1.2 0 1.6-.8 3-.8s1.8.8 3 .8c1.3 0 2.1-1.2 2.8-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.5-.9-2.5-4zM14.3 5.8c.6-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.1 1.8-1 2.9 1.1.1 2.2-.6 2.8-1.4z"/>',
};
const icon = (k) => `<span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24">${I[k]}</svg></span>`;

// ─── Shell: head, top bar, footer ──────────────────────────────────────────
const NAV = [
  ['/features/', 'Features'], ['/phone-app/', 'Phone app'], ...(SHOW_PRICING ? [['/pricing/', 'Pricing']] : []), ['/download/', 'Download'], ['/faq/', 'FAQ'], ['/contact/', 'Contact'],
];
const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%237B6CF0'/%3E%3Cstop offset='1' stop-color='%234A3BC4'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='32' height='32' rx='8' fill='url(%23g)'/%3E%3Ctext x='16' y='22' font-family='Arial' font-weight='700' font-size='17' fill='white' text-anchor='middle'%3EA%3C/text%3E%3C/svg%3E";

function shell({ route, title, description, body, extraHead = '', noindex = false }) {
  const url = SITE + route;
  const links = NAV.map(([href, label]) => `<a href="${href}"${href === route ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta name="theme-color" content="#FBF9F6">
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png?v=2">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png?v=2">
<meta property="og:image" content="${SITE}/assets/img/og-image.png?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=4">
${extraHead}</head>
<body>
<header class="topbar">
  <nav class="nav wrap-wide" aria-label="Main">
    <a class="brand" href="/"><img class="brand-mark" src="/assets/img/logo-mark-96.png?v=2" width="38" height="38" alt="">Ateron</a>
    <div class="nav-links">${links}</div>
    <div style="display:flex; gap:14px; align-items:center;">
      <a class="btn btn-primary btn-sm" href="/download/">Try free</a>
      <details class="nav-menu"><summary>Menu</summary><div class="nav-drop">${links}</div></details>
    </div>
  </nav>
</header>
<main>
${body.replace(/<span class="eyebrow"[^>]*>[\s\S]*?<\/span>/g, '')}
</main>
<script>
  (function(){
    var root = document.documentElement, os = 'win';
    try { os = localStorage.getItem('ateron-os') || (/Mac/.test(navigator.platform || navigator.userAgent) ? 'mac' : 'win'); } catch (e) {}
    function set(v){ os = v; root.setAttribute('data-os', v);
      document.querySelectorAll('.os-switch button').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-os') === v)); });
      try { localStorage.setItem('ateron-os', v); } catch (e) {} }
    document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('.os-switch button'); if (b) set(b.getAttribute('data-os')); });
    set(os);
  })();
</script>
<footer class="site">
  <div class="wrap-wide">
    <div class="cols">
      <div>
        <a class="brand" href="/"><img class="brand-mark" src="/assets/img/logo-mark-96.png?v=2" width="38" height="38" alt="">Ateron</a>
        <p style="margin:12px 0 0; max-width:34ch">The drive catalogue and client tracker for photographers and videographers.</p>
        <p class="tagline">Apex. Index. Access.</p>
      </div>
      <div><h4>Product</h4><a href="/features/">Features</a>${PRICING_LINK('Pricing')}<a href="/download/">Download</a><a href="/faq/">FAQ</a></div>
      <div><h4>Company</h4><a href="/contact/">Contact</a><a href="mailto:${EMAIL}">${EMAIL}</a></div>
      <div><h4>Legal</h4><a href="/terms/">Terms of Sale</a><a href="/refund/">Refunds</a><a href="/privacy/">Privacy Policy</a></div>
    </div>
    <div class="fine"><span>Copyright © 2026 Ateron. All rights reserved.</span><span>Made in India</span></div>
  </div>
</footer>
</body>
</html>
`;
}

function write(route, html) {
  const dir = route === '/' ? ROOT : path.join(ROOT, route);
  const file = route.endsWith('.html') ? path.join(ROOT, route) : path.join(dir, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

// ─── Shared pieces ─────────────────────────────────────────────────────────
const FEATURES = [
  ['drive', 'Every drive, catalogued', 'Plug a drive in and Ateron reads its folders, sizes and file counts automatically. It never opens or copies your photos and videos.'],
  ['search', 'Find any shoot in seconds', 'Search every folder on every drive at once, including drives sitting unplugged on the shelf.'],
  ['flow', 'Track every client', 'Selection link, HDD copy, edits, videos, album and delivery. See where each project stands at a glance.'],
  ['phone', 'Your team, on their phones', 'Assistants and editors update a project’s progress from the Ateron Client phone app, in the studio or on location.'],
  ['log', 'Know who changed what', 'The Team Log records every change your team makes: who, what, which client and when.'],
  ['pair', 'A second studio computer', 'The Studio plan adds a Companion computer that shows the same clients and drives as your main one.'],
  ['cloud', 'Encrypted cloud backup', 'Ateron’s records are backed up online, locked with your studio’s own recovery code. Nobody else can read them, including us.'],
  ['lock', 'Private by design', 'An app passcode keeps staff out of settings, and everything shared between your devices is encrypted.'],
];
const featureCards = (list) => list.map(([k, h, p]) => `<div class="card">${icon(k)}<h3>${h}</h3><p>${p}</p></div>`).join('');
const STAGES = ['Selection Link', 'HDD Copy', 'Edited Photos', 'Cinematic Video', 'Traditional Video', 'Album Design', 'Delivered'];
const ctaBand = (h = 'Try Ateron free for ' + TRIAL_DAYS + ' days.', p = 'Every feature, no card needed. If you buy and change your mind, you get a full refund within ' + REFUND_DAYS + ' days.') => `
  <section class="cta"><div class="wrap-wide">
    <div><h2>${h}</h2><p>${p}</p></div>
    <div class="row"><a class="btn btn-primary" href="/download/">Download free</a>${SHOW_PRICING ? '<a class="btn btn-ghost" href="/pricing/">See pricing</a>' : '<a class="btn btn-ghost" href="/features/">See features</a>'}</div>
  </div></section>`;

const FAQS = [
  ['Does Ateron upload my photos or videos?', `<p>No. Ateron only reads folder names, sizes and file counts so it can catalogue your drives. Your photos and videos never leave your drives.</p>`],
  ['Do I need the internet?', `<p>Not for everyday use — the catalogue, search and client tracking all work offline. Ateron checks your licence online every few days (it keeps working for 30 days without a connection), and the internet is needed for cloud backup and for the phone app when your team is away from the studio.</p>`],
  ['Is my studio’s data safe?', `<p>Yes. Traffic between your computers and phones is encrypted, and the copy your phones read from the cloud and your cloud backups are encrypted on your own computer with keys only your devices hold — neither we nor Google can read them. See our <a href="/privacy/">Privacy Policy</a>.</p>`],
  [`What happens after the ${TRIAL_DAYS}-day trial?`, `<p>If you don’t buy, Ateron switches to read-only: you can still look up every drive and client, but not change anything. Nothing is deleted. Buy any time to unlock it again.</p>`],
  ['Which computers does it run on?', `<p>Windows 10 or 11 (64-bit), and Macs with macOS 14 Sonoma or later. The <a href="/phone-app/">Ateron Client</a> phone app is for iPhone (iOS 15 or later) and Android (7.0 or later).</p>`],
  ['Windows shows “Windows protected your PC”. Is it safe?', `<p>Yes. Windows shows this for new apps it hasn’t seen many times yet. Click <strong>More info</strong>, then <strong>Run anyway</strong>. The <a href="/download/#windows-help">download page</a> shows exactly what to click.</p>`],
  ['Can my staff use it?', `<p>Yes. On the Studio plan your team (up to 10 people) installs the <a href="/phone-app/">Ateron Client</a> phone app and pairs it with your main computer using a one-time code you show them. You can remove a phone at any time.</p>`],
  ['I’m getting a new computer. What do I do?', `<p>Install Ateron on the new computer and log in with the email you bought it with. If you use cloud backup, Ateron offers to bring all your data back — you’ll need your recovery code, or confirm by email if email recovery is on.</p>`],
  ['Can I get a refund?', `<p>Yes — a full refund within ${REFUND_DAYS} days of buying, no questions asked. See our <a href="/refund/">Refund Policy</a>.</p>`],
  ['How do I pay?', `<p>Securely through Razorpay with UPI, cards, net banking or wallets. Your licence arrives by email within minutes.</p>`],
];
const faqList = (items) => `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary>${a}</details>`).join('')}</div>`;

// ─── Product pictures: REAL screenshots of the Windows app ────────────────
// Taken from a Debug build in demo mode (Services/DemoMode.cs) with the
// made-up "Lumen Frames Studio" sample data (Ateron.Tests/DemoDataSeeder.cs).
// To retake: rebuild the sample data, run the app with ATERON_DEMO_DIR, capture.
// Each picture: the Windows screenshot (assets/img/app-<name>.png) and, when
// it exists, the Mac one (assets/img/mac-<name>.png) behind a Windows/Mac switch.
// Shown smaller; it enlarges a little on hover (or tap on a phone).
const IMG_DIR = path.join(ROOT, 'assets', 'img');
const hasMac = (name) => fs.existsSync(path.join(IMG_DIR, `mac-${name}.png`));
const SHOT = (file, alt, eager = false) => {
  const name = file.replace(/^app-/, '').replace(/\.png$/, '');
  const lazy = eager ? '' : ' loading="lazy"';
  const win = `<img class="os-win" src="/assets/img/app-${name}.png" width="1422" height="1040" alt="${alt} — Windows"${lazy} decoding="async">`;
  if (!hasMac(name)) return `<figure class="appshot">${win}</figure>`;
  const mac = `<img class="os-mac" src="/assets/img/mac-${name}.png" alt="${alt} — Mac"${lazy} decoding="async">`;
  return `<figure class="appshot"><div class="os-switch" role="group" aria-label="Show the app on"><button type="button" data-os="win">Windows</button><button type="button" data-os="mac">Mac</button></div>${win}${mac}</figure>`;
};
const OVERVIEW = SHOT('app-overview.png', 'Ateron on Windows: the Overview screen with drive totals, drive status and recent activity (sample studio data)', true);
const LIBRARY = SHOT('app-library.png', 'Ateron Library: every folder on every drive, with drive, file count, size and date (sample data)');
const CLIENTS = SHOT('app-workflow.png', 'Ateron Clients, Workflow tab: each client\u2019s stages and progress (sample data)');
const TEAMLOG = SHOT('app-teamlog.png', 'Ateron Team Log: who changed which client\u2019s stage, from what to what, and when (sample data)');
const DRIVES = SHOT('app-drives.png', 'Ateron Drives: every drive with space used, shoots and when it was last connected (sample data)');

// ─── Home ──────────────────────────────────────────────────────────────────
const homeStyle = `<style>
  .hero{ padding:88px 0 0; position:relative; }
  .hero::after{ content:''; position:absolute; left:0; right:0; bottom:0; height:46%; background:var(--paper-2); z-index:-1; }
  .hero .top{ display:grid; grid-template-columns:1.25fr 1fr; gap:56px; align-items:end; }
  .hero h1{ font-size:clamp(48px, 7vw, 88px); font-weight:600; line-height:0.98; letter-spacing:-0.05em; margin:0; }
  .hero .sub{ font-size:20px; line-height:1.55; color:var(--ink-3); margin:0 0 28px; }
  .hero .row{ display:flex; gap:12px; flex-wrap:wrap; }
  .hero .note{ margin-top:16px; font-size:14px; color:var(--ink-3); }
  .hero .shot{ margin-top:64px; }
  .hero-fade{ height:88px; }
  @media (max-width: 900px){ .hero .top{ grid-template-columns:1fr; gap:24px; } }
  .split{ display:grid; grid-template-columns:1fr 1fr; gap:64px; align-items:center; }
  .split h2{ font-size:clamp(32px, 4.2vw, 50px); line-height:1.08; margin:0 0 18px; }
  .split p{ font-size:19px; color:var(--ink-3); margin:0 0 14px; }
  .ticks{ list-style:none; padding:0; margin:22px 0 0; display:grid; gap:12px; }
  .ticks li{ padding-left:30px; position:relative; color:var(--ink-2); font-size:17px; }
  .ticks li::before{ content:''; position:absolute; left:2px; top:5px; width:9px; height:5px; border-left:2px solid var(--accent); border-bottom:2px solid var(--accent); transform:rotate(-45deg); }
  .section.dark .ticks li{ color:#D3DAE8; }
  .section.dark .ticks li::before{ border-color:var(--amber); }
  .steps{ display:grid; grid-template-columns:repeat(3, 1fr); gap:20px; counter-reset:s; }
  .steps .card{ counter-increment:s; background:none; border:none; border-top:1px solid var(--line); border-radius:0; padding:22px 0 0; }
  .steps .card::before{ content:counter(s); display:inline-flex; align-items:center; justify-content:center; width:30px; height:30px; border-radius:50%; background:var(--ink); color:#fff; font-size:14px; font-weight:600; }
  .stages{ display:flex; flex-wrap:wrap; gap:8px; counter-reset:st; }
  .stage{ counter-increment:st; padding:10px 16px 10px 12px; border-radius:10px; background:var(--card); font-size:15px; font-weight:600; color:var(--ink-2); box-shadow:0 0 0 1px var(--line) inset; display:flex; gap:8px; align-items:center; }
  .stage::before{ content:counter(st); width:22px; height:22px; border-radius:6px; background:var(--paper-2); color:var(--ink-3); font-size:12px; display:flex; align-items:center; justify-content:center; }
  .stage.done{ color:var(--ok); }
  .stage.done::before{ content:'✓'; background:#E1F1E7; color:var(--ok); }
  .stage.now{ color:#fff; background:var(--accent); box-shadow:none; }
  .stage.now::before{ background:rgba(255,255,255,0.2); color:#fff; }
  .split:has(.wide-shot){ grid-template-columns:0.8fr 1.4fr; gap:48px; }
  .flist{ list-style:none; margin:0; padding:0; display:grid; grid-template-columns:1fr 1fr; column-gap:56px; }
  .flist li{ display:grid; grid-template-columns:minmax(190px, 0.8fr) 1.4fr; gap:20px; padding:20px 0; border-top:1px solid var(--line); }
  .flist b{ font-weight:600; color:var(--ink); }
  .flist span{ color:var(--ink-3); font-size:15.5px; }
  .facts{ margin:0; display:grid; gap:0; border-top:1px solid #24304A; }
  .facts div{ display:flex; justify-content:space-between; gap:20px; padding:20px 0; border-bottom:1px solid #24304A; }
  .facts dt{ color:#9DAAC2; }
  .facts dd{ margin:0; color:#F4F7FC; font-weight:600; text-align:right; }
  @media (max-width: 900px){ .split{ grid-template-columns:1fr; gap:40px; } .steps{ grid-template-columns:1fr; } .hero{ padding-top:64px; } .flist{ grid-template-columns:1fr; } .flist li{ grid-template-columns:1fr; gap:4px; } }
</style>`;

write('/', shell({
  route: '/',
  title: 'Ateron — every drive and every client, in one place',
  description: `Ateron catalogues every hard drive and tracks every client project for photographers and videographers. Windows and Mac. Try it free for ${TRIAL_DAYS} days.`,
  extraHead: homeStyle,
  body: `
  <section class="hero">
    <div class="wrap">
      <span class="eyebrow">For photographers and videographers</span>
      <div class="top">
        <h1>Every drive.<br>Every client.</h1>
        <div>
          <p class="sub">Ateron keeps a catalogue of every hard drive you own and tracks every client’s project. You always know which drive a shoot is on and what’s left to deliver.</p>
          <div class="row"><a class="btn btn-primary" href="/download/">Download free</a>${SHOW_PRICING ? '<a class="btn btn-ghost" href="/pricing/">See pricing</a>' : '<a class="btn btn-ghost" href="/features/">See features</a>'}</div>
          <div class="note">${TRIAL_DAYS}-day free trial · Windows and Mac · no card needed</div>
        </div>
      </div>
    </div>
    <div class="shot wrap-wide">${OVERVIEW}</div>
    <div class="hero-fade"></div>
  </section>

  <section class="section alt" id="features">
    <div class="wrap-wide">
      <div class="section-head"><h2>What Ateron does</h2><p>No more plugging in drive after drive to find last year’s wedding, or messaging the team to ask where an album stands.</p></div>
      <ul class="flist">${FEATURES.map(([, h, p]) => `<li><b>${h}</b><span>${p}</span></li>`).join('')}</ul>
      <p style="margin:36px 0 0"><a class="more" href="/features/">Explore all features</a></p>
    </div>
  </section>

  <section class="section">
    <div class="wrap-wide">
      <div class="section-head"><span class="eyebrow">Library</span><h2>Find any shoot in seconds, even on unplugged drives.</h2><p>Type a client’s name and Ateron lists every folder that matches, on every drive, and tells you which drive to take off the shelf.</p></div>
      <div class="shot">${LIBRARY}</div>
    </div>
  </section>

  <section class="section alt">
    <div class="wrap-wide">
      <div class="section-head"><span class="eyebrow">Clients</span><h2>From the first shoot to the final album.</h2><p>Photos, cinematic and traditional video, album. See each client’s progress stage by stage, and the whole studio at a glance.</p></div>
      <div class="stages" aria-label="Example stages of a client project">${STAGES.map((s, i) => `<span class="stage ${i < 3 ? 'done' : i === 3 ? 'now' : ''}">${s}</span>`).join('')}</div>
      <div class="shot" style="margin-top:48px">${CLIENTS}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap-wide split">
      <div>
        <span class="eyebrow">Team Log</span>
        <h2>Your team updates progress from their phones.</h2>
        <p>Assistants and editors use the Ateron Client phone app to record what they\u2019ve done, on the studio Wi-Fi or on location. Every change shows up in the Team Log on your computer, with who did it and when.</p>
        <ul class="ticks"><li>Pairs with a one-time code shown on your computer</li><li>Works on the studio Wi-Fi and away from it</li><li>Remove a phone any time and it loses access at once</li></ul>
      </div>
      <div class="wide-shot">${TEAMLOG}</div>
    </div>
  </section>

  <section class="section dark">
    <div class="wrap-wide split">
      <div>
        <span class="eyebrow">Privacy</span>
        <h2>Your work stays yours.</h2>
        <p>Ateron reads folder names and sizes to build its catalogue. Your photos and videos never leave your drives.</p>
        <ul class="ticks">
          <li>Everything shared between your computers and phones is encrypted</li>
          <li>Cloud backups are locked with your own recovery code. We can\u2019t read them either</li>
          <li>An app passcode or Windows Hello keeps settings away from staff</li>
        </ul>
        <p style="margin-top:26px"><a class="more" href="/privacy/" style="color:var(--amber)">Read our Privacy Policy</a></p>
      </div>
      <dl class="facts">
        <div><dt>Your photos and videos</dt><dd>Never uploaded, never opened</dd></div>
        <div><dt>Between your devices</dt><dd>Encrypted</dd></div>
        <div><dt>Cloud backup</dt><dd>Locked with your recovery code</dd></div>
        <div><dt>Without internet</dt><dd>Everyday work carries on</dd></div>
      </dl>
    </div>
  </section>

  <section class="section">
    <div class="wrap-wide">
      <div class="section-head"><span class="eyebrow">Getting started</span><h2>Up and running in five minutes.</h2></div>
      <div class="steps">
        <div class="card"><h3>Install and plug in</h3><p>Install Ateron and connect your drives. Each one is catalogued automatically: folders, sizes and file counts.</p></div>
        <div class="card"><h3>Add your clients</h3><p>Your shoot folders become client cards. Mark each stage as you go: selection, HDD copy, edits, videos, album, delivery.</p></div>
        <div class="card"><h3>Bring in your team</h3><p>Your team pairs the Ateron Client phone app and updates progress from anywhere. You see every change.</p></div>
      </div>
    </div>
  </section>

  <section class="section alt">
    <div class="wrap-wide">
      <div class="section-head"><span class="eyebrow">Questions</span><h2>Good to know.</h2></div>
      ${faqList(FAQS.slice(0, 5))}
      <p style="margin:32px 0 0"><a class="more" href="/faq/">All questions</a></p>
    </div>
  </section>
${ctaBand()}`,
}));

// ─── Features ──────────────────────────────────────────────────────────────
const MORE = [
  ['bell', 'Drive alerts', 'A heads-up when a drive is nearly full or hasn’t been connected for a while.'],
  ['eye', 'Read-only safety net', 'If your plan ends, nothing is deleted — you can still look everything up.'],
  ['download', 'Updates itself', 'New versions install quietly. Every download is checked before it runs.'],
  ['wifi', 'Built for real studios', 'Works offline, plays nicely with Safe Eject, keeps up with renamed folders and swapped drives.'],
];
write('/features/', shell({
  route: '/features/',
  title: 'Features — Ateron',
  description: 'Drive catalogue, search across unplugged drives, client workflow tracking, a phone app for your team, Team Log, encrypted cloud backup.',
  body: `
  <header class="page-head wrap"><span class="eyebrow">Features</span><h1>Everything a busy studio needs.</h1><p>Built for photographers and videographers with more drives than shelves and more clients than hours.</p></header>
  <section class="section" style="padding-top:0"><div class="wrap-wide"><div class="shot">${DRIVES}</div></div></section>
  <section class="section alt"><div class="wrap-wide">
    <div class="section-head"><h2>Drives and library.</h2></div>
    <div class="grid-3">${featureCards([FEATURES[0], FEATURES[1], MORE[0]])}</div>
  </div></section>
  <section class="section"><div class="wrap-wide">
    <div class="section-head"><h2>Clients and team.</h2></div>
    <div class="grid-4">${featureCards([FEATURES[2], FEATURES[3], FEATURES[4], FEATURES[5]])}</div>
  </div></section>
  <section class="section alt"><div class="wrap-wide">
    <div class="section-head"><h2>Safe and private.</h2></div>
    <div class="grid-4">${featureCards([FEATURES[6], FEATURES[7], MORE[1], MORE[2]])}</div>
  </div></section>
${ctaBand()}`,
}));


// ─── Phone app (AMC = Ateron Client) ───────────────────────────────────────
// Owner's answers 2026-12-21 (checklist D, relayed by the Windows session):
// name "Ateron Client", for everyone in the studio, comes with Studio plans,
// iOS 15+ / Android 7.0+ (minSdk 24). Features drafted from the app's screens;
// owner confirms on the preview. Phone screenshots: any assets/img/phone-*.png
// (from the app's demo mode, same sample studio) show automatically.
const PHONE_FEATURES = [
  ['drive', 'Drives at a glance', 'Every drive’s free space, a warning when one is nearly full, and what’s on each drive.'],
  ['search', 'Find any shoot fast', 'Search the whole library from your phone, including drives that are unplugged.'],
  ['flow', 'Client work, updated from anywhere', 'See where each client stands (editing, album, delivery and so on), change it and add a note. Every update goes into the Team Log with your name.'],
  ['bell', '“What’s pending?” in one tap', 'Filter clients by stage, for example every album still waiting for approval.'],
  ['wifi', 'In the studio and away', 'Works on the studio Wi-Fi, and through the secure cloud copy when you’re out or the main computer is off.'],
  ['log', 'Your name on your work', 'Each person has a profile with their name, role and photo, so everyone knows who did what.'],
  ['lock', 'Private and locked', 'Everything is encrypted, and the app locks with a passcode, Face ID or fingerprint.'],
  ['eye', 'Try it before you connect', 'Demo mode opens a sample studio, so anyone can look around first.'],
];
const PHONE_ORDER = {
  home: ['Home: drives, clients, total size and quick access', 0],
  drives: ['Drives: free space on each drive, with a nearly-full warning', 1],
  library: ['Library: every shoot on every drive, searchable', 2],
  workflow: ['A client’s progress: folders, delivery and production stages', 3],
  filters: ['Filters: every client at a chosen stage', 4],
};
const phoneShots = fs.readdirSync(IMG_DIR).filter((n) => /^phone-.+\.png$/.test(n))
  .map((n) => { const [alt, i] = PHONE_ORDER[n.slice(6, -4)] || ['Ateron Client', 99]; return { n, alt, i }; })
  .sort((a, b) => a.i - b.i || a.n.localeCompare(b.n));
const phoneStyle = `<style>
  .pshots{ display:flex; gap:22px; overflow-x:auto; padding:4px 2px 18px; }
  .pshots img{ width:230px; height:auto; flex:0 0 auto; border-radius:28px; box-shadow:0 24px 50px -24px rgba(0,0,0,0.45); }
  .facts{ display:grid; grid-template-columns:repeat(3,1fr); gap:20px; }
  .facts .card h3{ margin-top:0; }
  .store{ display:flex; gap:12px; flex-wrap:wrap; }
  @media (max-width: 800px){ .facts{ grid-template-columns:1fr; } }
</style>`;
const storeButtons = () => `<div class="store">
        <a class="btn btn-primary" href="${IOS_URL}" target="_blank" rel="noopener">Download on the App Store</a>
        ${ANDROID_URL ? `<a class="btn btn-primary" href="${ANDROID_URL}" target="_blank" rel="noopener">Get it on Google Play</a>` : '<a class="btn btn-primary" href="#" aria-disabled="true">Google Play — coming soon</a>'}
      </div>`;
write('/phone-app/', shell({
  route: '/phone-app/',
  title: 'Ateron Client — the phone app for your studio team',
  description: 'Ateron Client lets everyone in your studio check drives, find shoots and update client work from their phone. iPhone and Android; comes with the Pro and Studio plans.',
  extraHead: phoneStyle,
  body: `
  <header class="page-head wrap"><span class="eyebrow">Phone app</span><h1>Ateron Client. Your studio, in everyone’s pocket.</h1><p>For everyone in the studio: the owner, assistants and editors. Check drives, find a shoot and update a client’s progress from your phone, in the studio or on location.</p>${storeButtons()}</header>
  <section class="section" style="padding-top:0"><div class="wrap-wide">
    ${phoneShots.length ? `<div class="pshots">${phoneShots.map(({ n, alt }) => `<img src="/assets/img/${n}" width="1206" height="2622" alt="Ateron Client — ${alt} (sample studio)" loading="lazy" decoding="async">`).join('')}</div>` : `<p>${fill('[phone screenshots from the app’s demo mode — coming from the Mac session]')}</p>`}
  </div></section>
  <section class="section alt"><div class="wrap-wide">
    <div class="section-head"><h2>What it does.</h2></div>
    <div class="grid-4">${featureCards(PHONE_FEATURES)}</div>
  </div></section>
  <section class="section"><div class="wrap-wide">
    <div class="facts">
      <div class="card"><h3>Comes with Pro and Studio</h3><p>The app is free to download. It connects to your studio on the Studio plan (up to 10 phones, full team access) and the Pro plan (up to 3 phones, view only), and during the free ${TRIAL_DAYS}-day trial.${SHOW_PRICING ? ' See <a href="/pricing/">Pricing</a> for how many phones each plan includes.' : ''}</p></div>
      <div class="card"><h3>Pair in a minute</h3><p>Install the app, then enter the one-time code your main computer shows. You can remove a phone at any time.</p></div>
      <div class="card"><h3>Phones it runs on</h3><p>iPhone and iPad with iOS 15 or later. Android phones with Android 7.0 or later.</p></div>
    </div>
  </div></section>
${ctaBand()}`,
}));

// ─── Download ──────────────────────────────────────────────────────────────
const dlStyle = `<style>
  .dl{ display:grid; grid-template-columns:1fr 1fr; gap:20px; }
  .dl .card{ padding:40px 34px; display:grid; gap:14px; justify-items:start; }
  .dl .card .icon{ width:56px; height:56px; } .dl .card .icon svg{ width:30px; height:30px; }
  .dl h2{ font-size:34px; }
  .dl ul{ list-style:none; margin:0; padding:0; color:var(--ink-3); font-size:15px; }
  .shots{ display:grid; grid-template-columns:1fr 1fr; gap:28px; max-width:900px; margin:0 auto; }
  .ss{ border-radius:8px; overflow:hidden; background:#0067C0; color:#fff; font-family:'Segoe UI', var(--font); letter-spacing:0; box-shadow:0 24px 50px -24px rgba(0,0,0,0.45); }
  .ss .in{ padding:26px 26px 18px; min-height:228px; display:flex; flex-direction:column; }
  .ss h4{ font-family:'Segoe UI', var(--font); font-weight:300; font-size:25px; margin:0 0 12px; color:#fff; letter-spacing:0; }
  .ss p{ font-size:13px; margin:0 0 8px; }
  .ss .lnk{ text-decoration:underline; font-size:13px; }
  .ss .hl{ outline:2.5px solid #FFD60A; outline-offset:4px; border-radius:2px; }
  .ss .foot{ margin-top:auto; display:flex; justify-content:flex-end; gap:8px; }
  .ss .b{ border:1px solid rgba(255,255,255,0.9); padding:6px 18px; font-size:12.5px; }
  .step-n{ font-size:13px; font-weight:800; letter-spacing:0.1em; text-transform:uppercase; color:var(--accent); margin:0 0 12px; }
  .store{ display:flex; gap:12px; flex-wrap:wrap; }
  @media (max-width: 800px){ .dl, .shots{ grid-template-columns:1fr; } }
</style>`;
write('/download/', shell({
  route: '/download/',
  title: 'Download Ateron — free ' + TRIAL_DAYS + '-day trial',
  description: `Download Ateron for Windows or Mac. Every feature free for ${TRIAL_DAYS} days, no card needed.`,
  extraHead: dlStyle,
  body: `
  <header class="page-head wrap"><span class="eyebrow">Download</span><h1>Try every feature free for ${TRIAL_DAYS} days.</h1><p>No card needed. Install, fill in a short form, and you’re in.${SHOW_PRICING ? ' Buy any time from inside the app or on our <a href="/pricing/">pricing page</a>.' : ''}</p></header>
  <section class="section" style="padding-top:0">
    <div class="wrap dl">
      <div class="card" id="windows">
        ${icon('windows')}
        <h2>Windows</h2>
        <ul><li>Windows 10 or 11 (64-bit)</li><li>Version ${WIN_VERSION} · ${WIN_SIZE}</li></ul>
        <a class="btn btn-primary" href="${WIN_URL}">Download for Windows</a>
        <p class="small" style="margin:0">Windows may show a blue warning — <a href="#windows-help">here’s what to click</a>.</p>
      </div>
      <div class="card" id="mac">
        ${icon('apple')}
        <h2>Mac</h2>
        <ul><li>macOS 14 Sonoma or later</li><li>Version ${MAC_VERSION} · approved by Apple</li></ul>
        <a class="btn btn-primary" href="${MAC_URL}"${MAC_READY ? '' : ' aria-disabled="true"'}>Download for Mac</a>
        <p class="small" style="margin:0">${MAC_READY ? 'Open the file and drag Ateron into Applications.' : fill('[Mac download goes live once the signed installer is uploaded]')}</p>
      </div>
    </div>
  </section>
  <section class="section alt">
    <div class="wrap">
      <div class="section-head"><span class="eyebrow">For your team</span><h2>Ateron Client, the phone app.</h2><p>Free to download. It connects to your studio on the Pro and Studio plans: your team installs it and pairs it with your computer using a code you show them. <a href="/phone-app/">See what it does</a>.</p></div>
      <div class="store">
        <a class="btn btn-primary" href="${IOS_URL}" target="_blank" rel="noopener">Download on the App Store</a>
        ${ANDROID_URL ? `<a class="btn btn-primary" href="${ANDROID_URL}" target="_blank" rel="noopener">Get it on Google Play</a>` : '<a class="btn btn-primary" href="#" aria-disabled="true">Google Play — coming soon</a>'}
      </div>
      <p class="small" style="margin:16px 0 0">Search for “Ateron Client”. iPhone and iPad with iOS 15 or later.${ANDROID_URL ? ' Android phones too.' : ' Android is coming soon.'}</p>
    </div>
  </section>
  <section class="section" id="windows-help">
    <div class="wrap-wide">
      <div class="section-head"><span class="eyebrow">Installing on Windows</span><h2>If Windows says “Windows protected your PC”.</h2><p>Windows shows this for apps it hasn’t seen on many computers yet. It’s safe — every Ateron download is checked before it installs. You only see it once.</p></div>
      <div class="shots">
        <div>
          <p class="step-n">1. Click “More info”</p>
          <div class="ss" role="img" aria-label="Illustration of the Windows warning with More info highlighted"><div class="in">
            <h4>Windows protected your PC</h4>
            <p>Microsoft Defender SmartScreen prevented an unrecognised app from starting. Running this app might put your PC at risk.</p>
            <span class="lnk hl" style="align-self:flex-start">More info</span>
            <div class="foot"><span class="b">Don’t run</span></div>
          </div></div>
        </div>
        <div>
          <p class="step-n">2. Click “Run anyway”</p>
          <div class="ss" role="img" aria-label="Illustration of the Windows warning with Run anyway highlighted"><div class="in">
            <h4>Windows protected your PC</h4>
            <p>App: AteronSetup-${WIN_VERSION}.exe<br>Publisher: Unknown publisher</p>
            <div class="foot"><span class="b hl">Run anyway</span><span class="b">Don’t run</span></div>
          </div></div>
        </div>
      </div>
    </div>
  </section>
${ctaBand('Questions before you install?', 'Read the <a href="/faq/">FAQ</a> or write to us at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>. We read every message.')}`,
}));

// ─── Pricing ───────────────────────────────────────────────────────────────
// Kept simple on purpose (owner found the first version confusing): one offer
// line, three plans with one price each, then a plain comparison table.
const priceStyle = `<style>
  .offer{ background:var(--dark); color:#fff; border-radius:var(--radius); padding:30px 32px; margin:0 0 28px; display:grid; grid-template-columns:minmax(0,1.4fr) minmax(0,1fr); gap:24px; align-items:center; }
  .offer .tag{ display:inline-block; background:var(--amber); color:var(--dark); font-weight:700; font-size:13px; padding:4px 10px; border-radius:6px; margin-bottom:10px; }
  .offer h2{ color:#fff; font-size:clamp(26px, 3.6vw, 38px); line-height:1.1; margin:0 0 10px; }
  .offer p{ margin:0; color:#C9D3E6; font-size:16px; }
  .offer .saves{ display:grid; gap:10px; }
  .offer .saves div{ background:var(--dark-2); border:1px solid #24304A; border-radius:12px; padding:12px 16px; display:flex; justify-content:space-between; gap:12px; }
  .offer .saves strong{ color:var(--amber); }
  .plan .save{ align-self:flex-start; font-size:13px; font-weight:700; color:var(--accent); background:rgba(10,100,246,0.10); padding:3px 9px; border-radius:6px; margin:4px 0 2px; }
  @media (max-width: 900px){ .offer{ grid-template-columns:1fr; padding:24px 22px; } }
  .plans{ display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:20px; align-items:stretch; }
  .plan{ border-radius:var(--radius); padding:30px 26px; background:var(--card); border:1px solid var(--line); display:flex; flex-direction:column; gap:6px; }
  .plan.best{ box-shadow:0 0 0 2px var(--accent), 0 30px 60px -30px rgba(10,100,246,0.40); }
  .plan h3{ font-size:22px; margin:0; }
  .plan .for{ font-size:15px; color:var(--ink-3); margin:0 0 10px; }
  .plan .was{ font-size:16px; color:var(--ink-3); text-decoration:line-through; }
  .plan .price{ font-size:44px; font-weight:600; letter-spacing:-0.02em; color:var(--ink); line-height:1.05; }
  .plan .per{ font-size:15px; color:var(--ink-2); }
  .plan .yearly{ font-size:14px; color:var(--ink-3); margin-bottom:12px; }
  .plan ul{ list-style:none; padding:0; margin:6px 0 22px; display:grid; gap:9px; font-size:15px; color:var(--ink-2); }
  .plan li{ padding-left:24px; position:relative; }
  .plan li::before{ content:''; position:absolute; left:2px; top:6px; width:9px; height:5px; border-left:2px solid var(--accent); border-bottom:2px solid var(--accent); transform:rotate(-45deg); }
  .plan .btn{ margin-top:auto; }
  .ribbon{ align-self:flex-start; font-size:12px; font-weight:700; color:#fff; background:var(--accent); padding:4px 10px; border-radius:6px; margin-bottom:4px; }
  .compare{ width:100%; border-collapse:collapse; font-size:15px; background:var(--card); border-radius:var(--radius); overflow:hidden; }
  .compare th, .compare td{ padding:13px 16px; border-bottom:1px solid var(--line); text-align:center; }
  .compare th:first-child, .compare td:first-child{ text-align:left; color:var(--ink-2); }
  .compare thead th{ font-weight:700; }
  .compare .yes{ color:var(--accent); font-weight:700; }
  .compare .no{ color:var(--ink-4); }
  .steps{ display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:20px; }
  .steps h3{ margin:0 0 6px; font-size:18px; }
  .steps p{ margin:0; color:var(--ink-2); }
  @media (max-width: 900px){ .plans, .steps{ grid-template-columns:1fr; } }
  @media (max-width: 600px){ .compare{ font-size:13px; } .compare th, .compare td{ padding:10px 8px; } }
</style>`;
const rupees = (t) => Number(t.replace(/[^0-9]/g, ''));
const saving = (k) => '₹' + (rupees(PRICES[k].regular) - rupees(priceNow(k))).toLocaleString('en-IN');
const offerBanner = () => OFFER_STAGE !== 'launch' ? '' : `<div class="offer">
        <div><span class="tag">Launch offer</span><h2>Save up to ${saving('studio')} on Ateron.</h2><p>Ateron is new, and we want the first studios to grow with us. Buy during the launch and get it at a special price, paid once and yours to keep. The yearly service stays the same small amount.</p></div>
        <div class="saves">${['solo', 'pro', 'studio'].map((k) => `<div><span>${k[0].toUpperCase() + k.slice(1)}: <s>${PRICES[k].regular}</s> ${priceNow(k)}</span><strong>Save ${saving(k)}</strong></div>`).join('')}</div>
      </div>`;
const offerLine = () => OFFER_STAGE === 'launch' ? ''
  : OFFER_STAGE === 'intro' ? `Introductory offer: 50% off every plan until ${INTRO_ENDS()}.` : '';
const priceNow = (k) => PRICES[k][OFFER_STAGE] || PRICES[k].regular;
const planCard = (k, o) => `<div class="plan${o.best ? ' best' : ''}">${o.best ? '<span class="ribbon">Most popular</span>' : ''}<h3>${o.name}</h3><p class="for">${o.for}</p>${OFFER_STAGE !== 'regular' ? `<div class="was">${PRICES[k].regular}</div>` : ''}<div class="price">${priceNow(k)}</div>${OFFER_STAGE !== 'regular' ? `<span class="save">Save ${saving(k)}</span>` : ''}<div class="per">one-time · yours to keep</div><div class="yearly">${PRICES[k].yearly ? `+ ${PRICES[k].yearly}/year from year 2, for cloud backup and phones away from the studio` : 'No yearly fee'}</div><ul>${o.items.map((i) => `<li>${i}</li>`).join('')}</ul><a class="btn ${o.best ? 'btn-primary' : 'btn-ghost'}" href="#">Buy ${o.name}</a></div>`;
const Y = '<span class="yes">✓</span>', N = '<span class="no">—</span>';
const COMPARE = [
  ['Computers', '1', '1', '2 (Main + Companion)'],
  ['Phone app (Ateron Client)', N, '3 phones, view only', '10 phones'],
  ['Drive catalogue and search', Y, Y, Y],
  ['Clients and their details', Y, Y, Y],
  ['Client workflow tracking', N, N, Y],
  ['Team access and Team Log', N, N, Y],
  ['Local backups', Y, Y, Y],
  ['Encrypted cloud backup', N, Y, Y],
];
if (SHOW_PRICING) write('/pricing/', shell({
  route: '/pricing/',
  title: 'Pricing — Ateron',
  description: `Ateron plans for photographers and studios: free for ${TRIAL_DAYS} days, then pay once. Solo, Pro and Studio.`,
  extraHead: priceStyle,
  body: `
  <header class="page-head wrap"><span class="eyebrow">Pricing</span><h1>Free for ${TRIAL_DAYS} days. Then pay once.</h1><p>Every feature free for ${TRIAL_DAYS} days, no card needed. When you buy, you pay once and the app is yours to keep. Full refund within ${REFUND_DAYS} days if it isn’t right for you.</p></header>
  <section class="section" style="padding-top:0">
    <div class="wrap-wide">
      ${offerBanner()}${offerLine() ? `<div class="offer"><div><span class="tag">Offer</span><h2>${offerLine()}</h2></div></div>` : ''}
      <div class="plans">
        ${planCard('solo', { name: 'Solo', for: 'One photographer, one computer.', items: ['Drive catalogue and search', 'Your clients and their details', 'Local backups'] })}
        ${planCard('pro', { name: 'Pro', for: 'Working alone, with cloud safety.', items: ['Everything in Solo', 'Encrypted cloud backup', 'Phone app on 3 phones (view only)'] })}
        ${planCard('studio', { best: true, name: 'Studio', for: 'A studio with a team.', items: ['Everything in Pro', '2 computers (Main + Companion)', 'Client workflow tracking', 'Phone app for 10 team members', 'Team access and Team Log'] })}
      </div>
    </div>
  </section>
  <section class="section alt">
    <div class="wrap-wide">
      <div class="section-head"><h2>Compare plans.</h2></div>
      <table class="compare"><thead><tr><th></th><th>Solo</th><th>Pro</th><th>Studio</th></tr></thead><tbody>${COMPARE.map((r) => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row" style="font-weight:500">${c}</th>`).join('')}</tr>`).join('')}</tbody></table>
    </div>
  </section>
  <section class="section">
    <div class="wrap-wide">
      <div class="section-head"><h2>How paying works.</h2></div>
      <div class="steps">
        <div class="card"><h3>1. Try it free</h3><p>${TRIAL_DAYS} days, every feature, no card.</p></div>
        <div class="card"><h3>2. Pay once</h3><p>The app is yours. It keeps working in your studio for as long as you use it.</p></div>
        <div class="card"><h3>3. Yearly service (Pro, Studio)</h3><p>Covers cloud backup and phones away from the studio. If you don’t renew, everything in the studio keeps working and nothing is deleted.</p></div>
      </div>
      <p class="small" style="margin:24px 0 0; max-width:720px">Prices in Indian rupees. Pay by UPI, card, net banking or wallet through Razorpay; your licence arrives by email within minutes. See our <a href="/terms/">Terms of Sale</a> and <a href="/refund/">Refund Policy</a>. ${fill('[Buy buttons link to Razorpay once the account is approved]')}</p>
    </div>
  </section>
  <section class="section alt">
    <div class="wrap">
      <div class="section-head"><h2>About buying.</h2></div>
      ${faqList([FAQS[8], FAQS[9], FAQS[3], FAQS[7]])}
    </div>
  </section>`,
}));

// ─── FAQ ───────────────────────────────────────────────────────────────────
write('/faq/', shell({
  route: '/faq/',
  title: 'FAQ — Ateron',
  description: 'Answers about Ateron: what it uploads (not your photos), working offline, security, the free trial, Windows install warning, refunds and payments.',
  body: `
  <header class="page-head wrap"><span class="eyebrow">FAQ</span><h1>Questions and answers</h1><p>Can’t find yours? Write to <a href="mailto:${EMAIL}">${EMAIL}</a>.</p></header>
  <section class="section" style="padding-top:0"><div class="wrap">${faqList(FAQS)}</div></section>
${ctaBand()}`,
}));

// ─── Legal & contact documents ─────────────────────────────────────────────
const doc = (route, eyebrow, h1, description, lead, inner) => write(route, shell({
  route, title: `${h1} — Ateron`, description,
  body: `
  <header class="page-head wrap"><span class="eyebrow">${eyebrow}</span><h1>${h1}</h1>${lead}</header>
  <div class="wrap"><article class="doc">${inner}</article></div>`,
}));

doc('/terms/', 'Terms', 'Terms of Sale and Use', 'The terms for buying and using an Ateron licence: what you get, payment, delivery, refunds and your responsibilities.',
  `<p>Effective ${EFFECTIVE} · Applies to purchases on ateron.in and to Ateron for Windows, Ateron for Mac and the Ateron phone app.</p>`, `
    <section><p class="lead">These terms cover buying an Ateron licence. The apps also show their own terms of use when you first open them; how Ateron handles your data is explained in our <a href="/privacy/">Privacy Policy</a>.</p></section>
    <section><h2>1. Who sells Ateron</h2><p>Ateron is sold by ${LEGAL}, ${ADDRESS}, India ("we", "us"). Contact: <a href="mailto:${EMAIL}">${EMAIL}</a>.</p></section>
    <section><h2>2. What you buy</h2><p>You buy a licence to use the Ateron software for your studio, on the number of computers your plan allows${SHOW_PRICING ? ' (see <a href="/pricing/">Pricing</a>)' : ''}. The Ateron Client phone app is free to download and connects to a computer on a Pro or Studio plan. You get a licence to use the software — not ownership of it. You may not copy, resell, share, reverse-engineer or remove the licence checks from the software.</p></section>
    <section><h2>3. Free trial</h2><p>You can try Ateron free for ${TRIAL_DAYS} days before buying. No payment details are needed for the trial.</p></section>
    <section><h2>4. Free licences</h2><p>Sometimes we give Ateron free for a limited time — for example a complimentary, beta tester or promotional licence. It works like a bought licence for your plan until its end date. The time starts the first time you use it, and Ateron reminds you before it ends. After the end date, Ateron stops allowing changes until you buy a licence — nothing you added is ever deleted, and you can still view all of it. A free licence can't be sold or passed on, and we may end it early if it is used against these terms.</p></section>
    <section><h2>5. Prices and payment</h2><ul><li>Prices are shown in Indian rupees (₹)${SHOW_PRICING ? ' on the <a href="/pricing/">Pricing</a> page' : ' before you pay'}.</li><li>Payments are processed securely by Razorpay (UPI, cards, net banking and wallets). We never see or store your card or bank details.</li><li>You pay once for the app, and it keeps working for as long as you use it. Pro and Studio also include a yearly service — cloud backup and the phone app away from the studio. The first year is included in the price; after that the service continues for each year you renew it. We never charge you automatically: before your year ends we send you a reminder by email and in the app, and you choose whether to renew. If you don’t renew, the app keeps working in your studio (local backups, workflow, and phones and the Companion computer on the studio Wi-Fi), nothing is deleted, and the service starts again when you renew.</li></ul></section>
    <section><h2>6. Delivery</h2><p>Ateron is delivered digitally — nothing is shipped. Right after your payment succeeds, we email your licence to the address you paid with, usually within a few minutes. To activate, open Ateron and choose "Log In with Email" (or enter the licence key from the email). If the email hasn’t arrived within 24 hours, check your spam folder and then write to <a href="mailto:${EMAIL}">${EMAIL}</a>.</p></section>
    <section><h2>7. Refunds</h2><p>You can get a full refund within ${REFUND_DAYS} days of purchase — see our <a href="/refund/">Refund Policy</a>.</p></section>
    <section><h2>8. Your data</h2><p>Ateron catalogues your drives and tracks your client projects; it never uploads your photos or videos. What we collect, why and your rights are explained in our <a href="/privacy/">Privacy Policy</a>. You are responsible for the client information you enter and for keeping your own backups of your drives.</p></section>
    <section><h2>9. Updates and support</h2><p>We fix problems and release updates from time to time; Ateron can update itself. Support is by email at <a href="mailto:${EMAIL}">${EMAIL}</a>, and we aim to reply within ${REPLY}.</p></section>
    <section><h2>10. Ending a licence</h2><p>We may cancel a licence that is used against these terms (for example, shared outside your studio or with its checks removed). If we stop selling Ateron, your licence keeps working on the computers it is active on.</p></section>
    <section><h2>11. No warranty and our liability</h2><p>Ateron is provided "as is". To the fullest extent the law allows, we are not liable for indirect or consequential losses, and our total liability for any claim is limited to what you paid for your licence in the 12 months before the claim. Nothing here limits rights you have under the Consumer Protection Act, 2019 that cannot be limited.</p></section>
    <section><h2>12. Law and disputes</h2><p>These terms are governed by the laws of India. Disputes go to the courts of Hyderabad, Telangana. Please contact us first — most problems are solved quickly by email.</p></section>`);

doc('/refund/', 'Refunds', 'Refund and Cancellation Policy', `Ateron refunds: a full refund within ${REFUND_DAYS} days of purchase, how to ask, and how long it takes.`,
  `<p>If Ateron isn’t right for you, you get a full refund within ${REFUND_DAYS} days of buying it. No questions asked.</p>`, `
    <section><p class="meta">Effective ${EFFECTIVE}</p></section>
    <section><h2>How to ask for a refund</h2><ol><li>Within ${REFUND_DAYS} days of your purchase, email <a href="mailto:${EMAIL}">${EMAIL}</a> from the email address you paid with.</li><li>Include your payment ID or licence key (both are in your purchase email).</li></ol></section>
    <section><h2>What happens next</h2><ul><li>We confirm your request within 2 working days.</li><li>The full amount goes back to the same payment method you used (UPI, card, net banking or wallet). Banks usually show it within 5–7 working days after we issue it.</li><li>Your licence is turned off once the refund is issued. Ateron on your computer goes back to read-only; your data stays on your computer.</li></ul></section>
    <section><h2>After ${REFUND_DAYS} days</h2><p>Purchases are not refundable after ${REFUND_DAYS} days, except where the law requires it or a payment was charged by mistake (for example, charged twice) — those we always refund in full.</p></section>
    <section><h2>Cancelling</h2><p>The app is a one-time purchase, so there is nothing to cancel. The yearly service (Pro and Studio) is not renewed unless you pay for the next year — we never charge you automatically, we only send a reminder; if you don’t, it simply stops at the end of the year you paid for, and the app keeps working in your studio.</p></section>
    <section><h2>Questions</h2><p>Email <a href="mailto:${EMAIL}">${EMAIL}</a>. See also our <a href="/terms/">Terms of Sale</a>.</p></section>`);

doc('/contact/', 'Contact', 'Contact Us', 'How to reach Ateron: email, support hours and business address.',
  `<p>We’re a small team and we read every message.</p>`, `
    <section><h2>Support and sales</h2><ul><li><strong>Email:</strong> <a href="mailto:${EMAIL}">${EMAIL}</a> — we aim to reply within ${REPLY}.</li><li><strong>Support hours:</strong> ${HOURS}</li></ul></section>
    <section><h2>Business details</h2><ul><li><strong>Business:</strong> ${LEGAL}</li><li><strong>Address:</strong> ${ADDRESS}, India</li></ul></section>
    <section><h2>Privacy and complaints</h2><p>For privacy requests and complaints, our Grievance Officer is reachable at <a href="mailto:${EMAIL}">${EMAIL}</a> — see our <a href="/privacy/">Privacy Policy</a>.</p></section>`);

// Privacy: the live policy's own text (kept in tools/privacy-body.html), in the new layout.
const privacyBody = fs.readFileSync(path.join(__dirname, 'privacy-body.html'), 'utf8');
doc('/privacy/', 'Privacy', 'Privacy Policy', 'How Ateron handles your data: what the Ateron apps and licence server collect, why, where it is stored and your rights.',
  `<p>Effective 21 December 2026 · Applies to Ateron for Windows, Ateron for Mac, the Ateron phone app for iPhone and Android, and ateron.in</p>`, privacyBody);

// ─── 404, robots, sitemap ──────────────────────────────────────────────────
write('/404.html', shell({
  route: '/404.html', title: 'Page not found — Ateron', description: 'This page doesn’t exist.', noindex: true,
  body: `
  <header class="page-head wrap"><span class="eyebrow">404</span><h1>This page isn’t on any drive</h1><p style="margin:0 auto 28px">The link may be old or mistyped.</p><a class="btn btn-primary" href="/">Go to the home page</a></header>`,
}));
if (!SHOW_PRICING) fs.rmSync(path.join(ROOT, 'pricing'), { recursive: true, force: true });
const routes = ['/', '/features/', '/phone-app/', ...(SHOW_PRICING ? ['/pricing/'] : []), '/download/', '/faq/', '/contact/', '/terms/', '/refund/', '/privacy/'];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${SITE}${r}</loc></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('built', routes.length, 'pages + 404');
