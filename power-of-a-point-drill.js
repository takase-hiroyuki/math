// =========================================================================
// Exact Geometry Builders (all intersections & circle points computed exactly)
// =========================================================================
const f = n => Number(n.toFixed(2));
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

function lineCircleIntersections(O, r, P, dx, dy) {
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const fx = P.x - O.x, fy = P.y - O.y;
  const b = 2 * (fx * ux + fy * uy);
  const c = fx * fx + fy * fy - r * r;
  const disc = Math.max(0, b * b - 4 * c);
  const sq = Math.sqrt(disc);
  const t1 = (-b - sq) / 2;
  const t2 = (-b + sq) / 2;
  return [
    { x: P.x + t1 * ux, y: P.y + t1 * uy, t: t1 },
    { x: P.x + t2 * ux, y: P.y + t2 * uy, t: t2 }
  ];
}

function circleCircleIntersections(O1, r1, O2, r2) {
  const d = dist(O1, O2);
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const mx = O1.x + a * (O2.x - O1.x) / d;
  const my = O1.y + a * (O2.y - O1.y) / d;
  const rx = -(O2.y - O1.y) * (h / d);
  const ry = (O2.x - O1.x) * (h / d);
  const p1 = { x: mx + rx, y: my + ry };
  const p2 = { x: mx - rx, y: my - ry };
  return p1.y < p2.y ? [p1, p2] : [p2, p1];
}

function svgInternalChords(O, r, P, ang1Deg, ang2Deg, opts = {}) {
  const rad1 = ang1Deg * Math.PI / 180;
  const rad2 = ang2Deg * Math.PI / 180;
  const [A, B] = lineCircleIntersections(O, r, P, Math.cos(rad1), Math.sin(rad1));
  const [D, C] = lineCircleIntersections(O, r, P, Math.cos(rad2), Math.sin(rad2));
  let out = `<circle cx="${f(O.x)}" cy="${f(O.y)}" r="${f(r)}" fill="none" class="${opts.dashedCircle ? 'svg-aux' : 'svg-circle'}"/>`;
  out += `<line x1="${f(A.x)}" y1="${f(A.y)}" x2="${f(B.x)}" y2="${f(B.y)}" class="svg-chord"/>`;
  out += `<line x1="${f(C.x)}" y1="${f(C.y)}" x2="${f(D.x)}" y2="${f(D.y)}" class="${opts.highlightCD ? 'svg-highlight' : 'svg-chord'}"/>`;
  out += `<circle cx="${f(P.x)}" cy="${f(P.y)}" r="5" class="svg-pt-center"/>`;
  out += `<circle cx="${f(A.x)}" cy="${f(A.y)}" r="5" class="svg-pt"/>`;
  out += `<circle cx="${f(B.x)}" cy="${f(B.y)}" r="5" class="svg-pt"/>`;
  out += `<circle cx="${f(C.x)}" cy="${f(C.y)}" r="5" class="svg-pt"/>`;
  out += `<circle cx="${f(D.x)}" cy="${f(D.y)}" r="5" class="svg-pt"/>`;
  out += `<text x="${f(P.x - 13)}" y="${f(P.y + 18)}" class="svg-label-center">P</text>`;
  out += `<text x="${f(A.x - 15)}" y="${f(A.y + 2)}" class="svg-label-pt">A</text>`;
  out += `<text x="${f(B.x + 8)}" y="${f(B.y + 6)}" class="svg-label-pt">B</text>`;
  out += `<text x="${f(C.x - 14)}" y="${f(C.y + 14)}" class="svg-label-pt">C</text>`;
  out += `<text x="${f(D.x + 6)}" y="${f(D.y - 8)}" class="svg-label-pt">D</text>`;
  if (opts.badges) {
    const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
    const mPA = mid(P, A), mPB = mid(P, B), mPC = mid(P, C), mPD = mid(P, D);
    out += `<rect x="${f(mPA.x - 12)}" y="${f(mPA.y - 22)}" width="24" height="18" rx="4" class="svg-badge-box"/><text x="${f(mPA.x)}" y="${f(mPA.y - 9)}" text-anchor="middle" class="svg-badge-text">${opts.badges.PA}</text>`;
    out += `<rect x="${f(mPB.x - 12)}" y="${f(mPB.y - 22)}" width="24" height="18" rx="4" class="svg-badge-box"/><text x="${f(mPB.x)}" y="${f(mPB.y - 9)}" text-anchor="middle" class="svg-badge-text">${opts.badges.PB}</text>`;
    out += `<rect x="${f(mPC.x - 26)}" y="${f(mPC.y - 9)}" width="24" height="18" rx="4" class="svg-badge-box"/><text x="${f(mPC.x - 14)}" y="${f(mPC.y + 4)}" text-anchor="middle" class="svg-badge-text">${opts.badges.PC}</text>`;
    out += `<rect x="${f(mPD.x + 4)}" y="${f(mPD.y - 9)}" width="24" height="18" rx="4" class="svg-badge-box"/><text x="${f(mPD.x + 16)}" y="${f(mPD.y + 4)}" text-anchor="middle" class="svg-badge-text">${opts.badges.PD}</text>`;
  }
  return out;
}

