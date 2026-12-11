// Builds the three portfolio drafts (a, b, c) from one content source.
// Run: node portfolio-drafts/build.js   → writes portfolio-drafts/{a,b,c}/index.html
// Every business detail lives in SITE below, so a swap takes one edit.
const fs = require('fs');
const path = require('path');

const SITE = {
  name: 'Built by Kristy',
  owner: 'Kristy',
  email: 'hello@builtbykristy.com',          // confirmed by Kring 2026-12-09
  bookingUrl: 'https://calendly.com/builtbykristy/free-website-call', // Kring's Calendly (2026-12-09)
  url: 'https://builtbykristy.com',
  year: 2026,
};

// HVAC pieces are concepts with made-up names: Kring hasn't contacted those businesses yet,
// so no real names; cards link to the renamed concept copies under /work/, never to the pitch demos.
const WORK = [
  { key: 'coolhaven', ping: 'Free estimate · tomorrow, 9–11 AM', name: 'Family HVAC contractor', kind: 'HVAC concept · Orlando, FL', cat: 'HVAC', label: 'Concept', url: 'https://builtbykristy.com/work/coolhaven-air/',
    blurb: 'Warm, photo-led site for a family HVAC team. Service-area page instead of an address, free-estimate form up front.' },
  { key: 'brightline', ping: 'AC repair · tonight, ASAP', name: '24-hour AC repair', kind: 'HVAC concept · Orlando, FL', cat: 'HVAC', label: 'Concept', url: 'https://builtbykristy.com/work/brightline-air/',
    blurb: 'Night-time hero for a round-the-clock AC company, built around one job: get the 2 AM caller to tap the phone number.' },
  { key: 'palmline', ping: 'Service call · today, 3–5 PM', name: 'Downtown AC service', kind: 'HVAC concept · Orlando, FL', cat: 'HVAC', label: 'Concept', url: 'https://builtbykristy.com/work/palmline-air/',
    blurb: 'Clean, bright layout with the rating up top and a booking form that saves every request.' },
  { key: 'halden', ping: 'Burst pipe · tonight, ASAP', name: '24/7 plumber', kind: 'Plumbing concept · Orlando, FL', cat: 'Plumbing', label: 'Concept', url: 'https://builtbykristy.com/work/halden-plumbing/',
    blurb: 'Round-the-clock plumber site that answers the 2 AM panic first: one big call button, then booking for the jobs that can wait.' },
  { key: 'marlowe', ping: 'Water heater · Thursday, 1–3 PM', name: 'Family-run plumber', kind: 'Plumbing concept · Orlando, FL', cat: 'Plumbing', label: 'Concept', url: 'https://builtbykristy.com/work/marlowe-sons-plumbing/',
    blurb: 'Warm, photo-led site for a family plumbing team: a clear price before work starts and a request form for the jobs that can wait.' },
  { key: 'tidewell', ping: 'Burst pipe · 1 AM, ASAP', name: 'Emergency plumber', kind: 'Plumbing concept · Orlando, FL', cat: 'Plumbing', label: 'Concept', url: 'https://builtbykristy.com/work/tidewell-plumbing/',
    blurb: 'Bold, after-dark layout for a round-the-clock plumber: pick the problem, then book or call in one tap.' },
  { key: 'willowbrook', ping: 'New patient check-up · Monday, 9 AM', name: 'Family dental practice', kind: 'Dental concept · Orlando, FL', cat: 'Clinics', label: 'Concept', url: 'https://builtbykristy.com/work/willowbrook-family-dental/',
    blurb: 'Warm, photo-led site for a family dentist: a new-patient welcome offer up top and a simple request form that asks only what the front desk needs.' },
  { key: 'alder', ping: 'First visit · Thursday, 6 PM', name: 'Chiropractic clinic', kind: 'Chiropractic concept · Orlando, FL', cat: 'Clinics', label: 'Concept', url: 'https://builtbykristy.com/work/alder-chiropractic/',
    blurb: 'Calm, editorial site for a chiropractor that explains the first visit step by step, with evening and Saturday booking front and centre.' },
  { key: 'maren', ping: 'Free consultation · Saturday, 2 PM', name: 'Med spa', kind: 'Med spa concept · Orlando, FL', cat: 'Clinics', label: 'Concept', url: 'https://builtbykristy.com/work/maren-aesthetics/',
    blurb: 'Soft, airy site for a small med spa: a free consultation as the first step and clear answers to the questions people are shy to ask.' },
  { key: 'culture', ping: 'Pre-order · 2 Greek yogurts, Friday', name: 'Culture Co.', kind: 'Pre-order site · live business', cat: 'Food & retail', label: 'Live site', url: 'https://builtbykristy.com/culture-co/',
    blurb: 'A real, working ordering site: menu, pre-orders, order tracking and a private desk to publish stock each week.' },
  // Web apps: demo copies with made-up data, no sign-in. Not in the hero stage (app: true).
  { key: 'studiodesk', app: true, name: 'Studio Desk', alt: 'Studio Desk client dashboard, desktop view', kind: 'Client dashboard · private web app', cat: 'Web apps', label: 'Web app', url: 'https://builtbykristy.com/work/studio-desk/',
    blurb: 'One screen for clients, projects, payments, contracts and site traffic. The real one reads a Google Sheet after sign-in; this demo runs on made-up data.' },
  { key: 'culturedesk', app: true, name: 'Culture Co. Desk', alt: 'Culture Co. Desk shop dashboard, desktop view', kind: 'Shop dashboard · live business', cat: 'Web apps', label: 'Web app', url: 'https://builtbykristy.com/work/culture-co-desk/',
    blurb: 'The private desk behind Culture Co.: batches, pre-orders, online orders, who still owes and monthly profit. Demo copy with made-up orders.' },
];

