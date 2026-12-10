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
const MAC_READY = false; // set true once the signed DMG is uploaded to Hosting
const TRIAL_DAYS = 90;
const REFUND_DAYS = 7;

const fill = (t) => `<mark class="fill">${t}</mark>`;
const LEGAL = fill('[Legal name — e.g. Srikanth Jasti, trading as Ateron]');
const ADDRESS = fill('[Business address, city, state, PIN]');
const PHONE = fill('[+91 phone / WhatsApp]');
const HOURS = fill('[Mon–Sat, 10 am–6 pm IST]');
const REPLY = fill('[2 working days]');
const EFFECTIVE = fill('[date these go live]');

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
  ['/features/', 'Features'], ['/pricing/', 'Pricing'], ['/download/', 'Download'], ['/faq/', 'FAQ'], ['/contact/', 'Contact'],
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
${noindex ? '<meta name="robots" content="noindex">\n' : ''}<link rel="icon" href="${FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..600;1,9..144,400..600&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/mockups.css">
${extraHead}</head>
<body>
<header class="topbar">
  <nav class="nav wrap-wide" aria-label="Main">
    <a class="brand" href="/"><span class="brand-mark">A</span>Ateron</a>
    <div class="nav-links">${links}</div>
    <div style="display:flex; gap:14px; align-items:center;">
      <a class="btn btn-primary btn-sm" href="/download/">Try free</a>
      <details class="nav-menu"><summary>Menu</summary><div class="nav-drop">${links}</div></details>
    </div>
  </nav>
</header>
<main>
${body}
</main>
<footer class="site">
  <div class="wrap-wide">
    <div class="cols">
      <div>
        <a class="brand" href="/"><span class="brand-mark">A</span>Ateron</a>
        <p style="margin:12px 0 0; max-width:34ch">The drive catalogue and client tracker for photographers and videographers.</p>
      </div>
      <div><h4>Product</h4><a href="/features/">Features</a><a href="/pricing/">Pricing</a><a href="/download/">Download</a><a href="/faq/">FAQ</a></div>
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
  ['search', 'Find any shoot in seconds', 'Search every folder on every drive at once — even drives sitting on the shelf, unplugged.'],
  ['flow', 'Track every client', 'Selection link, HDD copy, edits, videos, album, delivery — see where each project stands at a glance.'],
  ['phone', 'Your team, on their phones', 'Assistants and editors update a project’s progress from the free phone app, in the studio or on location.'],
  ['log', 'Know who changed what', 'The Team Log records every change your team makes — who, what, which client and when.'],
  ['pair', 'A second studio computer', 'Studio plans add a Companion computer that shows the same clients and drives as your main one.'],
  ['cloud', 'Encrypted cloud backup', 'Ateron’s own records are backed up online, locked with your studio’s recovery code. Nobody else can read them — not even us.'],
  ['lock', 'Private by design', 'An app passcode keeps staff out of settings, and everything shared between your devices is encrypted.'],
];
const featureCards = (list) => list.map(([k, h, p]) => `<div class="card">${icon(k)}<h3>${h}</h3><p>${p}</p></div>`).join('');
const STAGES = ['Selection Link', 'HDD Copy', 'Edited Photos', 'Cinematic Video', 'Traditional Video', 'Album Design', 'Delivered'];
const ctaBand = (h = 'Try Ateron free for ' + TRIAL_DAYS + ' days.', p = 'Every feature, no card needed. If you buy and change your mind, you get a full refund within ' + REFUND_DAYS + ' days.') => `
  <section class="cta"><div class="wrap-wide">
    <div><h2>${h}</h2><p>${p}</p></div>
    <div class="row"><a class="btn btn-primary" href="/download/">Download free</a><a class="btn btn-ghost" href="/pricing/">See pricing</a></div>
  </div></section>`;