function svgDiameterChord(O, r, opDist, angDeg) {
  const C = { x: O.x - r, y: O.y };
  const D = { x: O.x + r, y: O.y };
  const P = { x: O.x + opDist, y: O.y };
  const rad = angDeg * Math.PI / 180;
  const [A, B] = lineCircleIntersections(O, r, P, Math.cos(rad), Math.sin(rad));
  return `
    <circle cx="${f(O.x)}" cy="${f(O.y)}" r="${f(r)}" fill="none" class="svg-circle"/>
    <line x1="${f(C.x)}" y1="${f(C.y)}" x2="${f(D.x)}" y2="${f(D.y)}" class="svg-aux"/>
    <line x1="${f(A.x)}" y1="${f(A.y)}" x2="${f(B.x)}" y2="${f(B.y)}" class="svg-chord"/>
    <circle cx="${f(O.x)}" cy="${f(O.y)}" r="5" class="svg-pt-center"/>
    <circle cx="${f(P.x)}" cy="${f(P.y)}" r="5" class="svg-pt-center"/>
    <circle cx="${f(C.x)}" cy="${f(C.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(D.x)}" cy="${f(D.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(A.x)}" cy="${f(A.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(B.x)}" cy="${f(B.y)}" r="5" class="svg-pt"/>
    <text x="${f(O.x)}" y="${f(O.y - 12)}" text-anchor="middle" class="svg-label-center">O</text>
    <text x="${f(P.x + 8)}" y="${f(P.y - 10)}" class="svg-label-center">P</text>
    <text x="${f(C.x - 16)}" y="${f(C.y + 5)}" class="svg-label-pt">C</text>
    <text x="${f(D.x + 8)}" y="${f(D.y + 5)}" class="svg-label-pt">D</text>
    <text x="${f(A.x)}" y="${f(A.y - 10)}" text-anchor="middle" class="svg-label-pt">A</text>
    <text x="${f(B.x + 6)}" y="${f(B.y + 18)}" class="svg-label-pt">B</text>
  `;
}

