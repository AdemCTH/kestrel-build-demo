const PROJECTS = {
  horizon: {
    code: 'PROJECT REF // KST-2026-014',
    title: 'One Horizon Corporate HQ',
    summary:
      'A 380,000 sq.ft. post-tensioned commercial headquarters with cantilevered plaza, triple-glazed solar-control bronze envelope, and LEED Platinum certification delivered 14 days ahead of lender milestone.',
    area: '380,000 sq.ft',
    system: 'Post-Tensioned Flat Slab',
    variance: '-14 Days Ahead',
    sector: 'Institutional Financial Services',
    img: './assets/hero-tower.jpg',
    alt: 'One Horizon Corporate HQ travertine concrete and bronze glass facade at golden hour',
  },
  meridian: {
    code: 'PROJECT REF // KST-2026-021',
    title: 'Meridian Structural Logistics Atrium',
    summary:
      'A 640,000 sq.ft. composite-steel industrial and commercial distribution campus featuring 42m clear-span diagonal trusses, FM2 superflat floors, and integrated mezzanine command offices.',
    area: '640,000 sq.ft',
    system: 'Long-Span Composite Steel',
    variance: '-9 Days Ahead',
    sector: 'Grade-A Industrial & Cold Chain',
    img: './assets/atrium-steel.jpg',
    alt: 'Meridian structural steel truss commercial atrium illuminated at twilight',
  },
  solis: {
    code: 'PROJECT REF // KST-2026-029',
    title: 'Solis Grade-A R&D Tech Campus',
    summary:
      'Twin interconnected engineering blocks linked by a 36m structural glass skybridge over a terraced rainwater-harvesting courtyard, coordinated at BIM LOD-400 with zero structural RFI delays.',
    area: '510,000 sq.ft',
    system: 'Hybrid RCC + Steel Skybridge',
    variance: 'On Schedule (0 RFI Delays)',
    sector: 'Enterprise Technology & Life Sciences',
    img: './assets/tech-campus.jpg',
    alt: 'Solis Grade-A commercial technology campus with cantilevered glass bridge and concrete courtyard',
  },
};

// 1. Flagship Project Switcher
const tabs = document.querySelectorAll('.tab-btn');
const projectPanel = document.getElementById('projectPanel');
const projectImg = document.getElementById('projectImg');
const projectCode = document.getElementById('projectCode');
const projectTitle = document.getElementById('projectTitle');
const projectSummary = document.getElementById('projectSummary');
const specArea = document.getElementById('specArea');
const specSystem = document.getElementById('specSystem');
const specVariance = document.getElementById('specVariance');
const specSector = document.getElementById('specSector');

let activeProjectKey = 'horizon';

function selectProject(key) {
  const data = PROJECTS[key];
  if (!data) return;
  activeProjectKey = key;

  tabs.forEach((btn) => {
    const isSelected = btn.dataset.project === key;
    btn.classList.toggle('active', isSelected);
    btn.setAttribute('aria-selected', String(isSelected));
    if (isSelected && projectPanel) {
      projectPanel.setAttribute('aria-labelledby', btn.id);
    }
  });

  projectImg.style.opacity = '0.25';
  requestAnimationFrame(() => {
    projectImg.src = data.img;
    projectImg.alt = data.alt;
    projectCode.textContent = data.code;
    projectTitle.textContent = data.title;
    projectSummary.textContent = data.summary;
    specArea.textContent = data.area;
    specSystem.textContent = data.system;
    specVariance.textContent = data.variance;
    specSector.textContent = data.sector;
    projectImg.style.opacity = '1';
  });
}

tabs.forEach((btn) => {
  btn.addEventListener('click', () => selectProject(btn.dataset.project));
});

// 2. Interactive Commercial Tender Scope Estimator
const assetClassEl = document.getElementById('assetClass');
const areaRangeEl = document.getElementById('areaRange');
const areaOutputEl = document.getElementById('areaOutput');
const structureRadios = document.querySelectorAll('input[name="structure"]');

const estMonthsEl = document.getElementById('estMonths');
const estSteelEl = document.getElementById('estSteel');
const phase1Text = document.getElementById('phase1Text');
const phase2Text = document.getElementById('phase2Text');
const phase3Text = document.getElementById('phase3Text');
const phase1Bar = document.getElementById('phase1Bar');
const phase2Bar = document.getElementById('phase2Bar');
const phase3Bar = document.getElementById('phase3Bar');

const ASSET_FACTORS = {
  office: { baseMo: 11, scale: 1.0, steelKgPerSqft: 5.8, label: 'Grade-A Commercial Office Tower' },
  logistics: { baseMo: 8.5, scale: 0.78, steelKgPerSqft: 4.4, label: 'High-Bay Industrial & Logistics Hub' },
  campus: { baseMo: 12, scale: 1.06, steelKgPerSqft: 6.1, label: 'Enterprise Tech & R&D Campus' },
  mixed: { baseMo: 13, scale: 1.12, steelKgPerSqft: 6.4, label: 'Commercial Mixed-Use & Retail Podium' },
};

