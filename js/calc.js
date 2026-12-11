/* Calculators. Canadian rules: fixed mortgage rates compound semi-annually.
   Rules checked Dec 2026: CMHC premiums (cmhc-schl.gc.ca), Ontario LTT, Toronto MLTT rates from Apr 1 2026,
   insured price cap $1.5M, minimum qualifying rate = greater of 5.25% or contract + 2%. */
{
const $ = (s, r = document) => r.querySelector(s);
const money = (v, d = 0) => (v < 0 ? "-" : "") + "$" + Math.abs(v).toLocaleString("en-CA", {minimumFractionDigits: d, maximumFractionDigits: d});
const pct = v => (+v).toLocaleString("en-CA", {maximumFractionDigits: 2}) + "%";
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- maths ---------- */
const FREQ = {monthly: 12, biweekly: 26, accbi: 26, weekly: 52, accwk: 52};
const FREQ_LABEL = {monthly: "Monthly", biweekly: "Bi-weekly", accbi: "Accelerated bi-weekly", weekly: "Weekly", accwk: "Accelerated weekly"};
const perRate = (annual, n) => Math.pow(1 + annual / 200, 2 / n) - 1; // semi-annual compounding
const pmtRaw = (P, i, n) => i === 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n));
const mortgagePayment = (P, rate, years, f = "monthly") => {
  const m = pmtRaw(P, perRate(rate, 12), years * 12);
  if (f === "accbi") return m / 2;
  if (f === "accwk") return m / 4;
  const n = FREQ[f]; return pmtRaw(P, perRate(rate, n), years * n);
};
const balances = (P, rate, years, f = "monthly") => {
  const n = FREQ[f], i = perRate(rate, n), pay = mortgagePayment(P, rate, years, f);
  let b = P, interest = 0, k = 0; const pts = [{y: 0, b: P, int: 0}];
  while (b > 0.5 && k < years * n + 520) {
    const it = b * i; interest += it; b = Math.max(0, b + it - pay); k++;
    if (k % n === 0 || b <= 0.5) pts.push({y: k / n, b, int: interest});
  }
  return {pts, interest, payoff: k / n, pay};
};
const balanceAfter = (P, rate, years, f, t) => { const r = balances(P, rate, years, f); return r.pts.find(p => p.y >= t) || r.pts.at(-1); };
const minDown = price => price >= 1500000 ? price * .2 : price <= 500000 ? price * .05 : 25000 + (price - 500000) * .1;
const cmhcRate = (ltv, amort) => {
  if (ltv <= 80) return 0;
  const r = ltv <= 85 ? 2.8 : ltv <= 90 ? 3.1 : 4.0;
  return r + (amort > 25 ? .2 : 0);
};
const tiers = (v, br) => { let t = 0, prev = 0; for (const [cap, r] of br) { if (v > prev) t += (Math.min(v, cap) - prev) * r / 100; prev = cap; } return t; };
const ONT = [[55000, .5], [250000, 1], [400000, 1.5], [2000000, 2], [Infinity, 2.5]];
const TOR = [[55000, .5], [250000, 1], [400000, 1.5], [2000000, 2], [3000000, 2.5], [4000000, 4.4], [5000000, 5.45], [10000000, 6.5], [20000000, 7.55], [Infinity, 8.6]];
const ltt = (price, toronto, ftb) => {
  const o = tiers(price, ONT), t = toronto ? tiers(price, TOR) : 0;
  const ro = ftb ? Math.min(o, 4000) : 0, rt = ftb && toronto ? Math.min(t, 4475) : 0;
  return {o, t, ro, rt, total: o + t - ro - rt};
};
const qualRate = r => Math.max(5.25, r + 2);
const pv = (pay, rate, years) => { const i = perRate(rate, 12), n = years * 12; return pay * (1 - Math.pow(1 + i, -n)) / i; };
window.MORT = {mortgagePayment, balances, minDown, cmhcRate, ltt, qualRate, money};

