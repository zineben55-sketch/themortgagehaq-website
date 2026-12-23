/* Shared site behaviour: header, footer, language switch, reveals, skyline art, photos */
{
const SITE = {
  name: "The Mortgage Haq",                // business name: change here and in each page <title>
  short: "TheMortgageHaq",
  phone: "416-262-6863",
  email: "info@themortgagehaq.ca",
  bookingURL: "https://script.google.com/macros/s/AKfycbxtlnwyrughuI1GmvX3qrQrPqkylosq3EfTdsQ5T79v2fxnLTW9JCdNrpoTW3kjJ4aH/exec", // Google Apps Script web app (booking requests)
  licence: "Shawn Haq, Mortgage Agent Level 1, FSRA licence M26002483",
  brokerage: "Brokerage: Mortgage Architects, FSRA licence 12728",
  city: "Toronto, Ontario",
  whatsapp: "14162626863"             // WhatsApp number, digits only with country code
};
window.SITE = SITE;

/* Stock photography (Unsplash licence). Loads on the live site; the art underneath shows if a photo can't load. */
const PHOTOS = {
  hero: "photo-1517935706615-2717063c2225",
  home: "photo-1600596542815-ffad4c1539a9",
  biz: "photo-1531058240690-006c446962d8",
  family: "photo-1709787627975-9cb37bbeca60",
  tower: "photo-1621831337128-35676ca30868",
  lake: "photo-1507992781348-310259076fe0",
  keys: "photo-1758227365187-016878604d94"
};
const photoURL = (id, w) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=78`;

const page = document.body.dataset.page || "home";
const nav = [
  ["personal.html","Personal","nav.personal"],
  ["commercial.html","Commercial","nav.commercial"],
  ["tools.html","Tools","nav.tools"],
  ["guides.html","Guides","nav.guides"],
  ["about.html","About","nav.about"],
  ["contact.html","Contact","nav.contact"]
];
const arrow = '<span class="arr" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 12 12"><path d="M2 6h8M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
window.ARROW = arrow;

/* ---------- header ---------- */
const header = document.createElement("header");
header.className = "nav";
header.innerHTML = `<div class="wrap">
  <a class="logo" href="index.html" aria-label="${SITE.name} home"><span class="mk"><i></i></span><span class="lt"><span class="t">The Mortgage <em>Haq</em></span><small class="tag">Beyond the Rate</small></span></a>
  <nav class="links" id="menu" aria-label="Main">${nav.map(([h,t,k])=>`<a href="${h}" data-i18n="${k}"${h.startsWith(page)?' aria-current="page"':''}>${t}</a>`).join("")}</nav>
  <div class="lang" role="group" aria-label="Language">
    <button type="button" data-l="en" aria-pressed="true">EN</button>
    <button type="button" data-l="pa" aria-pressed="false" lang="pa">ਪੰਜਾਬੀ</button>
    <button type="button" data-l="ur" aria-pressed="false" lang="ur">اردو</button>
  </div>
  <a class="btn bk" href="contact.html#book"><span data-i18n="cta.book">Book a consultation</span>${arrow}</a>
  <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="menu"><span></span></button>
</div>`;
document.body.prepend(header);
const burger = header.querySelector(".burger");
burger.addEventListener("click", () => {
  const o = header.classList.toggle("open");
  burger.setAttribute("aria-expanded", o);
});
const onScroll = () => header.classList.toggle("scrolled", scrollY > 8);
addEventListener("scroll", onScroll, {passive:true}); onScroll();

/* ---------- footer ---------- */
const areas = ["Toronto","Mississauga","Brampton","Vaughan","Markham","Richmond Hill","Oakville","Milton","Caledon","Ajax","Pickering","Whitby","Oshawa","Burlington"];
const footer = document.createElement("footer");
footer.innerHTML = `<div class="wrap">
  <div class="fgrid">
    <div>
      <a class="logo" href="index.html"><span class="mk"><i></i></span>${SITE.name}</a>
      <p class="slogan">Beyond the Rate</p>
      <p class="small" style="margin-top:16px;max-width:34ch">Residential and commercial mortgages for Toronto and the Greater Toronto Area. Consultations in English, Punjabi and Urdu.</p>
      <a class="btn" href="contact.html#book" style="margin-top:6px"><span data-i18n="cta.book">Book a consultation</span>${arrow}</a>
    </div>
    <div><h4>Personal</h4><ul>
      <li><a href="personal.html#purchase">Home purchase</a></li><li><a href="personal.html#renewal">Renewal and switch</a></li>
      <li><a href="personal.html#refinance">Refinance</a></li><li><a href="personal.html#equity">Home equity line</a></li>
      <li><a href="personal.html#newcomers">New to Canada</a></li><li><a href="personal.html#self">Self-employed</a></li><li><a href="commercial.html">Commercial real estate</a></li></ul></div>
    <div><h4>Guides</h4><ul>
      <li><a href="guides.html#first-time">First-time buyers</a></li><li><a href="guides.html#newcomers">New to Canada</a></li>
      <li><a href="guides.html#self-employed">Self-employed</a></li><li><a href="guides.html#renewals">Renewals</a></li>
      <li><a href="guides.html#renewals">Renewal reminder</a></li><li><a href="articles.html">Articles</a></li></ul></div>
    <div><h4>Contact</h4><ul>
      <li class="num"><a href="tel:+1${SITE.phone.replace(/\D/g,"")}">${SITE.phone}</a></li><li style="overflow-wrap:anywhere"><a href="mailto:${SITE.email}">${SITE.email}</a></li><li>${SITE.city}</li>
      <li><a href="tools.html">Mortgage calculators</a></li><li><a href="about.html#faq">Questions</a></li></ul></div>
  </div>
  <div class="legal">
    <span>Serving ${areas.map(a => ({Brampton:"brampton.html",Mississauga:"mississauga.html",Milton:"milton.html",Oakville:"oakville.html",Markham:"markham.html"})[a] ? `<a href="${({Brampton:"brampton.html",Mississauga:"mississauga.html",Milton:"milton.html",Oakville:"oakville.html",Markham:"markham.html"})[a]}">${a}</a>` : a).join(", ")}.</span>
    <span><a href="privacy.html">Privacy policy</a></span>
  </div>
  <div class="legal" style="border-top:1px solid var(--line)">
    <span>© ${new Date().getFullYear()} ${SITE.name}. ${SITE.licence}. ${SITE.brokerage}. Licensed by the Financial Services Regulatory Authority of Ontario (FSRA).</span>
    <span>All mortgage and loan approvals are subject to lender criteria. Calculator results are estimates.</span>
  </div>
  <div class="wordmark" aria-hidden="true">${SITE.short}</div>
</div>`;
document.body.append(footer);

/* ---------- WhatsApp button ---------- */
if (SITE.whatsapp) {
  const wa = document.createElement("a");
  wa.className = "wa";
  wa.href = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi Shawn, I found you on themortgagehaq.ca and have a question about a mortgage.")}`;
  wa.target = "_blank"; wa.rel = "noopener";
  wa.setAttribute("aria-label", "Message us on WhatsApp");
  wa.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg><span>WhatsApp</span>';
  document.body.append(wa);
}