function svgTwoSecants(O, r, P, ang1Deg, ang2Deg, opts = {}) {
  const rad1 = ang1Deg * Math.PI / 180;
  const rad2 = ang2Deg * Math.PI / 180;
  const [A, B] = lineCircleIntersections(O, r, P, Math.cos(rad1), Math.sin(rad1));
  const [C, D] = lineCircleIntersections(O, r, P, Math.cos(rad2), Math.sin(rad2));
  let out = `<circle cx="${f(O.x)}" cy="${f(O.y)}" r="${f(r)}" fill="none" class="${opts.dashedCircle ? 'svg-aux' : 'svg-circle'}"/>`;
  out += `<line x1="${f(P.x)}" y1="${f(P.y)}" x2="${f(B.x)}" y2="${f(B.y)}" class="svg-line"/>`;
  out += `<line x1="${f(P.x)}" y1="${f(P.y)}" x2="${f(D.x)}" y2="${f(D.y)}" class="${opts.highlightCD ? 'svg-highlight' : 'svg-line'}"/>`;
  if (opts.cyclicQuad) {
    out += `<line x1="${f(A.x)}" y1="${f(A.y)}" x2="${f(C.x)}" y2="${f(C.y)}" class="svg-chord"/>`;
    out += `<line x1="${f(B.x)}" y1="${f(B.y)}" x2="${f(D.x)}" y2="${f(D.y)}" class="svg-chord"/>`;
  }
  if (opts.showCenter) {
    out += `<circle cx="${f(O.x)}" cy="${f(O.y)}" r="4.5" class="svg-pt-center"/>`;
    out += `<text x="${f(O.x)}" y="${f(O.y + 20)}" text-anchor="middle" class="svg-label-center">O</text>`;
  }
  out += `<circle cx="${f(P.x)}" cy="${f(P.y)}" r="5" class="svg-pt-center"/>`;
  out += `<circle cx="${f(A.x)}" cy="${f(A.y)}" r="5" class="svg-pt"/>`;
  out += `<circle cx="${f(B.x)}" cy="${f(B.y)}" r="5" class="svg-pt"/>`;
  out += `<circle cx="${f(C.x)}" cy="${f(C.y)}" r="5" class="svg-pt"/>`;
  out += `<circle cx="${f(D.x)}" cy="${f(D.y)}" r="5" class="svg-pt"/>`;
  out += `<text x="${f(P.x - 16)}" y="${f(P.y + 5)}" class="svg-label-center">P</text>`;
  out += `<text x="${f(A.x - 4)}" y="${f(A.y - 11)}" class="svg-label-pt">A</text>`;
  out += `<text x="${f(B.x + 8)}" y="${f(B.y + 2)}" class="svg-label-pt">B</text>`;
  out += `<text x="${f(C.x - 4)}" y="${f(C.y + 20)}" class="svg-label-pt">${opts.swapCD ? 'D' : 'C'}</text>`;
  out += `<text x="${f(D.x + 8)}" y="${f(D.y + 8)}" class="svg-label-pt">${opts.swapCD ? 'C' : 'D'}</text>`;
  return out;
}

function svgSecantAndTangent(O, r, P, angSecDeg, opts = {}) {
  const rad = angSecDeg * Math.PI / 180;
  const [A, B] = lineCircleIntersections(O, r, P, Math.cos(rad), Math.sin(rad));
  const d = dist(O, P);
  const alpha = Math.acos(r / d);
  const baseAng = Math.atan2(P.y - O.y, P.x - O.x);
  const T = { x: O.x + r * Math.cos(baseAng - alpha), y: O.y + r * Math.sin(baseAng - alpha) };
  let out = `<circle cx="${f(O.x)}" cy="${f(O.y)}" r="${f(r)}" fill="none" class="${opts.dashedCircle ? 'svg-aux' : 'svg-circle'}"/>`;
  out += `<line x1="${f(P.x)}" y1="${f(P.y)}" x2="${f(B.x)}" y2="${f(B.y)}" class="${opts.highlightSec ? 'svg-highlight' : 'svg-line'}"/>`;
  out += `<line x1="${f(P.x)}" y1="${f(P.y)}" x2="${f(T.x)}" y2="${f(T.y)}" class="${opts.highlightTan ? 'svg-highlight' : 'svg-line'}"/>`;
  if (opts.showCenter) {
    out += `<circle cx="${f(O.x)}" cy="${f(O.y)}" r="4.5" class="svg-pt-center"/>`;
    out += `<text x="${f(O.x)}" y="${f(O.y - 12)}" text-anchor="middle" class="svg-label-center">O</text>`;
  }
  out += `<circle cx="${f(P.x)}" cy="${f(P.y)}" r="5" class="svg-pt-center"/>`;
  out += `<circle cx="${f(A.x)}" cy="${f(A.y)}" r="5" class="svg-pt"/>`;
  out += `<circle cx="${f(B.x)}" cy="${f(B.y)}" r="5" class="svg-pt"/>`;
  out += `<circle cx="${f(T.x)}" cy="${f(T.y)}" r="5" class="svg-pt"/>`;
  out += `<text x="${f(P.x - 16)}" y="${f(P.y + 5)}" class="svg-label-center">P</text>`;
  out += `<text x="${f(A.x - 4)}" y="${f(A.y - 11)}" class="svg-label-pt">A</text>`;
  out += `<text x="${f(B.x + 8)}" y="${f(B.y + 4)}" class="svg-label-pt">B</text>`;
  out += `<text x="${f(T.x)}" y="${f(T.y + 20)}" text-anchor="middle" class="svg-label-pt">T</text>`;
  return out;
}

