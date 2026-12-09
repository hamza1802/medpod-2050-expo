import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { createEnvironment } from './js/environment.js';
import { buildAllZones, SUBSYSTEMS } from './js/zones.js';

// --- Zone & Content Definitions ---
const ZONES = [
  {
    id: 0,
    tag: 'ZONE 01 · THE PRESENT',
    title: 'Modern Healthcare Challenges & Evidence',
    camPos: { x: -12.0, y: 2.35, z: 11.4 },
    lookAt: { x: -13.6, y: 2.1, z: 4.0 },
    mapPos: { x: -14.0, z: 4.0 },
    render: renderZone1
  },
  {
    id: 1,
    tag: 'ZONE 02 · THE FUTURE OF MEDICINE',
    title: 'MEDPOD 2050 & Six Converging Technologies',
    camPos: { x: -6.4, y: 2.55, z: -5.4 },
    lookAt: { x: -8.0, y: 1.75, z: -13.0 },
    mapPos: { x: -8.0, z: -13.0 },
    render: renderZone2
  },
  {
    id: 2,
    tag: 'ZONE 03 · INSIDE MEDPOD 2050',
    title: 'Interactive 3D Prototype & 5-Stage Process',
    camPos: { x: 4.5, y: 2.75, z: 5.2 },
    lookAt: { x: 0.2, y: 1.25, z: 0.0 },
    mapPos: { x: 0.0, z: 0.0 },
    render: renderZone3
  },
  {
    id: 3,
    tag: 'ZONE 04 · THE ETHICAL DEBATE',
    title: 'Benefits, Risks & The MEDPOD Decision',
    camPos: { x: 12.0, y: 2.45, z: 11.4 },
    lookAt: { x: 13.6, y: 1.9, z: 4.0 },
    mapPos: { x: 14.0, z: 4.0 },
    render: renderZone4
  },
  {
    id: 4,
    tag: 'ZONE 05 · MEDICAL ROADMAP',
    title: 'From 2025 Clinics to MEDPOD 2050',
    camPos: { x: 0, y: 2.55, z: 10.2 },
    lookAt: { x: 0, y: 1.7, z: 16.5 },
    mapPos: { x: 0.0, z: 16.5 },
    render: renderZone5
  },
  {
    id: 5,
    tag: 'ZONE 06 · BIOPRINTING & NANO-LAB',
    title: 'Cellular Scaffolds & Lipid Nanocarriers',
    camPos: { x: 6.6, y: 2.5, z: -6.2 },
    lookAt: { x: 8.5, y: 1.65, z: -13.0 },
    mapPos: { x: 8.5, z: -13.0 },
    render: renderZone6
  },
  {
    id: 6,
    tag: 'ZONE 07 · GLOBAL ACCESS NETWORK',
    title: 'Universal Deployment & Modular Clinics',
    camPos: { x: 8.6, y: 2.55, z: -3.2 },
    lookAt: { x: 14.5, y: 1.85, z: -5.5 },
    mapPos: { x: 14.5, z: -5.5 },
    render: renderZone7
  },
  {
    id: 7,
    tag: 'ZONE 08 · PATIENT CASE SIMULATOR',
    title: 'Interactive Clinical Triage & AI Validation',
    camPos: { x: -8.6, y: 2.55, z: -3.2 },
    lookAt: { x: -14.5, y: 1.85, z: -5.5 },
    mapPos: { x: -14.5, z: -5.5 },
    render: renderZone8
  }
];

const OVERVIEW_CAM = {
  camPos: { x: 0, y: 8.6, z: 20.5 },
  lookAt: { x: 0, y: 1.5, z: 0 }
};

const STAGES = [
  {
    name: 'Stage 1 · Patient Entry & Biological Scanning',
    desc: 'The patient enters the chamber. Non-invasive biosensors and the 360° imaging arch examine organs, tissues, blood composition, and biological indicators.'
  },
  {
    name: 'Stage 2 · AI Diagnosis',
    desc: 'The Medical AI Core analyses the multi-layered scan data, identifies anomalies, and evaluates disease severity before symptoms escalate.'
  },
  {
    name: 'Stage 3 · Personalized Treatment Planning',
    desc: 'The system selects tailored interventions based on the patient’s genetics, medical history, and real-time biological condition.'
  },
  {
    name: 'Stage 4 · Medical Intervention',
    desc: 'MEDPOD administers targeted nanomedicine, precision gene therapies, or regenerative cellular repair depending on the diagnosis.'
  },
  {
    name: 'Stage 5 · Recovery & Monitoring',
    desc: 'Continuous biosensors track the body’s response, verify tissue stabilization, and evaluate whether follow-up care is needed.'
  }
];

const ETHICAL_QUESTIONS = [
  {
    q: '1. Who should have access to MEDPOD: everyone or those who can afford it?',
    detail: 'If MEDPOD is patented purely as a luxury private service, it deepens global health inequality. Public-health funding models and tiered licensing would be essential to make it universal.'
  },
  {
    q: '2. Should an AI be allowed to independently decide which treatment a patient receives?',
    detail: 'Autonomous AI reduces human diagnostic delay, but accountability and patient trust strongly favor a "human-in-the-loop" model where doctors validate high-risk decisions.'
  },
  {
    q: '3. How much genetic modification should be considered acceptable?',
    detail: 'Most bioethicists distinguish between somatic therapy (curing a patient’s disease) and germline enhancement (heritable traits), calling for strict international regulation.'
  },
  {
    q: '4. If we can significantly extend human life, what consequences could that have for society?',
    detail: 'Longer healthy lifespans could transform retirement, pensions, housing, and population dynamics—requiring major economic and social adaptation.'
  },
  {
    q: '5. Who is responsible if an autonomous treatment causes permanent damage?',
    detail: 'Liability could fall on the software developer, hardware manufacturer, hospital operator, or supervising clinician—requiring clear legal frameworks before deployment.'
  }
];

const ROADMAP_MILESTONES = [
  {
    year: '2025',
    title: 'Clinical AI & First CRISPR Approvals',
    color: 'sapphire',
    summary: 'AI radiology triage, mRNA lipid nanoparticles, and the first approved CRISPR gene therapies enter hospital use.',
    points: [
      'FDA/EMA approval of Casgevy for sickle-cell & beta-thalassemia',
      'Foundation AI models assist radiologists with early tumour detection',
      'Continuous glucose & cardiac wearables stream live biomarkers'
    ]
  },
  {
    year: '2032',
    title: 'Multi-Omics Biosensors & Smart LNPs',
    color: 'gold',
    summary: 'Non-invasive blood & breath microfluidics detect cancer DNA years before symptoms; targeted LNPs reach specific organs.',
    points: [
      'Liquid biopsy screening becomes routine in annual checkups',
      'Organ-tropic lipid nanoparticles reduce chemotherapy toxicity',
      '3D-bioprinted skin, cartilage, and vascular patches enter clinics'
    ]
  },
  {
    year: '2040',
    title: 'Autonomous Diagnostics & Tissue Scaffolds',
    color: 'emerald',
    summary: 'Integrated diagnostic pods combine photon-counting imaging with real-time AI treatment planning under doctor oversight.',
    points: [
      '60-second whole-body metabolic & structural scan bays',
      'Patient-derived stem-cell scaffolds repair post-infarction heart tissue',
      'Encrypted local medical AI cores protect genomic privacy'
    ]
  },
  {
    year: '2050',
    title: 'Universal MEDPOD 2050 Platform',
    color: 'amber',
    summary: 'All six converging technologies unify inside modular, accessible chambers deployed across hospitals and rural clinics.',
    points: [
      'Single-session scan, diagnosis, targeted delivery, and monitoring',
      'Human-in-the-loop clinician sign-off for high-risk interventions',
      'Modular pod network bridges urban–rural healthcare inequality'
    ]
  }
];

