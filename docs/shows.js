// VISION's shows: every kind of work has its own little scene beside the mascot, so he watches it work instead of watching a browser.
//   search: a globe that turns under its magnifying glass, and a page lands on the pile for every real step of the search
//   film:   a film set, with the clapperboard, a camera that rolls until the clip arrives
//   look:   a camera on a tripod that flashes and prints what it saw
//   self:   its workshop, where it mends itself with a wrench
//   anim:   a wand, and sparks that fly to the scene it is conjuring
//   team:   nothing on the ground; it commands its helpers with a megaphone (shout), as it does whenever it sends one out
// Nothing here is the result: the scene only says "this is being done", and what moves in it follows the real job.
import { createProp, shot } from './props3d.js';
const CSS = `
.show{position:absolute;left:0;top:0;width:240px;height:220px;opacity:0;transform:translateY(24px) scale(.8);transform-origin:50% 100%;transition:opacity .3s,transform .5s cubic-bezier(.2,1.5,.3,1);will-change:transform}
.show.on{opacity:1;transform:none} .show.flip>svg,.show.flip>canvas{transform:scaleX(-1)} .show>svg{display:block;overflow:visible;filter:drop-shadow(0 12px 16px rgba(0,0,0,.45))}
.show *{transform-box:fill-box}
.sh-spin{transform-origin:50% 50%;animation:shSpin 2.4s linear infinite} .sh-spin.r{animation-direction:reverse} .sh-spin.slow{animation-duration:5s} .sh-spin.fast{animation-duration:1.1s}
@keyframes shSpin{to{transform:rotate(360deg)}}
.sh-land{animation:shLand 3.4s linear infinite} @keyframes shLand{to{transform:translateX(-124px)}}
.sh-orbit{transform-origin:120px 112px;transform-box:view-box;animation:shSpin 3.6s linear infinite}
.sh-blink{animation:shBlink 1s steps(2,jump-none) infinite} @keyframes shBlink{50%{opacity:.15}}
.sh-beam{transform-origin:0 50%;animation:shBeam .21s ease-in-out infinite alternate} @keyframes shBeam{from{opacity:.5}to{opacity:.85}}
.sh-strip{animation:shStrip .5s linear infinite} @keyframes shStrip{to{stroke-dashoffset:-16}}
.sh-arm{transform-origin:6% 90%;transform:rotate(-30deg);transition:transform .11s ease-in} .show.snap .sh-arm{transform:rotate(0)}
.sh-clap{transform-origin:50% 100%;transition:transform .6s cubic-bezier(.5,0,.3,1)} .show.set .sh-clap{transform:translate(76px,54px) scale(.5) rotate(8deg)}
.sh-flash{transform-origin:50% 50%;opacity:0} .show.pop .sh-flash{animation:shFlash .5s ease-out}
@keyframes shFlash{0%{opacity:1;transform:scale(.2)}35%{opacity:1;transform:scale(1.5)}100%{opacity:0;transform:scale(2)}}
.sh-bob{animation:shBob 2.4s ease-in-out infinite alternate} @keyframes shBob{from{transform:translateY(2px)}to{transform:translateY(-3px)}}
.sh-zap{transform-origin:50% 50%;animation:shZap .42s ease-out infinite} @keyframes shZap{0%{opacity:1;transform:scale(.3)}100%{opacity:0;transform:scale(1.5) rotate(40deg)}}
.sh-page{position:absolute;left:0;top:0;width:30px;height:38px;margin:-19px 0 0 -15px;border-radius:3px;background:#fffdf7;box-shadow:0 4px 8px rgba(0,0,0,.4);transition:transform .75s cubic-bezier(.3,-.2,.4,1.2);overflow:hidden}
.sh-page::before{content:'';position:absolute;left:4px;right:4px;top:5px;height:5px;border-radius:2px;background:var(--c,#6ebeff)}
.sh-page::after{content:'';position:absolute;left:4px;right:7px;top:15px;height:14px;background:repeating-linear-gradient(#b9c2d3 0 2px,transparent 2px 5px)}
.sh-page.photo{width:34px;height:40px;background:#fff;transition:transform .8s cubic-bezier(.3,0,.4,1.3)} .sh-page.photo::before{left:3px;right:3px;top:3px;height:26px;border-radius:1px;background:linear-gradient(135deg,var(--c,#6ebeff),#1c2333);animation:shDev 1.4s ease-out both}
.sh-page.photo::after{display:none} @keyframes shDev{from{filter:brightness(3) saturate(0)}to{filter:none}}
.sh-ring{position:absolute;left:0;top:0;width:26px;height:44px;margin:-22px 0 0 -13px;border:4px solid #fff;border-left-color:transparent;border-top-color:transparent;border-bottom-color:transparent;border-radius:50%;opacity:0;animation:shRing .7s ease-out forwards;filter:drop-shadow(0 0 5px rgba(255,214,107,.9))}
@keyframes shRing{0%{opacity:0;transform:rotate(var(--a)) translateX(0) scale(.4)}15%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateX(150px) scale(2.3)}}
.sh-spark{position:absolute;left:0;top:0;width:12px;height:12px;margin:-6px;background:var(--c,#ffd66b);clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:shSpark var(--d,1s) ease-out forwards}
@keyframes shSpark{from{transform:translate(0,0) scale(.4);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(1.3) rotate(160deg);opacity:0}}
`;
const TRIPOD = '<ellipse cx="120" cy="212" rx="58" ry="6" fill="rgba(0,0,0,.28)"/><path d="M120 132 78 210M120 132l42 78M120 132v76" stroke="#2b2e36" stroke-width="7" stroke-linecap="round"/><path d="M120 132 78 210" stroke="#4a4e59" stroke-width="2.500" stroke-linecap="round"/><rect x="106" y="124" width="28" height="12" rx="4" fill="#3a3d47"/>';
const SCENES = {
  search: '',
  film: '',      // a real model: see props3d.js
  look: '',
  self: ''
};
const TINT = ['#ffd66b', '#fbf8f1', '#ffb24a', '#E4571B', '#ffe9c2', '#ffc48a'];