function svgTwoCirclesRadicalSecants() {
  const O1 = { x: 170, y: 175 }, r1 = 68;
  const O2 = { x: 255, y: 175 }, r2 = 60;
  const [A, B] = circleCircleIntersections(O1, r1, O2, r2);
  const P = { x: A.x, y: 45 };
  const angL = 124 * Math.PI / 180;
  const [C, D] = lineCircleIntersections(O1, r1, P, Math.cos(angL), Math.sin(angL));
  const angR = 56 * Math.PI / 180;
  const [E, F] = lineCircleIntersections(O2, r2, P, Math.cos(angR), Math.sin(angR));
  return `
    <circle cx="${O1.x}" cy="${O1.y}" r="${r1}" fill="none" class="svg-circle"/>
    <circle cx="${O2.x}" cy="${O2.y}" r="${r2}" fill="none" class="svg-circle"/>
    <line x1="${f(P.x)}" y1="${f(P.y)}" x2="${f(B.x)}" y2="${f(B.y + 28)}" class="svg-line"/>
    <line x1="${f(P.x)}" y1="${f(P.y)}" x2="${f(D.x)}" y2="${f(D.y)}" class="svg-line"/>
    <line x1="${f(P.x)}" y1="${f(P.y)}" x2="${f(F.x)}" y2="${f(F.y)}" class="svg-line"/>
    <circle cx="${f(P.x)}" cy="${f(P.y)}" r="5" class="svg-pt-center"/>
    <circle cx="${f(A.x)}" cy="${f(A.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(B.x)}" cy="${f(B.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(C.x)}" cy="${f(C.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(D.x)}" cy="${f(D.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(E.x)}" cy="${f(E.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(F.x)}" cy="${f(F.y)}" r="5" class="svg-pt"/>
    <text x="${f(P.x + 12)}" y="${f(P.y + 5)}" class="svg-label-center">P</text>
    <text x="${f(A.x + 10)}" y="${f(A.y + 2)}" class="svg-label-pt">A</text>
    <text x="${f(B.x + 10)}" y="${f(B.y + 10)}" class="svg-label-pt">B</text>
    <text x="${f(C.x - 16)}" y="${f(C.y - 2)}" class="svg-label-pt">C</text>
    <text x="${f(D.x - 16)}" y="${f(D.y + 8)}" class="svg-label-pt">D</text>
    <text x="${f(E.x + 10)}" y="${f(E.y - 2)}" class="svg-label-pt">E</text>
    <text x="${f(F.x + 10)}" y="${f(F.y + 8)}" class="svg-label-pt">F</text>
  `;
}

