// Teste 2/5 (rig articulado, three.js) — gancho do macaco: o homem tenta levantar a traseira do carro na mão.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeHuman } from './human.js';
import { kf, lerp, smooth, easeOut, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';
import { VARIANTE } from './variante.js';

export const DURATION = 3.0;
export const CAPTIONS = [];
export const FADES = [];

const lam = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const sombra = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const caixa = (w, h, d, m, p, rad = 0) => {
  const g = rad ? new RoundedBoxGeometry(w, h, d, 4, rad) : new THREE.BoxGeometry(w, h, d);
  const o = new THREE.Mesh(g, m); o.position.set(...p); return o;
};
function texRuido(base, var_ = 18, n = 256, linhas = false) {
  const c = document.createElement('canvas'); c.width = c.height = n;
  const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, n, n);
  for (let i = 0; i < n * 40; i++) {
    const v = (Math.random() - 0.5) * var_; x.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 255})`;
    x.fillRect(Math.random() * n, Math.random() * n, 2, 2);
  }
  if (linhas) { x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 2; for (let i = 0; i <= n; i += n / 4) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, n); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(n, i); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- cenário: rua de bairro ----------
function cenario(scene) {
  const asf = texRuido('#4a4a4e', 40); asf.repeat.set(30, 30);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: asf, roughness: 0.95 }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; scene.add(chao);
  for (let i = -6; i < 6; i++) scene.add(caixa(1.6, 0.01, 0.12, lam('#e8e6df'), [i * 3.4, 0.006, 2.6]));
  const cal = texRuido('#b9b3a6', 30, 256, true); cal.repeat.set(20, 2);
  scene.add(sombra(caixa(40, 0.16, 3, new THREE.MeshStandardMaterial({ map: cal, roughness: 0.9 }), [0, 0.08, -2.7])));
  scene.add(sombra(caixa(40, 0.18, 0.2, lam('#9d988c'), [0, 0.09, -1.15])));
  const cores = ['#6fb3a8', '#e08e86', '#efd58e', '#9cc07d', '#f1e5d0', '#8cb0e0'];
  let x = -14;
  for (let i = 0; x < 14; i++) {
    const w = [5.5, 4.5, 6, 5][i % 4], h = [3.2, 5.6, 3.4, 6][i % 4];
    const reb = texRuido(cores[i % cores.length], 22); reb.repeat.set(3, 3);
    const casa = sombra(caixa(w - 0.1, h, 4, new THREE.MeshStandardMaterial({ map: reb, roughness: 0.95 }), [x + w / 2, h / 2, -6.2]));
    scene.add(casa);
    scene.add(sombra(caixa(w + 0.1, 0.16, 0.5, lam('#f4f2ec'), [x + w / 2, h + 0.08, -4.1])));
    for (let a = 0; a < (h > 5 ? 2 : 1); a++) for (let k = 0; k < 2; k++) {
      const jx = x + w * (0.28 + 0.44 * k), jy = 1.5 + a * 2.7;
      scene.add(caixa(1.3, 1.15, 0.06, lam('#f4f2ec'), [jx, jy, -4.18]));
      scene.add(caixa(1.1, 0.95, 0.08, new THREE.MeshStandardMaterial({ color: '#2b3d4f', roughness: 0.1, metalness: 0.3 }), [jx, jy, -4.15]));
    }
    if (i % 3 === 1) { scene.add(caixa(2.5, 2.2, 0.08, lam('#7b8087', 0.5), [x + w * 0.5, 1.1, -4.15])); for (let r = 0; r < 11; r++) scene.add(caixa(2.5, 0.025, 0.1, lam('#4f5358'), [x + w * 0.5, 0.15 + r * 0.19, -4.1])); }
    x += w;
  }
  // placa da borracharia
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#f2600f'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fff'; g.font = '900 64px sans-serif'; g.textAlign = 'center'; g.fillText('EXPLICA AÍ!', 256, 72); g.font = '700 26px sans-serif'; g.fillText('BORRACHARIA', 256, 110);
  const tp = new THREE.CanvasTexture(c); tp.colorSpace = THREE.SRGBColorSpace;
  scene.add(sombra(caixa(3.2, 0.8, 0.1, new THREE.MeshStandardMaterial({ map: tp, roughness: 0.6 }), [2.6, 3.9, -4.05])));
  // poste e árvore
  scene.add(sombra(caixa(0.2, 7, 0.2, lam('#9a978f'), [5.5, 3.5, -1.6])));
  const tronco = sombra(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 2.6), lam('#5b3a22'))); tronco.position.set(-3.5, 1.3, -2.2); scene.add(tronco);
  for (const [dx, dy, r] of [[0, 3.1, 1.1], [0.7, 2.7, 0.8], [-0.7, 2.8, 0.85]]) { const f = sombra(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), lam('#3f7d32'))); f.position.set(-3.5 + dx, dy, -2.2); scene.add(f); }
}

// ---------- o carro (hatch vermelho, pneu de trás murcho) ----------
function carro() {
  const g = new THREE.Group();
  const tinta = new THREE.MeshPhysicalMaterial({ color: '#b3170f', roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.08 });
  const vidro = new THREE.MeshPhysicalMaterial({ color: '#141a20', roughness: 0.05, clearcoat: 1 });
  const preto = lam('#151515', 0.6);
  g.add(caixa(3.9, 0.62, 1.66, tinta, [0, 0.62, 0], 0.14));
  const cab = caixa(2.2, 0.56, 1.46, vidro, [0.35, 1.18, 0], 0.16); g.add(cab);
  g.add(caixa(1.6, 0.06, 1.36, tinta, [0.45, 1.46, 0], 0.03));      // teto
  g.add(caixa(0.36, 0.55, 1.48, tinta, [1.25, 1.17, 0], 0.08));     // coluna C larga
  g.add(caixa(0.08, 0.14, 1.6, preto, [-1.95, 0.55, 0], 0.03));     // grade
  g.add(caixa(0.12, 0.2, 1.7, tinta, [1.98, 0.42, 0], 0.06));       // para-choque traseiro
  g.add(caixa(0.04, 0.12, 0.4, lam('#f2f2f2'), [1.99, 0.62, 0]));   // placa
  for (const s of [-1, 1]) {
    g.add(caixa(0.05, 0.28, 0.17, new THREE.MeshStandardMaterial({ color: '#c01010', emissive: '#600', roughness: 0.2 }), [1.96, 0.75, s * 0.7]));
    g.add(caixa(0.05, 0.13, 0.34, new THREE.MeshStandardMaterial({ color: '#f5f5ee', emissive: '#555', roughness: 0.1 }), [-1.96, 0.72, s * 0.58]));
  }
  for (const [x, murcho] of [[-1.25, false], [1.25, true]]) for (const s of [-1, 1]) {
    const pn = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.1, 18, 40), lam('#111', 0.9));
    pn.position.set(x, murcho ? 0.24 : 0.32, s * 0.72); if (murcho) pn.scale.set(1.08, 0.78, 1.25);
    const rd = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 28), new THREE.MeshStandardMaterial({ color: '#9aa0a6', metalness: 1, roughness: 0.3 }));
    rd.rotation.x = Math.PI / 2; rd.position.set(x, murcho ? 0.25 : 0.32, s * 0.72);
    g.add(pn, rd);
  }
  g.rotation.z = 0.02; // traseira caída
  return sombra(g);
}

// ---------- as poses ----------
const P = {
  // em pé, olhando o carro
  pe: { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07] },
  // agachado, costas retas (levantamento "certo")
  agacha: { drop: -0.36, spine: [0.8, 0, 0], chest: [0.35, 0, 0], neck: [-0.55, 0, 0], lHip: [-1.25, 0, 0.12], rHip: [-1.25, 0, -0.12], lKn: [1.7, 0, 0], rKn: [1.7, 0, 0], lAn: [-0.45, 0, 0], rAn: [-0.45, 0, 0] },
  // puxando com tudo: sobe um pouco, joga o tronco pra trás, cabeça pra cima
  puxa: { drop: -0.27, spine: [0.45, 0, 0], chest: [0.1, 0, 0], neck: [-0.55, 0, 0], head: [-0.2, 0, 0], lHip: [-0.95, 0, 0.14], rHip: [-0.95, 0, -0.14], lKn: [1.35, 0, 0], rKn: [1.35, 0, 0], lAn: [-0.4, 0, 0], rAn: [-0.4, 0, 0] },
};
const EXAG = { // teste 5: exageros cômicos
  puxa: { drop: -0.2, spine: [0.15, 0, 0], chest: [-0.25, 0, 0], neck: [-0.5, 0, 0], head: [-0.45, 0, 0], lHip: [-0.85, 0, 0.32], rHip: [-0.85, 0, -0.32], lKn: [1.15, 0, 0], rKn: [1.15, 0, 0], lAn: [-0.35, 0, 0], rAn: [-0.35, 0, 0] },
  cai: { drop: -0.7, spine: [0.25, 0, 0], chest: [0.1, 0, 0], neck: [-0.1, 0, 0], head: [0.15, 0, 0], lHip: [-1.45, 0, 0.4], rHip: [-1.45, 0, -0.4], lKn: [0.35, 0, 0], rKn: [0.35, 0, 0], lAn: [0.3, 0, 0], rAn: [0.3, 0, 0] },
};
function misturaPose(a, b, k) {
  const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (key === 'drop') { o.drop = lerp(a.drop || 0, b.drop || 0, k); continue; }
    const va = a[key] || [0, 0, 0], vb = b[key] || [0, 0, 0]; o[key] = va.map((v, i) => lerp(v, vb[i], k));
  } return o;
}

function gancho({ makeStage }) {
  const scene = makeStage({ shadowSize: 6, sunDir: [-4, 7, 5], sun: 2.6 });
  cenario(scene);
  const car = carro(); scene.add(car);
  const man = makeHuman('casual');
  man.root.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHex() === 0x1d1d20) { o.material = o.material.clone(); o.material.color.set(0x8a8d93); } });
  man.root.position.set(2.62, 0, 0); man.root.rotation.y = -Math.PI / 2; scene.add(man.root);
  const ex = VARIANTE === 5;
  const c = cam(ex ? 30 : 36);
  // as mãos no para-choque (um de cada lado da placa)
  const maoL = V(2.02, 0.4, 0.42), maoR = V(2.02, 0.4, -0.42);
  return {
    scene, camera: c,
    update(t) {
      // tempo: 0-0.7 agacha e pega | 0.7-2.2 puxa (treme de esforço) | 2.2-3 (5: escorrega e cai sentado)
      let pose = misturaPose(P.pe, P.agacha, easeInOut(range(t, 0, 0.7)));
      const alvoPuxa = ex ? EXAG.puxa : P.puxa;
      pose = misturaPose(pose, alvoPuxa, easeInOut(range(t, 0.8, 1.4)));
      const treme = range(t, 1.0, 1.2) * (1 - range(t, 2.1, 2.3)) * (ex ? 0.035 : 0.015);
      pose.chest = pose.chest.map((v, i) => i === 0 ? v + Math.sin(t * 42) * treme : v);
      if (ex) pose = misturaPose(pose, EXAG.cai, easeOut(range(t, 2.2, 2.5)));
      else pose = misturaPose(pose, P.agacha, easeInOut(range(t, 2.3, 2.9)) * 0.7);
      man.setPose(pose);
      man.setMouth(clamp(range(t, 0.9, 1.2) * (1 - range(t, 2.4, 2.8) * (ex ? 0 : 1))));
      // braços: agarram o para-choque (IK) até soltar
      const solta = ex ? range(t, 2.2, 2.35) : 0;
      const pega = range(t, 0.35, 0.7) * (1 - solta);
      if (pega > 0) {
        man.root.updateMatrixWorld(true);
        for (const [s, alvo] of [['l', maoL], ['r', maoR]]) {
          const ombro = man.j[s + 'Sh'].getWorldPosition(new THREE.Vector3());
          const solto = ombro.clone().add(V(-0.15, -0.55, 0));
          const T = solto.lerp(alvo, pega);
          ikArm(man, s, T, ombro.clone().add(V(0.3, -0.2, 0)), V(0, 0, s === 'l' ? 1 : -1));
        }
      }
      // carro: nem se mexe (5: pula um tiquinho e volta)
      man.root.position.x = 2.62 + (ex ? easeOut(range(t, 2.2, 2.5)) * 0.35 : 0);
      car.position.y = ex ? Math.max(0, Math.sin(range(t, 1.5, 1.8) * Math.PI)) * 0.01 : 0;
      // câmera
      if (ex) { // cinematográfica: baixa de lado, aproxima e corta pro rosto no esforço, sacode na queda
        if (t < 1.5) place(c, [lerp(1.4, 1.8, smooth(t / 1.5)), 0.5, lerp(5.0, 4.2, smooth(t / 1.5))], [2.3, 0.7, 0]);   // baixa, de lado
        else if (t < 2.2) place(c, [2.05, 1.0, 2.3], [2.6, 1.0, 0], 0.05);                                                     // corta pro close no esforço
        else { const s = shake(t, 8 * (1 - range(t, 2.35, 3))); place(c, [2.2 + s[0], 0.7 + s[1], 3.9], [2.9, 0.5, 0]); }   // queda, câmera treme
      } else place(c, [lerp(0.9, 1.2, smooth(t / 3)), lerp(1.3, 1.15, smooth(t / 3)), lerp(5.6, 5.0, smooth(t / 3))], [2.3, 0.65, 0]);
      return { dof: { focus: c.position.distanceTo(man.root.position), aperture: ex ? 0.004 : 0.0015 } };
    },
  };
}

export const SHOTS = [{ start: 0, end: DURATION + 1, build: gancho }];
