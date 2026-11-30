// =========================================================================
// 3D Polyhedra Engine (5 Regular Polyhedra + Cuboctahedron + Bitetrahedron)
// =========================================================================
const PHI = (1 + Math.sqrt(5)) / 2;

function normalizeVerts(verts) {
  const maxR = Math.max(...verts.map(v => Math.hypot(v[0], v[1], v[2])));
  return verts.map(v => [v[0] / maxR, v[1] / maxR, v[2] / maxR]);
}

function buildFacesAndEdges(verts, edgeRatioTol = 1.05) {
  let minD = Infinity;
  for (let i = 0; i < verts.length; i++) {
    for (let j = i + 1; j < verts.length; j++) {
      const d = Math.hypot(verts[i][0] - verts[j][0], verts[i][1] - verts[j][1], verts[i][2] - verts[j][2]);
      if (d > 1e-4 && d < minD) minD = d;
    }
  }
  const edges = [];
  const adj = Array.from({ length: verts.length }, () => []);
  for (let i = 0; i < verts.length; i++) {
    for (let j = i + 1; j < verts.length; j++) {
      const d = Math.hypot(verts[i][0] - verts[j][0], verts[i][1] - verts[j][1], verts[i][2] - verts[j][2]);
      if (d <= minD * edgeRatioTol) {
        edges.push([i, j]);
        adj[i].push(j);
        adj[j].push(i);
      }
    }
  }
  return { verts, edges, adj };
}

function makeTetrahedron() {
  const v = normalizeVerts([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]);
  const { edges } = buildFacesAndEdges(v);
  const faces = [[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 3, 2]];
  return { name: '正四面体', V: 4, E: 6, F: 4, verts: v, edges, faces };
}

function makeBitetrahedron() {
  const h = (2 * Math.sqrt(2)) / 3;
  const r = (2 * Math.sqrt(2)) / 3;
  const raw = [
    [0, h, 0],
    [r * Math.cos(0), 0, r * Math.sin(0)],
    [r * Math.cos((2 * Math.PI) / 3), 0, r * Math.sin((2 * Math.PI) / 3)],
    [r * Math.cos((4 * Math.PI) / 3), 0, r * Math.sin((4 * Math.PI) / 3)],
    [0, -h, 0]
  ];
  const v = normalizeVerts(raw);
  const edges = [
    [0, 1], [0, 2], [0, 3],
    [1, 2], [2, 3], [3, 1],
    [4, 1], [4, 2], [4, 3]
  ];
  const faces = [
    [0, 1, 2], [0, 2, 3], [0, 3, 1],
    [4, 2, 1], [4, 3, 2], [4, 1, 3]
  ];
  return { name: '正四面体×2（双三角錐）', V: 5, E: 9, F: 6, verts: v, edges, faces };
}

function makeHexahedron() {
  const v = normalizeVerts([
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
  ]);
  const { edges } = buildFacesAndEdges(v);
  const faces = [
    [0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4],
    [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7]
  ];
  return { name: '正六面体（立方体）', V: 8, E: 12, F: 6, verts: v, edges, faces };
}

function makeOctahedron() {
  const v = normalizeVerts([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]);
  const { edges } = buildFacesAndEdges(v);
  const faces = [
    [0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4],
    [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]
  ];
  return { name: '正八面体', V: 6, E: 12, F: 8, verts: v, edges, faces };
}

