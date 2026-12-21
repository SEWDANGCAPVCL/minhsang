/* Interactive Exam Engine, Procedural Question Generator, Continuous Answer Shuffling, MoET Rubric & Leaderboard (BXH) */
(function () {
  const EXAMS = {
    v1: window.EXAM_V1,
    v2: window.EXAM_V2,
  };

  const SVGS = window.EXAM_SVGS || {};
  const STORE = {
    profile: 'toan12_hk1_profile_v1',
    leaderboard: 'toan12_hk1_leaderboard_v1',
    genCounter: 'toan12_hk1_gen_counter_v1',
    draft: (id) => `toan12_hk1_draft_${id}_v1`,
  };

  const P1_LETTERS = ['A', 'B', 'C', 'D'];
  const P2_KEYS = ['a', 'b', 'c', 'd'];

  // App state
  const state = {
    view: 'lobby', // 'lobby' | 'exam' | 'result' | 'leaderboard'
    profile: loadProfile(),
    activeExamId: null, // 'v1' | 'v2' | 'gen'
    activeExam: null, // active exam snapshot
    answers: { p1: {}, p2: {}, p3: {} },
    flags: {},
    mode: 'timed', // 'timed' | 'practice'
    remainingSec: 5400,
    elapsedSec: 0,
    timerId: null,
    fontScale: 1,
    lastResult: null,
    reviewTab: 'answers',
    reviewFilter: 'all',
    bxhFilter: 'all',
    modalMode: 'submit', // 'submit' | 'new_exam'
  };

  // DOM helpers
  const $ = (sel, root = document) => root.querySelector(sel);
  const viewRoot = $('#view-root');
  const globalHeader = $('#global-header');
  const submitModal = $('#submit-modal');
  const sheetDrawer = $('#sheet-drawer');
  const toastEl = $('#toast');
  let toastTimer = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatRichText(raw) {
    if (!raw) return '';
    let html = escapeHtml(raw);
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\n/g, '<br>');
    return html;
  }

  function renderMath(el) {
    if (!el || typeof window.renderMathInElement !== 'function') return;
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
        ],
        throwOnError: false,
        strict: 'ignore',
      });
    } catch (e) {}
  }

  function fmtScore(num) {
    return Number(num || 0).toFixed(2).replace('.', ',');
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  function fmtDate(ts) {
    const d = new Date(ts);
    const dd = String(d.getDate()).padStart(2, '0');
    const mo = String(d.getMonth() + 1).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    return `${dd}/${mo} ${hh}:${mi}`;
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  function nextGenCounter() {
    let n = 0;
    try {
      n = parseInt(localStorage.getItem(STORE.genCounter) || '0', 10) || 0;
    } catch (e) {}
    n += 1;
    try {
      localStorage.setItem(STORE.genCounter, String(n));
    } catch (e) {}
    return n;
  }

  function examTagClass(examId) {
    if (examId === 'v2') return 'is-v2';
    if (examId === 'gen') return 'is-gen';
    return '';
  }

  function examShortLabel(examId, fallbackCode) {
    if (examId === 'v2') return 'ĐỀ V2';
    if (examId === 'v1') return 'ĐỀ V1';
    return fallbackCode || 'ĐỀ MỚI';
  }

  // ==========================================================================
  // Shuffling Engine
  // ==========================================================================
  function shuffleDifferent(items, prevSignature, sigFn) {
    let arr = items.slice();
    for (let attempt = 0; attempt < 8; attempt++) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      if (!prevSignature || sigFn(arr) !== prevSignature) break;
    }
    return arr;
  }

  function parsePart2Solution(sol) {
    const intro = [];
    const byKey = {};
    let currentKey = null;
    const lines = String(sol || '').split('\n');
    const bulletRe = /^•\s*\*\*([a-d])\)\s*(.+?)\*\*(.*)$/;

    for (const line of lines) {
      const m = line.match(bulletRe);
      if (m) {
        currentKey = m[1];
        byKey[currentKey] = {
          verdict: m[2].trim(),
          rest: m[3] || '',
          extra: [],
        };
      } else if (currentKey) {
        byKey[currentKey].extra.push(line);
      } else {
        intro.push(line);
      }
    }
    const ok = P2_KEYS.every((k) => Boolean(byKey[k]));
    return ok ? { intro, byKey } : null;
  }

  function cloneBaseExam(baseExam) {
    return {
      ...baseExam,
      part1: baseExam.part1.map((q) => ({
        ...q,
        options: { ...q.options },
        optionOrder: q.optionOrder ? { ...q.optionOrder } : { A: 'A', B: 'B', C: 'C', D: 'D' },
      })),
      part2: baseExam.part2.map((q) => ({
        ...q,
        statements: q.statements.map((st) => ({ ...st, origKey: st.origKey || st.key })),
        origSolution: q.origSolution || q.solution,
      })),
      part3: baseExam.part3.map((q) => ({ ...q })),
    };
  }

  function buildShuffledExam(baseExam, prevExam) {
    const prevP1Map = {};
    const prevP2Map = {};
    if (prevExam) {
      (prevExam.part1 || []).forEach((q) => {
        if (q.optionOrder) prevP1Map[q.id] = P1_LETTERS.map((l) => q.optionOrder[l]).join('');
      });
      (prevExam.part2 || []).forEach((q) => {
        prevP2Map[q.id] = q.statements.map((s) => s.origKey || s.key).join('');
      });
    }

    const part1 = baseExam.part1.map((q) => {
      const entries = P1_LETTERS.map((origKey) => ({
        origKey,
        text: q.options[origKey],
      }));
      const shuffled = shuffleDifferent(entries, prevP1Map[q.id], (arr) => arr.map((e) => e.origKey).join(''));
      const newOptions = {};
      const optionOrder = {};
      let newAnswer = q.answer;
      P1_LETTERS.forEach((letter, idx) => {
        newOptions[letter] = shuffled[idx].text;
        optionOrder[letter] = shuffled[idx].origKey;
        if (shuffled[idx].origKey === q.answer) newAnswer = letter;
      });
      return { ...q, options: newOptions, optionOrder, answer: newAnswer };
    });

    const part2 = baseExam.part2.map((q) => {
      const origSol = q.origSolution || q.solution;
      const parsedSol = parsePart2Solution(origSol);
      const entries = q.statements.map((st) => ({
        ...st,
        origKey: st.origKey || st.key,
      }));
      const shuffled = shuffleDifferent(entries, prevP2Map[q.id], (arr) => arr.map((e) => e.origKey).join(''));
      const newStatements = shuffled.map((st, idx) => ({
        ...st,
        key: P2_KEYS[idx],
        origKey: st.origKey,
      }));

      let newSolution = origSol;
      if (parsedSol) {
        const out = parsedSol.intro.slice();
        newStatements.forEach((st) => {
          const chunk = parsedSol.byKey[st.origKey];
          if (chunk) {
            out.push(`• **${st.key}) ${chunk.verdict}**${chunk.rest}`);
            chunk.extra.forEach((l) => out.push(l));
          }
        });
        newSolution = out.join('\n');
      }

      return { ...q, statements: newStatements, origSolution: origSol, solution: newSolution };
    });

    return {
      ...baseExam,
      part1,
      part2,
      part3: baseExam.part3.map((q) => ({ ...q })),
    };
  }

  function remapAnswersAfterShuffle(oldExam, newExam, answers) {
    const next = {
      p1: {},
      p2: {},
      p3: { ...(answers.p3 || {}) },
    };

    oldExam.part1.forEach((oldQ) => {
      const pickedLetter = answers.p1[oldQ.id];
      if (!pickedLetter) return;
      const origKey = oldQ.optionOrder ? oldQ.optionOrder[pickedLetter] : pickedLetter;
      const newQ = newExam.part1.find((q) => q.id === oldQ.id);
      if (!newQ) return;
      const newLetter = P1_LETTERS.find((l) => newQ.optionOrder[l] === origKey);
      if (newLetter) next.p1[oldQ.id] = newLetter;
    });

    oldExam.part2.forEach((oldQ) => {
      const oldMap = answers.p2[oldQ.id];
      if (!oldMap) return;
      const newQ = newExam.part2.find((q) => q.id === oldQ.id);
      if (!newQ) return;
      const newMap = {};
      oldQ.statements.forEach((oldSt) => {
        const val = oldMap[oldSt.key];
        if (val !== true && val !== false) return;
        const origKey = oldSt.origKey || oldSt.key;
        const newSt = newQ.statements.find((s) => s.origKey === origKey);
        if (newSt) newMap[newSt.key] = val;
      });
      next.p2[oldQ.id] = newMap;
    });

    return next;
  }

  function formatPart1Solution(q) {
    return `${String(q.solution || '').trim()}\n→ Chọn **${q.answer}**.`;
  }

  // Storage helpers
  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORE.profile);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          name: parsed.name || '',
          className: parsed.className || '12A1',
          mode: parsed.mode === 'practice' ? 'practice' : 'timed',
          shuffleAnswers: parsed.shuffleAnswers !== false,
        };
      }
    } catch (e) {}
    return { name: '', className: '12A1', mode: 'timed', shuffleAnswers: true };
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORE.profile, JSON.stringify(state.profile));
    } catch (e) {}
  }

  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(STORE.leaderboard);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((e) => e && !e.isSeed);
          if (cleaned.length !== parsed.length) {
            localStorage.setItem(STORE.leaderboard, JSON.stringify(cleaned));
          }
          return cleaned;
        }
      }
    } catch (e) {}
    return [];
  }

  function saveLeaderboard(list) {
    try {
      localStorage.setItem(STORE.leaderboard, JSON.stringify(list));
    } catch (e) {}
  }

  function sortLeaderboard(list) {
    return list.slice().sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.durationSec !== b.durationSec) return a.durationSec - b.durationSec;
      return a.ts - b.ts;
    });
  }

  function loadDraft(examId) {
    try {
      const raw = localStorage.getItem(STORE.draft(examId));
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveDraft() {
    if (!state.activeExamId || state.view !== 'exam') return;
    try {
      localStorage.setItem(
        STORE.draft(state.activeExamId),
        JSON.stringify({
          examSnapshot: state.activeExam,
          answers: state.answers,
          flags: state.flags,
          mode: state.mode,
          remainingSec: state.remainingSec,
          elapsedSec: state.elapsedSec,
          updatedAt: Date.now(),
        })
      );
    } catch (e) {}
  }

  function clearDraft(examId) {
    try {
      localStorage.removeItem(STORE.draft(examId));
    } catch (e) {}
  }

  function stopTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  // Grading (MoET 2025/2026 official rubric)
  function parseNumericAnswer(str) {
    if (str === undefined || str === null) return null;
    const cleaned = String(str).trim().replace(/\s+/g, '').replace(',', '.');
    if (!cleaned || cleaned === '-' || cleaned === '.') return null;
    if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }

  function p2Points(correctCount) {
    if (correctCount === 4) return 1.0;
    if (correctCount === 3) return 0.5;
    if (correctCount === 2) return 0.25;
    if (correctCount === 1) return 0.1;
    return 0;
  }

  function gradeExam(exam, answers) {
    let p1Correct = 0;
    const p1Details = exam.part1.map((q) => {
      const userAns = answers.p1[q.id] || null;
      const isCorrect = userAns === q.answer;
      if (isCorrect) p1Correct++;
      return {
        q,
        userAns,
        isCorrect,
        status: !userAns ? 'blank' : isCorrect ? 'correct' : 'wrong',
        points: isCorrect ? 0.25 : 0,
      };
    });
    const p1Score = Number((p1Correct * 0.25).toFixed(2));

    let p2Score = 0;
    const p2Details = exam.part2.map((q) => {
      const userMap = answers.p2[q.id] || {};
      let correctCount = 0;
      let answeredCount = 0;
      const items = q.statements.map((st) => {
        const val = userMap[st.key];
        const hasVal = val === true || val === false;
        if (hasVal) answeredCount++;
        const ok = hasVal && val === st.answer;
        if (ok) correctCount++;
        return { ...st, userVal: hasVal ? val : null, ok };
      });
      const pts = p2Points(correctCount);
      p2Score += pts;
      const status =
        answeredCount === 0
          ? 'blank'
          : correctCount === 4
          ? 'correct'
          : correctCount === 0
          ? 'wrong'
          : 'partial';
      return { q, items, correctCount, answeredCount, status, points: pts };
    });
    p2Score = Number(p2Score.toFixed(2));

    let p3Correct = 0;
    const p3Details = exam.part3.map((q) => {
      const raw = answers.p3[q.id] || '';
      const trimmed = String(raw).trim();
      const parsed = parseNumericAnswer(trimmed);
      const tol = q.tolerance !== undefined ? q.tolerance : 0.01;
      const isCorrect = parsed !== null && Math.abs(parsed - q.numeric) <= tol + 1e-9;
      if (isCorrect) p3Correct++;
      return {
        q,
        userAns: trimmed,
        isCorrect,
        status: !trimmed ? 'blank' : isCorrect ? 'correct' : 'wrong',
        points: isCorrect ? 0.5 : 0,
      };
    });
    const p3Score = Number((p3Correct * 0.5).toFixed(2));

    const totalScore = Number((p1Score + p2Score + p3Score).toFixed(2));
    return {
      examId: exam.id,
      examCode: exam.code,
      totalScore,
      p1Score,
      p1Correct,
      p2Score,
      p3Score,
      p3Correct,
      p1Details,
      p2Details,
      p3Details,
    };
  }

  function countAnswered(exam, answers) {
    let p1 = 0;
    exam.part1.forEach((q) => { if (answers.p1[q.id]) p1++; });
    let p2Full = 0;
    let p2Partial = 0;
    exam.part2.forEach((q) => {
      const m = answers.p2[q.id] || {};
      const cnt = q.statements.filter((st) => m[st.key] === true || m[st.key] === false).length;
      if (cnt === 4) p2Full++;
      else if (cnt > 0) p2Partial++;
    });
    let p3 = 0;
    exam.part3.forEach((q) => { if (String(answers.p3[q.id] || '').trim()) p3++; });
    return {
      p1,
      p2Full,
      p2Partial,
      p3,
      done: p1 + p2Full + p3,
      total: exam.part1.length + exam.part2.length + exam.part3.length,
    };
  }

  function renderTableHtml(table) {
    if (!table) return '';
    return `
      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>${table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${table.rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderMediaHtml(item) {
    if (!item) return '';
    if (typeof item === 'string') {
      return SVGS[item] ? `<div class="q-media">${SVGS[item]}</div>` : '';
    }
    if (item.svgHtml) return `<div class="q-media">${item.svgHtml}</div>`;
    if (item.svgKey && SVGS[item.svgKey]) return `<div class="q-media">${SVGS[item.svgKey]}</div>`;
    return '';
  }

  function syncHeader() {
    if (state.view === 'exam') {
      globalHeader.classList.add('is-hidden');
      return;
    }
    globalHeader.classList.remove('is-hidden');
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      const target = btn.dataset.nav;
      const active =
        (target === 'lobby' && (state.view === 'lobby' || state.view === 'result')) ||
        (target === 'leaderboard' && state.view === 'leaderboard');
      btn.classList.toggle('is-active', active);
    });
  }

  // ==========================================================================
  // VIEW 1: LOBBY
  // ==========================================================================
  function renderLobby() {
    stopTimer();
    state.view = 'lobby';
    syncHeader();

    const list = loadLeaderboard();
    const userEntries = list.filter((e) => e.isUser);
    const bestFor = (examId) => {
      const arr = userEntries.filter((e) => e.examId === examId);
      if (!arr.length) return null;
      return Math.max(...arr.map((e) => e.score));
    };

    const genDraft = loadDraft('gen');
    const genBest = bestFor('gen');
    const genTop = sortLeaderboard(list.filter((e) => e.examId === 'gen'))[0];

    const genCardHtml = `
      <article class="exam-card is-gen">
        <div class="gen-info">
          <div class="exam-card-top">
            <span class="code-tag">↻ SINH ĐỀ NGẪU NHIÊN</span>
            ${genBest !== null ? `<span class="best-badge">Cao nhất của bạn: ${fmtScore(genBest)}đ</span>` : ''}
          </div>
          <h3>Đề mới hoàn toàn — Đổi cả 22 câu hỏi mỗi lần làm</h3>
          <p>Kho <strong>20+ dạng bài thực tế</strong> chuẩn Toán 12 HK1: gấp hộp, kéo cáp quang ra đảo, cân bằng 3 dây cáp đèn chùm, tàu chạy ngược dòng, bể chứa tối ưu, flycam/khinh khí cầu Oxyz, kinh tế – lợi nhuận, y sinh &amp; thống kê.</p>
          <div class="exam-meta">
            <span><strong>22</strong> câu hỏi mới 100%</span>
            <span><strong>90</strong> phút</span>
            <span>Có <strong>đồ thị SVG &amp; lời giải</strong> tự động</span>
            ${genTop ? `<span>Hạng #1: <strong>${fmtScore(genTop.score)}đ</strong></span>` : ''}
          </div>
        </div>
        <div class="exam-card-actions">
          <button type="button" class="btn btn-primary" data-start-exam="gen">Tạo đề mới &amp; làm ngay</button>
          ${genDraft ? `<button type="button" class="btn btn-secondary" data-resume-exam="gen">Tiếp tục đề đang dở</button>` : ''}
        </div>
      </article>
    `;

    const cardsHtml = ['v1', 'v2']
      .map((id) => {
        const exam = EXAMS[id];
        const draft = loadDraft(id);
        const best = bestFor(id);
        const topEntry = sortLeaderboard(list.filter((e) => e.examId === id))[0];
        return `
          <article class="exam-card ${id === 'v2' ? 'is-v2' : ''}">
            <div class="exam-card-top">
              <span class="code-tag">${exam.code}</span>
              ${best !== null ? `<span class="best-badge">Cao nhất của bạn: ${fmtScore(best)}đ</span>` : ''}
            </div>
            <h3>${exam.code} — ${exam.title}</h3>
            <p>${exam.description}</p>
            <div class="exam-meta">
              <span><strong>22</strong> câu hỏi</span>
              <span><strong>${exam.durationMinutes}</strong> phút</span>
              <span>Thang điểm <strong>10,00</strong></span>
              ${topEntry ? `<span>Hạng #1: <strong>${fmtScore(topEntry.score)}đ</strong></span>` : ''}
            </div>
            <div class="exam-card-actions">
              ${
                draft
                  ? `<button type="button" class="btn btn-primary" data-resume-exam="${id}">Tiếp tục bài đang làm</button>
                     <button type="button" class="btn btn-secondary" data-start-exam="${id}">${state.profile.shuffleAnswers ? 'Làm mới (đổi đáp án)' : 'Làm lại từ đầu'}</button>`
                  : `<button type="button" class="btn btn-primary" data-start-exam="${id}">Bắt đầu làm bài</button>`
              }
            </div>
          </article>
        `;
      })
      .join('');

    const top5 = sortLeaderboard(list).slice(0, 5);
    const miniRows = top5
      .map(
        (e, i) => `
        <tr class="${e.isUser ? 'is-user' : ''}">
          <td class="tabular"><strong>#${i + 1}</strong></td>
          <td>${escapeHtml(e.name)}${e.isUser ? '<span class="you-tag">Bạn</span>' : ''}</td>
          <td>${escapeHtml(e.className)}</td>
          <td><span class="exam-mini-tag ${examTagClass(e.examId)}">${escapeHtml(examShortLabel(e.examId, e.examCode))}</span></td>
          <td class="tabular"><strong>${fmtScore(e.score)}</strong></td>
          <td class="tabular">${fmtTime(e.durationSec)}</td>
        </tr>
      `
      )
      .join('');

    viewRoot.innerHTML = `
      <div class="container lobby-wrap">
        <section class="masthead">
          <div class="masthead-frame">
            <div class="masthead-left">
              <span class="masthead-badge">V1 • V2 • ĐỀ MỚI</span>
              <small>Sinh câu hỏi vô hạn</small>
            </div>
            <div class="masthead-right">
              <h1 class="masthead-title">ĐỀ ÔN TẬP CUỐI HỌC KỲ I</h1>
              <p class="masthead-sub">NĂM HỌC 2026–2027 • MÔN: TOÁN LỚP 12</p>
            </div>
          </div>
          <div class="structure-strip">
            <div class="structure-pill">
              <strong>Phần I • 12 câu</strong>
              <span>Trắc nghiệm 4 chọn (3,00đ)</span>
            </div>
            <div class="structure-pill">
              <strong>Phần II • 4 câu (16 ý)</strong>
              <span>Đúng / Sai bậc thang (4,00đ)</span>
            </div>
            <div class="structure-pill">
              <strong>Phần III • 6 câu</strong>
              <span>Trả lời ngắn (3,00đ)</span>
            </div>
            <div class="structure-pill">
              <strong>Thời gian • 90 phút</strong>
              <span>Đổi đề mới &amp; trộn đáp án</span>
            </div>
          </div>
        </section>

        <section class="setup-card" aria-label="Thông tin thí sinh">
          <div class="field">
            <label for="inp-name">Họ và tên thí sinh (hiển thị trên BXH)</label>
            <input id="inp-name" type="text" maxlength="40" placeholder="Ví dụ: Nguyễn Văn An" value="${escapeHtml(state.profile.name)}" />
          </div>
          <div class="field">
            <label for="inp-class">Lớp</label>
            <input id="inp-class" type="text" maxlength="10" placeholder="12A1" value="${escapeHtml(state.profile.className)}" />
          </div>
          <div class="field">
            <label>Chế độ làm bài</label>
            <div class="mode-toggle" role="group" aria-label="Chế độ làm bài">
              <button type="button" class="mode-opt ${state.profile.mode === 'timed' ? 'is-active' : ''}" data-mode="timed">Thi thử 90 phút</button>
              <button type="button" class="mode-opt ${state.profile.mode === 'practice' ? 'is-active' : ''}" data-mode="practice">Luyện tập tự do</button>
            </div>
          </div>
          <div class="field">
            <label>Trộn đáp án tự động</label>
            <div class="mode-toggle" role="group" aria-label="Trộn đáp án tự động">
              <button type="button" class="mode-opt ${state.profile.shuffleAnswers ? 'is-active' : ''}" data-shuffle-pref="on">Bật</button>
              <button type="button" class="mode-opt ${!state.profile.shuffleAnswers ? 'is-active' : ''}" data-shuffle-pref="off">Tắt</button>
            </div>
          </div>
        </section>

        <section>
          <div class="section-head">
            <h2>Chọn đề kiểm tra</h2>
          </div>
          <div class="exam-grid">
            ${genCardHtml}
            ${cardsHtml}
          </div>
        </section>

        <section class="mini-bxh">
          <div class="section-head">
            <h2>Top 5 Bảng xếp hạng hiện tại</h2>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-open-full-bxh">Xem toàn bộ BXH</button>
          </div>
          ${
            top5.length
              ? `<div style="overflow-x:auto">
                  <table class="bxh-table">
                    <thead>
                      <tr>
                        <th>Hạng</th>
                        <th>Thí sinh</th>
                        <th>Lớp</th>
                        <th>Đề thi</th>
                        <th>Điểm</th>
                        <th>Thời gian</th>
                      </tr>
                    </thead>
                    <tbody>${miniRows}</tbody>
                  </table>
                </div>`
              : `<div class="empty-state">Chưa có lượt thi nào — hãy hoàn thành một đề để ghi tên lên bảng xếp hạng.</div>`
          }
        </section>
      </div>
    `;

    $('#inp-name').addEventListener('input', (e) => {
      state.profile.name = e.target.value;
      saveProfile();
    });
    $('#inp-class').addEventListener('input', (e) => {
      state.profile.className = e.target.value;
      saveProfile();
    });
    viewRoot.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.profile.mode = btn.dataset.mode;
        saveProfile();
        viewRoot.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });
    viewRoot.querySelectorAll('[data-shuffle-pref]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.profile.shuffleAnswers = btn.dataset.shufflePref === 'on';
        saveProfile();
        viewRoot.querySelectorAll('[data-shuffle-pref]').forEach((b) => b.classList.toggle('is-active', b === btn));
        showToast(state.profile.shuffleAnswers ? 'Đã bật trộn đáp án mỗi lượt thi.' : 'Đã tắt trộn đáp án (giữ nguyên thứ tự gốc).');
      });
    });
    viewRoot.querySelectorAll('[data-start-exam]').forEach((btn) => {
      btn.addEventListener('click', () => startExam(btn.dataset.startExam, false));
    });
    viewRoot.querySelectorAll('[data-resume-exam]').forEach((btn) => {
      btn.addEventListener('click', () => startExam(btn.dataset.resumeExam, true));
    });
    $('#btn-open-full-bxh').addEventListener('click', () => {
      state.bxhFilter = 'all';
      renderLeaderboard();
    });
  }

  // ==========================================================================
  // VIEW 2: EXAM ROOM
  // ==========================================================================
  function startExam(examId, resume) {
    if (examId === 'gen') {
      state.activeExamId = 'gen';
      const draft = resume ? loadDraft('gen') : null;
      if (draft && draft.examSnapshot) {
        state.activeExam = draft.examSnapshot;
        state.answers = draft.answers || { p1: {}, p2: {}, p3: {} };
        state.flags = draft.flags || {};
        state.mode = draft.mode || state.profile.mode;
        state.remainingSec = typeof draft.remainingSec === 'number' ? draft.remainingSec : 5400;
        state.elapsedSec = typeof draft.elapsedSec === 'number' ? draft.elapsedSec : 0;
        showToast(`Đã khôi phục ${state.activeExam.code}`);
      } else {
        const round = nextGenCounter();
        state.activeExam = window.generateFreshExam(round);
        state.answers = { p1: {}, p2: {}, p3: {} };
        state.flags = {};
        state.mode = state.profile.mode;
        state.remainingSec = state.activeExam.durationMinutes * 60;
        state.elapsedSec = 0;
        clearDraft('gen');
        showToast(`Đã tạo ${state.activeExam.code} với 22 câu hỏi mới hoàn toàn!`);
      }
      state.view = 'exam';
      syncHeader();
      renderExamRoom();
      startTimer();
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const baseExam = EXAMS[examId];
    if (!baseExam) return;

    state.activeExamId = examId;
    const draft = resume ? loadDraft(examId) : null;
    if (draft) {
      state.activeExam = draft.examSnapshot || cloneBaseExam(baseExam);
      state.answers = draft.answers || { p1: {}, p2: {}, p3: {} };
      state.flags = draft.flags || {};
      state.mode = draft.mode || state.profile.mode;
      state.remainingSec = typeof draft.remainingSec === 'number' ? draft.remainingSec : baseExam.durationMinutes * 60;
      state.elapsedSec = typeof draft.elapsedSec === 'number' ? draft.elapsedSec : 0;
      showToast(`Đã khôi phục bài làm ${baseExam.code}`);
    } else {
      const prev = state.activeExam && state.activeExam.id === examId ? state.activeExam : null;
      state.activeExam = state.profile.shuffleAnswers
        ? buildShuffledExam(baseExam, prev)
        : cloneBaseExam(baseExam);
      state.answers = { p1: {}, p2: {}, p3: {} };
      state.flags = {};
      state.mode = state.profile.mode;
      state.remainingSec = baseExam.durationMinutes * 60;
      state.elapsedSec = 0;
      clearDraft(examId);
      if (state.profile.shuffleAnswers) {
        showToast(`Đã trộn mới đáp án cho ${baseExam.code}`);
      }
    }

    state.view = 'exam';
    syncHeader();
    renderExamRoom();
    startTimer();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function shuffleCurrentExamLive() {
    const oldExam = state.activeExam;
    if (!oldExam) return;
    // For generated exams, use oldExam itself as base (preserving its generated questions & origSolution)
    const baseExam = state.activeExamId === 'gen' ? oldExam : EXAMS[state.activeExamId];
    if (!baseExam) return;

    const newExam = buildShuffledExam(baseExam, oldExam);
    const remapped = remapAnswersAfterShuffle(oldExam, newExam, state.answers);
    state.activeExam = newExam;
    state.answers = remapped;
    saveDraft();
    renderExamRoom();
    showToast('Đã trộn lại thứ tự đáp án!');
  }

  function requestNewExamLive() {
    const exam = state.activeExam;
    if (!exam) return;
    const counts = countAnswered(exam, state.answers);
    if (counts.done === 0 && counts.p2Partial === 0) {
      startExam('gen', false);
      return;
    }
    state.modalMode = 'new_exam';
    $('#submit-modal-title').textContent = 'Đổi sang đề mới hoàn toàn?';
    $('#submit-modal-body').innerHTML = `
      <p style="margin:0">Bạn đã trả lời <strong>${counts.done}</strong> câu ở ${escapeHtml(exam.code)}. Nếu đổi sang bộ 22 câu hỏi mới, các đáp án đang làm sẽ được làm mới từ đầu.</p>
    `;
    $('#btn-cancel-submit').textContent = 'Giữ đề hiện tại';
    $('#btn-confirm-submit').textContent = 'Đổi sang đề mới';
    submitModal.hidden = false;
  }

  function startTimer() {
    stopTimer();
    state.timerId = setInterval(() => {
      state.elapsedSec += 1;
      if (state.mode === 'timed') {
        state.remainingSec = Math.max(0, state.remainingSec - 1);
      }
      updateTimerDom();
      if (state.elapsedSec % 5 === 0) saveDraft();
      if (state.mode === 'timed' && state.remainingSec <= 0) {
        stopTimer();
        showToast('Hết giờ làm bài! Hệ thống tự động nộp bài.');
        finalizeExam();
      }
    }, 1000);
  }

  function updateTimerDom() {
    const el = $('#exam-timer');
    if (!el) return;
    if (state.mode === 'timed') {
      el.textContent = fmtTime(state.remainingSec);
      el.classList.toggle('is-warn', state.remainingSec <= 600);
    } else {
      el.textContent = fmtTime(state.elapsedSec);
    }
  }

  function buildAnswerSheetHtml(exam) {
    const p1Cells = exam.part1
      .map((q) => {
        const done = Boolean(state.answers.p1[q.id]);
        const flagged = Boolean(state.flags[q.id]);
        return `<button type="button" class="sheet-cell ${done ? 'is-done' : ''} ${flagged ? 'is-flagged' : ''}" data-jump="${q.id}" aria-label="Phần 1 câu ${q.num}">${q.num}</button>`;
      })
      .join('');

    const p2Cells = exam.part2
      .map((q) => {
        const m = state.answers.p2[q.id] || {};
        const cnt = q.statements.filter((st) => m[st.key] === true || m[st.key] === false).length;
        const cls = cnt === 4 ? 'is-done' : cnt > 0 ? 'is-partial' : '';
        const flagged = Boolean(state.flags[q.id]);
        return `<button type="button" class="sheet-cell ${cls} ${flagged ? 'is-flagged' : ''}" data-jump="${q.id}" aria-label="Phần 2 câu ${q.num}">${q.num}</button>`;
      })
      .join('');

    const p3Cells = exam.part3
      .map((q) => {
        const done = Boolean(String(state.answers.p3[q.id] || '').trim());
        const flagged = Boolean(state.flags[q.id]);
        return `<button type="button" class="sheet-cell ${done ? 'is-done' : ''} ${flagged ? 'is-flagged' : ''}" data-jump="${q.id}" aria-label="Phần 3 câu ${q.num}">${q.num}</button>`;
      })
      .join('');

    const counts = countAnswered(exam, state.answers);
    return `
      <div class="sheet-group">
        <div class="sheet-group-label">Phần I — Trắc nghiệm (${counts.p1}/12)</div>
        <div class="sheet-grid">${p1Cells}</div>
      </div>
      <div class="sheet-group">
        <div class="sheet-group-label">Phần II — Đúng / Sai (${counts.p2Full}/4)</div>
        <div class="sheet-grid cols-4">${p2Cells}</div>
      </div>
      <div class="sheet-group">
        <div class="sheet-group-label">Phần III — Trả lời ngắn (${counts.p3}/6)</div>
        <div class="sheet-grid">${p3Cells}</div>
      </div>
      <div class="sheet-legend">
        <span class="legend-item"><i class="legend-dot done"></i> Đã làm</span>
        <span class="legend-item"><i class="legend-dot partial"></i> Đang dở</span>
        <span class="legend-item"><i class="legend-dot"></i> Chưa làm</span>
        <span class="legend-item"><i class="legend-dot flag"></i> Gắn cờ</span>
      </div>
      <div class="sheet-submit-wrap">
        <button type="button" class="btn btn-primary" data-open-submit>Nộp bài &amp; xem điểm</button>
      </div>
    `;
  }

  function refreshAnswerSheet() {
    const exam = state.activeExam;
    if (!exam) return;
    const html = buildAnswerSheetHtml(exam);
    const side = $('#sidebar-sheet-body');
    const drawer = $('#drawer-sheet-body');
    if (side) side.innerHTML = html;
    if (drawer) drawer.innerHTML = html;

    const counts = countAnswered(exam, state.answers);
    const chip = $('#progress-chip');
    if (chip) chip.textContent = `Đã làm: ${counts.done}/${counts.total}`;
    const fab = $('#fab-sheet');
    if (fab) fab.textContent = `Phiếu (${counts.done}/${counts.total})`;

    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(`q-${btn.dataset.jump}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        sheetDrawer.hidden = true;
      });
    });
    document.querySelectorAll('[data-open-submit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sheetDrawer.hidden = true;
        openSubmitModal();
      });
    });
  }

  function renderExamRoom() {
    const exam = state.activeExam;
    if (!exam) return;
    const studentLabel = state.profile.name.trim() || 'Thí sinh tự do';
    const classLabel = state.profile.className.trim() || '12';
    const counts = countAnswered(exam, state.answers);

    const p1Html = exam.part1
      .map((q) => {
        const picked = state.answers.p1[q.id];
        const flagged = Boolean(state.flags[q.id]);
        return `
          <article class="q-block ${flagged ? 'is-flagged' : ''}" id="q-${q.id}">
            <div class="q-head">
              <div class="q-stem">
                <span class="q-label-wrap"><span class="q-label">Câu ${q.num}.</span></span>${formatRichText(q.stem)}
              </div>
              <button type="button" class="flag-btn ${flagged ? 'is-flagged' : ''}" data-flag="${q.id}">${flagged ? '★ Đã đánh dấu' : '☆ Đánh dấu'}</button>
            </div>
            ${renderTableHtml(q.table)}
            ${renderMediaHtml(q)}
            ${q.stemAfter ? `<p class="q-stem-after">${formatRichText(q.stemAfter)}</p>` : ''}
            <div class="options-grid">
              ${P1_LETTERS
                .map(
                  (letter) => `
                  <button type="button" class="opt-card ${picked === letter ? 'is-selected' : ''}" data-p1-q="${q.id}" data-p1-opt="${letter}">
                    <span class="opt-letter">${letter}</span>
                    <span class="opt-body">${formatRichText(q.options[letter])}</span>
                  </button>
                `
                )
                .join('')}
            </div>
          </article>
        `;
      })
      .join('');

    const p2Html = exam.part2
      .map((q) => {
        const m = state.answers.p2[q.id] || {};
        const flagged = Boolean(state.flags[q.id]);
        return `
          <article class="q-block ${flagged ? 'is-flagged' : ''}" id="q-${q.id}">
            <div class="q-head">
              <div class="q-stem">
                <span class="q-label-wrap"><span class="q-label">Câu ${q.num}.</span></span>${formatRichText(q.stem)}
              </div>
              <button type="button" class="flag-btn ${flagged ? 'is-flagged' : ''}" data-flag="${q.id}">${flagged ? '★ Đã đánh dấu' : '☆ Đánh dấu'}</button>
            </div>
            ${renderTableHtml(q.table)}
            ${renderMediaHtml(q)}
            <div class="tf-list">
              ${q.statements
                .map((st) => {
                  const val = m[st.key];
                  return `
                    <div class="tf-row">
                      <span class="tf-key">${st.key})</span>
                      <div class="tf-text">
                        ${formatRichText(st.text)}
                        ${renderMediaHtml(st)}
                      </div>
                      <div class="tf-toggle" role="group" aria-label="Câu ${q.num} ý ${st.key}">
                        <button type="button" class="tf-btn is-true ${val === true ? 'is-selected' : ''}" data-p2-q="${q.id}" data-p2-k="${st.key}" data-p2-v="true">Đúng</button>
                        <button type="button" class="tf-btn is-false ${val === false ? 'is-selected' : ''}" data-p2-q="${q.id}" data-p2-k="${st.key}" data-p2-v="false">Sai</button>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </article>
        `;
      })
      .join('');

    const p3Html = exam.part3
      .map((q) => {
        const val = state.answers.p3[q.id] || '';
        const flagged = Boolean(state.flags[q.id]);
        return `
          <article class="q-block ${flagged ? 'is-flagged' : ''}" id="q-${q.id}">
            <div class="q-head">
              <div class="q-stem">
                <span class="q-label-wrap"><span class="q-label">Câu ${q.num}.</span></span>${formatRichText(q.stem)}
              </div>
              <button type="button" class="flag-btn ${flagged ? 'is-flagged' : ''}" data-flag="${q.id}">${flagged ? '★ Đã đánh dấu' : '☆ Đánh dấu'}</button>
            </div>
            ${renderTableHtml(q.table)}
            ${renderMediaHtml(q)}
            ${q.stemAfter ? `<p class="q-stem-after">${formatRichText(q.stemAfter)}</p>` : ''}
            <div class="short-wrap">
              <label class="short-label" for="inp-${q.id}">Đáp số:</label>
              <input id="inp-${q.id}" type="text" inputmode="decimal" class="short-input" placeholder="Nhập số (vd: 32,2)" value="${escapeHtml(val)}" data-p3-q="${q.id}" />
              ${q.unit ? `<span class="short-unit">${escapeHtml(q.unit)}</span>` : ''}
              <span class="short-hint">Dùng dấu phẩy (,) hoặc dấu chấm (.)</span>
            </div>
          </article>
        `;
      })
      .join('');

    viewRoot.innerHTML = `
      <div class="exam-topbar">
        <div class="container exam-topbar-inner">
          <div class="exam-topbar-left">
            <button type="button" class="btn btn-ghost btn-sm" id="btn-exit-exam">Thoát</button>
            <div class="exam-topbar-info">
              <strong>${escapeHtml(exam.code)} • Toán 12 HK1</strong>
              <span>${escapeHtml(studentLabel)} (${escapeHtml(classLabel)})</span>
            </div>
          </div>
          <div class="exam-topbar-center">
            <div id="exam-timer" class="timer-box ${state.mode === 'practice' ? 'is-practice' : ''}" aria-label="Đồng hồ thi">
              ${state.mode === 'timed' ? fmtTime(state.remainingSec) : fmtTime(state.elapsedSec)}
            </div>
            <div id="progress-chip" class="progress-chip">Đã làm: ${counts.done}/${counts.total}</div>
          </div>
          <div class="exam-topbar-right">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-new-exam-live" title="Sinh bộ 22 câu hỏi mới hoàn toàn">↻ <span class="btn-new-label">Đổi đề mới</span></button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-shuffle-live" title="Trộn lại thứ tự đáp án Phần I & Phần II (giữ nguyên câu bạn đã chọn)">⇄ <span class="btn-shuffle-label">Đổi đáp án</span></button>
            <div class="font-ctrl" role="group" aria-label="Cỡ chữ đề thi">
              <button type="button" id="btn-font-dec" aria-label="Giảm cỡ chữ">A-</button>
              <button type="button" id="btn-font-inc" aria-label="Tăng cỡ chữ">A+</button>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-topbar-submit">Nộp bài</button>
          </div>
        </div>
      </div>

      <div class="container exam-layout">
        <section class="exam-paper" id="exam-paper">
          <div class="paper-header">
            <div class="paper-header-left">
              <span>${escapeHtml(exam.code)}</span>
              <small style="font-weight:500;color:var(--accent-primary)">${exam.durationMinutes} phút</small>
            </div>
            <div class="paper-header-right">
              <h1>${escapeHtml(exam.title.toUpperCase())}</h1>
              <p>${escapeHtml(exam.subtitle.toUpperCase())}</p>
            </div>
          </div>

          <div class="part-banner">
            <h2>PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn</h2>
            <p>Gồm 12 câu (0,25 điểm/câu • tổng 3,00 điểm). Thí sinh chọn một phương án đúng nhất A, B, C hoặc D.</p>
          </div>
          ${p1Html}

          <div class="part-banner">
            <h2>PHẦN II. Câu trắc nghiệm đúng sai</h2>
            <p>Gồm 4 câu (tối đa 1,00 điểm/câu • tổng 4,00 điểm). Thang bậc Bộ GD&amp;ĐT: đúng 1 ý được 0,1đ • 2 ý được 0,25đ • 3 ý được 0,5đ • 4 ý được 1,0đ.</p>
          </div>
          ${p2Html}

          <div class="part-banner">
            <h2>PHẦN III. Câu trắc nghiệm trả lời ngắn</h2>
            <p>Gồm 6 câu (0,50 điểm/câu • tổng 3,00 điểm). Nhập kết quả số, chấp nhận cả dấu phẩy và dấu chấm thập phân.</p>
          </div>
          ${p3Html}
        </section>

        <aside class="sheet-sidebar" aria-label="Phiếu trả lời">
          <h3 class="sheet-title">
            <span>Phiếu trả lời</span>
            <span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-muted)">${escapeHtml(exam.code)}</span>
          </h3>
          <div id="sidebar-sheet-body"></div>
        </aside>
      </div>

      <button type="button" class="fab-sheet" id="fab-sheet">Phiếu (${counts.done}/${counts.total})</button>
    `;

    document.documentElement.style.setProperty('--exam-scale', String(state.fontScale));
    renderMath($('#exam-paper'));
    refreshAnswerSheet();

    $('#btn-exit-exam').addEventListener('click', () => {
      saveDraft();
      stopTimer();
      showToast('Đã lưu tạm bài làm của bạn.');
      renderLobby();
    });
    $('#btn-new-exam-live').addEventListener('click', requestNewExamLive);
    $('#btn-shuffle-live').addEventListener('click', shuffleCurrentExamLive);
    $('#btn-topbar-submit').addEventListener('click', openSubmitModal);
    $('#btn-font-dec').addEventListener('click', () => {
      state.fontScale = Math.max(0.88, Number((state.fontScale - 0.06).toFixed(2)));
      document.documentElement.style.setProperty('--exam-scale', String(state.fontScale));
    });
    $('#btn-font-inc').addEventListener('click', () => {
      state.fontScale = Math.min(1.24, Number((state.fontScale + 0.06).toFixed(2)));
      document.documentElement.style.setProperty('--exam-scale', String(state.fontScale));
    });
    $('#fab-sheet').addEventListener('click', () => {
      sheetDrawer.hidden = false;
    });

    viewRoot.querySelectorAll('[data-p1-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.p1Q;
        const opt = btn.dataset.p1Opt;
        state.answers.p1[qId] = opt;
        viewRoot.querySelectorAll(`[data-p1-q="${qId}"]`).forEach((b) => {
          b.classList.toggle('is-selected', b.dataset.p1Opt === opt);
        });
        saveDraft();
        refreshAnswerSheet();
      });
    });

    viewRoot.querySelectorAll('[data-p2-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.p2Q;
        const key = btn.dataset.p2K;
        const val = btn.dataset.p2V === 'true';
        if (!state.answers.p2[qId]) state.answers.p2[qId] = {};
        state.answers.p2[qId][key] = val;
        viewRoot.querySelectorAll(`[data-p2-q="${qId}"][data-p2-k="${key}"]`).forEach((b) => {
          b.classList.toggle('is-selected', (b.dataset.p2V === 'true') === val);
        });
        saveDraft();
        refreshAnswerSheet();
      });
    });

    viewRoot.querySelectorAll('[data-p3-q]').forEach((inp) => {
      inp.addEventListener('input', () => {
        state.answers.p3[inp.dataset.p3Q] = inp.value;
        saveDraft();
        refreshAnswerSheet();
      });
    });

    viewRoot.querySelectorAll('[data-flag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qId = btn.dataset.flag;
        const next = !state.flags[qId];
        state.flags[qId] = next;
        btn.classList.toggle('is-flagged', next);
        btn.textContent = next ? '★ Đã đánh dấu' : '☆ Đánh dấu';
        const block = document.getElementById(`q-${qId}`);
        if (block) block.classList.toggle('is-flagged', next);
        saveDraft();
        refreshAnswerSheet();
      });
    });
  }

  function openSubmitModal() {
    const exam = state.activeExam;
    if (!exam) return;
    state.modalMode = 'submit';
    const c = countAnswered(exam, state.answers);
    const missing = c.total - c.done;
    const flagCount = Object.values(state.flags).filter(Boolean).length;
    $('#submit-modal-title').textContent = 'Xác nhận nộp bài?';
    $('#submit-modal-body').innerHTML = `
      <p style="margin:0">${
        missing > 0
          ? `Bạn còn <strong>${missing}</strong> câu chưa hoàn thành${c.p2Partial > 0 ? ` (có ${c.p2Partial} câu Phần II đang làm dở)` : ''}. Bạn vẫn muốn nộp bài ngay?`
          : 'Bạn đã hoàn thành đủ cả 22 câu hỏi. Sẵn sàng nộp bài và chấm điểm?'
      }</p>
      <div class="modal-summary">
        <div><strong>${c.done}/${c.total}</strong><span>Hoàn thành</span></div>
        <div><strong>${missing}</strong><span>Chưa xong</span></div>
        <div><strong>${flagCount}</strong><span>Đánh dấu</span></div>
      </div>
    `;
    $('#btn-cancel-submit').textContent = 'Tiếp tục làm bài';
    $('#btn-confirm-submit').textContent = 'Nộp bài & chấm điểm';
    submitModal.hidden = false;
  }

  function finalizeExam() {
    submitModal.hidden = true;
    sheetDrawer.hidden = true;
    stopTimer();

    const exam = state.activeExam;
    const graded = gradeExam(exam, state.answers);
    const durationSec = Math.max(1, state.elapsedSec);
    const studentName = state.profile.name.trim() || 'Thí sinh tự do';
    const className = state.profile.className.trim() || '12';

    const p2Earned = graded.p2Score.toString().replace('.', ',');
    const entry = {
      id: `u_${Date.now()}`,
      name: studentName,
      className,
      examId: exam.id,
      examCode: exam.code,
      score: graded.totalScore,
      durationSec,
      correctSummary: `${graded.p1Correct}/12 • ${p2Earned}/4 • ${graded.p3Correct}/6`,
      ts: Date.now(),
      isUser: true,
    };

    const list = loadLeaderboard();
    list.push(entry);
    saveLeaderboard(list);

    const sameExamSorted = sortLeaderboard(list.filter((e) => e.examId === exam.id));
    const rank = sameExamSorted.findIndex((e) => e.id === entry.id) + 1;

    clearDraft(exam.id);
    state.lastResult = {
      ...graded,
      entry,
      rank,
      totalInExamBxh: sameExamSorted.length,
      durationSec,
    };
    state.reviewTab = 'answers';
    state.reviewFilter = 'all';
    state.bxhFilter = exam.id;
    renderResult();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // ==========================================================================
  // VIEW 3: RESULT & ANSWER KEY REVIEW
  // ==========================================================================
  function renderResult() {
    const r = state.lastResult;
    if (!r) {
      renderLobby();
      return;
    }
    state.view = 'result';
    syncHeader();

    const filterMatches = (status) => {
      if (state.reviewFilter === 'all') return true;
      if (state.reviewFilter === 'wrong') return status === 'wrong' || status === 'partial';
      if (state.reviewFilter === 'correct') return status === 'correct';
      if (state.reviewFilter === 'blank') return status === 'blank';
      return true;
    };

    const statusBadge = (status, pts, maxPts) => {
      const labelMap = {
        correct: 'Đúng',
        wrong: 'Chưa đúng',
        partial: 'Đúng một phần',
        blank: 'Chưa làm',
      };
      return `<span class="status-badge ${status}">${labelMap[status]} • ${fmtScore(pts)}/${fmtScore(maxPts)}đ</span>`;
    };

    const buildAnswersTab = () => {
      const p1Cards = r.p1Details
        .filter((d) => filterMatches(d.status))
        .map((d) => {
          const q = d.q;
          return `
            <article class="review-card is-${d.status}">
              <div class="review-head">
                <div class="q-label">Phần I — Câu ${q.num}</div>
                ${statusBadge(d.status, d.points, 0.25)}
              </div>
              <div class="q-stem">${formatRichText(q.stem)}</div>
              ${renderTableHtml(q.table)}
              ${renderMediaHtml(q)}
              ${q.stemAfter ? `<p class="q-stem-after">${formatRichText(q.stemAfter)}</p>` : ''}
              <div class="opt-review-grid">
                ${P1_LETTERS
                  .map((letter) => {
                    const isCorrectOpt = letter === q.answer;
                    const isWrongPick = letter === d.userAns && !isCorrectOpt;
                    return `
                      <div class="opt-review ${isCorrectOpt ? 'is-correct-ans' : ''} ${isWrongPick ? 'is-wrong-pick' : ''}">
                        <span class="opt-letter">${letter}</span>
                        <span class="opt-body">${formatRichText(q.options[letter])}</span>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
              <details class="solution-box" open>
                <summary>Lời giải chi tiết (Đáp án đúng: ${q.answer})</summary>
                <div class="solution-content">${formatRichText(formatPart1Solution(q))}</div>
              </details>
            </article>
          `;
        })
        .join('');

      const p2Cards = r.p2Details
        .filter((d) => filterMatches(d.status))
        .map((d) => {
          const q = d.q;
          return `
            <article class="review-card is-${d.status}">
              <div class="review-head">
                <div class="q-label">Phần II — Câu ${q.num} (${d.correctCount}/4 ý đúng)</div>
                ${statusBadge(d.status, d.points, 1)}
              </div>
              <div class="q-stem">${formatRichText(q.stem)}</div>
              ${renderTableHtml(q.table)}
              ${renderMediaHtml(q)}
              <div class="tf-list">
                ${d.items
                  .map((st) => {
                    const correctTxt = st.answer ? 'Đúng' : 'Sai';
                    const userTxt = st.userVal === null ? 'Bỏ trống' : st.userVal ? 'Đúng' : 'Sai';
                    return `
                      <div class="tf-review-row">
                        <span class="tf-key">${st.key})</span>
                        <div class="tf-text">
                          ${formatRichText(st.text)}
                          ${renderMediaHtml(st)}
                        </div>
                        <div class="tf-review-tags">
                          <span class="status-badge ${st.ok ? 'correct' : st.userVal === null ? 'blank' : 'wrong'}">Bạn: ${userTxt}</span>
                          <span class="status-badge correct">Đáp án: ${correctTxt}</span>
                        </div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
              <details class="solution-box" open>
                <summary>Lời giải chi tiết</summary>
                <div class="solution-content">${formatRichText(q.solution)}</div>
              </details>
            </article>
          `;
        })
        .join('');

      const p3Cards = r.p3Details
        .filter((d) => filterMatches(d.status))
        .map((d) => {
          const q = d.q;
          return `
            <article class="review-card is-${d.status}">
              <div class="review-head">
                <div class="q-label">Phần III — Câu ${q.num}</div>
                ${statusBadge(d.status, d.points, 0.5)}
              </div>
              <div class="q-stem">${formatRichText(q.stem)}</div>
              ${renderTableHtml(q.table)}
              ${renderMediaHtml(q)}
              ${q.stemAfter ? `<p class="q-stem-after">${formatRichText(q.stemAfter)}</p>` : ''}
              <div class="short-compare">
                <span class="${d.isCorrect ? 'ans-ok' : d.userAns ? 'ans-bad' : ''}">Bài làm của bạn: <strong>${d.userAns ? escapeHtml(d.userAns) : 'Chưa trả lời'}</strong></span>
                <span class="ans-ok">Đáp án đúng: <strong>${escapeHtml(q.answer)}${q.unit ? ` ${escapeHtml(q.unit)}` : ''}</strong></span>
              </div>
              <details class="solution-box" open>
                <summary>Lời giải chi tiết</summary>
                <div class="solution-content">${formatRichText(q.solution)}</div>
              </details>
            </article>
          `;
        })
        .join('');

      const totalVisible = p1Cards + p2Cards + p3Cards;
      return `
        <div class="filter-pills" style="margin-bottom:14px">
          ${[
            ['all', 'Tất cả (22)'],
            ['wrong', 'Làm sai / chưa trọn'],
            ['correct', 'Làm đúng'],
            ['blank', 'Chưa làm'],
          ]
            .map(
              ([k, label]) =>
                `<button type="button" class="filter-pill ${state.reviewFilter === k ? 'is-active' : ''}" data-rfilter="${k}">${label}</button>`
            )
            .join('')}
        </div>
        ${totalVisible || '<div class="bxh-table-card"><div class="empty-state">Không có câu hỏi nào khớp với bộ lọc hiện tại.</div></div>'}
      `;
    };

    const buildBxhTab = () => {
      const list = sortLeaderboard(loadLeaderboard().filter((e) => e.examId === r.examId));
      return buildLeaderboardTableHtml(list, r.entry.id);
    };

    const bxhTabLabel = r.examId === 'gen' ? 'Đề mới' : r.examCode;
    viewRoot.innerHTML = `
      <div class="container result-wrap">
        <section class="result-hero">
          <div class="score-stamp ${r.totalScore >= 8 ? 'is-good' : ''}">
            <strong>${fmtScore(r.totalScore)}</strong>
            <span>/ 10,00 điểm</span>
          </div>
          <div class="result-info">
            <h1>Kết quả bài thi ${escapeHtml(r.examCode)}</h1>
            <div class="result-meta">
              <span>Thí sinh: <strong>${escapeHtml(r.entry.name)}</strong> (${escapeHtml(r.entry.className)})</span>
              <span>Thời gian: <strong class="tabular">${fmtTime(r.durationSec)}</strong></span>
              <span class="rank-pill">Hạng #${r.rank} / ${r.totalInExamBxh}</span>
            </div>
            <div class="breakdown-grid">
              <div class="breakdown-card">
                <small>Phần I (Trắc nghiệm)</small>
                <strong>${fmtScore(r.p1Score)} / 3,00</strong>
                <span>Đúng ${r.p1Correct}/12 câu</span>
              </div>
              <div class="breakdown-card">
                <small>Phần II (Đúng / Sai)</small>
                <strong>${fmtScore(r.p2Score)} / 4,00</strong>
                <span>Chấm thang bậc Bộ GD</span>
              </div>
              <div class="breakdown-card">
                <small>Phần III (Trả lời ngắn)</small>
                <strong>${fmtScore(r.p3Score)} / 3,00</strong>
                <span>Đúng ${r.p3Correct}/6 câu</span>
              </div>
            </div>
            <div class="result-actions">
              <button type="button" class="btn btn-primary" id="btn-gen-another">↻ Tạo đề mới khác hoàn toàn</button>
              ${r.examId !== 'gen' ? `<button type="button" class="btn btn-secondary" id="btn-retry-exam">${state.profile.shuffleAnswers ? `Làm lại ${r.examCode} (đổi đáp án)` : `Làm lại ${r.examCode}`}</button>` : ''}
              <button type="button" class="btn btn-ghost" id="btn-back-lobby">Về danh sách đề</button>
            </div>
          </div>
        </section>

        <div class="review-tabs">
          <div class="tab-group" role="tablist">
            <button type="button" class="tab-btn ${state.reviewTab === 'answers' ? 'is-active' : ''}" data-rtab="answers" role="tab">Đáp án &amp; Lời giải chi tiết</button>
            <button type="button" class="tab-btn ${state.reviewTab === 'bxh' ? 'is-active' : ''}" data-rtab="bxh" role="tab">Bảng xếp hạng ${escapeHtml(bxhTabLabel)}</button>
          </div>
        </div>

        <div id="result-tab-body">
          ${state.reviewTab === 'answers' ? buildAnswersTab() : buildBxhTab()}
        </div>
      </div>
    `;

    renderMath($('#result-tab-body'));

    $('#btn-gen-another').addEventListener('click', () => startExam('gen', false));
    const retryBtn = $('#btn-retry-exam');
    if (retryBtn) retryBtn.addEventListener('click', () => startExam(r.examId, false));
    $('#btn-back-lobby').addEventListener('click', renderLobby);

    viewRoot.querySelectorAll('[data-rtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reviewTab = btn.dataset.rtab;
        renderResult();
      });
    });
    viewRoot.querySelectorAll('[data-rfilter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reviewFilter = btn.dataset.rfilter;
        renderResult();
      });
    });
  }

  // ==========================================================================
  // VIEW 4: LEADERBOARD (BXH)
  // ==========================================================================
  function buildLeaderboardTableHtml(sorted, highlightId) {
    if (!sorted.length) {
      return '<div class="bxh-table-card"><div class="empty-state">Chưa có lượt thi nào trong bảng xếp hạng này.</div></div>';
    }
    return `
      <div class="bxh-table-card">
        <table class="bxh-table">
          <thead>
            <tr>
              <th>Hạng</th>
              <th>Họ và tên</th>
              <th>Lớp</th>
              <th>Đề thi</th>
              <th>Điểm</th>
              <th>Chi tiết (P1 • P2 • P3)</th>
              <th>Thời gian</th>
              <th>Ngày thi</th>
            </tr>
          </thead>
          <tbody>
            ${sorted
              .map(
                (e, i) => `
                <tr class="${e.id === highlightId || e.isUser ? 'is-user' : ''}">
                  <td class="tabular"><strong>#${i + 1}</strong></td>
                  <td><strong>${escapeHtml(e.name)}</strong>${e.isUser ? '<span class="you-tag">Bạn</span>' : ''}</td>
                  <td>${escapeHtml(e.className)}</td>
                  <td><span class="exam-mini-tag ${examTagClass(e.examId)}">${escapeHtml(examShortLabel(e.examId, e.examCode))}</span></td>
                  <td class="tabular"><strong>${fmtScore(e.score)}</strong></td>
                  <td style="font-size:12.5px;color:var(--ink-muted)">${escapeHtml(e.correctSummary || '—')}</td>
                  <td class="tabular">${fmtTime(e.durationSec)}</td>
                  <td style="font-size:12.5px;color:var(--ink-muted)">${fmtDate(e.ts)}</td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderLeaderboard() {
    stopTimer();
    state.view = 'leaderboard';
    syncHeader();

    const all = loadLeaderboard();
    const filtered = state.bxhFilter === 'all' ? all : all.filter((e) => e.examId === state.bxhFilter);
    const sorted = sortLeaderboard(filtered);
    const top3 = sorted.slice(0, 3);

    const podiumHtml = top3.length
      ? `<div class="podium-grid">
          ${top3
            .map(
              (e, idx) => `
              <div class="podium-card rank-${idx + 1}">
                <div class="medal-circle">${idx + 1}</div>
                <div class="podium-name">${escapeHtml(e.name)}${e.isUser ? '<span class="you-tag">Bạn</span>' : ''}</div>
                <div class="podium-meta">${escapeHtml(e.className)} • ${escapeHtml(examShortLabel(e.examId, e.examCode))}</div>
                <div class="podium-score">${fmtScore(e.score)}</div>
                <div class="podium-meta tabular">Thời gian: ${fmtTime(e.durationSec)}</div>
              </div>
            `
            )
            .join('')}
        </div>`
      : '';

    viewRoot.innerHTML = `
      <div class="container bxh-wrap">
        <div class="bxh-header">
          <div>
            <h1>Bảng xếp hạng (BXH)</h1>
            <p>Chỉ lưu các lượt thi thật của bạn. Xếp theo điểm giảm dần; bằng điểm ưu tiên thời gian nhanh hơn.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${
              all.length > 0
                ? `<button type="button" class="btn btn-danger-ghost btn-sm" id="btn-clear-all-bxh">Xóa toàn bộ BXH (${all.length})</button>`
                : ''
            }
          </div>
        </div>

        <div class="bxh-toolbar">
          <div class="tab-group" role="tablist">
            ${[
              ['all', 'Tất cả đề'],
              ['gen', 'Đề mới'],
              ['v1', 'Đề V1'],
              ['v2', 'Đề V2'],
            ]
              .map(
                ([k, label]) =>
                  `<button type="button" class="tab-btn ${state.bxhFilter === k ? 'is-active' : ''}" data-bxh-filter="${k}">${label}</button>`
              )
              .join('')}
          </div>
          <span style="font-size:13px;color:var(--ink-muted)">Tổng số lượt thi: <strong class="tabular">${sorted.length}</strong></span>
        </div>

        ${podiumHtml}
        ${buildLeaderboardTableHtml(sorted, state.lastResult && state.lastResult.entry.id)}
      </div>
    `;

    viewRoot.querySelectorAll('[data-bxh-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bxhFilter = btn.dataset.bxhFilter;
        renderLeaderboard();
      });
    });

    const clearAllBtn = $('#btn-clear-all-bxh');
    if (clearAllBtn) {
      clearAllBtn.addEventListener('click', () => {
        saveLeaderboard([]);
        showToast('Đã xóa toàn bộ bảng xếp hạng.');
        renderLeaderboard();
      });
    }
  }

  // Global static events
  $('#nav-home').addEventListener('click', () => {
    if (state.view === 'exam') saveDraft();
    renderLobby();
  });

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.nav === 'lobby') renderLobby();
      else renderLeaderboard();
    });
  });

  $('#btn-cancel-submit').addEventListener('click', () => {
    submitModal.hidden = true;
  });
  $('#btn-confirm-submit').addEventListener('click', () => {
    if (state.modalMode === 'new_exam') {
      submitModal.hidden = true;
      startExam('gen', false);
    } else {
      finalizeExam();
    }
  });
  submitModal.addEventListener('click', (e) => {
    if (e.target === submitModal) submitModal.hidden = true;
  });

  $('#btn-close-drawer').addEventListener('click', () => {
    sheetDrawer.hidden = true;
  });
  sheetDrawer.addEventListener('click', (e) => {
    if (e.target === sheetDrawer) sheetDrawer.hidden = true;
  });

  // Expose minimal helpers for Node verification
  window.__EXAM_APP__ = {
    gradeExam,
    parseNumericAnswer,
    p2Points,
    countAnswered,
    buildShuffledExam,
    remapAnswersAfterShuffle,
    parsePart2Solution,
  };

  // Boot
  renderLobby();
})();