const FAQS = [
  ['Does Ateron upload my photos or videos?', `<p>No. Ateron only reads folder names, sizes and file counts so it can catalogue your drives. Your photos and videos never leave your drives.</p>`],
  ['Do I need the internet?', `<p>Not for everyday use — the catalogue, search and client tracking all work offline. Ateron checks your licence online every few days (it keeps working for 30 days without a connection), and the internet is needed for cloud backup and for the phone app when your team is away from the studio.</p>`],
  ['Is my studio’s data safe?', `<p>Yes. Traffic between your computers and phones is encrypted, and the copy your phones read from the cloud and your cloud backups are encrypted on your own computer with keys only your devices hold — neither we nor Google can read them. See our <a href="/privacy/">Privacy Policy</a>.</p>`],
  [`What happens after the ${TRIAL_DAYS}-day trial?`, `<p>If you don’t buy, Ateron switches to read-only: you can still look up every drive and client, but not change anything. Nothing is deleted. Buy any time to unlock it again.</p>`],
  ['Which computers does it run on?', `<p>Windows 10 or 11 (64-bit), and Macs with macOS 14 Sonoma or later. The phone app is for iPhone and Android.</p>`],
  ['Windows shows “Windows protected your PC”. Is it safe?', `<p>Yes. Windows shows this for new apps it hasn’t seen many times yet. Click <strong>More info</strong>, then <strong>Run anyway</strong>. The <a href="/download/#windows-help">download page</a> shows exactly what to click.</p>`],
  ['Can my staff use it?', `<p>Yes. On Studio plans your team installs the free phone app and pairs it with your main computer using a one-time code you show them. You can remove a phone at any time.</p>`],
  ['I’m getting a new computer. What do I do?', `<p>Install Ateron on the new computer and log in with the email you bought it with. If you use cloud backup, Ateron offers to bring all your data back — you’ll need your recovery code, or confirm by email if email recovery is on.</p>`],
  ['Can I get a refund?', `<p>Yes — a full refund within ${REFUND_DAYS} days of buying, no questions asked. See our <a href="/refund/">Refund Policy</a>.</p>`],
  ['How do I pay?', `<p>Securely through Razorpay with UPI, cards, net banking or wallets. Your licence arrives by email within minutes.</p>`],
];
const faqList = (items) => `<div class="faq">${items.map(([q, a]) => `<details><summary>${q}</summary>${a}</details>`).join('')}</div>`;

// ─── Product pictures (sample data; drawn in assets/mockups.css) ───────────
const SIDE = (on) => `<div class="aw-side">${['Overview', 'Drives', 'Library', 'Clients', 'Activity', 'Team Log'].map((n) => `<div class="it${n === on ? ' on' : ''}"><i></i>${n}</div>`).join('')}<div class="sp"></div><div class="it"><i></i>Settings</div></div>`;
const WIN = (title, on, main) => `<div class="appwin" role="img" aria-label="The Ateron app: ${on} screen, with sample data"><div class="aw-bar"><span class="aw-ic">A</span><span class="aw-title">${title}</span><span class="aw-ctl"><i></i><i></i><i></i></span></div><div class="aw-body">${SIDE(on)}<div class="aw-main">${main}</div></div></div>`;
const DRV = [['Studio_4TB_01', true, '3.1 of 4 TB', 78], ['Wedding_SSD_02', true, '1.4 of 2 TB', 70], ['RAW_Archive_2025', false, 'Last seen 3 days ago', 92], ['Client_Master', false, 'Last seen yesterday', 55]];
const OVERVIEW = WIN('Ateron', 'Overview', `
  <div class="aw-h">Overview</div>
  <div class="aw-stats">
    <div class="aw-stat"><div class="k">TOTAL DRIVES</div><div class="v">14</div></div>
    <div class="aw-stat"><div class="k">TOTAL INDEXED</div><div class="v">38.6<small>TB</small></div></div>
    <div class="aw-stat"><div class="k">TOTAL FOLDERS</div><div class="v">21,480</div></div>
    <div class="aw-stat"><div class="k">ALERTS</div><div class="ok">All drives healthy</div></div>
  </div>
  <div class="aw-cols">
    <div class="aw-panel"><div class="k">DRIVE STATUS</div>${DRV.map(([n, on, s, pct]) => `<div class="drv"><span class="led${on ? ' on' : ''}"></span><span class="n">${n}</span><span class="s">${s}</span><span class="bar"><b style="width:${pct}%"></b></span></div>`).join('')}</div>
    <div class="aw-panel"><div class="k">RECENT ACTIVITY</div>
      <div class="act"><time>10:42</time>Wedding_SSD_02 connected — catalogued</div>
      <div class="act"><time>10:15</time>Priya marked Kapoor Engagement · Album design</div>
      <div class="act"><time>09:58</time>Sharma Wedding delivered</div>
      <div class="act"><time>Yest.</time>Backed up to the cloud</div>
      <div class="act"><time>Yest.</time>Reddy Pre-wedding added</div>
    </div>
  </div>`);
