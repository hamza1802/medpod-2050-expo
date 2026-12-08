import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

// --- Zone & Content Definitions ---
const ZONES = [
  {
    id: 0,
    tag: 'ZONE 01 · THE PRESENT',
    title: 'Modern Healthcare Challenges & Evidence',
    camPos: { x: -12.2, y: 2.35, z: 11.4 },
    lookAt: { x: -12.8, y: 2.0, z: 4.0 },
    render: renderZone1
  },
  {
    id: 1,
    tag: 'ZONE 02 · THE FUTURE OF MEDICINE',
    title: 'MEDPOD 2050 & Six Converging Technologies',
    camPos: { x: -5.8, y: 2.55, z: -5.5 },
    lookAt: { x: -7.2, y: 1.7, z: -13.0 },
    render: renderZone2
  },
  {
    id: 2,
    tag: 'ZONE 03 · INSIDE MEDPOD 2050',
    title: 'Interactive 3D Prototype & 5-Stage Process',
    camPos: { x: 4.6, y: 2.85, z: 5.2 },
    lookAt: { x: 0.7, y: 1.25, z: 0.0 },
    render: renderZone3
  },
  {
    id: 3,
    tag: 'ZONE 04 · THE ETHICAL DEBATE',
    title: 'Benefits, Risks & The MEDPOD Decision',
    camPos: { x: 12.2, y: 2.45, z: 11.4 },
    lookAt: { x: 13.0, y: 1.9, z: 4.0 },
    render: renderZone4
  },
  {
    id: 4,
    tag: 'ZONE 05 · MEDICAL ROADMAP',
    title: 'From 2025 Clinics to MEDPOD 2050',
    camPos: { x: 0, y: 2.55, z: 10.6 },
    lookAt: { x: 0, y: 1.7, z: 16.5 },
    render: renderZone5
  },
  {
    id: 5,
    tag: 'ZONE 06 · BIOPRINTING & NANO-LAB',
    title: 'Cellular Scaffolds & Lipid Nanocarriers',
    camPos: { x: 6.4, y: 2.5, z: -6.4 },
    lookAt: { x: 8.5, y: 1.55, z: -13.0 },
    render: renderZone6
  },
  {
    id: 6,
    tag: 'ZONE 07 · GLOBAL ACCESS NETWORK',
    title: 'Universal Deployment & Modular Clinics',
    camPos: { x: 9.2, y: 2.55, z: -3.6 },
    lookAt: { x: 14.5, y: 1.85, z: -5.5 },
    render: renderZone7
  },
  {
    id: 7,
    tag: 'ZONE 08 · PATIENT CASE SIMULATOR',
    title: 'Interactive Clinical Triage & AI Validation',
    camPos: { x: -9.2, y: 2.55, z: -3.6 },
    lookAt: { x: -14.5, y: 1.85, z: -5.5 },
    render: renderZone8
  }
];

const OVERVIEW_CAM = {
  camPos: { x: 0, y: 10.5, z: 25.5 },
  lookAt: { x: 0, y: 1.4, z: 0 }
};

const SUBSYSTEMS = [
  {
    id: 0,
    short: 'Imaging Arch',
    title: '1. Advanced Medical Imaging',
    purpose: 'Analyses internal organs and detects microscopic abnormalities across the whole body in seconds.',
    science: 'Grounded in today’s ultra-fast MRI, photon-counting CT, and photoacoustic tomography.',
    anchor: new THREE.Vector3(0, 2.35, 0)
  },
  {
    id: 1,
    short: 'Medical AI Core',
    title: '2. Artificial Intelligence',
    purpose: 'Diagnoses complex conditions and designs a personalized treatment plan from multi-modal biological data.',
    science: 'Grounded in clinical diagnostic foundation models and precision oncology AI.',
    anchor: new THREE.Vector3(-2.65, 2.45, 0)
  },
  {
    id: 2,
    short: 'Nanomedicine',
    purpose: 'Delivers targeted therapeutics directly to specific cells and diseased tissues without harming healthy organs.',
    science: 'Grounded in lipid nanoparticles (LNPs) and stimuli-responsive drug nanocarriers.',
    anchor: new THREE.Vector3(0.55, 2.1, -0.45)
  },
  {
    id: 3,
    short: 'Gene Therapy',
    purpose: 'Corrects or modifies disease-related genetic mechanisms using precision molecular payloads.',
    science: 'Grounded in CRISPR base/prime editing and viral/non-viral vector therapies.',
    anchor: new THREE.Vector3(1.1, 1.55, 1.28)
  },
  {
    id: 4,
    short: 'Regenerative Emitter',
    purpose: 'Repairs damaged tissues and supports targeted cellular regeneration after injury or degeneration.',
    science: 'Grounded in stem-cell scaffolds, bioprinting, and growth-factor tissue engineering.',
    anchor: new THREE.Vector3(-0.35, 2.55, -0.85)
  },
  {
    id: 5,
    short: 'Biosensor Bed',
    purpose: 'Continuously monitors blood chemistry, vitals, and cellular response throughout the entire treatment.',
    science: 'Grounded in wearable microfluidics, optical spectroscopy, and real-time biomarker arrays.',
    anchor: new THREE.Vector3(0.4, 0.95, 0.95)
  }
];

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

