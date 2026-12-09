import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const SUBSYSTEMS = [
  {
    id: 0,
    short: 'Imaging Arch',
    title: '1. Advanced Medical Imaging',
    purpose: 'Analyses internal organs and detects microscopic abnormalities across the whole body in seconds.',
    science: 'Grounded in today’s ultra-fast MRI, photon-counting CT, and photoacoustic tomography.',
    anchor: new THREE.Vector3(0, 2.22, 0)
  },
  {
    id: 1,
    short: 'Medical AI Core',
    title: '2. Artificial Intelligence',
    purpose: 'Diagnoses complex conditions and designs a personalized treatment plan from multi-modal biological data.',
    science: 'Grounded in clinical diagnostic foundation models and precision oncology AI.',
    anchor: new THREE.Vector3(-2.55, 2.55, 0)
  },
  {
    id: 2,
    short: 'Nanomedicine',
    title: '3. Nanomedicine',
    purpose: 'Delivers targeted therapeutics directly to specific cells and diseased tissues without harming healthy organs.',
    science: 'Grounded in lipid nanoparticles (LNPs) and stimuli-responsive drug nanocarriers.',
    anchor: new THREE.Vector3(0.35, 1.75, -0.4)
  },
  {
    id: 3,
    short: 'Gene Therapy',
    title: '4. Gene Therapy',
    purpose: 'Corrects or modifies disease-related genetic mechanisms using precision molecular payloads.',
    science: 'Grounded in CRISPR base/prime editing and viral/non-viral vector therapies.',
    anchor: new THREE.Vector3(1.85, 1.85, 1.95)
  },
  {
    id: 4,
    short: 'Regenerative Emitter',
    title: '5. Regenerative Medicine',
    purpose: 'Repairs damaged tissues and supports targeted cellular regeneration after injury or degeneration.',
    science: 'Grounded in stem-cell scaffolds, bioprinting, and growth-factor tissue engineering.',
    anchor: new THREE.Vector3(-0.26, 2.72, -0.35)
  },
  {
    id: 5,
    short: 'Biosensor Bed',
    title: '6. Real-Time Biosensors',
    purpose: 'Continuously monitors blood chemistry, vitals, and cellular response throughout the entire treatment.',
    science: 'Grounded in wearable microfluidics, optical spectroscopy, and real-time biomarker arrays.',
    anchor: new THREE.Vector3(0.6, 0.96, 0.85)
  }
];

function makeContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(10, 15, 28, 0.65)');
  g.addColorStop(0.55, 'rgba(10, 15, 28, 0.25)');
  g.addColorStop(1, 'rgba(10, 15, 28, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

const shadowDecalTex = makeContactShadowTexture();

function addContactShadow(parent, rx, rz, opacity = 0.38) {
  const mat = new THREE.MeshBasicMaterial({
    map: shadowDecalTex,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2, rz * 2), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.006;
  parent.add(mesh);
  return mesh;
}

export function normalizeModel(obj, targetSize) {
  const wrapper = new THREE.Group();
  const box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  obj.scale.multiplyScalar(targetSize / maxDim);
  obj.updateMatrixWorld(true);

  const box2 = new THREE.Box3().setFromObject(obj);
  const center = new THREE.Vector3();
  box2.getCenter(center);
  obj.position.set(-center.x, -box2.min.y, -center.z);

  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
      if (c.material && c.material.isMeshStandardMaterial) {
        c.material.envMapIntensity = 1.25;
      }
    }
  });

  wrapper.add(obj);
  return wrapper;
}

function makeMuseumTexture(kicker, title, lines, accent = '#b68d4c', maxAniso = 8) {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const bgGrad = ctx.createLinearGradient(0, 0, 1536, 1024);
  bgGrad.addColorStop(0, '#0b1120');
  bgGrad.addColorStop(1, '#162033');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1536, 1024);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(36, 36, 1464, 952);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, 1424, 912);

  ctx.fillStyle = accent;
  ctx.font = 'bold 38px Inter, sans-serif';
  ctx.fillText(kicker, 92, 132);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText(title, 92, 226);

  ctx.fillStyle = accent;
  ctx.fillRect(92, 258, 180, 5);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '41px Inter, sans-serif';
  let y = 345;
  lines.forEach((line) => {
    ctx.fillText(line, 92, y);
    y += 96;
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createDNAHelix(goldMat, height = 1.35, radius = 0.25, pairs = 14) {
  const group = new THREE.Group();
  const sphereGeo = new THREE.SphereGeometry(0.042, 12, 12);
  const rungGeo = new THREE.CylinderGeometry(0.014, 0.014, radius * 2, 8);
  const matA = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.45, roughness: 0.2 });
  const rungMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.55, roughness: 0.28 });

  for (let i = 0; i < pairs; i++) {
    const t = i / (pairs - 1);
    const y = (t - 0.5) * height;
    const angle = t * Math.PI * 3.2;
    const x1 = Math.cos(angle) * radius;
    const z1 = Math.sin(angle) * radius;

    const s1 = new THREE.Mesh(sphereGeo, matA);
    s1.position.set(x1, y, z1);
    const s2 = new THREE.Mesh(sphereGeo, goldMat);
    s2.position.set(-x1, y, -z1);

    const rung = new THREE.Mesh(rungGeo, rungMat);
    rung.position.set(0, y, 0);
    rung.rotation.z = Math.PI / 2;
    rung.rotation.y = -angle;
    group.add(s1, s2, rung);
  }
  return group;
}