const st = (k, t) => `<span class="st ${k}">${t}</span>`;
const CLIENTS = WIN('Ateron — Clients', 'Clients', `
  <div class="aw-h">Clients</div>
  <div>
    <div class="cl-row h"><span>CLIENT</span><span>SELECTION</span><span>HDD COPY</span><span>EDITED PHOTOS</span><span>CINEMATIC</span><span>ALBUM</span></div>
    <div class="cl-row"><span class="nm">Sharma Wedding</span>${st('done', 'Shared')}${st('done', 'Shared')}${st('done', 'Done')}${st('done', 'Done')}${st('done', 'Done')}</div>
    <div class="cl-row"><span class="nm">Kapoor Engagement</span>${st('done', 'Shared')}${st('done', 'Shared')}${st('done', 'Done')}${st('wip', 'In progress')}${st('wip', 'Designing')}</div>
    <div class="cl-row"><span class="nm">Reddy Pre-wedding</span>${st('done', 'Shared')}${st('wip', 'Copying')}${st('wip', 'Editing')}${st('todo', 'Not started')}${st('todo', 'Not started')}</div>
    <div class="cl-row"><span class="nm">Iyer Baby Shoot</span>${st('wip', 'Pending')}${st('todo', 'Not shared')}${st('todo', 'Not started')}${st('todo', 'NA')}${st('todo', 'NA')}</div>
    <div class="cl-row"><span class="nm">Khan Reception</span>${st('done', 'Shared')}${st('done', 'Shared')}${st('wip', 'Editing')}${st('wip', 'Editing')}${st('todo', 'Not started')}</div>
  </div>`);
const LIBRARY = WIN('Ateron — Library', 'Library', `
  <div class="aw-h">Library</div>
  <div class="lib-search">sharma</div>
  <div>
    <div class="lib-hit"><span class="f"></span><span><b><mark>Sharma</mark> Wedding</b><div class="p">Studio_4TB_01 › 2025 › Weddings · 612 GB · 18,240 files</div></span><span class="pill-on">Connected</span></div>
    <div class="lib-hit"><span class="f"></span><span><b><mark>Sharma</mark> Wedding — Drone</b><div class="p">RAW_Archive_2025 › Drone · 96 GB · 1,102 files</div></span><span class="pill-off">On the shelf</span></div>
    <div class="lib-hit"><span class="f"></span><span><b><mark>Sharma</mark> Wedding — Edited</b><div class="p">Client_Master › Deliveries · 41 GB · 2,310 files</div></span><span class="pill-off">On the shelf</span></div>
  </div>`);
const PHONE_SHOT = `<div class="phone" role="img" aria-label="The Ateron phone app, with sample clients"><div class="scr"><div class="cam"></div><div class="ttl">Clients</div>
  <div class="row"><b>Sharma Wedding<span>Delivered</span></b>${st('done', 'Done')}</div>
  <div class="row"><b>Kapoor Engagement<span>Album design</span></b>${st('wip', 'In progress')}</div>
  <div class="row"><b>Reddy Pre-wedding<span>Edited photos</span></b>${st('wip', 'In progress')}</div>
  <div class="row"><b>Iyer Baby Shoot<span>Selection link</span></b>${st('todo', 'Pending')}</div>
  <div class="row"><b>Khan Reception<span>Cinematic video</span></b>${st('wip', 'In progress')}</div>
  <div class="row"><b>Das Anniversary<span>HDD copy</span></b>${st('todo', 'Pending')}</div>
</div></div>`;