function svgTwoCirclesRadicalTangents() {
  const O1 = { x: 175, y: 175 }, r1 = 68;
  const O2 = { x: 255, y: 175 }, r2 = 56;
  const [A, B] = circleCircleIntersections(O1, r1, O2, r2);
  const P = { x: A.x, y: 45 };
  const d1 = dist(O1, P), a1 = Math.acos(r1 / d1), b1 = Math.atan2(P.y - O1.y, P.x - O1.x);
  const T1 = { x: O1.x + r1 * Math.cos(b1 - a1), y: O1.y + r1 * Math.sin(b1 - a1) };
  const d2 = dist(O2, P), a2 = Math.acos(r2 / d2), b2 = Math.atan2(P.y - O2.y, P.x - O2.x);
  const T2 = { x: O2.x + r2 * Math.cos(b2 + a2), y: O2.y + r2 * Math.sin(b2 + a2) };
  return `
    <circle cx="${O1.x}" cy="${O1.y}" r="${r1}" fill="none" class="svg-circle"/>
    <circle cx="${O2.x}" cy="${O2.y}" r="${r2}" fill="none" class="svg-circle"/>
    <line x1="${f(P.x)}" y1="${f(P.y)}" x2="${f(B.x)}" y2="${f(B.y + 28)}" class="svg-line"/>
    <line x1="${f(P.x)}" y1="${f(P.y)}" x2="${f(T1.x)}" y2="${f(T1.y)}" class="svg-highlight"/>
    <line x1="${f(P.x)}" y1="${f(P.y)}" x2="${f(T2.x)}" y2="${f(T2.y)}" class="svg-highlight"/>
    <circle cx="${f(P.x)}" cy="${f(P.y)}" r="5" class="svg-pt-center"/>
    <circle cx="${f(A.x)}" cy="${f(A.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(B.x)}" cy="${f(B.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(T1.x)}" cy="${f(T1.y)}" r="5" class="svg-pt"/>
    <circle cx="${f(T2.x)}" cy="${f(T2.y)}" r="5" class="svg-pt"/>
    <text x="${f(P.x + 12)}" y="${f(P.y + 5)}" class="svg-label-center">P</text>
    <text x="${f(A.x + 10)}" y="${f(A.y + 2)}" class="svg-label-pt">A</text>
    <text x="${f(B.x + 10)}" y="${f(B.y + 10)}" class="svg-label-pt">B</text>
    <text x="${f(T1.x - 16)}" y="${f(T1.y + 2)}" class="svg-label-pt">T</text>
    <text x="${f(T2.x + 10)}" y="${f(T2.y + 2)}" class="svg-label-pt">T'</text>
  `;
}

const DIAGRAM_BUILDERS = {
  internalChords: ({ O, r, P, ang1Deg, ang2Deg, opts }) =>
    svgInternalChords(O, r, P, ang1Deg, ang2Deg, opts),
  diameterChord: ({ O, r, opDist, angDeg }) =>
    svgDiameterChord(O, r, opDist, angDeg),
  twoSecants: ({ O, r, P, ang1Deg, ang2Deg, opts }) =>
    svgTwoSecants(O, r, P, ang1Deg, ang2Deg, opts),
  secantAndTangent: ({ O, r, P, angSecDeg, opts }) =>
    svgSecantAndTangent(O, r, P, angSecDeg, opts),
  twoCirclesRadicalTangents: () => svgTwoCirclesRadicalTangents(),
  twoCirclesRadicalSecants: () => svgTwoCirclesRadicalSecants()
};

function renderQuestionDiagram(q) {
  if (!q.diagram) return q.svg || '';
  const builder = DIAGRAM_BUILDERS[q.diagram.type];
  return builder ? builder(q.diagram) : '';
}

// =========================================================================
// External Step JSON Loader & URL Hash Routing
// =========================================================================
const STEP_FILES = [
  'power-of-a-point-drill-step1.json',
  'power-of-a-point-drill-step2.json',
  'power-of-a-point-drill-step3.json',
  'power-of-a-point-drill-step4.json'
];

let STAGES = [];

const appState = { stageIdx: 0, questionIdx: 0, results: {}, hintOpen: false, refOpen: true, optionOrders: {} };

function shuffledIndices(n) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function buildOptionOrders() {
  STAGES.forEach(s => s.questions.forEach(q => { appState.optionOrders[q.id] = shuffledIndices(q.options.length); }));
}
function getCurrentStage() { return STAGES[appState.stageIdx]; }
function getCurrentQuestion() { return getCurrentStage().questions[appState.questionIdx]; }