// --- App State ---
let currentZone = 0;
let isFreeRoam = false;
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
function savePollState() {
  try {
    localStorage.setItem('medpod_2050_poll_v2', JSON.stringify(pollState));
  } catch (_) {}
  update3DPollBars();
}

// --- DOM References ---
const loadingScreen = document.getElementById('loading-screen');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');
const canvasContainer = document.getElementById('canvas-container');
const labelsLayer = document.getElementById('labels-layer');
const panel = document.getElementById('station-panel');
const panelTag = document.getElementById('panel-tag');
const panelTitle = document.getElementById('panel-title');
const panelBody = document.getElementById('panel-body');
const closePanelBtn = document.getElementById('close-panel-btn');
const reopenPanelBtn = document.getElementById('reopen-panel-btn');
const navButtons = document.querySelectorAll('.nav-btn');
const floatingHint = document.getElementById('floating-hint');

closePanelBtn.addEventListener('click', () => {
  panel.classList.add('collapsed');
  reopenPanelBtn.classList.add('visible');
});
reopenPanelBtn.addEventListener('click', () => {
  panel.classList.remove('collapsed');
  reopenPanelBtn.classList.remove('visible');
});

navButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.zone;
    navButtons.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    if (target === 'free') {
      isFreeRoam = true;
      moveToCamera(OVERVIEW_CAM.camPos, OVERVIEW_CAM.lookAt);
      floatingHint.textContent = 'Gallery Overview — Drag to orbit, Scroll to zoom, W A S D to walk';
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
    isFreeRoam = false;
    navButtons.forEach((b) => b.classList.toggle('active', Number(b.dataset.zone) === idx));
    goToZone(idx);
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
  floatingHint.textContent = `Zone ${idx + 1} of 8 — Drag to orbit around models, or use keys 1–8`;
  moveToCamera(z.camPos, z.lookAt);
}

