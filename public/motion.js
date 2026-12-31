// Everything that moves: the 3D GMP scene, tab, card and page animation, tilting, sliding toggles.
// The app works without this file: index.html calls it through fx(), which does nothing if it is missing or fails.
// Kept smooth by three rules: only transform and opacity move, nothing is drawn while nothing changes,
// and a phone that cannot keep up is switched to the light version (class "lite").
// Same browser rule as index.html: no ?. ?? or .at() here.
window.motion = (() => {
  const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)'), fine = matchMedia('(hover:hover) and (pointer:fine)');
  const el = (id) => document.getElementById(id), EASE = 'cubic-bezier(.2,.8,.2,1)', SPRING = 'cubic-bezier(.3,1.5,.5,1)';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let lite = calm.matches || (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2;
  try { lite = lite || sessionStorage.getItem('lite') === '1'; } catch (e) { /* private mode */ }
  root.classList.toggle('lite', lite); root.classList.add('fx');
  const move = (node, frames, o) => (node.animate && !lite ? node.animate(frames, Object.assign({ duration: 420, easing: EASE, fill: 'backwards' }, o)) : null);

  /** Counts real frames for a second while something moves. Steadily slow → light version for this visit. */
  let slow = 0, measuring = false;
  function watchSpeed() {
    if (lite || measuring) return; measuring = true;
    let last = 0, sum = 0, n = 0, late = 0;
    const step = (t) => {
      const d = t - last; last = t;
      if (d < 250) { sum += d; n++; if (d > 30) late++; } // longer gaps are a hidden page, not a slow one
      if (sum < 900 && n < 120) return requestAnimationFrame(step);
      measuring = false;
      if (n > 8 && !document.hidden && late / n > .45 && ++slow >= 3) { // most frames late, three times: one hiccup does not count
        lite = true; root.classList.add('lite'); tracked.forEach((n) => { n.style.opacity = ''; }); try { sessionStorage.setItem('lite', '1'); } catch (e) { /* only this page then */ }
      }
    };
    requestAnimationFrame((t) => { last = t; requestAnimationFrame(step); });
  }

  /* ---------- the app's own scroll line, inside the page ---------- */
  const rails = [];
  /** scroller: the window (null) or a dialog. The line floats over the page, so it takes no width from it. */
  function rail(scroller) {
    const line = document.createElement('div'), grip = document.createElement('i'), box = scroller || root; line.className = 'rail'; line.setAttribute('aria-hidden', 'true'); line.appendChild(grip);
    if (scroller) { const pin = document.createElement('div'); pin.className = 'pin'; pin.appendChild(line); scroller.insertBefore(pin, scroller.firstChild); } else document.body.appendChild(line);
    let raf = 0, quiet = 0, room = 0, far = 0, held = null;
    const top = () => (scroller ? scroller.scrollTop : window.pageYOffset);
    const place = () => {
      raf = 0; if (scroller && !scroller.open) return;
      const view = scroller ? scroller.clientHeight : innerHeight, all = box.scrollHeight; far = all - view; line.hidden = far < 4; if (line.hidden) return;
      const bar = scroller ? scroller.querySelector('.sbar,.hd') : el('bar'), nav = scroller ? 0 : innerWidth < 760 ? innerHeight - el('tabs').getBoundingClientRect().top : 0;
      const from = (bar ? bar.offsetHeight : 0) + 8, long = Math.max(60, view - from - Math.max(8, nav + 6)), size = Math.max(44, long * view / all);
      line.style.top = from + 'px'; line.style.height = long + 'px'; grip.style.height = size + 'px'; room = long - size;
      grip.style.transform = `translateY(${(clamp(top() / far, 0, 1) * room).toFixed(1)}px)`;
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(place); };
    const go = (y) => { if (scroller) scroller.scrollTop = y; else window.scrollTo(0, y); };
    (scroller || window).addEventListener('scroll', () => { ask(); line.classList.add('live'); clearTimeout(quiet); quiet = setTimeout(() => line.classList.remove('live'), 900); }, { passive: true });
    line.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation(); const r = grip.getBoundingClientRect();
      held = e.clientY >= r.top && e.clientY <= r.bottom ? e.clientY - r.top : r.height / 2; line.classList.add('held'); line.setPointerCapture(e.pointerId); drag(e);
    });
    const drag = (e) => { if (held != null && room > 0) go((e.clientY - held - line.getBoundingClientRect().top) / room * far); };
    line.addEventListener('pointermove', drag); const drop = () => { held = null; line.classList.remove('held'); };
    line.addEventListener('pointerup', drop); line.addEventListener('pointercancel', drop); line.addEventListener('click', (e) => e.stopPropagation());
    addEventListener('resize', ask); if (window.ResizeObserver) { const o = new ResizeObserver(ask); o.observe(scroller ? scroller.querySelector('.sbody,.sh') : document.body); }
    rails.push(ask); ask();
  }
  rail(null); ['sheet', 'info', 'subs', 'allot', 'diary', 'bell', 'acct', 'stats'].forEach((id) => rail(el(id))); root.classList.add('rails');

  /* ---------- sliding thumbs of the toggles and the tab bar ---------- */
  const places = {}; // group → last place, so that a redrawn toggle still slides from where it was
  function glide(group, key) {
    const on = group.querySelector('[aria-pressed=true],[aria-selected=true]'); if (!on) return;
    let t = group.thumb; if (!t) { t = group.thumb = document.createElement('span'); t.className = 'thumb'; t.setAttribute('aria-hidden', 'true'); }
    const fresh = t.parentNode !== group; if (fresh) group.insertBefore(t, group.firstChild);
    const to = [on.offsetLeft, on.offsetTop, on.offsetWidth, on.offsetHeight], put = (p) => { t.style.transform = `translate(${p[0]}px,${p[1]}px)`; t.style.width = p[2] + 'px'; t.style.height = p[3] + 'px'; };
    if (!to[2]) return; // not on screen
    const from = places[key];
    if (fresh) { t.style.transition = 'none'; put(from || to); void t.offsetWidth; t.style.transition = ''; }
    put(to); places[key] = to; group.classList.add('gliding');
  }
  // whenever a group itself changes size (turned phone, new badge, late font) its thumb is measured again
  const fitted = window.ResizeObserver ? new ResizeObserver(() => { if (!fitting) { fitting = requestAnimationFrame(() => { fitting = 0; slide(); }); } }) : null; let fitting = 0;
  const slide = () => { document.querySelectorAll('#filters .tog').forEach((g, i) => glide(g, 'f' + i)); glide(el('tabs'), 'tabs'); const s = document.querySelector('#subsBody .seg'); if (s) glide(s, 'seg'); const d = document.querySelector('#diaryBody .seg'); if (d) glide(d, 'seg2'); };
  if (fitted) { fitted.observe(el('tabs')); document.querySelectorAll('#filters .tog').forEach((g) => fitted.observe(g)); }
  const toggles = () => { track(); rails.forEach((r) => r()); slide(); };

  /* ---------- scrolling: whatever comes into view arrives, every time and from the side it comes from ---------- */
  const tracked = new Set();
  /** Scrolling down it stands up from below; scrolling up it folds down from above. Bars inside grow again. */
  function arrive(n, fromTop, delay) {
    const way = fromTop ? -1 : 1; n.style.opacity = ''; n.on = true;
    const run = move(n, [
      { opacity: 0, transformOrigin: fromTop ? '50% 100%' : '50% 0', transform: `perspective(900px) translate3d(0,${way * 64}px,-70px) rotateX(${way * -24}deg) scale(.96)` },
      { opacity: 1, offset: .5 }, { opacity: 1, transformOrigin: fromTop ? '50% 100%' : '50% 0', transform: 'perspective(900px)' }], { duration: 640, delay: delay || 0, easing: 'cubic-bezier(.2,.9,.25,1.06)' });
    if (!run) return;
    n.busy = true; run.onfinish = run.oncancel = () => { // it may have been scrolled past meanwhile
      n.busy = false; const r = n.getBoundingClientRect(); if (n.isConnected && (r.bottom < 0 || r.top > innerHeight)) leave(n);
    };
    n.querySelectorAll('.mt i,.bar span').forEach((b) => move(b, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 760, delay: 180 + (delay || 0) }));
  }
  const leave = (n) => { n.on = false; if (!lite) n.style.opacity = '0'; }; // out of sight: ready to arrive again
  const watcher = (margin) => ('IntersectionObserver' in window ? new IntersectionObserver((list) => {
    let k = 0;
    for (const e of list) {
      const n = e.target; if (n.busy) continue;
      if (!e.isIntersecting) leave(n);
      else if (n.on === false && !lite) { const r = e.boundingClientRect, h = innerHeight; arrive(n, Math.abs(r.bottom) < Math.abs(h - r.top), Math.min(k++, 4) * 55); } else { n.on = true; n.style.opacity = ''; }
    }
  }, { rootMargin: margin }) : null);
  const inList = watcher('-60px 0px 0px 0px'), inPage = watcher('-50px 0px 0px 0px'); // the bars at the top cover that much
  /** Called after every redraw: forget what is gone, follow what is new. What is already on screen stays still. */
  function track() {
    if (lite || !inList) return;
    tracked.forEach((n) => { if (!n.isConnected) { (n.inPage ? inPage : inList).unobserve(n); tracked.delete(n); } });
    const add = (n, page) => { if (!tracked.has(n)) { n.inPage = page; tracked.add(n); (page ? inPage : inList).observe(n); } };
    document.querySelectorAll('#out .ipo,#out section>h2').forEach((n) => add(n, false));
    document.querySelectorAll('#subsBody>*,#infoBody>*').forEach((n) => { if (!n.matches('.hero,.chips,.glance')) add(n, true); });
  }
  const show = (nodes) => { let k = 0; nodes.forEach((n) => { const r = n.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) arrive(n, false, Math.min(k++, 8) * 55); }); };

  /** The new tab swings in from the side it lies on. Cards further down wait until they are scrolled to. */
  function tab(from, to) {
    toggles(); if (lite) return;
    const dir = Math.sign(to - from) || 1, inView = [...document.querySelectorAll('#out .tile, #out h2, #out .ipo')].filter((n) => n.getBoundingClientRect().top < innerHeight);
    inView.slice(0, 14).forEach((n, i) => move(n, [{ opacity: 0, transform: `perspective(1000px) translate3d(${dir * 70}px,0,-60px) rotateY(${dir * -16}deg)` }, { opacity: 1, transform: 'perspective(1000px)' }], { duration: 520, delay: Math.min(i, 8) * 38 }));
    const icon = document.querySelector('#tabs [aria-selected=true] svg'); if (icon) move(icon, [{ transform: 'none' }, { transform: 'translateY(-5px) scale(1.18) rotateY(180deg)' }, { transform: 'rotateY(360deg)' }], { duration: 560 });
    buzz(); watchSpeed();
  }
  function first() { // the first cards of a visit
    if (lite) return; show(document.querySelectorAll('#out .tile, #out h2, #out .ipo')); watchSpeed();
  }

  /** First figures of a page: sections rise as they are reached, bars grow, the total counts up. */
  function page(body) {
    toggles(); if (lite) return;
    body.classList.add('first'); setTimeout(() => body.classList.remove('first'), 1600);
    show([...body.children].filter((n) => !n.matches('.hero,.chips,.glance')));
    body.querySelectorAll('.glance>div').forEach((n, i) => move(n, [{ opacity: 0, transform: 'perspective(600px) rotateX(-50deg) translateY(16px)' }, { opacity: 1, transform: 'perspective(600px)' }], { delay: i * 35, duration: 460 }));
    body.querySelectorAll('.dots i').forEach((n, i) => { n.style.animationDelay = 250 + i * 28 + 'ms'; });
    const big = body.querySelector('.tot .big'); if (big) count(big.firstChild);
    watchSpeed();
  }
  function count(text) {
    const end = text && text.nodeValue, goal = end && Number(end.replace(/,/g, '')); if (!goal) return;
    const digits = (end.split('.')[1] || '').length; let t0 = 0;
    const step = (t) => {
      if (!text.isConnected) return; t0 = t0 || t; const p = Math.min(1, (t - t0) / 800);
      text.nodeValue = p < 1 ? (goal * (1 - Math.pow(1 - p, 4))).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : end;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step); setTimeout(() => { text.nodeValue = end; }, 1200); // the true figure stands even if frames stop
  }

  const buzz = () => { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(7); };
  function star(key, on) {
    const b = [...document.querySelectorAll('.fav')].find((n) => n.dataset.w === key), node = document.querySelector('#sheet[open] .star') || b; if (!node) return;
    move(node.querySelector('svg'), [{ transform: 'perspective(200px) scale(.6)' }, { transform: 'perspective(200px) rotateY(200deg) scale(1.45)' }, { transform: 'perspective(200px) rotateY(360deg)' }], { duration: 620, easing: 'ease-out' });
    if (on && !lite) for (let i = 0; i < 8; i++) {
      const s = document.createElement('i'), a = (i / 8) * Math.PI * 2; s.className = 'spark'; node.appendChild(s);
      const run = move(s, [{ opacity: 1, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: `translate(${Math.cos(a) * 30}px,${Math.sin(a) * 30}px) scale(.2)` }], { duration: 560, fill: 'both' });
      if (run) run.onfinish = () => s.remove(); else s.remove();
    }
    buzz();
  }
  /** A card taken off the watchlist: its star goes out, it folds back and drops away, and the others slide into the gap. */
  let leaving = 0;
  function farewell(key, redraw) {
    const card = [...document.querySelectorAll('#out .ipo')].find((n) => n.querySelector('.fav').dataset.w === key), star = card && card.querySelector('.fav');
    const run = card && move(card, [
      { opacity: 1, transform: 'perspective(900px)' }, { opacity: 1, offset: .28, transform: 'perspective(900px) translate3d(0,-6px,40px) rotateX(9deg) scale(1.015)' },
      { opacity: 0, transform: 'perspective(900px) translate3d(0,70px,-340px) rotateX(-78deg) scale(.8)' }], { duration: 520, easing: 'cubic-bezier(.45,0,.6,1)', fill: 'both' });
    if (!run) return redraw();
    leaving++; card.busy = card.gone = true; card.style.pointerEvents = 'none'; star.setAttribute('aria-pressed', 'false'); buzz();
    move(star.querySelector('svg'), [{ transform: 'scale(1)' }, { transform: 'scale(1.5) rotate(-20deg)' }, { transform: 'scale(.5) rotate(140deg)', opacity: .2 }], { duration: 420 });
    for (let i = 0; i < 7; i++) { const s = document.createElement('i'); s.className = 'spark'; star.appendChild(s); move(s, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(${(i - 3) * 11}px,${34 + (i % 3) * 14}px) scale(.3)` }], { duration: 480, easing: 'cubic-bezier(.4,0,1,1)', fill: 'both' }); }
    let over = false; const end = () => {
      if (over) return; over = true; if (--leaving > 0) return; // several at once: close the gaps together, after the last
      const name = (n) => (n.matches('h2') ? 'h ' + n.firstChild.nodeValue : n.querySelector('.fav').dataset.w), all = () => [...document.querySelectorAll('#out .ipo,#out h2')], was = {};
      all().forEach((n) => { const b = n.getBoundingClientRect(); was[name(n)] = [b.left, b.top]; }); const focus = card.contains(document.activeElement), at = all().filter((n) => n.matches('.ipo')).indexOf(card);
      redraw();
      all().forEach((n) => {
        const from = was[name(n)], b = n.getBoundingClientRect(); if (!from || b.top > innerHeight * 1.5) return; const x = from[0] - b.left, y = from[1] - b.top; if (Math.abs(x) + Math.abs(y) < 2) return;
        const slide = move(n, [{ transform: `perspective(900px) translate3d(${x}px,${y}px,0)` }, { transform: `perspective(900px) translate3d(${x * .3}px,${y * .3}px,36px) rotateX(${clamp(y / 14, -9, 9)}deg)`, offset: .55 }, { transform: 'perspective(900px)' }], { duration: 520 });
        if (slide) { n.busy = true; slide.onfinish = slide.oncancel = () => { n.busy = false; }; }
      });
      if (focus) { const left = document.querySelectorAll('#out .ipo .fav'), next = left[Math.min(Math.max(at, 0), left.length - 1)]; if (next) next.focus({ preventScroll: true }); }
    };
    run.onfinish = end; setTimeout(end, 900); // also where animation frames have stopped
  }
  /** A figure that changed since the last minute lights up once. */
  function changed(keys) { document.querySelectorAll('#out .ipo').forEach((n) => { const t = n.querySelector('.tap'); if (t && keys.includes(t.dataset.k)) { const g = n.querySelector('.gm'); if (g) move(g, [{ transform: 'perspective(700px) rotateX(0)' }, { transform: 'perspective(700px) rotateX(180deg) scale(1.03)' }, { transform: 'perspective(700px) rotateX(360deg)' }], { duration: 900, easing: 'ease-in-out' }); } }); }
  /** Light and dark change in a circle that opens from the switch. */
  function theme(apply, from) {
    if (lite || !document.startViewTransition) return apply();
    const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('switching');
    const v = document.startViewTransition(apply), done = () => root.classList.remove('switching');
    v.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 520, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    v.finished.then(done, done);
  }

  /* ---------- cards lean towards the mouse ---------- */
  if (fine.matches) {
    let card = null, raf = 0, ev = null;
    const drop = () => { if (card) { card.classList.remove('lean'); card.style.transform = ''; card = null; } };
    const lean = () => {
      raf = 0; if (!card || !ev || lite) return; const r = card.box, x = clamp((ev.clientX - r.left) / r.width, 0, 1), y = clamp((ev.clientY - r.top) / r.height, 0, 1);
      card.style.transform = `perspective(900px) rotateX(${((.5 - y) * 9).toFixed(2)}deg) rotateY(${((x - .5) * 11).toFixed(2)}deg) translateZ(8px)`;
      card.style.setProperty('--gx', x * 100 + '%'); card.style.setProperty('--gy', y * 100 + '%');
    };
    el('out').addEventListener('pointermove', (e) => {
      const c = e.target.closest('.ipo,.tile'); if (lite) return;
      if (c !== card) { drop(); if (c && !c.busy) { card = c; c.box = c.getBoundingClientRect(); c.classList.add('lean'); } }
      ev = e; if (card && !raf) raf = requestAnimationFrame(lean);
    }, { passive: true });
    el('out').addEventListener('pointerleave', drop); addEventListener('scroll', drop, { passive: true });
  }

  /* ---------- the 3D scene: one bar for each IPO, drawn by the graphics chip ---------- */
  const sky = (() => {
    const box = el('sky'), canvas = box.querySelector('canvas'), labels = box.querySelector('.names'), title = box.querySelector('.cap');
    let gl = null, prog, u = {}, count3 = 0, bars = [], turn = 0, pull = 0, grow = 1, t0 = 0, raf = 0, visible = true, w = 0, h = 0, sig = '', dead = false, isDark = false;
    const VS = 'attribute vec3 c;attribute vec3 n;uniform mat4 m;uniform vec3 at,size;uniform float r;varying vec3 N;varying vec3 P;void main(){vec3 p=c*(size*.5-r)+n*r;P=p/size+.5;N=n;gl_Position=m*vec4(p+at,1.);}';
    const FS = 'precision mediump float;varying vec3 N;varying vec3 P;uniform vec3 col;uniform float a,shadow;uniform vec3 eye;void main(){if(shadow>.5){float d=length(P.xz-.5)*2.;float s=(1.-smoothstep(.1,1.,d))*a;gl_FragColor=vec4(0.,0.,0.,s);return;}vec3 n=normalize(N),l=normalize(vec3(.45,.9,.6));float d=max(dot(n,l),0.);float s=pow(max(dot(n,normalize(l+eye)),0.),42.);float e=pow(1.-max(dot(n,eye),0.),3.);vec3 k=col*(.5+.62*d)*(.74+.3*P.y)+s*.5+col*e*.45;gl_FragColor=vec4(k*a,a);}';
    /** A box with round edges: every vertex is a corner sign plus a direction, so any size keeps the same radius. */
    function shape() {
      const v = [], ix = [], ring = [[-1, 1], [-1, .5], [-1, 0], [1, 0], [1, .5], [1, 1]];
      for (let axis = 0; axis < 3; axis++) for (const s of [-1, 1]) {
        const start = v.length / 6, a = (axis + 1) % 3, b = (axis + 2) % 3;
        for (const p of ring) for (const q of ring) {
          const c = [0, 0, 0], n = [0, 0, 0]; c[axis] = s; c[a] = p[0]; c[b] = q[0]; n[axis] = s; n[a] = p[0] * p[1]; n[b] = q[0] * q[1];
          const k = Math.hypot(n[0], n[1], n[2]); v.push(c[0], c[1], c[2], n[0] / k, n[1] / k, n[2] / k);
        }
        for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const o = start + i * 6 + j; ix.push(o, o + 1, o + 6, o + 1, o + 7, o + 6); }
      }
      return { v: new Float32Array(v), ix: new Uint16Array(ix) };
    }
    function setup() {
      gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' }); if (!gl) { dead = true; return; }
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { dead = true; return; }
      gl.useProgram(prog); u = {}; for (const k of ['m', 'at', 'size', 'r', 'col', 'a', 'shadow', 'eye']) u[k] = gl.getUniformLocation(prog, k);
      const g = shape(); count3 = g.ix.length;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.ix, gl.STATIC_DRAW);
      ['c', 'n'].forEach((k, i) => { const l = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, i * 12); });
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    }
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; });
    canvas.addEventListener('webglcontextrestored', () => { setup(); draw(); });

    /**
     * The camera for one frame. It looks where everything lands on the screen (plate, bar tops, logos) and picks the zoom
     * and the position from that, so the scene fills its box and never leaves it, however it is turned and on any display.
     */
    function camera(yaw, pitch, points, span) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), dist = 6 + span * 1.25;
      const R = [cy, sp * sy, -cp * sy, 0, cp, sp, sy, -sp * cy, cp * cy]; // rotation, one column after the other
      const flat = (p) => { const z = dist - (R[2] * p[0] + R[5] * p[1] + R[8] * p[2]); return [(R[0] * p[0] + R[3] * p[1] + R[6] * p[2]) / z, (R[1] * p[0] + R[4] * p[1] + R[7] * p[2]) / z, z]; };
      let l = 9, r = -9, t = -9, b = 9; points.forEach((p) => { const q = flat(p); l = Math.min(l, q[0]); r = Math.max(r, q[0]); t = Math.max(t, q[1]); b = Math.min(b, q[1]); });
      const side = w < 480 ? 26 : 38, over = w < 760 ? 50 : 34, under = (w < 760 ? 26 : 32) + 10; // room for the figures, the heading and the logos
      const zoom = Math.min((w - side * 2) / (r - l), (h - over - under) / (t - b), 92 * dist); // the last one keeps a single bar from filling the page
      const cx = w / 2 - (l + r) / 2 * zoom, top = over + (h - over - under) / 2 + (t + b) / 2 * zoom;
      const zx = zoom * 2 / w, zy = zoom * 2 / h, ox = cx * 2 / w - 1, oy = 1 - top * 2 / h, near = 1, far = dist * 2 + 10, A = (far + near) / (near - far), B = 2 * far * near / (near - far), m = new Float32Array(16);
      for (let i = 0; i < 3; i++) { const x = R[i * 3], y = R[i * 3 + 1], z = R[i * 3 + 2]; m[i * 4] = x * zx - z * ox; m[i * 4 + 1] = y * zy - z * oy; m[i * 4 + 2] = z * A; m[i * 4 + 3] = -z; }
      m[12] = ox * dist; m[13] = oy * dist; m[14] = -dist * A + B; m[15] = dist; m.eye = [-cp * sy, sp, cp * cy];
      m.at = (x, y, z) => { const q = flat([x, y, z]); return [cx + q[0] * zoom, top - q[1] * zoom]; };
      return m;
    }
    const rest = () => (bars.length > 7 ? -3 / bars.length : -.5); // at rest; dragging stops before the bars hide behind each other
    const COLORS = { u: [[.07, .62, .32], [.16, .82, .48]], d: [[.86, .2, .16], [1, .42, .37]], z: [[.45, .5, .6], [.5, .55, .66]] };
    function draw() {
      raf = 0; if (dead || !bars.length || box.hidden) return; if (!gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 2), cw = Math.round(w * dpr), ch = Math.round(h * dpr);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      gl.viewport(0, 0, cw, ch); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const span = bars.length * pitch, roll = lite ? 0 : clamp(scrollY / 900, 0, .35), end = span / 2 + .25, xs = bars.map((b, i) => (i - (bars.length - 1) / 2) * pitch), points = [];
      for (const x of [-end, end]) for (const z of [-.88, .88]) points.push([x, 0, z], [x, -.24, z]);
      bars.forEach((b, i) => { const t = Math.max(.14, b.tall); for (const x of [-.39, .39]) for (const z of [-.39, .39]) points.push([xs[i] + x, t, z]); points.push([xs[i], -.25, .95]); });
      const m = camera(clamp(rest() + turn, -.9, .85), .4 + roll, points, span); gl.uniformMatrix4fv(u.m, false, m); gl.uniform3fv(u.eye, m.eye);
      const cube = (x, y, z, sx, sy, sz, r, col, a, shadow) => { gl.uniform3f(u.at, x, y, z); gl.uniform3f(u.size, sx, sy, sz); gl.uniform1f(u.r, r); gl.uniform3fv(u.col, col); gl.uniform1f(u.a, a); gl.uniform1f(u.shadow, shadow ? 1 : 0); gl.drawElements(gl.TRIANGLES, count3, gl.UNSIGNED_SHORT, 0); };
      cube(0, -.13, 0, span + .5, .22, 1.75, .1, isDark ? [.16, .17, .21] : [.86, .89, .95], 1);
      gl.depthMask(false); bars.forEach((b, i) => cube((i - (bars.length - 1) / 2) * pitch + .1, .0, .12, 1.25, .01, 1.35, .001, [0, 0, 0], isDark ? .6 : .3, true)); gl.depthMask(true);
      bars.forEach((b, i) => {
        const p = clamp(grow * 1.5 - i * .5 / bars.length, 0, 1), k = 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2), tall = Math.max(.14, b.tall * k), x = xs[i]; // slightly past the goal, then back
        cube(x, tall / 2, 0, .78, tall, .78, Math.min(.12, tall / 2.2), COLORS[b.tone][isDark ? 1 : 0], 1);
        b.top = m.at(x, tall, 0); b.foot = m.at(x, -.25, .95);
      });
      // Logos and figures get smaller where the row runs into the distance. A figure without room gives way to the bigger one.
      const gap = (i) => [bars[i - 1], bars[i + 1]].reduce((least, n) => (n ? Math.min(least, Math.max(Math.abs(n.foot[0] - bars[i].foot[0]), Math.abs(n.foot[1] - bars[i].foot[1]))) : least), 99), kept = [];
      bars.forEach((b, i) => {
        const s = clamp(gap(i) * .92 / b.picW, .2, 1), wide = clamp(gap(i), 24, 80); b.size = clamp(gap(i) / 44, .78, 1);
        b.pic.style.transform = `translate(${b.foot[0].toFixed(1)}px,${b.foot[1].toFixed(1)}px) translate(-50%,0) scale(${s.toFixed(3)})`; b.num.style.transform = `translate(${b.top[0].toFixed(1)}px,${(b.top[1] - 5).toFixed(1)}px) translate(-50%,-100%) scale(${b.size.toFixed(3)})`;
        b.hit.style.width = wide.toFixed(0) + 'px'; b.hit.style.transform = `translate(${(b.top[0] - wide / 2).toFixed(1)}px,${(b.top[1] - 24).toFixed(1)}px)`; b.hit.style.height = Math.max(44, b.foot[1] - b.top[1] + 48).toFixed(0) + 'px';
      });
      bars.slice().sort((a, b) => b.tall - a.tall).forEach((b) => {
        const hw = b.numW * b.size / 2, y = b.top[1] - 5, r = [b.top[0] - hw, y - b.numH * b.size, b.top[0] + hw, y], hit = kept.some((k) => r[0] < k[2] - 3 && r[2] > k[0] + 3 && r[1] < k[3] - 3 && r[3] > k[1] + 3);
        b.num.classList.toggle('off', hit); if (!hit) kept.push(r);
      });
    }
    function loop(t) {
      raf = 0; let more = false;
      if (grow < 1) { t0 = t0 || t; grow = clamp((t - t0) / 1100, 0, 1); turn = (1 - grow) * (1 - grow) * 1.1; more = true; }
      else if (!pull && Math.abs(turn) > .002) { turn *= .9; more = true; } else if (!pull) turn = 0;
      draw(); if (more) ask();
    }
    const ask = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
    let pitch = 1.15; // from bar to bar; on wide screens they stand further apart, so that the row fills the width
    const size = () => { w = box.clientWidth; h = canvas.clientHeight; pitch = 1.15 * clamp(w / (h * 3), 1, 1.8); bars.forEach((b) => { b.picW = b.pic.offsetWidth; b.numW = b.num.offsetWidth; b.numH = b.num.offsetHeight; }); };

    let x0 = null, moved = false;
    box.addEventListener('pointerdown', (e) => { x0 = e.clientX; moved = false; pull = 1; });
    addEventListener('pointermove', (e) => { if (x0 == null) return; const d = e.clientX - x0; if (Math.abs(d) > 6) moved = true; turn = clamp(d / 160, -.9 - rest(), .85 - rest()); ask(); }, { passive: true });
    const release = () => { if (x0 == null) return; x0 = null; pull = 0; ask(); }; addEventListener('pointerup', release); addEventListener('pointercancel', release);
    box.addEventListener('click', (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    if (fine.matches) box.addEventListener('pointermove', (e) => { if (x0 != null || lite || grow < 1) return; const r = box.getBoundingClientRect(); turn = ((e.clientX - r.left) / r.width - .5) * .5; pull = 1; ask(); }, { passive: true });
    box.addEventListener('pointerleave', () => { if (x0 == null) { pull = 0; ask(); } });
    let leaned = -1; addEventListener('scroll', () => { const y = Math.min(scrollY, 315); if (!lite && y !== leaned) { leaned = y; ask(); } }, { passive: true }); addEventListener('resize', () => { size(); ask(); toggles(); }); if (window.ResizeObserver) new ResizeObserver(() => { if (bars.length && (w !== box.clientWidth || h !== canvas.clientHeight)) { size(); draw(); } }).observe(box);
    if ('IntersectionObserver' in window) new IntersectionObserver((l) => { visible = l[l.length - 1].isIntersecting; if (visible) ask(); }).observe(box);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) ask(); });

    /** items: { key, name, value (%), logo }. The same items again only repaint; new ones grow in. */
    return (heading, items, darkNow) => {
      isDark = darkNow; if (dead || !items.length) { box.hidden = true; bars = []; sig = ''; return; }
      const next = heading + JSON.stringify(items); if (next === sig) { ask(); return; }
      const again = sig && bars.length === items.length && bars.every((b, i) => b.key === items[i].key); sig = next; box.hidden = false; title.textContent = heading;
      if (!gl) setup(); if (dead) { box.hidden = true; return; }
      const top = Math.max(10, ...items.map((i) => Math.abs(i.value))), sign = (v) => (v > 0 ? 'u' : v < 0 ? 'd' : 'z'); labels.textContent = ''; const tight = box.clientWidth / items.length < 74; box.classList.toggle('tight', tight);
      bars = items.map((i) => {
        const b = { key: i.key, tone: sign(i.value), tall: Math.abs(i.value) / top * 2.7 }, text = (i.value > 0 ? '+' : i.value < 0 ? '−' : '') + Math.abs(i.value).toFixed(Math.abs(i.value) < (tight ? 1 : 10) && i.value ? 1 : 0) + '%';
        b.num = document.createElement('span'); b.num.className = 'num ' + sign(i.value); b.num.textContent = text;
        b.pic = document.createElement('span'); b.pic.className = 'pic'; b.pic.textContent = i.name[0]; if (i.logo) { const p = new Image(); p.alt = ''; p.referrerPolicy = 'no-referrer'; p.onerror = () => p.remove(); p.src = i.logo; b.pic.appendChild(p); }
        b.hit = document.createElement('button'); b.hit.dataset.k = i.key; b.hit.title = i.name; b.hit.setAttribute('aria-label', `${i.name}, ${text}`);
        labels.append(b.num, b.pic, b.hit); return b;
      });
      size(); if (again || lite) { grow = 1; turn = 0; draw(); } else { grow = 0; t0 = 0; turn = 1.1; draw(); ask(); setTimeout(() => { if (grow < 1) { grow = 1; turn = 0; draw(); } }, 2500); }
    };
  })();

  /** The notice leans with the finger, and on phones that allow it, with the phone itself. */
  function notice(d) {
    if (lite) return; const card = d.querySelector('.nt'); let base = null, raf = 0, x = 0, y = 0;
    const paint = () => { raf = 0; card.style.transform = `rotateX(${y.toFixed(1)}deg) rotateY(${x.toFixed(1)}deg)`; }, lean = (a, b) => { x = clamp(a, -14, 14); y = clamp(b, -14, 14); if (!raf) raf = requestAnimationFrame(paint); };
    const touch = (e) => { const r = d.getBoundingClientRect(); lean(((e.clientX - r.left) / r.width - .5) * 26, (.5 - (e.clientY - r.top) / r.height) * 22); };
    const tip = (e) => { if (e.gamma == null) return; base = base || [e.gamma, e.beta]; lean((e.gamma - base[0]) * .6, (base[1] - e.beta) * .6); };
    d.addEventListener('pointermove', touch, { passive: true }); const rest = () => lean(0, 0); d.addEventListener('pointerup', rest); d.addEventListener('pointerleave', rest); addEventListener('deviceorientation', tip);
    d.addEventListener('close', () => { removeEventListener('deviceorientation', tip); d.removeEventListener('pointermove', touch); }); buzz();
  }

  requestAnimationFrame(toggles); addEventListener('load', toggles);
  return { toggles, track, tab, first, page, star, changed, theme, sky, notice, farewell, isLite: () => lite };
})();
if (window.fxReady) window.fxReady();