/* ---------- UI helpers ---------- */
const field = (id, label, o) => {
  const pre = o.pre ? `<span>${o.pre}</span>` : "", suf = o.suf ? `<span>${o.suf}</span>` : "";
  const range = o.range ? `<input type="range" id="${id}_r" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.v}" aria-label="${label} slider">` : "";
  return `<div class="fld"><div class="top"><label for="${id}">${label}</label>${o.hint ? `<span class="small">${o.hint}</span>` : ""}</div>
    <div class="inp">${pre}<input id="${id}" type="text" inputmode="decimal" value="${o.fmt === false ? o.v : (+o.v).toLocaleString("en-CA")}" autocomplete="off">${suf}</div>${range}</div>`;
};
const select = (id, label, opts, v) => `<div class="fld"><label for="${id}">${label}</label><div class="inp sel"><select id="${id}">${opts.map(([k, t]) => `<option value="${k}"${k == v ? " selected" : ""}>${t}</option>`).join("")}</select></div></div>`;
const check = (id, label, on) => `<label class="chk"><input type="checkbox" id="${id}"${on ? " checked" : ""}> ${label}</label>`;
const num = (root, id) => { const el = $("#" + id, root); return el ? parseFloat(String(el.value).replace(/[^0-9.]/g, "")) || 0 : 0; };
const wire = (root, cb) => {
  root.querySelectorAll("input[type=range]").forEach(r => {
    const t = $("#" + r.id.replace(/_r$/, ""), root);
    const paint = () => r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min) * 100) + "%");
    r.addEventListener("input", () => { t.value = (+r.value).toLocaleString("en-CA"); paint(); cb(); });
    t.addEventListener("input", () => { const v = parseFloat(t.value.replace(/[^0-9.]/g, "")); if (!isNaN(v)) { r.value = v; paint(); } });
    t.addEventListener("blur", () => { const v = parseFloat(t.value.replace(/[^0-9.]/g, "")); if (!isNaN(v)) t.value = v.toLocaleString("en-CA"); });
    paint();
  });
  root.querySelectorAll("input,select").forEach(el => el.addEventListener(el.type === "range" ? "change" : "input", cb));
  root.querySelectorAll("select,input[type=checkbox]").forEach(el => el.addEventListener("change", cb));
};
const resizeDraw = (el, fn) => { const ro = new ResizeObserver(fn); ro.observe(el); return ro; };