const NETWORK_MODES = {
  rural: {
    label: 'Rural & Underserved Clinics',
    color: 'emerald',
    stat1: ['4.5B', 'Target Population Reached'],
    stat2: ['18 m²', 'Modular Clinic Footprint'],
    desc: 'Solar-assisted modular MEDPOD units bring automated imaging, blood chemistry, and specialist-linked AI triage to remote regions lacking hospitals.'
  },
  disaster: {
    label: 'Rapid Disaster Response',
    color: 'amber',
    stat1: ['< 6 hrs', 'Airlift Deployment Time'],
    stat2: ['24 / 7', 'Autonomous Triage Uptime'],
    desc: 'Containerized emergency pods stabilize trauma, detect internal hemorrhage, and deliver targeted nanotherapeutics in conflict or earthquake zones.'
  },
  hospital: {
    label: 'Hospital Precision Hubs',
    color: 'sapphire',
    stat1: ['98.4%', 'Multi-Modal Scan Sync'],
    stat2: ['10x', 'Faster Oncology Screening'],
    desc: 'Networked pods inside regional hospitals relieve surgical bottlenecks while licensed clinicians validate every high-risk treatment plan.'
  }
};

const PATIENT_CASES = [
  {
    name: 'Case A · Early Pancreatic Lesion',
    badge: 'ONCOLOGY · STAGE I',
    color: 'sapphire',
    confidence: 0.94,
    precision: 0.91,
    recovery: 0.88,
    diagnosis: '1.8 mm micro-lesion flagged via photon-counting CT + circulating tumour DNA biomarker.',
    intervention: 'Targeted LNP payload delivers localized therapy directly to tumour cells, sparing healthy tissue.',
    oversight: 'Human Oncologist Sign-Off: Required before Stage 4 dosing.'
  },
  {
    name: 'Case B · Post-Infarction Heart Tissue',
    badge: 'CARDIOLOGY · REGENERATION',
    color: 'emerald',
    confidence: 0.96,
    precision: 0.89,
    recovery: 0.84,
    diagnosis: 'Left ventricular scar zone mapped via 3D cardiac imaging and real-time troponin sensors.',
    intervention: 'Regenerative emitter deploys vascularized hydrogel scaffold + patient-derived stem cells.',
    oversight: 'Human Cardiologist Sign-Off: Live telemetry monitored during infusion.'
  },
  {
    name: 'Case C · Inherited Beta-Thalassemia',
    badge: 'GENETICS · SOMATIC EDIT',
    color: 'amber',
    confidence: 0.92,
    precision: 0.95,
    recovery: 0.90,
    diagnosis: 'HBB gene mutation confirmed via rapid genomic sequencing inside the local AI Core.',
    intervention: 'CRISPR prime-editing payload corrects hemoglobin synthesis in bone-marrow stem cells.',
    oversight: 'Ethics & Hematologist Board: Somatic-only edit verified & encrypted.'
  }
];

// --- App State ---
let currentZone = 0;
let isFreeRoam = false;
let isFPSMode = false;
let isUltraQuality = true;
let currentMood = 'golden';
let zone3Tab = 'subsystems';
let zone4Tab = 'benefits';
let canopyOpen = false;
let isExploded = false;
let showLabels = true;
let selectedSubsystem = 0;
let activeStage = 0;
let autoPlayStages = false;
let stageTimer = null;
let selectedMilestone = 0;
let bioprinterRunning = true;
let selectedLabTab = 'bioprinter';
let networkMode = 'rural';
let selectedCaseIdx = 0;

const DEFAULT_POLL = {
  decisionVotes: [9, 16, 3],
  decisionLabels: [
    'A. Yes, I would trust its AI and technology.',
    'B. Yes, but only with human medical supervision.',
    'C. No, I would rather rely on traditional medical professionals.'
  ],
  geneVotes: [11, 14, 3],
  geneLabels: [
    'Yes — If it could cure a life-threatening genetic disease.',
    'Only with strict doctor oversight & safety trials.',
    'No — Genetic modification carries too many unknowns.'
  ],
  reasons: [
    '"AI speed + human doctor supervision gives the safest balance."',
    '"Access must be public so MEDPOD does not repeat Elysium’s inequality."'
  ]
};

let pollState = loadPollState();
function loadPollState() {
  try {
    const raw = localStorage.getItem('medpod_2050_poll_v2');
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return JSON.parse(JSON.stringify(DEFAULT_POLL));
}

// --- Web Audio Ambient Soundscape (Optional) ---
let audioCtx = null;
let audioEnabled = false;
let ambientGain = null;

function toggleAudio() {
  audioEnabled = !audioEnabled;
  const btn = document.getElementById('btn-audio');
  btn.textContent = audioEnabled ? 'Sound: On' : 'Sound: Off';
  btn.classList.toggle('active', audioEnabled);

  if (audioEnabled) {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      ambientGain = audioCtx.createGain();
      ambientGain.gain.value = 0.04;
      ambientGain.connect(audioCtx.destination);

      const freqs = [110, 164.81, 220, 277.18];
      freqs.forEach((f) => {
        const osc = audioCtx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = f;
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        osc.connect(filter);
        filter.connect(ambientGain);
        osc.start();
      });
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    ambientGain.gain.setTargetAtTime(0.035, audioCtx.currentTime, 0.25);
    playUIClick();
  } else if (ambientGain && audioCtx) {
    ambientGain.gain.setTargetAtTime(0.0, audioCtx.currentTime, 0.2);
  }
}

function playUIClick() {
  if (!audioEnabled || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(640, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(320, audioCtx.currentTime + 0.06);
  g.gain.setValueAtTime(0.03, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.07);
  osc.connect(g);
  g.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.075);
}

// --- DOM References ---
const loadingScreen = document.getElementById('loading-screen');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');
const canvasContainer = document.getElementById('canvas-container');
const panel = document.getElementById('station-panel');
const panelTag = document.getElementById('panel-tag');
const panelTitle = document.getElementById('panel-title');
const panelBody = document.getElementById('panel-body');
const closePanelBtn = document.getElementById('close-panel-btn');
const reopenPanelBtn = document.getElementById('reopen-panel-btn');
const navButtons = document.querySelectorAll('.nav-btn');
const floatingHint = document.getElementById('floating-hint');
const walkBtn = document.getElementById('btn-walk-mode');
const qualityBtn = document.getElementById('btn-quality');
const audioBtn = document.getElementById('btn-audio');
const moodButtons = document.querySelectorAll('.mood-btn');
const radarCanvas = document.getElementById('pavilion-radar');
const radarCtx = radarCanvas ? radarCanvas.getContext('2d') : null;

closePanelBtn.addEventListener('click', () => {
  panel.classList.add('collapsed');
  reopenPanelBtn.classList.add('visible');
});
reopenPanelBtn.addEventListener('click', () => {
  panel.classList.remove('collapsed');
  reopenPanelBtn.classList.remove('visible');
});

audioBtn.addEventListener('click', toggleAudio);

// --- Three.js Scene, Renderer & Post-Processing ---
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 340);
camera.position.set(ZONES[0].camPos.x, ZONES[0].camPos.y, ZONES[0].camPos.z);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
canvasContainer.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.26, // strength
  0.38, // radius
  1.02  // threshold: only true emissives bloom, never white marble
);
const outputPass = new OutputPass();
composer.addPass(renderPass);
composer.addPass(bloomPass);
composer.addPass(outputPass);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI * 0.488;
controls.minDistance = 1.8;
controls.maxDistance = 32;
controls.target.set(ZONES[0].lookAt.x, ZONES[0].lookAt.y, ZONES[0].lookAt.z);