function makeCuboctahedron() {
  const raw = [];
  for (const s1 of [-1, 1]) {
    for (const s2 of [-1, 1]) {
      raw.push([0, s1, s2], [s1, 0, s2], [s1, s2, 0]);
    }
  }
  const v = normalizeVerts(raw);
  const { edges, adj } = buildFacesAndEdges(v);
  const faces = [];
  for (let i = 0; i < v.length; i++) {
    for (const j of adj[i]) if (j > i) {
      for (const k of adj[j]) if (k > j && adj[i].includes(k)) {
        faces.push([i, j, k]);
      }
    }
  }
  const coordVal = 1 / Math.SQRT2;
  for (let axis = 0; axis < 3; axis++) {
    for (const sign of [-1, 1]) {
      const idxList = [];
      v.forEach((pt, idx) => {
        if (Math.abs(pt[axis] - sign * coordVal) < 1e-3) idxList.push(idx);
      });
      const a1 = (axis + 1) % 3, a2 = (axis + 2) % 3;
      idxList.sort((p, q) => Math.atan2(v[p][a2], v[p][a1]) - Math.atan2(v[q][a2], v[q][a1]));
      faces.push(idxList);
    }
  }
  return { name: '立方八面体（半正多面体）', V: 12, E: 24, F: 14, verts: v, edges, faces };
}

function makeIcosahedron() {
  const raw = [
    [0, 1, PHI], [0, -1, PHI], [0, 1, -PHI], [0, -1, -PHI],
    [1, PHI, 0], [-1, PHI, 0], [1, -PHI, 0], [-1, -PHI, 0],
    [PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1]
  ];
  const v = normalizeVerts(raw);
  const { edges, adj } = buildFacesAndEdges(v);
  const faces = [];
  for (let i = 0; i < v.length; i++) {
    for (const j of adj[i]) if (j > i) {
      for (const k of adj[j]) if (k > j && adj[i].includes(k)) {
        faces.push([i, j, k]);
      }
    }
  }
  return { name: '正二十面体', V: 12, E: 30, F: 20, verts: v, edges, faces };
}