export function createShows(layer, opts) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; (parent || layer).appendChild(e); return e; };
  let A = null, shoutT = 0, shoutA = 0, seq = 0;

  function place() {
    const s = opts.spot(), W = innerWidth, far = opts.busy && opts.busy() ? 312 : 0;      // an easel that is still up keeps its place: the scene goes beyond it
    A.left = s.left; A.x = Math.max(6, Math.min(W - 246, s.left ? s.x + 58 + far : s.x - 58 - 240 - far)); A.y = Math.max(6, s.y + 8 - 220);
    if (A.root) { A.root.style.left = A.x + 'px'; A.root.style.top = A.y + 'px'; A.root.classList.toggle('flip', !s.left); }
  }
  function spark(x, y, dx, dy, c, d) { const s = el('i', 'sh-spark'); s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', dx + 'px'); s.style.setProperty('--dy', dy + 'px');
    if (c) s.style.setProperty('--c', c); s.style.setProperty('--d', (d || 1) + 's'); setTimeout(() => s.remove(), (d || 1) * 1000 + 80); }
  function burst(x, y, r, n = 10) { for (let i = 0; i < n; i++) { const a = i / n * 6.283; spark(x, y, Math.cos(a) * r, Math.sin(a) * r, TINT[i % 6]); } }
  // a page for the pile, or a photograph for the stack: it leaves the machine and lands on what is already there
  function sheet(photo) {
    if (!A || !A.root) return; const n = A.pile++, p = el('i', 'sh-page' + (photo ? ' photo' : '')), k = A.left ? 1 : -1;
    p.style.setProperty('--c', TINT[n % 6]);
    const x0 = A.x + 120, y0 = A.y + (photo ? 128 : 100), x1 = A.x + 120 + k * (photo ? -74 : 92) + (n % 3 - 1) * 4, y1 = A.y + 198 - Math.min(n, 9) * 5;
    p.style.transform = `translate(${x0}px,${y0}px) scale(.3)`; A.pages.push(p);
    requestAnimationFrame(() => requestAnimationFrame(() => { p.style.transform = `translate(${x1}px,${y1}px) rotate(${(n * 37 % 17) - 8}deg)`; }));
    if (A.pages.length > 10) { const old = A.pages.shift(); old.remove(); }
    opts.onTick && opts.onTick(A.kind);
  }
  function close(a) {
    a = a || A; if (!a) return; if (a === A) A = null; clearInterval(a.iv); clearTimeout(a.bye); a.timers.forEach(clearTimeout);
    if (a.root) a.root.classList.remove('on'); a.pages.forEach(p => { p.style.transition = 'opacity .3s'; p.style.opacity = 0; });
    setTimeout(() => { a.root && a.root.remove(); a.pages.forEach(p => p.remove()); }, 500);
  }
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!A) return; place();
    if (A.kind === 'anim' && now - last > 130 && !A.over) { last = now;                 // sparks leave the wand for the scene it is building
      const m = opts.hand(A.left ? 1 : -1), k = A.left ? 1 : -1; spark(m.x, m.y - 30, k * (120 + Math.random() * 220), -60 - Math.random() * 200, TINT[(now / 130 | 0) % 6], 1.1); }
    if (A.kind === 'self' && now - last > 420 && !A.over) { last = now; const k = A.left ? 1 : -1; spark(A.x + 120 + k * 30, A.y + 112, k * (20 + Math.random() * 40), -30 - Math.random() * 50, '#ffd66b', .6); }
  }
  requestAnimationFrame(frame);

  return {
    // a job began: its scene comes up beside the mascot. id tells the jobs apart when he asks for a second thing meanwhile
    start(kind, id) {
      if (A) close();
      A = { kind, id, root: null, pages: [], pile: 0, steps: 0, timers: [], t0: performance.now(), over: false, n: ++seq };
      const a = A, later = (ms, fn) => a.timers.push(setTimeout(() => { if (A === a) fn(); }, ms));
      if (kind in SCENES) { a.root = el('div', 'show'); a.root.innerHTML = SCENES[kind];
        const model = { film: 'camera', search: 'globe', look: 'photo', self: 'workshop' }[kind];
        if (model) { const p = createProp(model, a.root), g = p.ground(); p.el.style.cssText += `;position:absolute;left:${120 - g[0]}px;top:${196 - g[1]}px`; a.root.appendChild(p.el); }
        place(); requestAnimationFrame(() => a.root && a.root.classList.add('on')); } else place();
      if (kind === 'film') { later(750, () => { a.root.classList.add('snap'); opts.onTick && opts.onTick('clap'); }); later(1500, () => a.root.classList.add('set')); }
      if (kind === 'look') { const shoot = () => { a.root.classList.remove('pop'); void a.root.offsetWidth; a.root.classList.add('pop'); opts.onTick && opts.onTick('flash'); later(260, () => sheet(true)); };
        later(700, shoot); a.iv = setInterval(() => { if (A === a && !a.over && a.pile < 6) shoot(); }, 2300); }
      if (kind === 'search') later(1200, () => sheet(false));
      a.bye = setTimeout(() => { if (!a.over && opts.lost) opts.lost(kind); close(a); }, kind === 'film' ? 420000 : 700000);   // no scene stays for ever; one that times out is said, not hidden
    },
    // the job took another real step: the search finds another page
    step(n, id) { if (!A || A.over || (id && A.id !== id) || !(n > A.steps)) return; const more = Math.min(3, n - A.steps); A.steps = n;
      if (A.kind === 'search') for (let i = 0; i < more; i++) A.timers.push(setTimeout(() => sheet(false), i * 220)); },
    // the job ended. keep: the scene stays a while longer (a film that is still being shot elsewhere)
    end(ok, id, keep) { if (!A || (id && A.id !== id)) return; const a = A; if (keep && ok) { a.id = null; return; }
      a.over = true; clearInterval(a.iv);
      if (ok && a.root) burst(a.x + 120, a.y + 100, 120);
      a.timers.push(setTimeout(() => close(a), ok ? 1100 : 350)); },
    // it calls a helper to work: rings leave the megaphone toward where the helper goes
    shout(from, to) { shoutT = performance.now(); shoutA = Math.atan2(to.y - from.y, to.x - from.x);
      for (let i = 0; i < 4; i++) setTimeout(() => { const r = el('i', 'sh-ring'); r.style.left = from.x + 'px'; r.style.top = from.y + 'px'; r.style.setProperty('--a', (shoutA * 180 / Math.PI).toFixed(1) + 'deg'); setTimeout(() => r.remove(), 760); }, 260 + i * 170); },
    close() { close(); },
    active() { return !!A; },
    kept() { return !!A && A.id === null && !A.over; },     // a film set still up after its job answered, waiting for the clip
    kind() { return A ? A.kind : null; },
    pose() { const now = performance.now(), sh = now - shoutT < 1500 ? { t: (now - shoutT) / 1000, right: Math.cos(shoutA) >= 0, up: -Math.sin(shoutA) } : null;
      return A || sh ? { kind: A ? A.kind : null, left: A ? A.left : null, t: A ? (now - A.t0) / 1000 : 0, over: A ? A.over : false, shout: sh } : null; }
  };
}