let camGoalPos = new THREE.Vector3(ZONES[0].camPos.x, ZONES[0].camPos.y, ZONES[0].camPos.z);
let camGoalLook = new THREE.Vector3(ZONES[0].lookAt.x, ZONES[0].lookAt.y, ZONES[0].lookAt.z);
let isTransitioning = true;

controls.addEventListener('start', () => { isTransitioning = false; });

function moveToCamera(pos, look) {
  camGoalPos.set(pos.x, pos.y, pos.z);
  camGoalLook.set(look.x, look.y, look.z);
  isTransitioning = true;
}

// --- Materials ---
const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a96e, metalness: 0.88, roughness: 0.2, envMapIntensity: 1.3 });
const ceramicWhiteMat = new THREE.MeshPhysicalMaterial({
  color: 0xedf2f7,
  roughness: 0.22,
  metalness: 0.05,
  clearcoat: 0.85,
  clearcoatRoughness: 0.12,
  envMapIntensity: 0.95
});
const matteWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.52, metalness: 0.03 });
const materials = { goldMat, ceramicWhiteMat, matteWhiteMat };

// --- Loading Manager ---
const manager = new THREE.LoadingManager();
manager.onProgress = (_url, loaded, total) => {
  const pct = Math.min(100, Math.round((loaded / Math.max(total, 1)) * 100));
  loadingBar.style.width = `${Math.max(15, pct)}%`;
  loadingText.textContent = `Loading Pavilion Geneva & 3D Models (${loaded}/${total})...`;
};
manager.onLoad = () => {
  loadingBar.style.width = '100%';
  loadingText.textContent = 'Entering MEDPOD 2050 Pavilion...';
  setTimeout(() => loadingScreen.classList.add('hidden'), 320);
};
setTimeout(() => loadingScreen.classList.add('hidden'), 8500);

const rgbeLoader = new RGBELoader(manager);
rgbeLoader.load('assets/env/photo_studio_01_1k.hdr', (tex) => {
  tex.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = tex;
});

const texLoader = new THREE.TextureLoader(manager);
const marbleDiff = texLoader.load('assets/textures/marble_01_diff_1k.jpg');
const marbleRough = texLoader.load('assets/textures/marble_01_rough_1k.jpg');
const marbleNorm = texLoader.load('assets/textures/marble_01_nor_gl_1k.jpg');
[marbleDiff, marbleRough, marbleNorm].forEach((t) => {
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(9, 9);
});
marbleDiff.colorSpace = THREE.SRGBColorSpace;

const dracoLoader = new DRACOLoader(manager);
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
const gltfLoader = new GLTFLoader(manager);
gltfLoader.setDRACOLoader(dracoLoader);

// --- Build Environment & All 8 Zones ---
const envApi = createEnvironment(scene, renderer, materials, { marbleDiff, marbleRough, marbleNorm });
const zonesApi = buildAllZones(scene, renderer, gltfLoader, materials);

envApi.applyLightingMood(currentMood, bloomPass);
zonesApi.update3DPollBars(pollState);
zonesApi.updateRoadmap3D(selectedMilestone);
zonesApi.updateGlobe3D(networkMode);
zonesApi.updateCaseSimulator3D(PATIENT_CASES[selectedCaseIdx], selectedCaseIdx);

// Wire 3D Pin Clicks
zonesApi.pinElements.forEach((el, i) => {
  el.addEventListener('click', () => {
    playUIClick();
    selectedSubsystem = i;
    zone3Tab = 'subsystems';
    if (currentZone !== 2) {
      isFreeRoam = false;
      exitFPSMode();
      navButtons.forEach((b) => b.classList.toggle('active', Number(b.dataset.zone) === 2));
      goToZone(2);
    } else {
      renderZone3(panelBody);
    }
  });
});

// --- Mood & Quality Controls ---
moodButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    playUIClick();
    currentMood = btn.dataset.mood;
    moodButtons.forEach((b) => b.classList.toggle('active', b === btn));
    envApi.applyLightingMood(currentMood, bloomPass);
  });
});