/* ---------- 1. Payment calculator with balance chart ---------- */
const mountPayment = (el, compact) => {
  el.innerHTML = `<div class="calc">
  <div class="panel">
    ${field("pp", "Home price", {pre: "$", v: 850000, range: 1, min: 200000, max: 3000000, step: 5000})}
    ${field("pd", "Down payment", {pre: "$", v: 170000, range: 1, min: 0, max: 1500000, step: 5000, hint: '<span id="pdp" class="num"></span>'})}
    <div class="two">${field("pr", "Interest rate", {suf: "%", v: 4.29, fmt: false})}${select("pa", "Amortization", [[15, "15 years"], [20, "20 years"], [25, "25 years"], [30, "30 years"]], 25)}</div>
    <div class="fld"><span class="lab">Payment frequency</span><div class="seg" id="pf">${Object.entries(FREQ_LABEL).filter(([k]) => !compact || ["monthly", "biweekly", "accbi"].includes(k)).map(([k, t]) => `<button type="button" data-f="${k}" aria-pressed="${k === "monthly"}">${t}</button>`).join("")}</div></div>
  </div>
  <div class="res" aria-live="polite">
    <div><div class="lbl" id="rlbl">Monthly payment</div><div class="huge num" id="rpay">$0</div></div>
    <div class="fig"><svg id="rchart" role="img" aria-label="Mortgage balance over time"></svg></div>
    <dl><div><dt>Mortgage amount</dt><dd id="ramt">$0</dd></div><div><dt>CMHC insurance</dt><dd id="rins">$0</dd></div><div><dt>Total interest</dt><dd id="rint">$0</dd></div><div><dt>Paid off in</dt><dd id="roff">0 yrs</dd></div></dl>
    <p class="warn" id="rwarn" hidden></p>
    <p class="note">Sample rate shown. Estimate only, before taxes and fees.</p>
  </div></div>`;
  let f = "monthly";
  el.querySelectorAll("#pf button").forEach(b => b.addEventListener("click", () => { f = b.dataset.f; el.querySelectorAll("#pf button").forEach(x => x.setAttribute("aria-pressed", x === b)); run(); }));
  const svg = $("#rchart", el); let data = null;
  const draw = () => {
    if (!data) return;
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
    const m = {l: 4, r: 4, t: 16, b: 24}, yrs = Math.max(...data.pts.map(p => p.y)), max = data.pts[0].b;
    const x = y => m.l + y / yrs * (W - m.l - m.r), y = b => m.t + (1 - b / max) * (H - m.t - m.b);
    const line = data.pts.map((p, i) => `${i ? "L" : "M"}${x(p.y).toFixed(1)},${y(p.b).toFixed(1)}`).join("");
    const step = W < 520 ? 10 : 5, ticks = [];
    for (let t = 0; t <= yrs; t += step) ticks.push(`<text x="${x(t)}" y="${H - 4}" text-anchor="${t === 0 ? "start" : yrs - t < step / 2 ? "end" : "middle"}">${t === 0 ? "Today" : t + " yrs"}</text>`);
    const half = data.pts.find(p => p.b <= max / 2);
    svg.innerHTML = `<defs><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8f36a" stop-opacity=".55"/><stop offset="1" stop-color="#d8f36a" stop-opacity="0"/></linearGradient></defs>
      <line x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}" stroke="rgba(255,255,255,.18)"/>
      <path d="${line}L${x(yrs)},${H - m.b}L${m.l},${H - m.b}Z" fill="url(#gb)"/>
      <path d="${line}" fill="none" stroke="#d8f36a" stroke-width="2.5" stroke-linejoin="round"/>
      ${half ? `<circle cx="${x(half.y)}" cy="${y(half.b)}" r="5" fill="#12231c" stroke="#d8f36a" stroke-width="2"/><text x="${x(half.y) > W - 170 ? x(half.y) - 10 : x(half.y) + 10}" text-anchor="${x(half.y) > W - 170 ? "end" : "start"}" y="${y(half.b) - 10}" fill="#fff" style="font-size:13px">Half paid by year ${Math.round(half.y)}</text>` : ""}
      <g fill="#a6b3aa" style="font-size:12px">${ticks.join("")}</g>`;
  };
  const run = () => {
    const price = num(el, "pp"), down = num(el, "pd"), rate = num(el, "pr"), am = +$("#pa", el).value;
    const dp = price ? down / price * 100 : 0, warn = $("#rwarn", el);
    $("#pdp", el).textContent = pct(dp.toFixed(1));
    const md = minDown(price); let ins = 0, wmsg = "";
    if (down < md) wmsg = `Minimum down payment for this price is ${money(md)}.`;
    else if (dp < 20) { if (price >= 1500000) wmsg = "Homes $1.5M and over need 20% down."; else ins = (price - down) * cmhcRate(100 - dp, am) / 100; }
    if (dp < 20 && am > 25 && !wmsg) wmsg = "30-year insured mortgages are for first-time buyers and new builds.";
    warn.hidden = !wmsg; warn.textContent = wmsg;
    const P = Math.max(0, price - down + ins);
    data = balances(P, rate, am, f);
    $("#rlbl", el).textContent = FREQ_LABEL[f] + " payment";
    $("#rpay", el).textContent = money(data.pay);
    $("#ramt", el).textContent = money(P); $("#rins", el).textContent = money(ins);
    $("#rint", el).textContent = money(data.interest);
    $("#roff", el).textContent = data.payoff.toFixed(1).replace(/\.0$/, "") + " yrs";
    draw();
  };
  wire(el, run); resizeDraw(svg, draw); run();
};

