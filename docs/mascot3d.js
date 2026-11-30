// VISION's 3D body: the Blindless mascot as a real model, lit like a studio render, posed every frame by the rig in mascot.js.
import * as THREE from './three.module.min.js';

const BODY = 0xE4571B, SHADE = 0xB8420F, INK = 0x14110e;
const rad = d => d * Math.PI / 180;

export function createMascot3D(canvas, lite) {      // lite: a mini agent, which carries nothing in its hands
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 2)); renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60);
  cam.position.set(0, .55, 9.4); cam.lookAt(0, -.12, 0);

  // a small studio to reflect: this is what makes the eye look wet and the body look like soft vinyl
  { const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 16), new THREE.MeshBasicMaterial({ color: 0x1a1d24, side: THREE.BackSide })));
    const box = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    box(9, 6, -7, 8, 7, 0xffffff); box(5, 9, 9, 3, 4, 0xbfd4ff); box(12, 3, 0, -8, 4, 0x40302a); box(6, 6, 0, 6, -10, 0xffe2c4);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, .04).texture; pm.dispose(); }
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a2a22, .55));
  const key = new THREE.DirectionalLight(0xfff1e0, 2.3); key.position.set(-3.2, 5.5, 5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 7; key.shadow.bias = -.0006; Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.4, bottom: -3, near: 1, far: 20 }); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fbaff, 1.6); rim.position.set(3.5, 2.5, -4.5); scene.add(rim);     // its colour shows the state
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: .26 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -1.46; ground.receiveShadow = true; scene.add(ground);

  const skin = new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: .46, clearcoat: .38, clearcoatRoughness: .42, sheen: .5, sheenRoughness: .6, sheenColor: new THREE.Color(0xffb38a), envMapIntensity: .9 });
  const skinPlain = new THREE.MeshPhysicalMaterial({ color: BODY, roughness: .46, clearcoat: .38, clearcoatRoughness: .42, sheen: .5, sheenRoughness: .6, sheenColor: new THREE.Color(0xffb38a), envMapIntensity: .9 });
  const dark = new THREE.MeshPhysicalMaterial({ color: SHADE, roughness: .5, clearcoat: .3, clearcoatRoughness: .5, envMapIntensity: .8 });
  const cast = m => { m.castShadow = true; return m; };

  const root = new THREE.Group(), body = new THREE.Group(); scene.add(root); root.add(body);
  // body: an egg, narrower at the top, with the darker belly painted into it
  { const g = new THREE.SphereGeometry(1, 80, 60), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(BODY), b = new THREE.Color(SHADE), o = new THREE.Color();
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const w = .95 - .105 * y - .045 * y * y;
      const belly = Math.min(1, Math.max(0, (-y - .12) / .45)) * Math.min(1, Math.max(0, (z + .15) / .7)) * (1 - Math.min(1, Math.max(0, (-y - .78) / .2)));
      o.copy(a).lerp(b, belly * .42); c[i * 3] = o.r; c[i * 3 + 1] = o.g; c[i * 3 + 2] = o.b;
      p.setXYZ(i, x * w, y * 1.3, z * w * .82); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); body.add(cast(new THREE.Mesh(g, skin))); }

  // eye: a glossy ball set into the face; the pupil slides over its surface, and real lids close over it
  const eye = new THREE.Group(); eye.position.set(0, .4, .5); eye.scale.set(1, .95, .56); body.add(eye);
  const R = .63;
  eye.add(new THREE.Mesh(new THREE.SphereGeometry(R, 56, 40), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .07, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.25 })));
  const capG = (r, ang) => new THREE.SphereGeometry(r, 40, 16, 0, Math.PI * 2, 0, ang).rotateX(Math.PI / 2);      // a cap that faces forward
  const gaze = new THREE.Group(); eye.add(gaze);
  const pupilMat = new THREE.MeshPhysicalMaterial({ color: INK, roughness: .12, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.4 });
  const pupil = new THREE.Mesh(capG(R * 1.012, .54), pupilMat); gaze.add(pupil);
  const iris = new THREE.Mesh(capG(R * 1.016, .33), new THREE.MeshPhysicalMaterial({ color: 0x2a2621, roughness: .1, clearcoat: 1, envMapIntensity: 1.6 })); gaze.add(iris);
  const glint = new THREE.Group(); eye.add(glint);
  const g1 = new THREE.Mesh(capG(R * 1.03, .105), new THREE.MeshBasicMaterial({ color: 0xffffff })); g1.rotation.set(-.2, .19, 0); glint.add(g1);
  const g2 = new THREE.Mesh(capG(R * 1.03, .045), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6 })); g2.rotation.set(.2, -.17, 0); glint.add(g2);
  const lidG = new THREE.SphereGeometry(R * 1.045, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);                       // half a shell
  const lidMat = skinPlain.clone(); lidMat.side = THREE.DoubleSide;
  const lidUp = new THREE.Mesh(lidG, lidMat), lidLow = new THREE.Mesh(lidG, lidMat); lidLow.scale.y = -1; eye.add(lidUp, lidLow);
  // a soft rim where the eye meets the face
  const socket = new THREE.Mesh(new THREE.TorusGeometry(R * 1.0, .05, 12, 56), skinPlain); socket.position.z = .0; socket.scale.set(1, 1, 1.4); eye.add(socket);

  // arms hang from the shoulders; feet stay on the ground
  const armG = new THREE.SphereGeometry(1, 28, 20).scale(.2, .36, .2).translate(0, -.3, 0);
  const arm = side => { const piv = new THREE.Group(); piv.position.set(side * .9, -.02, .05); piv.add(cast(new THREE.Mesh(armG, skinPlain))); body.add(piv); return piv; };
  const armL = arm(-1), armR = arm(1);
  const footG = new THREE.SphereGeometry(1, 28, 18).scale(.36, .17, .46);
  const foot = side => { const piv = new THREE.Group(); piv.position.set(side * .43, -1.3, .0); const f = cast(new THREE.Mesh(footG, dark)); f.position.set(0, 0, .16); piv.add(f); root.add(piv); return piv; };
  const footL = foot(-1), footR = foot(1);

  // the little board with a tick, held up while it shows you something
  const bc = document.createElement('canvas'); bc.width = 152; bc.height = 120; { const x = bc.getContext('2d');
    x.fillStyle = '#FBF8F1'; x.beginPath(); x.roundRect(4, 4, 144, 112, 22); x.fill(); x.lineWidth = 9; x.strokeStyle = '#1C1A17'; x.stroke();
    x.lineCap = 'round'; x.strokeStyle = '#B5AE9F'; x.lineWidth = 9; x.beginPath(); x.moveTo(30, 42); x.lineTo(122, 42); x.moveTo(30, 68); x.lineTo(96, 68); x.stroke();
    x.strokeStyle = '#2E9B5A'; x.lineWidth = 12; x.lineJoin = 'round'; x.beginPath(); x.moveTo(102, 82); x.lineTo(116, 96); x.lineTo(136, 62); x.stroke(); }
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace;
  const board = cast(new THREE.Mesh(new THREE.BoxGeometry(.78, .62, .05), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: 0x1c1a17 })).concat([new THREE.MeshStandardMaterial({ map: bt, roughness: .6 }), new THREE.MeshStandardMaterial({ color: 0xfbf8f1 })])));
  board.position.set(.5, -.52, .78); body.add(board);

  // work clothes: when it leaves its house it puts on a hat and takes its briefcase
  const hat = new THREE.Group(); hat.position.set(0, 1.0, -.02); hat.rotation.set(-.07, 0, -.09); body.add(hat);
  { const felt = new THREE.MeshStandardMaterial({ color: 0x24272e, roughness: .82 }), band = new THREE.MeshStandardMaterial({ color: 0xf0e6d2, roughness: .7 });
    const brim = cast(new THREE.Mesh(new THREE.CylinderGeometry(.84, .86, .05, 44), felt)); hat.add(brim);
    const crown = cast(new THREE.Mesh(new THREE.CylinderGeometry(.46, .52, .44, 40), felt)); crown.position.y = .24; hat.add(crown);
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(.528, .532, .11, 40), band); ribbon.position.y = .09; hat.add(ribbon); }
  const bag = new THREE.Group(); bag.position.set(-.04, -.9, .04); armL.add(bag);
  { const leather = new THREE.MeshStandardMaterial({ color: 0x6d4427, roughness: .6 }), brass = new THREE.MeshStandardMaterial({ color: 0xd9b25a, roughness: .35, metalness: .6 });
    bag.add(cast(new THREE.Mesh(new THREE.BoxGeometry(.2, .42, .6), leather)));
    const handle = new THREE.Mesh(new THREE.TorusGeometry(.11, .028, 8, 20, Math.PI), leather); handle.rotation.y = Math.PI / 2; handle.position.y = .21; bag.add(handle);
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(.21, .07, .1), brass); clasp.position.y = .1; bag.add(clasp); }

  // what it holds while it works, in the hand on the side of the work: a brush or a pencil at its easel, a megaphone to command
  // its helpers, a magnifying glass to search, a wrench to mend itself, a wand to conjure a scene
  const std = (c, r = .55, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const hand = armPiv => { const g = new THREE.Group(); g.position.set(0, -.58, .1); g.rotation.x = -.5; armPiv.add(g);
    const kit = {}, add = (name, ...parts) => { const k = new THREE.Group(); parts.forEach(m => k.add(cast(m))); k.visible = false; g.add(k); kit[name] = k; return k; };
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(.036, .036, .62, 12).translate(0, -.31, 0), std(0xc99a5b, .6));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.075, .2, 14).rotateX(Math.PI).translate(0, -.71, 0), std(BODY, .5));
    add('pen', handle, tip);
    if (!lite) {
      const bell = new THREE.Mesh(new THREE.CylinderGeometry(.09, .4, .66, 32, 1, true).translate(0, -.5, 0), new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: .35, side: THREE.DoubleSide }));
      const rimM = new THREE.Mesh(new THREE.TorusGeometry(.4, .035, 10, 36).rotateX(Math.PI / 2).translate(0, -.83, 0), std(0xd8362a, .4));
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .16, 20).translate(0, -.1, 0), std(0xd8362a, .4));
      const grip = new THREE.Mesh(new THREE.BoxGeometry(.09, .1, .3).translate(0, -.3, -.2), std(0x24272e, .7));
      { const mg = add('megaphone', bell, rimM, neck, grip); mg.rotation.x = .5; mg.scale.setScalar(1.35); }
      const lh = new THREE.Mesh(new THREE.CylinderGeometry(.045, .05, .46, 12).translate(0, -.23, 0), std(0x3a2a1e, .5));
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.4, .055, 12, 44).translate(0, -.86, 0), std(0xd9b25a, .3, .7));
      const glass = new THREE.Mesh(new THREE.CircleGeometry(.39, 40).translate(0, -.86, 0), new THREE.MeshPhysicalMaterial({ color: 0xbfe4ff, roughness: .05, transparent: true, opacity: .38, side: THREE.DoubleSide, envMapIntensity: 2 }));
      add('lupa', lh, ring, glass).rotation.x = .5;
      const wh = new THREE.Mesh(new THREE.BoxGeometry(.1, .62, .05).translate(0, -.31, 0), std(0xb9c0c9, .3, .8));
      const jaw = new THREE.Mesh(new THREE.TorusGeometry(.15, .055, 10, 24, Math.PI * 1.45).rotateZ(Math.PI * .78).translate(0, -.74, 0), std(0xb9c0c9, .3, .8));
      { const wr = add('llave', wh, jaw); wr.rotation.x = .5; wr.scale.setScalar(1.3); }
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(.028, .034, .74, 10).translate(0, -.37, 0), std(0x17181c, .4));
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .14, 10).translate(0, -.74, 0), std(0xffffff, .3));
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(.1).translate(0, -.9, 0), new THREE.MeshStandardMaterial({ color: 0xffd66b, emissive: 0xffb300, emissiveIntensity: 1.2, roughness: .3 }));
      add('varita', stick, cap, star).rotation.x = .5; kit.star = star;
    }
    return { g, kit, tip, handle }; };
  const toolL = hand(armL), toolR = hand(armR);

  const col = new THREE.Color();
  return {
    ok: true,
    render(P, modeCol) {
      const s = P.scale * 1.0;
      root.scale.setScalar(s); root.position.set(P.shift * .012, 1.46 * (s - 1) + P.hop * .013, 0);
      root.rotation.set(0, P.yaw, 0);
      body.position.x = P.shift * .014;
      const sit = P.sit || 0, hatK = P.hat || 0, bagK = P.bag || 0;       // sitting on its couch; dressed for work
      body.rotation.set(P.nod - .16 * sit, 0, -P.lean - P.tilt * .35);
      // squash and stretch from the ground up, keeping its volume
      const sy = 1 - P.sq, sx = 1 + P.sq * .8; body.scale.set(sx, sy, sx); body.position.y = -1.3 * (1 - sy);
      gaze.rotation.set(P.ly / 7 * .46, P.lx / 9 * .62, 0); pupil.scale.set(P.pupil, P.pupil, 1); iris.scale.set(P.pupil, P.pupil, 1);   // grows across the eye, never through the highlight
      glint.rotation.set(P.ly / 7 * .46 * .88, P.lx / 9 * .62 * .88, 0);                 // the highlight lags the pupil, as on a real eye
      const ew = 1 + P.wide * .07; eye.scale.set(ew, .95 * ew, .56);
      lidUp.rotation.x = rad(-90 + P.lid * 176);                                           // open: tucked back; shut: swung down over the front
      lidLow.rotation.x = rad(78 - P.low * 62);
      armL.rotation.set(P.m === 'speak' ? -.25 * P.lvl : 0, 0, -rad(18 + P.armL));
      const up = P.armR < -60;                                                             // the thinking hand comes round to the front
      armR.rotation.set(up ? -.9 : (P.m === 'speak' ? -.25 * P.lvl : 0), 0, rad(18 + P.armR));
      armR.position.z = up ? .42 : .05;
      footR.rotation.x = -P.foot * .5 - 1.15 * sit; footL.rotation.x = (P.footL || 0) * -.5 - 1.15 * sit;
      footL.position.y = footR.position.y = -1.3 + .2 * sit; footL.position.z = footR.position.z = .34 * sit;
      hat.visible = hatK > .02; hat.scale.setScalar(Math.max(.001, hatK));
      bag.visible = bagK > .02; bag.scale.setScalar(Math.max(.001, bagK));
      if (bagK > .5) armL.rotation.set(0, 0, -rad(6));                      // the arm that carries the briefcase hangs straight
      const prop = P.prop && toolL.kit[P.prop] ? P.prop : 'pen', held = P.tool || 0;
      for (const k of [toolL, toolR]) { const on = k === toolL ? held < 0 : held > 0;
        for (const n in k.kit) if (k.kit[n].isGroup) k.kit[n].visible = on && n === prop;
        k.tip.material.color.set(P.toolKind === 'draw' ? BODY : 0x1d2a44); k.handle.material.color.set(P.toolKind === 'draw' ? 0xc99a5b : 0xf2b632);
        if (k.kit.star) k.kit.star.rotation.y = P.now * 4; }
      board.visible = P.board > .03; board.scale.setScalar(Math.max(.001, P.board)); board.rotation.set(-.1, -.25, Math.sin(P.now * 1.7) * .04 - (1 - P.board) * .6);
      col.setRGB(modeCol[0] / 255, modeCol[1] / 255, modeCol[2] / 255); rim.color.lerp(col, .08); rim.intensity = P.m === 'idle' ? 1.5 : 2.4 + P.lvl * 1.5;
      renderer.render(scene, cam);
    },
    clear() { renderer.clear(); }
  };
}
