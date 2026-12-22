// Builds the Hi-Spec Roofing Systems Ltd website into dist/: one layout, a home page and a page per service.
// Content: content/site.json (details), content/images.json (their own photos, copied from their current
// site). Every word below comes from their current website.
// site.json heroImg (a..d) and carousel (a..d) pick the hero picture and carousel style. PREVIEWS=1 also writes
// preview-hero-N.html and preview-carousel-X.html so Dean can compare them.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const site = JSON.parse(await readFile('content/site.json', 'utf8'));
const imgs = existsSync('content/images.json') ? JSON.parse(await readFile('content/images.json', 'utf8')) : {};
const HERO_IMG = process.env.HERO_IMG ?? site.heroImg ?? 'c';
const HERO_T = site.heroFx ?? '1';
const CAR_V = site.carousel ?? process.env.CAROUSEL ?? 'a';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const heroSet = (k, fg = '') => ({ src: `img/hero-${k}${fg}-1600.webp`, srcset: `img/hero-${k}${fg}-960.webp 960w, img/hero-${k}${fg}-1600.webp 1600w, img/hero-${k}${fg}-2400.webp 2400w` });
const HERO = { ...heroSet(HERO_IMG), w: 2400, h: 1355 };
const has = (k) => Boolean(imgs[k]);
const pic = (k, alt, { eager = false, sizes = '(max-width: 860px) 100vw, 50vw', cls = '' } = {}) => {
  const i = k === 'hero' ? HERO : imgs[k];
  if (!i) return `<div class="ph-empty${cls ? ' ' + cls : ''}" role="img" aria-label="${esc(alt)}"></div>`;
  return `<img${cls ? ` class="${cls}"` : ''} src="${i.src}"${i.srcset ? ` srcset="${i.srcset}" sizes="${sizes}"` : ''} width="${i.w}" height="${i.h}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
};
const arrow = `<svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true"><path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`;
const phoneIcon = `<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>`;
// headline whose lines rise out of a mask, as in Dean's reference video. --chars sizes it to fit its box.
const plain = (l) => l.replace(/&amp;/g, '&').replace(/<[^>]+>/g, '');
const lines = (arr, tag = 'h2', cls = 'display') =>
  `<${tag} class="${cls} lines" style="--chars:${Math.max(...arr.map((l) => plain(l).length))}">${arr.map((l) => `<span class="ln"><span>${l}</span></span>`).join('')}</${tag}>`;
const head = (label, title) => `<div class="sec-head"><p class="label" data-rise>${label}</p>${lines(title)}</div>`;
const callBtn = (cls = 'btn') => `<a class="${cls}" href="tel:${site.phoneIntl}">${phoneIcon}<span>Call ${site.phone}</span></a>`;
const quoteBtn = (cls = 'btn ghost') => `<a class="${cls}" href="contact.html#enquiry">Get a quote ${arrow}</a>`;

const SERVICES = [
  {
    file: 'flat-roofing.html', name: 'Flat Roofing', short: 'Flat roofing', img: '58322797',
    blurb: 'Over 20 years of experience on all project designs, from major industrial buildings to the small domestic development or refurbishment.',
    title: ['Flat', 'roofing'],
    intro: [
      'A flat roofing solution that not only looks good but lasts. If you have a leaking roof, are looking to smarten up your home or need some roofing advice, then we can help.',
      'Suitable for new build, refurbishments, contemporary or heritage properties, trust Hi-Spec Roofing Systems to provide a solution. Whatever your flat roof requirement, you can feel confident that our installation will give you a flat roof solution that not only looks good, but is virtually maintenance free.',
    ],
    hero: '19919906',
    blocks: [
      { h: 'Single ply systems', img: '58524290', p: [
        'Fleece-backed, fully adhered single ply membrane systems are used in conjunction with the appropriate adhesives and primers to bond each layer of the build-up to the adjacent layer. This system can be used in a warm or cold roof application and over a range of substrates including concrete, plywood or profiled metal decking.',
        'Roofing membranes are very versatile and therefore ideal for almost any kind of roofing project, from new extensions to the replacement or refurbishment of existing roof coverings, to bay windows and garages.',
      ], links: [['mechanically-fastened.html', 'Mechanically fastened'], ['fully-adhered.html', 'Fully adhered'], ['roof-finishes.html', 'Ballasted or paved'], ['green-roofs.html', 'Green and brown roofs'], ['roof-finishes.html', 'Standing seam'], ['contact.html#enquiry', 'Roofing refurbishment']] },
      { h: 'Liquid plastic system', img: '19924621', p: ['Liquid plastic roofing systems are a completely seamless, waterproof roofing membrane which can be achieved without the use of heat or naked flame.'], list: [
        'Tough and elastomeric, so they can withstand thermal and structural movement',
        'Easily applied over complex details and free from joints, fixtures and seams',
        'Can be applied over the existing roof coating without removing the old material, so it suits most roof designs',
        'Resistant to foot traffic, UV degradation and airborne pollutants',
        'Guaranteed to last 10, 15, 20 or 25 years depending on the process used',
        'Available in a range of colours, and with an anti-slip surface',
        'Insulated roof systems are available',
      ] },
      { h: 'Felt roofing systems', img: '19925465', p: ['Bitumen felt, torch-on waterproofing system for flat or pitched roofs.'] },
    ],
  },
  {
    file: 'pitched-roofing.html', name: 'Pitched Roofing', short: 'Pitched roofing', img: '20461294',
    blurb: 'Slate, clay and concrete roof coverings, backed by design services, costing advice, manufacturer partnering and system guarantees.',
    title: ['Pitched', 'roofing'],
    intro: [
      'A pitched roofing solution that not only looks good but lasts. If you have a leaking roof, are looking to smarten up your home or need some roofing advice, then we can help.',
      'Suitable for new build, refurbishments, contemporary or heritage properties, trust Hi-Spec Roofing Systems to provide a solution. Whatever your roofing requirement, you can feel confident that our installation will give you a roofing solution that not only looks good, but is virtually maintenance free and will last for many years to come.',
    ],
    hero: '20461294',
    blocks: [
      { h: 'Roof tiling', img: '20522763', p: ['For your extension or new build we offer a wide variety of concrete and clay roof coverings, suitable for roof pitches from 15°. We have 7 standard profiles, textures and colours, and they all achieve the lowest environmental impact A+ rating. The manufacturers’ criteria for installation and our approved membership with the Confederation of Roofing Contractors allow us to offer 15 year system installation certified warranties and a 10 year workmanship and insolvency warranty.'] },
      { h: 'Slate', img: '19930176', p: [
        'Slate is a creation of nature formed over millions of years, making it an exceptional environmentally friendly option for roofing. Although a non-renewable resource, its availability is unlimited and when quarried responsibly its use in our industry has very little environmental impact. BREEAM rates the process for roofing slate at ‘A’, showing very little impact, and the ICE (Inventory of Carbon & Energy) gives a more objective result that is far less again.',
        'Hi-Spec Roofing Systems Ltd only install slate with CE markings that has received a W1-S1-T1 classification in the three key performance tests set by EN 12326. This allows us to offer 30, 50, 75 and 100 year system warranties with optional 10 and 20 year workmanship and insolvency cover.',
      ] },
      { h: 'Clay and concrete tiles', img: '19930261', p: ['Clay tiles and concrete tiles in a choice of profiles, textures and colours, for extensions, new builds and re-roofs.'] },
    ],
  },
  {
    file: 'mechanically-fastened.html', name: 'Mechanically Fastened', short: 'Mechanically fastened', img: '58524293', group: 'Single ply',
    blurb: 'Reinforced single ply membrane, mechanically fixed, for warm or cold roofs over metal decking, plywood and concrete.',
    title: ['Mechanically', 'fastened'],
    intro: ['A reinforced single ply, mechanically fastened membrane system, used in conjunction with the appropriate fixings to secure the membrane to the substrate:'],
    introList: ['Washers', 'PVC fixing discs', 'Adhesives'],
    hero: '58524293',
    blocks: [
      { h: 'Side-lap fixing', p: [
        'Reinforced membrane can also be mechanically side-lap fixed as an alternative option, or fixed with the PVC fixing disc system. In this build-up, the membrane and insulation are secured independently.',
        'These systems can be used in a warm or cold roof application and over a range of substrates including profiled metal decking, plywood and concrete.',
      ] },
    ],
  },
  {
    file: 'fully-adhered.html', name: 'Fully Adhered Roofing', short: 'Fully adhered', img: '39613252', group: 'Single ply',
    blurb: '20 and 25 year system warranties with a 10 year workmanship and insolvency warranty, through our approved CORC membership.',
    title: ['Fully', 'adhered'],
    intro: ['The manufacturers’ criteria for installation and our approved membership with the Confederation of Roofing Contractors allow us to offer 20 and 25 year system installation certified warranties and a 10 year workmanship and insolvency warranty.'],
    hero: '39613252',
    gallery: { h: 'A recent job, old and new', keys: ['39613252', '39613337', '39613340', '39613343', '39613346'] },
  },
  {
    file: 'green-roofs.html', name: 'Green & Brown Roofs', short: 'Green & brown roofs', img: '28370047', group: 'Single ply',
    blurb: 'Living roofs that hold back rainwater, add insulation and give wildlife a home. Recent Fatra installations.',
    title: ['Green &amp; brown', 'roofs'],
    intro: [
      'A green roof is a roof that is partially or completely covered with vegetation and living. It generally includes additional layers such as a drainage layer and filter fleece, or the same in modular tray form.',
      'Green roofs are a popular way of bringing nature into a city or urban environment and can serve several purposes for a building: rainwater attenuation, additional insulation, a habitat for wildlife, an attractive landscape, and lower urban air temperatures.',
    ],
    hero: '28370047',
    gallery: { h: 'A recent Fatra green roof installation', keys: ['28370047', '28370052', '28370061', '28370057'] },
  },
  {
    file: 'roof-finishes.html', name: 'Single-Ply Roof Finishes', short: 'Standing seam &amp; finishes', img: '48511483', group: 'Single ply',
    blurb: 'PVC standing seam profiles give the look of a metal standing seam roof, without the cost or on-site welding.',
    title: ['Standing seam', '&amp; finishes'],
    intro: ['PVC standing seam profiles offer the designer the opportunity to replicate the visual effect of a metal standing seam roof, but without the inherent costs and on-site welding often associated with metal standing seam. The triangular profiles can be applied to both new build and refurbishment projects.', 'We also finish single ply roofs as ballasted or paved roofs.'],
    hero: '48511483',
  },
  {
    file: 'rainwater.html', name: 'Rainwater Systems', short: 'Rainwater', img: '19885417',
    blurb: 'Gutters and downpipes in plastic, cast iron or aluminium, available in most colours.',
    title: ['Rainwater', 'systems'],
    intro: [
      'Gutters and downpipes need clearing out at least once a year, depending on the amount of overhanging foliage and moss on your roof.',
      'We recommend paying particular attention to the downpipe bends. In our experience these are the areas most likely to become clogged with debris and stop rainwater flowing into your drain or soakaway.',
    ],
    hero: '19885417',
    blocks: [
      { h: 'Choosing a system', img: '19885486', p: [
        'Plastic, cast iron or aluminium systems are available in most colours. The choice of a rainwater system often comes down to two decisions: domestic or commercial, and looks.',
        'Half round and square systems are generally used for domestic properties, although Ogee and Sovereign give a more attractive look. The half round system is available in 75mm for sheds or garages and 150mm for commercial use. As well as 150mm half round, deep capacity gutter is also available for commercial applications. Sovereign and Ogee can be used on commercial applications, although flow requirements should be checked.',
        'A full range of fittings comes with each rainwater profile, for a complete roof drainage solution. All rainwater products are manufactured from PVCu in line with a Quality Management System to BSEN ISO 9002 (certificate no FM00318).',
      ] },
    ],
  },
  {
    file: 'roofline.html', name: 'Roofline', short: 'Roofline', img: '19886404',
    blurb: 'New fascias, soffits, bargeboards, guttering and downpipes and, where needed, cladding and dry verge.',
    title: ['Roofline'],
    intro: [
      'Roofline is the replacement of your home’s fascias, soffits, bargeboards, guttering and downpipes and, where required, cladding and dry verge.',
      'PVCu rooflines are an affordable investment for your home. With our competitive pricing, expert installation and over 20 years’ experience, we’ll make sure you get the best value for money. We install on domestic properties for homeowners, and supply and install roofline products for many commercial properties, working with construction and property development companies.',
      'An easy wipe-clean PVCu outer skin means you never have to worry about rotting timbers, painting or expensive maintenance.',
    ],
    hero: '19886404',
    blocks: [
      { h: 'Fascias and soffits', img: '20130360', p: [
        'Soffits and fascias are an integral part of the roofline system, enclosing and protecting the underside of the roof edge while ventilating the inner roof area to reduce the risk of trapped moist air.',
        'We offer a wide range of fascia and reveal liners and full replacement or new-build fascias, in a choice of styles, sizes and colours to suit any building. To suit both traditional and contemporary homes, our profiles come in a choice of four woodgrain finishes that give the look of timber without the upkeep.',
        'PVC roofline and rainwater systems are fixed using colour-matched plastic-headed pins and nails that blend into the profile and complement the overall look of the installation.',
      ] },
      { h: 'Our roofline values', list: ['A focus on excellent customer service', 'Helpful and friendly staff', 'The highest level of workmanship'] },
    ],
    gallery: { h: 'White, woodgrain and soffit', keys: ['20130291', '20130334', '20130360'] },
  },
  {
    file: 'planning-advice.html', name: 'Planning Permission Advice', short: 'Planning advice', img: '20459884',
    blurb: 'An architect and local authority planning service, to save you time and money from the very first stage.',
    title: ['Planning', 'advice'],
    intro: [
      'An architect and local authority planning service is available.',
      'Qualified tradespeople help individuals and businesses throughout Fife and the surrounding areas with all parts of the planning process. We are here to help you realise the potential of your property or to protect your interests. Our aim is to save you time and money by giving you the important information at the very first stage.',
    ],
    hero: '20459884',
    gallery: { h: 'Planning services', keys: ['20462273', '20462301'] },
  },
];

const PROJECTS = [
  ['58323032', 'North Queensferry', 'Repeat customer'], ['58323033', 'Edinburgh', 'Marley Mendip'], ['58323034', 'Edinburgh', 'Hotel refurb'],
  ['58323047', 'St Andrews', 'Flat roof'], ['58323048', 'Fife', 'New garage roof'], ['58323052', 'Aberfoyle', 'Standing seam'],
  ...Array.from({ length: 27 }, (_, i) => `583230${35 + i}`).filter((k) => !['58323047', '58323048', '58323052'].includes(k)).map((k) => [k, 'Fife & Edinburgh', 'Recent project']),
];

const NAV = [
  ['index.html#services', 'Services'],
  ['projects.html', 'Projects'],
  ['index.html#about', 'About'],
  ['community.html', 'Community'],
  ['contact.html', 'Contact'],
];

function layout({ file, title, description, body, home = false, tone = 'light' }) {
  const nav = NAV.map(([f, l]) => `<a href="${f}"${f === file ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  const drawer = [['index.html', 'Home'], ...SERVICES.map((s) => [s.file, s.short]), ['projects.html', 'Projects'], ['community.html', 'Community'], ['contact.html', 'Contact']]
    .map(([f, l]) => `<a href="${f}"${f === file ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  return `<!doctype html>
<html lang="en-GB" class="${home ? 'home' : 'inner'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0d0d0d">
<link rel="icon" href="img/favicon.png">
<link rel="preload" as="image" href="img/logo-solid.png">
<link rel="preload" as="font" type="font/woff2" href="fonts/inter-tight-latin-wght-normal.woff2" crossorigin>
<link rel="stylesheet" href="css/site.css">
${home ? `<link rel="preload" as="image" media="(min-aspect-ratio: 1/1)" href="img/hero-w-1600.webp" imagesrcset="img/hero-w-960.webp 960w, img/hero-w-1600.webp 1600w, img/hero-w-2400.webp 2400w" imagesizes="100vw"><link rel="preload" as="image" media="(max-aspect-ratio: 1/1)" href="img/hero-p-1200.webp" imagesrcset="img/hero-p-720.webp 720w, img/hero-p-1200.webp 1200w, img/hero-p-1600.webp 1600w" imagesizes="100vw">` : ''}
<script>
  // Loading screen on the first visit; the same sheet covers the page and lifts again between pages.
  (function () { var h = document.documentElement, s = sessionStorage; h.classList.add('js');
    var nav = false, seen = false; try { nav = s.getItem('hs-nav'); seen = s.getItem('hs-seen'); s.removeItem('hs-nav'); } catch (e) {}
    if (nav) h.classList.add('ld-done', 'pt-arrive'); else if (seen) h.classList.add('ld-done'); if (/shot/.test(location.search)) h.classList.add('ld-done', 'shot'); })();
</script>
</head>
<body>
<div id="pt" aria-hidden="true"><div class="pt-half pt-a"><span class="pt-logo"></span></div><div class="pt-half pt-b"><span class="pt-logo"></span></div></div>
<div id="loader" aria-hidden="true">
  <div class="ld-sheet"></div>
  <div class="ld-box"><div class="ld-mark"></div><div class="ld-name">Hi-Spec Roofing Systems</div><div class="ld-count">001</div><div class="ld-bar"><i></i></div></div>
</div>
<header class="head" id="head" data-tone="${tone}">
  <div class="wrap head-in">
    <a class="brand" href="index.html" aria-label="${esc(site.name)}, home"><span class="brand-mark"></span><span class="brand-name">Hi-SPEC ROOFING</span></a>
    <nav class="nav" aria-label="Main">${nav}</nav>
    <a class="call" href="tel:${site.phoneIntl}"><span class="call-ico">${phoneIcon}</span><span>${site.phone}</span></a>
    <button class="menu-btn" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
  </div>
</header>
<div class="drawer" aria-hidden="true"><nav>${drawer}</nav><div class="drawer-foot">${callBtn('btn')}<a class="label" href="tel:${site.mobileIntl}">Mobile ${site.mobile}</a><a class="label" href="mailto:${site.email}">${site.email}</a></div></div>
<main id="main">
${body}
</main>
${footer()}
<a class="call-bar" href="tel:${site.phoneIntl}">${phoneIcon} Call ${site.phone}</a>
<script src="js/site.js" defer></script>
</body>
</html>`;
}

function footer() {
  return `<footer class="foot">
  <div class="wrap">
    <div class="foot-top">
      <div><a class="brand" href="index.html"><span class="brand-mark"></span><span class="brand-name">Hi-Spec<b>Roofing Systems Ltd</b></span></a>
        <p class="foot-note">Approved flat and pitched roofing specialists in Dunfermline, working across ${site.areas.slice(0, -1).join(', ')} and ${site.areas.at(-1)}.</p></div>
      <div><h4 class="label">Visit</h4><ul>${site.address.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div>
      <div><h4 class="label">Talk to us</h4><ul><li><a href="tel:${site.phoneIntl}">${site.phone}</a></li><li><a href="tel:${site.mobileIntl}">${site.mobile}</a></li><li><a href="mailto:${site.email}">Email us</a></li></ul></div>
      <div><h4 class="label">Services</h4><ul>${SERVICES.map((s) => `<li><a href="${s.file}">${s.short}</a></li>`).join('')}</ul></div>
    </div>
    <div class="foot-big" aria-hidden="true">HI-SPEC</div>
    <div class="foot-base label"><span>© ${new Date().getFullYear()} ${esc(site.name)}</span><span>Dunfermline, Fife</span></div>
  </div>
</footer>`;
}

const cta = () => `
<section class="cta">
  <div class="wrap cta-in">
    <div><p class="label" data-rise>Free advice and quotes</p>${lines(['Let’s talk', 'about your roof'])}</div>
    <div class="cta-row" data-rise>${callBtn('btn lg')}${quoteBtn('btn lg ghost')}<p class="cta-note">Or call the mobile on <a href="tel:${site.mobileIntl}">${site.mobile}</a></p></div>
  </div>
</section>`;

const marquee = () => {
  const words = ['Flat roofing', 'Pitched roofing', 'Single ply', 'Slate', 'Green roofs', 'Rainwater', 'Roofline', 'Liquid plastic'];
  const photos = ['58323057', '19930176', '58524293', '39613252', '28370047', '48511483', '28370052', '39613340'];
  const run = words.map((w, i) => `<span class="mq-word">${w}</span><span class="mq-pic">${pic(photos[i], '', { sizes: '200px' })}</span>`).join('');
  return `<section class="marquee" aria-label="Our services" data-marquee><div class="mq-track">${run}${run}</div></section>`;
};

// carousels move on their own (a loop that pauses while a finger or the mouse is on it)
const carousel = (list, v = CAR_V, label = 'Project photos') => {
  const cards = list.filter(([k]) => has(k)).map(([k, place, what], i) => `<figure class="cr-card"><div class="cr-img">${pic(k, `${what}, ${place}`, { sizes: '(max-width: 700px) 70vw, 26vw', eager: i < 5 })}</div><figcaption><span class="num">${String(i + 1).padStart(2, '0')}</span><b>${what}</b><span class="label">${place}</span></figcaption></figure>`).join('');
  return `<div class="carousel cv-${v}" data-carousel role="region" aria-label="${label}"><div class="cr-track">${cards}${cards.replace(/<figure class="cr-card">/g, '<figure class="cr-card" aria-hidden="true">')}</div></div>`;
};

const gallery = (keys, label) => `<div class="gal">${keys.filter(has).map((k, i) => `<figure class="gal-item" data-rise>${pic(k, `${label} ${i + 1}`)}</figure>`).join('')}</div>`;

const badges = `<div class="badges">
  <div class="badge" data-rise><b>CORC</b><span>Confederation of Roofing Contractors member</span></div>
  <div class="badge" data-rise><b>Fatra</b><span>Approved single ply and green roof installer</span></div>
  <div class="badge" data-rise><b>MyBuilder</b><span>Reviews and referrals from our customers</span></div>
</div>`;

const form = () => `<form class="form" id="enquiry" data-endpoint="${esc(site.formEndpoint)}" novalidate>
  <div class="field"><label class="label" for="f-name">Name</label><input id="f-name" name="name" required autocomplete="name"></div>
  <div class="field"><label class="label" for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" required autocomplete="tel"></div>
  <div class="field"><label class="label" for="f-email">Email</label><input id="f-email" name="email" type="email" required autocomplete="email"></div>
  <div class="field"><label class="label" for="f-post">Postcode</label><input id="f-post" name="postcode" autocomplete="postal-code"></div>
  <div class="field full"><label class="label" for="f-type">What do you need?</label><select id="f-type" name="service" required><option value="">Choose one</option>${SERVICES.map((s) => `<option>${s.name.replace('&amp;', '&')}</option>`).join('')}<option>Roof repair or leak</option><option>Something else</option></select></div>
  <div class="field full"><label class="label" for="f-msg">Tell us about your roof</label><textarea id="f-msg" name="message" rows="4" required></textarea></div>
  <div class="full form-end"><button class="btn" type="submit">Send enquiry ${arrow}</button><p class="label">We will get back to you as soon as possible.</p></div>
  <p class="done full">Thank you. Your message has been sent and we will be in touch as soon as possible.</p>
</form>`;

/* ---------------- hero: HI-SPEC ROOFING over the roofer, four ways in ---------------- */
const TAGS = {
  'flat-roofing.html': 'Single ply, liquid plastic and felt, for homes and industrial buildings.',
  'pitched-roofing.html': 'Slate, clay and concrete tiles for new builds and re-roofs.',
  'mechanically-fastened.html': 'Reinforced single ply, fixed for warm or cold roofs.',
  'fully-adhered.html': '20 and 25 year system warranties through CORC.',
  'green-roofs.html': 'Living roofs, installed with Fatra.',
  'roof-finishes.html': 'PVC standing seam, ballasted and paved finishes.',
  'rainwater.html': 'Gutters and downpipes, in most colours.',
  'roofline.html': 'Fascias, soffits, bargeboards and dry verge.',
  'planning-advice.html': 'Architect and planning help from the very first stage.',
};

/* ---------------- hero: HI-SPEC sits in the sky behind the cottage, ROOFING in front, Systems written on ---------------- */
const chars = (w) => [...w].map((c, i) => `<span class="ch" style="--i:${i}">${c}</span>`).join('');
// wide picture for laptops and landscape tablets, tall picture for phones, portrait tablets and the Fold
const HPIC = (fg = '') => `<picture><source media="(max-aspect-ratio: 1/1)" srcset="img/hero-p${fg}-720.webp 720w, img/hero-p${fg}-1200.webp 1200w, img/hero-p${fg}-1600.webp 1600w" sizes="100vw"><img class="${fg ? 'hero-cut' : 'hero-pic'}" src="img/hero-w${fg}-1600.webp" srcset="img/hero-w${fg}-960.webp 960w, img/hero-w${fg}-1600.webp 1600w, img/hero-w${fg}-2400.webp 2400w" sizes="100vw" width="2400" height="1350" alt=""${fg ? '' : ' fetchpriority="high"'}></picture>`;
const hero = (k = HERO_IMG, t = HERO_T) => `
<section class="hero hx-${t}" data-hero data-ridge-w="${site.heroRidge?.w ?? .45}" data-ridge-p="${site.heroRidge?.p ?? .45}">
  <div class="hero-scene" data-hero-scene role="img" aria-label="A Hi-Spec roofer working on the slate roof of a Highland stone cottage on a sunny day">
    <div class="hero-layer hero-bg">${HPIC()}</div>
    <div class="hero-back" aria-hidden="true"><span class="hb">${chars('HI-SPEC')}</span></div>
    <div class="hero-layer hero-fg">${HPIC('-fg')}</div>
    <div class="hero-shade"></div>
  </div>
  <div class="wrap hero-front">
    <h1 class="hero-title" aria-label="Hi-Spec Roofing Systems"><span class="hr" aria-hidden="true"><span class="hr-in">ROOFING</span></span><span class="hs" aria-hidden="true">Systems</span></h1>
    <div class="hero-side">
      <p>Flat, pitched and green roofing across Fife, Edinburgh and beyond. Warranties up to 20 years.</p>
    </div>
  </div>
</section>`;

/* ---------------- pages ---------------- */
const pages = {};

pages['index.html'] = {
  title: `${site.name} | Flat and pitched roofing in Dunfermline, Fife and Edinburgh`,
  description: 'Approved flat roofing and pitched roofing specialists in Dunfermline. Single ply, liquid plastic, slate, tiles, green roofs, rainwater and roofline, with system warranties up to 20 years.',
  home: true,
  tone: 'dark',
  body: homeBody(),
};

function homeBody(k = HERO_IMG, t = HERO_T) { return `
${hero(k, t)}

${marquee()}

<section class="pad" id="about">
  <div class="wrap grid-sec">
    ${head('Twelve years and counting', ['About', 'us'])}
    <div class="sec-body">
      <p class="prose lead" data-rise>A registered roofing company for twelve years, and now a limited company. Our qualified team is fully insured and approved by manufacturers and national roofing associations, so every roof comes with a proper warranty.</p>
      <div class="stats">
        <div class="stat" data-rise><b data-count="12">12</b><span class="label">Years as a registered company</span></div>
        <div class="stat" data-rise><b data-count="70">70</b><span class="label">Years of combined knowledge</span></div>
        <div class="stat" data-rise><b data-count="20">20</b><span class="label">Year system warranties</span></div>
        <div class="stat" data-rise><b data-count="35" data-suffix="+">35+</b><span class="label">Year flat roof life expectancy</span></div>
      </div>
    </div>
  </div>
</section>

<section class="pad tint" id="services">
  <div class="wrap grid-sec">
    <div class="sec-head"><p class="label" data-rise>From garages to industrial buildings</p>${lines(['Our', 'services'])}<a class="btn sm" href="contact.html#enquiry" data-rise>Get a quote ${arrow}</a></div>
    <div class="sec-body">
      <ol class="svc-list">
        ${SERVICES.map((s, i) => `<li class="svc" data-rise><a href="${s.file}">
          <span class="num">${String(i + 1).padStart(2, '0')}</span>
          <span class="svc-name">${s.short}</span>
          <span class="svc-blurb">${TAGS[s.file] ?? s.blurb}</span>
          <span class="svc-img">${pic(s.img, '', { sizes: '160px' })}</span>
          <span class="svc-go">${arrow}</span>
        </a></li>`).join('')}
      </ol>
    </div>
  </div>
</section>

<section class="pad projects" id="projects">
  <div class="wrap split-head">${head('Take a look at our work', ['Recent', 'projects'])}<a class="arrow-link" href="projects.html" data-rise>All projects ${arrow}</a></div>
  ${carousel(PROJECTS.slice(0, 14), CAR_V)}
</section>

<section class="pad tint">
  <div class="wrap grid-sec">
    ${head('Warranties you can lean on', ['Approved', 'installer'])}
    <div class="sec-body">
      ${badges}
      <div class="areas-row"><p class="label">Areas we cover</p><ul class="areas">${site.areas.map((a) => `<li data-rise>${a}</li>`).join('')}</ul></div>
    </div>
  </div>
</section>

${cta()}`; }

if (process.env.PREVIEWS) for (const [n, k] of [['1', 'e'], ['2', 'e'], ['3', 'e'], ['4', 'e']]) pages[`preview-hero-${n}.html`] = { ...pages['index.html'], title: `Hero option ${n}`, body: homeBody(k, n) };

const pageHero = ({ label, title, intro, introList, img, alt, buttons = true }) => {
  const big = img && (imgs[img]?.w ?? 0) >= 700;
  return `
<section class="page-hero${big ? ' has-media' : ''}">
  <div class="wrap ph-grid">
    <div class="ph-copy">
      <p class="label ph-in">${label}</p>
      ${lines(title, 'h1', 'page-title')}
    </div>
    <div class="ph-side ph-in">
      <div class="prose">${intro.map((p) => `<p>${p}</p>`).join('')}${introList ? `<ul class="ticks">${introList.map((l) => `<li>${l}</li>`).join('')}</ul>` : ''}</div>
      ${buttons ? `<div class="hero-btns">${callBtn('btn')}${quoteBtn()}</div>` : ''}
    </div>
  </div>
  ${big ? `<div class="wrap"><div class="page-media" data-reveal>${pic(img, alt, { sizes: '100vw', eager: true })}</div></div>` : ''}
</section>`;
};

for (const s of SERVICES) {
  const blocks = (s.blocks ?? []).map((b, i) => {
    const im = b.img && has(b.img) ? imgs[b.img] : null;
    return `<section class="pad-s${i % 2 ? ' tint' : ''}">
  <div class="wrap two${im && i % 2 ? ' flip' : ''}${im ? '' : ' solo'}">
    <div class="block-copy">${lines(b.h.split(/ (?=\S+$)/))}${b.p ? `<div class="prose" data-rise>${b.p.map((p) => `<p>${p}</p>`).join('')}</div>` : ''}${b.list ? `<ul class="ticks" data-rise>${b.list.map((l) => `<li>${l}</li>`).join('')}</ul>` : ''}${b.links ? `<div class="chips" data-rise>${b.links.map(([f, l]) => `<a href="${f}">${l}</a>`).join('')}</div>` : ''}</div>
    ${im ? `<div class="block-img${im.w < 500 ? ' small' : ''}" data-reveal>${pic(b.img, b.h)}</div>` : ''}
  </div>
</section>`;
  }).join('');
  const others = SERVICES.filter((o) => o !== s).slice(0, 4);
  pages[s.file] = {
    title: `${s.name.replace('&amp;', '&')} | ${site.name}`,
    description: s.blurb,
    body: `${pageHero({ label: `${s.group ? `${s.group} · ` : ''}Hi-Spec Roofing Systems`, title: s.title, intro: s.intro, introList: s.introList, img: s.hero, alt: s.name })}
${blocks}
${s.gallery ? `<section class="pad-s"><div class="wrap">${head('Photos', s.gallery.h.split(/ (?=\S+$)/))}${gallery(s.gallery.keys, s.gallery.h)}</div></section>` : ''}
<section class="pad-s tint"><div class="wrap">${head('More from Hi-Spec', ['Other', 'services'])}<div class="more">${others.map((o) => `<a class="more-card" href="${o.file}" data-rise><span class="more-img">${pic(o.img, '', { sizes: '25vw' })}</span><b>${o.short}</b><span>${o.blurb}</span></a>`).join('')}</div></div></section>
${cta()}`,
  };
}

pages['projects.html'] = {
  title: `Project images | ${site.name}`,
  description: 'A look at the flat roofs, pitched roofs and refurbishments our team has completed across Fife and Edinburgh.',
  body: `${pageHero({ label: 'Project images', title: ['Our', 'work'], intro: ['Take a tour of our projects and the work done by our dedicated team.'] })}
<section class="pad-s" style="padding-top:0"><div class="wrap">${gallery(PROJECTS.map(([k]) => k), 'Hi-Spec Roofing project')}</div></section>
${cta()}`,
};

pages['community.html'] = {
  title: `Sponsorship projects | ${site.name}`,
  description: 'The local clubs Hi-Spec Roofing Systems Ltd sponsors: Crossgates FC, Duloch FC and Cowdenbeath Bowling Club.',
  body: `${pageHero({ label: 'Sponsorship projects', title: ['In the', 'community'], intro: ['At Hi-Spec Roofing Systems Ltd, it matters to us to help the local economy and, whenever we can, to support local businesses and the local community. These are the sponsorship projects we are currently involved with.'], buttons: false })}
${[['Crossgates FC', ['58193593', '58193594']], ['Duloch FC', ['58193595', '58194079']], ['Cowdenbeath Bowling Club', ['58322778', '58194081']]]
    .map(([n, ks], i) => `<section class="pad-s${i % 2 ? '' : ' tint'}"><div class="wrap two"><div><span class="num">${String(i + 1).padStart(2, '0')}</span>${lines(n.split(/ (?=\S+$)/))}</div>${gallery(ks, n)}</div></section>`).join('')}
${cta()}`,
};

pages['contact.html'] = {
  title: `Contact us | ${site.name}`,
  description: `Call ${site.phone} or send an enquiry. Hi-Spec Roofing Systems Ltd, ${site.address.join(', ')}.`,
  body: `${pageHero({ label: 'Contact us today', title: ['Get a', 'quote'], intro: ['Please enter your contact details and message. We will get back to you as soon as possible. Or call us now.'], buttons: false })}
<section class="pad-s" style="padding-top:0">
  <div class="wrap two contact">
    <div class="contact-list" data-rise>
      <div><p class="label">Phone</p><a href="tel:${site.phoneIntl}">${site.phone}</a></div>
      <div><p class="label">Mobile</p><a href="tel:${site.mobileIntl}">${site.mobile}</a></div>
      <div><p class="label">Email</p><a class="small" href="mailto:${site.email}">${site.email}</a></div>
      <div><p class="label">Address</p><p>${site.address.join('<br>')}</p><a class="arrow-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.name + ' ' + site.address.join(' '))}" target="_blank" rel="noopener">Directions ${arrow}</a></div>
    </div>
    ${form()}
  </div>
</section>`,
};

/* ---------------- write ---------------- */
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('src', 'dist', { recursive: true });
for (const [file, p] of Object.entries(pages)) {
  const html = layout({ file, ...p });
  if (/[\u2014\u2013]/.test(html)) throw new Error(`${file} has an em or en dash`);
  await writeFile(`dist/${file}`, html);
}
console.log(`Built ${Object.keys(pages).length} pages into dist/ (hero picture ${HERO_IMG}, carousel ${CAR_V})`);