/* ---------- 2. Affordability ---------- */
const mountAfford = el => {
  el.innerHTML = `<div class="calc"><div class="panel">
    ${field("ai", "Household income (before tax)", {pre: "$", suf: "/yr", v: 165000, range: 1, min: 30000, max: 600000, step: 1000})}
    ${field("ad", "Down payment saved", {pre: "$", v: 120000, range: 1, min: 0, max: 1000000, step: 5000})}
    ${field("ab", "Monthly debt payments", {pre: "$", suf: "/mo", v: 650, hint: "car, loans, cards"})}
    <div class="two">${field("ar", "Interest rate", {suf: "%", v: 4.29, fmt: false})}${select("aa", "Amortization", [[25, "25 years"], [30, "30 years"]], 25)}</div>
    <div class="two">${field("at", "Property tax", {pre: "$", suf: "/yr", v: 5200})}${field("ac", "Condo fees", {pre: "$", suf: "/mo", v: 0})}</div>
  </div>
  <div class="res" aria-live="polite">
    <div><div class="lbl">You could afford a home up to about</div><div class="huge num" id="aprice">$0</div></div>
    <div class="rows" id="arows"></div>
    <dl><div><dt>Monthly payment</dt><dd id="apay"></dd></div><div><dt>Stress test rate</dt><dd id="aq"></dd></div><div><dt>Limited by</dt><dd id="alim"></dd></div></dl>
    <p class="note">Uses GDS 39% and TDS 44%, heating at $100/month, and half of condo fees. Lenders may differ; a broker can often find room these rules don't show.</p>
  </div></div>`;
  const run = () => {
    const inc = num(el, "ai") / 12, down = num(el, "ad"), debts = num(el, "ab"), rate = num(el, "ar"), am = +$("#aa", el).value;
    const tax = num(el, "at") / 12, condo = num(el, "ac") * .5, heat = 100, q = qualRate(rate);
    const gds = inc * .39 - tax - heat - condo, tds = inc * .44 - debts - tax - heat - condo;
    const maxPay = Math.max(0, Math.min(gds, tds)), maxM = pv(maxPay, q, am);
    let capDown = down < 25000 ? down / .05 : down < 125000 ? 500000 + (down - 25000) / .1 : down < 300000 ? 1499999 : down / .2;
    let price = maxM + down;
    for (let k = 0; k < 6; k++) { const dp = down / price * 100; const prem = dp < 20 ? cmhcRate(100 - dp, am) / 100 : 0; price = maxM / (1 + prem) + down; }
    const byIncome = price <= capDown; price = Math.max(0, Math.min(price, capDown));
    const dp = price ? down / price * 100 : 0, prem = dp < 20 ? cmhcRate(100 - dp, am) / 100 : 0;
    const mort = (price - down) * (1 + prem), pay = mortgagePayment(mort, rate, am);
    $("#aprice", el).textContent = money(Math.floor(price / 1000) * 1000);
    $("#apay", el).textContent = money(pay) + "/mo"; $("#aq", el).textContent = pct(q);
    $("#alim", el).textContent = byIncome ? (gds < tds ? "Income (GDS)" : "Debts (TDS)") : "Down payment";
    const parts = [["Down payment", down], ["Mortgage", price - down], ["CMHC insurance", (price - down) * prem]];
    $("#arows", el).innerHTML = parts.map(([t, v]) => `<div class="rw"><span>${t}</span><span class="num">${money(v)}</span><div class="b"><i style="width:${price ? Math.max(0, v / price * 100) : 0}%"></i></div></div>`).join("");
  };
  wire(el, run); run();
};

/* ---------- 3. Land transfer tax ---------- */
const mountLTT = el => {
  el.innerHTML = `<div class="calc"><div class="panel">
    ${field("lp", "Purchase price", {pre: "$", v: 950000, range: 1, min: 100000, max: 5000000, step: 5000})}
    ${check("lt", "The home is in the City of Toronto", true)}
    ${check("lf", "I'm a first-time home buyer", true)}
    <p class="small" style="margin-top:14px">Toronto rates above $3M changed on April 1, 2026. Rates are for homes with one or two single-family residences.</p>
  </div>
  <div class="res" aria-live="polite">
    <div><div class="lbl">Land transfer tax you'd pay</div><div class="huge num" id="ltot">$0</div></div>
    <div class="rows" id="lrows"></div>
  </div></div>`;
  const run = () => {
    const p = num(el, "lp"), r = ltt(p, $("#lt", el).checked, $("#lf", el).checked);
    $("#ltot", el).textContent = money(r.total);
    const mx = Math.max(r.o, r.t, 1);
    const rows = [["Ontario land transfer tax", r.o], ...($("#lt", el).checked ? [["Toronto municipal tax", r.t]] : []), ...(r.ro ? [["Ontario first-time buyer refund", -r.ro]] : []), ...(r.rt ? [["Toronto first-time buyer rebate", -r.rt]] : [])];
    $("#lrows", el).innerHTML = rows.map(([t, v]) => `<div class="rw"><span>${t}</span><span class="num">${money(v)}</span><div class="b"><i style="width:${Math.abs(v) / mx * 100}%;${v < 0 ? "background:#fff" : ""}"></i></div></div>`).join("") + `<div class="rw tot"><span>Total due on closing</span><span class="num">${money(r.total)}</span></div>`;
  };
  wire(el, run); run();
};