qualityBtn.addEventListener('click', () => {
  playUIClick();
  isUltraQuality = !isUltraQuality;
  qualityBtn.textContent = isUltraQuality ? 'Ultra' : 'High';
  qualityBtn.classList.toggle('active', isUltraQuality);
  envApi.setUltraReflections(isUltraQuality);
  bloomPass.enabled = isUltraQuality;
  renderer.setPixelRatio(isUltraQuality ? Math.min(window.devicePixelRatio, 2) : 1);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// --- Navigation & FPS Walk Mode ---
let fpsYaw = 0;
let fpsPitch = 0;
let walkBobPhase = 0;
let isDraggingFPS = false;
let lastMouseX = 0;
let lastMouseY = 0;

function enterFPSMode() {
  if (isFPSMode) return;
  isFPSMode = true;
  isTransitioning = false;
  controls.enabled = false;
  document.body.classList.add('fps-active');
  walkBtn.classList.add('active');

  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  fpsYaw = Math.atan2(-dir.x, -dir.z);
  fpsPitch = THREE.MathUtils.clamp(Math.asin(THREE.MathUtils.clamp(dir.y, -0.95, 0.95)), -0.75, 0.75);

  if (camera.position.length() > 22.5) {
    camera.position.set(0, 1.72, 11.5);
  }
  panel.classList.add('collapsed');
  reopenPanelBtn.classList.add('visible');
  floatingHint.textContent = 'FPS Walk Mode — WASD Move, Shift Sprint, Drag/Click to Look, F to Exit';
}

function exitFPSMode() {
  if (!isFPSMode) return;
  isFPSMode = false;
  controls.enabled = true;
  document.body.classList.remove('fps-active');
  walkBtn.classList.remove('active');
  if (document.pointerLockElement === renderer.domElement) {
    document.exitPointerLock();
  }
  const forward = new THREE.Vector3(-Math.sin(fpsYaw), 0, -Math.cos(fpsYaw));
  controls.target.copy(camera.position).addScaledVector(forward, 3.5);
  controls.target.y = 1.4;
}

walkBtn.addEventListener('click', () => {
  playUIClick();
  if (isFPSMode) exitFPSMode();
  else enterFPSMode();
});

renderer.domElement.addEventListener('mousedown', (e) => {
  if (!isFPSMode) return;
  isDraggingFPS = true;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
});
window.addEventListener('mouseup', () => { isDraggingFPS = false; });
window.addEventListener('mousemove', (e) => {
  if (!isFPSMode) return;
  if (document.pointerLockElement === renderer.domElement) {
    fpsYaw -= e.movementX * 0.0022;
    fpsPitch = THREE.MathUtils.clamp(fpsPitch - e.movementY * 0.0022, -0.75, 0.75);
  } else if (isDraggingFPS) {
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    fpsYaw -= dx * 0.004;
    fpsPitch = THREE.MathUtils.clamp(fpsPitch - dy * 0.004, -0.75, 0.75);
  }
});
renderer.domElement.addEventListener('dblclick', () => {
  if (isFPSMode && renderer.domElement.requestPointerLock) {
    renderer.domElement.requestPointerLock();
  }
});

navButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    playUIClick();
    exitFPSMode();
    const target = btn.dataset.zone;
    navButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    if (target === 'free') {
      isFreeRoam = true;
      moveToCamera(OVERVIEW_CAM.camPos, OVERVIEW_CAM.lookAt);
      floatingHint.textContent = 'Gallery Overview — Drag to orbit, Scroll to zoom, W A S D to walk, F for FPS';
      panel.classList.add('collapsed');
      reopenPanelBtn.classList.add('visible');
    } else {
      isFreeRoam = false;
      goToZone(Number(target));
    }
  });
});

window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  if (e.key >= '1' && e.key <= '8') {
    const idx = Number(e.key) - 1;
    exitFPSMode();
    isFreeRoam = false;
    navButtons.forEach((b) => b.classList.toggle('active', Number(b.dataset.zone) === idx));
    goToZone(idx);
    playUIClick();
  } else if (e.key === 'f' || e.key === 'F') {
    playUIClick();
    if (isFPSMode) exitFPSMode();
    else enterFPSMode();
  } else if (e.key === 'Escape' && isFPSMode) {
    exitFPSMode();
  }
});

function goToZone(idx) {
  currentZone = idx;
  const z = ZONES[idx];
  panelTag.textContent = z.tag;
  panelTitle.textContent = z.title;
  z.render(panelBody);
  panel.classList.remove('collapsed');
  reopenPanelBtn.classList.remove('visible');
  floatingHint.textContent = `Zone ${idx + 1} of 8 — Drag to orbit, F for FPS Walk, or keys 1–8`;
  moveToCamera(z.camPos, z.lookAt);
}

// --- Zone Drawer Renderers ---
function savePollState() {
  try {
    localStorage.setItem('medpod_2050_poll_v2', JSON.stringify(pollState));
  } catch (_) {}
  zonesApi.update3DPollBars(pollState);
}

function renderZone1(container) {
  container.innerHTML = `
    <div class="stat-grid">
      <div class="stat-box">
        <div class="stat-val">~10M</div>
        <div class="stat-lbl">Cancer deaths/year globally (WHO); ~50% detected at late stages</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">17.9M</div>
        <div class="stat-lbl">Cardiovascular deaths/year (WHO); many preventable with early care</div>
      </div>
    </div>
    <div class="card gold">
      <h4>Core Problem Statement</h4>
      <p>Today’s medicine has made extraordinary progress, but its ability to detect, treat and reverse complex diseases remains limited. We need more <strong>integrated, personalized and accessible</strong> medical technologies.</p>
    </div>
    <div class="card sapphire">
      <h4>Five Major Healthcare Challenges Today</h4>
      <ul>
        <li><strong>Late diagnosis:</strong> Many diseases are detected only after significant organ or cellular damage has already occurred.</li>
        <li><strong>Limited treatment options:</strong> Some conditions remain incurable or rely on treatments with severe systemic side effects.</li>
        <li><strong>Fragmented healthcare:</strong> Patients must navigate multiple specialists, separate scans, and disconnected procedures.</li>
        <li><strong>Organ damage:</strong> Severe injuries and degenerative conditions cause damage current medicine cannot fully reverse.</li>
        <li><strong>Healthcare inequality:</strong> Access to advanced treatment is heavily shaped by financial resources and geography.</li>
      </ul>
    </div>
  `;
}

function renderZone2(container) {
  container.innerHTML = `
    <div class="card gold">
      <h4>From Elysium (2013) to a Credible 2050</h4>
      <p>Inspired by the fictional Med-Bays of <em>Elysium</em>, <strong>MEDPOD 2050</strong> integrates six real, emerging research fields into one autonomous chamber. Individually, each field is grounded in active science today; their seamless convergence is our speculative 2050 vision.</p>
    </div>
    <div class="card emerald">
      <h4>Real 3D Anatomical Specimens in Gallery</h4>
      <p>Inspect the real 3D <strong>Human Heart</strong> and <strong>Human Brain</strong> models inside the glass vitrines—representing organ-level regeneration and AI neuro-diagnostics.</p>
    </div>
    ${SUBSYSTEMS.map((s) => `
      <div class="card sapphire">
        <h4>${s.title}</h4>
        <p><strong>2050 Purpose:</strong> ${s.purpose}</p>
        <p style="margin-top:4px;color:#059669;font-weight:600;font-size:0.76rem;">${s.science}</p>
      </div>
    `).join('')}
  `;
}

