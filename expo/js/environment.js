import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

export const MOOD_PRESETS = {
  golden: {
    label: 'Golden Hour',
    skyZenith: 0x1e3a6e,
    skyHorizon: 0xf6a96c,
    skyGround: 0x292524,
    sunColor: 0xffcf96,
    sunIntensity: 1.85,
    sunDir: new THREE.Vector3(0.45, 0.34, 0.82).normalize(),
    hemiSky: 0xffe4c4,
    hemiGround: 0x94a3b8,
    hemiIntensity: 0.78,
    fogColor: 0xe2bfa0,
    fogNear: 52,
    fogFar: 240,
    exposure: 1.06,
    bloomStrength: 0.32,
    coveIntensity: 0.85,
    skylineEmissive: 0.65,
    shaftOpacity: 0.13,
    starIntensity: 0.0,
    spotIntensity: 0.55
  },
  day: {
    label: 'Daylight',
    skyZenith: 0x2563eb,
    skyHorizon: 0xdbeafe,
    skyGround: 0x94a3b8,
    sunColor: 0xfffdf6,
    sunIntensity: 2.05,
    sunDir: new THREE.Vector3(0.38, 0.72, 0.58).normalize(),
    hemiSky: 0xffffff,
    hemiGround: 0xcbd5e1,
    hemiIntensity: 0.96,
    fogColor: 0xdbeafe,
    fogNear: 65,
    fogFar: 260,
    exposure: 1.02,
    bloomStrength: 0.22,
    coveIntensity: 0.35,
    skylineEmissive: 0.15,
    shaftOpacity: 0.09,
    starIntensity: 0.0,
    spotIntensity: 0.75
  },
  night: {
    label: 'Night',
    skyZenith: 0x030712,
    skyHorizon: 0x0f172a,
    skyGround: 0x020617,
    sunColor: 0x93c5fd,
    sunIntensity: 0.55,
    sunDir: new THREE.Vector3(-0.4, 0.55, -0.72).normalize(),
    hemiSky: 0x334155,
    hemiGround: 0x0f172a,
    hemiIntensity: 0.45,
    fogColor: 0x0b1324,
    fogNear: 48,
    fogFar: 220,
    exposure: 1.12,
    bloomStrength: 0.44,
    coveIntensity: 1.45,
    skylineEmissive: 1.75,
    shaftOpacity: 0.05,
    starIntensity: 1.0,
    spotIntensity: 1.35
  }
};

function makeWindowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 512);

  const cols = 10;
  const rows = 28;
  const cw = 256 / cols;
  const ch = 512 / rows;

  for (let r = 0; r < rows; r++) {
    const bandLit = Math.sin(r * 0.7) > -0.25;
    for (let c = 0; c < cols; c++) {
      const seed = (r * 37 + c * 17) % 13;
      if (bandLit && seed > 3) {
        ctx.fillStyle = seed % 4 === 0 ? '#bae6fd' : seed % 3 === 0 ? '#fde68a' : '#e0f2fe';
      } else {
        ctx.fillStyle = '#1e293b';
      }
      ctx.fillRect(c * cw + 3, r * ch + 4, cw - 6, ch - 8);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDustTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 250, 235, 1)');
  g.addColorStop(0.35, 'rgba(255, 240, 205, 0.55)');
  g.addColorStop(1, 'rgba(255, 240, 205, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createEnvironment(scene, renderer, materials, marbleTextures) {
  const { goldMat, matteWhiteMat } = materials;
  const { marbleDiff, marbleRough, marbleNorm } = marbleTextures;

  // --- Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight(0xffe4c4, 0x94a3b8, 0.78);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffcf96, 1.85);
  sunLight.position.set(16, 14, 26);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 75;
  const d = 25;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.42);
  fillLight.position.set(-18, 12, -16);
  scene.add(fillLight);

  // Museum Accent Spotlights (especially dramatic in Night mode)
  const centerSpot = new THREE.SpotLight(0xfff7ed, 1.2, 34, Math.PI / 4.5, 0.45, 1.2);
  centerSpot.position.set(0, 14.5, 0);
  centerSpot.target.position.set(0, 0.8, 0);
  scene.add(centerSpot, centerSpot.target);

  // --- Atmospheric Sky Dome Shader ---
  const skyUniforms = {
    uZenith: { value: new THREE.Color(MOOD_PRESETS.golden.skyZenith) },
    uHorizon: { value: new THREE.Color(MOOD_PRESETS.golden.skyHorizon) },
    uGround: { value: new THREE.Color(MOOD_PRESETS.golden.skyGround) },
    uSunDir: { value: MOOD_PRESETS.golden.sunDir.clone() },
    uSunColor: { value: new THREE.Color(MOOD_PRESETS.golden.sunColor) },
    uStarIntensity: { value: 0.0 }
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uStarIntensity;
      varying vec3 vWorldPos;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col;
        if (h >= 0.0) {
          float t = pow(clamp(h, 0.0, 1.0), 0.55);
          col = mix(uHorizon, uZenith, t);
        } else {
          float t = pow(clamp(-h, 0.0, 1.0), 0.6);
          col = mix(uHorizon, uGround, t);
        }

        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 10.0) * 0.42;
        col += uSunColor * pow(sunAmt, 180.0) * 1.4;

        if (uStarIntensity > 0.01 && h > 0.05) {
          float s = hash(floor(dir * 260.0));
          if (s > 0.9965) {
            float twinkle = (s - 0.9965) / 0.0035;
            col += vec3(0.85, 0.92, 1.0) * twinkle * uStarIntensity * smoothstep(0.05, 0.3, h);
          }
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(280, 48, 32), skyMat);
  scene.add(skyDome);

  // --- Reflective Carrara Marble Floor ---
  const reflector = new Reflector(new THREE.CircleGeometry(25.4, 72), {
    clipBias: 0.003,
    textureWidth: 512,
    textureHeight: 512,
    color: 0xcbd5e1
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = -0.014;
  scene.add(reflector);

  const marbleMat = new THREE.MeshStandardMaterial({
    map: marbleDiff,
    roughnessMap: marbleRough,
    normalMap: marbleNorm,
    roughness: 0.15,
    metalness: 0.08,
    transparent: true,
    opacity: 0.84,
    envMapIntensity: 1.15
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(25.45, 72), marbleMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Flush Gold Brass Inlay Rings
  const inlayMat = goldMat.clone();
  inlayMat.polygonOffset = true;
  inlayMat.polygonOffsetFactor = -1;
  [4.42, 11.5, 22.6].forEach((r) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.085, 72), inlayMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.004;
    scene.add(ring);
  });

  // --- Monumental Pavilion Rotunda (24 Columns + Dome + Oculus + Glass Wall) ---
  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.82,
    roughness: 0.28
  });
  const coveMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d6,
    emissive: 0xffd28a,
    emissiveIntensity: 0.85,
    roughness: 0.3
  });

  const colBaseGeo = new THREE.CylinderGeometry(0.56, 0.62, 0.44, 24);
  const colShaftGeo = new THREE.CylinderGeometry(0.4, 0.45, 9.72, 24);
  const colCapGeo = new THREE.CylinderGeometry(0.6, 0.48, 0.44, 24);
  const mullionGeo = new THREE.BoxGeometry(0.11, 10.6, 0.14);

  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const cx = Math.cos(a) * 24.4;
    const cz = Math.sin(a) * 24.4;

    const base = new THREE.Mesh(colBaseGeo, matteWhiteMat);
    base.position.set(cx, 0.22, cz);
    base.receiveShadow = true;
    scene.add(base);

    const shaft = new THREE.Mesh(colShaftGeo, matteWhiteMat);
    shaft.position.set(cx, 5.3, cz);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    scene.add(shaft);

    const cap = new THREE.Mesh(colCapGeo, goldMat);
    cap.position.set(cx, 10.38, cz);
    scene.add(cap);

    // Glass Curtain Wall Vertical Mullion
    const mx = Math.cos(a + Math.PI / 24) * 25.45;
    const mz = Math.sin(a + Math.PI / 24) * 25.45;
    const mullion = new THREE.Mesh(mullionGeo, titaniumMat);
    mullion.position.set(mx, 5.3, mz);
    mullion.rotation.y = -(a + Math.PI / 24);
    scene.add(mullion);
  }

  // Horizontal Curtain Wall Transoms
  [3.5, 7.0, 10.52].forEach((ty) => {
    const transom = new THREE.Mesh(new THREE.TorusGeometry(25.45, 0.06, 10, 96), titaniumMat);
    transom.rotation.x = Math.PI / 2;
    transom.position.y = ty;
    scene.add(transom);
  });

  // Panoramic Floor-to-Ceiling Glass Curtain Wall
  const curtainGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(25.45, 25.45, 10.6, 72, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.13,
      roughness: 0.06,
      metalness: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  curtainGlass.position.y = 5.3;
  curtainGlass.renderOrder = 2;
  scene.add(curtainGlass);

  // Upper Mezzanine Entablature Ring
  const entablature = new THREE.Mesh(
    new THREE.CylinderGeometry(25.7, 25.7, 0.95, 72, 1, true),
    matteWhiteMat
  );
  entablature.position.y = 11.05;
  scene.add(entablature);

  const entablatureSoffit = new THREE.Mesh(new THREE.RingGeometry(22.9, 25.7, 72), matteWhiteMat);
  entablatureSoffit.rotation.x = Math.PI / 2;
  entablatureSoffit.position.y = 10.6;
  scene.add(entablatureSoffit);

  const outerCove = new THREE.Mesh(new THREE.TorusGeometry(23.1, 0.08, 12, 96), coveMat);
  outerCove.rotation.x = Math.PI / 2;
  outerCove.position.y = 10.62;
  scene.add(outerCove);

  // Ribbed Architectural Dome (LatheGeometry from r=25.2,y=11.45 to r=9.2,y=16.8)
  const domePoints = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const r = THREE.MathUtils.lerp(25.2, 9.2, t);
    const y = 11.45 + Math.sin(t * Math.PI * 0.5) * 5.35;
    domePoints.push(new THREE.Vector2(r, y));
  }
  const domeShell = new THREE.Mesh(
    new THREE.LatheGeometry(domePoints, 72),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6, metalness: 0.05, side: THREE.BackSide })
  );
  scene.add(domeShell);

  // 24 Structural Dome Ribs
  const ribCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(24.4, 11.1, 0),
    new THREE.Vector3(18.2, 15.1, 0),
    new THREE.Vector3(9.2, 16.8, 0)
  );
  const ribGeo = new THREE.TubeGeometry(ribCurve, 18, 0.14, 8, false);
  for (let i = 0; i < 24; i++) {
    const rib = new THREE.Mesh(ribGeo, matteWhiteMat);
    rib.rotation.y = (i / 24) * Math.PI * 2;
    scene.add(rib);
  }

  // Skylight Oculus Ring, Radial Mullions & Cove Light
  const oculusGold = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.24, 16, 72), goldMat);
  oculusGold.rotation.x = Math.PI / 2;
  oculusGold.position.y = 16.8;
  scene.add(oculusGold);

  const oculusCove = new THREE.Mesh(new THREE.TorusGeometry(8.95, 0.09, 12, 72), coveMat);
  oculusCove.rotation.x = Math.PI / 2;
  oculusCove.position.y = 16.72;
  scene.add(oculusCove);

  for (let i = 0; i < 12; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.08, 0.1), titaniumMat);
    bar.position.y = 16.82;
    bar.rotation.y = (i / 12) * Math.PI;
    scene.add(bar);
  }

  const oculusGlass = new THREE.Mesh(
    new THREE.CircleGeometry(9.15, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0.18,
      roughness: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  oculusGlass.rotation.x = Math.PI / 2;
  oculusGlass.position.y = 16.85;
  scene.add(oculusGlass);

  // --- Exterior Lakeside Terrace, Lake Geneva & 2050 Skyline ---
  const terrace = new THREE.Mesh(
    new THREE.RingGeometry(25.45, 31.8, 72),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.05 })
  );
  terrace.rotation.x = -Math.PI / 2;
  terrace.position.y = -0.06;
  terrace.receiveShadow = true;
  scene.add(terrace);

  const terraceRail = new THREE.Mesh(
    new THREE.CylinderGeometry(31.6, 31.6, 1.05, 72, 1, true),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.25, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })
  );
  terraceRail.position.y = 0.45;
  scene.add(terraceRail);

  const terraceCap = new THREE.Mesh(new THREE.TorusGeometry(31.6, 0.05, 8, 72), titaniumMat);
  terraceCap.rotation.x = Math.PI / 2;
  terraceCap.position.y = 0.98;
  scene.add(terraceCap);

  // Animated Lake Geneva Water Shader
  const waterUniforms = {
    uTime: { value: 0 },
    uSkyColor: { value: new THREE.Color(MOOD_PRESETS.golden.skyHorizon) },
    uDeepColor: { value: new THREE.Color(0x0f2942) },
    uSunDir: { value: MOOD_PRESETS.golden.sunDir.clone() },
    uSunColor: { value: new THREE.Color(MOOD_PRESETS.golden.sunColor) }
  };
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSkyColor;
      uniform vec3 uDeepColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      varying vec3 vWorldPos;

      void main() {
        vec2 uv = vWorldPos.xz * 0.18;
        float w1 = sin(uv.x * 2.1 + uTime * 1.1) * cos(uv.y * 1.7 - uTime * 0.8);
        float w2 = sin(uv.x * 4.3 - uTime * 1.4 + uv.y * 3.1) * 0.5;
        vec3 norm = normalize(vec3((w1 + w2) * 0.08, 1.0, (w1 - w2) * 0.08));
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, norm), 0.0), 3.0);
        vec3 col = mix(uDeepColor, uSkyColor * 0.85, clamp(fresnel * 0.9 + 0.15, 0.0, 1.0));
        vec3 refl = reflect(-normalize(uSunDir), norm);
        float spec = pow(max(dot(viewDir, refl), 0.0), 72.0);
        col += uSunColor * spec * 1.3;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const lake = new THREE.Mesh(new THREE.RingGeometry(31.5, 260, 72), waterMat);
  lake.rotation.x = -Math.PI / 2;
  lake.position.y = -0.65;
  scene.add(lake);

  // Procedural 2050 Geneva Skyline Towers
  const winTex = makeWindowTexture();
  const skylineMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    map: winTex,
    emissive: 0xffffff,
    emissiveMap: winTex,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    metalness: 0.65
  });

  const towerCount = 46;
  for (let i = 0; i < towerCount; i++) {
    const angle = (i / towerCount) * Math.PI * 2 + ((i % 3) - 1) * 0.04;
    const dist = 62 + (i % 5) * 16;
    const w = 4.2 + (i % 4) * 1.6;
    const h = 16 + ((i * 7) % 34);
    const tower = new THREE.Mesh(
      i % 4 === 0 ? new THREE.CylinderGeometry(w * 0.42, w * 0.58, h, 16) : new THREE.BoxGeometry(w, h, w * 0.9),
      skylineMat
    );
    tower.position.set(Math.cos(angle) * dist, h / 2 - 0.65, Math.sin(angle) * dist);
    tower.rotation.y = -angle;
    scene.add(tower);

    if (i % 3 === 0) {
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.22, 5.5, 8), goldMat);
      spire.position.set(tower.position.x, h + 2.1 - 0.65, tower.position.z);
      scene.add(spire);
    }
  }

  // Distant Alpine Mountain Silhouette Ring
  const mountainMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.95, metalness: 0.0 });
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const dist = 178 + (i % 3) * 14;
    const mh = 18 + ((i * 11) % 24);
    const mw = 26 + (i % 4) * 6;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(mw, mh, 5), mountainMat);
    peak.position.set(Math.cos(a) * dist, mh / 2 - 1.2, Math.sin(a) * dist);
    peak.rotation.y = a;
    scene.add(peak);
  }

  // Animated Autonomous Sky-Shuttles outside glass
  const shuttles = [];
  const shuttleBodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.6, roughness: 0.2 });
  const shuttleGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  for (let i = 0; i < 6; i++) {
    const sg = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 0.55), shuttleBodyMat);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), shuttleGlowMat);
    beacon.position.set(0.8, 0, 0);
    sg.add(hull, beacon);
    scene.add(sg);
    shuttles.push({
      mesh: sg,
      radius: 44 + (i % 3) * 10,
      height: 12 + (i % 4) * 4.5,
      speed: (i % 2 === 0 ? 1 : -1) * (0.09 + i * 0.015),
      phase: (i / 6) * Math.PI * 2
    });
  }

  // --- Volumetric Oculus Sunbeams ---
  const shaftUniforms = {
    uColor: { value: new THREE.Color(MOOD_PRESETS.golden.sunColor) },
    uOpacity: { value: MOOD_PRESETS.golden.shaftOpacity }
  };
  const shaftMat = new THREE.ShaderMaterial({
    uniforms: shaftUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        float fresnel = pow(abs(dot(normalize(vViewPos), vNormalView)), 1.5);
        float vertical = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
        float alpha = fresnel * vertical * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `
  });

  const shafts = [];
  [
    [0, 8.6, 0, 2.2, 6.2, 16.5],
    [-2.5, 8.6, 1.5, 1.4, 4.4, 16.5],
    [2.6, 8.6, -1.4, 1.4, 4.4, 16.5]
  ].forEach(([x, y, z, rTop, rBot, h]) => {
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 28, 1, true), shaftMat);
    cone.position.set(x, y, z);
    cone.rotation.z = 0.08;
    cone.rotation.x = -0.06;
    scene.add(cone);
    shafts.push(cone);
  });

  // --- Floating Sunlit Micro-Dust Motes ---
  const dustCount = 220;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 9.5;
    dustPositions[i * 3] = Math.cos(a) * r;
    dustPositions[i * 3 + 1] = 1.0 + Math.random() * 12.5;
    dustPositions[i * 3 + 2] = Math.sin(a) * r;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.11,
    map: makeDustTexture(),
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  function applyLightingMood(moodKey, bloomPass) {
    const p = MOOD_PRESETS[moodKey] || MOOD_PRESETS.golden;
    document.body.classList.remove('mood-golden', 'mood-day', 'mood-night');
    document.body.classList.add(`mood-${moodKey}`);

    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;

    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;
    sunLight.position.copy(p.sunDir).multiplyScalar(32);

    centerSpot.intensity = p.spotIntensity;
    scene.fog = new THREE.Fog(p.fogColor, p.fogNear, p.fogFar);

    skyUniforms.uZenith.value.setHex(p.skyZenith);
    skyUniforms.uHorizon.value.setHex(p.skyHorizon);
    skyUniforms.uGround.value.setHex(p.skyGround);
    skyUniforms.uSunDir.value.copy(p.sunDir);
    skyUniforms.uSunColor.value.setHex(p.sunColor);
    skyUniforms.uStarIntensity.value = p.starIntensity;

    waterUniforms.uSkyColor.value.setHex(p.skyHorizon);
    waterUniforms.uSunDir.value.copy(p.sunDir);
    waterUniforms.uSunColor.value.setHex(p.sunColor);

    coveMat.emissiveIntensity = p.coveIntensity;
    skylineMat.emissiveIntensity = p.skylineEmissive;
    shaftUniforms.uColor.value.setHex(p.sunColor);
    shaftUniforms.uOpacity.value = p.shaftOpacity;
    dustMat.opacity = moodKey === 'night' ? 0.18 : 0.45;

    renderer.toneMappingExposure = p.exposure;
    if (bloomPass) bloomPass.strength = p.bloomStrength;
  }

  function setUltraReflections(enabled) {
    reflector.visible = enabled;
    if (enabled) {
      marbleMat.transparent = true;
      marbleMat.opacity = 0.84;
    } else {
      marbleMat.transparent = false;
      marbleMat.opacity = 1.0;
    }
    marbleMat.needsUpdate = true;
  }

  function updateEnvironment(t) {
    waterUniforms.uTime.value = t;
    shuttles.forEach((s) => {
      const a = t * s.speed + s.phase;
      s.mesh.position.set(Math.cos(a) * s.radius, s.height + Math.sin(t * 0.8 + s.phase) * 0.8, Math.sin(a) * s.radius);
      s.mesh.rotation.y = -a + (s.speed > 0 ? Math.PI / 2 : -Math.PI / 2);
    });
    const posAttr = dustGeo.attributes.position;
    for (let i = 0; i < dustCount; i++) {
      let y = posAttr.getY(i) + 0.004;
      if (y > 13.5) y = 1.0;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;
  }

  return {
    applyLightingMood,
    setUltraReflections,
    updateEnvironment
  };
}