const FUNNELS = [   // one-page sites (a "funnel" or landing page to those who know the term)
  { name: '1-page website', short: '1-page website', price: '$650', time: 'About 7 days',
    desc: 'One focused page built around one offer, like same-day AC repair, with a booking form and tap-to-call button. Also called a landing page or funnel.' },
  { name: '1-page website, standalone', short: '1-page standalone', price: '$650', time: 'About 7 days',
    desc: 'The same simple page, handed over to your own accounts with a how-to guide and 30 days of bug fixes. No monthly fee.' },
];
const FOUNDING = { price: '$350', spots: 3,
  text: 'For my first 3 clients: your 1-page website for $350 instead of $650, in exchange for an honest Google review and permission to share your site as a case study. Add-ons are priced separately.' };
const WEBSITES = [
  { name: 'Multi-page website', short: 'Multi-page', price: '$1,500', time: '2–3 weeks',
    desc: 'Up to 5 pages: home, services, about, reviews and contact, plus privacy, terms and a 404 page.' },
  { name: 'Fully custom website', short: 'Fully custom', price: '$2,500', time: '4–6 weeks',
    desc: '6–12 pages with a page for each service and city, a design made from scratch, and extras like quote calculators.' },
];
const INCLUDED = [
  'Mobile-first design', 'Booking requests kept private, only you see them', 'SSL, the padlock in the browser',
  'Spam protection', 'Basic SEO setup', '2 rounds of changes',
];
const PLANS = [
  { name: 'Basic', price: '$49', per: '/month', tag: 'Keep it running', who: 'For owners who just want the site to work.',
    items: ['Hosting and SSL', 'Security checks and backups', 'Uptime alerts', '30 min of edits a month'] },
  { name: 'Growth', price: '$99', per: '/month', tag: 'Keep it improving', who: 'For businesses running ads or seasonal offers.', featured: true,
    items: ['Everything in Basic', '1 hour of edits a month', 'Monthly report: visits and booking requests'] },
  { name: 'Priority', price: '$179', per: '/month', tag: 'Your web person', who: 'For busy businesses that change often.',
    items: ['Everything in Growth', '2 hours of edits a month', 'Replies within 24 hours', 'A new section or page every 3 months'] },
];
const STANDALONE = { name: 'No monthly plan? Go standalone', price: 'Free', per: 'handover with any build',
  desc: 'I move your site into your own accounts, connect your domain and give you a how-to guide, with 30 days of bug fixes. Edits after that are $50 an hour.' };