/* ---------- 4. CMHC insurance ---------- */
const mountCMHC = el => {
  el.innerHTML = `<div class="calc"><div class="panel">
    ${field("cp", "Home price", {pre: "$", v: 780000, range: 1, min: 100000, max: 1499000, step: 5000})}
    ${field("cd", "Down payment", {pre: "$", v: 60000, range: 1, min: 0, max: 400000, step: 1000})}
    ${select("ca", "Amortization", [[25, "25 years"], [30, "30 years (first-time buyer or new build)"]], 25)}
  </div>
  <div class="res" aria-live="polite">
    <div><div class="lbl">Mortgage default insurance premium</div><div class="huge num" id="cprem">$0</div></div>
    <dl><div><dt>Down payment</dt><dd id="cdp"></dd></div><div><dt>Premium rate</dt><dd id="crate"></dd></div><div><dt>Added to mortgage</dt><dd id="cmort"></dd></div><div><dt>Ontario PST (8%), due at closing</dt><dd id="cpst"></dd></div></dl>
    <p class="warn" id="cwarn" hidden></p>
    <p class="note">Premium is added to your mortgage. The 8% Ontario sales tax on it can't be added and is paid at closing.</p>
  </div></div>`;
  const run = () => {
    const p = num(el, "cp"), d = num(el, "cd"), am = +$("#ca", el).value, dp = p ? d / p * 100 : 0, w = $("#cwarn", el);
    let msg = ""; const md = minDown(p);
    if (d < md) msg = `The minimum down payment at this price is ${money(md)}.`;
    else if (dp >= 20) msg = "With 20% or more down, mortgage insurance isn't required.";
    const r = !msg ? cmhcRate(100 - dp, am) : 0, prem = (p - d) * r / 100;
    w.hidden = !msg; w.textContent = msg;
    $("#cprem", el).textContent = money(prem); $("#cdp", el).textContent = pct(dp.toFixed(1));
    $("#crate", el).textContent = pct(r); $("#cmort", el).textContent = money(p - d + prem); $("#cpst", el).textContent = money(prem * .08);
  };
  wire(el, run); run();
};

/* ---------- 5. Closing costs ---------- */
const mountClosing = el => {
  el.innerHTML = `<div class="calc"><div class="panel">
    ${field("kp", "Purchase price", {pre: "$", v: 850000, range: 1, min: 100000, max: 3000000, step: 5000})}
    ${field("kd", "Down payment", {pre: "$", v: 85000})}
    ${check("kt", "In the City of Toronto", true)}${check("kf", "First-time home buyer", true)}
    <div class="two" style="margin-top:14px">${field("kl", "Legal fees", {pre: "$", v: 2200})}${field("ki", "Home inspection", {pre: "$", v: 550})}</div>
    <div class="two">${field("ka", "Title insurance", {pre: "$", v: 350})}${field("km", "Moving", {pre: "$", v: 1800})}</div>
  </div>
  <div class="res" aria-live="polite">
    <div><div class="lbl">Cash to have ready at closing, beyond your down payment</div><div class="huge num" id="ktot">$0</div></div>
    <div class="rows" id="krows"></div>
    <p class="note">Typical GTA amounts are pre-filled; change any of them. Adjustments cover prepaid property tax or utilities.</p>
  </div></div>`;
  const run = () => {
    const p = num(el, "kp"), d = num(el, "kd"), dp = p ? d / p * 100 : 0;
    const t = ltt(p, $("#kt", el).checked, $("#kf", el).checked).total;
    const pst = dp < 20 && d >= minDown(p) && p < 1500000 ? (p - d) * cmhcRate(100 - dp, 25) / 100 * .08 : 0;
    const items = [["Land transfer tax", t], ["Legal fees and disbursements", num(el, "kl")], ["PST on mortgage insurance", pst], ["Home inspection", num(el, "ki")], ["Title insurance", num(el, "ka")], ["Property tax and utility adjustments", 600], ["Moving", num(el, "km")]];
    const tot = items.reduce((s, [, v]) => s + v, 0), mx = Math.max(...items.map(i => i[1]), 1);
    $("#ktot", el).textContent = money(tot);
    $("#krows", el).innerHTML = items.filter(i => i[1] > 0).map(([n, v]) => `<div class="rw"><span>${n}</span><span class="num">${money(v)}</span><div class="b"><i style="width:${v / mx * 100}%"></i></div></div>`).join("") + `<div class="rw tot"><span>Total closing costs</span><span class="num">${money(tot)}</span></div>`;
  };
  wire(el, run); run();
};

