// The things VISION works with, as real 3D models lit exactly like its mascot (same studio reflections, same key and rim light, same soft
// shadow on the ground): a desk with a laptop, a stool, a writing slope with a sheet of paper, an easel, a mailbox, an envelope, a film camera.
// One WebGL renderer draws them all, off screen; each prop is a plain 2D canvas that receives its picture, so there is never more than one
// WebGL context however many props are up. A prop gives the place of its flat surfaces (screen, paper, canvas) as four corners in pixels:
// mapQuad lays a live DOM element on such a surface, in perspective, so real text and real strokes appear on the 3D object.
import * as THREE from './three.module.min.js';

const PPU = 44.5, DIST = 9.4;                      // pixels per unit and camera distance: the scale and the perspective of the mascot itself
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let G = null;

function gl() {
  if (G) return G;
  const renderer = new THREE.WebGLRenderer({ canvas: document.createElement('canvas'), alpha: true, antialias: true });
  renderer.setPixelRatio(1); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: 0x1a1d24, side: THREE.BackSide })));
  const box = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  box(9, 6, -7, 8, 7, 0xffffff); box(5, 9, 9, 3, 4, 0xbfd4ff); box(12, 3, 0, -8, 4, 0x40302a); box(6, 6, 0, 6, -10, 0xffe2c4);
  const pm = new THREE.PMREMGenerator(renderer), envTex = pm.fromScene(env, .04).texture; pm.dispose();
  G = { renderer, envTex, live: new Set(), t0: performance.now(), last: performance.now() };
  const loop = now => { requestAnimationFrame(loop); const dt = Math.min(.06, (now - G.last) / 1000); G.last = now;
    for (const p of G.live) { if (p.seen && !p.el.isConnected) { G.live.delete(p); dispose(p); continue; } if (p.el.isConnected) p.seen = true;
      if (p.anim) p.anim((now - p.t0) / 1000, dt, p.host ? p.host.classList : null); if (p.anim || p.dirty) draw(p); } };
  requestAnimationFrame(loop);
  return G;
}
// a prop that has left the screen gives back what it held on the graphics card
function dispose(p) {
  p.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (m.map) m.map.dispose(); m.dispose(); } if (o.shadow && o.shadow.map) o.shadow.map.dispose(); });
}
function draw(p) {
  const r = G.renderer, w = Math.round(p.w * p.dpr), h = Math.round(p.h * p.dpr);
  if (r.domElement.width !== w || r.domElement.height !== h) r.setSize(w, h, false);
  r.render(p.scene, p.cam); p.ctx.clearRect(0, 0, w, h); p.ctx.drawImage(r.domElement, 0, 0); p.dirty = false;
}

/* ---------- materials: the same soft vinyl as the mascot, and wood, metal, paper to go with it ---------- */
const vinyl = (c, sheen = 0xffffff) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .46, clearcoat: .38, clearcoatRoughness: .42, sheen: .5, sheenRoughness: .6, sheenColor: new THREE.Color(sheen), envMapIntensity: .9 });
const wood = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .62, clearcoat: .22, clearcoatRoughness: .55, envMapIntensity: .7 });
const plastic = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .34, clearcoat: .6, clearcoatRoughness: .25, envMapIntensity: 1 });
const metal = c => new THREE.MeshStandardMaterial({ color: c, roughness: .34, metalness: .85, envMapIntensity: 1.1 });
const paper = c => new THREE.MeshStandardMaterial({ color: c, roughness: .92, envMapIntensity: .4 });
const gloss = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .07, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.3 });
const ORANGE = 0xE4571B, SHADE = 0xB8420F, CREAM = 0xfff1dc, INK = 0x231d1f, OAK = 0xc98b4e, WALNUT = 0x94602f;
const cast = m => { m.castShadow = true; m.receiveShadow = true; return m; };

// a box with rounded edges, centred: w along x, h along y, d along z
function rbox(w, h, d, r, mat) {
  const b = Math.min(r, d / 2 - .001, w / 2 - .001, h / 2 - .001), cr = Math.max(.001, Math.min(r, w / 2, h / 2) - b), x = w / 2 - b, y = h / 2 - b, s = new THREE.Shape();
  s.moveTo(-x + cr, -y); s.lineTo(x - cr, -y); s.absarc(x - cr, -y + cr, cr, -Math.PI / 2, 0); s.lineTo(x, y - cr); s.absarc(x - cr, y - cr, cr, 0, Math.PI / 2);
  s.lineTo(-x + cr, y); s.absarc(-x + cr, y - cr, cr, Math.PI / 2, Math.PI); s.lineTo(-x, -y + cr); s.absarc(-x + cr, -y + cr, cr, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 10 }); g.translate(0, 0, -(d - 2 * b) / 2);
  return cast(new THREE.Mesh(g, mat));
}
// a round bar from a to b
function rod(a, b, r1, r2, mat) {
  const d = V().subVectors(b, a), L = d.length(), m = cast(new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, L, 20), mat));
  m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m;
}
const ball = (r, mat) => cast(new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), mat));
const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const ease = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