const STRUCT_FACTORS = {
  pt_rcc: { speed: 1.0, steelMult: 0.92, label: 'Post-Tensioned RCC' },
  composite_steel: { speed: 0.82, steelMult: 1.35, label: 'Composite Structural Steel' },
  precast: { speed: 0.86, steelMult: 0.88, label: 'Precast Industrial Hybrid' },
};

let lastEstimateSummary = '';

function updateEstimate() {
  const assetKey = assetClassEl.value;
  const area = Number(areaRangeEl.value);
  const structKey = document.querySelector('input[name="structure"]:checked')?.value || 'pt_rcc';

  areaOutputEl.textContent = `${area.toLocaleString('en-US')} sq.ft`;

  const af = ASSET_FACTORS[assetKey];
  const sf = STRUCT_FACTORS[structKey];

  const rawMonths = (af.baseMo + (area / 100000) * 2.1 * af.scale) * sf.speed;
  const totalMonths = Math.max(7, Math.round(rawMonths));

  const p1 = Number((totalMonths * 0.22).toFixed(1));
  const p2 = Number((totalMonths * 0.44).toFixed(1));
  const p3 = Number((totalMonths - p1 - p2).toFixed(1));

  const steelMT = Math.round((area * af.steelKgPerSqft * sf.steelMult) / 1000);

  estMonthsEl.textContent = String(totalMonths);
  estSteelEl.textContent = `${steelMT.toLocaleString('en-US')} MT`;
  phase1Text.textContent = `${p1} mo`;
  phase2Text.textContent = `${p2} mo`;
  phase3Text.textContent = `${p3} mo`;
  phase1Bar.style.width = `${Math.round((p1 / totalMonths) * 100)}%`;
  phase2Bar.style.width = `${Math.round((p2 / totalMonths) * 100)}%`;
  phase3Bar.style.width = `${Math.round((p3 / totalMonths) * 100)}%`;

  lastEstimateSummary = `${af.label} · ${area.toLocaleString('en-US')} sq.ft · ${sf.label} (est. ${totalMonths} months, ~${steelMT.toLocaleString('en-US')} MT steel)`;
}

assetClassEl.addEventListener('change', updateEstimate);
areaRangeEl.addEventListener('input', updateEstimate);
structureRadios.forEach((r) => r.addEventListener('change', updateEstimate));
updateEstimate();

// 3. Native <dialog closedby="any"> Modal + Mandatory Safari Light-Dismiss Fallback
const dialog = document.getElementById('tenderDialog');
const dialogContext = document.getElementById('dialogContext');
const projectBrief = document.getElementById('projectBrief');
const tenderForm = document.getElementById('tenderForm');
const tenderStatus = document.getElementById('tenderStatus');

function openTenderDialog(prefillText = '') {
  tenderStatus.textContent = '';
  if (prefillText) {
    dialogContext.textContent = `Pre-loaded scope: ${prefillText}`;
    projectBrief.value = prefillText;
  } else {
    dialogContext.textContent =
      'Share your project scope to receive our institutional credentials, structural case studies, and preliminary BOQ schedule within 48 hours.';
  }
  dialog.showModal();
}

document.getElementById('openTenderTop').addEventListener('click', () => openTenderDialog());
document.getElementById('openTenderFooter').addEventListener('click', () => openTenderDialog());
document.getElementById('openTenderWithEstimate').addEventListener('click', () =>
  openTenderDialog(lastEstimateSummary)
);
document.getElementById('openTenderFromProject').addEventListener('click', () => {
  const p = PROJECTS[activeProjectKey];
  openTenderDialog(`Reference build similar to ${p.title} (${p.area}, ${p.system})`);
});

document.getElementById('closeTenderBtn').addEventListener('click', () => dialog.close());
document.getElementById('cancelTenderBtn').addEventListener('click', () => dialog.close());

// Mandatory fallback for browsers without native closedby="any" support (e.g., Safari)
if (!('closedBy' in HTMLDialogElement.prototype)) {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!inside) dialog.close();
  });
}

tenderForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const company = document.getElementById('clientCompany').value.trim();
  tenderStatus.textContent = `Pre-qualification inquiry logged for ${company || 'your team'}. In production, this submits directly to your CRM or procurement inbox.`;
});

// 4. IntersectionObserver fallback for browsers without CSS scroll-driven view() timelines
if (
  !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
  matchMedia('(prefers-reduced-motion: no-preference)').matches
) {
  const blocks = document.querySelectorAll('.reveal-block');
  blocks.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(22px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });
  const io = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );
  blocks.forEach((el) => io.observe(el));
}