/* ---------- 6. Renewal / refinance comparison ---------- */
const mountRenew = el => {
  el.innerHTML = `<div class="calc"><div class="panel">
    ${field("nb", "Mortgage balance", {pre: "$", v: 520000, range: 1, min: 50000, max: 2000000, step: 5000})}
    <div class="two">${field("nc", "Current or offered rate", {suf: "%", v: 5.09, fmt: false})}${field("nn", "Rate we find", {suf: "%", v: 4.19, fmt: false, hint: "sample"})}</div>
    <div class="two">${select("na", "Years left to pay", [[15, "15 years"], [20, "20 years"], [22, "22 years"], [25, "25 years"]], 22)}${select("nt", "New term", [[3, "3 years"], [5, "5 years"]], 5)}</div>
    ${field("np", "Switch costs or penalty", {pre: "$", v: 0, hint: "often $0 at renewal"})}
  </div>
  <div class="res" aria-live="polite">
    <div><div class="lbl">Interest you'd save over the term</div><div class="huge num" id="nsave">$0</div></div>
    <dl><div><dt>Payment now</dt><dd id="n1"></dd></div><div><dt>New payment</dt><dd id="n2"></dd></div><div><dt>Monthly difference</dt><dd id="n3"></dd></div><div><dt>Break-even</dt><dd id="n4"></dd></div></dl>
    <div class="fig" style="min-height:140px"><svg id="nchart" role="img" aria-label="Interest paid at each rate"></svg></div>
    <p class="note">Renewal letters are rarely the best offer. Compare before you sign.</p>
  </div></div>`;
  const svg = $("#nchart", el); let v = null;
  const draw = () => {
    if (!v) return; const W = svg.clientWidth, H = svg.clientHeight; if (!W) return;
    const mx = Math.max(v.i1, v.i2, 1), bw = W - 150, rows = [["Current rate", v.i1, "#6f8580"], ["New rate", v.i2, "#d8f36a"]];
    svg.innerHTML = rows.map(([t, n, c], k) => `<text x="0" y="${28 + k * 54}" fill="#b7c3bb" style="font-size:13px">${t}</text><rect x="0" y="${36 + k * 54}" width="${Math.max(2, n / mx * bw)}" height="12" rx="6" fill="${c}"/><text x="${Math.max(2, n / mx * bw) + 10}" y="${47 + k * 54}" fill="#fff" style="font-size:13px">${money(n)}</text>`).join("");
  };
  const run = () => {
    const b = num(el, "nb"), r1 = num(el, "nc"), r2 = num(el, "nn"), am = +$("#na", el).value, t = +$("#nt", el).value, pen = num(el, "np");
    const p1 = mortgagePayment(b, r1, am), p2 = mortgagePayment(b, r2, am);
    const i1 = balanceAfter(b, r1, am, "monthly", t).int, i2 = balanceAfter(b, r2, am, "monthly", t).int;
    v = {i1, i2};
    $("#nsave", el).textContent = money(Math.max(0, i1 - i2 - pen));
    $("#n1", el).textContent = money(p1); $("#n2", el).textContent = money(p2); $("#n3", el).textContent = money(p1 - p2);
    $("#n4", el).textContent = pen && p1 > p2 ? Math.ceil(pen / ((i1 - i2) / (t * 12))) + " months" : "Right away";
    draw();
  };
  wire(el, run); resizeDraw(svg, draw); run();
};