function table(g, w, d, y, legIn = .45) {             // a table: a rounded top on four slightly splayed legs
  g.add(at(rbox(w, .2, d, .09, wood(OAK)), 0, y, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(rod(V(sx * (w / 2 - legIn + .12), 0, sz * (d / 2 - .3)), V(sx * (w / 2 - legIn), y - .08, sz * (d / 2 - .42)), .075, .115, wood(WALNUT)));
}

/* ---------- the props ---------- */
const BUILD = {
  // a desk with a laptop on it, and a mug; the screen of the laptop is where the essay appears
  desk(S) {
    const g = S.root; table(g, 7.5, 2.7, 1.5);
    g.add(at(rbox(4.9, .1, 2.0, .05, metal(0xd9dde3)), 0, 1.65, .2));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.4, .012, .98), plastic(0x2a2a30)), 0, 1.706, -.08));
    const keyG = new THREE.BoxGeometry(.29, .03, .2), keys = new THREE.InstancedMesh(keyG, plastic(0x3b3b44), 56), mm = new THREE.Matrix4();
    for (let r = 0, i = 0; r < 4; r++) for (let c = 0; c < 14; c++) keys.setMatrixAt(i++, mm.makeTranslation(-2.02 + c * .311, 1.722, -.44 + r * .24));
    g.add(keys);
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.35, .012, .52), metal(0xc3c8d0)), 0, 1.706, .82));
    const lid = new THREE.Group(); lid.position.set(0, 1.7, -.8); lid.rotation.x = -.2; g.add(lid);
    lid.add(at(rbox(4.9, 3.3, .09, .14, metal(0xd9dde3)), 0, 1.65, 0));
    lid.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.78, 3.18), plastic(0x17171b)), 0, 1.65, .047));
    const scr = at(new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.9), new THREE.MeshBasicMaterial({ color: 0xffffff })), 0, 1.68, .05); lid.add(scr);
    lid.add(at(new THREE.Mesh(new THREE.CircleGeometry(.03, 16), gloss(0x30343c)), 0, 3.18, .05));
    const mug = new THREE.Group(); mug.position.set(3.0, 1.6, .35); g.add(mug);
    mug.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.29, .25, .56, 32), vinyl(ORANGE, 0xffb38a))), 0, .28, 0));
    mug.add(at(new THREE.Mesh(new THREE.CircleGeometry(.25, 28).rotateX(-Math.PI / 2), plastic(0x3a2116)), 0, .555, 0));
    const hd = cast(new THREE.Mesh(new THREE.TorusGeometry(.17, .045, 12, 24, Math.PI), vinyl(ORANGE, 0xffb38a))); hd.rotation.z = -Math.PI / 2; hd.position.set(.27, .28, 0); mug.add(hd);
    S.quads.screen = [scr, 4.5, 2.9];
  },
  stool(S) {
    const g = S.root, w = wood(OAK);
    g.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.66, .62, .15, 40), w)), 0, .62, 0));
    g.add(at(cast(new THREE.Mesh(new THREE.TorusGeometry(.64, .075, 12, 40).rotateX(Math.PI / 2), w)), 0, .64, 0));
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .5; g.add(rod(V(Math.cos(a) * .62, 0, Math.sin(a) * .62), V(Math.cos(a) * .38, .58, Math.sin(a) * .38), .06, .085, wood(WALNUT))); }
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(.47, .03, 8, 40).rotateX(Math.PI / 2), metal(0xcbb27a)), 0, .26, 0));
  },
  // a small table with a writing slope on it, and a sheet of paper on the slope
  board(S) {
    const g = S.root; table(g, 6.3, 2.5, 1.25);
    const sl = new THREE.Group(); sl.position.set(0, 1.36, .5); sl.rotation.x = -.3; g.add(sl);
    sl.add(at(rbox(4.95, 5.25, .14, .1, wood(0xdcae76)), 0, 2.62, 0));
    sl.add(at(rbox(4.95, .2, .34, .08, wood(WALNUT)), 0, .08, .2));
    g.add(rod(V(-1.6, 1.35, -.95), V(-1.6, 4.9, -.92), .06, .06, wood(WALNUT))); g.add(rod(V(1.6, 1.35, -.95), V(1.6, 4.9, -.92), .06, .06, wood(WALNUT)));
    const pm = paper(0xfffdf7); pm.emissive = new THREE.Color(0xfff6e6); pm.emissiveIntensity = .42;
    const sheet = at(cast(new THREE.Mesh(new THREE.BoxGeometry(4.3, 4.6, .025), pm)), 0, 2.74, .085); sl.add(sheet);
    const face = at(new THREE.Object3D(), 0, 2.74, .1); sl.add(face);
    sl.add(at(rbox(1.3, .34, .12, .08, metal(0xc9ced6)), 0, 5.02, .1));                       // the clip that holds the sheet
    S.quads.paper = [face, 4.3, 4.6]; S.sheet = sheet;
  },
  easel(S) {
    const g = S.root, w = wood(OAK), dk = wood(WALNUT);
    g.add(rod(V(-2.25, 0, .75), V(-.55, 7.0, -.25), .08, .1, w)); g.add(rod(V(2.25, 0, .75), V(.55, 7.0, -.25), .08, .1, w)); g.add(rod(V(0, 0, -2.0), V(0, 6.6, -.3), .08, .1, dk));
    g.add(at(rbox(1.5, .3, .3, .08, dk), 0, 6.75, -.2));
    const c = new THREE.Group(); c.position.set(0, 1.5, .62); c.rotation.x = -.13; g.add(c);
    c.add(at(rbox(5.9, .2, .62, .08, dk), 0, -.1, .12));
    const cm = paper(0xfbf4e6); cm.emissive = new THREE.Color(0xfff3df); cm.emissiveIntensity = .4; c.add(at(cast(new THREE.Mesh(new THREE.BoxGeometry(5.7, 5.7, .2), cm)), 0, 2.85, 0));
    const face = at(new THREE.Object3D(), 0, 2.85, .105); c.add(face);
    S.quads.art = [face, 5.3, 5.3];
  },
  // a mailbox on its post; it swallows the envelope and puts its flag up when the letter has gone
  mailbox(S) {
    const g = S.root, blue = vinyl(0x2f7df6, 0xa9d0ff), navy = vinyl(0x1f55b8, 0x8fb8ff), cream = vinyl(CREAM); cream.emissive = new THREE.Color(CREAM); cream.emissiveIntensity = .22;
    g.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.62, .7, .12, 40), cream)), 0, .06, 0));
    g.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.19, .23, 2.95, 28), cream)), 0, 1.5, 0));
    const b = new THREE.Group(); b.position.set(0, 2.95, 0); b.rotation.y = -.42; g.add(b);
    const body = new THREE.Group(); b.add(body);
    const s = new THREE.Shape(); s.moveTo(-1.05, .08); s.lineTo(1.05, .08); s.lineTo(1.05, 1.0); s.absarc(0, 1.0, 1.05, 0, Math.PI); s.lineTo(-1.05, .08);
    const shell = new THREE.ExtrudeGeometry(s, { depth: 2.3, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 5, curveSegments: 32 }); shell.translate(0, 0, -1.15);
    body.add(cast(new THREE.Mesh(shell, blue)));
    body.add(at(rbox(2.36, .3, 2.56, .1, navy), 0, .1, 0));
    const slot = at(rbox(1.5, .27, .08, .12, plastic(0x0f2247)), 0, 1.42, 1.235); body.add(slot);
    body.add(at(rbox(.92, .62, .05, .1, cream), 0, .68, 1.24));
    for (const sx of [-1, 1]) { const v = new THREE.Mesh(new THREE.BoxGeometry(.5, .07, .02), blue); v.position.set(sx * .2, .74, 1.272); v.rotation.z = -sx * .62; body.add(v); }
    const flag = new THREE.Group(); flag.position.set(1.16, .55, .25); flag.rotation.x = 1.5; body.add(flag);
    flag.add(at(rbox(.09, 1.15, .13, .04, vinyl(SHADE, 0xffb38a)), 0, .55, 0)); flag.add(at(ball(.21, vinyl(ORANGE, 0xffb38a)), 0, 1.15, 0));
    body.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .1, 20).rotateZ(Math.PI / 2), metal(0xcbb27a))), 1.16, .55, .25));
    S.points.slot = slot; let up = 0, gulp = -1, no = -1;
    S.anim = (t, dt, cls) => { const sent = cls && cls.contains('sent'); up += ((sent ? 1 : 0) - up) * Math.min(1, dt * 9); flag.rotation.x = 1.5 * (1 - up) - Math.sin(up * Math.PI) * .25;
      if (cls && cls.contains('gulp') && gulp < 0) gulp = t; if (cls && cls.contains('no') && no < 0) no = t;
      const k = gulp < 0 ? 1 : Math.min(1, (t - gulp) / .5), sq = k < 1 ? Math.sin(k * Math.PI) * (1 - k) * .5 : 0; body.scale.set(1 + sq, 1 - sq * 1.1, 1 + sq);
      b.rotation.z = no >= 0 && t - no < .45 ? Math.sin((t - no) * 30) * .07 : 0; };
  },
  // an envelope: the letter slides in, the flap comes down, a stamp lands on it, and it flies on two small wings
  envelope(S) {
    const g = new THREE.Group(); g.rotation.set(-.14, .3, 0); S.root.add(g); g.position.y = S.cy;
    const soft = c => new THREE.MeshPhysicalMaterial({ color: c, emissive: c, emissiveIntensity: .3, roughness: .62, clearcoat: .2, clearcoatRoughness: .6, sheen: .4, sheenColor: new THREE.Color(0xffffff), envMapIntensity: .8 });
    const kraft = soft(0xf3dcae), front = soft(0xfff4dc), W = 1.1, H = .76;
    g.add(new THREE.Mesh(new THREE.BoxGeometry(W * 2, H * 2, .02), kraft));
    const letter = at(new THREE.Mesh(new THREE.BoxGeometry(W * 1.76, H * 1.72, .014), soft(0xfffdf7)), 0, 1.2, .02); g.add(letter);
    for (let i = 0; i < 4; i++) letter.add(at(new THREE.Mesh(new THREE.BoxGeometry([1.1, 1.45, 1.3, .9][i], .045, .004), paper(0x9fb0cf)), [-.18, 0, -.07, -.27][i], .38 - i * .2, .01));
    const ps = new THREE.Shape(); ps.moveTo(-W, -H); ps.lineTo(W, -H); ps.lineTo(W, H); ps.lineTo(0, -.06); ps.lineTo(-W, H); ps.lineTo(-W, -H);
    g.add(at(new THREE.Mesh(new THREE.ExtrudeGeometry(ps, { depth: .012, bevelEnabled: false }), front), 0, 0, .034));
    const fs = new THREE.Shape(); fs.moveTo(-W, 0); fs.lineTo(W, 0); fs.lineTo(0, -H * 1.12); fs.lineTo(-W, 0);
    const fm = soft(0xffeac2); fm.side = THREE.DoubleSide; const flap = new THREE.Group(); flap.position.set(0, H, .05); flap.add(new THREE.Mesh(new THREE.ExtrudeGeometry(fs, { depth: .01, bevelEnabled: false }), fm)); g.add(flap);
    const stamp = at(rbox(.36, .44, .03, .04, vinyl(ORANGE, 0xffb38a)), .72, .36, .075); stamp.add(at(new THREE.Mesh(new THREE.CircleGeometry(.1, 20), paper(0xffe1cf)), 0, 0, .017)); stamp.scale.setScalar(.001); g.add(stamp);
    const wings = [-1, 1].map(sx => { const p = new THREE.Group(); p.position.set(sx * W * .96, .1, -.02); const w = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16).scale(.62, .26, .07), gloss(0xffffff)); w.position.set(sx * .55, .12, 0); p.add(w);
      const w2 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16).scale(.42, .2, .07), gloss(0xffffff)); w2.position.set(sx * .42, -.1, .01); w2.rotation.z = sx * .35; p.add(w2); p.visible = false; g.add(p); return p; });
    let kin = 0, kshut = 0, kst = 0, kfly = 0;
    S.anim = (t, dt, cls) => { const has = n => !!cls && cls.contains(n), to = (v, on, sp) => v + ((on ? 1 : 0) - v) * Math.min(1, dt * sp);
      kin = to(kin, has('in'), 3.6); kshut = to(kshut, has('shut'), 9); kst = to(kst, has('stamped'), 14); kfly = to(kfly, has('fly'), 8);
      letter.position.y = 1.2 * (1 - ease(kin)); flap.rotation.x = -3.39 * (1 - ease(kshut)); stamp.scale.setScalar(Math.max(.001, kst * (1 + .5 * Math.sin(kst * Math.PI)))); stamp.rotation.z = .12 - (1 - kst) * .6;
      wings.forEach((p, i) => { p.visible = kfly > .03; p.scale.setScalar(Math.max(.001, kfly)); p.rotation.z = (i ? -1 : 1) * (-.25 + Math.sin(t * 34) * .5); });
      g.rotation.y = .3 + Math.sin(t * 2.2) * .05; };
  },
  // a film camera on its tripod, with an eye for a lens, and the clapperboard that starts the take
  camera(S) {
    const g = S.root, dk = plastic(INK), cream = vinyl(CREAM), body = vinyl(ORANGE, 0xffb38a);
    const hub = V(0, 2.25, 0); for (const [x, z] of [[-1.25, .75], [1.25, .75], [0, -1.35]]) { g.add(rod(V(x, .06, z), hub, .07, .1, dk)); g.add(at(ball(.14, cream), x, .1, z)); }
    g.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.3, .36, .3, 28), dk)), 0, 2.32, 0));
    const c = new THREE.Group(); c.position.set(0, 2.5, 0); c.rotation.y = -.72; g.add(c);
    c.add(at(rbox(2.5, 1.45, 1.25, .42, body), 0, .74, 0));
    c.add(at(rbox(2.1, .16, 1.0, .07, vinyl(SHADE, 0xffb38a)), 0, .06, 0));
    const reels = [[-.62, 2.0, .8], [.78, 1.82, .62]].map(([x, y, r]) => { const R = new THREE.Group(); R.position.set(x, y, 0);
      R.add(cast(new THREE.Mesh(new THREE.CylinderGeometry(r, r, .26, 44).rotateX(Math.PI / 2), dk)));
      R.add(cast(new THREE.Mesh(new THREE.TorusGeometry(r, .05, 10, 44), metal(0xcfd3da))));
      for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; R.add(at(new THREE.Mesh(new THREE.CylinderGeometry(r * .24, r * .24, .275, 24).rotateX(Math.PI / 2), cream), Math.cos(a) * r * .52, Math.sin(a) * r * .52, 0)); }
      R.add(new THREE.Mesh(new THREE.CylinderGeometry(r * .16, r * .16, .3, 20).rotateX(Math.PI / 2), body)); c.add(R); return R; });
    c.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.5, .56, .62, 36).rotateZ(Math.PI / 2), dk)), 1.5, .74, 0));
    c.add(at(cast(new THREE.Mesh(new THREE.TorusGeometry(.52, .06, 12, 40).rotateY(Math.PI / 2), metal(0xcfd3da))), 1.8, .74, 0));
    const eye = at(new THREE.Mesh(new THREE.SphereGeometry(.47, 40, 28), gloss(0xffffff)), 1.86, .74, 0); eye.scale.set(.6, 1, 1); c.add(eye);
    const pup = at(new THREE.Mesh(new THREE.SphereGeometry(.26, 32, 20), gloss(0x14110e)), 2.06, .74, .06); pup.scale.set(.4, 1, 1); c.add(pup);
    c.add(at(new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })), 2.17, .87, .17));
    c.add(at(rbox(.55, .55, .6, .16, dk), -1.45, .95, 0));
    const rec = at(new THREE.Mesh(new THREE.SphereGeometry(.1, 20, 14), new THREE.MeshBasicMaterial({ color: 0xff3b30 })), -.72, .36, .64); c.add(rec);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.9, 32, 1, true).rotateZ(Math.PI / 2).translate(1.45, 0, 0), new THREE.MeshBasicMaterial({ color: 0xffecaa, transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide })); cone.position.set(2.15, .74, 0); c.add(cone);
    const cl = new THREE.Group(); g.add(cl); cl.add(at(rbox(1.75, 1.1, .12, .1, dk), 0, 0, 0));
    for (let i = 0; i < 2; i++) cl.add(at(new THREE.Mesh(new THREE.BoxGeometry([1.3, .85][i], .09, .01), cream), [-.1, -.32][i], .12 - i * .3, .066));
    const arm = new THREE.Group(); arm.position.set(-.875, .62, 0); cl.add(arm); arm.add(at(rbox(1.75, .3, .13, .08, dk), .875, .12, 0));
    for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(.17, .31, .01), vinyl(ORANGE)); st.position.set(.3 + i * .4, .12, .07); st.rotation.z = -.5; arm.add(st); }
    S.anim = t => { reels[0].rotation.z = -t * 2.6; reels[1].rotation.z = -t * 5.2; rec.visible = (t * 1.1) % 1 < .55; cone.material.opacity = .17 + .05 * Math.sin(t * 30);
      arm.rotation.z = t < .75 ? .5 : Math.max(0, .5 - (t - .75) * 9); const k = ease((t - 1.5) / .6);
      cl.position.set(.1 + 1.9 * k, 2.3 - 1.75 * k, 2.2 - 1.0 * k); cl.scale.setScalar(1.75 - 1.05 * k); cl.rotation.set(0, -.25 * k, .1 * k); };
  },
  // a big display on its stand: the website is built on its screen
  monitor(S) {
    const g = S.root, al = metal(0xd9dde3);
    g.add(at(rbox(2.6, .12, 1.7, .06, al), 0, .07, 0)); g.add(rod(V(0, .1, -.25), V(0, 1.9, -.3), .16, .13, al));
    const m = new THREE.Group(); m.position.set(0, 1.25, 0); m.rotation.set(-.05, -.16, 0); g.add(m);
    m.add(at(rbox(7.6, 5.75, .22, .2, al), 0, 2.95, 0)); m.add(at(new THREE.Mesh(new THREE.PlaneGeometry(7.42, 5.58), plastic(0x17171b)), 0, 2.95, .112));
    const face = at(new THREE.Object3D(), 0, 2.95, .116); m.add(face); S.quads.screen = [face, 7.0, 5.3];
    m.add(at(new THREE.Mesh(new THREE.PlaneGeometry(7.0, 5.3), new THREE.MeshBasicMaterial({ color: 0xfffaf2 })), 0, 2.95, .114));
  },
  // a document, as a thing: for the piece that flies into Google Docs
  gdoc(S) {
    const g = new THREE.Group(); g.position.y = S.cy; g.rotation.set(-.1, .38, .04); S.root.add(g); const blue = vinyl(0x3f86f6, 0xbcd6ff);
    g.add(rbox(1.15, 1.5, .14, .12, blue)); const fold = rbox(.34, .34, .15, .05, vinyl(0xa8c7fa)); fold.position.set(.405, .58, .005); g.add(fold);
    for (let i = 0; i < 3; i++) g.add(at(new THREE.Mesh(new THREE.BoxGeometry([.7, .7, .45][i], .09, .02), paper(0xffffff)), [0, 0, -.125][i] - .05, .12 - i * .24, .078));
  },
  // the brush it paints with: its tip takes the colour of the stroke
  brush(S) {
    const g = new THREE.Group(); S.root.add(g); const tip = vinyl(ORANGE);
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.05, .035, .8, 14), wood(OAK)), 0, .72, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.062, .07, .16, 16), metal(0xcfd3da)), 0, .28, 0));
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16).scale(.085, .17, .085), tip); b.position.set(0, .13, 0); g.add(b); g.add(at(new THREE.Mesh(new THREE.ConeGeometry(.05, .12, 14).rotateX(Math.PI), tip), 0, .04, 0));
    g.position.set(-.38, .1, 0); g.rotation.z = -.78; g.scale.set(1.9, 1.05, 1.9); S.tip = tip;
  },
  // a globe that turns on its stand, and a little moon that goes round it: it is searching
  globe(S) {
    const g = S.root, brass = metal(0xd9b25a);
    g.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.05, .16, 44), wood(WALNUT))), 0, .08, 0)); g.add(rod(V(0, .1, 0), V(0, .75, 0), .13, .1, brass));
    const tilt = new THREE.Group(); tilt.position.set(0, 2.45, 0); tilt.rotation.z = -.4; g.add(tilt);
    tilt.add(cast(new THREE.Mesh(new THREE.TorusGeometry(1.72, .07, 12, 60, Math.PI).rotateZ(-Math.PI / 2), brass)));
    tilt.add(rod(V(0, -1.75, 0), V(0, 1.75, 0), .04, .04, brass));
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5fb4ff'); gr.addColorStop(.5, '#2f7fe0'); gr.addColorStop(1, '#1b55b8'); x.fillStyle = gr; x.fillRect(0, 0, 512, 256);
    x.fillStyle = '#58c98a'; for (const [cx, cy, rx, ry, a] of [[70, 80, 46, 30, .3], [110, 150, 26, 44, -.2], [230, 70, 60, 26, .1], [270, 120, 34, 40, .5], [300, 180, 22, 26, 0], [400, 90, 52, 34, -.3], [440, 160, 30, 22, .4], [180, 210, 40, 12, 0], [20, 200, 30, 14, .2], [500, 60, 30, 20, 0]]) { x.beginPath(); x.ellipse(cx, cy, rx, ry, a, 0, 6.283); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(0, 0, 512, 14); x.fillRect(0, 244, 512, 12);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const ball = cast(new THREE.Mesh(new THREE.SphereGeometry(1.55, 56, 40), new THREE.MeshPhysicalMaterial({ map: tx, roughness: .4, clearcoat: .6, clearcoatRoughness: .3, envMapIntensity: 1 }))); tilt.add(ball);
    const orbit = new THREE.Group(); orbit.position.set(0, 2.45, 0); orbit.rotation.x = .35; g.add(orbit); const moon = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xffd66b, emissive: 0xffb300, emissiveIntensity: .7, roughness: .3 })); moon.position.x = 2.15; orbit.add(moon);
    S.anim = t => { ball.rotation.y = t * .9; orbit.rotation.y = t * 1.8; };
  },
  // a photo camera on a tripod: it flashes each time it looks at the screen
  photo(S) {
    const g = S.root, dk = plastic(INK), cream = vinyl(CREAM); cream.emissive = new THREE.Color(CREAM); cream.emissiveIntensity = .15;
    const hub = V(0, 2.3, 0); for (const [x, z] of [[-1.2, .7], [1.2, .7], [0, -1.3]]) { g.add(rod(V(x, .06, z), hub, .07, .1, dk)); g.add(at(ball(.14, cream), x, .1, z)); }
    g.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.28, .34, .26, 28), dk)), 0, 2.36, 0));
    const c = new THREE.Group(); c.position.set(0, 2.5, 0); c.rotation.y = -.35; g.add(c);
    c.add(at(rbox(2.5, 1.5, 1.0, .28, cream), 0, .78, 0)); c.add(at(rbox(2.52, .5, 1.02, .2, vinyl(ORANGE, 0xffb38a)), 0, 1.3, 0));
    c.add(at(rbox(.8, .34, .6, .1, dk), -.55, 1.68, 0)); c.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .12, 24), vinyl(SHADE))), .85, 1.6, .1));
    c.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.62, .68, .55, 40).rotateX(Math.PI / 2), dk)), 0, .7, .7)); c.add(at(cast(new THREE.Mesh(new THREE.TorusGeometry(.6, .06, 12, 44), metal(0xcfd3da))), 0, .7, .98));
    c.add(at(new THREE.Mesh(new THREE.SphereGeometry(.5, 36, 24).scale(1, 1, .35), gloss(0x16233d)), 0, .7, .95)); c.add(at(new THREE.Mesh(new THREE.SphereGeometry(.1, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })), -.17, .88, 1.12));
    const fl = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })); fl.position.set(-.55, 1.68, .35); c.add(fl);
    let was = false, at0 = -9;
    S.anim = (t, dt, cls) => { const pop = !!cls && cls.contains('pop'); if (pop && !was) at0 = t; was = pop; const k = Math.max(0, 1 - (t - at0) / .45); fl.material.opacity = k; fl.scale.setScalar(1 + k * 5); };
  },
  // its workshop: a bench, gears that turn, a plan on the wall and a toolbox; it is mending itself
  workshop(S) {
    const g = S.root; table(g, 4.6, 1.8, 1.5);
    const gear = (r, n, mat) => { const s = new THREE.Shape(), N = n * 4; for (let i = 0; i < N; i++) { const a = i / N * 6.283, rr = (i % 4 < 2) ? r : r * .8; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); } const h = new THREE.Path(); h.absarc(0, 0, r * .28, 0, 6.283, true); s.holes.push(h);
      const geo = new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 2 }); geo.translate(0, 0, -.08); return cast(new THREE.Mesh(geo, mat)); };
    const g1 = at(gear(.85, 10, vinyl(0xcfd5de)), 1.25, 3.25, -.4), g2 = at(gear(.55, 7, vinyl(0xffc933, 0xfff0b0)), 2.35, 2.3, -.4); g.add(g1, g2);
    g.add(at(rbox(2.3, 1.6, .08, .08, vinyl(0x2456b8, 0xa9d0ff)), -1.0, 3.2, -.6));
    for (let i = 0; i < 3; i++) g.add(at(new THREE.Mesh(new THREE.BoxGeometry([1.5, 1.8, 1.0][i], .05, .01), paper(0xdfeaff)), [-1.25, -1.1, -1.5][i], 3.55 - i * .3, -.555));
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(.26, .025, 8, 28), paper(0xdfeaff)), -.3, 2.75, -.555));
    g.add(at(rbox(1.3, .5, .7, .1, vinyl(0xd8362a, 0xffb0a0)), -1.2, 1.87, .15)); g.add(at(rbox(.5, .14, .2, .06, metal(0xcfd3da)), -1.2, 2.2, .15));
    S.anim = t => { g1.rotation.z = t * 1.3; g2.rotation.z = -t * 1.3 * 10 / 7 + .2; };
  },
  // a helper: a small mascot in a hard hat
  mini(S) {
    const g = new THREE.Group(); g.position.y = 1.46; S.root.add(g); const skin = vinyl(ORANGE, 0xffb38a);
    const bg = new THREE.SphereGeometry(1, 48, 36), p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), w = .95 - .105 * y - .045 * y * y; p.setXYZ(i, p.getX(i) * w, y * 1.3, p.getZ(i) * w * .82); } bg.computeVertexNormals();
    g.add(cast(new THREE.Mesh(bg, skin)));
    const eye = at(new THREE.Mesh(new THREE.SphereGeometry(.63, 40, 28), gloss(0xffffff)), 0, .32, .5); eye.scale.set(1, .95, .56); g.add(eye);
    const pu = at(new THREE.Mesh(new THREE.SphereGeometry(.3, 28, 20), gloss(0x14110e)), .16, .34, .8); pu.scale.set(1, 1, .3); g.add(pu);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })), .27, .46, .88));
    for (const sx of [-1, 1]) { const f = cast(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16).scale(.36, .17, .46), vinyl(SHADE, 0xffb38a))); f.position.set(sx * .43, -1.3, .16); g.add(f);
      const a = cast(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14).scale(.2, .36, .2), skin)); a.position.set(sx * .95, -.25, .05); a.rotation.z = sx * .5; g.add(a); }
    const hat = vinyl(0xffc933, 0xfff0b0); g.add(at(cast(new THREE.Mesh(new THREE.SphereGeometry(.8, 36, 18, 0, 6.283, 0, Math.PI / 2).scale(1, .82, .9), hat)), 0, .98, 0));
    g.add(at(cast(new THREE.Mesh(new THREE.CylinderGeometry(.9, .92, .09, 40).scale(1, 1, .92), hat)), 0, .99, .08)); g.add(at(rbox(.2, .5, .12, .05, hat), 0, 1.42, .1));
    g.rotation.y = .35;
  },
  pencil(S) {
    const g = new THREE.Group(); S.root.add(g); const L = .86;
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, L, 6), vinyl(0xf7b500, 0xfff0b0)), 0, .2 + L / 2, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.075, .012, .2, 6), wood(0xf0d2a6)), 0, .1, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.026, .002, .07, 8), plastic(0x1d2a44)), 0, .035, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .11, 20), metal(0xcfd3da)), 0, .2 + L + .055, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.074, .074, .12, 20), vinyl(0xff8fa0)), 0, .2 + L + .17, 0));
    g.position.set(-.38, .1, 0); g.rotation.z = -.78;
  },
  bulb(S) {
    const g = new THREE.Group(); g.position.y = S.cy - .05; S.root.add(g);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(.42, 36, 24), new THREE.MeshPhysicalMaterial({ color: 0xffd66b, emissive: 0xffb300, emissiveIntensity: .9, roughness: .15, clearcoat: 1 })), 0, .14, 0));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.2, .16, .2, 24), metal(0x8f95a0)), 0, -.34, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(.13, .08, .1, 20), plastic(INK)), 0, -.48, 0));
  }
};
const SIZE = { desk: [420, 290], stool: [112, 70], board: [320, 360], easel: [330, 380], mailbox: [210, 280], envelope: [176, 150], camera: [270, 280], mini: [44, 56], pencil: [44, 44], bulb: [46, 58], monitor: [400, 366], gdoc: [72, 86], brush: [44, 44], globe: [250, 240], photo: [250, 250], workshop: [260, 250] };
const FLOAT = { envelope: 1, pencil: 1, bulb: 1, gdoc: 1, brush: 1 };          // things in the air or in a hand: no ground under them