// The hero stage cycles websites only.
const HERO = WORK.filter(w => !w.app);
const ADDONS = [
  ['Extra page', '$100', 'One more page, like a new service or city.'],
  ['Copywriting', '$150', 'I write all the words, so you don’t have to.'],
  ['Logo', '$150', 'A simple, clean logo if you don’t have one.'],
  ['Google Business Profile', '$100', 'Set up or tidy your Google Maps listing so locals find you.'],
  ['Calendar booking', '$125', 'Customers pick an exact time slot instead of sending a request.'],
  ['Blog setup', '$200', 'A place for tips and news that helps Google find you.'],
  ['Spanish version', 'from $250', 'The whole site in Spanish too.'],
  ['Rush delivery', '+30%', 'Done in about half the usual time.'],
];
const STEPS = [
  ['Free call', 'A 20-minute chat about your business, your customers and what the site needs to do.'],
  ['Plan and design', 'I map the pages and show you the design before any code is written.'],
  ['Build and test', 'I build it, connect the booking form and test it on phones, tablets and desktops.'],
  ['Launch and care', 'Your site goes live on your domain. Pick a care plan, or take it standalone.'],
];
const FAQ = [
  ['Do I own my website?', 'Yes. The domain is in your name and the site and booking data are yours. If you ever leave, I hand everything over.'],
  ['What do I need to give you?', 'Your logo if you have one, your services, hours, service area and a few photos. If you don’t have photos, I use quality stock images.'],
  ['Is hosting extra?', 'Hosting is included in every care plan. With the standalone option, I set you up on free hosting in your own account.'],
  ['How do I see booking requests?', 'Every request from the booking form is saved securely, and you can see them from a private, logged-in page.'],
];
const POINTS = [
  ['Mobile first', 'Built for customers calling from their phone'],
  ['Booking built in', 'Every request saved, nothing lost'],
  ['Secure by default', 'SSL, spam protection, your leads stay private'],
  ['Clear pricing', 'Fixed quotes, websites from $650'],
];

// ---------- helpers ----------
const ico = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 6.5l8.5 6 8.5-6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
};
// Light webp copies made by make-thumbs.py: stacks use the 720px desktop shot, phones the 400px one.
// Back sheets (later = true) get data-src: decks.js fetches them after the page has loaded, so first paint only pays for the front sheet.
const img = (k, v, alt, later = false) => `<img ${later ? 'data-src' : 'src'}="../shared/work/${k}-${v === 'd' ? 'd-sm' : 'm-sm'}.webp" alt="${alt}"${later ? '' : ' loading="lazy"'} decoding="async">`;
const list = (a, cls = 'checks') => `<ul class="${cls}">${a.map(t => `<li>${ico.check}<span>${t}</span></li>`).join('')}</ul>`;
const priceRow = r => `<div class="price-row"><div><h4>${r.name}</h4><p>${r.desc}</p></div><div class="price-meta"><strong>${r.price}</strong><span>${r.time}</span></div></div>`;