function renderZone3(container) {
  container.innerHTML = `
    <div class="proto-actions">
      <button id="btn-canopy" class="action-btn ${canopyOpen ? 'active' : ''}">
        ${canopyOpen ? 'Close Canopy' : 'Open Canopy'}
      </button>
      <button id="btn-explode" class="action-btn ${isExploded ? 'active' : ''}">
        ${isExploded ? 'Assemble Pod' : 'Exploded Cutaway'}
      </button>
      <button id="btn-labels" class="action-btn ${showLabels ? 'active' : ''}">
        ${showLabels ? 'Hide 3D Pins' : 'Show 3D Pins'}
      </button>
    </div>
    <div class="sub-tabs">
      <button class="sub-tab-btn ${zone3Tab === 'subsystems' ? 'active' : ''}" data-tab="subsystems">6 Subsystems</button>
      <button class="sub-tab-btn ${zone3Tab === 'stages' ? 'active' : ''}" data-tab="stages">5-Stage Process</button>
    </div>
    <div id="zone3-tab-content"></div>
  `;

  document.getElementById('btn-canopy').addEventListener('click', () => {
    canopyOpen = !canopyOpen;
    playUIClick();
    renderZone3(container);
  });
  document.getElementById('btn-explode').addEventListener('click', () => {
    isExploded = !isExploded;
    playUIClick();
    renderZone3(container);
  });
  document.getElementById('btn-labels').addEventListener('click', () => {
    showLabels = !showLabels;
    playUIClick();
    renderZone3(container);
  });

  container.querySelectorAll('.sub-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      zone3Tab = btn.dataset.tab;
      playUIClick();
      renderZone3(container);
    });
  });

  const content = document.getElementById('zone3-tab-content');
  if (zone3Tab === 'subsystems') {
    content.innerHTML = SUBSYSTEMS.map((s, i) => `
      <button class="hotspot-btn ${selectedSubsystem === i ? 'selected' : ''}" data-sub="${i}">
        <div class="hotspot-title">${s.title}</div>
        <div class="hotspot-desc">${s.purpose}</div>
        <div class="hotspot-science">${s.science}</div>
      </button>
    `).join('');

    content.querySelectorAll('.hotspot-btn').forEach((b) => {
      b.addEventListener('click', () => {
        selectedSubsystem = Number(b.dataset.sub);
        playUIClick();
        renderZone3(container);
      });
    });
  } else {
    content.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span style="font-size:0.78rem;color:var(--ink-muted);font-weight:600;">Click a stage to animate the 3D MEDPOD</span>
        <button id="btn-autoplay" class="action-btn ${autoPlayStages ? 'active' : ''}">
          ${autoPlayStages ? 'Stop Auto-Play' : 'Auto-Play 5 Stages'}
        </button>
      </div>
      ${STAGES.map((st, i) => `
        <button class="stage-item ${activeStage === i ? 'active' : ''}" data-stage="${i}">
          <div class="stage-name">${st.name}</div>
          <div class="stage-desc">${st.desc}</div>
        </button>
      `).join('')}
    `;

    content.querySelectorAll('.stage-item').forEach((b) => {
      b.addEventListener('click', () => {
        stopAutoPlay();
        setStage(Number(b.dataset.stage));
        playUIClick();
        renderZone3(container);
      });
    });

    document.getElementById('btn-autoplay').addEventListener('click', () => {
      playUIClick();
      if (autoPlayStages) {
        stopAutoPlay();
      } else {
        autoPlayStages = true;
        setStage(0);
        stageTimer = setInterval(() => {
          setStage((activeStage + 1) % STAGES.length);
          if (currentZone === 2 && zone3Tab === 'stages') renderZone3(panelBody);
        }, 2800);
      }
      renderZone3(container);
    });
  }
}

function setStage(idx) {
  activeStage = idx;
  if (idx === 0) canopyOpen = false;
  if (idx === 4) canopyOpen = true;
}

function stopAutoPlay() {
  autoPlayStages = false;
  if (stageTimer) {
    clearInterval(stageTimer);
    stageTimer = null;
  }
}

function renderZone4(container) {
  container.innerHTML = `
    <div class="sub-tabs">
      <button class="sub-tab-btn ${zone4Tab === 'benefits' ? 'active' : ''}" data-tab="benefits">Benefits &amp; Limits</button>
      <button class="sub-tab-btn ${zone4Tab === 'ethics' ? 'active' : ''}" data-tab="ethics">5 Ethical Questions</button>
      <button class="sub-tab-btn ${zone4Tab === 'poll' ? 'active' : ''}" data-tab="poll">Live Decision Poll</button>
    </div>
    <div id="zone4-tab-content"></div>
  `;

  container.querySelectorAll('.sub-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      zone4Tab = btn.dataset.tab;
      playUIClick();
      renderZone4(container);
    });
  });

  const content = document.getElementById('zone4-tab-content');
  if (zone4Tab === 'benefits') {
    content.innerHTML = `
      <div class="card emerald">
        <h4>Expected Benefits</h4>
        <ul>
          <li>Earlier detection of potentially life-threatening diseases.</li>
          <li>More personalized and precise medical treatments.</li>
          <li>Reduced need for multiple separate medical procedures.</li>
          <li>Potential treatment of currently incurable conditions.</li>
          <li>Improved recovery from severe injuries and organ damage.</li>
          <li>Reduced pressure on healthcare infrastructure in the long term.</li>
        </ul>
      </div>
      <div class="card rose">
        <h4>Risks &amp; Limitations</h4>
        <ul>
          <li><strong>AI errors:</strong> Incorrect diagnoses could lead to dangerous treatments.</li>
          <li><strong>Biological uncertainty:</strong> Human bodies may react unpredictably to advanced interventions.</li>
          <li><strong>Cybersecurity:</strong> Systems holding sensitive biological data could be hacked.</li>
          <li><strong>Cost &amp; Accessibility:</strong> High development/maintenance costs could make it exclusive to wealthy populations.</li>
          <li><strong>Technical limitations:</strong> Not every disease or irreversible injury can necessarily be cured.</li>
        </ul>
      </div>
      <div class="card gold">
        <h4>Important Principle</h4>
        <p>MEDPOD will <strong>not guarantee immortality</strong> or claim to cure every disease. It aims to expand the boundaries of what medicine can detect, treat and repair.</p>
      </div>
    `;
  } else if (zone4Tab === 'ethics') {
    content.innerHTML = `
      <p style="font-size:0.79rem;color:var(--ink-muted);margin-bottom:10px;">Click any question to expand key arguments for your class debate:</p>
      ${ETHICAL_QUESTIONS.map((eq, i) => `
        <button class="ethic-card" data-ethic="${i}">
          <div class="ethic-q"><span>${eq.q}</span><span>+</span></div>
          <div class="ethic-detail">${eq.detail}</div>
        </button>
      `).join('')}
    `;
    content.querySelectorAll('.ethic-card').forEach((card) => {
      card.addEventListener('click', () => card.classList.toggle('open'));
    });
  } else {
    const totalDec = pollState.decisionVotes.reduce((a, b) => a + b, 0) || 1;
    const totalGene = pollState.geneVotes.reduce((a, b) => a + b, 0) || 1;

    content.innerHTML = `
      <div class="card gold">
        <h4>The MEDPOD Decision</h4>
        <p><strong>Would you trust an autonomous medical machine with your life?</strong> Vote below to update the 3D podium columns live.</p>
      </div>
      ${pollState.decisionLabels.map((lbl, i) => {
        const c = pollState.decisionVotes[i];
        const pct = Math.round((c / totalDec) * 100);
        return `
          <button class="poll-option" data-dec="${i}">
            <div class="poll-bar-bg" style="width:${pct}%"></div>
            <div class="poll-content">
              <span>${lbl}</span>
              <span>${pct}% (${c})</span>
            </div>
          </button>
        `;
      }).join('')}
      <div class="reason-row">
        <input id="reason-input" class="reason-input" type="text" maxlength="95" placeholder="Add an audience 'Why?'..." />
        <button id="add-reason-btn" class="action-btn">Post</button>
        <button id="reset-poll-btn" class="action-btn">Reset</button>
      </div>
      <div class="reason-list">
        ${pollState.reasons.slice(-3).reverse().map((r) => `<div class="reason-chip">${r}</div>`).join('')}
      </div>
      <div class="scenario-box">
        <h4 style="font-size:0.84rem;margin-bottom:8px;color:var(--emerald);">Follow-Up Scenario: Experimental Gene Therapy</h4>
        <p style="font-size:0.78rem;color:var(--ink-muted);margin-bottom:8px;">Would you accept experimental gene therapy if it could potentially cure a life-threatening genetic disease?</p>
        ${pollState.geneLabels.map((lbl, i) => {
          const c = pollState.geneVotes[i];
          const pct = Math.round((c / totalGene) * 100);
          return `
            <button class="poll-option" data-gene="${i}" style="margin-bottom:6px;">
              <div class="poll-bar-bg" style="width:${pct}%;background:rgba(5,150,105,0.18);"></div>
              <div class="poll-content">
                <span>${lbl}</span>
                <span>${pct}% (${c})</span>
              </div>
            </button>
          `;
        }).join('')}
      </div>
      <div class="vision-quote">
        “What if the hospital of the future wasn’t a building you visited, but a machine capable of bringing the future of medicine directly to you?”
      </div>
    `;

    content.querySelectorAll('[data-dec]').forEach((b) => {
      b.addEventListener('click', () => {
        pollState.decisionVotes[Number(b.dataset.dec)] += 1;
        savePollState();
        playUIClick();
        renderZone4(container);
      });
    });

    content.querySelectorAll('[data-gene]').forEach((b) => {
      b.addEventListener('click', () => {
        pollState.geneVotes[Number(b.dataset.gene)] += 1;
        savePollState();
        playUIClick();
        renderZone4(container);
      });
    });

    document.getElementById('add-reason-btn').addEventListener('click', () => {
      const inp = document.getElementById('reason-input');
      const val = inp.value.trim();
      if (!val) return;
      pollState.reasons.push(`"${val.replace(/</g, '&lt;')}"`);
      savePollState();
      renderZone4(container);
    });

    document.getElementById('reset-poll-btn').addEventListener('click', () => {
      pollState = JSON.parse(JSON.stringify(DEFAULT_POLL));
      savePollState();
      renderZone4(container);
    });
  }
}

function renderZone5(container) {
  const m = ROADMAP_MILESTONES[selectedMilestone];
  container.innerHTML = `
    <div class="card gold">
      <h4>25-Year Scientific Trajectory (2025 → 2050)</h4>
      <p>MEDPOD 2050 is not overnight sci-fi magic—it is the convergence of four realistic clinical milestones. Select a monolith to highlight it in 3D.</p>
    </div>
    <div class="sub-tabs" id="roadmap-tabs">
      ${ROADMAP_MILESTONES.map((item, i) => `
        <button class="sub-tab-btn ${selectedMilestone === i ? 'active' : ''}" data-ms="${i}">${item.year}</button>
      `).join('')}
    </div>
    <div class="card ${m.color}">
      <h4>${m.year} · ${m.title}</h4>
      <p style="margin-bottom:8px;">${m.summary}</p>
      <ul>
        ${m.points.map((pt) => `<li>${pt}</li>`).join('')}
      </ul>
    </div>
  `;

  container.querySelectorAll('[data-ms]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedMilestone = Number(btn.dataset.ms);
      zonesApi.updateRoadmap3D(selectedMilestone);
      playUIClick();
      renderZone5(container);
    });
  });
}

function renderZone6(container) {
  container.innerHTML = `
    <div class="card emerald">
      <h4>Regenerative Bio-Fabrication &amp; Nanomedicine</h4>
      <p>Inspect the active <strong>3D Vascular Bioprinter</strong> and the <strong>Lipid Nanoparticle (LNP)</strong> payload model powering Stage 4 cellular repair.</p>
    </div>
    <div class="proto-actions">
      <button class="action-btn ${bioprinterRunning ? 'active' : ''}" id="toggle-bioprinter-btn">
        ${bioprinterRunning ? 'Pause Bioprinter' : 'Resume Bioprinter'}
      </button>
    </div>
    <div class="sub-tabs">
      <button class="sub-tab-btn ${selectedLabTab === 'bioprinter' ? 'active' : ''}" data-lab="bioprinter">3D Bioprinter</button>
      <button class="sub-tab-btn ${selectedLabTab === 'lnp' ? 'active' : ''}" data-lab="lnp">Nanocarrier (LNP)</button>
      <button class="sub-tab-btn ${selectedLabTab === 'scaffold' ? 'active' : ''}" data-lab="scaffold">Tissue Scaffold</button>
    </div>
    ${selectedLabTab === 'bioprinter' ? `
      <div class="card sapphire">
        <h4>Laser-Assisted Bio-Extrusion</h4>
        <p>Deposits bio-ink containing the patient’s own induced pluripotent stem cells (iPSCs) layer-by-layer with micron precision—eliminating organ rejection.</p>
      </div>
    ` : selectedLabTab === 'lnp' ? `
      <div class="card gold">
        <h4>Targeted Lipid Nanoparticle (LNP)</h4>
        <p>An 80 nm biodegradable lipid shell shields fragile mRNA or CRISPR-Cas9 payloads until surface ligands lock onto diseased cell receptors.</p>
      </div>
    ` : `
      <div class="card emerald">
        <h4>Vascularized Hydrogel Scaffold</h4>
        <p>Porous biodegradable matrix guides new blood vessels and cardiomyocytes to regrow damaged tissue after trauma or myocardial infarction.</p>
      </div>
    `}
  `;

  document.getElementById('toggle-bioprinter-btn').addEventListener('click', () => {
    bioprinterRunning = !bioprinterRunning;
    playUIClick();
    renderZone6(container);
  });

  container.querySelectorAll('[data-lab]').forEach((b) => {
    b.addEventListener('click', () => {
      selectedLabTab = b.dataset.lab;
      playUIClick();
      renderZone6(container);
    });
  });
}

function renderZone7(container) {
  const m = NETWORK_MODES[networkMode];
  container.innerHTML = `
    <div class="card gold">
      <h4>Closing the Global Healthcare Divide</h4>
      <p>In <em>Elysium</em>, Med-Bays belonged only to the ultra-rich. MEDPOD 2050 is designed for <strong>modular, public-health deployment</strong> worldwide.</p>
    </div>
    <div class="sub-tabs">
      <button class="sub-tab-btn ${networkMode === 'rural' ? 'active' : ''}" data-net="rural">Rural Clinics</button>
      <button class="sub-tab-btn ${networkMode === 'disaster' ? 'active' : ''}" data-net="disaster">Disaster Pods</button>
      <button class="sub-tab-btn ${networkMode === 'hospital' ? 'active' : ''}" data-net="hospital">Hospital Hubs</button>
    </div>
    <div class="stat-grid">
      <div class="stat-box">
        <div class="stat-val">${m.stat1[0]}</div>
        <div class="stat-lbl">${m.stat1[1]}</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">${m.stat2[0]}</div>
        <div class="stat-lbl">${m.stat2[1]}</div>
      </div>
    </div>
    <div class="card ${m.color}">
      <h4>${m.label}</h4>
      <p>${m.desc}</p>
    </div>
  `;

  container.querySelectorAll('[data-net]').forEach((b) => {
    b.addEventListener('click', () => {
      networkMode = b.dataset.net;
      zonesApi.updateGlobe3D(networkMode);
      playUIClick();
      renderZone7(container);
    });
  });
}

function renderZone8(container) {
  const c = PATIENT_CASES[selectedCaseIdx];
  container.innerHTML = `
    <div class="card gold">
      <h4>Interactive Clinical Case Simulator</h4>
      <p>Select a realistic 2050 patient profile to simulate MEDPOD’s AI triage, targeted intervention, and mandatory human doctor validation.</p>
    </div>
    <div class="sub-tabs">
      ${PATIENT_CASES.map((_, i) => `
        <button class="sub-tab-btn ${selectedCaseIdx === i ? 'active' : ''}" data-case="${i}">Case ${String.fromCharCode(65 + i)}</button>
      `).join('')}
    </div>
    <div class="card ${c.color}">
      <h4>${c.name}</h4>
      <p style="font-size:0.72rem;font-weight:700;color:var(--gold-dark);margin-bottom:6px;">${c.badge}</p>
      <ul>
        <li><strong>AI Diagnosis:</strong> ${c.diagnosis}</li>
        <li><strong>MEDPOD Intervention:</strong> ${c.intervention}</li>
        <li><strong>Human-in-the-Loop:</strong> ${c.oversight}</li>
      </ul>
    </div>
    <div class="stat-grid">
      <div class="stat-box">
        <div class="stat-val">${Math.round(c.confidence * 100)}%</div>
        <div class="stat-lbl">AI Scan Confidence</div>
      </div>
      <div class="stat-box">
        <div class="stat-val">${Math.round(c.precision * 100)}%</div>
        <div class="stat-lbl">Target Precision</div>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-case]').forEach((b) => {
    b.addEventListener('click', () => {
      selectedCaseIdx = Number(b.dataset.case);
      zonesApi.updateCaseSimulator3D(PATIENT_CASES[selectedCaseIdx], selectedCaseIdx);
      playUIClick();
      renderZone8(container);
    });
  });
}