// A prop. host: the element whose classes drive its animation (as CSS did for the drawings these models replace).
export function createProp(kind, host) {
  const Gl = gl(), [w, h] = SIZE[kind], dpr = Math.min(2, window.devicePixelRatio || 2), el = document.createElement('canvas');
  el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); el.style.cssText = `display:block;width:${w}px;height:${h}px`;
  const scene = new THREE.Scene(); scene.environment = Gl.envTex; scene.add(new THREE.HemisphereLight(0xffffff, 0x3a2a22, .6));
  const hu = h / PPU, wu = w / PPU, cy = FLOAT[kind] ? hu / 2 : hu / 2 - .32;
  const key = new THREE.DirectionalLight(0xfff1e0, 2.3); key.position.set(-1.7, cy + 8.5, 5.2); key.target.position.set(0, cy * .5, 0); scene.add(key, key.target);
  if (!FLOAT[kind] && kind !== 'mini') { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -.0005; key.shadow.normalBias = .02;
    Object.assign(key.shadow.camera, { left: -wu * .8, right: wu * .8, top: hu * .9, bottom: -hu * .7, near: .5, far: 40 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .15 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground); }
  const rim = new THREE.DirectionalLight(0x8fbaff, 1.3); rim.position.set(3.5, cy + 2.5, -4.5); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(2 * Math.atan(hu / 2 / DIST) * 180 / Math.PI, w / h, .1, 60); cam.position.set(0, cy + (FLOAT[kind] ? 0 : .75), DIST); cam.lookAt(0, cy, 0);
  if (kind === 'mini') { cam.fov = 2 * Math.atan(3.3 / 2 / DIST) * 180 / Math.PI; cam.position.set(0, 1.5, DIST); cam.lookAt(0, 1.38, 0); }
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (!FLOAT[kind] && kind !== 'mini') el.style.webkitMaskImage = el.style.maskImage = 'linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)';      // its shadow fades out, it is never cut by the edge of its picture
  const root = new THREE.Group(); scene.add(root);
  const S = { root, scene, cam, cy, quads: {}, points: {}, anim: null };
  BUILD[kind](S);
  const px = v => { v.project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; };
  const p = { kind, el, w, h, dpr, ctx: el.getContext('2d'), scene, cam, anim: S.anim, host: host || null, dirty: true, t0: performance.now(), seen: false, S,
    // the four corners of a flat surface, in pixels of the prop: top left, top right, bottom right, bottom left
    quad(name) { const [o, qw, qh] = S.quads[name]; scene.updateMatrixWorld(true); return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => px(o.localToWorld(V(sx * qw / 2, sy * qh / 2, 0)))); },
    point(name) { scene.updateMatrixWorld(true); return px(S.points[name].getWorldPosition(V())); },
    ground() { return px(V(0, 0, 0)); },
    redraw() { p.dirty = true; } };
  Gl.live.add(p); draw(p); return p;
}
// a model that never moves, as a picture: for the many small things (helpers, the pencil at the tip of the writing)
const SHOTS = {};
export function shot(kind) { if (!SHOTS[kind]) { const p = createProp(kind); SHOTS[kind] = p.el.toDataURL('image/png'); G.live.delete(p); dispose(p); } return SHOTS[kind]; }

// Lay a DOM element of w x h pixels on the four corners q (pixels, relative to where the element stands): a perspective transform.
export function mapQuad(el, w, h, q) {
  const A = [], b = [], src = [[0, 0], [w, 0], [w, h], [0, h]];
  for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
  for (let i = 0; i < 8; i++) { let m = i; for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
    for (let r = i + 1; r < 8; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < 8; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } }
  const x = new Array(8); for (let i = 7; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < 8; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
  el.style.width = w + 'px'; el.style.height = h + 'px'; el.style.transformOrigin = '0 0';
  el.style.transform = `matrix3d(${x[0]},${x[3]},0,${x[6]},${x[1]},${x[4]},0,${x[7]},0,0,1,0,${x[2]},${x[5]},0,1)`;
}