/* ---------- language ---------- */
const T = {
  pa: {
    "nav.personal":"ਨਿੱਜੀ","nav.tools":"ਕੈਲਕੁਲੇਟਰ","nav.guides":"ਗਾਈਡਾਂ","nav.about":"ਸਾਡੇ ਬਾਰੇ","nav.contact":"ਸੰਪਰਕ",
    "cta.book":"ਸਲਾਹ-ਮਸ਼ਵਰਾ ਬੁੱਕ ਕਰੋ","cta.afford":"ਦੇਖੋ ਤੁਸੀਂ ਕਿੰਨਾ ਖ਼ਰੀਦ ਸਕਦੇ ਹੋ",
    "hero.title":"ਉਸ ਜ਼ਿੰਦਗੀ ਲਈ ਫਾਇਨੈਂਸਿੰਗ ਜੋ ਤੁਸੀਂ <em>ਬਣਾ</em> ਰਹੇ ਹੋ।",
    "hero.lede":"ਟੋਰਾਂਟੋ ਅਤੇ GTA ਵਿੱਚ ਘਰਾਂ ਦੇ ਮੌਰਗੇਜ। ਇੱਕ ਸਲਾਹਕਾਰ, ਕਰਜ਼ਾ ਦੇਣ ਵਾਲਿਆਂ ਦਾ ਵੱਡਾ ਨੈੱਟਵਰਕ, ਅਤੇ ਤੁਹਾਡੀ ਸਥਿਤੀ ਮੁਤਾਬਕ ਬਣੀ ਯੋਜਨਾ।",
    "langs":"ਅਸੀਂ ਅੰਗਰੇਜ਼ੀ, ਪੰਜਾਬੀ ਅਤੇ ਉਰਦੂ ਬੋਲਦੇ ਹਾਂ",
    "cta.title":"ਆਓ ਤੁਹਾਡੀ ਯੋਜਨਾ ਬਾਰੇ <em>ਗੱਲ</em> ਕਰੀਏ।",
    "cta.text":"30 ਮਿੰਟ ਦੀ ਮੁਫ਼ਤ ਗੱਲਬਾਤ, ਫ਼ੋਨ, ਵੀਡੀਓ ਜਾਂ ਮਿਲ ਕੇ। ਪੰਜਾਬੀ, ਉਰਦੂ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ।",
    "bank.q":"ਬੈਂਕ ਨੇ ਨਾਂਹ ਕਰ ਦਿੱਤੀ?","bank.a":"ਅਕਸਰ ਅਸੀਂ ਉੱਥੋਂ <em>ਸ਼ੁਰੂ</em> ਕਰਦੇ ਹਾਂ।",
    "note":"ਮੁੱਖ ਹਿੱਸੇ ਪੰਜਾਬੀ ਵਿੱਚ ਹਨ। ਤੁਹਾਡੀ ਪੂਰੀ ਮੀਟਿੰਗ ਪੰਜਾਬੀ ਵਿੱਚ ਹੋ ਸਕਦੀ ਹੈ।"
  },
  ur: {
    "nav.personal":"ذاتی","nav.tools":"کیلکولیٹر","nav.guides":"رہنمائی","nav.about":"ہمارے بارے میں","nav.contact":"رابطہ",
    "cta.book":"مشاورت بُک کریں","cta.afford":"دیکھیں آپ کتنا خرید سکتے ہیں",
    "hero.title":"اُس زندگی کے لیے فنانسنگ جو آپ <em>بنا</em> رہے ہیں۔",
    "hero.lede":"ٹورنٹو اور GTA میں گھر کے مارگیج۔ ایک مشیر، قرض دہندگان کا وسیع نیٹ ورک، اور آپ کی صورتحال کے مطابق بنایا گیا منصوبہ۔",
    "langs":"ہم انگریزی، پنجابی اور اردو بولتے ہیں",
    "cta.title":"آئیے آپ کے منصوبے پر <em>بات</em> کریں۔",
    "cta.text":"30 منٹ کی مفت گفتگو، فون، ویڈیو یا ملاقات میں۔ اردو، پنجابی یا انگریزی میں۔",
    "bank.q":"بینک نے انکار کر دیا؟","bank.a":"اکثر ہم وہیں سے <em>شروع</em> کرتے ہیں۔",
    "note":"اہم حصے اردو میں ہیں۔ آپ کی پوری ملاقات اردو میں ہو سکتی ہے۔"
  }
};
const orig = new Map();
document.querySelectorAll("[data-i18n]").forEach(el => orig.set(el, el.innerHTML));
let intlFonts = false;
const loadIntlFonts = () => {
  if (intlFonts) return; intlFonts = true;
  const k = document.createElement("link"); k.rel = "stylesheet";
  k.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Gurmukhi:wght@400;500&family=Noto+Nastaliq+Urdu:wght@400;500&display=swap";
  document.head.appendChild(k);
};
const setLang = l => {
  if (l !== "en") loadIntlFonts();
  document.documentElement.lang = l === "en" ? "en-CA" : l;
  document.documentElement.dir = l === "ur" ? "rtl" : "ltr";
  orig.forEach((html, el) => { const v = T[l]?.[el.dataset.i18n]; el.innerHTML = v ?? html; });
  header.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === l));
  const n = document.getElementById("langnote");
  if (n) { n.hidden = l === "en"; n.textContent = T[l]?.note || ""; }
  try { localStorage.setItem("mh-lang", l); } catch(e) {}
};
header.querySelectorAll(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.l)));
let saved = "en"; try { saved = localStorage.getItem("mh-lang") || "en"; } catch(e) {}
if (saved !== "en") setLang(saved);

