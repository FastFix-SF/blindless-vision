// VISION's studio: when he asks for an essay, a drawing or a letter, he does not watch a browser. The mascot paints the real shapes at an easel,
// types the real words of an essay on a laptop at a desk, or writes a letter with a pencil on a sheet of paper, as they are produced.
// At the end a small box offers to turn the piece into the real thing: open it, save it, send it.
// A letter that he sends is folded into its envelope and put in a mailbox; a piece that he saves flies into its document.
import { createProp, shot, mapQuad } from './props3d.js';
const CSS = `
#atelier{position:fixed;inset:0;pointer-events:none;z-index:3}
.piece{position:absolute;left:0;top:0;opacity:0;transform:translateY(26px) scale(.86);transform-origin:50% 100%;transition:opacity .35s,transform .5s cubic-bezier(.2,1.4,.3,1)}
.piece.on{opacity:1;transform:none}
.piece .legs{position:absolute;left:0;top:0}
.piece .cvw{position:absolute;left:0;top:0} .piece .cv{position:absolute;left:0;top:0;overflow:hidden}
.piece svg.art{display:block;width:100%;height:100%;--u:8px}
.piece .txt{position:absolute;left:0;right:0;top:0;padding:16px 15px 14px;transition:transform .3s ease-out;
  background:repeating-linear-gradient(transparent 0 10.5px,rgba(60,90,160,.13) 10.5px 11px);background-position:0 15px;
  font-family:"Bradley Hand","Noteworthy","Marker Felt",cursive;font-size:7.6px;line-height:11px;color:#1d2a44;-webkit-font-smoothing:antialiased}
.piece .txt .ln{min-height:11px;margin-bottom:11px;word-break:break-word}
.piece .txt .ln.h{font-size:12.5px;line-height:22px;font-weight:700;color:#12192b;margin-bottom:11px}
.piece .txt .ln.h2{font-size:9.5px;font-weight:700;color:#12192b;margin-bottom:0}
.piece.lap .cv{background:#fff} .piece.paper .txt{zoom:1.2}
.piece.lap .txt{background:none;padding:14px 16px;font-family:"DM Sans",-apple-system,"SF Pro Text",system-ui,sans-serif;font-size:10.500px;line-height:15px;color:#1c2333}
.piece.lap .txt .ln.h{font-size:14px;line-height:20px;margin-bottom:8px} .piece.lap .txt .ln{margin-bottom:8px}
.piece.lap .car{display:inline-block;width:1.5px;height:11px;margin-left:1px;background:#E4571B;vertical-align:-1.5px;animation:stCar .9s steps(2,jump-none) infinite} @keyframes stCar{50%{opacity:0}}
.seat{position:absolute;left:0;top:0;opacity:0;transform:translateY(14px) scale(.6);transform-origin:50% 100%;transition:opacity .3s,transform .45s cubic-bezier(.2,1.5,.3,1)}
.seat.on{opacity:1;transform:none}
.stool{position:absolute;left:0;top:0;width:44px;height:44px;margin:-39px 0 0 -5px;opacity:0;transition:opacity .25s;will-change:transform;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))}
.stool.on{opacity:1} .stool.flip{margin-left:-39px} .stool.flip svg,.stool.flip img,.stool.flip canvas{transform:scaleX(-1)}
.spk{position:absolute;width:10px;height:10px;margin:-5px;background:#ffd66b;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:spk .9s ease-out forwards}
@keyframes spk{from{transform:translate(0,0) scale(.3);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(1.5) rotate(120deg);opacity:0}}
.obox{position:absolute;left:calc(50% - 150px);width:300px;bottom:calc(100% - 14px);margin-bottom:0;display:flex;flex-direction:column;gap:9px;padding:12px 12px 12px 14px;border-radius:16px;
  background:#fbf8f1;-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);border:1px solid rgba(28,26,23,.1);box-shadow:0 18px 44px rgba(30,10,0,.5);
  color:#1c1a17;pointer-events:auto;opacity:0;transform:translateY(8px);transition:opacity .3s,transform .3s;font-family:inherit}
.obox.below{bottom:auto;top:100%;margin:6px 0 0}
.obox.on{opacity:1;transform:none}
.obox b{font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:24px}
.obox .row{display:flex;gap:8px}
.obox button{all:unset;cursor:pointer;flex:1;text-align:center;padding:8px 10px;border-radius:10px;font-size:13px;font-weight:600;background:rgba(28,26,23,.07);white-space:nowrap;transition:background .15s}
.obox button:hover{background:rgba(28,26,23,.13)} .obox button.go{background:#c4531f;color:#fff} .obox button.go:hover{background:#d46030}
.obox button.ok{background:#2E9B5A;color:#fff} .obox button.bad{background:#b93a3a;color:#fff} .obox button.busy{opacity:.6;pointer-events:none}
.obox button.tap{transform:scale(.93);filter:brightness(1.25)} .obox small.nota{white-space:normal;line-height:1.35;margin-top:-3px}
.obox button.x{position:absolute;right:8px;top:7px;flex:none;width:22px;height:22px;padding:0;border-radius:50%;background:none;color:rgba(28,26,23,.45);font-size:13px;line-height:22px}
.obox small{font-size:11.5px;color:rgba(28,26,23,.62);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:-5px}
.piece .cv,.piece .legs{transition:transform .7s cubic-bezier(.5,0,.3,1),opacity .5s}
.piece.fold .cv{background:#fffdf7;transform:translate(var(--fx),var(--fy)) scale(.2,.12);opacity:0}
.piece.sunk .legs{transform:translateY(60px) scaleY(.6);opacity:0}
.envl{position:absolute;left:0;top:0;width:176px;height:150px;margin:-75px 0 0 -88px;will-change:transform;opacity:0;transition:opacity .25s;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}
.envl.on{opacity:1}
.mbox{position:absolute;left:0;top:0;transform-origin:50% 100%;transform:translateY(40px) scale(.2);opacity:0;transition:transform .55s cubic-bezier(.2,1.5,.35,1),opacity .25s;filter:drop-shadow(0 12px 14px rgba(0,0,0,.45))}
.mbox.on{transform:none;opacity:1} .mbox .bdg{position:absolute;right:18px;top:26px;overflow:visible}
.mbox .ok,.gdoc .ok,.gdoc .no,.mbox .no{transform-box:fill-box;transform-origin:50% 50%;transform:scale(0);transition:transform .35s cubic-bezier(.3,1.8,.5,1) .3s}
.mbox.sent .ok,.gdoc.ok .ok,.gdoc.no .no,.mbox.no .no{transform:scale(1)} .mbox.no{animation:nope .4s}
@keyframes nope{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.gdoc img{position:absolute;left:-4px;top:-3px} .gdoc svg{position:absolute;left:0;top:0;overflow:visible}
.gdoc{position:absolute;left:0;top:0;width:64px;height:80px;margin:-40px 0 0 -32px;transform:scale(0);transition:transform .4s cubic-bezier(.3,1.7,.5,1);filter:drop-shadow(0 8px 12px rgba(0,0,0,.45))}
.gdoc.on{transform:scale(1)} .gdoc.gulp{animation:dgulp .45s ease-out} @keyframes dgulp{30%{transform:scale(1.25,.85)}60%{transform:scale(.92,1.1)}100%{transform:scale(1)}}
.gdoc .spin{transform-box:fill-box;transform-origin:50% 50%;animation:mvG 1s linear infinite;opacity:0;transition:opacity .2s} .gdoc.busy .spin{opacity:1} .gdoc.no{animation:nope .4s}
.ghost{position:absolute;left:0;top:0;background:#fffdf7;border-radius:3px;box-shadow:0 6px 14px rgba(0,0,0,.4);overflow:hidden;transition:transform .7s cubic-bezier(.5,-.3,.4,1),opacity .2s linear .55s;transform-origin:0 0}
.mv-flota{animation:mvF 3.2s ease-in-out infinite alternate} @keyframes mvF{from{transform:translateY(calc(var(--u)*1.1))}to{transform:translateY(calc(var(--u)*-1.5))}}
.mv-parpadea{transform-box:fill-box;transform-origin:50% 20%;animation:mvP .34s ease-in-out infinite alternate} @keyframes mvP{from{transform:scale(.9,.84);opacity:.72}to{transform:scale(1.06,1.14);opacity:1}}
.mv-gira{transform-box:fill-box;transform-origin:50% 50%;animation:mvG 7s linear infinite} @keyframes mvG{to{transform:rotate(360deg)}}
.mv-late{transform-box:fill-box;transform-origin:50% 50%;animation:mvL .8s ease-in-out infinite alternate} @keyframes mvL{from{transform:scale(.96)}to{transform:scale(1.07)}}
.mv-mece{transform-box:fill-box;transform-origin:50% 100%;animation:mvM 2.3s ease-in-out infinite alternate} @keyframes mvM{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
.mv-deriva{animation:mvD 7s ease-in-out infinite alternate} @keyframes mvD{from{transform:translateX(calc(var(--u)*-2.4))}to{transform:translateX(calc(var(--u)*2.4))}}
`;
const NS = 'http://www.w3.org/2000/svg';
const SHAPES = 'path,rect,circle,ellipse,line,polyline,polygon';
const TAGS = new Set(['g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'defs', 'linearGradient', 'radialGradient', 'stop', 'clipPath']);
const MOVES = new Set(['flota', 'parpadea', 'gira', 'late', 'mece', 'deriva']);
const WORDS = { en: { open: 'Open', save: 'Save to Google Docs', saving: 'Saving…', saved: 'Saved in Google Docs', fail: 'Could not save', send: 'Send', sent: 'Sent', nosend: 'Not sent', gmail: 'Open in Gmail' },
                es: { open: 'Abrir', save: 'Guardar en Google Docs', saving: 'Guardando…', saved: 'Guardado en Google Docs', fail: 'No se pudo guardar', send: 'Enviar', sent: 'Enviada', nosend: 'No se envió', gmail: 'Abrir en Gmail' } };
const BADGE = `<svg class="bdg" viewBox="0 0 44 44" width="44" height="44"><g class="ok"><circle cx="22" cy="22" r="17" fill="#2E9B5A" stroke="#fff" stroke-width="3"/><path d="m13 22 6 7 12-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>
<g class="no"><circle cx="22" cy="22" r="17" fill="#c93b3b" stroke="#fff" stroke-width="3"/><path d="M22 12v12M22 30v.5" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/></g></svg>`;
const GDOC = `<svg viewBox="0 0 64 80" width="64" height="80"><circle class="spin" cx="32" cy="40" r="46" fill="none" stroke="#ffd66b" stroke-width="3.500" stroke-dasharray="40 250" stroke-linecap="round"/>
<g class="ok"><circle cx="54" cy="68" r="14" fill="#2E9B5A" stroke="#fff" stroke-width="3"/><path d="m47 68 5 6 9-11" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></g>
<g class="no"><circle cx="54" cy="68" r="14" fill="#c93b3b" stroke="#fff" stroke-width="3"/><path d="M54 60v9M54 75v.5" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g></svg>`;

// a second check in the page: only plain shapes are ever put in the window, whatever arrives
export function safeShape(n) {
  if (n.nodeType !== 1 || !TAGS.has(n.localName)) return false;
  for (const a of [...n.attributes]) if (/^on|href|style/i.test(a.name) || /url\s*\((?!\s*#[\w-]+\s*\))|javascript:|data:/i.test(a.value)) n.removeAttribute(a.name);
  for (const c of [...n.childNodes]) if (c.nodeType !== 1 || !safeShape(c)) c.remove();
  return true;
}
// how fast to paint: unhurried while the model is still at it, quicker when shapes pile up, and never more than a few seconds once it has finished
export function pace(waiting, finished) { const k = waiting > 30 ? .22 : waiting > 14 ? .42 : waiting > 6 ? .68 : 1; return finished ? Math.min(k, 5200 / (Math.max(1, waiting) * 420)) : k; }

export function createStudio(layer, opts) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  let A = null;                                  // the piece in the making, or null

  function place() {                             // beside the mascot's spot, on the side away from its house, standing on the same ground
    const s = opts.spot(), W = innerWidth, x = Math.max(8, Math.min(W - A.w - 8, s.left ? s.x + 44 : s.x - 44 - A.w)), y = Math.max(8, s.y - 12 - A.gy);
    if (x !== A.x || y !== A.y) { A.x = x; A.y = y; A.root.style.left = x + 'px'; A.root.style.top = y + 'px'; }
    A.left = s.left;
    if (A.seat) { A.seat.style.left = s.x + 'px'; A.seat.style.top = (s.y - 6) + 'px'; }
  }
  // the piece: a real model (easel, desk with its laptop, writing slope), and on its flat face the live picture or text, laid in perspective
  function build(kind) {
    const prop = createProp(kind === 'draw' ? 'easel' : kind === 'write' ? 'desk' : 'board'), root = el('div', 'piece' + (kind === 'mail' ? ' paper' : kind === 'write' ? ' lap' : ''), layer);
    const [cw, h] = kind === 'draw' ? [272, 272] : kind === 'write' ? [272, 175] : [240, 257], q = prop.quad(kind === 'draw' ? 'art' : kind === 'write' ? 'screen' : 'paper');
    root.style.width = prop.w + 'px'; root.style.height = prop.h + 'px'; prop.el.classList.add('legs'); root.appendChild(prop.el);
    const wrap = el('div', 'cvw', root), cv = el('div', 'cv', wrap); cv.style.width = cw + 'px'; cv.style.height = h + 'px'; mapQuad(wrap, cw, h, q);
    const tool = el('div', 'stool', layer);
    tool.innerHTML = kind === 'draw'
      ? '' : '<img alt="" width="44" height="44" src="' + shot('pencil') + '">';
    const brush = kind === 'draw' ? createProp('brush') : null; if (brush) tool.appendChild(brush.el);
    A = { kind, root, prop, brush, cv, tool, h, cw, w: prop.w, gy: prop.ground()[1], cx: Math.min(q[0][0], q[3][0]), cy: Math.min(q[0][1], q[1][1]), x: null, y: null, left: false, have: 0, queue: [], cur: null, done: false, panel: null, ended: false, busy: false, cheerAt: 0, box: null, t0: performance.now(), bx: 0, by: 0 };
    if (kind === 'write') { A.seat = el('div', 'seat', opts.under || layer); const sp = createProp('stool'), sg = sp.ground(); A.seat.appendChild(sp.el); A.seat.style.margin = `${-sg[1]}px 0 0 ${-sg[0]}px`; requestAnimationFrame(() => A && A.seat && A.seat.classList.add('on')); }
    if (kind === 'draw') { const art = document.createElementNS(NS, 'svg'); art.setAttribute('class', 'art'); art.setAttribute('viewBox', '0 0 800 800'); art.setAttribute('preserveAspectRatio', 'xMidYMid meet'); cv.appendChild(art); A.art = art; A.vb = [0, 0, 800, 800]; }
    else { A.txt = el('div', 'txt', cv); A.buf = ''; A.shown = 0; A.line = null; A.caret = el('span', kind === 'write' ? 'car' : ''); }
    place();
    requestAnimationFrame(() => root.classList.add('on'));
  }

  /* ---------- painting ---------- */
  function addShape(str) {
    const doc = new DOMParser().parseFromString(`<svg xmlns="${NS}">` + str.replace(/\bid="([\w-]+)"/g, 'id="ob-$1"').replace(/url\(#([\w-]+)\)/g, 'url(#ob-$1)') + '</svg>', 'image/svg+xml');
    const n = doc.documentElement.firstElementChild;
    if (!n || doc.querySelector('parsererror') || !safeShape(n)) return;
    const node = document.importNode(n, true);
    if (node.localName === 'defs') { A.art.insertBefore(node, A.art.firstChild); return; }
    const list = node.matches(SHAPES) ? [node] : [...node.querySelectorAll(SHAPES)].filter(e => !e.closest('defs,clipPath'));
    list.forEach(e => { e.style.visibility = 'hidden'; });
    A.art.appendChild(node); A.queue.push(...list);
  }
  function toScreen(m, x, y) { return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]; }
  function nextShape() {
    const e = A.queue.shift(), cs = getComputedStyle(e), fill = cs.fill, stroke = cs.stroke, hasFill = fill && fill !== 'none', hasStroke = stroke && stroke !== 'none';
    const paint = hasFill ? fill : hasStroke ? stroke : '#444';
    let L = 0, m = null, bb = null; try { L = e.getTotalLength(); m = e.getScreenCTM(); bb = e.getBBox(); } catch (_) {}
    if (!m || !L) { e.style.visibility = ''; return; }
    const sc = Math.hypot(m.a, m.b) || 1, Ls = L * sc, k = pace(A.queue.length, A.done), big = bb.width * sc * bb.height * sc > 2600;
    A.cur = { e, L, m, bb, t: 0, hasFill, big, dur: (Ls < 18 ? 90 : Math.min(950, Math.max(170, Ls * 1.5))) * k, fill: hasFill ? (big ? 360 : 150) * k : 0 };
    Object.assign(e.style, { visibility: 'visible', fillOpacity: 0, stroke: paint, strokeWidth: Math.max(hasStroke ? parseFloat(cs.strokeWidth) || 0 : 0, 2.3 / sc), strokeDasharray: L + ' ' + L, strokeDashoffset: L, strokeLinecap: 'round' });
    if (A.brush) { try { A.brush.S.tip.color.set(/^url/.test(paint) ? (firstStop(paint) || '#E4571B') : paint); } catch (_) {} A.brush.redraw(); }
  }
  function firstStop(paint) { const id = (paint.match(/#([\w-]+)/) || [])[1], g = id && A.art.querySelector('#' + CSS_ESC(id)), s = g && g.querySelector('stop'); return s && s.getAttribute('stop-color'); }
  const CSS_ESC = s => (window.CSS && CSS.escape) ? CSS.escape(s) : s;
  function paintStep(dt) {
    if (!A.cur && A.queue.length) nextShape();
    const c = A.cur; A.busy = !!c; if (!c) return;
    c.t += dt;
    if (c.t < c.dur) { const k = c.t / c.dur, e = k * k * (3 - 2 * k), p = c.e.getPointAtLength(c.L * e);
      c.e.style.strokeDashoffset = c.L * (1 - e); [A.bx, A.by] = toScreen(c.m, p.x, p.y); }
    else if (c.t < c.dur + c.fill) { const k = (c.t - c.dur) / c.fill; c.e.style.strokeDashoffset = 0; c.e.style.fillOpacity = k;
      if (c.big) { const z = (k * 3) % 2, u = z > 1 ? 2 - z : z; [A.bx, A.by] = toScreen(c.m, c.bb.x + c.bb.width * (.12 + .76 * u), c.bb.y + c.bb.height * (.12 + .76 * k)); } }
    else { for (const p of ['fillOpacity', 'stroke', 'strokeWidth', 'strokeDasharray', 'strokeDashoffset', 'strokeLinecap', 'visibility']) c.e.style[p] = ''; A.cur = null; }
  }

  /* ---------- writing ---------- */
  function put(ch) {
    if (ch === '\n') { A.line = null; return; }
    if (!A.line) { if (ch === ' ') return; A.line = el('div', 'ln', A.txt); A.line.appendChild(document.createTextNode('')); A.line.appendChild(A.caret); A.fresh = true; }
    if (A.fresh && ch === '#') { A.line.classList.add(A.line.classList.contains('h') || A.txt.querySelector('.h') ? 'h2' : 'h'); return; }
    if (A.fresh && ch === ' ') return;
    if (ch === '*' || ch === '_' || (A.fresh && ch === '>')) return;
    A.fresh = false; A.line.firstChild.data += ch;
  }
  function writeStep(real) {
    const left = A.buf.length - A.shown; A.busy = left > 0; if (!left) return;
    let n = Math.max(1, Math.ceil(left / (A.done ? 55 : 110) * Math.max(.5, (real || 16.7) / 16.7)));
    while (n-- > 0 && A.shown < A.buf.length) put(A.buf[A.shown++]);
    const over = A.txt.scrollHeight - A.h + 22; A.txt.style.transform = over > 0 ? `translateY(${-over}px)` : '';     // the sheet feeds upward as it fills
    const r = A.caret.getBoundingClientRect(); if (r.width || r.height || r.left) { A.bx = r.left + Math.sin(performance.now() / 38) * 1.6; A.by = r.top + r.height * .72 + Math.cos(performance.now() / 51) * 1.3; }
  }

  /* ---------- the end: it moves, and a box offers to open it ---------- */
  function flourish() {
    A.ended = true; A.cheerAt = performance.now(); A.tool.classList.remove('on');
    if (A.art) { A.art.style.setProperty('--u', (A.vb[2] / 100) + 'px'); A.art.querySelectorAll('g[data-anim]').forEach(g => { const a = g.getAttribute('data-anim'); if (MOVES.has(a)) g.classList.add('mv-' + a); }); }
    const r = A.cv.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2, r.width * .62, r.height * .62);
    if (opts.onDone) opts.onDone();
    if (opts.box === false) { A.bye = setTimeout(close, opts.linger || 6000); return; }      // a demo: nothing to open, it just takes a bow
    setTimeout(box, 750);
  }
  function sparks(x, y, rx, ry, n = 12) {
    for (let i = 0; i < n; i++) { const s = el('i', 'spk', layer), a = i / n * 6.283; s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * rx + 'px'); s.style.setProperty('--dy', Math.sin(a) * ry + 'px'); s.style.animationDelay = (i % 3) * .07 + 's'; setTimeout(() => s.remove(), 1300); }
  }
  function box() {
    if (!A || A.box || !A.panel) return;
    const d = A.panel.datos || {}, w = WORDS[d.en ? 'en' : 'es'], b = A.box = el('div', 'obox' + (A.y < 130 ? ' below' : ''), A.root);
    el('b', '', b).textContent = A.panel.titulo || d.nombre || '';
    A.words = w;
    if (A.kind === 'mail') {                       // a letter: it goes out only when he presses Send (or says so); without an address it can only be opened in Gmail
      el('small', '', b).textContent = '→ ' + (d.quien || '') + (d.para && d.para !== d.quien ? '  ·  ' + d.para : '');
      if (d.nota) el('small', 'nota', b).textContent = String(d.nota);
      const row = el('div', 'row', b), send = d.para ? el('button', 'go', row) : null, gm = el('button', d.para ? '' : 'go', row), x = el('button', 'x', b);
      if (send) send.dataset.act = 'enviar'; gm.dataset.act = 'borrador';
      if (send) { send.textContent = A.mailed === false ? w.nosend : w.send; if (A.mailed === false) send.className = 'bad';
        send.onclick = async () => { if (!post()) return; let r; try { r = await opts.act('enviar'); } catch (e) { r = { ok: false }; } posted(!!(r && r.ok)); }; }
      gm.textContent = w.gmail; gm.onclick = async () => { setTimeout(close, 500); let r; try { r = await opts.act('borrador'); } catch (e) { r = { ok: false, message: 'No pude abrir el borrador en Gmail.' }; } if (r && r.ok === false && opts.fail) opts.fail(r.message || 'No pude abrir el borrador en Gmail.'); };
      x.textContent = '✕'; x.onclick = close;
    } else {
    if (d.nota) el('small', 'nota', b).textContent = String(d.nota);
    const row = el('div', 'row', b), open = el('button', 'go', row), save = el('button', '', row), x = el('button', 'x', b); open.dataset.act = 'abrir'; save.dataset.act = 'guardar';
    open.textContent = w.open; save.textContent = d.doc ? w.saved : w.save; if (d.doc) save.className = 'ok busy'; x.textContent = '✕';
    open.onclick = () => { opts.act('abrir').catch(() => {}); setTimeout(close, 500); };
    save.onclick = async () => { if (!filing()) return;
      let r; try { r = await opts.act('guardar'); } catch (e) { r = { ok: false }; }
      filed(!!(r && r.ok)); };
    x.onclick = close;
    A.save = save; }
    requestAnimationFrame(() => { b.classList.add('on'); opts.onChange && opts.onChange(); }); setTimeout(() => opts.onChange && opts.onChange(), 400);
    hold();
  }
  /* ---------- saving: a copy of the piece flies into its document, which spins until the real save has answered ---------- */
  function filing() {
    if (!A || !A.ended || A.doc) return false;
    if (A.save) { A.save.className = 'busy'; A.save.textContent = A.words.saving; } hold();
    const r = A.cv.getBoundingClientRect(), d = A.doc = el('div', 'gdoc busy', layer); d.innerHTML = '<img alt="" width="72" height="86" src="' + shot('gdoc') + '">' + GDOC;
    const dx = A.left ? r.right + 52 : r.left - 52, dy = Math.max(48, r.top + 36); d.style.left = dx + 'px'; d.style.top = dy + 'px';
    const g = el('div', 'ghost', layer); Object.assign(g.style, { width: r.width + 'px', height: r.height + 'px', transform: `translate(${r.left}px,${r.top}px)` });
    if (A.art) { const c = A.art.cloneNode(true); c.style.cssText = 'display:block;width:100%;height:100%'; g.appendChild(c); }
    else g.style.background = 'repeating-linear-gradient(#fffdf7 0 9px,rgba(60,90,160,.35) 9px 11px)';
    requestAnimationFrame(() => { d.classList.add('on'); requestAnimationFrame(() => { g.style.transform = `translate(${dx - 14}px,${dy - 16}px) scale(.1)`; g.style.opacity = 0; }); });
    setTimeout(() => { g.remove(); d.classList.add('gulp'); }, 760);
    return true;
  }
  function filed(ok) {
    if (!A || !A.doc) return; const a = A, d = A.doc; A.doc = null;
    d.classList.remove('busy'); d.classList.add(ok ? 'ok' : 'no');
    if (ok) { sparks(parseFloat(d.style.left), parseFloat(d.style.top), 60, 60, 8); opts.onDone && opts.onDone(); }
    if (a.save) { a.save.className = ok ? 'ok busy' : 'bad'; a.save.textContent = ok ? a.words.saved : a.words.fail; } hold();
    setTimeout(() => { d.classList.remove('on'); setTimeout(() => d.remove(), 450); }, 2600);
  }

  /* ---------- sending a letter: folded into its envelope, stamped, carried to a mailbox. It drops in only when it has really gone ---------- */
  function post() {
    if (!A || A.kind !== 'mail' || !A.ended || A.post) return false;
    clearTimeout(A.bye); if (A.box) { A.box.remove(); A.box = null; opts.onChange && opts.onChange(); }
    const ex = A.left ? 46 : A.w - 46, ey = A.gy - 70;
    const mb = el('div', 'mbox', layer), mp = createProp('mailbox', mb), mg = mp.ground(); mb.appendChild(mp.el); mb.insertAdjacentHTML('beforeend', BADGE);
    mb.style.width = mp.w + 'px'; mb.style.height = mp.h + 'px'; mb.style.margin = `${-mg[1]}px 0 0 ${-mg[0]}px`;
    const env = el('div', 'envl', layer); env.appendChild(createProp('envelope', env).el);                 // the envelope is drawn over the mailbox
    A.root.style.setProperty('--fx', (ex - A.cw / 2 - A.cx) + 'px'); A.root.style.setProperty('--fy', (ey - A.cy - A.h / 2) + 'px');
    const sl = mp.point('slot');
    A.post = { t0: performance.now(), env, mb, ex, ey, res: null, at: 0, x: A.x + ex, y: A.y + ey, stage: 'fold', sx: sl[0] - mg[0], sy: sl[1] - mg[1] };
    A.root.classList.add('fold'); if (A.prop.S.sheet) { A.prop.S.sheet.visible = false; A.prop.redraw(); } requestAnimationFrame(() => env.classList.add('on', 'in'));
    return true;
  }
  function posted(ok) { if (A && A.post && A.post.res === null) A.post.res = !!ok; }
  function postStep(now) {
    const p = A.post, t = (now - p.t0) / 1000, x0 = A.x + p.ex, y0 = A.y + p.ey, mx = A.x + A.w / 2, my = A.y + A.gy, sx = mx + p.sx, sy = my + p.sy - 34;      // it waits just above the slot
    let x = x0, y = y0, rot = 0, sc = 1;
    if (t > 1.0) p.env.classList.add('shut'); if (t > 1.35 && !p.stamped) { p.stamped = true; p.env.classList.add('stamped'); opts.onTick && opts.onTick(); }
    if (t > 1.3) A.root.classList.add('sunk'); if (t > 1.6) { p.mb.classList.add('on'); p.mb.style.left = mx + 'px'; p.mb.style.top = my + 'px'; }
    p.stage = t < 1.0 ? 'fold' : t < 2.1 ? 'seal' : 'carry';
    if (t > 2.1) {                                  // up and over to the slot, on little wings
      const k = Math.min(1, (t - 2.1) / .85), e = k * k * (3 - 2 * k); p.env.classList.add('fly');
      x = x0 + (sx - x0) * e; y = y0 + (sy - y0) * e - Math.sin(e * Math.PI) * 70; rot = Math.sin(e * Math.PI) * (A.left ? 12 : -12); sc = 1 - .42 * e;
      if (k >= 1) { p.stage = 'wait'; y += Math.sin(now / 130) * 3;
        if (p.res !== null && !p.at) { p.at = now; p.env.classList.remove('fly'); if (p.res) { p.mb.classList.add('gulp'); } else p.mb.classList.add('no'); } }
    }
    if (p.at) { const k = Math.min(1, (now - p.at) / (p.res ? 380 : 700));
      if (p.res) { p.stage = 'drop'; y = sy + 36 * k; sc = .58 * (1 - .5 * k); p.env.style.opacity = 1 - k * k * k; }      // into the slot
      else { p.stage = 'back'; x = sx + (A.left ? -1 : 1) * 86 * k; y = sy + (my - 30 - sy) * k * k; rot = k * (A.left ? -200 : 200); sc = .58 + .2 * k; }      // refused: it tumbles to the ground
      if (k >= 1 && !p.over) { p.over = true;
        if (p.res) { p.mb.classList.add('sent'); sparks(mx, my - 150, 120, 120); opts.onDone && opts.onDone(); A.cheerAt = now; A.mailed = true; setTimeout(() => { if (A && A.post === p) close(); }, 3200); }
        else { A.mailed = false; setTimeout(() => { if (!A || A.post !== p) return; p.env.remove(); p.mb.classList.remove('on'); setTimeout(() => p.mb.remove(), 500);      // the easel comes back with the letter, and the box says it did not go
          A.post = null; A.root.classList.remove('fold', 'sunk'); if (A.prop.S.sheet) { A.prop.S.sheet.visible = true; A.prop.redraw(); } if (opts.box !== false) box(); else A.bye = setTimeout(close, 3000); }, 1500); } } }
    p.x = x; p.y = y; p.env.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
  }

  function hold() { clearTimeout(A.bye); A.bye = setTimeout(close, 75000); }      // it does not stay on his screen for ever: the piece is kept in his folder either way
  function close() {
    if (!A) return; const a = A; A = null; clearTimeout(a.bye);
    a.root.classList.remove('on'); a.tool.classList.remove('on'); if (a.seat) a.seat.classList.remove('on'); if (a.box) a.box.style.pointerEvents = 'none';
    if (a.post) { a.post.env.classList.remove('on'); a.post.mb.classList.remove('on'); } if (a.doc) a.doc.classList.remove('on');
    setTimeout(() => { a.root.remove(); a.tool.remove(); if (a.seat) a.seat.remove(); if (a.post) { a.post.env.remove(); a.post.mb.remove(); } if (a.doc) a.doc.remove(); }, 500);
    opts.onChange && opts.onChange();
  }

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const real = Math.min(1000, now - last), dt = Math.min(250, real); last = now;      // by the clock: a slow or a fast screen shows the same pace
    if (!A) return;
    place();
    if (!A.ended) {
      if (A.kind === 'draw') { for (let r = real; r > 0; r -= 50) paintStep(Math.min(50, r)); } else writeStep(real);
      A.tool.classList.toggle('on', A.busy && A.kind !== 'write'); A.tool.classList.toggle('flip', A.left); 
      if (A.busy) A.tool.style.transform = `translate(${A.bx.toFixed(1)}px,${A.by.toFixed(1)}px)`;
      if (A.done && !A.busy && !A.queue.length) { if (A.panel) flourish(); else close(); }
    } else if (A.post) postStep(now);
  }
  requestAnimationFrame(frame);

  return {
    start(kind) { if (A) close(); build(kind === 'draw' ? 'draw' : kind === 'mail' ? 'mail' : 'write'); },
    // what the model has produced since the last time: shapes for a drawing, words for a text
    feed(o) {
      if (!A || !o || A.done || o.desde !== A.have) return;
      if (A.kind === 'draw') {
        const b = o.lienzo; if (Array.isArray(b) && b.join() !== A.vb.join() && b[2] > 0 && b[3] > 0 && !A.have) { A.vb = b; A.art.setAttribute('viewBox', b.join(' ')); }
        for (const f of o.formas || []) { try { addShape(String(f)); } catch (e) {} A.have++; }
      } else { const s = String(o.texto || ''); A.buf += s; A.have += s.length; }
    },
    have() { return A ? A.have : 0; },
    // the job ended: with its panel the piece is finished off and offered; with none it failed, and the easel goes away
    finish(panel) { if (!A) return; A.done = true; A.panel = panel || null; if (!panel) close(); },
    // by voice: "save it" and "send it" play the same scenes as the buttons; the answer of the real save or send ends them
    filing, filed, post, posted,
    kind() { return A ? A.kind : null; },
    close,
    active() { return !!A; },
    pose() { return A ? { busy: A.busy && !A.ended, left: A.left, kind: A.kind, cheer: A.ended && performance.now() - A.cheerAt < 1500, x: A.bx, y: A.by, post: A.post ? A.post.stage : null } : null; },
    rect() { return A && A.box ? A.box.getBoundingClientRect() : null; }
  };
}
