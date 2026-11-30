// More of VISION's scenes, in the style of its mascot: round, chunky, a few flat colours.
//   site:  it calls its helpers with a megaphone, and they carry the parts of a website into a browser window until it is built
//   ideas: it writes his ideas all over a sheet of paper, then sorts them into a tidy list
//   todo:  it writes a to-do list and ticks off what he says is done
// Every scene ends with a box that turns it into the real thing (resultBox).
import { createProp, shot, mapQuad } from './props3d.js';
const CSS = `
.act{position:absolute;opacity:0;transform:translateY(26px) scale(.86);transform-origin:50% 100%;transition:opacity .35s,transform .5s cubic-bezier(.2,1.4,.3,1)}
.act.on{opacity:1;transform:none} .act svg.tb{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}
.act canvas.tb{position:absolute;left:0;top:0} .act .ppw{position:absolute;left:0;top:0}
.act .pp{position:absolute;left:0;top:0;width:280px;height:300px;overflow:hidden;
  font-family:"Bradley Hand","Noteworthy","Marker Felt",cursive;color:#1d2a44;-webkit-font-smoothing:antialiased}
.act .pp h4{position:absolute;left:20px;top:12px;margin:0;font-size:21px;font-weight:700;color:#12192b;white-space:nowrap}
.act .pp h4 u{position:absolute;left:0;right:-6px;bottom:-1px;height:4px;border-radius:2px;background:#E4571B;transform:scaleX(0);transform-origin:0 50%;transition:transform .4s ease-out;text-decoration:none} .act .pp h4.done u{transform:scaleX(1)}
.apen{position:absolute;left:0;top:0;width:44px;height:44px;margin:-39px 0 0 -5px;opacity:0;transition:opacity .2s;will-change:transform;filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))}
.apen.on{opacity:1} .apen.flip{margin-left:-39px} .apen.flip img{transform:scaleX(-1)}
/* ideas */
.idea{position:absolute;left:0;top:0;padding:3px 9px 4px;border-radius:9px;font-size:14.5px;font-weight:700;white-space:nowrap;background:var(--c);transition:transform .8s cubic-bezier(.3,1.3,.4,1),background .5s,padding .5s;transform:translate(var(--x),var(--y)) rotate(var(--r))}
.idea::before{content:'';display:inline-block;width:0;height:9px;border-radius:50%;background:#E4571B;opacity:0;transition:width .4s,margin .4s,opacity .4s}
.pp.listed .idea{background:rgba(0,0,0,0);padding-left:0;transform:translate(var(--lx),var(--ly))} .pp.listed .idea::before{width:9px;margin-right:9px;opacity:1}
.grp{position:absolute;left:22px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#b8420f;opacity:0;transform:translateX(-10px);transition:opacity .4s .3s,transform .4s .3s;font-family:-apple-system,system-ui,sans-serif}
.pp.listed .grp{opacity:1;transform:none}
.bulb{position:absolute;left:0;top:0;width:46px;height:58px;margin:-29px 0 0 -23px;transform:scale(0);transition:transform .4s cubic-bezier(.3,1.9,.5,1);filter:drop-shadow(0 0 14px rgba(255,214,107,.9))} .bulb.on{transform:scale(1)}
/* to-do */
.td{position:absolute;left:22px;display:flex;align-items:center;gap:10px;font-size:15.5px;font-weight:700;white-space:nowrap;opacity:0;transition:opacity .25s,color .4s} .td.on{opacity:1}
.td svg{width:20px;height:20px;flex:none;overflow:visible} .td .ck{stroke-dasharray:26;stroke-dashoffset:26;transition:stroke-dashoffset .32s ease-out} .td .bx{transition:fill .3s,stroke .3s}
.td span{position:relative} .td span::after{content:'';position:absolute;left:-2px;right:-2px;top:54%;height:2.500px;border-radius:2px;background:#E4571B;transform:scaleX(0);transform-origin:0 50%;transition:transform .35s ease-out .2s}
.td.done{color:rgba(29,42,68,.45)} .td.done .ck{stroke-dashoffset:0} .td.done .bx{fill:#2E9B5A;stroke:#2E9B5A} .td.done span::after{transform:scaleX(1)}
.tally{position:absolute;left:22px;bottom:16px;font-size:13px;font-weight:700;color:#2E9B5A;opacity:0;transition:opacity .4s} .tally.on{opacity:1}
/* website */
.bw{position:absolute;left:0;top:0;width:330px;height:250px;background:#fffaf2;overflow:hidden}
.bw .bar{position:absolute;left:0;right:0;top:0;height:26px;background:#2f2a2e;display:flex;align-items:center;gap:5px;padding:0 10px}
.bw .bar i{width:9px;height:9px;border-radius:50%;background:#ff6058} .bw .bar i+i{background:#ffbd2e} .bw .bar i+i+i{background:#28c93f}
.bw .bar b{margin-left:10px;flex:1;height:14px;border-radius:7px;background:#4f423c;color:#fff4e3;font:600 8.500px/14px -apple-system,system-ui,sans-serif;padding:0 8px;letter-spacing:.02em}
.bw .pg{position:absolute;left:0;right:0;top:26px;bottom:0}
.blk{position:absolute;border-radius:7px;transform:scale(0) rotate(-8deg);opacity:0;transition:transform .45s cubic-bezier(.3,1.8,.5,1),opacity .15s} .blk.in{transform:none;opacity:1}
.slot{position:absolute;border-radius:7px;border:1.500px dashed rgba(47,42,46,.22)}
.bw.live .slot{opacity:0} .bw.live::after{content:'';position:absolute;inset:0;background:linear-gradient(105deg,rgba(255,255,255,0) 35%,rgba(255,255,255,.75) 50%,rgba(255,255,255,0) 65%);animation:bwShine .9s ease-out forwards}
@keyframes bwShine{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
.mini{position:absolute;left:0;top:0;width:44px;height:56px;margin:-28px 0 0 -22px;transition:transform .75s cubic-bezier(.45,0,.3,1),opacity .3s;will-change:transform;opacity:0;filter:drop-shadow(0 5px 6px rgba(0,0,0,.35))}
.mini.on{opacity:1} .mini img{display:block} .mini.flip img{transform:scaleX(-1)}
.mini .crate{position:absolute;left:50%;top:-15px;width:24px;height:18px;margin-left:-12px;border-radius:5px;background:var(--c,#fff4e3);box-shadow:0 0 0 2px #2f2a2e;transition:transform .25s,opacity .2s} .mini.put .crate{transform:translateY(14px) scale(.2);opacity:0}
.mini.work img{animation:miniWork .16s ease-in-out infinite alternate} @keyframes miniWork{from{transform:rotate(-12deg) translateY(1px)}to{transform:rotate(12deg) translateY(-3px)}}
.mini.perch img{animation:miniBob 1.1s ease-in-out infinite alternate} @keyframes miniBob{from{transform:translateY(1px)}to{transform:translateY(-4px)}}
.mini.cheer img{animation:miniHop .28s ease-out infinite alternate} @keyframes miniHop{from{transform:translateY(0) scale(1.05,.95)}to{transform:translateY(-12px) scale(.96,1.05)}}
.aspk{position:absolute;width:10px;height:10px;margin:-5px;background:var(--c,#ffd66b);clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:aspk .9s ease-out forwards}
@keyframes aspk{from{transform:translate(0,0) scale(.3);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(1.5) rotate(120deg);opacity:0}}
/* the box that makes it real */
.rbox{position:absolute;left:0;top:0;width:300px;display:flex;flex-direction:column;gap:9px;padding:12px 12px 12px 14px;border-radius:18px;background:#fbf8f1;-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);
  border:1px solid rgba(28,26,23,.1);box-shadow:0 18px 44px rgba(30,10,0,.5);color:#1c1a17;pointer-events:auto;opacity:0;transform:translateY(8px) scale(.96);transition:opacity .3s,transform .35s cubic-bezier(.2,1.5,.3,1);font-family:inherit;z-index:6}
.rbox.on{opacity:1;transform:none} .rbox b{font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:flex;align-items:center;gap:8px}
.rbox b i{flex:none;width:22px;height:22px;border-radius:7px;background:var(--c,#E4571B);display:grid;place-items:center} .rbox b i svg{width:14px;height:14px}
.rbox small{font-size:11.5px;line-height:1.35;color:rgba(28,26,23,.62);margin-top:-4px}
.rbox .row{display:flex;gap:8px} .rbox button{all:unset;cursor:pointer;flex:1;text-align:center;padding:8px 10px;border-radius:11px;font-size:13px;font-weight:600;background:rgba(28,26,23,.07);white-space:nowrap;transition:background .15s,transform .15s}
.rbox button:hover{background:rgba(28,26,23,.13)} .rbox button.go{background:#c4531f;color:#fff} .rbox button.go:hover{background:#d46030} .rbox button.tap{transform:scale(.93);filter:brightness(1.25)}
.rbox button.ok{background:#2E9B5A;color:#fff;pointer-events:none} .rbox.used button:not(.ok){opacity:.45;pointer-events:none}
`;
const TINT = ['#ffe9a8', '#ffd9c4', '#fbe3b5', '#ffe0cf', '#fff0c9', '#ffd2b0'];
const ICON = { doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m3.500 6.500 8.500 6.500 8.500-6.500"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2.500"/><circle cx="8.500" cy="9.500" r="1.800"/><path d="m4 18 5.500-5.500 4 4 2.500-2.500 4 4"/>', video: '<rect x="3" y="6" width="13" height="12" rx="2.500"/><path d="m16 10.500 5-3v9l-5-3"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.500 6 1 1 2-2M3.500 12l1 1 2-2M3.500 18l1 1 2-2"/>', idea: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.500c1 1 1.500 2 1.500 3h5c0-1 .5-2 1.500-3A6 6 0 0 0 12 3z"/>' };
const wait = ms => new Promise(r => setTimeout(r, ms));

// The box at the end of a scene: what it has become, and the buttons that make it real. cfg: {icon, color, title, note, buttons:[{label, done, go}], auto, after}
// Resolves with the index of the button that was pressed (by him, or by itself after a moment when cfg.auto is given), or -1 when closed.
export function resultBox(layer, rect, cfg) {
  if (!document.getElementById('rbox-css')) { const st = document.createElement('style'); st.id = 'rbox-css'; st.textContent = CSS; document.head.appendChild(st); }
  const b = document.createElement('div'); b.className = 'rbox'; layer.appendChild(b);
  const t = document.createElement('b'); const ic = document.createElement('i'); if (cfg.color) ic.style.setProperty('--c', cfg.color);
  ic.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">' + (ICON[cfg.icon] || ICON.doc) + '</svg>';
  t.appendChild(ic); t.appendChild(document.createTextNode(cfg.title || '')); b.appendChild(t);
  if (cfg.note) { const s = document.createElement('small'); s.textContent = cfg.note; b.appendChild(s); }
  const row = document.createElement('div'); row.className = 'row'; b.appendChild(row);
  const H = 44 + (cfg.note ? 34 : 0) + 46, above = rect.top - H - 12 > 40;
  b.style.left = Math.max(8, Math.min(innerWidth - 308, rect.left + rect.width / 2 - 150)) + 'px'; b.style.top = (above ? rect.top - H - 12 : Math.min(innerHeight - H - 8, rect.bottom + 12)) + 'px';
  let settle, timer = 0; const done = new Promise(r => { settle = r; });
  const press = async (i, btn) => { if (b.classList.contains('used')) return; clearTimeout(timer); b.classList.add('used'); btn.classList.add('tap'); await wait(240); btn.classList.remove('tap');
    const c = cfg.buttons[i]; if (c.busy) { btn.textContent = c.busy; await wait(c.ms || 1300); } btn.className = 'ok'; btn.textContent = c.done || c.label; cfg.onPress && cfg.onPress(i); await wait(1500); settle(i); };
  const btns = cfg.buttons.map((c, i) => { const x = document.createElement('button'); if (c.go) x.className = 'go'; x.textContent = c.label; x.onclick = () => press(i, x); row.appendChild(x); return x; });
  requestAnimationFrame(() => b.classList.add('on'));
  if (cfg.auto != null) timer = setTimeout(() => press(cfg.auto, btns[cfg.auto]), cfg.after || 3200);
  return { el: b, done, close() { clearTimeout(timer); b.classList.remove('on'); setTimeout(() => b.remove(), 350); settle(-1); } };
}

export function createActs(layer, opts) {
  if (!document.getElementById('rbox-css')) { const st = document.createElement('style'); st.id = 'rbox-css'; st.textContent = CSS; document.head.appendChild(st); }
  const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; (parent || layer).appendChild(e); return e; };
  let A = null;
  const pen = el('div', 'apen'); pen.innerHTML = '<img alt="" width="44" height="44" src="' + shot('pencil') + '">';
  const tick = w => opts.onTick && opts.onTick(w);
  function spark(x, y, r, n = 10) { for (let i = 0; i < n; i++) { const s = el('i', 'aspk'), a = i / n * 6.283; s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', Math.cos(a) * r + 'px'); s.style.setProperty('--dy', Math.sin(a) * r + 'px'); s.style.setProperty('--c', ['#ffd66b', '#fbf8f1', '#ffb24a', '#E4571B', '#ffe9c2'][i % 5]); setTimeout(() => s.remove(), 1000); } }
  function open(kind, w, h) {
    close(); const s = opts.spot(), x = Math.max(8, Math.min(innerWidth - w - 8, s.left ? s.x + 62 : s.x - 62 - w)), y = Math.max(40, s.y + 8 - h);
    const root = el('div', 'act ' + kind); root.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    A = { kind, root, x, y, w, h, left: s.left, busy: false, bx: 0, by: 0, extra: [], shout: 0, cheerAt: 0 };
    requestAnimationFrame(() => root.classList.add('on')); return A;
  }
  function paper(a) {                              // the writing slope on its table, and the sheet on it, where the words go
    const prop = createProp('board'); prop.el.className = 'tb'; a.root.appendChild(prop.el);
    a.y = Math.max(8, opts.spot().y - 12 - prop.ground()[1]); a.root.style.top = a.y + 'px';      // it stands on the same ground as the mascot
    const w = el('div', 'ppw', a.root), pp = el('div', 'pp', w), h4 = el('h4', '', pp); mapQuad(w, 280, 300, prop.quad('paper'));
    h4.appendChild(document.createTextNode('')); el('u', '', h4); a.pp = pp; a.h4 = h4; return pp;
  }
  // the pencil writes the words into a text node, a few letters at a time, and its tip follows them
  async function write(a, node, text, holder) {
    a.busy = true; const car = document.createElement('span'); (holder || node.parentNode).insertBefore(car, node.nextSibling);
    for (let i = 0; i < text.length && A === a; i += 2) { node.data += text.slice(i, i + 2); const r = car.getBoundingClientRect(); a.bx = r.left + Math.sin(performance.now() / 38) * 1.6; a.by = r.top + r.height * .75 + Math.cos(performance.now() / 51) * 1.3; await wait(52); }
    car.remove(); a.busy = false;
  }
  function close() {
    if (!A) return; const a = A; A = null; a.root.classList.remove('on'); pen.classList.remove('on'); a.extra.forEach(e => { e.style.transition = 'opacity .3s'; e.style.opacity = 0; });
    setTimeout(() => { a.root.remove(); a.extra.forEach(e => e.remove()); }, 500);
  }
  function cheer(a) { a.cheerAt = performance.now(); const r = a.root.getBoundingClientRect(); spark(r.left + r.width / 2, r.top + r.height * .42, r.width * .6, 14); opts.onDone && opts.onDone(); }

  function frame() { requestAnimationFrame(frame); const on = !!A && A.busy && !!A.pp; pen.classList.toggle('on', on); if (on) { pen.classList.toggle('flip', A.left); pen.style.transform = `translate(${A.bx.toFixed(1)}px,${A.by.toFixed(1)}px)`; } }
  requestAnimationFrame(frame);

  /* ---------- a brainstorm: ideas land all over the page, then fall into a list ---------- */
  async function ideas(list) {
    const a = open('ideas', 320, 360), pp = paper(a); await wait(900); if (A !== a) return false;
    await write(a, a.h4.firstChild, 'Brainstorm', a.h4); a.h4.classList.add('done');
    const spots = [[18, 52, -6], [150, 78, 5], [34, 116, 4], [132, 152, -5], [22, 196, -3], [128, 238, 6]], row = [72, 98, 124, 186, 212, 238];
    const notes = [];
    for (let i = 0; i < list.length && A === a; i++) { const [text] = list[i], [x, y, r] = spots[i % spots.length], n = el('div', 'idea', pp);
      n.style.setProperty('--x', x + 'px'); n.style.setProperty('--y', y + 'px'); n.style.setProperty('--r', r + 'deg'); n.style.setProperty('--c', TINT[i % TINT.length]);
      const tn = document.createTextNode(''); n.appendChild(tn); notes.push(n); await wait(320); await write(a, tn, text, n); tick('note'); }
    if (A !== a) return false; await wait(500);
    const pr = pp.getBoundingClientRect(), bulb = el('div', 'bulb'); bulb.innerHTML = '<img alt="" width="46" height="58" src="' + shot('bulb') + '">'; a.extra.push(bulb); bulb.style.left = (pr.right - 26) + 'px'; bulb.style.top = (pr.top - 6) + 'px';
    requestAnimationFrame(() => bulb.classList.add('on')); tick('idea'); await wait(900); if (A !== a) return false;
    // sorted: first the ones of the first group, then the rest, each under its heading
    const order = list.map((it, i) => i).sort((p, q) => list[p][1] - list[q][1] || p - q);
    order.forEach((i, k) => { notes[i].style.setProperty('--lx', '34px'); notes[i].style.setProperty('--ly', row[k] + 'px'); });
    [['This week', 52], ['Later', 166]].forEach(([t, y]) => { const g = el('div', 'grp', pp); g.textContent = t; g.style.top = y + 'px'; });
    pp.classList.add('listed'); bulb.classList.remove('on'); await wait(1300); if (A !== a) return false; cheer(a); await wait(700); return A === a;
  }

  /* ---------- a to-do list: written down, then ticked as he says what is done ---------- */
  async function todo(items, done) {
    const a = open('todo', 320, 360), pp = paper(a); await wait(900); if (A !== a) return false;
    await write(a, a.h4.firstChild, 'Today', a.h4); a.h4.classList.add('done');
    const rows = [];
    for (let i = 0; i < items.length && A === a; i++) { const r = el('div', 'td', pp); r.style.top = (58 + i * 38) + 'px';
      r.innerHTML = '<svg viewBox="0 0 20 20"><rect class="bx" x="1.500" y="1.500" width="17" height="17" rx="5.500" fill="#fff" stroke="#1d2a44" stroke-width="2.200"/><path class="ck" d="m5 10.500 3.500 3.800L15.500 6" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>';
      const tn = document.createTextNode(''); r.lastChild.appendChild(tn); rows.push(r); requestAnimationFrame(() => r.classList.add('on')); await wait(160); await write(a, tn, items[i], r.lastChild); }
    if (A !== a) return false; await wait(900);
    const tally = el('div', 'tally', pp);
    for (let k = 0; k < done.length && A === a; k++) { const r = rows[done[k]], b = r.firstChild.getBoundingClientRect();
      a.busy = true; a.bx = b.left + 4; a.by = b.top + 12; await wait(330); r.classList.add('done'); a.bx = b.left + 16; a.by = b.top + 6; tick('check'); await wait(380); a.busy = false;
      tally.textContent = (k + 1) + ' of ' + items.length + ' done'; tally.classList.add('on'); await wait(420); }
    if (A !== a) return false; cheer(a); await wait(700); return A === a;
  }

  /* ---------- a website: it calls its helpers, and each one carries a part of the page into the window ---------- */
  async function site(name) {
    const a = open('site', 400, 366), prop = createProp('monitor'); prop.el.className = 'tb'; a.root.appendChild(prop.el);          // a real display: the page is built on its screen
    a.y = Math.max(8, opts.spot().y - 12 - prop.ground()[1]); a.root.style.top = a.y + 'px';
    const wr = el('div', 'ppw', a.root), bw = el('div', 'bw', wr), bar = el('div', 'bar', bw); mapQuad(wr, 330, 250, prop.quad('screen')); a.face = bw;
    el('i', '', bar); el('i', '', bar); el('i', '', bar); el('b', '', bar).textContent = name; const pg = el('div', 'pg', bw);
    const line = (w, c = '#d9d2c4') => `<i style="display:block;height:5px;width:${w};border-radius:3px;background:${c}"></i>`;
    const parts = [
      [0, 0, 330, 24, '#fff4e3', `<div style="display:flex;align-items:center;gap:8px;height:100%;padding:0 12px"><i style="width:12px;height:12px;border-radius:50%;background:#E4571B"></i><span style="flex:1"></span>${line('26px', '#c9bfae')}${line('26px', '#c9bfae')}${line('26px', '#c9bfae')}</div>`],
      [16, 38, 150, 44, 'none', `<i style="display:block;height:13px;width:140px;border-radius:7px;background:#2f2a2e"></i><i style="display:block;height:13px;width:96px;border-radius:7px;background:#2f2a2e;margin-top:6px"></i>`],
      [186, 34, 128, 82, '#8fd0ff', `<svg viewBox="0 0 128 82" width="128" height="82" style="border-radius:7px;display:block"><rect width="128" height="82" fill="#8fd0ff"/><circle cx="96" cy="26" r="13" fill="#ffd66b"/><path d="M0 82 36 42l24 22 20-16 48 34z" fill="#58c98a"/><path d="M0 82 22 62l18 20z" fill="#3aa56c"/></svg>`],
      [16, 92, 70, 22, '#E4571B', `<i style="display:block;margin:8.500px auto 0;height:5px;width:38px;border-radius:3px;background:#fff"></i>`],
      [16, 130, 92, 56, '#fff', `<div style="padding:9px"><i style="display:block;width:16px;height:16px;border-radius:6px;background:#ffd66b;margin-bottom:7px"></i>${line('70px')}<div style="height:4px"></div>${line('48px')}</div>`],
      [119, 130, 92, 56, '#fff', `<div style="padding:9px"><i style="display:block;width:16px;height:16px;border-radius:6px;background:#6ebeff;margin-bottom:7px"></i>${line('70px')}<div style="height:4px"></div>${line('48px')}</div>`],
      [222, 130, 92, 56, '#fff', `<div style="padding:9px"><i style="display:block;width:16px;height:16px;border-radius:6px;background:#5af0a0;margin-bottom:7px"></i>${line('70px')}<div style="height:4px"></div>${line('48px')}</div>`],
      [0, 200, 330, 24, '#2f2a2e', `<div style="display:flex;align-items:center;gap:8px;height:100%;padding:0 12px">${line('40px', '#6b5d55')}<span style="flex:1"></span>${line('22px', '#6b5d55')}${line('22px', '#6b5d55')}</div>`]];
    const slots = [], blocks = parts.map(([x, y, w, h, c, html]) => { const s = el('div', 'slot', pg); slots.push(s); s.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; if (w === 330) s.style.borderRadius = 0;
      const b = el('div', 'blk', pg); b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c}`; if (w === 330) b.style.borderRadius = 0; if (c === '#fff') b.style.boxShadow = '0 2px 6px rgba(40,16,0,.14)'; b.innerHTML = html; return b; });
    await wait(1000); if (A !== a) return false;
    const minis = [], sd = a.left ? 1 : -1, pos = (m, x, y) => { m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; m.px = x; m.py = y; };
    a.shout = performance.now(); a.right = a.left;
    const helper = async i => {
      const h = opts.hand(sd), m = el('div', 'mini' + (a.left ? '' : ' flip')); m.innerHTML = '<img alt="" width="44" height="56" src="' + shot('mini') + '"><i class="crate"></i>'; m.lastChild.style.setProperty('--c', ['#fff4e3', '#2f2a2e', '#8fd0ff', '#E4571B', '#ffd66b', '#6ebeff', '#5af0a0', '#4f423c'][i]); a.extra.push(m); minis.push(m);
      m.style.transition = 'none'; pos(m, h.x, h.y - 20); void m.offsetWidth; m.style.transition = ''; m.classList.add('on');
      const sr = slots[i].getBoundingClientRect(), tx = sr.left + sr.width / 2, ty = sr.top + sr.height / 2 - 20;
      if (opts.shout && i % 2 === 0) opts.shout({ x: h.x, y: h.y - 30 }, { x: tx, y: ty });
      await wait(30); pos(m, tx, ty); await wait(760); if (A !== a) return;
      m.classList.add('put', 'work'); await wait(260); blocks[i].classList.add('in'); tick('block'); spark(tx, ty + 16, 34, 6); await wait(520); if (A !== a) return;
      m.classList.remove('work'); m.classList.add('perch'); { const br = bw.getBoundingClientRect(); pos(m, br.left + 22 + i * (br.width - 44) / 7, br.top - 24); }       // it sits on top of the window and watches the rest
    };
    for (let i = 0; i < parts.length && A === a; i++) { a.shout = performance.now(); helper(i); await wait(430); }
    await wait(1700); if (A !== a) return false;
    bw.classList.add('live'); cheer(a); minis.forEach(m => { m.classList.remove('perch'); m.classList.add('cheer'); }); await wait(1500); if (A !== a) return false;
    const home = opts.hand(sd); minis.forEach((m, i) => setTimeout(() => { m.classList.remove('cheer'); pos(m, home.x - sd * 30, home.y + 10); m.style.opacity = 0; }, i * 70));      // the helpers go home
    await wait(900); return A === a;
  }

  return { ideas, todo, site, close, active() { return !!A; }, rect() { return A ? (A.pp || A.face || A.root).getBoundingClientRect() : null; },
    pose() { if (!A) return null; const now = performance.now(); return { kind: A.kind, busy: A.busy, left: A.left, x: A.bx, y: A.by, cheer: now - A.cheerAt < 1500, shout: A.shout && now - A.shout < 1300 ? { t: (now - A.shout) / 1000, right: A.left } : null }; } };
}