// ─── Home ──────────────────────────────────────────────────────────────────
const homeStyle = `<style>
  .hero{ padding:88px 0 0; position:relative; }
  .hero::after{ content:''; position:absolute; left:0; right:0; bottom:0; height:46%; background:var(--paper-2); z-index:-1; }
  .hero .top{ display:grid; grid-template-columns:1.25fr 1fr; gap:56px; align-items:end; }
  .hero h1{ font-size:clamp(50px, 7.4vw, 92px); line-height:0.98; letter-spacing:-0.03em; margin:0; }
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
  .section.dark .ticks li{ color:#D2D2D7; }
  .section.dark .ticks li::before{ border-color:var(--amber); }
  .steps{ display:grid; grid-template-columns:repeat(3, 1fr); gap:20px; counter-reset:s; }
  .steps .card{ counter-increment:s; }
  .steps .card::before{ content:counter(s, decimal-leading-zero); display:block; font-family:var(--serif); font-style:italic; font-size:44px; color:var(--accent); line-height:1; }
  .stages{ display:flex; flex-wrap:wrap; gap:8px; counter-reset:st; }
  .stage{ counter-increment:st; padding:10px 16px 10px 12px; border-radius:10px; background:var(--card); font-size:15px; font-weight:600; color:var(--ink-2); box-shadow:0 0 0 1px var(--line) inset; display:flex; gap:8px; align-items:center; }
  .stage::before{ content:counter(st); width:22px; height:22px; border-radius:6px; background:var(--paper-2); color:var(--ink-3); font-size:12px; display:flex; align-items:center; justify-content:center; }
  .stage.done{ color:var(--ok); }
  .stage.done::before{ content:'✓'; background:#E1F1E7; color:var(--ok); }
  .stage.now{ color:#fff; background:var(--accent); box-shadow:none; }
  .stage.now::before{ background:rgba(255,255,255,0.2); color:#fff; }
  @media (max-width: 900px){ .split{ grid-template-columns:1fr; gap:40px; } .steps{ grid-template-columns:1fr; } .hero{ padding-top:64px; } }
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
        <h1>Every drive.<br><span class="grad">Every client.</span></h1>
        <div>
          <p class="sub">Ateron catalogues every hard drive you own and tracks every client’s project — so you always know where a shoot is, and what’s left to deliver.</p>
          <div class="row"><a class="btn btn-primary" href="/download/">Download free</a><a class="btn btn-ghost" href="/pricing/">See pricing</a></div>
          <div class="note">${TRIAL_DAYS}-day free trial · Windows and Mac · no card needed</div>
        </div>
      </div>
    </div>
    <div class="shot wrap-wide">${OVERVIEW}</div>
    <div class="hero-fade"></div>
  </section>

  <section class="section alt" id="features">
    <div class="wrap-wide">
      <div class="section-head"><h2>Your studio’s memory, <span class="grad">organised.</span></h2><p>No more plugging in drive after drive to find last year’s wedding. No more messages asking where an album stands.</p></div>
      <div class="grid-4">${featureCards(FEATURES)}</div>
      <p style="margin:36px 0 0"><a class="more" href="/features/">Explore all features</a></p>
    </div>
  </section>

  <section class="section">
    <div class="wrap-wide">
      <div class="section-head"><span class="eyebrow">Library</span><h2>Find any shoot in seconds — <span class="grad">even on unplugged drives.</span></h2><p>Type a client’s name. Ateron shows every folder on every drive — and which drive to take off the shelf.</p></div>
      <div class="shot">${LIBRARY}</div>
    </div>
  </section>

  <section class="section alt">
    <div class="wrap-wide">
      <div class="section-head"><span class="eyebrow">Clients</span><h2>From the first shoot to <span class="grad">the final album.</span></h2><p>Every client’s progress, stage by stage. Tick stages off as you go and see the whole studio at a glance.</p></div>
      <div class="stages" aria-label="Example stages of a client project">${STAGES.map((s, i) => `<span class="stage ${i < 3 ? 'done' : i === 3 ? 'now' : ''}">${s}</span>`).join('')}</div>
      <div class="shot" style="margin-top:48px">${CLIENTS}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap-wide split">
      <div>
        <span class="eyebrow">Free phone app</span>
        <h2>Your team updates progress. Right from the shoot.</h2>
        <p>Assistants and editors see the clients they work on and mark stages done — on the studio Wi-Fi or on location. Every change lands on your computer and in the Team Log.</p>
        <ul class="ticks"><li>Pairs with a one-time code shown on your computer</li><li>Works on the studio Wi-Fi and away from it</li><li>Remove a phone any time — it loses access at once</li></ul>
      </div>
      <div>${PHONE_SHOT}</div>
    </div>
  </section>

  <section class="section dark">
    <div class="wrap-wide split">
      <div>
        <span class="eyebrow">Privacy</span>
        <h2>Your work <span class="grad">stays yours.</span></h2>
        <p>Ateron reads folder names and sizes to build its catalogue. Your photos and videos never leave your drives.</p>
        <ul class="ticks">
          <li>Everything shared between your computers and phones is encrypted</li>
          <li>Cloud backups are locked with your own recovery code — not even we can read them</li>
          <li>An app passcode or Windows Hello keeps settings away from staff</li>
        </ul>
        <p style="margin-top:26px"><a class="more" href="/privacy/" style="color:var(--amber)">Read our Privacy Policy</a></p>
      </div>
      <div class="grid-2">
        <div class="card">${icon('eye')}<h3>Never opens your files</h3><p>Catalogues. Never copies.</p></div>
        <div class="card">${icon('lock')}<h3>Encrypted</h3><p>Between devices and in the cloud.</p></div>
        <div class="card">${icon('cloud')}<h3>Backed up</h3><p>Restore on a new computer.</p></div>
        <div class="card">${icon('wifi')}<h3>Works offline</h3><p>Online only when it needs to be.</p></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="wrap-wide">
      <div class="section-head"><span class="eyebrow">Getting started</span><h2>Up and running <span class="grad">in five minutes.</span></h2></div>
      <div class="steps">
        <div class="card"><h3>Install and plug in</h3><p>Install Ateron and connect your drives. Each is catalogued on its own — folders, sizes, file counts.</p></div>
        <div class="card"><h3>Add your clients</h3><p>Give each client a card and tick off stages as you go — selection, HDD copy, edits, videos, album, delivery.</p></div>
        <div class="card"><h3>Bring in your team</h3><p>Your team pairs the free phone app and updates progress from anywhere. You see every change.</p></div>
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
  description: 'Drive catalogue, search across unplugged drives, client workflow tracking, a free phone app for your team, Team Log, encrypted cloud backup.',
  body: `
  <header class="page-head wrap"><span class="eyebrow">Features</span><h1>Everything a busy studio <span class="grad">needs.</span></h1><p>Built for photographers and videographers with more drives than shelves and more clients than hours.</p></header>
  <section class="section" style="padding-top:0"><div class="wrap-wide"><div class="shot">${OVERVIEW}</div></div></section>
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
  <header class="page-head wrap"><span class="eyebrow">Download</span><h1>Try every feature, <span class="grad">free for ${TRIAL_DAYS} days.</span></h1><p>No card needed. Install, fill in a short form, and you’re in. Buy any time from inside the app or on our <a href="/pricing/">pricing page</a>.</p></header>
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
      <div class="section-head"><span class="eyebrow">For your team</span><h2>The free phone app.</h2><p>Your team installs it and pairs it with your computer using a code you show them.</p></div>
      <div class="store">
        <a class="btn btn-primary" href="#" aria-disabled="true">App Store</a>
        <a class="btn btn-primary" href="#" aria-disabled="true">Google Play</a>
      </div>
      <p class="small" style="margin:16px 0 0">${fill('[store links once the apps are published]')}</p>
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
const priceStyle = `<style>
  .plans{ display:grid; grid-template-columns:repeat(4, 1fr); gap:20px; align-items:stretch; }
  .plan{ border-radius:var(--radius); padding:32px 26px; background:var(--card); border:1px solid var(--line); display:flex; flex-direction:column; gap:8px; }
  .plan.best{ background:var(--card); box-shadow:0 0 0 2px var(--accent), 0 30px 60px -30px rgba(79,63,209,0.45); }
  .plan h3{ font-size:20px; }
  .plan .price{ font-family:var(--serif); font-size:44px; font-weight:500; letter-spacing:-0.02em; color:var(--ink); line-height:1.1; margin-top:6px; }
  .plan .per{ font-size:14px; color:var(--ink-3); }
  .plan ul{ list-style:none; padding:0; margin:18px 0 22px; display:grid; gap:10px; font-size:15px; color:var(--ink-2); }
  .plan li{ padding-left:24px; position:relative; }
  .plan li::before{ content:''; position:absolute; left:2px; top:6px; width:9px; height:5px; border-left:2px solid var(--accent); border-bottom:2px solid var(--accent); transform:rotate(-45deg); }
  .plan li.no{ color:var(--ink-4); }
  .plan li.no::before{ border:none; width:10px; height:2px; background:var(--ink-4); transform:none; top:10px; }
  .plan .btn{ margin-top:auto; }
  .ribbon{ align-self:flex-start; font-size:11.5px; font-weight:800; letter-spacing:0.1em; text-transform:uppercase; color:#fff; background:var(--accent); padding:4px 9px; border-radius:6px; }
  @media (max-width: 1000px){ .plans{ grid-template-columns:1fr 1fr; } }
  @media (max-width: 600px){ .plans{ grid-template-columns:1fr; } }
</style>`;
const plan = (o) => `<div class="plan${o.best ? ' best' : ''}">${o.best ? '<span class="ribbon">Most popular</span>' : ''}<h3>${o.name}</h3><div class="price">${o.price}</div><div class="per">${o.per}</div><ul>${o.items.map((i) => i.startsWith('-') ? `<li class="no">${i.slice(1)}</li>` : `<li>${i}</li>`).join('')}</ul><a class="btn ${o.best ? 'btn-primary' : 'btn-ghost'}" href="${o.href}">${o.cta}</a></div>`;
write('/pricing/', shell({
  route: '/pricing/',
  title: 'Pricing — Ateron',
  description: `Ateron plans for single photographers and studios. Try every feature free for ${TRIAL_DAYS} days; full refund within ${REFUND_DAYS} days.`,
  extraHead: priceStyle,
  body: `
  <header class="page-head wrap"><span class="eyebrow">Pricing</span><h1>Simple pricing, <span class="grad">made for Indian studios.</span></h1><p>Try every feature free for ${TRIAL_DAYS} days. Buy when you’re ready — and if it isn’t right, get a full refund within ${REFUND_DAYS} days.</p></header>
  <section class="section" style="padding-top:0">
    <div class="wrap-wide">
      <div class="plans">
        ${plan({ name: 'Free trial', price: '₹0', per: `${TRIAL_DAYS} days, every feature`, items: ['Everything in Studio Plus', 'No card needed', 'Read-only after the trial — nothing is deleted'], href: '/download/', cta: 'Download free' })}
        ${plan({ name: fill('Solo'), price: fill('₹ —'), per: fill('[one-time] · [incl./+ GST]'), items: ['1 computer', 'Drive catalogue and search', 'Client workflow tracking', 'Local backups', '-Phone app for your team', '-Cloud backup'], href: '#', cta: 'Buy Solo' })}
        ${plan({ best: true, name: fill('Studio'), price: fill('₹ —'), per: fill('[first year, then ₹ —/year]'), items: ['2 computers (Main + Companion)', 'Everything in Solo', 'Phone app for ' + fill('[5]') + ' team members', 'Team Log', 'Encrypted cloud backup', 'Email and WhatsApp support'], href: '#', cta: 'Buy Studio' })}
        ${plan({ name: fill('Studio Plus'), price: fill('₹ —'), per: fill('[first year, then ₹ —/year]'), items: [fill('[4]') + ' computers', 'Everything in Studio', 'Phone app for ' + fill('[15]') + ' team members', 'Priority support and setup help'], href: '#', cta: 'Buy Studio Plus' })}
      </div>
      <p class="small" style="margin:28px 0 0; max-width:720px">Prices in Indian rupees. Pay by UPI, card, net banking or wallet through Razorpay. Your licence arrives by email within minutes — see our <a href="/terms/">Terms of Sale</a> and <a href="/refund/">Refund Policy</a>. ${fill('[Buy buttons link to Razorpay once the account is approved]')}</p>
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
  <header class="page-head wrap"><span class="eyebrow">FAQ</span><h1>Questions, <span class="grad">answered.</span></h1><p>Can’t find yours? Write to <a href="mailto:${EMAIL}">${EMAIL}</a>.</p></header>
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
    <section><h2>2. What you buy</h2><p>You buy a licence to use the Ateron software for your studio, on the number of computers your plan allows (see <a href="/pricing/">Pricing</a>). The phone app is free and works with a licensed computer. You get a licence to use the software — not ownership of it. You may not copy, resell, share, reverse-engineer or remove the licence checks from the software.</p></section>
    <section><h2>3. Free trial</h2><p>You can try Ateron free for ${TRIAL_DAYS} days before buying. No payment details are needed for the trial.</p></section>
    <section><h2>4. Prices and payment</h2><ul><li>Prices are shown in Indian rupees (₹) on the <a href="/pricing/">Pricing</a> page and ${fill('[include / do not include]')} GST.</li><li>Payments are processed securely by Razorpay (UPI, cards, net banking and wallets). We never see or store your card or bank details.</li><li>${fill('[One-time plans: you pay once. Yearly plans: renew each year unless you cancel; if you don’t renew, the desktop app keeps working but cloud backup and the phone app away from the studio stop until you renew.]')}</li></ul></section>
    <section><h2>5. Delivery</h2><p>Ateron is delivered digitally — nothing is shipped. Right after your payment succeeds, we email your licence to the address you paid with, usually within a few minutes. To activate, open Ateron and choose "Log In with Email" (or enter the licence key from the email). If the email hasn’t arrived within 24 hours, check your spam folder and then write to <a href="mailto:${EMAIL}">${EMAIL}</a>.</p></section>
    <section><h2>6. Refunds</h2><p>You can get a full refund within ${REFUND_DAYS} days of purchase — see our <a href="/refund/">Refund Policy</a>.</p></section>
    <section><h2>7. Your data</h2><p>Ateron catalogues your drives and tracks your client projects; it never uploads your photos or videos. What we collect, why and your rights are explained in our <a href="/privacy/">Privacy Policy</a>. You are responsible for the client information you enter and for keeping your own backups of your drives.</p></section>
    <section><h2>8. Updates and support</h2><p>We fix problems and release updates from time to time; Ateron can update itself. Support is by email at <a href="mailto:${EMAIL}">${EMAIL}</a>, and we aim to reply within ${REPLY}.</p></section>
    <section><h2>9. Ending a licence</h2><p>We may cancel a licence that is used against these terms (for example, shared outside your studio or with its checks removed). If we stop selling Ateron, your licence keeps working on the computers it is active on.</p></section>
    <section><h2>10. No warranty and our liability</h2><p>Ateron is provided "as is". To the fullest extent the law allows, we are not liable for indirect or consequential losses, and our total liability for any claim is limited to what you paid for your licence in the 12 months before the claim. Nothing here limits rights you have under the Consumer Protection Act, 2019 that cannot be limited.</p></section>
    <section><h2>11. Law and disputes</h2><p>These terms are governed by the laws of India. Disputes go to the courts of ${fill('[City]')}. Please contact us first — most problems are solved quickly by email.</p></section>`);

doc('/refund/', 'Refunds', 'Refund and Cancellation Policy', `Ateron refunds: a full refund within ${REFUND_DAYS} days of purchase, how to ask, and how long it takes.`,
  `<p>If Ateron isn’t right for you, you get a full refund within ${REFUND_DAYS} days of buying it. No questions asked.</p>`, `
    <section><p class="meta">Effective ${EFFECTIVE}</p></section>
    <section><h2>How to ask for a refund</h2><ol><li>Within ${REFUND_DAYS} days of your purchase, email <a href="mailto:${EMAIL}">${EMAIL}</a> from the email address you paid with.</li><li>Include your payment ID or licence key (both are in your purchase email).</li></ol></section>
    <section><h2>What happens next</h2><ul><li>We confirm your request within 2 working days.</li><li>The full amount goes back to the same payment method you used (UPI, card, net banking or wallet). Banks usually show it within 5–7 working days after we issue it.</li><li>Your licence is turned off once the refund is issued. Ateron on your computer goes back to read-only; your data stays on your computer.</li></ul></section>
    <section><h2>After ${REFUND_DAYS} days</h2><p>Purchases are not refundable after ${REFUND_DAYS} days, except where the law requires it or a payment was charged by mistake (for example, charged twice) — those we always refund in full.</p></section>
    <section><h2>Cancelling</h2><p>${fill('[One-time purchases: there is nothing to cancel — you are never charged again. Yearly plans: cancel any time before your renewal date by emailing us; you keep access until the end of the period you paid for.]')}</p></section>
    <section><h2>Questions</h2><p>Email <a href="mailto:${EMAIL}">${EMAIL}</a>. See also our <a href="/terms/">Terms of Sale</a>.</p></section>`);

doc('/contact/', 'Contact', 'Contact Us', 'How to reach Ateron: email, phone and business address.',
  `<p>We’re a small team and we read every message.</p>`, `
    <section><h2>Support and sales</h2><ul><li><strong>Email:</strong> <a href="mailto:${EMAIL}">${EMAIL}</a> — we aim to reply within ${REPLY}.</li><li><strong>Phone / WhatsApp:</strong> ${PHONE} (${HOURS})</li></ul></section>
    <section><h2>Business details</h2><ul><li><strong>Business:</strong> ${LEGAL}</li><li><strong>Address:</strong> ${ADDRESS}, India</li><li><strong>GSTIN:</strong> ${fill('[if registered — otherwise remove this line]')}</li></ul></section>
    <section><h2>Privacy and complaints</h2><p>For privacy requests and complaints, our Grievance Officer is reachable at <a href="mailto:${EMAIL}">${EMAIL}</a> — see our <a href="/privacy/">Privacy Policy</a>.</p></section>`);

// Privacy: the live policy's own text (kept in tools/privacy-body.html), in the new layout.
const privacyBody = fs.readFileSync(path.join(__dirname, 'privacy-body.html'), 'utf8');
doc('/privacy/', 'Privacy', 'Privacy Policy', 'How Ateron handles your data: what the Ateron apps and licence server collect, why, where it is stored and your rights.',
  `<p>Effective 7 December 2026 · Applies to Ateron for Windows, Ateron for Mac, the Ateron phone app for iPhone and Android, and ateron.in</p>`, privacyBody);

// ─── 404, robots, sitemap ──────────────────────────────────────────────────
write('/404.html', shell({
  route: '/404.html', title: 'Page not found — Ateron', description: 'This page doesn’t exist.', noindex: true,
  body: `
  <header class="page-head wrap"><span class="eyebrow">404</span><h1>This page isn’t on any drive</h1><p style="margin:0 auto 28px">The link may be old or mistyped.</p><a class="btn btn-primary" href="/">Go to the home page</a></header>`,
}));
const routes = ['/', '/features/', '/pricing/', '/download/', '/faq/', '/contact/', '/terms/', '/refund/', '/privacy/'];
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${SITE}${r}</loc></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(ROOT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('built', routes.length, 'pages + 404');