/* ---------- photos with graceful fallback ---------- */
document.querySelectorAll("[data-photo]").forEach(box => {
  const id = PHOTOS[box.dataset.photo]; if (!id) return;
  const img = new Image();
  img.alt = box.dataset.alt || ""; img.decoding = "async";
  if (box.dataset.eager === undefined) img.loading = "lazy";
  img.sizes = box.dataset.sizes || "100vw";
  img.srcset = [800,1400,2200].map(w => `${photoURL(id,w)} ${w}w`).join(",");
  img.src = photoURL(id, 1400);
  img.onload = () => { box.classList.add("ok"); box.querySelector("svg")?.setAttribute("hidden",""); };
  img.onerror = () => img.remove();
  box.append(img);
});

/* ---------- skyline art (hero + banners) ---------- */
let seed = 7;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const skyline = (svg, opts = {}) => {
  seed = opts.seed || 7;
  const W = 1600, H = 900, base = opts.base || 640;
  const layer = (n, minH, maxH, fill, x0 = -40, windows = false) => {
    let x = x0, s = "", w = "";
    while (x < W + 40) {
      const bw = 34 + rnd() * 70, bh = minH + rnd() * (maxH - minH);
      s += `<rect x="${x.toFixed(1)}" y="${(base - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${(bh + 400).toFixed(1)}"/>`;
      if (rnd() > .7) s += `<rect x="${(x + bw * .35).toFixed(1)}" y="${(base - bh - 18).toFixed(1)}" width="${(bw * .3).toFixed(1)}" height="20"/>`;
      if (windows) for (let k = 0; k < 6; k++) {
        const wx = x + 6 + rnd() * (bw - 14), wy = base - bh + 14 + rnd() * (bh - 30);
        w += `<rect class="twinkle" style="animation-delay:${(rnd() * 4).toFixed(2)}s" x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="4" height="6"/>`;
      }
      x += bw + 2 + rnd() * 6;
    }
    return `<g fill="${fill}">${s}</g>` + (w ? `<g fill="#fff6cf">${w}</g>` : "");
  };
  const tx = opts.tower ?? 1120;
  const tower = `<g fill="#6f8580"${opts.soft ? ' opacity=".55"' : ""}>
    <path d="M${tx - 14} ${base} L${tx - 5} 250 L${tx + 5} 250 L${tx + 14} ${base}Z"/>
    <rect x="${tx - 3}" y="80" width="6" height="175"/>
    <ellipse cx="${tx}" cy="262" rx="34" ry="16"/><rect x="${tx - 30}" y="262" width="60" height="16" rx="6"/>
    <ellipse cx="${tx}" cy="200" rx="12" ry="7"/>
    <rect x="${tx - 1}" y="40" width="2" height="44"/>
  </g><circle class="twinkle" cx="${tx}" cy="42" r="3" fill="#e9573f"/>`;
  const dome = `<path fill="#7c918b" d="M${tx + 90} ${base} Q${tx + 170} ${base - 70} ${tx + 250} ${base}Z"/>`;
  const clouds = Array.from({length: 6}, () => {
    const cx = rnd() * W, cy = 90 + rnd() * 200, r = 40 + rnd() * 60;
    return `<g opacity=".55"><ellipse cx="${cx}" cy="${cy}" rx="${r * 2.2}" ry="${r * .5}"/><ellipse cx="${cx + r}" cy="${cy - 12}" rx="${r * 1.2}" ry="${r * .45}"/></g>`;
  }).join("");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", opts.mid ? "xMidYMid slice" : "xMidYMax slice");
  svg.innerHTML = `<defs>
    <linearGradient id="sk${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0dc"/><stop offset=".55" stop-color="#f3eadc"/><stop offset="1" stop-color="#f7dcc0"/></linearGradient>
    <radialGradient id="sn${seed}" cx=".72" cy=".62" r=".45"><stop offset="0" stop-color="#fff3c9" stop-opacity=".95"/><stop offset="1" stop-color="#fff3c9" stop-opacity="0"/></radialGradient>
    <linearGradient id="lk${seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb8b1"/><stop offset="1" stop-color="#dfe6df"/></linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sk${seed})"/>
  <rect class="beam" width="${W}" height="${H}" fill="url(#sn${seed})"/>
  <g class="drift" fill="#fff"><g>${clouds}</g><g transform="translate(${W} 0)">${clouds}</g></g>
  ${layer(0, 60, 170, "#c3d0cb", -20)}
  ${tower}${dome}
  ${layer(0, 40, 230, "#8ea39d", 10)}
  ${layer(0, 20, 120, "#5e746e", -30, true)}
  <rect y="${base}" width="${W}" height="${H - base}" fill="url(#lk${seed})"/>
  <g fill="#fff" opacity=".6">${Array.from({length: 26}, () => `<rect class="twinkle" style="animation-delay:${(rnd() * 4).toFixed(2)}s" x="${(rnd() * W).toFixed(0)}" y="${(base + 16 + rnd() * (H - base - 30)).toFixed(0)}" width="${(30 + rnd() * 90).toFixed(0)}" height="2" rx="1"/>`).join("")}</g>`;
};
window.skyline = skyline;
const paintSkies = () => document.querySelectorAll("svg[data-sky]").forEach((s, i) => {
  const narrow = s.clientWidth && s.clientWidth / Math.max(1, s.clientHeight) < .9;
  const ban = !!s.closest(".banner");
  skyline(s, {seed: 7 + i * 11, soft: narrow, tower: narrow ? 920 : (+s.dataset.tower || 1120), base: ban ? 700 : (+s.dataset.base || 640), mid: ban});
});
paintSkies();
let skyW = innerWidth; addEventListener("resize", () => { if (Math.abs(innerWidth - skyW) > 120) { skyW = innerWidth; paintSkies(); } });

/* ---------- Google Analytics lead events (no personal details sent) ---------- */
window.track = (name, params) => { try { if (typeof gtag === "function") gtag("event", name, params || {}); } catch (e) {} };
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
  const h = a.getAttribute("href") || "";
  if (h.startsWith("tel:")) track("phone_click", {page: page});
  else if (h.startsWith("mailto:")) track("email_click", {page: page});
  else if (/wa\.me\/|whatsapp\.com/.test(h)) track("whatsapp_click", {page: page});
});

/* ---------- reveal on scroll (content stays visible without JS or with reduced motion) ---------- */
const motionOK = !matchMedia("(prefers-reduced-motion: reduce)").matches;
if (motionOK && "IntersectionObserver" in window) {
  document.documentElement.classList.add("pre");
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), {rootMargin: "0px 0px -8% 0px"});
  const watch = () => document.querySelectorAll(".rv:not(.in)").forEach(el => io.observe(el));
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", watch); else setTimeout(watch, 0);
}
const procObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add("on"); }), {threshold: .35});
document.querySelectorAll(".proc").forEach(p => procObs.observe(p));
}