// --- GTA-Style Physics Walk & Collision Resolution ---
const keys = {};
window.addEventListener('keydown', (e) => { keys[e.code] = true; });
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

const walkVelocity = new THREE.Vector3();

function resolveCollisions(pos) {
  const playerRadius = 0.55;
  for (const col of zonesApi.colliders) {
    if (col.type === 'circle') {
      const dx = pos.x - col.x;
      const dz = pos.z - col.z;
      const minD = col.r + playerRadius;
      const dSq = dx * dx + dz * dz;
      if (dSq < minD * minD && dSq > 0.00001) {
        const d = Math.sqrt(dSq);
        const push = (minD - d) / d;
        pos.x += dx * push;
        pos.z += dz * push;
      }
    } else if (col.type === 'box') {
      const cos = Math.cos(-col.rotY);
      const sin = Math.sin(-col.rotY);
      const lx = (pos.x - col.x) * cos - (pos.z - col.z) * sin;
      const lz = (pos.x - col.x) * sin + (pos.z - col.z) * cos;
      const hw = col.hw + playerRadius;
      const hd = col.hd + playerRadius;
      if (Math.abs(lx) < hw && Math.abs(lz) < hd) {
        const ox = hw - Math.abs(lx);
        const oz = hd - Math.abs(lz);
        let nlx = lx;
        let nlz = lz;
        if (ox < oz) nlx += lx >= 0 ? ox : -ox;
        else nlz += lz >= 0 ? oz : -oz;
        const cosW = Math.cos(col.rotY);
        const sinW = Math.sin(col.rotY);
        pos.x = col.x + nlx * cosW - nlz * sinW;
        pos.z = col.z + nlx * sinW + nlz * cosW;
      }
    }
  }

  // Clamp inside glass curtain wall (r = 23.4m)
  const distFromCenter = Math.hypot(pos.x, pos.z);
  if (distFromCenter > 23.4) {
    const s = 23.4 / distFromCenter;
    pos.x *= s;
    pos.z *= s;
  }
  pos.y = THREE.MathUtils.clamp(pos.y, 0.48, 10.0);
}