// ---------- variant settings ----------
const V = {
  a: { title: 'Warm editorial', fonts: 'family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Geist:wght@400;500;600',
       logo: `<span>Built by <em>Kristy</em></span>`,
       eyebrow: 'Websites for local service businesses',
       h1: 'Websites that make the phone <em>ring.</em>',
       lead: 'I design and build mobile-first websites for HVAC, home service and local businesses, so customers can find you, trust you and book you.',
       heroVisual: () => `<div class="hero-stack" aria-hidden="true">
          <figure class="frame f1"><i></i>${img('socra','d','')}</figure>
          <figure class="frame f2"><i></i>${img('culture','d','')}</figure>
          <figure class="frame f3"><i></i>${img('baker','d','')}</figure>
          <p class="stack-note">4 live sites, built this season</p></div>` },
  b: { title: 'Trusted local pro', fonts: 'family=Geist:wght@400;500;600;700',
       logo: `<b class="mark">K</b><span>Built by Kristy</span>`,
       eyebrow: 'Web design for local pros',
       h1: 'Your trade is solid. Your website should <em>be too.</em>',
       lead: 'Mobile-first websites for HVAC, plumbing and home service businesses. Built to earn trust in seconds and turn visits into booked jobs.',
       heroVisual: () => `<div class="hero-arch" aria-hidden="true"><span class="swoosh"></span>
          <div class="arch">${img('quickair','m','')}</div>
          <div class="phone">${img('socra','m','')}</div></div>` },
  c: { title: 'Bold studio', fonts: 'family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500',
       logo: `<span>builtby<em>kristy</em></span>`, h1lines: true,
       eyebrow: '// Websites for local business',
       h1: 'Built to book. <em>Built by Kristy.</em>',
       lead: 'Fast, mobile-first websites for US service businesses. Every site comes with a working booking form and SSL, and your leads stay private.',
       heroVisual: () => `<div class="stage" aria-hidden="true">
          <div class="browser"><div class="bar"><i></i><i></i><i></i><span class="url">builtbykristy.com/work</span></div>
            <div class="view">${HERO.map((w,i) => (i ? `<img data-src="../shared/work/${w.key}-d.webp" alt="">` : `<img src="../shared/work/${w.key}-d.webp" alt="" class="on">`)).join('')}</div></div>
          <div class="phone-c"><div class="screen">${HERO.map((w,i) => (i ? `<img data-src="../shared/work/${w.key}-m.webp" alt="">` : `<img src="../shared/work/${w.key}-m.webp" alt="" class="on">`)).join('')}</div></div>
          <div class="ping"><span class="ping-dot"></span><div><b>New booking request</b><small class="ping-text">${WORK[0].ping}</small></div><time>now</time></div>
          <p class="stage-cap">Now showing <b class="cap-name">${WORK[0].name}</b></p>
        </div>` },
};