// --- Zone Drawer Renderers ---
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
      <p>Inspect the real 3D <strong>Human Heart</strong> and <strong>Human Brain</strong> models on the white-marble pedestals on your left—representing organ-level regeneration and AI neuro-diagnostics.</p>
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
    renderZone3(container);
  });
  document.getElementById('btn-explode').addEventListener('click', () => {
    isExploded = !isExploded;
    renderZone3(container);
  });
  document.getElementById('btn-labels').addEventListener('click', () => {
    showLabels = !showLabels;
    renderZone3(container);
  });

  container.querySelectorAll('.sub-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      zone3Tab = btn.dataset.tab;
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
        renderZone3(container);
      });
    });
  } else {
    content.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span style="font-size:0.78rem;color:#475569;font-weight:600;">Click a stage to animate the 3D MEDPOD</span>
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
        renderZone3(container);
      });
    });

    document.getElementById('btn-autoplay').addEventListener('click', () => {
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
      <p style="font-size:0.79rem;color:#475569;margin-bottom:10px;">Click any question to expand key arguments for your class debate:</p>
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
        <h4 style="font-size:0.84rem;margin-bottom:8px;color:#065f46;">Follow-Up Scenario: Experimental Gene Therapy</h4>
        <p style="font-size:0.78rem;color:#334155;margin-bottom:8px;">Would you accept experimental gene therapy if it could potentially cure a life-threatening genetic disease?</p>
        ${pollState.geneLabels.map((lbl, i) => {
          const c = pollState.geneVotes[i];
          const pct = Math.round((c / totalGene) * 100);
          return `
            <button class="poll-option" data-gene="${i}" style="margin-bottom:6px;">
              <div class="poll-bar-bg" style="width:${pct}%;background:rgba(5,150,105,0.16);"></div>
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
        renderZone4(container);
      });
    });

    content.querySelectorAll('[data-gene]').forEach((b) => {
      b.addEventListener('click', () => {
        pollState.geneVotes[Number(b.dataset.gene)] += 1;
        savePollState();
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
      updateRoadmap3D();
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

    <div class="action-row" style="margin-bottom:12px;">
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
        <p>A 80 nm biodegradable lipid shell (gold/sapphire spheres) shields fragile mRNA or CRISPR-Cas9 payloads until surface ligands lock onto diseased cell receptors.</p>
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
    renderZone6(container);
  });

  container.querySelectorAll('[data-lab]').forEach((b) => {
    b.addEventListener('click', () => {
      selectedLabTab = b.dataset.lab;
      renderZone6(container);
    });
  });
}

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
      updateGlobe3D();
      renderZone7(container);
    });
  });
}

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

function renderZone8(container) {
  const c = PATIENT_CASES[selectedCaseIdx];
  container.innerHTML = `
    <div class="card gold">
      <h4>Interactive Clinical Case Simulator</h4>
      <p>Select a realistic 2050 patient profile to simulate MEDPOD’s AI triage, targeted intervention, and mandatory human doctor validation.</p>
    </div>

    <div class="sub-tabs">
      ${PATIENT_CASES.map((item, i) => `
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
      updateCaseSimulator3D();
      renderZone8(container);
    });
  });
}

// --- Three.js Scene Setup ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf4f6f9);
scene.fog = new THREE.Fog(0xf4f6f9, 34, 82);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 140);
camera.position.set(ZONES[0].camPos.x, ZONES[0].camPos.y, ZONES[0].camPos.z);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
canvasContainer.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minDistance = 2.0;
controls.maxDistance = 38;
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

// --- Lighting & White Studio HDRI ---
const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfffdf8, 1.45);
sunLight.position.set(12, 24, 14);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 2;
sunLight.shadow.camera.far = 65;
const d = 24;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// Materials
const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a96e, metalness: 0.88, roughness: 0.22 });
const ceramicWhiteMat = new THREE.MeshPhysicalMaterial({
  color: 0xffffff,
  roughness: 0.14,
  metalness: 0.04,
  clearcoat: 1.0,
  clearcoatRoughness: 0.08
});
const matteWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55, metalness: 0.02 });
const glassCanopyMat = new THREE.MeshPhysicalMaterial({
  color: 0xeef8ff,
  transparent: true,
  opacity: 0.34,
  transmission: 0.78,
  thickness: 0.18,
  ior: 1.48,
  roughness: 0.06,
  clearcoat: 1.0,
  side: THREE.DoubleSide
});

// --- Loading Manager ---
const manager = new THREE.LoadingManager();
manager.onProgress = (_url, loaded, total) => {
  const pct = Math.min(100, Math.round((loaded / Math.max(total, 1)) * 100));
  loadingBar.style.width = `${Math.max(15, pct)}%`;
  loadingText.textContent = `Loading Luxury Pavilion & 3D Models (${loaded}/${total})...`;
};
manager.onLoad = () => {
  loadingBar.style.width = '100%';
  loadingText.textContent = 'Entering MEDPOD 2050 Pavilion...';
  setTimeout(() => loadingScreen.classList.add('hidden'), 350);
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
  t.repeat.set(10, 10);
});
marbleDiff.colorSpace = THREE.SRGBColorSpace;

const dracoLoader = new DRACOLoader(manager);
dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
const gltfLoader = new GLTFLoader(manager);
gltfLoader.setDRACOLoader(dracoLoader);

// --- Build White Luxury Rotunda ---
function buildWhitePavilion() {
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(34, 72),
    new THREE.MeshStandardMaterial({
      map: marbleDiff,
      roughnessMap: marbleRough,
      normalMap: marbleNorm,
      roughness: 0.24,
      metalness: 0.04
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Gold floor inlay rings
  [4.35, 11.5, 22.5].forEach((r) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.09, 72), goldMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.012;
    scene.add(ring);
  });

  // 12 Architectural White Columns + Skylight Oculus
  const colGeo = new THREE.CylinderGeometry(0.42, 0.48, 10.5, 24);
  const capGeo = new THREE.CylinderGeometry(0.62, 0.52, 0.35, 24);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const cx = Math.cos(a) * 24.5;
    const cz = Math.sin(a) * 24.5;
    const col = new THREE.Mesh(colGeo, matteWhiteMat);
    col.position.set(cx, 5.25, cz);
    col.castShadow = true;
    col.receiveShadow = true;
    scene.add(col);

    const cap = new THREE.Mesh(capGeo, goldMat);
    cap.position.set(cx, 10.35, cz);
    scene.add(cap);
  }

  const oculus = new THREE.Mesh(
    new THREE.TorusGeometry(9.5, 0.25, 16, 72),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.85 })
  );
  oculus.rotation.x = Math.PI / 2;
  oculus.position.y = 10.5;
  scene.add(oculus);
}

// Helper: normalize loaded model to desired max dimension & flush y=0
function normalizeModel(obj, targetSize) {
  const box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetSize / maxDim;
  obj.scale.multiplyScalar(scale);

  const box2 = new THREE.Box3().setFromObject(obj);
  const center = new THREE.Vector3();
  box2.getCenter(center);
  obj.position.x -= center.x;
  obj.position.z -= center.z;
  obj.position.y -= box2.min.y;
  obj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
}

// Load Real Luxury Interior Furniture & Plants
function loadLuxuryInteriorProps() {
  gltfLoader.load('assets/models/potted_plant_01/potted_plant_01_1k.gltf', (gltf) => {
    const template = gltf.scene;
    normalizeModel(template, 2.2);
    const coords = [
      [-6.8, 0, 5.6],
      [6.8, 0, 5.6],
      [-6.8, 0, -5.6],
      [6.8, 0, -5.6]
    ];
    coords.forEach(([x, y, z]) => {
      const clone = template.clone();
      clone.position.set(x, y, z);
      scene.add(clone);
    });
  });

  gltfLoader.load('assets/models/sofa_03/sofa_03_1k.gltf', (gltf) => {
    const template = gltf.scene;
    normalizeModel(template, 2.6);
    const s1 = template.clone();
    s1.position.set(-4.8, 0, 8.2);
    s1.rotation.y = Math.PI * 0.82;
    scene.add(s1);

    const s2 = template.clone();
    s2.position.set(4.8, 0, 8.2);
    s2.rotation.y = -Math.PI * 0.82;
    scene.add(s2);
  });
}

// Helper: Crisp museum sign texture
function makeMuseumTexture(kicker, title, lines, accent = '#b68d4c') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1024, 680);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 976, 632);

  ctx.fillStyle = accent;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(kicker, 64, 86);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText(title, 64, 150);

  ctx.fillStyle = '#334155';
  ctx.font = '29px sans-serif';
  let y = 230;
  lines.forEach((line) => {
    ctx.fillText(line, 64, y);
    y += 66;
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// --- Zone 1: The Present ---
function buildZone1() {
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
    '#b68d4c'
  );

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 4.3, 0.28),
    [ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }), ceramicWhiteMat]
  );
  wall.position.y = 2.45;
  wall.castShadow = true;
  g.add(wall);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 1.3), ceramicWhiteMat);
  plinth.position.y = 0.175;
  plinth.receiveShadow = true;
  g.add(plinth);
  scene.add(g);
}

// --- Zone 2: Future of Medicine (Real Heart, Real Brain, 3D DNA) ---
let heartShowcase = null;
let brainShowcase = null;
let dnaShowcase = null;

function createDNAHelix(height = 1.6, radius = 0.28, pairs = 14) {
  const group = new THREE.Group();
  const sphereGeo = new THREE.SphereGeometry(0.045, 12, 12);
  const rungGeo = new THREE.CylinderGeometry(0.015, 0.015, radius * 2, 8);
  const matA = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.4, roughness: 0.2 });
  const matB = goldMat;
  const rungMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5, roughness: 0.3 });

  for (let i = 0; i < pairs; i++) {
    const t = i / (pairs - 1);
    const y = (t - 0.5) * height;
    const angle = t * Math.PI * 3.2;
    const x1 = Math.cos(angle) * radius;
    const z1 = Math.sin(angle) * radius;

    const s1 = new THREE.Mesh(sphereGeo, matA);
    s1.position.set(x1, y, z1);
    const s2 = new THREE.Mesh(sphereGeo, matB);
    s2.position.set(-x1, y, -z1);

    const rung = new THREE.Mesh(rungGeo, rungMat);
    rung.position.set(0, y, 0);
    rung.rotation.z = Math.PI / 2;
    rung.rotation.y = -angle;
    group.add(s1, s2, rung);
  }
  return group;
}

function buildZone2() {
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
    '#0284c7'
  );
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 3.6, 0.25),
    [ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, new THREE.MeshStandardMaterial({ map: headerTex, roughness: 0.3 }), ceramicWhiteMat]
  );
  backWall.position.set(0, 2.2, -2.1);
  backWall.castShadow = true;
  g.add(backWall);

  // Three museum vitrine pedestals
  const pedGeo = new THREE.CylinderGeometry(0.85, 0.95, 1.05, 32);
  const trimGeo = new THREE.TorusGeometry(0.86, 0.03, 12, 48);
  [-2.4, 0, 2.4].forEach((px) => {
    const ped = new THREE.Mesh(pedGeo, ceramicWhiteMat);
    ped.position.set(px, 0.525, 0.3);
    ped.castShadow = true;
    ped.receiveShadow = true;
    g.add(ped);

    const trim = new THREE.Mesh(trimGeo, goldMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.set(px, 1.05, 0.3);
    g.add(trim);
  });

  // Center Vitrine: 3D DNA Helix
  dnaShowcase = createDNAHelix(1.35, 0.26, 14);
  dnaShowcase.position.set(0, 1.85, 0.3);
  g.add(dnaShowcase);

  // Left Vitrine: Real Anatomical Heart GLB
  gltfLoader.load('assets/models/heart.glb', (gltf) => {
    heartShowcase = gltf.scene;
    normalizeModel(heartShowcase, 1.05);
    heartShowcase.position.set(-2.4, 1.18, 0.3);
    g.add(heartShowcase);
  });

  // Right Vitrine: Real Anatomical Brain GLB
  gltfLoader.load('assets/models/brain.glb', (gltf) => {
    brainShowcase = gltf.scene;
    normalizeModel(brainShowcase, 0.98);
    brainShowcase.position.set(2.4, 1.22, 0.3);
    g.add(brainShowcase);
  });

  scene.add(g);
}

// --- Zone 3: Centrepiece MEDPOD 2050 ---
let canopyGroup, imagingPart, aiPart, nanoPart, genePart, regenPart, biosensorPart;
let scanPlane, regenBeam, anomalyMarker;
const nanoSwarm = [];
const pinElements = [];

function buildZone3() {
  const dais = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.32, 64), ceramicWhiteMat);
  dais.position.set(0, 0.16, 0);
  dais.receiveShadow = true;
  scene.add(dais);

  const daisTrim = new THREE.Mesh(new THREE.TorusGeometry(4.22, 0.045, 16, 72), goldMat);
  daisTrim.rotation.x = Math.PI / 2;
  daisTrim.position.y = 0.32;
  scene.add(daisTrim);

  // 1. Biosensor Bed & Pearl-White Ceramic Chassis
  biosensorPart = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.56, 1.85), ceramicWhiteMat);
  hull.position.set(0, 0.62, 0);
  hull.castShadow = true;
  hull.receiveShadow = true;
  biosensorPart.add(hull);

  const bedPad = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.14, 1.42),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 })
  );
  bedPad.position.set(0, 0.96, 0);
  biosensorPart.add(bedPad);

  const sensorStrip = new THREE.Mesh(
    new THREE.BoxGeometry(4.34, 0.06, 1.88),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.7 })
  );
  sensorStrip.position.set(0, 0.68, 0);
  biosensorPart.add(sensorStrip);
  scene.add(biosensorPart);

  // 2. Real 3D Human Body Lying Supine Inside MEDPOD
  gltfLoader.load('assets/models/body.glb', (gltf) => {
    const body = gltf.scene;
    const rawBox = new THREE.Box3().setFromObject(body);
    const rawSize = new THREE.Vector3();
    rawBox.getSize(rawSize);

    // Orient tallest dimension along X axis so patient lies supine on the bed
    if (rawSize.y >= rawSize.x && rawSize.y >= rawSize.z) {
      body.rotation.z = Math.PI / 2;
      body.rotation.x = -Math.PI / 2;
    } else if (rawSize.z >= rawSize.x && rawSize.z >= rawSize.y) {
      body.rotation.y = Math.PI / 2;
    }

    const rotatedBox = new THREE.Box3().setFromObject(body);
    const rSize = new THREE.Vector3();
    rotatedBox.getSize(rSize);
    const scale = 1.78 / (Math.max(rSize.x, rSize.y, rSize.z) || 1);
    body.scale.multiplyScalar(scale);

    const finalBox = new THREE.Box3().setFromObject(body);
    const center = new THREE.Vector3();
    finalBox.getCenter(center);
    body.position.x -= center.x;
    body.position.z -= center.z;
    body.position.y += 1.03 - finalBox.min.y;

    body.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
        if (c.material) {
          c.material = c.material.clone();
          c.material.roughness = 0.35;
        }
      }
    });
    scene.add(body);
  });

  // Target Anomaly / Healing Node over torso
  anomalyMarker = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.0, transparent: true, opacity: 0.85 })
  );
  anomalyMarker.position.set(0.15, 1.32, 0.05);
  scene.add(anomalyMarker);

  // 3. Transparent Optical Glass Curved Canopy
  canopyGroup = new THREE.Group();
  canopyGroup.position.set(0, 1.02, -0.82); // Hinge edge at rear
  const glassMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.92, 3.9, 36, 1, true, 0, Math.PI),
    glassCanopyMat
  );
  glassMesh.rotation.z = Math.PI / 2;
  glassMesh.position.set(0, 0, 0.82);
  canopyGroup.add(glassMesh);

  [-1.92, 0, 1.92].forEach((rx) => {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.93, 0.028, 12, 36, Math.PI), goldMat);
    rib.rotation.y = Math.PI / 2;
    rib.position.set(rx, 0, 0.82);
    canopyGroup.add(rib);
  });
  scene.add(canopyGroup);

  // 4. Sliding 360° Imaging Scanner Arch
  imagingPart = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.06, 16, 48), ceramicWhiteMat);
  ring.rotation.y = Math.PI / 2;
  ring.position.y = 1.28;
  const ringTrim = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.02, 12, 48), goldMat);
  ringTrim.rotation.y = Math.PI / 2;
  ringTrim.position.y = 1.28;
  scanPlane = new THREE.Mesh(
    new THREE.CircleGeometry(1.12, 36),
    new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.16, side: THREE.DoubleSide })
  );
  scanPlane.rotation.y = Math.PI / 2;
  scanPlane.position.y = 1.28;
  imagingPart.add(ring, ringTrim, scanPlane);
  scene.add(imagingPart);

  // 5. Medical AI Core Tower
  aiPart = new THREE.Group();
  aiPart.position.set(-2.65, 0.32, 0);
  const aiPed = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 1.8, 24), ceramicWhiteMat);
  aiPed.position.y = 0.9;
  aiPed.castShadow = true;
  const aiCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.9, metalness: 0.5, roughness: 0.15 })
  );
  aiCore.position.y = 2.15;
  aiCore.name = 'aiCore';
  aiPart.add(aiPed, aiCore);
  scene.add(aiPart);

  // 6. Nanomedicine Delivery Swarm
  nanoPart = new THREE.Group();
  for (let i = 0; i < 24; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 10, 10),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xc9a96e : 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.65 })
    );
    nanoSwarm.push({ mesh: p, angle: (i / 24) * Math.PI * 2, radius: 0.35 + (i % 3) * 0.15, yOff: ((i % 5) - 2) * 0.08 });
    nanoPart.add(p);
  }
  scene.add(nanoPart);

  // 7. Gene Therapy Bio-Cartridge Bay (with 3D DNA)
  genePart = new THREE.Group();
  genePart.position.set(1.1, 0.32, 1.28);
  const genePed = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.85, 24), ceramicWhiteMat);
  genePed.position.y = 0.425;
  const dna = createDNAHelix(0.7, 0.14, 10);
  dna.position.y = 1.25;
  genePart.add(genePed, dna);
  scene.add(genePart);

  // 8. Regenerative Medicine Emitter Arm
  regenPart = new THREE.Group();
  regenPart.position.set(-0.35, 0.32, -1.25);
  const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.1, 16), ceramicWhiteMat);
  armBase.position.y = 1.05;
  const armTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 1.35), goldMat);
  armTop.position.set(0, 2.1, 0.6);
  regenBeam = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 1.05, 24, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
  );
  regenBeam.position.set(0.5, 1.55, 1.25);
  regenPart.add(armBase, armTop, regenBeam);
  scene.add(regenPart);

  // Create Floating HTML Pins
  SUBSYSTEMS.forEach((s, i) => {
    const el = document.createElement('button');
    el.className = 'pin-3d';
    el.innerHTML = `<span class="pin-num">${i + 1}</span><span class="pin-label">${s.short}</span>`;
    el.addEventListener('click', () => {
      selectedSubsystem = i;
      zone3Tab = 'subsystems';
      if (currentZone !== 2) {
        isFreeRoam = false;
        navButtons.forEach((b) => b.classList.toggle('active', Number(b.dataset.zone) === 2));
        goToZone(2);
      } else {
        renderZone3(panelBody);
      }
    });
    labelsLayer.appendChild(el);
    pinElements.push(el);
  });
}

// --- Zone 4: Ethical Debate & 3D Poll Podium ---
let pollBars3D = [];

function buildZone4() {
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
    '#b68d4c'
  );

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 4.0, 0.28),
    [ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }), ceramicWhiteMat]
  );
  wall.position.set(0, 2.55, -1.6);
  wall.castShadow = true;
  g.add(wall);

  const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 0.32, 48), ceramicWhiteMat);
  podium.position.set(0, 0.16, 0.7);
  podium.receiveShadow = true;
  g.add(podium);

  const barColors = [0x0284c7, 0xc9a96e, 0xbe123c];
  pollBars3D = barColors.map((col, i) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 1.0, 0.68),
      new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.45, roughness: 0.2, clearcoat: 0.8 })
    );
    bar.position.set(-1.1 + i * 1.1, 0.8, 0.7);
    bar.castShadow = true;
    g.add(bar);
    return bar;
  });

  scene.add(g);
  update3DPollBars();
}

function update3DPollBars() {
  if (!pollBars3D.length) return;
  const maxV = Math.max(...pollState.decisionVotes, 1);
  pollBars3D.forEach((bar, i) => {
    const h = 0.45 + (pollState.decisionVotes[i] / maxV) * 2.4;
    bar.scale.y = h;
    bar.position.y = 0.32 + h / 2;
  });
}

// --- Zone 5: 2025-2050 Medical Roadmap ---
const roadmapOrbs = [];
const roadmapBeams = [];

function buildZone5() {
  const g = new THREE.Group();
  g.position.set(0, 0, 16.5);
  g.rotation.y = Math.PI;

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.36, 1.8), ceramicWhiteMat);
  plinth.position.y = 0.18;
  plinth.receiveShadow = true;
  g.add(plinth);

  const rail = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.06, 0.08), goldMat);
  rail.position.set(0, 0.39, 0.55);
  g.add(rail);

  const years = [
    { yr: '2025', title: 'Clinical AI & CRISPR', l1: '• First CRISPR approvals', l2: '• AI radiology triage', accent: '#0284c7' },
    { yr: '2032', title: 'Smart LNPs & Omics', l1: '• Liquid biopsy cancer scan', l2: '• Organ-targeted LNPs', accent: '#b68d4c' },
    { yr: '2040', title: 'Autonomous Scan Bays', l1: '• 60s whole-body imaging', l2: '• Stem-cell heart scaffolds', accent: '#059669' },
    { yr: '2050', title: 'MEDPOD Universal', l1: '• Unified 5-stage chamber', l2: '• Rural modular clinics', accent: '#d97706' }
  ];

  years.forEach((item, i) => {
    const x = -3.0 + i * 2.0;
    const tex = makeMuseumTexture(`MILESTONE 0${i + 1}`, `${item.yr} · ${item.title}`, [item.l1, item.l2], item.accent);
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 2.25, 0.16),
      [ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.28 }), ceramicWhiteMat]
    );
    slab.position.set(x, 1.5, 0);
    slab.castShadow = true;
    g.add(slab);

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 20, 20),
      new THREE.MeshStandardMaterial({ color: item.accent, emissive: item.accent, emissiveIntensity: 0.7, metalness: 0.3, roughness: 0.2 })
    );
    orb.position.set(x, 2.95, 0);
    g.add(orb);
    roadmapOrbs.push(orb);

    const baseRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.025, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xc9a96e, emissive: 0xc9a96e, emissiveIntensity: 0.25 })
    );
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.set(x, 0.38, 0);
    g.add(baseRing);
    roadmapBeams.push(baseRing);
  });

  scene.add(g);
  updateRoadmap3D();
}

function updateRoadmap3D() {
  roadmapOrbs.forEach((orb, i) => {
    const active = i === selectedMilestone;
    orb.scale.setScalar(active ? 1.45 : 0.9);
    orb.material.emissiveIntensity = active ? 1.6 : 0.45;
  });
  roadmapBeams.forEach((ring, i) => {
    ring.material.emissiveIntensity = i === selectedMilestone ? 1.3 : 0.15;
  });
}

// --- Zone 6: 3D Bioprinting & Nano-Lab ---
let bioprinterHead = null;
let bioScaffold = null;
let lnpModel = null;

function buildZone6() {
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
    '#059669'
  );
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 3.5, 0.25),
    [ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.3 }), ceramicWhiteMat]
  );
  backWall.position.set(0, 2.15, -2.0);
  backWall.castShadow = true;
  g.add(backWall);

  // Two lab benches
  [-1.75, 1.75].forEach((bx) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 1.5), ceramicWhiteMat);
    bench.position.set(bx, 0.5, 0.3);
    bench.castShadow = true;
    bench.receiveShadow = true;
    g.add(bench);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.05, 1.54), goldMat);
    trim.position.set(bx, 1.0, 0.3);
    g.add(trim);
  });

  // Left: 3D Bioprinter Gantry + Scaffold
  const glassCase = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.35, 1.1),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.22, roughness: 0.1 })
  );
  glassCase.position.set(-1.75, 1.7, 0.3);
  g.add(glassCase);

  [-2.35, -1.15].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 12), goldMat);
    post.position.set(px, 1.67, 0.3);
    g.add(post);
  });
  const crossBar = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.08), goldMat);
  crossBar.position.set(-1.75, 2.28, 0.3);
  g.add(crossBar);

  bioprinterHead = new THREE.Group();
  bioprinterHead.position.set(-1.75, 2.12, 0.3);
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 16), goldMat);
  nozzle.rotation.x = Math.PI;
  const laser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.55, 8),
    new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.75 })
  );
  laser.position.y = -0.35;
  bioprinterHead.add(nozzle, laser);
  g.add(bioprinterHead);

  bioScaffold = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.24, 0.07, 72, 12),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.55, roughness: 0.25 })
  );
  bioScaffold.position.set(-1.75, 1.35, 0.3);
  g.add(bioScaffold);

  // Right: Lipid Nanoparticle (LNP) Molecular Model
  lnpModel = new THREE.Group();
  lnpModel.position.set(1.75, 1.82, 0.3);
  const coreRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.03, 12, 36),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.7 })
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
    const sp = new THREE.Mesh(lipidGeo, i % 3 === 0 ? goldMat : new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.4, roughness: 0.2 }));
    sp.position.set(Math.cos(theta) * r * 0.52, y * 0.52, Math.sin(theta) * r * 0.52);
    lnpModel.add(sp);
  }
  g.add(lnpModel);

  scene.add(g);
}

// --- Zone 7: Global Access Holo-Globe ---
let holoGlobe = null;
const globeNodes = [];

function buildZone7() {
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
    '#0284c7'
  );
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 3.6, 0.25),
    [ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.3 }), ceramicWhiteMat]
  );
  wall.position.set(0, 2.25, -1.8);
  wall.castShadow = true;
  g.add(wall);

  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 0.9, 40), ceramicWhiteMat);
  ped.position.set(0, 0.45, 0.4);
  ped.castShadow = true;
  ped.receiveShadow = true;
  g.add(ped);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.035, 12, 48), goldMat);
  trim.rotation.x = Math.PI / 2;
  trim.position.set(0, 0.91, 0.4);
  g.add(trim);

  holoGlobe = new THREE.Group();
  holoGlobe.position.set(0, 2.05, 0.4);

  const innerSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.88, 28, 28),
    new THREE.MeshPhysicalMaterial({ color: 0x0284c7, transparent: true, opacity: 0.32, roughness: 0.15, metalness: 0.2 })
  );
  const wireSphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 2),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.45 })
  );
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.02, 10, 48), goldMat);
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
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.1 })
    );
    node.position.set(Math.cos(theta) * r * 0.93, y * 0.93, Math.sin(theta) * r * 0.93);
    holoGlobe.add(node);
    globeNodes.push(node);
  }

  g.add(holoGlobe);
  scene.add(g);
  updateGlobe3D();
}

function updateGlobe3D() {
  const col = networkMode === 'rural' ? 0x10b981 : networkMode === 'disaster' ? 0xf59e0b : 0x0284c7;
  globeNodes.forEach((n) => {
    n.material.color.setHex(col);
    n.material.emissive.setHex(col);
  });
}

// --- Zone 8: Patient Case Simulator ---
let caseBars3D = [];
let caseTargetOrb = null;
let caseScanRing = null;

function buildZone8() {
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
    '#d97706'
  );
  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 3.6, 0.25),
    [ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, ceramicWhiteMat, new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.3 }), ceramicWhiteMat]
  );
  wall.position.set(0, 2.25, -1.8);
  wall.castShadow = true;
  g.add(wall);

  const consoleBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.85, 1.5), ceramicWhiteMat);
  consoleBase.position.set(0, 0.425, 0.4);
  consoleBase.castShadow = true;
  consoleBase.receiveShadow = true;
  g.add(consoleBase);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(4.44, 0.05, 1.54), goldMat);
  trim.position.set(0, 0.86, 0.4);
  g.add(trim);

  // 3 live metric pillars (Confidence, Precision, Recovery)
  const barColors = [0x0284c7, 0xc9a96e, 0x10b981];
  caseBars3D = barColors.map((col, i) => {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 1.0, 0.42),
      new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.35, roughness: 0.2, clearcoat: 0.7 })
    );
    bar.position.set(-1.3 + i * 0.65, 1.35, 0.4);
    bar.castShadow = true;
    g.add(bar);
    return bar;
  });

  // Holographic target specimen
  caseTargetOrb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.38, 1),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0284c7, emissiveIntensity: 0.75, wireframe: true })
  );
  caseTargetOrb.position.set(1.25, 1.65, 0.4);
  g.add(caseTargetOrb);

  caseScanRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 10, 36), goldMat);
  caseScanRing.rotation.x = Math.PI / 2;
  caseScanRing.position.set(1.25, 1.65, 0.4);
  g.add(caseScanRing);

  scene.add(g);
  updateCaseSimulator3D();
}

function updateCaseSimulator3D() {
  if (!caseBars3D.length) return;
  const c = PATIENT_CASES[selectedCaseIdx];
  const vals = [c.confidence, c.precision, c.recovery];
  caseBars3D.forEach((bar, i) => {
    const h = 0.4 + vals[i] * 1.4;
    bar.scale.y = h;
    bar.position.y = 0.88 + h / 2;
  });
  if (caseTargetOrb) {
    const hex = selectedCaseIdx === 0 ? 0x0284c7 : selectedCaseIdx === 1 ? 0x10b981 : 0xf59e0b;
    caseTargetOrb.material.color.setHex(hex);
    caseTargetOrb.material.emissive.setHex(hex);
  }
}

// --- Keyboard WASD Walk ---
const keys = {};
window.addEventListener('keydown', (e) => { keys[e.code] = true; });
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

function handleKeyboardWalk() {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  const speed = 0.16;
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  dir.y = 0;
  dir.normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();

  let moved = false;
  if (keys['KeyW'] || keys['ArrowUp']) { camera.position.addScaledVector(dir, speed); controls.target.addScaledVector(dir, speed); moved = true; }
  if (keys['KeyS'] || keys['ArrowDown']) { camera.position.addScaledVector(dir, -speed); controls.target.addScaledVector(dir, -speed); moved = true; }
  if (keys['KeyA'] || keys['ArrowLeft']) { camera.position.addScaledVector(right, -speed); controls.target.addScaledVector(right, -speed); moved = true; }
  if (keys['KeyD'] || keys['ArrowRight']) { camera.position.addScaledVector(right, speed); controls.target.addScaledVector(right, speed); moved = true; }
  if (moved) isTransitioning = false;
}

// --- Animation Loop ---
function animate() {
  requestAnimationFrame(animate);
  const t = performance.now() * 0.001;

  handleKeyboardWalk();

  if (isTransitioning) {
    camera.position.lerp(camGoalPos, 0.065);
    controls.target.lerp(camGoalLook, 0.065);
    if (camera.position.distanceTo(camGoalPos) < 0.04) isTransitioning = false;
  }
  controls.update();

  // Zone 2 real specimen animations
  if (dnaShowcase) dnaShowcase.rotation.y = t * 0.55;
  if (heartShowcase) {
    heartShowcase.rotation.y = t * 0.38;
    const beat = 1 + Math.pow(Math.max(0, Math.sin(t * 3.6)), 6) * 0.045;
    heartShowcase.scale.setScalar(beat);
  }
  if (brainShowcase) brainShowcase.rotation.y = -t * 0.32;

  // Zone 3 MEDPOD animations
  if (canopyGroup) {
    const targetRotX = canopyOpen ? -0.95 : 0.0;
    const targetY = isExploded ? 1.85 : 1.02;
    canopyGroup.rotation.x += (targetRotX - canopyGroup.rotation.x) * 0.08;
    canopyGroup.position.y += (targetY - canopyGroup.position.y) * 0.08;
  }

  if (imagingPart) {
    const sweepSpeed = activeStage === 0 ? 1.8 : 0.65;
    imagingPart.position.x = Math.sin(t * sweepSpeed) * 1.45;
    imagingPart.position.y += ((isExploded ? 0.55 : 0) - imagingPart.position.y) * 0.08;
    scanPlane.material.opacity = activeStage === 0 ? 0.34 : 0.1;
  }

  if (aiPart) {
    const core = aiPart.getObjectByName('aiCore');
    if (core) {
      core.rotation.y = t * 1.1;
      core.material.emissiveIntensity = activeStage === 1 || selectedSubsystem === 1 ? 1.45 : 0.65;
    }
  }

  if (nanoSwarm.length) {
    const active = activeStage === 3 || selectedSubsystem === 2;
    nanoSwarm.forEach((n) => {
      n.angle += active ? 0.045 : 0.014;
      n.mesh.position.set(
        0.15 + Math.cos(n.angle) * n.radius,
        1.32 + n.yOff + Math.sin(n.angle * 2) * 0.08,
        Math.sin(n.angle) * n.radius
      );
      n.mesh.visible = active || isExploded;
    });
  }

  if (regenBeam) {
    regenBeam.material.opacity = activeStage === 3 || selectedSubsystem === 4 ? 0.28 + Math.sin(t * 4) * 0.08 : 0.04;
  }

  if (anomalyMarker) {
    if (activeStage === 4) {
      anomalyMarker.material.color.setHex(0x10b981);
      anomalyMarker.material.emissive.setHex(0x10b981);
    } else if (activeStage >= 1) {
      anomalyMarker.material.color.setHex(0xf59e0b);
      anomalyMarker.material.emissive.setHex(0xf59e0b);
    }
  }

  // Zone 5-8 animations
  roadmapOrbs.forEach((orb, i) => {
    orb.position.y = 2.95 + Math.sin(t * 2.0 + i * 0.9) * 0.08;
  });

  if (bioprinterHead && bioprinterRunning) {
    bioprinterHead.position.x = -1.75 + Math.sin(t * 2.2) * 0.36;
    bioprinterHead.position.z = 0.3 + Math.cos(t * 1.4) * 0.22;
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

  if (holoGlobe) {
    holoGlobe.rotation.y = t * 0.28;
  }
  if (caseTargetOrb) {
    caseTargetOrb.rotation.y = t * 0.7;
    caseTargetOrb.rotation.x = t * 0.35;
  }
  if (caseScanRing) {
    caseScanRing.position.y = 1.65 + Math.sin(t * 2.4) * 0.26;
  }

  // Update 3D-tracked floating pins
  const showPins = showLabels && (currentZone === 2 || isFreeRoam);
  pinElements.forEach((el, i) => {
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

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Initialize Scene ---
buildWhitePavilion();
loadLuxuryInteriorProps();
buildZone1();
buildZone2();
buildZone3();
buildZone4();
buildZone5();
buildZone6();
buildZone7();
buildZone8();
goToZone(0);
animate();