function updatePlayerPhysics(dt) {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;

  const dir = new THREE.Vector3();
  if (isFPSMode) {
    dir.set(-Math.sin(fpsYaw), 0, -Math.cos(fpsYaw)).normalize();
  } else {
    camera.getWorldDirection(dir);
    dir.y = 0;
    if (dir.lengthSq() > 0.0001) dir.normalize();
  }
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();

  const input = new THREE.Vector3();
  if (keys['KeyW'] || keys['ArrowUp']) input.add(dir);
  if (keys['KeyS'] || keys['ArrowDown']) input.sub(dir);
  if (keys['KeyD'] || keys['ArrowRight']) input.add(right);
  if (keys['KeyA'] || keys['ArrowLeft']) input.sub(right);

  const sprinting = keys['ShiftLeft'] || keys['ShiftRight'];
  const maxSpeed = sprinting ? 9.5 : 5.4;

  if (input.lengthSq() > 0.001) {
    input.normalize();
    walkVelocity.lerp(input.multiplyScalar(maxSpeed), 1 - Math.exp(-12 * dt));
    isTransitioning = false;
  } else {
    walkVelocity.lerp(new THREE.Vector3(0, 0, 0), 1 - Math.exp(-10 * dt));
  }

  const speed = walkVelocity.length();
  if (speed > 0.01) {
    const delta = walkVelocity.clone().multiplyScalar(dt);
    camera.position.add(delta);
    if (!isFPSMode) controls.target.add(delta);
  }

  resolveCollisions(camera.position);

  if (isFPSMode) {
    walkBobPhase += speed * dt * 2.1;
    const bobOffset = speed > 0.25 ? Math.sin(walkBobPhase) * 0.032 : 0;
    camera.position.y += (1.72 + bobOffset - camera.position.y) * 0.2;
    const euler = new THREE.Euler(fpsPitch, fpsYaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);
  }
}