export function buildAllZones(scene, renderer, gltfLoader, materials) {
  const { goldMat, ceramicWhiteMat, matteWhiteMat } = materials;
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const colliders = [];

  function buildExhibitionWall(width, height, texture, accentHex) {
    const wg = new THREE.Group();
    addContactShadow(wg, width * 0.62, 0.95, 0.34);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.45, 0.42, 0.78), ceramicWhiteMat);
    plinth.position.y = 0.21;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    wg.add(plinth);

    const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(width + 0.48, 0.04, 0.8), goldMat);
    plinthTrim.position.y = 0.42;
    wg.add(plinthTrim);

    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.2, 0.035, 0.03),
      new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 1.2 })
    );
    ledStrip.position.set(0, 0.08, 0.395);
    wg.add(ledStrip);

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, 0.22),
      [
        ceramicWhiteMat,
        ceramicWhiteMat,
        ceramicWhiteMat,
        ceramicWhiteMat,
        new THREE.MeshStandardMaterial({ map: texture, roughness: 0.45, metalness: 0.05, envMapIntensity: 0.35 }),
        matteWhiteMat
      ]
    );
    board.position.y = 0.42 + height / 2;
    board.castShadow = true;
    board.receiveShadow = true;
    wg.add(board);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.07, 0.3), goldMat);
    topBar.position.y = 0.42 + height + 0.035;
    wg.add(topBar);

    return wg;
  }

  // =========================================================================
  // ZONE 1: THE PRESENT
  // =========================================================================
  {
    const g = new THREE.Group();
    g.position.set(-14, 0, 4);
    g.rotation.y = 0.22;

    const tex = makeMuseumTexture(
      'ZONE 01 · THE PRESENT',
      'Modern Healthcare Crisis',
      [
        '• Late Diagnosis: ~50% of cancers caught late (WHO)',
        '• Limited Options: Severe systemic side effects',
        '• Fragmented Care: Disconnected clinics & tests',
        '• Organ Damage: Irreversible degeneration',
        '• Inequality: Care depends on wealth & location'
      ],
      '#b68d4c',
      maxAniso
    );
    g.add(buildExhibitionWall(6.8, 4.1, tex, 0xb68d4c));
    scene.add(g);
    colliders.push({ type: 'box', x: -14, z: 4, hw: 3.8, hd: 0.9, rotY: 0.22 });
  }

  // =========================================================================
  // ZONE 2: FUTURE OF MEDICINE (Real Heart, Real Brain, 3D DNA in Glass Vitrines)
  // =========================================================================
  let heartShowcase = null;
  let brainShowcase = null;
  let dnaShowcase = null;

  {
    const g = new THREE.Group();
    g.position.set(-8, 0, -13);

    const headerTex = makeMuseumTexture(
      'ZONE 02 · THE FUTURE OF MEDICINE',
      'Six Converging Technologies',
      [
        '1. Advanced Medical Imaging  ·  4. Gene Therapy',
        '2. Artificial Intelligence   ·  5. Regenerative Medicine',
        '3. Nanomedicine              ·  6. Real-Time Biosensors'
      ],
      '#0284c7',
      maxAniso
    );
    const backWall = buildExhibitionWall(7.2, 3.6, headerTex, 0x0284c7);
    backWall.position.set(0, 0, -2.1);
    g.add(backWall);
    colliders.push({ type: 'box', x: -8, z: -15.1, hw: 3.9, hd: 0.75, rotY: 0 });

    const pedGeo = new THREE.CylinderGeometry(0.82, 0.94, 1.05, 36);
    const trimGeo = new THREE.TorusGeometry(0.83, 0.03, 12, 48);
    const vitrineGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.16,
      roughness: 0.06,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    [-2.4, 0, 2.4].forEach((px) => {
      const vg = new THREE.Group();
      vg.position.set(px, 0, 0.3);
      addContactShadow(vg, 1.15, 1.15, 0.35);

      const ped = new THREE.Mesh(pedGeo, ceramicWhiteMat);
      ped.position.y = 0.525;
      ped.castShadow = true;
      ped.receiveShadow = true;
      vg.add(ped);

      const trim = new THREE.Mesh(trimGeo, goldMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.y = 1.05;
      vg.add(trim);

      const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.32, 1.22), vitrineGlassMat);
      glassBox.position.y = 1.71;
      vg.add(glassBox);

      const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.05, 1.26), goldMat);
      topCap.position.y = 2.38;
      vg.add(topCap);

      g.add(vg);
      colliders.push({ type: 'circle', x: -8 + px, z: -13 + 0.3, r: 1.08 });
    });

    dnaShowcase = createDNAHelix(goldMat, 1.05, 0.23, 12);
    dnaShowcase.position.set(0, 1.68, 0.3);
    g.add(dnaShowcase);

    gltfLoader.load('assets/models/heart.glb', (gltf) => {
      heartShowcase = normalizeModel(gltf.scene, 0.92);
      heartShowcase.position.set(-2.4, 1.1, 0.3);
      g.add(heartShowcase);
    });

    gltfLoader.load('assets/models/brain.glb', (gltf) => {
      brainShowcase = normalizeModel(gltf.scene, 0.84);
      brainShowcase.position.set(2.4, 1.14, 0.3);
      g.add(brainShowcase);
    });

    scene.add(g);
  }

  // =========================================================================
  // ZONE 3: CENTREPIECE MEDPOD 2050 (Zero-Clipping Mechanical Redesign)
  // =========================================================================
  let canopyGroup, imagingPart, aiPart, nanoPart, genePart, regenPart, biosensorPart;
  let scanPlane, regenBeam, anomalyMarker, anomalyRing;
  const nanoSwarm = [];
  const pinElements = [];

  {
    const medpodGroup = new THREE.Group();
    addContactShadow(medpodGroup, 4.9, 4.9, 0.42);

    // Two-tier beveled Dais (exact top y = 0.32)
    const daisLower = new THREE.Mesh(new THREE.CylinderGeometry(4.38, 4.55, 0.16, 72), ceramicWhiteMat);
    daisLower.position.y = 0.08;
    daisLower.receiveShadow = true;
    medpodGroup.add(daisLower);

    const daisUpper = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.24, 0.16, 72), ceramicWhiteMat);
    daisUpper.position.y = 0.24;
    daisUpper.receiveShadow = true;
    medpodGroup.add(daisUpper);

    const daisTrim = new THREE.Mesh(new THREE.TorusGeometry(4.12, 0.04, 16, 72), goldMat);
    daisTrim.rotation.x = Math.PI / 2;
    daisTrim.position.y = 0.322;
    medpodGroup.add(daisTrim);

    const daisGlow = new THREE.Mesh(
      new THREE.TorusGeometry(4.4, 0.025, 10, 72),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 1.2 })
    );
    daisGlow.rotation.x = Math.PI / 2;
    daisGlow.position.y = 0.03;
    medpodGroup.add(daisGlow);

    // 1. Biosensor Bed & Sculpted Ceramic Chassis (resting flush on y=0.32 via cradles)
    biosensorPart = new THREE.Group();
    [-1.05, 1.05].forEach((cx) => {
      const cradle = new THREE.Mesh(new RoundedBoxGeometry(0.68, 0.26, 1.18, 3, 0.04), matteWhiteMat);
      cradle.position.set(cx, 0.45, 0);
      cradle.castShadow = true;
      cradle.receiveShadow = true;
      biosensorPart.add(cradle);
    });

    const hull = new THREE.Mesh(new RoundedBoxGeometry(3.4, 0.36, 1.56, 4, 0.09), ceramicWhiteMat);
    hull.position.set(0, 0.74, 0);
    hull.castShadow = true;
    hull.receiveShadow = true;
    biosensorPart.add(hull);

    // Side recessed cyan biosensor strips (zero z-fighting)
    [-0.79, 0.79].forEach((sz) => {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(3.0, 0.045, 0.02),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 1.1 })
      );
      strip.position.set(0, 0.74, sz);
      biosensorPart.add(strip);
    });

    const bedPad = new THREE.Mesh(
      new RoundedBoxGeometry(2.75, 0.1, 1.12, 3, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48 })
    );
    bedPad.position.set(0, 0.97, 0);
    bedPad.receiveShadow = true;
    biosensorPart.add(bedPad);

    const headrest = new THREE.Mesh(
      new RoundedBoxGeometry(0.36, 0.06, 0.56, 2, 0.02),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 })
    );
    headrest.position.set(-1.05, 1.04, 0);
    biosensorPart.add(headrest);

    medpodGroup.add(biosensorPart);

    // 2. Real 3D Human Body Lying Supine (head at -X, feet at +X, face & chest UP +Y)
    gltfLoader.load('assets/models/body.glb', (gltf) => {
      const body = gltf.scene;
      body.rotation.order = 'XYZ';
      body.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
      body.updateMatrixWorld(true);

      const rotatedBox = new THREE.Box3().setFromObject(body);
      const rSize = new THREE.Vector3();
      rotatedBox.getSize(rSize);
      const scale = 1.82 / (Math.max(rSize.x, rSize.y, rSize.z) || 1);
      body.scale.multiplyScalar(scale);
      body.updateMatrixWorld(true);

      const finalBox = new THREE.Box3().setFromObject(body);
      const center = new THREE.Vector3();
      finalBox.getCenter(center);

      const patientPivot = new THREE.Group();
      body.position.set(-center.x, -finalBox.min.y, -center.z);
      body.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
          if (c.material) {
            c.material = c.material.clone();
            c.material.roughness = 0.36;
          }
        }
      });
      patientPivot.add(body);
      patientPivot.position.set(0, 1.022, 0);
      medpodGroup.add(patientPivot);
    });

    // Target Anomaly / Healing Node over sternum
    anomalyMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 18, 18),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.25,
        transparent: true,
        opacity: 0.9
      })
    );
    anomalyMarker.position.set(-0.26, 1.34, 0.0);
    medpodGroup.add(anomalyMarker);

    anomalyRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.012, 8, 32),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.1 })
    );
    anomalyRing.rotation.x = Math.PI / 2;
    anomalyRing.position.set(-0.26, 1.34, 0.0);
    medpodGroup.add(anomalyRing);

    // 3. Optical Glass Curved Canopy with End Caps & Rear Hinge Brackets
    const canopyMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff2ff,
      transparent: true,
      opacity: 0.28,
      roughness: 0.07,
      metalness: 0.12,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    canopyGroup = new THREE.Group();
    canopyGroup.position.set(0, 0.94, -0.78); // Rear hinge pivot

    const glassMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.78, 2.95, 36, 1, true, 0, Math.PI),
      canopyMat
    );
    glassMesh.rotation.z = Math.PI / 2;
    glassMesh.position.set(0, 0, 0.78);
    canopyGroup.add(glassMesh);

    [-1.475, 1.475].forEach((capX) => {
      const endCap = new THREE.Mesh(new THREE.CircleGeometry(0.78, 32, 0, Math.PI), canopyMat);
      endCap.rotation.y = capX < 0 ? -Math.PI / 2 : Math.PI / 2;
      endCap.position.set(capX, 0, 0.78);
      canopyGroup.add(endCap);
    });

    [-1.475, 0, 1.475].forEach((rx) => {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.024, 12, 36, Math.PI), goldMat);
      rib.rotation.y = Math.PI / 2;
      rib.position.set(rx, 0, 0.78);
      canopyGroup.add(rib);
    });

    // Rear hinge knuckles
    [-0.95, 0.95].forEach((hx) => {
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 12), goldMat);
      hinge.rotation.z = Math.PI / 2;
      hinge.position.set(hx, 0, 0);
      canopyGroup.add(hinge);
    });
    medpodGroup.add(canopyGroup);

    // 4. Sliding C-Arch Imaging Gantry on Linear Floor Rails (Zero Clipping)
    [-1.12, 1.12].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.08, 0.12), matteWhiteMat);
      rail.position.set(0, 0.36, rz);
      rail.receiveShadow = true;
      medpodGroup.add(rail);

      const railTop = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.02, 0.06), goldMat);
      railTop.position.set(0, 0.405, rz);
      medpodGroup.add(railTop);
    });

    imagingPart = new THREE.Group();
    const arch = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.062, 16, 48, Math.PI), ceramicWhiteMat);
    arch.rotation.y = Math.PI / 2;
    arch.position.y = 0.96;
    arch.castShadow = true;

    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.02, 12, 48, Math.PI), goldMat);
    archTrim.rotation.y = Math.PI / 2;
    archTrim.position.y = 0.96;

    [-1.12, 1.12].forEach((lz) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.12), ceramicWhiteMat);
      leg.position.set(0, 0.68, lz);
      leg.castShadow = true;
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.18), goldMat);
      bogie.position.set(0, 0.41, lz);
      imagingPart.add(leg, bogie);
    });

    // Upper semi-circular laser scan sheet (never enters hull or dais)
    scanPlane = new THREE.Mesh(
      new THREE.CircleGeometry(1.04, 36, 0, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
    );
    scanPlane.rotation.y = Math.PI / 2;
    scanPlane.position.y = 0.96;
    imagingPart.add(arch, archTrim, scanPlane);
    medpodGroup.add(imagingPart);

    // 5. Medical AI Core Tower + Floor Conduit
    aiPart = new THREE.Group();
    aiPart.position.set(-2.55, 0.32, 0);
    const aiBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.65, 28), ceramicWhiteMat);
    aiBase.position.y = 0.825;
    aiBase.castShadow = true;
    const aiGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.72, 24),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.25, roughness: 0.08, depthWrite: false })
    );
    aiGlass.position.y = 2.01;
    const aiCap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24), goldMat);
    aiCap.position.y = 2.4;

    const aiCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0ea5e9, emissiveIntensity: 1.25, metalness: 0.5, roughness: 0.12 })
    );
    aiCore.position.y = 2.01;
    aiCore.name = 'aiCore';
    aiPart.add(aiBase, aiGlass, aiCap, aiCore);
    medpodGroup.add(aiPart);

    const conduit = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.22), goldMat);
    conduit.position.set(-2.05, 0.35, 0);
    medpodGroup.add(conduit);

    // 6. Nanomedicine Delivery Swarm
    nanoPart = new THREE.Group();
    for (let i = 0; i < 24; i++) {
      const p = new THREE.Mesh(
        new THREE.SphereGeometry(0.028, 10, 10),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xc9a96e : 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85 })
      );
      nanoSwarm.push({ mesh: p, angle: (i / 24) * Math.PI * 2, radius: 0.3 + (i % 3) * 0.13, yOff: ((i % 5) - 2) * 0.06 });
      nanoPart.add(p);
    }
    medpodGroup.add(nanoPart);

    // 7. Gene Therapy Bio-Cartridge Bay (clear of rails at x=1.85, z=1.95)
    genePart = new THREE.Group();
    genePart.position.set(1.85, 0.32, 1.95);
    const genePed = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.78, 24), ceramicWhiteMat);
    genePed.position.y = 0.39;
    genePed.castShadow = true;
    const geneTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.86, 24),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.24, roughness: 0.06, depthWrite: false })
    );
    geneTube.position.y = 1.21;
    const geneCap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.07, 24), goldMat);
    geneCap.position.y = 1.66;
    const dna = createDNAHelix(goldMat, 0.68, 0.13, 10);
    dna.position.y = 1.21;
    dna.name = 'geneDNA';
    genePart.add(genePed, geneTube, geneCap, dna);
    medpodGroup.add(genePart);

    // 8. Regenerative Medicine Emitter Arm (behind rear rail at z=-2.05, reaching above arch)
    regenPart = new THREE.Group();
    regenPart.position.set(-0.26, 0.32, -2.05);
    const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.35, 20), goldMat);
    armBase.position.y = 0.175;
    const armColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 2.15, 16), ceramicWhiteMat);
    armColumn.position.y = 1.42;
    armColumn.castShadow = true;
    const armElbow = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), goldMat);
    armElbow.position.y = 2.48;
    const armBoom = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 2.05), ceramicWhiteMat);
    armBoom.position.set(0, 2.48, 1.025);
    armBoom.castShadow = true;
    const emitterHead = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.18, 20), goldMat);
    emitterHead.position.set(0, 2.36, 2.05);

    regenBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 1.24, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
    );
    // Emitter lens at y=2.27 (world 2.59), anomaly at world y=1.34 => beam spans 1.34..2.58
    regenBeam.position.set(0, 1.65, 2.05);
    regenPart.add(armBase, armColumn, armElbow, armBoom, emitterHead, regenBeam);
    medpodGroup.add(regenPart);

    scene.add(medpodGroup);
    colliders.push({ type: 'circle', x: 0, z: 0, r: 4.65 });
  }

  // Create Floating HTML Pins
  const labelsLayer = document.getElementById('labels-layer');
  SUBSYSTEMS.forEach((s, i) => {
    const el = document.createElement('button');
    el.className = 'pin-3d';
    el.innerHTML = `<span class="pin-num">${i + 1}</span><span class="pin-label">${s.short}</span>`;
    labelsLayer.appendChild(el);
    pinElements.push(el);
  });

  // =========================================================================
  // ZONE 4: ETHICAL DEBATE & 3D POLL PODIUM
  // =========================================================================
  let pollBars3D = [];
  const pollTargetHeights = [1.0, 1.0, 1.0];

  {
    const g = new THREE.Group();
    g.position.set(14, 0, 4);
    g.rotation.y = -0.22;

    const tex = makeMuseumTexture(
      'ZONE 04 · THE ETHICAL DEBATE',
      'The MEDPOD Decision',
      [
        'Would you trust an autonomous medical machine?',
        'A · Yes, trust its AI and technology',
        'B · Yes, only with human doctor supervision',
        'C · No, rely on traditional professionals'
      ],
      '#b68d4c',
      maxAniso
    );
    const wall = buildExhibitionWall(6.8, 3.8, tex, 0xb68d4c);
    wall.position.set(0, 0, -2.2);
    g.add(wall);

    const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.25, 0.34, 48), ceramicWhiteMat);
    podium.position.set(0, 0.17, 0.9);
    podium.receiveShadow = true;
    g.add(podium);
    addContactShadow(g, 2.4, 2.4, 0.32);

    const podiumTrim = new THREE.Mesh(new THREE.TorusGeometry(2.06, 0.03, 12, 48), goldMat);
    podiumTrim.rotation.x = Math.PI / 2;
    podiumTrim.position.set(0, 0.34, 0.9);
    g.add(podiumTrim);

    const barColors = [0x0284c7, 0xc9a96e, 0xbe123c];
    pollBars3D = barColors.map((col, i) => {
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 1.0, 0.62),
        new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.45, roughness: 0.18, clearcoat: 0.85 })
      );
      bar.position.set(-0.98 + i * 0.98, 0.84, 0.9);
      bar.castShadow = true;
      g.add(bar);
      return bar;
    });

    scene.add(g);
    colliders.push({ type: 'circle', x: 14, z: 4, r: 3.4 });
  }

  function update3DPollBars(pollState) {
    const maxV = Math.max(...pollState.decisionVotes, 1);
    pollTargetHeights.forEach((_, i) => {
      pollTargetHeights[i] = 0.45 + (pollState.decisionVotes[i] / maxV) * 2.35;
    });
  }

  // =========================================================================
  // ZONE 5: 2025-2050 MEDICAL ROADMAP (Zero Slab-Cutting Rings)
  // =========================================================================
  const roadmapOrbs = [];
  const roadmapHalos = [];

  {
    const g = new THREE.Group();
    g.position.set(0, 0, 16.5);
    g.rotation.y = Math.PI;
    addContactShadow(g, 5.2, 1.4, 0.36);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.38, 1.8), ceramicWhiteMat);
    plinth.position.y = 0.19;
    plinth.receiveShadow = true;
    g.add(plinth);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.05, 0.08), goldMat);
    rail.position.set(0, 0.405, 0.58);
    g.add(rail);

    const years = [
      { yr: '2025', title: 'Clinical AI & CRISPR', l1: '• First CRISPR approvals', l2: '• AI radiology triage', accent: '#0284c7' },
      { yr: '2032', title: 'Smart LNPs & Omics', l1: '• Liquid biopsy cancer scan', l2: '• Organ-targeted LNPs', accent: '#b68d4c' },
      { yr: '2040', title: 'Autonomous Scan Bays', l1: '• 60s whole-body imaging', l2: '• Stem-cell heart scaffolds', accent: '#059669' },
      { yr: '2050', title: 'MEDPOD Universal', l1: '• Unified 5-stage chamber', l2: '• Rural modular clinics', accent: '#d97706' }
    ];

    years.forEach((item, i) => {
      const x = -3.0 + i * 2.0;
      const tex = makeMuseumTexture(`MILESTONE 0${i + 1}`, `${item.yr} · ${item.title}`, [item.l1, item.l2], item.accent, maxAniso);
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(1.65, 2.25, 0.16),
        [ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.28 }), matteWhiteMat]
      );
      slab.position.set(x, 1.505, 0); // Flush on plinth top y=0.38
      slab.castShadow = true;
      g.add(slab);

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 20, 20),
        new THREE.MeshStandardMaterial({ color: item.accent, emissive: item.accent, emissiveIntensity: 0.85, metalness: 0.3, roughness: 0.2 })
      );
      orb.position.set(x, 2.95, 0);
      g.add(orb);
      roadmapOrbs.push(orb);

      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.02, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0xc9a96e, emissive: 0xc9a96e, emissiveIntensity: 0.45 })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.set(x, 2.95, 0);
      g.add(halo);
      roadmapHalos.push(halo);
    });

    scene.add(g);
    colliders.push({ type: 'box', x: 0, z: 16.5, hw: 4.6, hd: 1.15, rotY: 0 });
  }

  function updateRoadmap3D(selectedMilestone) {
    roadmapOrbs.forEach((orb, i) => {
      const active = i === selectedMilestone;
      orb.scale.setScalar(active ? 1.4 : 0.9);
      orb.material.emissiveIntensity = active ? 1.75 : 0.45;
    });
    roadmapHalos.forEach((halo, i) => {
      halo.scale.setScalar(i === selectedMilestone ? 1.35 : 0.9);
      halo.material.emissiveIntensity = i === selectedMilestone ? 1.4 : 0.2;
    });
  }

  // =========================================================================
  // ZONE 6: 3D BIOPRINTING & NANO-LAB (True XY Gantry + Holo Emitter)
  // =========================================================================
  let bioprinterBridge = null;
  let bioprinterHead = null;
  let bioLaser = null;
  let bioScaffold = null;
  let lnpModel = null;

  {
    const g = new THREE.Group();
    g.position.set(8.5, 0, -13);

    const wallTex = makeMuseumTexture(
      'ZONE 06 · BIOPRINTING & NANO-LAB',
      'Cellular Fabrication',
      [
        '• Left: Laser-Assisted 3D Vascular Bioprinter',
        '• Right: Lipid Nanoparticle (LNP) Gene Carrier',
        '• Zero-rejection scaffolds from patient iPSCs'
      ],
      '#059669',
      maxAniso
    );
    const backWall = buildExhibitionWall(6.6, 3.4, wallTex, 0x059669);
    backWall.position.set(0, 0, -2.0);
    g.add(backWall);
    colliders.push({ type: 'box', x: 8.5, z: -15.0, hw: 3.6, hd: 0.75, rotY: 0 });

    [-1.75, 1.75].forEach((bx) => {
      const benchGroup = new THREE.Group();
      benchGroup.position.set(bx, 0, 0.3);
      addContactShadow(benchGroup, 1.35, 1.0, 0.35);

      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 1.5), ceramicWhiteMat);
      bench.position.y = 0.5;
      bench.castShadow = true;
      bench.receiveShadow = true;
      benchGroup.add(bench);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.05, 1.54), goldMat);
      trim.position.y = 1.0;
      benchGroup.add(trim);

      g.add(benchGroup);
      colliders.push({ type: 'box', x: 8.5 + bx, z: -13 + 0.3, hw: 1.25, hd: 0.9, rotY: 0 });
    });

    // Left Bench: True XY Cartesian Bioprinter Gantry
    const glassCase = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 1.36, 1.12),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.18, roughness: 0.08, depthWrite: false })
    );
    glassCase.position.set(-1.75, 1.705, 0.3);
    g.add(glassCase);

    [-2.42, -1.08].forEach((px) => {
      [-0.12, 0.72].forEach((pz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.28, 12), goldMat);
        post.position.set(px, 1.665, pz);
        g.add(post);
      });
      // Front-to-back Y-rail
      const yRail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.88), goldMat);
      yRail.position.set(px, 2.28, 0.3);
      g.add(yRail);
    });

    bioprinterBridge = new THREE.Group();
    bioprinterBridge.position.set(-1.75, 2.28, 0.3);
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.055, 0.075), goldMat);
    bioprinterBridge.add(crossBar);

    bioprinterHead = new THREE.Group();
    bioprinterHead.position.set(0, -0.1, 0);
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.12), ceramicWhiteMat);
    carriage.position.y = 0.08;
    const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 16), goldMat);
    nozzle.rotation.x = Math.PI;
    nozzle.position.y = -0.06;
    bioLaser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.011, 0.72, 8),
      new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.82 })
    );
    bioLaser.position.y = -0.5;
    bioprinterHead.add(carriage, nozzle, bioLaser);
    bioprinterBridge.add(bioprinterHead);
    g.add(bioprinterBridge);

    // Flush petri build plate under scaffold
    const petriPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 0.06, 32), matteWhiteMat);
    petriPlate.position.set(-1.75, 1.055, 0.3);
    g.add(petriPlate);

    bioScaffold = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.22, 0.065, 72, 12),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.6, roughness: 0.22 })
    );
    bioScaffold.position.set(-1.75, 1.32, 0.3);
    g.add(bioScaffold);

    // Right Bench: Holo-Emitter Pedestal + LNP Molecular Model
    const holoBase = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.14, 32), ceramicWhiteMat);
    holoBase.position.set(1.75, 1.095, 0.3);
    g.add(holoBase);

    const holoRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.022, 10, 36),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 1.25 })
    );
    holoRing.rotation.x = Math.PI / 2;
    holoRing.position.set(1.75, 1.17, 0.3);
    g.add(holoRing);

    const holoCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.54, 0.62, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false })
    );
    holoCone.rotation.x = Math.PI;
    holoCone.position.set(1.75, 1.48, 0.3);
    g.add(holoCone);

    lnpModel = new THREE.Group();
    lnpModel.position.set(1.75, 1.85, 0.3);
    const coreRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.03, 12, 36),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.8 })
    );
    const coreRing2 = coreRing1.clone();
    coreRing2.rotation.x = Math.PI / 2;
    lnpModel.add(coreRing1, coreRing2);

    const lipidGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 36; i++) {
      const y = 1 - (i / 35) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const sp = new THREE.Mesh(
        lipidGeo,
        i % 3 === 0 ? goldMat : new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.45, roughness: 0.2 })
      );
      sp.position.set(Math.cos(theta) * r * 0.52, y * 0.52, Math.sin(theta) * r * 0.52);
      lnpModel.add(sp);
    }
    g.add(lnpModel);

    scene.add(g);
  }

  // =========================================================================
  // ZONE 7: GLOBAL ACCESS HOLO-GLOBE
  // =========================================================================
  let holoGlobe = null;
  const globeNodes = [];

  {
    const g = new THREE.Group();
    g.position.set(14.5, 0, -5.5);
    g.rotation.y = -Math.PI / 2.3;

    const wallTex = makeMuseumTexture(
      'ZONE 07 · GLOBAL ACCESS NETWORK',
      'Universal Healthcare 2050',
      [
        '• Modular pods for rural & underserved clinics',
        '• Rapid airlift disaster-response chambers',
        '• Networked hospital precision hubs'
      ],
      '#0284c7',
      maxAniso
    );
    const wall = buildExhibitionWall(6.4, 3.5, wallTex, 0x0284c7);
    wall.position.set(0, 0, -2.1);
    g.add(wall);

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.9, 40), ceramicWhiteMat);
    ped.position.set(0, 0.45, 0.4);
    ped.castShadow = true;
    ped.receiveShadow = true;
    g.add(ped);
    addContactShadow(g, 1.85, 1.85, 0.34);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.035, 12, 48), goldMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.set(0, 0.91, 0.4);
    g.add(trim);

    holoGlobe = new THREE.Group();
    holoGlobe.position.set(0, 2.05, 0.4);

    const innerSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.88, 28, 28),
      new THREE.MeshPhysicalMaterial({ color: 0x0284c7, transparent: true, opacity: 0.32, roughness: 0.15, metalness: 0.2, depthWrite: false })
    );
    const wireSphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.92, 2),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.48 })
    );
    const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.022, 10, 48), goldMat);
    orbitRing.rotation.x = Math.PI / 2.5;
    holoGlobe.add(innerSphere, wireSphere, orbitRing);

    const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < 14; i++) {
      const y = 1 - (i / 13) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const node = new THREE.Mesh(
        nodeGeo,
        new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.25 })
      );
      node.position.set(Math.cos(theta) * r * 0.93, y * 0.93, Math.sin(theta) * r * 0.93);
      holoGlobe.add(node);
      globeNodes.push(node);
    }

    g.add(holoGlobe);
    scene.add(g);
    colliders.push({ type: 'circle', x: 14.5, z: -5.5, r: 3.1 });
  }

  function updateGlobe3D(networkMode) {
    const col = networkMode === 'rural' ? 0x10b981 : networkMode === 'disaster' ? 0xf59e0b : 0x0284c7;
    globeNodes.forEach((n) => {
      n.material.color.setHex(col);
      n.material.emissive.setHex(col);
    });
  }

  // =========================================================================
  // ZONE 8: PATIENT CASE SIMULATOR
  // =========================================================================
  let caseBars3D = [];
  const caseTargetHeights = [1.5, 1.5, 1.5];
  let caseTargetOrb = null;
  let caseScanRing = null;

  {
    const g = new THREE.Group();
    g.position.set(-14.5, 0, -5.5);
    g.rotation.y = Math.PI / 2.3;

    const wallTex = makeMuseumTexture(
      'ZONE 08 · PATIENT CASE SIMULATOR',
      'Clinical Triage & Validation',
      [
        '• Case A: Early Pancreatic Lesion (LNP)',
        '• Case B: Post-Infarction Heart (Scaffold)',
        '• Case C: Beta-Thalassemia (CRISPR Edit)'
      ],
      '#d97706',
      maxAniso
    );
    const wall = buildExhibitionWall(6.4, 3.5, wallTex, 0xd97706);
    wall.position.set(0, 0, -2.1);
    g.add(wall);

    const consoleBase = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.85, 1.5, 3, 0.05), ceramicWhiteMat);
    consoleBase.position.set(0, 0.425, 0.4);
    consoleBase.castShadow = true;
    consoleBase.receiveShadow = true;
    g.add(consoleBase);
    addContactShadow(g, 2.5, 1.1, 0.34);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.05, 1.54), goldMat);
    trim.position.set(0, 0.86, 0.4);
    g.add(trim);

    const barColors = [0x0284c7, 0xc9a96e, 0x10b981];
    caseBars3D = barColors.map((col, i) => {
      const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.06, 20), goldMat);
      socket.position.set(-1.3 + i * 0.65, 0.91, 0.4);
      g.add(socket);

      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 1.0, 0.42),
        new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.38, roughness: 0.18, clearcoat: 0.8 })
      );
      bar.position.set(-1.3 + i * 0.65, 1.4, 0.4);
      bar.castShadow = true;
      g.add(bar);
      return bar;
    });

    const holoEmit = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.08, 28), goldMat);
    holoEmit.position.set(1.25, 0.92, 0.4);
    g.add(holoEmit);

    caseTargetOrb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.36, 1),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.9, wireframe: true })
    );
    caseTargetOrb.position.set(1.25, 1.65, 0.4);
    g.add(caseTargetOrb);

    caseScanRing = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.025, 10, 36), goldMat);
    caseScanRing.rotation.x = Math.PI / 2;
    caseScanRing.position.set(1.25, 1.65, 0.4);
    g.add(caseScanRing);

    scene.add(g);
    colliders.push({ type: 'circle', x: -14.5, z: -5.5, r: 3.1 });
  }

  function updateCaseSimulator3D(patientCase, selectedCaseIdx) {
    const vals = [patientCase.confidence, patientCase.precision, patientCase.recovery];
    caseTargetHeights.forEach((_, i) => {
      caseTargetHeights[i] = 0.42 + vals[i] * 1.42;
    });
    if (caseTargetOrb) {
      const hex = selectedCaseIdx === 0 ? 0x0284c7 : selectedCaseIdx === 1 ? 0x10b981 : 0xf59e0b;
      caseTargetOrb.material.color.setHex(hex);
      caseTargetOrb.material.emissive.setHex(hex);
    }
  }

  // =========================================================================
  // LUXURY INTERIOR PROPS (Clear of all cameras & grounded with contact shadows)
  // =========================================================================
  gltfLoader.load('assets/models/potted_plant_01/potted_plant_01_1k.gltf', (gltf) => {
    const template = normalizeModel(gltf.scene, 2.25);
    const coords = [
      [-11.2, 0, 14.5],
      [11.2, 0, 14.5],
      [-17.2, 0, -0.5],
      [17.2, 0, -0.5],
      [-2.3, 0, -17.5],
      [2.3, 0, -17.5]
    ];
    coords.forEach(([x, y, z]) => {
      const clone = template.clone();
      clone.position.set(x, y, z);
      addContactShadow(clone, 0.62, 0.62, 0.35);
      scene.add(clone);
      colliders.push({ type: 'circle', x, z, r: 0.65 });
    });
  });

  gltfLoader.load('assets/models/sofa_03/sofa_03_1k.gltf', (gltf) => {
    const template = normalizeModel(gltf.scene, 2.75);
    const placements = [
      { x: -5.8, z: 8.8, rotY: Math.PI * 0.82 },
      { x: 5.8, z: 8.8, rotY: -Math.PI * 0.82 }
    ];
    placements.forEach(({ x, z, rotY }) => {
      const s = template.clone();
      s.position.set(x, 0, z);
      s.rotation.y = rotY;
      addContactShadow(s, 1.5, 0.72, 0.35);
      scene.add(s);
      colliders.push({ type: 'circle', x, z, r: 1.45 });
    });
  });

  // =========================================================================
  // PER-FRAME ANIMATION UPDATE FOR ALL ZONES
  // =========================================================================
  function updateZones(t, state) {
    const { activeStage, selectedSubsystem, canopyOpen, isExploded, bioprinterRunning } = state;

    if (dnaShowcase) dnaShowcase.rotation.y = t * 0.55;
    if (heartShowcase) {
      heartShowcase.rotation.y = t * 0.38;
      const beat = 1 + Math.pow(Math.max(0, Math.sin(t * 3.6)), 6) * 0.045;
      heartShowcase.scale.setScalar(beat);
    }
    if (brainShowcase) brainShowcase.rotation.y = -t * 0.32;

    if (canopyGroup) {
      const targetRotX = canopyOpen ? -0.82 : 0.0;
      const targetY = isExploded ? 1.68 : 0.94;
      canopyGroup.rotation.x += (targetRotX - canopyGroup.rotation.x) * 0.08;
      canopyGroup.position.y += (targetY - canopyGroup.position.y) * 0.08;
    }

    if (imagingPart) {
      const targetX = canopyOpen ? 1.58 : Math.sin(t * (activeStage === 0 ? 1.75 : 0.65)) * 1.28;
      imagingPart.position.x += (targetX - imagingPart.position.x) * 0.09;
      imagingPart.position.y += ((isExploded ? 0.52 : 0) - imagingPart.position.y) * 0.08;
      scanPlane.material.opacity = canopyOpen ? 0.04 : activeStage === 0 ? 0.32 : 0.12;
    }

    if (aiPart) {
      const core = aiPart.getObjectByName('aiCore');
      if (core) {
        core.rotation.y = t * 1.1;
        core.material.emissiveIntensity = activeStage === 1 || selectedSubsystem === 1 ? 1.75 : 0.85;
      }
    }

    if (genePart) {
      const dna = genePart.getObjectByName('geneDNA');
      if (dna) dna.rotation.y = t * 0.8;
    }

    if (nanoSwarm.length) {
      const active = activeStage === 3 || selectedSubsystem === 2;
      nanoSwarm.forEach((n) => {
        n.angle += active ? 0.045 : 0.015;
        n.mesh.position.set(
          -0.26 + Math.cos(n.angle) * n.radius,
          1.34 + n.yOff + Math.sin(n.angle * 2) * 0.07,
          Math.sin(n.angle) * n.radius
        );
        n.mesh.visible = active || isExploded;
      });
    }

    if (regenBeam) {
      regenBeam.material.opacity = activeStage === 3 || selectedSubsystem === 4 ? 0.3 + Math.sin(t * 4) * 0.08 : 0.06;
    }

    if (anomalyMarker && anomalyRing) {
      const col = activeStage === 4 ? 0x10b981 : 0xf59e0b;
      anomalyMarker.material.color.setHex(col);
      anomalyMarker.material.emissive.setHex(col);
      anomalyRing.material.color.setHex(col);
      anomalyRing.material.emissive.setHex(col);
      anomalyRing.scale.setScalar(1 + Math.sin(t * 4) * 0.12);
    }

    // Smooth Poll Bar Animation (Zone 4)
    pollBars3D.forEach((bar, i) => {
      const targetH = pollTargetHeights[i];
      bar.scale.y += (targetH - bar.scale.y) * 0.1;
      bar.position.y = 0.34 + bar.scale.y / 2;
    });

    // Zone 5 Orbs
    roadmapOrbs.forEach((orb, i) => {
      const y = 2.95 + Math.sin(t * 2.0 + i * 0.9) * 0.08;
      orb.position.y = y;
      if (roadmapHalos[i]) {
        roadmapHalos[i].position.y = y;
        roadmapHalos[i].rotation.z = t * 0.6;
      }
    });

    // Zone 6 True XY Bioprinter Gantry
    if (bioprinterBridge && bioprinterHead && bioprinterRunning) {
      bioprinterBridge.position.z = 0.3 + Math.cos(t * 1.4) * 0.24;
      bioprinterHead.position.x = Math.sin(t * 2.2) * 0.38;
    }
    if (bioLaser) {
      bioLaser.visible = bioprinterRunning;
    }
    if (bioScaffold) {
      bioScaffold.rotation.y = t * (bioprinterRunning ? 0.5 : 0.12);
      const pulse = bioprinterRunning ? 1 + Math.sin(t * 3.5) * 0.05 : 1;
      bioScaffold.scale.setScalar(pulse);
    }
    if (lnpModel) {
      lnpModel.rotation.y = t * 0.42;
      lnpModel.rotation.x = Math.sin(t * 0.6) * 0.18;
    }

    // Zone 7 & 8
    if (holoGlobe) holoGlobe.rotation.y = t * 0.28;
    caseBars3D.forEach((bar, i) => {
      const targetH = caseTargetHeights[i];
      bar.scale.y += (targetH - bar.scale.y) * 0.1;
      bar.position.y = 0.94 + bar.scale.y / 2;
    });
    if (caseTargetOrb) {
      caseTargetOrb.rotation.y = t * 0.7;
      caseTargetOrb.rotation.x = t * 0.35;
    }
    if (caseScanRing) {
      caseScanRing.position.y = 1.65 + Math.sin(t * 2.4) * 0.24;
    }
  }

  return {
    colliders,
    pinElements,
    updateZones,
    update3DPollBars,
    updateRoadmap3D,
    updateGlobe3D,
    updateCaseSimulator3D
  };
}