function page(v) {
  const s = V[v];
  const eb = t => v === 'c' ? '' : `<p class="eyebrow">${t}</p>`;
  const nav = [['#work','Work'],['#services','Services'],['#pricing','Pricing'],['#process','Process'],['#about','About']];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><!-- draft: remove when it replaces the homepage -->
<title>${SITE.name} · Websites for local service businesses</title>
<meta name="description" content="Mobile-first websites for US local service businesses. Booking forms, security and care plans included. Websites from $650.">
<link rel="icon" href="../shared/favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:title" content="${SITE.name} · Websites that book jobs">
<meta property="og:description" content="Mobile-first websites for US local service businesses. Websites from $650.">
<meta property="og:url" content="${SITE.url}/">
<meta property="og:image" content="${SITE.url}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#141210">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${s.fonts}&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../shared/base.css">
<link rel="stylesheet" href="style.css">
${v==='c' ? "<script>if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')</script>" : ''}
</head>
<body class="v-${v}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap nav-row">
    <a class="logo" href="#top">${s.logo}</a>
    <nav class="nav" id="nav" aria-label="Main">
      ${nav.map(([h,t]) => `<a href="${h}">${t}</a>`).join('')}
      <a class="btn btn-primary nav-cta-m" href="${SITE.bookingUrl}" target="_blank" rel="noopener">Book a free call</a>
    </nav>
    <a class="btn btn-primary nav-cta" href="${SITE.bookingUrl}" target="_blank" rel="noopener">Book a call</a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav" aria-label="Open menu">${ico.menu}</button>
  </div>
</header>

<main id="main">
<section class="hero" id="top">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      ${eb(s.eyebrow)}
      <h1>${v==='c' ? '<span class="ln"><span>Built to book.</span></span> <span class="ln"><em>Built by Kristy.</em></span>' : s.h1}</h1>
      <p class="lead">${s.lead}</p>
      <div class="ctas">
        <a class="btn btn-primary btn-lg" href="#work">See my work</a>
        <a class="btn btn-ghost btn-lg" href="#pricing">View pricing</a>
      </div>
      ${v==='c' ? `<dl class="from">${[FUNNELS[0], ...WEBSITES].map(r => `<div><dt>${r.short}</dt><dd>${r.price}</dd></div>`).join('')}</dl>` : ''}
    </div>
    ${s.heroVisual()}
  </div>
</section>

<section class="points" aria-label="What you get">
  <div class="wrap"><ul class="points-list">
    ${POINTS.map(([t,d]) => `<li><span class="pi">${ico.check}</span><div><strong>${t}</strong><span>${d}</span></div></li>`).join('')}
  </ul></div>
</section>

<section class="section work" id="work">
  <div class="wrap">
    <div class="section-head">${eb('Recent work')}<h2>Built for the businesses people call.</h2>
    <p class="sub">Concept sites for Orlando HVAC, plumbing and clinic businesses, a live ordering site for a small food business, and the private dashboards that run behind the scenes. Tap through each stack, then open any one.</p></div>
    <div class="decks">
      ${[...new Set(WORK.map(w => w.cat))].map(cat => { const items = WORK.filter(w => w.cat === cat), n = items.length;
        return `<section class="deck" data-count="${n}" aria-label="${cat} work">
        <header class="deck-head"><h3>${cat}</h3><span class="count">${n} ${items[0].app ? (n === 1 ? 'dashboard' : 'dashboards') : (n === 1 ? 'site' : 'sites')}</span></header>
        <div class="deck-stack">${items.map((w, i) => `<a class="sheet" data-pos="${i}" href="${w.url}" target="_blank" rel="noopener"${i ? ' tabindex="-1" aria-hidden="true"' : ''}>
          ${img(w.key, 'd', i ? '' : (w.alt || `${w.name} website, desktop view`), i > 0)}<span class="sheet-m">${img(w.key, 'm', '', i > 0)}</span></a>`).join('')}</div>
        ${items.map((w, i) => `<div class="deck-item" data-i="${i}" data-name="${w.name}"${w.alt ? ` data-alt="${w.alt}"` : ''}${w.app ? ' data-no-hero' : ` data-ping="${w.ping}"`}>
          <span class="tag">${w.label}</span><h4>${w.name}</h4><p class="kind">${w.kind}</p><p class="blurb">${w.blurb}</p>
          <a class="text-link" href="${w.url}" target="_blank" rel="noopener">${w.app ? 'Open demo' : w.label === 'Concept' ? 'View concept' : 'Open site'} ${ico.arrow}</a></div>`).join('')}
        ${n > 1 ? `<div class="deck-nav" hidden><button type="button" class="deck-btn" data-dir="-1" aria-label="Previous ${items[0].app ? 'web app' : cat + ' site'}">${ico.arrow}</button><span class="pos" aria-live="polite">1 / ${n}</span><button type="button" class="deck-btn" data-dir="1" aria-label="Next ${items[0].app ? 'web app' : cat + ' site'}">${ico.arrow}</button></div>` : ''}
      </section>`; }).join('')}
    </div>
  </div>
</section>

<section class="section services" id="services">
  <div class="wrap">
    <div class="section-head">${eb('Services')}<h2>Two ways to get more calls.</h2></div>
    <div class="svc-grid">
      <article class="svc">${v==='c'?'':'<span class="num">01</span>'}<h3>One-page websites</h3>
        <p>A single page built around one offer, like same-day repair or a free estimate. Great for a new business, ads and seasonal promos.</p>
        ${list(['One clear offer and call to action','Booking form and tap-to-call','Ready in about 7 days'])}</article>
      <article class="svc">${v==='c'?'':'<span class="num">02</span>'}<h3>Multi-page websites</h3>
        <p>A full site that explains what you do, where you work and why people trust you, with a page for every service.</p>
        ${list(['Service, about, reviews and contact pages','Service-area or city pages','Built for Google and for phones'])}</article>
    </div>
  </div>
</section>

<section class="section pricing" id="pricing">
  <div class="wrap">
    <div class="section-head">${eb('Pricing')}<h2>Clear prices, no surprises.</h2>
    <p class="sub">One-time build price, 50% to start and 50% at launch. Then pick a care plan, or take the site standalone at no extra cost.</p></div>
    <div class="price-groups">
      <div class="price-group"><h3>One-page websites</h3>${FUNNELS.map(priceRow).join('')}<div class="founding"><p class="founding-head"><strong>Founding client offer</strong><span>${FOUNDING.price}</span></p><p>${FOUNDING.text}</p></div></div>
      <div class="price-group"><h3>Bigger websites</h3>${WEBSITES.map(priceRow).join('')}</div>
    </div>
    <div class="included"><h3>Every build includes</h3>${list(INCLUDED)}
      <p class="fine">You own your domain. It costs about $15–20 a year, paid at cost.</p></div>

    <h3 class="sub-head">Care plans</h3>
    <div class="plans">
      ${PLANS.map(p => `<article class="plan${p.featured ? ' featured' : ''}">${p.featured ? '<span class="badge">Most popular</span>' : ''}
        <p class="plan-tag">${p.tag}</p><h4>${p.name}</h4><p class="plan-price"><strong>${p.price}</strong>${p.per}</p>
        <p class="who">${p.who}</p>${list(p.items)}</article>`).join('')}
    </div>
    <div class="standalone"><div><h4>${STANDALONE.name}</h4><p>${STANDALONE.desc}</p></div><p class="plan-price"><strong>${STANDALONE.price}</strong> ${STANDALONE.per}</p></div>

    <h3 class="sub-head">Add-ons</h3>
    <dl class="addons">${ADDONS.map(([n,p,d]) => `<div><dt>${n} <span>${p}</span></dt><dd>${d}</dd></div>`).join('')}</dl>
  </div>
</section>

<section class="section process" id="process">
  <div class="wrap">
    <div class="section-head">${eb('Process')}<h2>From first call to live site in four steps.</h2></div>
    <ol class="steps">${STEPS.map(([t,d],i) => `<li><span class="step-n">${i+1}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="section about" id="about">
  <div class="wrap about-grid">
    <figure class="about-photo cutout"><img src="../shared/kristy-cut.webp" alt="Portrait of Kristy, founder of Built by Kristy" width="600" height="746" loading="lazy" decoding="async" onload="this.classList.add('ok')"></figure>
    <div class="about-copy">${eb('About')}<h2>Hi, I’m ${SITE.owner}.</h2>
      <p>I build websites for the businesses people call when something breaks: AC companies, plumbers and the local pros who keep a town running. Most of your customers find you on their phone, in a hurry, so I design for that first.</p>
      <p>You work with me directly, from the first call to launch day and after. No account managers, no templates, and no surprise invoices.</p>
      ${list(['Mobile-first, every time','Security set up properly, not as an afterthought','Plain-English updates, no tech jargon'])}
    </div>
  </div>
</section>

<section class="section faq">
  <div class="wrap faq-grid">
    <div class="section-head">${eb('Questions')}<h2>Good to know.</h2></div>
    <div class="faq-list">${FAQ.map(([q,a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  </div>
</section>

<section class="cta" id="contact">
  <div class="wrap cta-inner">
    <div><h2>Ready for a website that books jobs?</h2><p>Tell me about your business. I reply within one business day with ideas and a fixed quote.</p></div>
    <div class="cta-actions"><a class="btn btn-primary btn-lg" href="${SITE.bookingUrl}" target="_blank" rel="noopener">Book a free call</a>
      <a class="cta-mail" href="mailto:${SITE.email}">${ico.mail}${SITE.email}</a></div>
  </div>
</section>
</main>

<footer class="site-footer">
  <div class="wrap foot-grid">
    <div><a class="logo" href="#top">${s.logo}</a><p>Websites for local service businesses.</p></div>
    <nav aria-label="Footer">${nav.map(([h,t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
    <div><a href="mailto:${SITE.email}">${SITE.email}</a></div>
  </div>
  <div class="wrap foot-base"><span>© ${SITE.year} ${SITE.name}</span>${PROD ? `<a href="mailto:${SITE.email}">${SITE.email}</a>` : `<span>Draft ${v.toUpperCase()}: ${s.title}</span>`}</div>
</footer>
<script src="../shared/menu.js" defer></script><script src="../shared/decks.js" defer></script>${v==='c' ? '<script src="motion.js" defer></script>' : ''}
</body>
</html>`;
}

let PROD = false;
for (const v of Object.keys(V)) {
  fs.mkdirSync(path.join(__dirname, v), { recursive: true });
  fs.writeFileSync(path.join(__dirname, v, 'index.html'), page(v));
}
console.log('built a, b, c');

// Production build of the chosen look (C) → dist/index.html + dist/assets/, ready for the site root.
PROD = true;
const dist = path.join(__dirname, 'dist'), assets = path.join(dist, 'assets');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(assets, 'work'), { recursive: true });
let html = page('c')
  .replace(/<meta name="robots"[^>]*>(<!--[^>]*-->)?\n?/, '')
  .replace(/\.\.\/shared\//g, 'assets/')
  .replace('href="style.css"', 'href="assets/style.css"')
  .replace('src="motion.js"', 'src="assets/motion.js"')
  // Self-hosted Geist (latin, variable): no trip to Google's two font servers, and the files start downloading with the HTML.
  .replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">.*\n<link href="https:\/\/fonts\.googleapis\.com[^>]*>/,
    `<link rel="preload" href="assets/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<style>@font-face{font-family:'Geist';font-style:normal;font-weight:100 900;font-display:swap;src:url(assets/fonts/geist.woff2) format('woff2')}@font-face{font-family:'Geist Mono';font-style:normal;font-weight:100 900;font-display:swap;src:url(assets/fonts/geist-mono.woff2) format('woff2')}</style>`)
  // the first hero screenshot is what visitors see first: fetch it ahead of everything else
  .replace('alt="" class="on">', 'alt="" class="on" fetchpriority="high">');
for (const f of ['base.css', 'menu.js', 'decks.js', 'favicon.svg', 'kristy.jpg', 'kristy-cut.webp']) fs.copyFileSync(path.join(__dirname, 'shared', f), path.join(assets, f));
for (const f of ['style.css', 'motion.js']) fs.copyFileSync(path.join(__dirname, 'c', f), path.join(assets, f));
for (const w of WORK) for (const v of w.app ? ['d-sm', 'm-sm'] : ['d', 'd-sm', 'm', 'm-sm']) {
  const f = path.join(__dirname, 'shared/work', `${w.key}-${v}.webp`);
  if (!fs.existsSync(f)) throw new Error(`Missing ${w.key}-${v}.webp: run python portfolio-drafts/make-thumbs.py`);
  fs.copyFileSync(f, path.join(assets, 'work', `${w.key}-${v}.webp`));
}
// Cache-bust: each asset URL gets ?v=<content hash>, so a visitor never mixes new HTML with an old cached CSS/JS/image.
const crypto = require('crypto');
html = html.replace(/(["(])(assets\/[^"')?\s]+)/g, (m, q, p) => {
  const f = path.join(dist, p);
  return fs.existsSync(f) ? `${q}${p}?v=${crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8)}` : m;
});
fs.writeFileSync(path.join(dist, 'index.html'), html);
fs.copyFileSync(path.join(__dirname, 'shared', 'og.jpg'), path.join(dist, 'og.jpg'));
fs.mkdirSync(path.join(assets, 'fonts'), { recursive: true });
for (const f of ['geist.woff2', 'geist-mono.woff2']) fs.copyFileSync(path.join(__dirname, 'shared/fonts', f), path.join(assets, 'fonts', f));
console.log('built dist/');