function makeDodecahedron() {
  const ico = makeIcosahedron();
  const raw = ico.faces.map(f => {
    const cx = (ico.verts[f[0]][0] + ico.verts[f[1]][0] + ico.verts[f[2]][0]) / 3;
    const cy = (ico.verts[f[0]][1] + ico.verts[f[1]][1] + ico.verts[f[2]][1]) / 3;
    const cz = (ico.verts[f[0]][2] + ico.verts[f[1]][2] + ico.verts[f[2]][2]) / 3;
    return [cx, cy, cz];
  });
  const v = normalizeVerts(raw);
  const { edges } = buildFacesAndEdges(v);
  const faces = ico.verts.map(iv => {
    const idxList = [];
    ico.faces.forEach((f, fIdx) => { if (f.includes(ico.verts.indexOf(iv))) idxList.push(fIdx); });
    const c = [0, 0, 0];
    idxList.forEach(idx => { c[0] += v[idx][0]; c[1] += v[idx][1]; c[2] += v[idx][2]; });
    const nLen = Math.hypot(c[0], c[1], c[2]);
    const nz = [c[0] / nLen, c[1] / nLen, c[2] / nLen];
    const ref = Math.abs(nz[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
    const nx = [nz[1] * ref[2] - nz[2] * ref[1], nz[2] * ref[0] - nz[0] * ref[2], nz[0] * ref[1] - nz[1] * ref[0]];
    const nxLen = Math.hypot(nx[0], nx[1], nx[2]);
    nx[0] /= nxLen; nx[1] /= nxLen; nx[2] /= nxLen;
    const ny = [nz[1] * nx[2] - nz[2] * nx[1], nz[2] * nx[0] - nz[0] * nx[2], nz[0] * nx[1] - nz[1] * nx[0]];
    idxList.sort((a, b) => {
      const angA = Math.atan2(
        (v[a][0] - c[0] / 5) * ny[0] + (v[a][1] - c[1] / 5) * ny[1] + (v[a][2] - c[2] / 5) * ny[2],
        (v[a][0] - c[0] / 5) * nx[0] + (v[a][1] - c[1] / 5) * nx[1] + (v[a][2] - c[2] / 5) * nx[2]
      );
      const angB = Math.atan2(
        (v[b][0] - c[0] / 5) * ny[0] + (v[b][1] - c[1] / 5) * ny[1] + (v[b][2] - c[2] / 5) * ny[2],
        (v[b][0] - c[0] / 5) * nx[0] + (v[b][1] - c[1] / 5) * nx[1] + (v[b][2] - c[2] / 5) * nx[2]
      );
      return angA - angB;
    });
    return idxList;
  });
  return { name: '正十二面体', V: 20, E: 30, F: 12, verts: v, edges, faces };
}

const POLYHEDRA = {
  tetra: makeTetrahedron(),
  bitetra: makeBitetrahedron(),
  hexa: makeHexahedron(),
  octa: makeOctahedron(),
  cubocta: makeCuboctahedron(),
  dodeca: makeDodecahedron(),
  icosa: makeIcosahedron()
};

const FACE_PALETTE = [
  'rgba(0, 106, 168, 0.24)',
  'rgba(255, 82, 180, 0.24)',
  'rgba(255, 232, 0, 0.34)',
  'rgba(17, 104, 77, 0.24)',
  'rgba(217, 83, 30, 0.22)'
];

function rotatePoint(p, rx, ry) {
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x1 = p[0] * cy + p[2] * sy;
  const z1 = -p[0] * sy + p[2] * cy;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y2 = p[1] * cx - z1 * sx;
  const z2 = p[1] * sx + z1 * cx;
  return [x1, y2, z2];
}

function projectPoint(p, scale = 112, cx = 210, cy = 155) {
  const fov = 3.4;
  const factor = fov / (fov - p[2]);
  return { x: cx + p[0] * scale * factor, y: cy - p[1] * scale * factor, z: p[2] };
}

// =========================================================================
// External Step JSON Loader & URL Hash Routing
// =========================================================================
const STEP_FILES = [
  'polyhedra-solids-drill-step1.json',
  'polyhedra-solids-drill-step2.json',
  'polyhedra-solids-drill-step3.json',
  'polyhedra-solids-drill-step4.json'
];

let STAGES = [];

const appState = {
  stageIdx: 0, questionIdx: 0, results: {}, hintOpen: false, refOpen: true, optionOrders: {},
  rx: 0.45, ry: -0.55, autoSpin: true, hlV: true, hlE: false, hlF: false
};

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
  const raw = decodeURIComponent(window.location.hash.replace(/^#/, '')).trim();
  if (!raw || !STAGES.length) return false;

  for (let sIdx = 0; sIdx < STAGES.length; sIdx++) {
    const qIdx = STAGES[sIdx].questions.findIndex(q => q.id === raw);
    if (qIdx !== -1) {
      appState.stageIdx = sIdx;
      appState.questionIdx = qIdx;
      appState.hintOpen = false;
      return true;
    }
  }

  const m = raw.match(/^(?:step)?(\d+)[-_]q?(\d+)$/i);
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

function syncUrlHash() {
  if (!STAGES.length) return;
  const q = getCurrentQuestion();
  if (q && q.id) {
    history.replaceState(null, '', '#' + q.id);
  }
}

function render3DPolyhedron() {
  if (!STAGES.length) return;
  const q = getCurrentQuestion();
  if (!q || q.mode !== '3d') return;
  const poly = POLYHEDRA[q.polyKey];
  const svg = document.getElementById('geo-svg');
  const rotVerts = poly.verts.map(v => rotatePoint(v, appState.rx, appState.ry));
  const proj = rotVerts.map(v => projectPoint(v, 114, 210, 155));

  let html = '';
  const faceDepths = poly.faces.map((f, idx) => {
    const avgZ = f.reduce((sum, vi) => sum + rotVerts[vi][2], 0) / f.length;
    return { f, idx, avgZ };
  }).sort((a, b) => a.avgZ - b.avgZ);

  faceDepths.forEach(({ f, idx, avgZ }) => {
    const pts = f.map(vi => `${proj[vi].x.toFixed(1)},${proj[vi].y.toFixed(1)}`).join(' ');
    let fill = 'rgba(255, 255, 255, 0.35)';
    if (q.polyKey === 'bitetra') {
      fill = f.includes(0) ? 'rgba(0, 106, 168, 0.22)' : 'rgba(255, 82, 180, 0.22)';
    } else if (appState.hlF) {
      fill = f.length === 4 ? 'rgba(0, 106, 168, 0.28)' : (f.length === 3 ? 'rgba(255, 82, 180, 0.26)' : FACE_PALETTE[idx % FACE_PALETTE.length]);
    } else if (avgZ > 0) {
      fill = f.length === 4 ? 'rgba(0, 106, 168, 0.14)' : 'rgba(255, 82, 180, 0.10)';
    }
    html += `<polygon points="${pts}" fill="${fill}" stroke="none"/>`;
  });

  poly.edges.forEach(([i, j]) => {
    const avgZ = (rotVerts[i][2] + rotVerts[j][2]) / 2;
    const isFront = avgZ >= -0.05;
    const stroke = appState.hlE ? '#006aa8' : (isFront ? '#1d2a5a' : '#7b84a8');
    const width = appState.hlE ? 3.4 : (isFront ? 2.4 : 1.5);
    const dash = (!appState.hlE && !isFront) ? ' stroke-dasharray="4 4"' : '';
    html += `<line x1="${proj[i].x.toFixed(1)}" y1="${proj[i].y.toFixed(1)}" x2="${proj[j].x.toFixed(1)}" y2="${proj[j].y.toFixed(1)}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"${dash}/>`;
  });

  proj.forEach((p, i) => {
    const isFront = rotVerts[i][2] >= -0.05;
    const r = appState.hlV ? (isFront ? 6.2 : 4.5) : (isFront ? 4.2 : 2.8);
    const fill = appState.hlV ? (isFront ? '#d00074' : '#ff85c8') : '#1d2a5a';
    html += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${fill}" stroke="#ffffff" stroke-width="1.5"/>`;
  });

  svg.innerHTML = html;

  const isSolved = appState.results[q.id]?.status === 'correct';
  document.getElementById('poly-name-tag').textContent = poly.name;
  document.getElementById('vef-v').textContent = `頂点 V: ${isSolved || appState.hlV ? poly.V : '?'}`;
  document.getElementById('vef-e').textContent = `辺 E: ${isSolved || appState.hlE ? poly.E : '?'}`;
  document.getElementById('vef-f').textContent = `面 F: ${isSolved || appState.hlF ? poly.F : '?'}`;
}

function renderAll() {
  if (!STAGES.length) return;
  syncUrlHash();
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
    btn.onclick = () => { appState.questionIdx = i; appState.hintOpen = false; renderAll(); };
    dotsEl.appendChild(btn);
  });

  document.getElementById('q-index-badge').textContent = `${st.label} · Q${appState.questionIdx + 1} / ${st.questions.length}（#${q.id}）`;
  document.getElementById('q-title').textContent = q.title;
  document.getElementById('q-prompt').textContent = q.prompt;

  const svg = document.getElementById('geo-svg');
  const viewerCtrl = document.getElementById('viewer-controls');
  const modeBadge = document.getElementById('canvas-mode-badge');
  const caption = document.getElementById('trace-caption');

  if (q.mode === '3d') {
    svg.classList.add('is-3d');
    viewerCtrl.style.display = 'block';
    modeBadge.textContent = '3D TOUCH';
    caption.textContent = 'キャンバスをドラッグ（スワイプ）して立体を360°自由に回せます';
    render3DPolyhedron();
  } else {
    svg.classList.remove('is-3d');
    viewerCtrl.style.display = 'none';
    modeBadge.textContent = 'DIAGRAM';
    caption.textContent = '図の補助線と長さの比を確認して右の問題に答えよう';
    svg.innerHTML = q.svg || '';
  }

  document.getElementById('btn-auto-spin').textContent = appState.autoSpin ? '自動回転 ON' : '自動回転 OFF';
  document.getElementById('btn-auto-spin').classList.toggle('btn-toggle-on', appState.autoSpin);
  document.getElementById('btn-hl-v').classList.toggle('btn-toggle-on', appState.hlV);
  document.getElementById('btn-hl-e').classList.toggle('btn-toggle-on', appState.hlE);
  document.getElementById('btn-hl-f').classList.toggle('btn-toggle-on', appState.hlF);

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
      fbText.textContent = '3Dモデルを回して観察するか、ヒントを確認して別の選択肢を選んでみよう。';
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
      document.getElementById('summary-body').textContent = '調布北高、完全制覇おめでとう！「正多面体と立体図形の計量」をすべてマスターしました。';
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

// =========================================================================
// Pointer Drag & Touch Rotation + Auto Spin Loop
// =========================================================================
let dragging = false, lastX = 0, lastY = 0;
const stageWrap = document.getElementById('svg-stage-wrap');
stageWrap.addEventListener('pointerdown', e => {
  if (!STAGES.length || getCurrentQuestion().mode !== '3d') return;
  dragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
  appState.autoSpin = false;
  document.getElementById('btn-auto-spin').textContent = '自動回転 OFF';
  document.getElementById('btn-auto-spin').classList.remove('btn-toggle-on');
  stageWrap.setPointerCapture(e.pointerId);
});
stageWrap.addEventListener('pointermove', e => {
  if (!dragging || !STAGES.length || getCurrentQuestion().mode !== '3d') return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  appState.ry += dx * 0.012;
  appState.rx += dy * 0.012;
  render3DPolyhedron();
});
stageWrap.addEventListener('pointerup', () => { dragging = false; });
stageWrap.addEventListener('pointercancel', () => { dragging = false; });

function animLoop() {
  if (STAGES.length && appState.autoSpin && !dragging && getCurrentQuestion().mode === '3d') {
    appState.ry += 0.008;
    render3DPolyhedron();
  }
  requestAnimationFrame(animLoop);
}

// Controls
document.getElementById('btn-auto-spin').onclick = () => {
  appState.autoSpin = !appState.autoSpin;
  renderAll();
};
document.getElementById('btn-reset-view').onclick = () => {
  appState.rx = 0.45;
  appState.ry = -0.55;
  render3DPolyhedron();
};
document.getElementById('btn-hl-v').onclick = () => { appState.hlV = !appState.hlV; renderAll(); };
document.getElementById('btn-hl-e').onclick = () => { appState.hlE = !appState.hlE; renderAll(); };
document.getElementById('btn-hl-f').onclick = () => { appState.hlF = !appState.hlF; renderAll(); };

[0, 1, 2, 3].forEach(i => {
  document.getElementById(`stage-btn-${i}`).onclick = () => {
    if (!STAGES[i]) return;
    appState.stageIdx = i; appState.questionIdx = 0; appState.hintOpen = false; renderAll();
  };
});
document.getElementById('btn-hint').onclick = () => { appState.hintOpen = !appState.hintOpen; renderAll(); };
document.getElementById('btn-next-q').onclick = () => {
  const st = getCurrentStage();
  if (appState.questionIdx < st.questions.length - 1) { appState.questionIdx++; appState.hintOpen = false; }
  else if (appState.stageIdx < STAGES.length - 1) { appState.stageIdx++; appState.questionIdx = 0; appState.hintOpen = false; }
  renderAll();
};
document.getElementById('btn-summary-next').onclick = () => {
  if (appState.stageIdx < STAGES.length - 1) { appState.stageIdx++; appState.questionIdx = 0; appState.hintOpen = false; renderAll(); }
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
  appState.results = {}; appState.stageIdx = 0; appState.questionIdx = 0; appState.hintOpen = false;
  buildOptionOrders(); renderAll();
};

window.addEventListener('hashchange', () => {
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
    requestAnimationFrame(animLoop);
  } catch (err) {
    document.getElementById('q-title').textContent = 'JSONファイルの読み込みエラー';
    document.getElementById('q-prompt').textContent =
      `問題データ（${STEP_FILES.join(', ')}）が同じフォルダにあるか、HTTPサーバー（GitHub Pages や Live Server 等）経由で開いているか確認してください。詳細: ${err.message}`;
  }
}

initApp();