// --- GTA-Style Circular Pavilion Radar ---
function drawPavilionRadar() {
  if (!radarCtx) return;
  const w = radarCanvas.width;
  const h = radarCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const scale = (w * 0.44) / 25.0;

  radarCtx.clearRect(0, 0, w, h);

  // Outer Pavilion Ring
  radarCtx.beginPath();
  radarCtx.arc(cx, cy, 24.4 * scale, 0, Math.PI * 2);
  radarCtx.strokeStyle = 'rgba(201, 169, 110, 0.55)';
  radarCtx.lineWidth = 1.5;
  radarCtx.stroke();

  // Inner MEDPOD Ring
  radarCtx.beginPath();
  radarCtx.arc(cx, cy, 4.4 * scale, 0, Math.PI * 2);
  radarCtx.fillStyle = 'rgba(2, 132, 199, 0.24)';
  radarCtx.fill();
  radarCtx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
  radarCtx.lineWidth = 1;
  radarCtx.stroke();

  // Zone 1-8 Blips
  ZONES.forEach((z, i) => {
    const bx = cx + z.mapPos.x * scale;
    const by = cy + z.mapPos.z * scale;
    const active = !isFreeRoam && currentZone === i;

    radarCtx.beginPath();
    radarCtx.arc(bx, by, active ? 7.5 : 5.5, 0, Math.PI * 2);
    radarCtx.fillStyle = active ? '#c9a96e' : 'rgba(15, 23, 42, 0.9)';
    radarCtx.fill();
    radarCtx.strokeStyle = active ? '#ffffff' : 'rgba(201, 169, 110, 0.7)';
    radarCtx.lineWidth = 1;
    radarCtx.stroke();

    radarCtx.fillStyle = active ? '#0f172a' : '#f8fafc';
    radarCtx.font = 'bold 8px Inter, sans-serif';
    radarCtx.textAlign = 'center';
    radarCtx.textBaseline = 'middle';
    radarCtx.fillText(String(i + 1), bx, by + 0.5);
  });

  // Player Position + Heading Cone
  const px = cx + camera.position.x * scale;
  const py = cy + camera.position.z * scale;
  const lookDir = new THREE.Vector3();
  camera.getWorldDirection(lookDir);
  const heading = Math.atan2(lookDir.z, lookDir.x);

  radarCtx.save();
  radarCtx.translate(px, py);
  radarCtx.rotate(heading);

  radarCtx.beginPath();
  radarCtx.moveTo(0, 0);
  radarCtx.arc(0, 0, 16, -0.45, 0.45);
  radarCtx.closePath();
  radarCtx.fillStyle = 'rgba(56, 189, 248, 0.25)';
  radarCtx.fill();

  radarCtx.beginPath();
  radarCtx.moveTo(6, 0);
  radarCtx.lineTo(-4, -4);
  radarCtx.lineTo(-2, 0);
  radarCtx.lineTo(-4, 4);
  radarCtx.closePath();
  radarCtx.fillStyle = '#38bdf8';
  radarCtx.fill();
  radarCtx.restore();
}

if (radarCanvas) {
  radarCanvas.addEventListener('click', (e) => {
    const rect = radarCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cx = radarCanvas.width / 2;
    const cy = radarCanvas.height / 2;
    const scale = (radarCanvas.width * 0.44) / 25.0;

    let closest = -1;
    let bestDist = 14;
    ZONES.forEach((z, i) => {
      const bx = cx + z.mapPos.x * scale;
      const by = cy + z.mapPos.z * scale;
      const d = Math.hypot(mx - bx, my - by);
      if (d < bestDist) {
        bestDist = d;
        closest = i;
      }
    });
    if (closest >= 0) {
      playUIClick();
      exitFPSMode();
      isFreeRoam = false;
      navButtons.forEach((b) => b.classList.toggle('active', Number(b.dataset.zone) === closest));
      goToZone(closest);
    }
  });
}

// --- Animation Loop ---
let lastTime = performance.now();

function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min(0.05, (now - lastTime) * 0.001);
  lastTime = now;
  const t = now * 0.001;

  updatePlayerPhysics(dt);

  if (!isFPSMode) {
    if (isTransitioning) {
      camera.position.lerp(camGoalPos, 0.068);
      controls.target.lerp(camGoalLook, 0.068);
      if (camera.position.distanceTo(camGoalPos) < 0.04) isTransitioning = false;
    }
    controls.update();
  }

  envApi.updateEnvironment(t);
  zonesApi.updateZones(t, {
    activeStage,
    selectedSubsystem,
    canopyOpen,
    isExploded,
    bioprinterRunning
  });

  // Update 3D-tracked floating pins
  const showPins = showLabels && (currentZone === 2 || isFreeRoam || isFPSMode);
  zonesApi.pinElements.forEach((el, i) => {
    if (!showPins) {
      el.style.display = 'none';
      return;
    }
    const p = SUBSYSTEMS[i].anchor.clone().project(camera);
    if (p.z > 1 || p.z < -1) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'flex';
    el.style.left = `${(p.x * 0.5 + 0.5) * window.innerWidth}px`;
    el.style.top = `${(-p.y * 0.5 + 0.5) * window.innerHeight}px`;
    el.classList.toggle('active', selectedSubsystem === i);
  });

  drawPavilionRadar();
  composer.render();
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  bloomPass.setSize(window.innerWidth, window.innerHeight);
});

// --- Initialize ---
const urlParams = new URLSearchParams(window.location.search);
const paramMood = urlParams.get('mood');
if (paramMood && ['golden', 'day', 'night'].includes(paramMood)) {
  currentMood = paramMood;
  moodButtons.forEach((b) => b.classList.toggle('active', b.dataset.mood === currentMood));
  envApi.applyLightingMood(currentMood, bloomPass);
}

const paramZone = urlParams.get('zone');
if (urlParams.get('overview') === '1') {
  isFreeRoam = true;
  navButtons.forEach((b) => b.classList.toggle('active', b.dataset.zone === 'free'));
  camera.position.set(OVERVIEW_CAM.camPos.x, OVERVIEW_CAM.camPos.y, OVERVIEW_CAM.camPos.z);
  controls.target.set(OVERVIEW_CAM.lookAt.x, OVERVIEW_CAM.lookAt.y, OVERVIEW_CAM.lookAt.z);
  moveToCamera(OVERVIEW_CAM.camPos, OVERVIEW_CAM.lookAt);
  floatingHint.textContent = 'Gallery Overview — Drag to orbit, Scroll to zoom, W A S D to walk, F for FPS';
  panel.classList.add('collapsed');
  reopenPanelBtn.classList.add('visible');
} else if (paramZone !== null && !Number.isNaN(Number(paramZone))) {
  const zi = THREE.MathUtils.clamp(Number(paramZone), 0, ZONES.length - 1);
  navButtons.forEach((b) => b.classList.toggle('active', Number(b.dataset.zone) === zi));
  camera.position.set(ZONES[zi].camPos.x, ZONES[zi].camPos.y, ZONES[zi].camPos.z);
  controls.target.set(ZONES[zi].lookAt.x, ZONES[zi].lookAt.y, ZONES[zi].lookAt.z);
  goToZone(zi);
} else {
  goToZone(0);
}
animate();