function applyHashFromUrl() {
  const raw = decodeURIComponent(window.location.hash.replace(/^#/, '')).trim().toLowerCase();
  if (!raw || !STAGES.length) return false;

  // 1. 問題ID直接一致（例: #pp1_1, #pp4_5）
  for (let sIdx = 0; sIdx < STAGES.length; sIdx++) {
    const qIdx = STAGES[sIdx].questions.findIndex(q => q.id.toLowerCase() === raw);
    if (qIdx !== -1) {
      appState.stageIdx = sIdx;
      appState.questionIdx = qIdx;
      appState.hintOpen = false;
      return true;
    }
  }

  // 2. ステップ＋問題番号指定（例: #step1_q2, #pp2-3, #1-2）
  const m = raw.match(/^(?:step|pp)?(\d+)[-_]q?(\d+)$/i);
  if (m) {
    const sIdx = Number(m[1]) - 1;
    const qIdx = Number(m[2]) - 1;
    if (STAGES[sIdx] && STAGES[sIdx].questions[qIdx]) {
      appState.stageIdx = sIdx;
      appState.questionIdx = qIdx;
      appState.hintOpen = false;
      return true;
    }
  }

  // 3. 通し番号指定（例: #q1 〜 #q20）
  const mq = raw.match(/^q(\d+)$/i);
  if (mq) {
    let rem = Number(mq[1]) - 1;
    if (rem >= 0) {
      for (let sIdx = 0; sIdx < STAGES.length; sIdx++) {
        if (rem < STAGES[sIdx].questions.length) {
          appState.stageIdx = sIdx;
          appState.questionIdx = rem;
          appState.hintOpen = false;
          return true;
        }
        rem -= STAGES[sIdx].questions.length;
      }
    }
  }

  // 4. ステップ番号のみ指定（例: #step2）
  const ms = raw.match(/^step(\d+)$/i);
  if (ms) {
    const sIdx = Number(ms[1]) - 1;
    if (STAGES[sIdx]) {
      appState.stageIdx = sIdx;
      appState.questionIdx = 0;
      appState.hintOpen = false;
      return true;
    }
  }
  return false;
}

function syncUrlHash(pushHistory = false) {
  if (!STAGES.length) return;
  const q = getCurrentQuestion();
  if (!q || !q.id) return;
  const targetHash = '#' + q.id;
  if (window.location.hash.toLowerCase() !== targetHash.toLowerCase()) {
    if (pushHistory && window.history && window.history.pushState) {
      window.history.pushState(null, '', targetHash);
    } else if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', targetHash);
    } else {
      window.location.hash = q.id;
    }
  }
}

function navigateTo(stageIdx, questionIdx, pushHistory = true) {
  if (!STAGES[stageIdx] || !STAGES[stageIdx].questions[questionIdx]) return;
  appState.stageIdx = stageIdx;
  appState.questionIdx = questionIdx;
  appState.hintOpen = false;
  syncUrlHash(pushHistory);
  renderAll();
}

function renderAll() {
  if (!STAGES.length) return;
  syncUrlHash(false);
  const st = getCurrentStage();
  const q = getCurrentQuestion();
  const res = appState.results[q.id];

  let totalCleared = 0;
  let totalQuestions = 0;
  STAGES.forEach((stage, i) => {
    totalQuestions += stage.questions.length;
    const cleared = stage.questions.filter(sq => appState.results[sq.id]?.status === 'correct').length;
    totalCleared += cleared;
    const card = document.getElementById(`stage-btn-${i}`);
    const pill = document.getElementById(`stage-pill-${i}`);
    card.classList.toggle('is-active', i === appState.stageIdx);
    card.classList.toggle('is-complete', cleared === stage.questions.length);
    pill.textContent = `${cleared} / ${stage.questions.length}`;
  });

  document.getElementById('total-cleared').textContent = `${totalCleared} / ${totalQuestions}`;
  document.getElementById('total-score').textContent = `${totalCleared * 5} / ${totalQuestions * 5}点`;
  document.getElementById('current-step-label').textContent = st.label;

  const dotsEl = document.getElementById('q-dots-container');
  dotsEl.innerHTML = '';
  st.questions.forEach((sq, i) => {
    const sr = appState.results[sq.id];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'q-dot';
    if (i === appState.questionIdx) btn.classList.add('is-current');
    if (sr?.status === 'correct') btn.classList.add('is-correct');
    else if (sr?.status === 'wrong') btn.classList.add('is-wrong');
    btn.textContent = `Q${i + 1}${sr?.status === 'correct' ? ' ✓' : (sr?.status === 'wrong' ? ' !' : '')}`;
    btn.onclick = () => navigateTo(appState.stageIdx, i, true);
    dotsEl.appendChild(btn);
  });

  document.getElementById('q-index-badge').textContent = `${st.label} · Q${appState.questionIdx + 1} / ${st.questions.length}（#${q.id}）`;
  document.getElementById('q-title').textContent = q.title;
  document.getElementById('q-prompt').textContent = q.prompt;
  document.getElementById('geo-svg').innerHTML = renderQuestionDiagram(q);

  const grid = document.getElementById('options-grid');
  grid.innerHTML = '';
  const useTwoCol = q.options.every(opt => opt.label.length <= 16);
  grid.classList.toggle('two-col', useTwoCol);
  const isSolved = res?.status === 'correct';
  const letters = ['A', 'B', 'C', 'D'];
  appState.optionOrders[q.id].forEach((origIdx, dispIdx) => {
    const opt = q.options[origIdx];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-btn';
    if (res?.selectedIdx === origIdx) btn.classList.add(opt.correct ? 'is-correct' : 'is-wrong');
    else if (isSolved && opt.correct) btn.classList.add('is-correct');
    btn.disabled = isSolved;
    btn.innerHTML = `<span class="option-key">${letters[dispIdx]}</span><span class="option-body">${opt.label}</span>`;
    btn.onclick = () => {
      appState.results[q.id] = { status: opt.correct ? 'correct' : 'wrong', selectedIdx: origIdx };
      renderAll();
    };
    grid.appendChild(btn);
  });

  const hintBox = document.getElementById('hint-box');
  const hintBtn = document.getElementById('btn-hint');
  hintBox.style.display = appState.hintOpen ? 'block' : 'none';
  hintBox.textContent = q.hint;
  hintBtn.textContent = appState.hintOpen ? 'ヒントを隠す' : 'ヒントを見る';

  const fbBox = document.getElementById('feedback-box');
  const fbHead = document.getElementById('feedback-head');
  const fbText = document.getElementById('feedback-text');
  const nextBtn = document.getElementById('btn-next-q');
  if (!res) {
    fbBox.style.display = 'none';
  } else {
    fbBox.style.display = 'block';
    fbBox.classList.remove('is-correct', 'is-wrong');
    if (res.status === 'correct') {
      fbBox.classList.add('is-correct');
      fbHead.textContent = '正解！（+5点）';
      fbText.textContent = q.explanation;
      const isLastAll = appState.stageIdx === STAGES.length - 1 && appState.questionIdx === st.questions.length - 1;
      nextBtn.style.display = isLastAll ? 'none' : 'inline-flex';
      nextBtn.textContent = appState.questionIdx < st.questions.length - 1 ? '次の問題へ →' : '次のステップへ →';
    } else {
      fbBox.classList.add('is-wrong');
      fbHead.textContent = 'おしい！もう一度確認しよう';
      fbText.textContent = 'ヒントや図の基準点 P からの距離を確認して、別の選択肢を選んでみよう。';
      nextBtn.style.display = 'none';
    }
  }

  const banner = document.getElementById('stage-summary-banner');
  const allStageCleared = st.questions.every(sq => appState.results[sq.id]?.status === 'correct');
  if (!allStageCleared) {
    banner.style.display = 'none';
  } else {
    banner.style.display = 'grid';
    const all20 = STAGES.every(s => s.questions.every(sq => appState.results[sq.id]?.status === 'correct'));
    if (all20) {
      document.getElementById('summary-badge').textContent = 'ALL MASTERED · 100点満点';
      document.getElementById('summary-title').textContent = '全4ステップ（20問）完全制覇！100点満点！';
      document.getElementById('summary-body').textContent = '調布北高、完全制覇おめでとう！「方べき定理」の重要パターンをすべてマスターしました。';
      document.getElementById('btn-summary-next').style.display = 'none';
    } else if (appState.stageIdx < STAGES.length - 1) {
      document.getElementById('summary-badge').textContent = `${st.label} CLEAR`;
      document.getElementById('summary-title').textContent = `${st.label}「${st.title}」クリア！`;
      document.getElementById('summary-body').textContent = 'このステップの5問をすべてマスターしました（25点獲得）。次のステップへ進みましょう。';
      document.getElementById('btn-summary-next').style.display = 'inline-flex';
    } else {
      document.getElementById('summary-badge').textContent = `${st.label} CLEAR`;
      document.getElementById('summary-title').textContent = `${st.label} クリア！`;
      document.getElementById('summary-body').textContent = '上のステップカードから未クリアのステップにも挑戦して全問制覇を目指そう。';
      document.getElementById('btn-summary-next').style.display = 'none';
    }
  }

  const refSec = document.getElementById('ref-section');
  const refBtn = document.getElementById('btn-toggle-ref');
  refSec.style.display = appState.refOpen ? 'grid' : 'none';
  refBtn.textContent = appState.refOpen ? '早見表を閉じる' : '早見表を見る';
}

[0, 1, 2, 3].forEach(i => {
  document.getElementById(`stage-btn-${i}`).onclick = () => {
    if (!STAGES[i]) return;
    navigateTo(i, 0, true);
  };
});
document.getElementById('btn-hint').onclick = () => { appState.hintOpen = !appState.hintOpen; renderAll(); };
document.getElementById('btn-next-q').onclick = () => {
  const st = getCurrentStage();
  if (appState.questionIdx < st.questions.length - 1) {
    navigateTo(appState.stageIdx, appState.questionIdx + 1, true);
  } else if (appState.stageIdx < STAGES.length - 1) {
    navigateTo(appState.stageIdx + 1, 0, true);
  }
};
document.getElementById('btn-summary-next').onclick = () => {
  if (appState.stageIdx < STAGES.length - 1) {
    navigateTo(appState.stageIdx + 1, 0, true);
  }
};
document.getElementById('btn-toggle-ref').onclick = () => {
  appState.refOpen = !appState.refOpen; renderAll();
  if (appState.refOpen) document.getElementById('ref-section').scrollIntoView({ behavior: 'smooth' });
};
document.getElementById('btn-reset').onclick = function() {
  if (this.dataset.armed !== 'true') {
    this.dataset.armed = 'true'; this.textContent = 'もう一度押して確定';
    setTimeout(() => { this.dataset.armed = 'false'; this.textContent = '進捗をリセット'; }, 3500);
    return;
  }
  this.dataset.armed = 'false'; this.textContent = '進捗をリセット';
  appState.results = {};
  buildOptionOrders();
  navigateTo(0, 0, true);
};

const copyLinkBtn = document.getElementById('btn-copy-link');
if (copyLinkBtn) {
  copyLinkBtn.onclick = async () => {
    syncUrlHash(false);
    try {
      await navigator.clipboard.writeText(window.location.href);
      copyLinkBtn.textContent = 'コピー完了 ✓';
      setTimeout(() => { copyLinkBtn.textContent = '問題URLをコピー'; }, 2000);
    } catch {
      copyLinkBtn.textContent = window.location.hash;
      setTimeout(() => { copyLinkBtn.textContent = '問題URLをコピー'; }, 2500);
    }
  };
}

window.addEventListener('hashchange', () => {
  if (applyHashFromUrl()) renderAll();
});
window.addEventListener('popstate', () => {
  if (applyHashFromUrl()) renderAll();
});

async function initApp() {
  try {
    const loaded = await Promise.all(
      STEP_FILES.map(async file => {
        const res = await fetch(file);
        if (!res.ok) throw new Error(`${file} の読み込みに失敗しました (${res.status})`);
        return res.json();
      })
    );
    STAGES = loaded;
    buildOptionOrders();
    applyHashFromUrl();
    renderAll();
  } catch (err) {
    document.getElementById('q-title').textContent = 'JSONファイルの読み込みエラー';
    document.getElementById('q-prompt').textContent =
      `問題データ（${STEP_FILES.join(', ')}）が同じフォルダにあるか、HTTPサーバー（GitHub Pages や Live Server 等）経由で開いているか確認してください。詳細: ${err.message}`;
  }
}

initApp();