/* ---------- 7. Business loan ---------- */
const mountBiz = el => {
  el.innerHTML = `<div class="calc"><div class="panel">
    ${field("ba", "Loan amount", {pre: "$", v: 250000, range: 1, min: 10000, max: 5000000, step: 5000})}
    <div class="two">${field("br", "Annual interest rate", {suf: "%", v: 8.95, fmt: false, hint: "sample"})}${select("bt", "Term", [[12, "1 year"], [24, "2 years"], [36, "3 years"], [60, "5 years"], [84, "7 years"], [120, "10 years"], [180, "15 years"]], 60)}</div>
    ${select("bk", "Financing type", [["term", "Term loan"], ["equip", "Equipment financing"], ["sbl", "Canada Small Business Financing loan"], ["cre", "Commercial mortgage"]], "term")}
  </div>
  <div class="res" aria-live="polite">
    <div><div class="lbl">Monthly payment</div><div class="huge num" id="bpay">$0</div></div>
    <div class="rows" id="brows"></div>
    <p class="note" id="bnote"></p>
  </div></div>`;
  const notes = {term: "Term loans fund growth, renovations or inventory with fixed monthly payments.", equip: "Equipment financing usually uses the equipment itself as security, so less cash is tied up.", sbl: "The federal Canada Small Business Financing Program can help with equipment, leaseholds and real property. Lender rates are capped under the program.", cre: "Commercial mortgages often amortize over 20 to 25 years; this shows the term you chose."};
  const run = () => {
    const a = num(el, "ba"), r = num(el, "br") / 1200, n = +$("#bt", el).value, pay = pmtRaw(a, r, n), tot = pay * n;
    $("#bpay", el).textContent = money(pay);
    $("#brows", el).innerHTML = [["Amount borrowed", a], ["Total interest", tot - a]].map(([t, v]) => `<div class="rw"><span>${t}</span><span class="num">${money(v)}</span><div class="b"><i style="width:${v / tot * 100}%"></i></div></div>`).join("") + `<div class="rw tot"><span>Total repaid</span><span class="num">${money(tot)}</span></div>`;
    $("#bnote", el).textContent = notes[$("#bk", el).value] + " Estimate only.";
  };
  wire(el, run); run();
};


/* ---------- 8. First-time home buyers' tax credit (federal, line 31270) ---------- */
const mountFTB = el => {
  el.innerHTML = `<div class="calc"><div class="panel">
    ${select("fy", "Year you buy", [[2026, "2026"], [2025, "2025"]], 2026)}
    ${select("fw", "Buying", [["solo", "On my own"], ["two", "With a spouse or common-law partner"]], "solo")}
    <div id="fsplit" hidden>${field("fs", "Your share of the claim", {suf: "%", v: 50, fmt: false, range: 1, min: 0, max: 100, step: 5})}</div>
    ${check("fe", "I haven't lived in a home that I (or my spouse or partner) owned this year or in the past 4 years", true)}
    <p class="small" style="margin-top:14px">You can also qualify if you or a family member you're buying for is eligible for the disability tax credit.</p>
  </div>
  <div class="res" aria-live="polite">
    <div><div class="lbl">Federal tax you could save</div><div class="huge num" id="ftot">$0</div></div>
    <div class="rows" id="frows"></div>
    <p class="warn" id="fwarn" hidden></p>
    <p class="note">Claimed as the home buyers' amount (line 31270) on your tax return for the year you buy. It's a non-refundable credit: it lowers the federal tax you owe, but won't be paid out if you owe less.</p>
  </div></div>`;
  const run = () => {
    const rate = +$("#fy", el).value >= 2026 ? 14 : 14.5, two = $("#fw", el).value === "two", ok = $("#fe", el).checked;
    $("#fsplit", el).hidden = !two;
    const share = two ? Math.min(100, Math.max(0, num(el, "fs"))) : 100, base = ok ? 10000 : 0, tot = base * rate / 100;
    const w = $("#fwarn", el); w.hidden = ok; w.textContent = "To qualify as a first-time buyer, you can't have lived in a home owned by you or your spouse or partner this year or in the past 4 years.";
    $("#ftot", el).textContent = money(tot);
    const rows = two ? [["Your claim", tot * share / 100], ["Your spouse or partner's claim", tot * (100 - share) / 100]] : [["Your claim", tot]];
    $("#frows", el).innerHTML = `<div class="rw"><span>Home buyers' amount</span><span class="num">${money(base)}</span></div><div class="rw"><span>Federal credit rate for ${$("#fy", el).value}</span><span class="num">${pct(rate)}</span></div>` +
      rows.map(([t, v]) => `<div class="rw"><span>${t}</span><span class="num">${money(v)}</span><div class="b"><i style="width:${tot ? v / tot * 100 : 0}%"></i></div></div>`).join("") + `<div class="rw tot"><span>Total for your household</span><span class="num">${money(tot)}</span></div>`;
  };
  wire(el, run); run();
};

window.CALC = {payment: mountPayment, afford: mountAfford, ltt: mountLTT, cmhc: mountCMHC, closing: mountClosing, renew: mountRenew, biz: mountBiz, ftb: mountFTB};
document.querySelectorAll("[data-calc]").forEach(e => window.CALC[e.dataset.calc](e, e.hasAttribute("data-compact")));
}
