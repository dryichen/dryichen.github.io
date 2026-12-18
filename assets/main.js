(() => {
  const SITE = window.SITE || { pubs: [], honors: [], journals: [], tools: [] };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function mulberry32(a) {
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // ---------- Language ----------
  const ZH = document.documentElement.lang.startsWith("zh");
  const T = ZH ? {
    words: ["染色质环", "黏连蛋白与 STAG2", "干细胞命运", "白血病", "肉瘤多组学", "机器学习"],
    citesSoFar: (y, n, last) => `${y} 年：${n} 次引用${last ? "（截至目前）" : ""}`,
    open: "打开", status: { Live: "已上线", Planned: "规划中", "In development": "开发中", "Coming soon": "即将上线" },
    first: "第一作者", cofirst: "共同第一作者", eq: "同等贡献", corr: "通讯作者", pre: "预印本",
    featBadge: (p) => (p.lead && p.corr ? "第一兼通讯作者" : p.lead ? "第一作者" : p.cofirst ? "共同第一作者" : p.eq ? "同等贡献作者" : "通讯作者"),
    inRevision: "修回中", accepted: "已接收", citedBy: (n) => `被引 ${n} 次`, keyPapers: "代表论文", story: "阅读研究故事",
    showFewer: "收起", showAll: (n) => `显示全部 ${n} 篇`, showing: (a, b) => `显示 ${a} / ${b} 篇`,
    none: "没有匹配的结果。", loadingCites: "正在从 Google Scholar 读取引用数…",
    cited: (n) => `${n} 篇被引论文，按 Google Scholar 引用数排序`, top: "高被引",
    updated: (d) => `引用数据来自 Google Scholar，更新于 ${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日。`,
    cite: "引用", copyCite: "复制引文", copyBib: "复制 BibTeX", copied: "已复制到剪贴板", close: "关闭",
    groups: { page: "页面", story: "研究故事", pub: "论文", talk: "报告", tool: "工具" }, noResults: "没有找到结果",
    kind: { oral: "口头报告", poster: "壁报", posters: "壁报（多篇）", talk: "学术报告" },
    days: "天", next: "下一场", presented: "已举行", live: "正在进行",
    note: (n) => n.replace("Oral presentation", "口头报告").replace("Abstract Achievement Award", "摘要成就奖")
      .replace(/^In revision at (.*)$/, "$1 修回中").replace("ASH abstract", "ASH 摘要").replace("Meeting abstract", "会议摘要"),
  } : {
    words: ["chromatin loops", "cohesin & STAG2", "stem cell fate", "leukemia", "sarcoma multi-omics", "machine learning"],
    citesSoFar: (y, n, last) => `${y}: ${n} citations${last ? " so far" : ""}`,
    open: "Open", status: {},
    first: "First author", cofirst: "Co-first author", eq: "Equal contribution", corr: "Corresponding", pre: "Preprint",
    featBadge: (p) => (p.lead && p.corr ? "First & corresponding author" : p.lead ? "First author" : p.cofirst ? "Co-first author" : p.eq ? "Equal contribution" : "Corresponding author"),
    inRevision: "In revision", accepted: "Accepted", citedBy: (n) => `Cited by ${n}`, keyPapers: "Key papers", story: "Read the story",
    showFewer: "Show fewer", showAll: (n) => `Show all ${n} publications`, showing: (a, b) => `Showing ${a} of ${b}`,
    none: "Nothing matches that search.", loadingCites: "Loading citation counts from Google Scholar…",
    cited: (n) => `${n} cited papers, by Google Scholar citations`, top: "Top",
    updated: (d) => `Citation metrics from Google Scholar, updated ${d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}.`,
    cite: "Cite", copyCite: "Copy citation", copyBib: "Copy BibTeX", copied: "Copied to clipboard", close: "Close",
    groups: { page: "Pages", story: "Stories", pub: "Papers", talk: "Talks", tool: "Tools" }, noResults: "No results",
    kind: { oral: "Oral presentation", poster: "Poster", posters: "Posters", talk: "Presentation" },
    days: "days", next: "Up next", presented: "Presented", live: "Happening now",
    note: (n) => n,
  };
  const L = ZH ? "/zh" : "";
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (!isMac) $$("kbd").forEach((k) => { if (k.textContent === "⌘K") k.textContent = "Ctrl K"; });

  // CUIMC blues
  const BLUE = "#0077c8", BLUE_HI = "#52a9e6", WHITE = "#e6ebf2", GREY = "#7d8aa0";

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // ---------- Nav ----------
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const burger = $(".burger"), menu = $("#mobile-menu");
  const setMenu = (open) => { burger.setAttribute("aria-expanded", String(open)); menu.hidden = !open; };
  burger.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

  // ---------- Cursor glow ----------
  const glow = $(".cursor-glow");
  if (glow && matchMedia("(hover: hover)").matches && !reduced) {
    let tx = -999, ty = -999, x = tx, y = ty;
    addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const follow = () => {
      x += (tx - x) * 0.12; y += (ty - y) * 0.12;
      glow.style.setProperty("--cx", x + "px");
      glow.style.setProperty("--cy", y + "px");
      requestAnimationFrame(follow);
    };
    follow();
  }

  // ---------- Rotating word ----------
  const rot = $("#rot");
  if (rot && !reduced) {
    const words = T.words;
    let w = 0;
    setInterval(() => {
      rot.classList.add("out");
      setTimeout(() => {
        w = (w + 1) % words.length;
        rot.textContent = words[w];
        rot.classList.remove("out");
        rot.classList.add("in");
        void rot.offsetWidth;
        rot.classList.remove("in");
      }, 450);
    }, 2600);
  }

  // ---------- Chromatin fibre (trefoil-knotted, coiled) with loop extrusion ----------
  function chromatin(cv) {
    const ctx = cv.getContext("2d");
    const portrait = $(".hero-portrait");
    const TAU = Math.PI * 2;
    const small = innerWidth < 700;
    const N = small ? 900 : 1500;
    const TURNS = small ? 90 : 150;
    let W = 0, H = 0, running = true, t = 0, mx = 0, my = 0, smx = 0, smy = 0;

    const axis = (u) => {
      const a = TAU * u;
      return [(Math.sin(a) + 2 * Math.sin(2 * a)) / 3, (Math.cos(a) - 2 * Math.cos(2 * a)) / 3, -Math.sin(3 * a) / 2.2];
    };
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const norm = (p) => { const l = Math.hypot(p[0], p[1], p[2]) || 1; return [p[0] / l, p[1] / l, p[2] / l]; };
    const A = [], T = [], N1 = [], N2 = [];
    for (let i = 0; i < N; i++) {
      const u = i / N;
      const p = axis(u), tg = norm(sub(axis(u + 0.001), axis(u - 0.001)));
      const n1 = norm(cross(tg, [0.3, 0.9, 0.3]));
      A.push(p); T.push(tg); N1.push(n1); N2.push(cross(tg, n1));
    }
    const loops = [0.07, 0.24, 0.41, 0.58, 0.75, 0.92].map((s, k) => ({ s, ph: k * 1.37, sp: 0.42 + 0.07 * (k % 3) }));
    const stops = [[228, 236, 246], [140, 165, 200], [228, 236, 246], [140, 165, 200]];
    const colAt = (s) => {
      const k = s * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(k)), f = k - i;
      return stops[i].map((v, j) => Math.round(v + (stops[i + 1][j] - v) * f));
    };
    const cols = Array.from({ length: N }, (_, i) => colAt(i / N));

    function resize() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

    const P = new Array(N);
    function frame() {
      t += 0.016;
      smx += (mx - smx) * 0.04; smy += (my - smy) * 0.04;
      const wide = W > 900;
      let cx, cy, scale;
      if (portrait) {
        scale = wide ? Math.min(W * 0.27, H * 0.42) : Math.min(W * 0.42, H * 0.3);
        const r = portrait.getBoundingClientRect(), c = cv.getBoundingClientRect();
        cx = r.left - c.left + r.width / 2; cy = r.top - c.top + r.height / 2;
      } else {
        cx = wide ? W * 0.8 : W * 0.78; cy = H * 0.5;
        scale = wide ? Math.min(W * 0.2, H * 0.48) : Math.min(W * 0.38, H * 0.4);
      }
      const ay = t * 0.1 + smx * 1.1, ax = 0.5 + smy * 0.5 + Math.sin(t * 0.07) * 0.15;
      const cyA = Math.cos(ay), syA = Math.sin(ay), cxA = Math.cos(ax), sxA = Math.sin(ax);
      const lp = loops.map((L) => {
        const g = 0.5 + 0.5 * Math.sin(t * L.sp + L.ph);
        const w = 0.006 + 0.03 * g * g;
        return { a: L.s - w, b: L.s + w, g, amp: 0.05 + 5.5 * w, s: L.s };
      });

      for (let i = 0; i < N; i++) {
        const s = i / N, ph = TAU * TURNS * s + t * 0.6, r = 0.038;
        let x = A[i][0] + r * (Math.cos(ph) * N1[i][0] + Math.sin(ph) * N2[i][0]);
        let y = A[i][1] + r * (Math.cos(ph) * N1[i][1] + Math.sin(ph) * N2[i][1]);
        let z = A[i][2] + r * (Math.cos(ph) * N1[i][2] + Math.sin(ph) * N2[i][2]);
        for (const L of lp) {
          if (s > L.a && s < L.b) {
            const u = (s - L.a) / (L.b - L.a), bulge = Math.sin(Math.PI * u);
            const k = L.amp * bulge, pull = (s - (L.a + L.b) / 2) * 1.6 * bulge;
            const n = N2[i], tg = T[i];
            x += n[0] * k - tg[0] * pull; y += n[1] * k - tg[1] * pull; z += n[2] * k - tg[2] * pull;
          }
        }
        const x1 = x * cyA + z * syA, z1 = -x * syA + z * cyA;
        const y1 = y * cxA - z1 * sxA, z2 = y * sxA + z1 * cxA;
        const f = 4 / (4 + z2);
        P[i] = [cx + x1 * scale * f, cy + y1 * scale * f, f];
      }

      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (let i = 1; i < N; i++) {
        const a = P[i - 1], b = P[i], c = cols[i], d = b[2];
        ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${(0.16 + 0.55 * (d - 0.8)).toFixed(3)})`;
        ctx.lineWidth = 1.1 * d;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      for (let i = 0; i < N; i += 3) {
        const p = P[i], c = cols[i], d = p[2];
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${Math.min(0.9, 0.2 + 0.9 * (d - 0.8)).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(0.5, 1.7 * d * (scale / 330)), 0, TAU); ctx.fill();
      }
      lp.forEach((L) => {
        const ia = Math.max(0, Math.round(L.a * N)), ib = Math.min(N - 1, Math.round(L.b * N));
        const pa = P[ia], pb = P[ib];
        const x = (pa[0] + pb[0]) / 2, y = (pa[1] + pb[1]) / 2, d = (pa[2] + pb[2]) / 2;
        const r = (5 + 7 * L.g) * d * (scale / 330);
        const grd = ctx.createRadialGradient(x, y, 0, x, y, r * 3.4);
        grd.addColorStop(0, `rgba(0,119,200,${(0.35 + 0.4 * L.g).toFixed(2)})`);
        grd.addColorStop(1, "rgba(0,119,200,0)");
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(x, y, r * 3.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = "rgba(130,195,240,.95)";
        ctx.lineWidth = 1.8 * d;
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, ay * 0.7 + L.s * 6, 0, TAU); ctx.stroke();
      });
      ctx.globalCompositeOperation = "source-over";
      if (running && !reduced) requestAnimationFrame(frame);
    }
    frame();
    if (!reduced) {
      new IntersectionObserver(([e]) => {
        const was = running;
        running = e.isIntersecting && !document.hidden;
        if (running && !was) requestAnimationFrame(frame);
      }).observe(cv);
      document.addEventListener("visibilitychange", () => {
        const was = running;
        running = !document.hidden;
        if (running && !was) requestAnimationFrame(frame);
      });
    }
  }
  $$("canvas.chromatin").forEach(chromatin);

  // ---------- Journal marquee ----------
  const mq1 = $("#mq1"), mq2 = $("#mq2");
  if (mq1 && mq2) {
    const fill = (el, list) => { const html = list.map((j) => `<span>${esc(j)}</span>`).join(""); el.innerHTML = html + html; };
    const half = Math.ceil(SITE.journals.length / 2);
    fill(mq1, SITE.journals.slice(0, half));
    fill(mq2, SITE.journals.slice(half));
  }

  // ---------- Numbers ----------
  const pubs = SITE.pubs.slice().sort((a, b) => b.y - a.y);
  const isLead = (p) => p.lead || p.eq || p.corr;
  const M = SITE.metrics || {};
  const counts = { pubs: pubs.length, leads: pubs.filter(isLead).length, citations: M.citations || 0, h: M.h || 0 };
  const talks = SITE.talks || [];
  counts.talks = talks.length;
  counts.orals = talks.filter((t) => t.kind === "oral").length;
  counts.cities = new Set(talks.map((t) => t.place.replace(/ \(virtual\)$/, ""))).size;

  // ---------- Live Google Scholar numbers (written daily on the server by bin/update_scholar.py) ----------
  const normTitle = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim().slice(0, 40);
  let scholarCites = null;   // Map of normalised title -> citations, once loaded
  const citesFor = (p) => (scholarCites ? scholarCites.get(normTitle(p.t)) : undefined);
  let rerenderPubs = null;
  function renderChart(years) {
    const el = $("#cite-chart");
    if (!el || !years) return;
    const ys = Object.keys(years).sort();
    const max = Math.max(...ys.map((y) => years[y]), 1);
    el.innerHTML = ys.map((y, k) => `
      <div class="cite-bar" style="--k:${k}" title="${T.citesSoFar(y, years[y], k === ys.length - 1)}">
        <b>${years[y]}</b><i style="height:calc((100% - 34px) * ${(years[y] / max).toFixed(3)})"></i><span>’${y.slice(2)}</span>
      </div>`).join("");
  }
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = 1;
    const key = el.dataset.count;
    const target = () => (counts[key] != null ? counts[key] : +key);
    if (reduced) { el.textContent = target(); return; }
    const t0 = performance.now(), dur = 1600;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = Math.round(target() * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ---------- Tools ----------
  const toolsEl = $("#tools");
  if (toolsEl) {
    toolsEl.innerHTML = (SITE.tools || []).slice(0, +toolsEl.dataset.limit || Infinity).map((tl0, i) => {
      const tl = ZH && tl0.zh ? { ...tl0, ...tl0.zh } : tl0;
      const live = tl.status === "Live" && tl.url;
      const statusCls = tl.status === "Coming soon" ? "status soon" : "status";
      return `
      <article class="tool reveal${live ? " live" : ""}" style="--i:${i}">
        <div class="art" data-art="${esc(tl.art || "loops")}"><svg viewBox="0 0 400 170" aria-hidden="true"></svg></div>
        <div class="tool-body">
          <div class="tool-top"><h3>${esc(tl.name)}</h3>${live ? `<a class="btn primary" href="${esc(tl.url)}">${T.open}</a>` : `<span class="${statusCls}">${esc(T.status[tl.status] || tl.status)}</span>`}</div>
          <p class="tagline">${esc(tl.tagline)}</p>
          <p class="desc">${esc(tl.desc)}</p>
          <ul class="chips">${(tl.tags || []).map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
        </div>
      </article>`;
    }).join("");
  }

  // ---------- Illustrations ----------
  let gid = 0;
  const svgEl = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  };
  const silver = (svg) => {
    const id = "g" + gid++;
    const defs = svgEl("defs", {}, svg);
    const g = svgEl("linearGradient", { id, x1: 0, x2: 1 }, defs);
    [["0", WHITE], ["1", "#8a97ab"]].forEach(([o, c]) => svgEl("stop", { offset: o, "stop-color": c }, g));
    return `url(#${id})`;
  };
  const ART = {
    loops(svg) {
      const g = silver(svg);
      svgEl("path", { d: "M10 140 H390", class: "art-stroke draw", stroke: g, "stroke-width": 2.5, "stroke-opacity": 0.7 }, svg);
      [[60, 34, 0], [140, 52, 0.6], [228, 70, 1.2], [318, 44, 1.8]].forEach(([x, r, d]) => {
        const p = svgEl("path", { d: `M${x - r * 0.5} 140 C ${x - r * 1.3} ${140 - r * 2.2}, ${x + r * 1.3} ${140 - r * 2.2}, ${x + r * 0.5} 140`, class: "art-stroke loop", stroke: g, "stroke-width": 2.5 }, svg);
        p.style.animationDelay = d + "s";
        const ring = svgEl("ellipse", { cx: x, cy: 140, rx: 9, ry: 5, fill: "none", stroke: BLUE_HI, "stroke-width": 2.5, class: "ring" }, svg);
        ring.style.animationDelay = d + "s";
      });
    },
    clusters(svg) {
      const r = mulberry32(3);
      const g = () => { let u = 0; while (!u) u = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * r()); };
      [[100, 85, BLUE_HI, "S1"], [210, 60, WHITE, "S2"], [305, 105, GREY, "S3"]].forEach(([cx, cy, c, lab], k) => {
        const grp = svgEl("g", { class: "dot-float" }, svg);
        grp.style.animationDelay = k * 0.8 + "s";
        for (let i = 0; i < 60; i++) svgEl("circle", { cx: cx + g() * 26, cy: cy + g() * 18, r: 2.6, fill: c, "fill-opacity": 0.85 }, grp);
        const t = svgEl("text", { x: cx, y: cy - 38, "text-anchor": "middle", fill: c, "font-family": "Outfit, sans-serif", "font-size": 13, "font-weight": 700 }, grp);
        t.textContent = lab;
      });
    },
    roc(svg) {
      const x0 = 70, x1 = 330, y0 = 18, y1 = 152;
      svgEl("path", { d: `M${x0} ${y0} V${y1} H${x1}`, fill: "none", stroke: "rgba(255,255,255,.3)", "stroke-width": 1.2 }, svg);
      svgEl("path", { d: `M${x0} ${y1} L${x1} ${y0}`, fill: "none", stroke: "rgba(255,255,255,.25)", "stroke-dasharray": "4 5" }, svg);
      let d = `M${x0} ${y1}`;
      for (let i = 1; i <= 40; i++) {
        const fpr = i / 40, tpr = 1 - Math.pow(1 - fpr, 4.2);
        d += ` L${(x0 + fpr * (x1 - x0)).toFixed(1)} ${(y1 - tpr * (y1 - y0)).toFixed(1)}`;
      }
      svgEl("path", { d: d + ` L${x1} ${y1} Z`, fill: BLUE, "fill-opacity": 0.14 }, svg);
      svgEl("path", { d, class: "art-stroke draw", stroke: BLUE_HI, "stroke-width": 3 }, svg);
    },
    converge(svg) {
      // Pathway members feeding one shared program; one member is withheld (dashed) and scored against it
      const hub = [262, 85], ys = [24, 64, 106, 146];
      ys.forEach((y, i) => {
        const out = i === 2;
        svgEl("path", { d: `M92 ${y} C 170 ${y}, 190 85, ${hub[0] - 18} 85`, class: out ? "art-stroke" : "art-stroke draw",
          stroke: out ? BLUE_HI : "rgba(255,255,255,.45)", "stroke-width": out ? 2 : 1.6, "stroke-dasharray": out ? "4 6" : null }, svg);
        svgEl("circle", { cx: 82, cy: y, r: out ? 8 : 7, fill: out ? "none" : i % 2 ? GREY : WHITE, stroke: out ? BLUE_HI : "none", "stroke-width": 2, class: out ? "node-pulse" : "" }, svg);
        const tx = svgEl("text", { x: 58, y: y + 4, "text-anchor": "end", fill: out ? BLUE_HI : GREY, "font-family": "Outfit, sans-serif", "font-size": 12, "font-weight": 700 }, svg);
        tx.textContent = "M" + (i + 1);
      });
      svgEl("circle", { cx: hub[0], cy: hub[1], r: 30, fill: BLUE, "fill-opacity": 0.14 }, svg);
      svgEl("circle", { cx: hub[0], cy: hub[1], r: 15, fill: BLUE, class: "node-pulse" }, svg);
      svgEl("path", { d: "M300 85 H372", class: "art-stroke draw", stroke: BLUE_HI, "stroke-width": 2.5 }, svg);
      svgEl("path", { d: "M372 77 V93", stroke: "rgba(255,255,255,.5)", "stroke-width": 1.5 }, svg);
      const d = svgEl("text", { x: 372, y: 112, "text-anchor": "middle", fill: GREY, "font-family": "Fraunces, serif", "font-style": "italic", "font-size": 15 }, svg);
      d.textContent = "δ";
    },
    network(svg) {
      const r = mulberry32(9);
      const nodes = Array.from({ length: 16 }, () => [40 + r() * 320, 20 + r() * 130]);
      nodes[0] = [200, 85];
      nodes.forEach((a, i) => nodes.forEach((b, j) => {
        if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 110) svgEl("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "rgba(255,255,255,.16)", "stroke-width": 1 }, svg);
      }));
      nodes.forEach(([x, y], i) => {
        const hub = i === 0;
        const c = svgEl("circle", { cx: x, cy: y, r: hub ? 11 : 4 + r() * 4, fill: hub ? BLUE : i % 3 ? GREY : WHITE, class: hub || i % 4 === 0 ? "node-pulse" : "" }, svg);
        c.style.animationDelay = (i * 0.17).toFixed(2) + "s";
      });
    },
  };
  $$(".art[data-art]").forEach((box) => {
    const svg = $("svg", box);
    if (!svg || !ART[box.dataset.art]) return;
    ART[box.dataset.art](svg);
    $$(".draw", svg).forEach((p) => p.style.setProperty("--len", Math.ceil(p.getTotalLength())));
  });
  $$(".tile, .chapter-art").forEach((card) => card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
  }));

  // ---------- Publications ----------
  const linkFor = (p) => p.doi ? "https://doi.org/" + p.doi
    : p.abs ? "https://scholar.google.com/scholar?q=" + encodeURIComponent(p.t)
    : "https://pubmed.ncbi.nlm.nih.gov/?term=" + encodeURIComponent(p.t);
  const authors = (a) => esc(a).replace(/Chen Y([#*]?)/g, "<b>Chen Y$1</b>");
  const badges = (p) => [
    p.lead && `<span class="badge lead">${T.first}</span>`,
    p.cofirst ? `<span class="badge lead">${T.cofirst}</span>` : p.eq && `<span class="badge">${T.eq}</span>`,
    p.corr && `<span class="badge">${T.corr}</span>`,
    p.note && `<span class="badge note">${esc(T.note(p.note))}</span>`,
    p.accepted && `<span class="badge lead">${T.accepted}</span>`,
    p.pre && !p.note && `<span class="badge">${T.pre}</span>`,
  ].filter(Boolean).join("");
  const storyUrl = (p) => p.story && `${L}/work/${p.story}/`;

  const featEl = $("#featured");
  if (featEl) {
    const limit = +featEl.dataset.limit || Infinity;
    const fresh = (p) => (p.note || p.accepted || p.fresh ? 1 : 0);
    const feat = pubs.filter((p) => p.featured).sort((a, b) => fresh(b) - fresh(a) || b.y - a.y).slice(0, limit);
    featEl.innerHTML = feat.map((p, i) => `
      <a class="feat reveal${p.story ? " has-story" : ""}" style="--i:${i}" data-t="${esc(normTitle(p.t))}" href="${storyUrl(p) || linkFor(p)}"${p.story ? "" : ' target="_blank" rel="noopener"'}>
        <p class="feat-j">${esc(p.note ? p.note.replace("In revision at ", "") : p.j)}</p>
        <p class="feat-y">${p.note ? (T.inRevision + " · " + esc(p.j) + " " + p.y).toUpperCase() : p.accepted ? (T.accepted + " · " + p.y).toUpperCase() : p.y}</p>
        <p class="feat-t">${esc(p.t)}</p>
        <div class="feat-foot">${isLead(p) ? `<span class="feat-badge">${T.featBadge(p)}</span>` : ""}${p.story ? `<span class="feat-story">${T.story} →</span>` : ""}</div>
      </a>`).join("");
  }

  $$(".key-papers[data-papers]").forEach((box) => {
    const picks = box.dataset.papers.split("|").map((q) => pubs.find((p) => p.t.toLowerCase().startsWith(q.toLowerCase()) && !p.abs) || pubs.find((p) => p.t.toLowerCase().startsWith(q.toLowerCase()))).filter(Boolean);
    box.innerHTML = `<p class="kp-title">${T.keyPapers}</p><ul>` + picks.map((p) =>
      `<li><a href="${storyUrl(p) || linkFor(p)}"${p.story ? "" : ' target="_blank" rel="noopener"'}>${esc(p.t)}<span>${esc(p.note ? p.note.replace("In revision at ", T.inRevision + " · ") : p.j)} ${p.note ? "" : p.accepted ? "· " + T.accepted : p.y}</span></a></li>`).join("") + "</ul>";
  });

  const list = $("#pub-list");
  if (list) {
    const countEl = $("#pub-count"), search = $("#pub-search");
    let filter = "all", expanded = false;
    const PREVIEW = 10;
    const moreBtn = document.createElement("button");
    moreBtn.className = "show-more";
    list.after(moreBtn);
    moreBtn.addEventListener("click", () => { expanded = !expanded; renderPubs(); if (!expanded) list.scrollIntoView({ block: "start" }); });
    const item = (p, rank) => `
            <li class="pub">
              ${rank ? `<span class="rank">${rank}</span> ` : ""}<a class="pt" href="${linkFor(p)}" target="_blank" rel="noopener">${esc(p.t)}</a>
              <p class="au">${authors(p.a)}</p>
              <p class="ve"><span class="jn">${esc(p.j)}</span>${citesFor(p) ? `<span class="cites">${T.citedBy(citesFor(p))}</span>` : ""}${badges(p)}${p.story ? `<a class="badge story-link" href="${storyUrl(p)}">${T.story} →</a>` : ""}<button class="cite-btn" type="button" data-cite-i="${pubs.indexOf(p)}">${T.cite}</button></p>
            </li>`;
    function renderPubs() {
      const q = search.value.trim().toLowerCase();
      if (filter === "cited") {
        moreBtn.hidden = true;
        if (!scholarCites) { countEl.textContent = ""; list.innerHTML = `<p class="empty">${T.loadingCites}</p>`; return; }
        const ranked = pubs.filter((p) => citesFor(p) && (!q || (p.t + " " + p.j + " " + p.a).toLowerCase().includes(q)))
          .sort((a, b) => citesFor(b) - citesFor(a));
        countEl.textContent = T.cited(ranked.length);
        list.innerHTML = `<div class="year-group"><div class="yr">${T.top}</div><ol>${ranked.map((p, i) => item(p, i + 1)).join("")}</ol></div>`;
        return;
      }
      const shown = pubs.filter((p) => {
        const okF = filter === "all" || (filter === "lead" ? isLead(p) : filter === "pre" ? p.pre : p.topic === filter);
        const okQ = !q || (p.t + " " + p.j + " " + p.a + " " + p.y).toLowerCase().includes(q);
        return okF && okQ;
      });
      const collapsible = filter === "all" && !q && shown.length > PREVIEW;
      const visible = collapsible && !expanded ? shown.slice(0, PREVIEW) : shown;
      moreBtn.hidden = !collapsible;
      moreBtn.textContent = expanded ? T.showFewer : T.showAll(shown.length);
      countEl.textContent = T.showing(visible.length, pubs.length);
      if (!shown.length) { list.innerHTML = `<p class="empty">${T.none}</p>`; return; }
      const years = [...new Set(visible.map((p) => p.y))];
      list.innerHTML = years.map((y) => `
        <div class="year-group">
          <div class="yr">${y}</div>
          <ol>${visible.filter((p) => p.y === y).map((p) => item(p)).join("")}
          </ol>
        </div>`).join("");
    }
    $$(".filters button").forEach((b) => b.addEventListener("click", () => {
      $$(".filters button").forEach((x) => x.classList.toggle("on", x === b));
      filter = b.dataset.f;
      renderPubs();
    }));
    search.addEventListener("input", renderPubs);
    renderPubs();
    rerenderPubs = renderPubs;
  }

  // ---------- Honors ----------
  const honorsEl = $("#honors");
  if (honorsEl) {
    honorsEl.innerHTML = SITE.honors.map((h, i) => `
      <li class="reveal" style="--i:${i % 4}">
        <span class="hy">${h.y}</span>
        <div><p class="ht">${esc(ZH && h.tz ? h.tz : h.t)}</p><p class="hp">${esc(ZH && h.pz ? h.pz : h.p)}</p></div>
      </li>`).join("");
  }

  fetch("/data/scholar.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (!d) return;
      counts.citations = d.citations;
      counts.h = d.h;
      $$('[data-count="citations"], [data-count="h"]').forEach((el) => { if (el.dataset.done) el.textContent = counts[el.dataset.count]; });
      scholarCites = new Map((d.papers || []).map((p) => [normTitle(p.t), p.c]));
      const md = $("#metrics-date");
      if (md && d.updated) md.textContent = T.updated(new Date(d.updated));
      renderChart(d.years);
      $$(".feat[data-t]").forEach((card) => {
        const c = scholarCites.get(card.dataset.t);
        if (c && !$(".feat-c", card)) $(".feat-y", card).insertAdjacentHTML("afterend", `<p class="feat-c">${T.citedBy(c)}</p>`);
      });
      if (rerenderPubs) rerenderPubs();
    })
    .catch(() => {});

  // ---------- Talks ----------
  const talksEl = $("#talks");
  if (talksEl) {
    const years = [...new Set(talks.map((t) => t.y))];
    talksEl.innerHTML = years.map((y) => `
      <div class="year-group reveal">
        <div class="yr">${y}</div>
        <ol>${talks.filter((t) => t.y === y).map((t) => `
          <li class="talk${t.upcoming ? " upcoming" : ""}">
            <p class="tk-type"><span class="badge${t.kind === "oral" ? " lead" : ""}">${T.kind[t.kind]}</span>${t.award ? `<span class="badge award">★ ${esc(ZH ? t.awardz : t.award)}</span>` : ""}${t.upcoming ? `<span class="badge note" data-upcoming>${T.next}</span>` : ""}</p>
            <p class="tk-ev">${esc(ZH ? t.evz : t.ev)}</p>
            ${t.t ? `<p class="tk-t">${esc(t.t)}</p>` : ""}
            <p class="tk-place">${esc(ZH ? t.placez : t.place)}</p>
          </li>`).join("")}
        </ol>
      </div>`).join("");
  }

  // ---------- Countdown to the next meeting ----------
  $$("[data-countdown]").forEach((box) => {
    const at = new Date(box.dataset.countdown).getTime(), end = at + 4 * 864e5;
    const days = $("[data-cd-days]", box), state = $("[data-cd-state]", box);
    const part = (k) => $(`[data-cd="${k}"]`, box);
    const tick = () => {
      const now = Date.now(), ms = at - now;
      if (ms <= 0) {
        const live = now < end;
        box.classList.add(live ? "is-live" : "is-past");
        if (state) state.textContent = live ? T.live : T.presented;
        if (days) days.textContent = live ? T.live : "";
        if (!live) $$("[data-upcoming]").forEach((e) => e.remove());
        return;
      }
      const d = Math.floor(ms / 864e5);
      if (days) days.textContent = `${d} ${T.days}`;
      if (part("d")) {
        part("d").textContent = d;
        part("h").textContent = String(Math.floor(ms / 36e5) % 24).padStart(2, "0");
        part("m").textContent = String(Math.floor(ms / 6e4) % 60).padStart(2, "0");
        part("s").textContent = String(Math.floor(ms / 1e3) % 60).padStart(2, "0");
        setTimeout(tick, 1000 - (now % 1000));
      }
    };
    tick();
  });

  // ---------- Toast & clipboard ----------
  const toastEl = $(".toast");
  let toastT;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("on"), 2200);
  };
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    toast(T.copied);
  };

  // ---------- Cite (formatted citation or BibTeX) ----------
  const authorHead = (a) => a.replace(/[#*]/g, "").split("…")[0].replace(/,?\s*et al\.?\s*$/, "").replace(/[,\s]+$/, "");
  const truncated = (a) => /…|et al/.test(a);
  const citation = (p) => `${authorHead(p.ao || p.a)}${truncated(p.ao || p.a) ? ", et al" : ""}. ${p.t}. ${p.j}${p.abs ? " (abstract)" : ""}. ${p.y}${p.doi ? ". doi:" + p.doi : ""}.`;
  const bibtex = (p) => {
    const names = authorHead(p.ao || p.a).split(/,\s*/).filter(Boolean).map((n) => {
      const m = n.match(/^(.*\S)\s+([A-Z]{1,3})$/);
      return m ? `${m[1]}, ${m[2].split("").join(". ")}.` : n;
    });
    const key = (names[0] || "anon").split(",")[0].toLowerCase().normalize("NFKD").replace(/[^a-z]/g, "") + p.y +
      ((p.t.toLowerCase().match(/[a-z]{5,}/) || ["paper"])[0]);
    const f = [["title", `{${p.t}}`], ["author", names.join(" and ") + (truncated(p.ao || p.a) ? " and others" : "")], ["journal", p.j], ["year", p.y]];
    if (p.doi) f.push(["doi", p.doi]);
    if (p.note) f.push(["note", p.note]);
    return `@article{${key},\n` + f.map(([k, v]) => `  ${k} = {${v}}`).join(",\n") + "\n}";
  };
  let pop, popFor;
  const closeCite = () => { if (pop) pop.classList.remove("on"); popFor = null; };
  function openCite(p, anchor) {
    if (!pop) {
      pop = document.createElement("div");
      pop.className = "cite-pop";
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-label", T.cite);
      document.body.appendChild(pop);
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCite(); });
      addEventListener("resize", closeCite);
    }
    pop.innerHTML = `<p class="cp-text">${esc(citation(p))}</p>
      <div class="cp-row"><button type="button" class="cp-main" data-c="text">${T.copyCite}</button><button type="button" data-c="bib">${T.copyBib}</button><button type="button" class="cp-x" aria-label="${T.close}">×</button></div>`;
    $('[data-c="text"]', pop).onclick = () => { copy(citation(p)); closeCite(); };
    $('[data-c="bib"]', pop).onclick = () => { copy(bibtex(p)); closeCite(); };
    $(".cp-x", pop).onclick = closeCite;
    const r = anchor.getBoundingClientRect(), w = Math.min(440, innerWidth - 24);
    pop.style.width = w + "px";
    pop.style.left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12) + scrollX + "px";
    pop.style.top = r.bottom + scrollY + 10 + "px";
    pop.classList.add("on");
    popFor = anchor;
    $(".cp-main", pop).focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cite-i], [data-cite]");
    if (!b) { if (pop && !pop.contains(e.target)) closeCite(); return; }
    const p = b.dataset.citeI != null ? pubs[+b.dataset.citeI]
      : pubs.find((x) => !x.abs && x.t.toLowerCase().startsWith(b.dataset.cite.toLowerCase()));
    if (!p) return;
    e.preventDefault();
    if (popFor === b) closeCite(); else openCite(p, b);
  });

  // ---------- ⌘K command palette ----------
  const dlg = $("#palette");
  if (dlg && dlg.showModal) {
    const q = $("#pal-q"), listEl = $("#pal-list");
    const ORDER = ["page", "story", "pub", "talk", "tool"], LIMIT = { page: 8, story: 4, pub: 6, talk: 4, tool: 3 };
    let index = null, shown = [], sel = 0;
    const build = () => {
      const idx = (window.SEARCH_INDEX || []).map((x) => ({ ...x }));
      pubs.forEach((p) => idx.push({ u: storyUrl(p) || linkFor(p), ext: !p.story, t: p.t, d: `${p.j} · ${p.y} · ${p.a.replace(/[#*]/g, "")}`, k: "pub" }));
      talks.forEach((t) => idx.push({ u: `${L}/talks/`, t: ZH ? t.evz : t.ev, d: `${t.y} · ${T.kind[t.kind]} · ${ZH ? t.placez : t.place}${t.t ? " · " + t.t : ""}`, k: "talk" }));
      (SITE.tools || []).forEach((tl) => {
        const z = ZH && tl.zh ? tl.zh : {};
        idx.push({ u: tl.status === "Live" && tl.url ? tl.url : `${L}/tools/`, ext: tl.status === "Live" && !!tl.url, t: z.name || tl.name, d: z.tagline || tl.tagline, k: "tool" });
      });
      idx.forEach((x) => { x.h = (x.t + " " + x.d).toLowerCase(); x.tl = x.t.toLowerCase(); });
      return idx;
    };
    const render = () => {
      if (!shown.length) { listEl.innerHTML = `<li class="pal-empty">${T.noResults}</li>`; q.removeAttribute("aria-activedescendant"); return; }
      let html = "", last = "";
      shown.forEach((x, i) => {
        if (x.k !== last) { html += `<li class="pal-group" role="presentation">${T.groups[x.k]}</li>`; last = x.k; }
        html += `<li role="option" id="pal-${i}" class="pal-item${i === sel ? " on" : ""}" aria-selected="${i === sel}" data-i="${i}"><a href="${esc(x.u)}"${x.ext ? ' target="_blank" rel="noopener"' : ""} tabindex="-1"><span class="pi-t">${esc(x.t)}</span><span class="pi-d">${esc(x.d)}</span></a>${x.ext ? '<span class="pi-ext" aria-hidden="true">↗</span>' : '<span class="pi-ext" aria-hidden="true">↵</span>'}</li>`;
      });
      listEl.innerHTML = html;
      q.setAttribute("aria-activedescendant", "pal-" + sel);
    };
    const search = () => {
      index = index || build();
      const terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      let res = terms.length ? index.filter((x) => terms.every((t) => x.h.includes(t))) : index.filter((x) => x.k === "page" || x.k === "story");
      if (terms.length) {
        const score = (x) => terms.reduce((a, t) => a + (x.tl.startsWith(t) ? 5 : 0) + (x.tl.includes(t) ? 2 : 0), 0);
        res = res.map((x) => [score(x), x]).sort((a, b) => b[0] - a[0]).map((r) => r[1]);
      }
      shown = [];
      ORDER.forEach((k) => shown.push(...res.filter((x) => x.k === k).slice(0, LIMIT[k])));
      sel = 0;
      render();
    };
    const mark = () => {
      $$(".pal-item", listEl).forEach((li) => {
        const on = +li.dataset.i === sel;
        li.classList.toggle("on", on);
        li.setAttribute("aria-selected", String(on));
        if (on) li.scrollIntoView({ block: "nearest" });
      });
      q.setAttribute("aria-activedescendant", "pal-" + sel);
    };
    const go = (i) => {
      const x = shown[i];
      if (!x) return;
      dlg.close();
      if (x.ext) open(x.u, "_blank", "noopener"); else location.href = x.u;
    };
    const openPal = () => {
      if (dlg.open) return;
      setMenu(false);
      q.value = "";
      search();
      dlg.showModal();
      q.focus();
    };
    q.addEventListener("input", search);
    q.addEventListener("keydown", (e) => {
      if (!shown.length) return;
      if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % shown.length; mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + shown.length) % shown.length; mark(); }
      else if (e.key === "Enter") { e.preventDefault(); go(sel); }
    });
    listEl.addEventListener("click", (e) => { const li = e.target.closest(".pal-item"); if (li) { e.preventDefault(); go(+li.dataset.i); } });
    listEl.addEventListener("pointermove", (e) => { const li = e.target.closest(".pal-item"); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; mark(); } });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (dlg.open) dlg.close(); else openPal(); }
      else if (e.key === "/" && !dlg.open && !e.target.closest("input, textarea, select, [contenteditable]")) { e.preventDefault(); openPal(); }
    });
    $$(".k-open, [data-palette]").forEach((b) => b.addEventListener("click", openPal));
  }

  // ---------- Story pages: section highlight and reading progress ----------
  const tocLinks = $$(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) tocLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-25% 0px -65% 0px" });
    tocLinks.forEach((a) => { const sec = $(a.getAttribute("href")); if (sec) spy.observe(sec); });
  }
  const prog = $(".progress");
  if (prog && document.body.classList.contains("page-story") && !(window.CSS && CSS.supports("animation-timeline: scroll()"))) {
    const upd = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    };
    addEventListener("scroll", upd, { passive: true });
    upd();
  }

  // ---------- Reveal on scroll ----------
  const targets = [...new Set([...$$(".reveal"), ...$$(".art"), ...$$("[data-count]")])];
  const show = (el) => {
    el.classList.add("in");
    $$("[data-count]", el).forEach(countUp);
    if (el.matches("[data-count]")) countUp(el);
  };
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach(show);
  }
})();
