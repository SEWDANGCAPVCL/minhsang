/* Procedural Grade 12 Math Semester 1 Exam Generator (CT GDPT 2018)
   Generates completely new, mathematically verified 22-question exams on demand. */
(function () {
  const C = {
    ink: '#0F2342',
    axis: '#1E3354',
    asymptote: '#5B708E',
    curve: '#14539A',
    accent: '#C84B28',
    emerald: '#0E7C5B',
    gold: '#D98218',
    grid: '#E6ECF4',
    water: '#DCEBF9',
    waterStroke: '#5E99D4',
    paper: '#FFFFFF',
  };

  const LETTERS = ['A', 'B', 'C', 'D'];
  const P2_KEYS = ['a', 'b', 'c', 'd'];

  // ==========================================================================
  // Math & Formatting Helpers
  // ==========================================================================
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x || 1;
  }

  function fmtFrac(num, den) {
    if (den === 0) return '0';
    let n = num;
    let d = den;
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return '0';
    const g = gcd(n, d);
    n /= g;
    d /= g;
    if (d === 1) return `${n}`;
    if (n < 0) return `-\\dfrac{${-n}}{${d}}`;
    return `\\dfrac{${n}}{${d}}`;
  }

  function fmtDec(val, digits = 1) {
    const factor = Math.pow(10, digits);
    const rounded = Math.round((val + Number.EPSILON) * factor) / factor;
    const fixed = rounded.toFixed(digits);
    const trimmed = digits > 0 ? fixed.replace(/\.?0+$/, '') : fixed;
    return trimmed === '-0' ? '0' : trimmed.replace('.', ',');
  }

  function roundTo(val, digits = 1) {
    const factor = Math.pow(10, digits);
    const r = Math.round((val + (val >= 0 ? Number.EPSILON : -Number.EPSILON)) * factor) / factor;
    return Object.is(r, -0) ? 0 : r;
  }

  function fmtDecFixed(val, digits = 2) {
    const r = roundTo(val, digits);
    return r.toFixed(digits).replace('.', ',');
  }

  // Format polynomial from array of [coeff, deg] pairs into clean LaTeX
  function fmtPoly(terms) {
    let out = '';
    for (const [coeff, deg] of terms) {
      if (coeff === 0) continue;
      const absC = Math.abs(coeff);
      const sign = coeff < 0 ? (out ? ' - ' : '-') : (out ? ' + ' : '');
      let body = '';
      if (deg === 0) {
        body = `${absC}`;
      } else {
        const cStr = absC === 1 ? '' : `${absC}`;
        const xStr = deg === 1 ? 'x' : `x^{${deg}}`;
        body = `${cStr}${xStr}`;
      }
      out += sign + body;
    }
    return out || '0';
  }

  function fmtLinear(k, m, v = 'x') {
    let out = '';
    if (k !== 0) {
      if (k === 1) out = v;
      else if (k === -1) out = `-${v}`;
      else out = `${k}${v}`;
    }
    if (m !== 0) {
      if (!out) out = `${m}`;
      else out += m > 0 ? ` + ${m}` : ` - ${-m}`;
    }
    return out || '0';
  }

  function fmtShift(x0) {
    if (x0 === 0) return 'x';
    return x0 > 0 ? `x - ${x0}` : `x + ${-x0}`;
  }

  function fmtCoord(x, y, z) {
    if (z === undefined) return `(${x}; ${y})`;
    return `(${x}; ${y}; ${z})`;
  }

  function fmtVecIJK(a, b, c) {
    const parts = [];
    const items = [[a, '\\vec{i}'], [b, '\\vec{j}'], [c, '\\vec{k}']];
    for (const [coef, sym] of items) {
      if (coef === 0) continue;
      const abs = Math.abs(coef);
      const sign = coef < 0 ? (parts.length ? ' - ' : '-') : (parts.length ? ' + ' : '');
      parts.push(`${sign}${abs === 1 ? '' : abs}${sym}`);
    }
    return parts.join('') || '\\vec{0}';
  }

  function makeUniqueOptions(correctStr, candidateList) {
    const seen = new Set([correctStr]);
    const pool = [correctStr];
    for (const cand of candidateList) {
      if (pool.length >= 4) break;
      if (cand !== undefined && cand !== null && cand !== '' && !seen.has(cand)) {
        seen.add(cand);
        pool.push(cand);
      }
    }
    let pad = 1;
    while (pool.length < 4) {
      const fallback = `$${pad + 17}$`;
      if (!seen.has(fallback)) {
        seen.add(fallback);
        pool.push(fallback);
      }
      pad++;
    }
    const shuffled = shuffle(pool);
    const options = {};
    let answer = 'A';
    const optionOrder = {};
    LETTERS.forEach((l, i) => {
      options[l] = shuffled[i];
      optionOrder[l] = l;
      if (shuffled[i] === correctStr) answer = l;
    });
    return { options, answer, optionOrder };
  }

  function groupedStats(edges, freqs) {
    const n = freqs.reduce((s, v) => s + v, 0);
    const mids = freqs.map((_, i) => (edges[i] + edges[i + 1]) / 2);
    const sumFC = freqs.reduce((s, f, i) => s + f * mids[i], 0);
    const sumFC2 = freqs.reduce((s, f, i) => s + f * mids[i] * mids[i], 0);
    const mean = sumFC / n;
    const variance = sumFC2 / n - mean * mean;
    const std = Math.sqrt(Math.max(0, variance));
    const cum = [];
    freqs.reduce((acc, f, i) => { cum[i] = acc + f; return cum[i]; }, 0);
    function quantile(p) {
      const pos = p * n;
      let idx = cum.findIndex((c) => c >= pos);
      if (idx < 0) idx = freqs.length - 1;
      const prev = idx === 0 ? 0 : cum[idx - 1];
      const h = edges[idx + 1] - edges[idx];
      return {
        value: edges[idx] + ((pos - prev) / freqs[idx]) * h,
        groupIdx: idx,
        groupLabel: `[${fmtDec(edges[idx], 1)}; ${fmtDec(edges[idx + 1], 1)})`,
        prev,
        freq: freqs[idx],
        h,
        low: edges[idx],
        pos,
      };
    }
    return { n, mids, mean, variance, std, cum, range: edges[edges.length - 1] - edges[0], q1: quantile(0.25), q2: quantile(0.5), q3: quantile(0.75) };
  }

  // ==========================================================================
  // Dynamic Inline SVG Builders
  // ==========================================================================
  function makeCoord(cfg) {
    const { w, h, xmin, xmax, ymin, ymax, pad = { l: 26, r: 22, t: 22, b: 22 } } = cfg;
    const iw = w - pad.l - pad.r;
    const ih = h - pad.t - pad.b;
    const tx = (x) => pad.l + ((x - xmin) / (xmax - xmin)) * iw;
    const ty = (y) => pad.t + ((ymax - y) / (ymax - ymin)) * ih;
    const fx = (n) => Number(n.toFixed(2));
    return { w, h, xmin, xmax, ymin, ymax, tx, ty, fx };
  }

  function axesSvg(coord, idSuffix) {
    const x0 = coord.tx(0);
    const y0 = coord.ty(0);
    return `
      <defs>
        <marker id="arr-${idSuffix}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${C.axis}" />
        </marker>
      </defs>
      <line x1="${coord.fx(coord.tx(coord.xmin))}" y1="${coord.fx(y0)}" x2="${coord.fx(coord.tx(coord.xmax))}" y2="${coord.fx(y0)}" stroke="${C.axis}" stroke-width="1.35" marker-end="url(#arr-${idSuffix})" />
      <line x1="${coord.fx(x0)}" y1="${coord.fx(coord.ty(coord.ymin))}" x2="${coord.fx(x0)}" y2="${coord.fx(coord.ty(coord.ymax))}" stroke="${C.axis}" stroke-width="1.35" marker-end="url(#arr-${idSuffix})" />
      <text x="${coord.fx(coord.tx(coord.xmax) - 4)}" y="${coord.fx(y0 - 8)}" text-anchor="end" font-style="italic" font-family="Lora, Georgia, serif" font-size="14" fill="${C.ink}">x</text>
      <text x="${coord.fx(x0 - 9)}" y="${coord.fx(coord.ty(coord.ymax) + 10)}" text-anchor="end" font-style="italic" font-family="Lora, Georgia, serif" font-size="14" fill="${C.ink}">y</text>
      <text x="${coord.fx(x0 - 10)}" y="${coord.fx(y0 + 14)}" text-anchor="middle" font-style="italic" font-family="Lora, Georgia, serif" font-size="13" fill="${C.ink}">O</text>
    `;
  }

  function svgRational11(a, b, c, uid) {
    // y = (ax + b) / (x + c) -> VA x = -c, HA y = a
    const xv = -c;
    const yh = a;
    const xmin = Math.min(-3, xv - 3.6);
    const xmax = Math.max(3, xv + 3.6);
    const ymin = Math.min(-3.6, yh - 3.2);
    const ymax = Math.max(3.6, yh + 3.2);
    const coord = makeCoord({ w: 340, h: 256, xmin, xmax, ymin, ymax });
    const fn = (x) => (a * x + b) / (x + c);

    function branch(xStart, xEnd) {
      const pts = [];
      const steps = 110;
      for (let i = 0; i <= steps; i++) {
        const x = xStart + ((xEnd - xStart) * i) / steps;
        if (Math.abs(x - xv) < 0.14) continue;
        const y = fn(x);
        if (!Number.isFinite(y) || y < ymin + 0.05 || y > ymax - 0.05) continue;
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${coord.fx(coord.tx(x))},${coord.fx(coord.ty(y))}`);
      }
      return pts.join(' ');
    }

    const leftD = branch(xmin + 0.05, xv - 0.15);
    const rightD = branch(xv + 0.15, xmax - 0.05);
    const yInt = b / c;
    const xInt = -b / a;
    const showYInt = Number.isFinite(yInt) && yInt > ymin + 0.25 && yInt < ymax - 0.25;
    const showXInt = a !== 0 && Number.isFinite(xInt) && xInt > xmin + 0.25 && xInt < xmax - 0.25;

    return `
      <svg class="math-svg" viewBox="0 0 ${coord.w} ${coord.h}" role="img" aria-label="Đồ thị hàm phân thức">
        <rect width="${coord.w}" height="${coord.h}" rx="8" fill="${C.paper}" />
        <line x1="${coord.fx(coord.tx(xv))}" y1="${coord.fx(coord.ty(ymax))}" x2="${coord.fx(coord.tx(xv))}" y2="${coord.fx(coord.ty(ymin))}" stroke="${C.asymptote}" stroke-width="1.15" stroke-dasharray="5 4" />
        <line x1="${coord.fx(coord.tx(xmin))}" y1="${coord.fx(coord.ty(yh))}" x2="${coord.fx(coord.tx(xmax))}" y2="${coord.fx(coord.ty(yh))}" stroke="${C.asymptote}" stroke-width="1.15" stroke-dasharray="5 4" />
        ${axesSvg(coord, uid)}
        ${leftD ? `<path d="${leftD}" fill="none" stroke="${C.curve}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${rightD ? `<path d="${rightD}" fill="none" stroke="${C.curve}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${showYInt ? `<circle cx="${coord.fx(coord.tx(0))}" cy="${coord.fx(coord.ty(yInt))}" r="3.2" fill="${C.accent}" />` : ''}
        ${showXInt ? `<circle cx="${coord.fx(coord.tx(xInt))}" cy="${coord.fx(coord.ty(0))}" r="3.2" fill="${C.accent}" />` : ''}
        <text x="${coord.fx(coord.tx(xv) + (xv >= 0 ? 7 : -7))}" y="${coord.fx(coord.ty(0) + 15)}" text-anchor="${xv >= 0 ? 'start' : 'end'}" font-family="Be Vietnam Pro, sans-serif" font-size="11.5" font-weight="600" fill="${C.ink}">${xv}</text>
        <text x="${coord.fx(coord.tx(0) - 8)}" y="${coord.fx(coord.ty(yh) + 4)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="11.5" font-weight="600" fill="${C.ink}">${yh}</text>
        ${showYInt && Math.abs(yInt - yh) > 0.65 && Math.abs(yInt) > 0.4 ? `<text x="${coord.fx(coord.tx(0) + 7)}" y="${coord.fx(coord.ty(yInt) + 4)}" font-family="Be Vietnam Pro, sans-serif" font-size="11" fill="${C.accent}">${fmtDec(yInt, 1)}</text>` : ''}
      </svg>
    `;
  }

  function svgCubic(sign, k, d, uid) {
    // y = sign * (x^3 - 3 k^2 x) + d -> extrema at -k and +k
    const fn = (x) => sign * (x * x * x - 3 * k * k * x) + d;
    const yL = fn(-k);
    const yR = fn(k);
    const yMinEx = Math.min(yL, yR, d);
    const yMaxEx = Math.max(yL, yR, d);
    const padY = Math.max(1.2, (yMaxEx - yMinEx) * 0.25);
    const xmin = -k - 1.5;
    const xmax = k + 1.6;
    const ymin = Math.min(-1, yMinEx - padY);
    const ymax = Math.max(1.5, yMaxEx + padY);
    const coord = makeCoord({ w: 326, h: 248, xmin, xmax, ymin, ymax });

    const pts = [];
    const steps = 140;
    for (let i = 0; i <= steps; i++) {
      const x = xmin + 0.08 + ((xmax - xmin - 0.16) * i) / steps;
      const y = fn(x);
      if (y < ymin + 0.05 || y > ymax - 0.05) continue;
      pts.push(`${pts.length === 0 ? 'M' : 'L'}${coord.fx(coord.tx(x))},${coord.fx(coord.ty(y))}`);
    }

    return `
      <svg class="math-svg" viewBox="0 0 ${coord.w} ${coord.h}" role="img" aria-label="Đồ thị hàm số bậc ba">
        <rect width="${coord.w}" height="${coord.h}" rx="8" fill="${C.paper}" />
        <g stroke="${C.asymptote}" stroke-width="1.05" stroke-dasharray="4 3">
          <line x1="${coord.fx(coord.tx(-k))}" y1="${coord.fx(coord.ty(0))}" x2="${coord.fx(coord.tx(-k))}" y2="${coord.fx(coord.ty(yL))}" />
          <line x1="${coord.fx(coord.tx(-k))}" y1="${coord.fx(coord.ty(yL))}" x2="${coord.fx(coord.tx(0))}" y2="${coord.fx(coord.ty(yL))}" />
          <line x1="${coord.fx(coord.tx(k))}" y1="${coord.fx(coord.ty(0))}" x2="${coord.fx(coord.tx(k))}" y2="${coord.fx(coord.ty(yR))}" />
          <line x1="${coord.fx(coord.tx(0))}" y1="${coord.fx(coord.ty(yR))}" x2="${coord.fx(coord.tx(k))}" y2="${coord.fx(coord.ty(yR))}" />
        </g>
        ${axesSvg(coord, uid)}
        <path d="${pts.join(' ')}" fill="none" stroke="${C.curve}" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="${coord.fx(coord.tx(-k))}" cy="${coord.fx(coord.ty(yL))}" r="3.4" fill="${C.accent}" />
        <circle cx="${coord.fx(coord.tx(0))}" cy="${coord.fx(coord.ty(d))}" r="3" fill="${C.curve}" />
        <circle cx="${coord.fx(coord.tx(k))}" cy="${coord.fx(coord.ty(yR))}" r="3.4" fill="${C.accent}" />
        <text x="${coord.fx(coord.tx(-k))}" y="${coord.fx(coord.ty(0) + (yL >= 0 ? 15 : -7))}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="11.5" fill="${C.ink}">${-k}</text>
        <text x="${coord.fx(coord.tx(k))}" y="${coord.fx(coord.ty(0) + (yR >= 0 ? 15 : -7))}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="11.5" fill="${C.ink}">${k}</text>
        <text x="${coord.fx(coord.tx(0) + 7)}" y="${coord.fx(coord.ty(yL) + 4)}" font-family="Be Vietnam Pro, sans-serif" font-size="11.5" fill="${C.ink}">${yL}</text>
        <text x="${coord.fx(coord.tx(0) - 7)}" y="${coord.fx(coord.ty(yR) + 4)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="11.5" fill="${C.ink}">${yR}</text>
      </svg>
    `;
  }

  function svgHistogram(edges, freqs, xLabel, uid) {
    const ox = 48;
    const oy = 198;
    const bw = 42;
    const maxFreq = Math.max(...freqs);
    const maxAxis = Math.ceil((maxFreq + 2) / 2) * 2;
    const maxH = 154;
    const unitY = maxH / maxAxis;
    let bars = '';
    let ticksX = '';
    freqs.forEach((v, i) => {
      const x = ox + i * bw;
      const h = v * unitY;
      const y = oy - h;
      bars += `
        <rect x="${x}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" fill="#9DC2EB" stroke="${C.curve}" stroke-width="1.3" />
        <text x="${x + bw / 2}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">${v}</text>
      `;
      ticksX += `<text x="${x}" y="${oy + 16}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="11" fill="${C.ink}">${edges[i]}</text>`;
    });
    ticksX += `<text x="${ox + freqs.length * bw}" y="${oy + 16}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="11" fill="${C.ink}">${edges[edges.length - 1]}</text>`;
    let ticksY = '';
    let gridY = '';
    for (let v = 0; v <= maxAxis; v += 2) {
      const y = oy - v * unitY;
      ticksY += `<text x="${ox - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="11" fill="${C.ink}">${v}</text>`;
      if (v > 0) gridY += `<line x1="${ox}" y1="${y.toFixed(1)}" x2="${ox + freqs.length * bw + 12}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="1" />`;
    }
    return `
      <svg class="math-svg math-svg-wide" viewBox="0 0 368 238" role="img" aria-label="Biểu đồ tần số ghép nhóm">
        <defs>
          <marker id="arr-${uid}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${C.axis}" />
          </marker>
        </defs>
        <rect width="368" height="238" rx="8" fill="${C.paper}" />
        ${gridY}
        ${bars}
        <line x1="${ox}" y1="${oy}" x2="${ox + freqs.length * bw + 26}" y2="${oy}" stroke="${C.axis}" stroke-width="1.4" marker-end="url(#arr-${uid})" />
        <line x1="${ox}" y1="${oy}" x2="${ox}" y2="24" stroke="${C.axis}" stroke-width="1.4" marker-end="url(#arr-${uid})" />
        ${ticksX}
        ${ticksY}
        <text x="${ox + 10}" y="18" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">Tần số</text>
        <text x="${ox + freqs.length * bw + 28}" y="${oy + 32}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">${xLabel}</text>
      </svg>
    `;
  }

  function svgRiver(widthM, diagM) {
    return `
      <svg class="math-svg math-svg-wide" viewBox="0 0 420 185" role="img" aria-label="Sơ đồ sông rộng ${widthM} m">
        <rect width="420" height="185" rx="8" fill="${C.paper}" />
        <rect x="16" y="16" width="388" height="32" rx="4" fill="#EEF3E6" stroke="#C5D3B4" stroke-width="1" />
        <rect x="16" y="137" width="388" height="32" rx="4" fill="#EEF3E6" stroke="#C5D3B4" stroke-width="1" />
        <rect x="16" y="48" width="388" height="89" fill="${C.water}" stroke="${C.waterStroke}" stroke-width="1" />
        <g stroke="#B2D4F2" stroke-width="1.2" stroke-linecap="round">
          <path d="M36 74 Q58 68 80 74 T124 74" fill="none" />
          <path d="M210 92 Q232 86 254 92 T298 92" fill="none" />
          <path d="M72 114 Q94 108 116 114 T160 114" fill="none" />
        </g>
        <line x1="348" y1="50" x2="348" y2="135" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="3 2" />
        <polygon points="348,48 344.5,56 351.5,56" fill="${C.ink}" />
        <polygon points="348,137 344.5,129 351.5,129" fill="${C.ink}" />
        <rect x="354" y="81" width="46" height="22" rx="4" fill="rgba(255,255,255,0.9)" />
        <text x="377" y="96" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">${widthM} m</text>
        <line x1="300" y1="137" x2="80" y2="48" stroke="${C.accent}" stroke-width="2" stroke-dasharray="6 4" />
        <rect x="162" y="79" width="64" height="22" rx="4" fill="rgba(255,255,255,0.92)" stroke="${C.accent}" stroke-width="0.9" />
        <text x="194" y="94" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="11.5" fill="${C.accent}">${diagM} m</text>
        <circle cx="80" cy="48" r="5" fill="${C.accent}" stroke="#fff" stroke-width="1.5" />
        <circle cx="300" cy="137" r="5" fill="${C.curve}" stroke="#fff" stroke-width="1.5" />
        <text x="80" y="34" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="11" fill="${C.accent}">B (MỤC TIÊU)</text>
        <text x="210" y="35" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="11.5" fill="#465A38">Bờ sông</text>
        <text x="200" y="157" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="11.5" fill="#465A38">Bờ sông</text>
        <text x="300" y="158" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="12" fill="${C.curve}">A (Cứu hộ)</text>
      </svg>
    `;
  }

  function svgPool(side) {
    return `
      <svg class="math-svg" viewBox="0 0 250 245" role="img" aria-label="Mảnh vườn hình vuông ABCD cạnh ${side} m và bể bơi AMEN">
        <rect width="250" height="245" rx="8" fill="${C.paper}" />
        <rect x="42" y="36" width="168" height="168" fill="#F8FAFC" stroke="${C.ink}" stroke-width="1.8" />
        <rect x="42" y="36" width="84" height="84" fill="${C.water}" stroke="${C.curve}" stroke-width="2" />
        <line x1="42" y1="204" x2="210" y2="36" stroke="${C.accent}" stroke-width="1.5" stroke-dasharray="5 3" />
        <circle cx="126" cy="120" r="4" fill="${C.accent}" />
        <text x="84" y="82" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.curve}">Bể bơi</text>
        <text x="126" y="222" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">Cạnh = ${side} m</text>
        <g font-family="Lora, Georgia, serif" font-style="italic" font-weight="600" font-size="14" fill="${C.ink}">
          <text x="26" y="34">A</text>
          <text x="26" y="212">B</text>
          <text x="216" y="212">C</text>
          <text x="216" y="34">D</text>
          <text x="22" y="125">M</text>
          <text x="122" y="26">N</text>
          <text x="134" y="131" fill="${C.accent}">E</text>
        </g>
      </svg>
    `;
  }

  function svgOpenBox(side) {
    return `
      <svg class="math-svg" viewBox="0 0 260 245" role="img" aria-label="Tấm tôn hình vuông cạnh ${side} cm cắt 4 góc vuông x">
        <rect width="260" height="245" rx="8" fill="${C.paper}" />
        <rect x="46" y="30" width="168" height="168" fill="#EEF4FB" stroke="${C.ink}" stroke-width="1.8" />
        <!-- Cutout corners -->
        <g fill="#FCEEE9" stroke="${C.accent}" stroke-width="1.4" stroke-dasharray="4 3">
          <rect x="46" y="30" width="36" height="36" />
          <rect x="178" y="30" width="36" height="36" />
          <rect x="46" y="162" width="36" height="36" />
          <rect x="178" y="162" width="36" height="36" />
        </g>
        <!-- Fold lines -->
        <rect x="82" y="66" width="96" height="96" fill="#FFFFFF" stroke="${C.curve}" stroke-width="1.5" stroke-dasharray="5 3" />
        <text x="130" y="118" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.curve}">Đáy hộp</text>
        <text x="64" y="52" text-anchor="middle" font-style="italic" font-family="Lora, serif" font-size="12" fill="${C.accent}">x</text>
        <text x="196" y="52" text-anchor="middle" font-style="italic" font-family="Lora, serif" font-size="12" fill="${C.accent}">x</text>
        <text x="64" y="184" text-anchor="middle" font-style="italic" font-family="Lora, serif" font-size="12" fill="${C.accent}">x</text>
        <text x="196" y="184" text-anchor="middle" font-style="italic" font-family="Lora, serif" font-size="12" fill="${C.accent}">x</text>
        <text x="130" y="220" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="12" fill="${C.ink}">${side} cm</text>
        <text x="26" y="118" text-anchor="middle" transform="rotate(-90 26 118)" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="12" fill="${C.ink}">${side} cm</text>
      </svg>
    `;
  }

  function svgTripod(r, h, L) {
    return `
      <svg class="math-svg" viewBox="0 0 300 245" role="img" aria-label="Sơ đồ 3 dây cáp treo đèn chùm cân bằng lực">
        <defs>
          <marker id="arr-weight" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${C.accent}" />
          </marker>
        </defs>
        <rect width="300" height="245" rx="8" fill="${C.paper}" />
        <!-- Ceiling ellipse -->
        <ellipse cx="150" cy="54" rx="92" ry="22" fill="#F2F6FC" stroke="${C.asymptote}" stroke-width="1.3" stroke-dasharray="5 3" />
        <!-- Center I to S height -->
        <line x1="150" y1="54" x2="150" y2="162" stroke="${C.asymptote}" stroke-width="1.2" stroke-dasharray="4 3" />
        <line x1="150" y1="54" x2="226" y2="66" stroke="${C.asymptote}" stroke-width="1.2" stroke-dasharray="3 2" />
        <!-- 3 cables -->
        <g stroke="${C.curve}" stroke-width="2.1">
          <line x1="150" y1="162" x2="74" y2="66" />
          <line x1="150" y1="162" x2="226" y2="66" />
          <line x1="150" y1="162" x2="150" y2="32" />
        </g>
        <!-- Weight arrow -->
        <line x1="150" y1="162" x2="150" y2="218" stroke="${C.accent}" stroke-width="2.3" marker-end="url(#arr-weight)" />
        <!-- Points -->
        <circle cx="74" cy="66" r="3.6" fill="${C.ink}" />
        <circle cx="226" cy="66" r="3.6" fill="${C.ink}" />
        <circle cx="150" cy="32" r="3.6" fill="${C.ink}" />
        <circle cx="150" cy="54" r="3" fill="${C.asymptote}" />
        <circle cx="150" cy="162" r="6" fill="${C.gold}" stroke="#fff" stroke-width="1.5" />
        <!-- Labels -->
        <text x="60" y="70" font-style="italic" font-family="Lora, serif" font-weight="600" font-size="13" fill="${C.ink}">A</text>
        <text x="234" y="70" font-style="italic" font-family="Lora, serif" font-weight="600" font-size="13" fill="${C.ink}">B</text>
        <text x="150" y="22" text-anchor="middle" font-style="italic" font-family="Lora, serif" font-weight="600" font-size="13" fill="${C.ink}">C</text>
        <text x="136" y="52" font-style="italic" font-family="Lora, serif" font-size="12" fill="${C.asymptote}">I</text>
        <text x="132" y="168" font-style="italic" font-family="Lora, serif" font-weight="600" font-size="13" fill="${C.ink}">S</text>
        <text x="190" y="56" font-family="Be Vietnam Pro, sans-serif" font-size="11" fill="${C.asymptote}">R=${r} m</text>
        <text x="156" y="116" font-family="Be Vietnam Pro, sans-serif" font-size="11" fill="${C.asymptote}">h=${h} m</text>
        <text x="198" y="128" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.curve}">L=${L} m</text>
        <text x="160" y="210" font-style="italic" font-family="Lora, serif" font-weight="700" font-size="13" fill="${C.accent}">P</text>
      </svg>
    `;
  }

  function svgCableIsland(d, L) {
    return `
      <svg class="math-svg math-svg-wide" viewBox="0 0 420 205" role="img" aria-label="Sơ đồ kéo cáp quang từ trạm A trên bờ biển ra đảo B">
        <rect width="420" height="205" rx="8" fill="${C.paper}" />
        <!-- Sea & Land -->
        <rect x="16" y="16" width="388" height="122" rx="4" fill="${C.water}" stroke="${C.waterStroke}" stroke-width="1" />
        <rect x="16" y="138" width="388" height="51" rx="4" fill="#EEF3E6" stroke="#C5D3B4" stroke-width="1" />
        <!-- Perpendicular BH -->
        <line x1="330" y1="50" x2="330" y2="138" stroke="${C.asymptote}" stroke-width="1.3" stroke-dasharray="4 3" />
        <rect x="320" y="128" width="10" height="10" fill="none" stroke="${C.asymptote}" stroke-width="1.2" />
        <!-- Proposed cable route A -> M -> B -->
        <line x1="68" y1="138" x2="244" y2="138" stroke="${C.emerald || '#0E7C5B'}" stroke-width="3.2" />
        <line x1="244" y1="138" x2="330" y2="50" stroke="${C.accent}" stroke-width="2.6" stroke-dasharray="6 3" />
        <!-- Distance L bracket -->
        <line x1="68" y1="162" x2="330" y2="162" stroke="${C.ink}" stroke-width="1.1" />
        <line x1="68" y1="156" x2="68" y2="168" stroke="${C.ink}" stroke-width="1.1" />
        <line x1="330" y1="156" x2="330" y2="168" stroke="${C.ink}" stroke-width="1.1" />
        <!-- Points -->
        <circle cx="68" cy="138" r="5" fill="#0E7C5B" stroke="#fff" stroke-width="1.5" />
        <circle cx="244" cy="138" r="4.5" fill="${C.curve}" stroke="#fff" stroke-width="1.5" />
        <circle cx="330" cy="138" r="4" fill="${C.ink}" />
        <circle cx="330" cy="50" r="7" fill="#D4E4C1" stroke="${C.accent}" stroke-width="1.8" />
        <!-- Labels -->
        <text x="330" y="34" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="11.5" fill="${C.accent}">Đảo B</text>
        <text x="339" y="98" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">${d} km</text>
        <text x="68" y="154" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="11" fill="#0E7C5B">Trạm A</text>
        <text x="244" y="154" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="11" fill="${C.curve}">M</text>
        <text x="330" y="154" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="11" fill="${C.ink}">H</text>
        <text x="199" y="180" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">Bờ biển (AH = ${L} km)</text>
        <text x="156" y="131" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="10.5" fill="#0E7C5B">Cáp trên bờ</text>
        <text x="275" y="88" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="10.5" fill="${C.accent}">Cáp dưới biển</text>
      </svg>
    `;
  }

  // ==========================================================================
  // PART I (12 fresh questions)
  // ==========================================================================
  function genP1Q1(uid) {
    if (Math.random() < 0.55) {
      // Rational graph reading (asymptotes or y-intercept)
      const c = pick([-3, -2, -1, 1, 2, 3]);
      let a = pick([-2, -1, 1, 2, 3]);
      let b = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
      while (a * c === b) b += 1; // avoid degenerate constant
      const xv = -c;
      const yh = a;
      const askType = pick(['eq', 'va_ha']);
      if (askType === 'eq') {
        const makeEq = (aa, bb, cc) => (aa * cc === bb ? null : `$y = \\dfrac{${fmtLinear(aa, bb)}}{${fmtLinear(1, cc)}}$`);
        const correct = makeEq(a, b, c);
        const { options, answer, optionOrder } = makeUniqueOptions(correct, [
          makeEq(a, -b, c),
          makeEq(-a, b, c),
          makeEq(a, b, -c),
          makeEq(a + 1, b, c),
          makeEq(a, b + 2, c),
          makeEq(a - 1, b, -c),
        ]);
        return {
          id: `${uid}_p1_q1`,
          num: 1,
          stem: 'Đường cong trong hình vẽ bên là đồ thị của hàm số nào dưới đây?',
          svgHtml: svgRational11(a, b, c, `${uid}_r1`),
          options, answer, optionOrder,
          solution: `Từ đồ thị ta đọc được:\n• Tiệm cận đứng: $x = ${xv} \\Rightarrow$ mẫu số là $${fmtShift(xv)}$.\n• Tiệm cận ngang: $y = ${yh} \\Rightarrow$ hệ số $x$ trên tử là $${a}$.\n• Giao với trục $Oy$: $\\left(0; ${fmtFrac(b, c)}\\right)$, khớp với hàm số ${correct}.`,
        };
      } else {
        const correct = `TCĐ: $x = ${xv}$, TCN: $y = ${yh}$`;
        const { options, answer, optionOrder } = makeUniqueOptions(correct, [
          `TCĐ: $x = ${-xv}$, TCN: $y = ${yh}$`,
          `TCĐ: $x = ${yh}$, TCN: $y = ${xv}$`,
          `TCĐ: $x = ${xv}$, TCN: $y = ${-yh}$`,
          `TCĐ: $x = ${xv + 1}$, TCN: $y = ${yh}$`,
        ]);
        return {
          id: `${uid}_p1_q1`,
          num: 1,
          stem: 'Cho hàm số phân thức có đồ thị như hình vẽ bên. Tiệm cận đứng (TCĐ) và tiệm cận ngang (TCN) của đồ thị lần lượt là:',
          svgHtml: svgRational11(a, b, c, `${uid}_r1`),
          options, answer, optionOrder,
          solution: `Quan sát hai đường nét đứt trên đồ thị:\n• Đường thẳng đứng là tiệm cận đứng $x = ${xv}$.\n• Đường nằm ngang là tiệm cận ngang $y = ${yh}$.`,
        };
      }
    } else {
      // Cubic graph extrema reading
      const sign = pick([1, -1]);
      const k = pick([1, 2]);
      const d = randInt(-2, 2);
      const yL = sign * (-k * k * k + 3 * k * k * k) + d; // sign*(2k^3)+d
      const yR = sign * (k * k * k - 3 * k * k * k) + d;  // -sign*(2k^3)+d
      const isMax = sign === 1;
      const pt = isMax ? fmtCoord(-k, yL) : fmtCoord(k, yR);
      const correct = `$M${pt}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$M${isMax ? fmtCoord(k, yR) : fmtCoord(-k, yL)}$`,
        `$x = ${isMax ? -k : k}$`,
        `$x = ${isMax ? k : -k}$`,
        `$M${fmtCoord(0, d)}$`,
      ]);
      return {
        id: `${uid}_p1_q1`,
        num: 1,
        stem: `Cho hàm số $y = f(x)$ có đồ thị như hình vẽ sau. Điểm cực đại của **đồ thị** hàm số $y = f(x)$ là:`,
        svgHtml: svgCubic(sign, k, d, `${uid}_c1`),
        options, answer, optionOrder,
        solution: `Điểm cực đại của **đồ thị** hàm số là một điểm có đầy đủ tọa độ $(x; y)$ tại đỉnh lồi của đồ thị.\nQuan sát hình vẽ, điểm cực đại là $M${pt}$.`,
      };
    }
  }

  function genP1Q2(uid) {
    // Monotonicity of cubic y = sign*(x^3 - 1.5(r1+r2)x^2 + 3r1r2 x) + d -> use 2*sign*x^3 - 3*sign*(r1+r2)x^2 + 6*sign*r1*r2 x + d
    const sign = pick([1, -1]);
    const r1 = randInt(-3, 1);
    const r2 = r1 + pick([2, 3, 4]);
    const d = randInt(-5, 5);
    const c3 = 2 * sign;
    const c2 = -3 * sign * (r1 + r2);
    const c1 = 6 * sign * r1 * r2;
    const poly = fmtPoly([[c3, 3], [c2, 2], [c1, 1], [d, 0]]);
    const dPoly = fmtPoly([[3 * c3, 2], [2 * c2, 1], [c1, 0]]);
    const askInc = Math.random() < 0.5;
    const wantBetween = (sign === -1 && askInc) || (sign === 1 && !askInc);

    const midInterval = `$(${r1}; ${r2})$`;
    const leftInterval = `$(-\\infty; ${r1})$`;
    const rightInterval = `$(${r2}; +\\infty)$`;
    const wrongSpan = `$(${r1}; ${r2 + 2})$`;
    const wrongFull = `$(-\\infty; +\\infty)$`;

    const correct = wantBetween ? midInterval : pick([leftInterval, rightInterval]);
    const distractorSet = wantBetween
      ? [leftInterval, rightInterval, wrongSpan, wrongFull]
      : [midInterval, wrongSpan, `$(${r1 - 1}; ${r2})$`, wrongFull];

    const { options, answer, optionOrder } = makeUniqueOptions(correct, distractorSet);
    return {
      id: `${uid}_p1_q2`,
      num: 2,
      stem: `Hàm số $y = ${poly}$ ${askInc ? 'đồng biến' : 'nghịch biến'} trên khoảng nào dưới đây?`,
      options, answer, optionOrder,
      solution: `Ta có $y' = ${dPoly} = ${6 * sign}(x ${r1 < 0 ? `+ ${-r1}` : `- ${r1}`})(x ${r2 < 0 ? `+ ${-r2}` : `- ${r2}`})$.\nCho $y' = 0 \\Leftrightarrow x = ${r1}$ hoặc $x = ${r2}$.\nDấu của $y'$: ${sign === 1 ? 'dương' : 'âm'} trên $(-\\infty; ${r1}) \\cup (${r2}; +\\infty)$ và ${sign === 1 ? 'âm' : 'dương'} trên $(${r1}; ${r2})$.\nVậy hàm số ${askInc ? 'đồng biến' : 'nghịch biến'} trên ${correct}.`,
    };
  }

  function genP1Q3(uid) {
    if (Math.random() < 0.5) {
      // Rational max/min on [lo; hi]
      const c = pick([1, 2, 3]);
      let a = pick([1, 2, 3, 4]);
      let b = randInt(-3, 5);
      while (a * c === b) b += 1;
      const lo = 0;
      const hi = pick([2, 3, 4]);
      const vLo = b / c;
      const vHi = (a * hi + b) / (hi + c);
      const askMax = Math.random() < 0.6;
      const ansVal = askMax ? Math.max(vLo, vHi) : Math.min(vLo, vHi);
      const ansStr = askMax
        ? (vHi >= vLo ? fmtFrac(a * hi + b, hi + c) : fmtFrac(b, c))
        : (vHi <= vLo ? fmtFrac(a * hi + b, hi + c) : fmtFrac(b, c));
      const otherStr = askMax
        ? (vHi >= vLo ? fmtFrac(b, c) : fmtFrac(a * hi + b, hi + c))
        : (vHi <= vLo ? fmtFrac(b, c) : fmtFrac(a * hi + b, hi + c));
      const correct = `$${ansStr}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$${otherStr}$`,
        `$${fmtFrac(a * hi + b + 1, hi + c)}$`,
        `$${fmtFrac(a, 1)}$`,
        `$${Math.round(ansVal) + 1}$`,
      ]);
      const det = a * c - b;
      return {
        id: `${uid}_p1_q3`,
        num: 3,
        stem: `Giá trị ${askMax ? 'lớn nhất' : 'nhỏ nhất'} của hàm số $y = \\dfrac{${fmtLinear(a, b)}}{${fmtLinear(1, c)}}$ trên đoạn $[${lo}; ${hi}]$ bằng:`,
        options, answer, optionOrder,
        solution: `Ta có $y' = \\dfrac{${det}}{(${fmtLinear(1, c)})^2}$ luôn ${det > 0 ? 'dương' : 'âm'} trên $[${lo}; ${hi}]$.\nTính giá trị hai đầu mút: $y(${lo}) = ${fmtFrac(b, c)}$ và $y(${hi}) = ${fmtFrac(a * hi + b, hi + c)}$.\nVậy giá trị ${askMax ? 'lớn nhất' : 'nhỏ nhất'} là ${correct}.`,
      };
    } else {
      // Radical y = sqrt(R^2 - (x - h)^2)
      const R = pick([2, 3, 4, 5]);
      const h = randInt(-3, 3);
      const b = 2 * h;
      const cc = R * R - h * h;
      const inner = fmtPoly([[-1, 2], [b, 1], [cc, 0]]);
      const correct = `$${R}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$${R * R}$`,
        `$\\sqrt{${R}}$`,
        `$0$`,
        `$${R + 1}$`,
      ]);
      return {
        id: `${uid}_p1_q3`,
        num: 3,
        stem: `Giá trị lớn nhất của hàm số $y = \\sqrt{${inner}}$ là:`,
        options, answer, optionOrder,
        solution: `Biến đổi biểu thức trong căn: $${inner} = ${R * R} - (${fmtShift(h)})^2 \\le ${R * R}$.\nDấu bằng xảy ra tại $x = ${h}$.\nVậy $\\max y = \\sqrt{${R * R}} = ${R}$.`,
      };
    }
  }

  function genP1Q4(uid) {
    const c = pick([1, 2]);
    const a = pick([-4, -3, -2, 2, 3, 4, 5]);
    const d = pick([-3, -2, -1, 1, 2, 3]) * c;
    let b = randInt(-5, 5);
    while (a * d === b * c) b += 1;
    const askHoriz = Math.random() < 0.6;
    const fracHA = fmtFrac(a, c);
    const fracVA = fmtFrac(-d, c);
    const correct = askHoriz ? `$y = ${fracHA}$` : `$x = ${fracVA}$`;
    const { options, answer, optionOrder } = makeUniqueOptions(correct, [
      `$x = ${fracHA}$`,
      `$y = ${fracVA}$`,
      `$y = ${fmtFrac(-a, c)}$`,
      `$x = ${fmtFrac(d, c)}$`,
    ]);
    return {
      id: `${uid}_p1_q4`,
      num: 4,
      stem: `Đồ thị hàm số $y = \\dfrac{${fmtLinear(a, b)}}{${fmtLinear(c, d)}}$ có đường tiệm cận ${askHoriz ? 'ngang' : 'đứng'} là:`,
      options, answer, optionOrder,
      solution: askHoriz
        ? `Ta có $\\lim\\limits_{x \\to \\pm\\infty} \\dfrac{${fmtLinear(a, b)}}{${fmtLinear(c, d)}} = ${fracHA}$.\nVậy đường tiệm cận ngang là $y = ${fracHA}$.`
        : `Cho mẫu số bằng $0$: $${fmtLinear(c, d)} = 0 \\Leftrightarrow x = ${fracVA}$.\nVì tử số khác $0$ tại $x = ${fracVA}$ nên tiệm cận đứng là $x = ${fracVA}$.`,
    };
  }

  function genP1Q5(uid) {
    // Slant asymptote of (k*x^2 + (kp+m)x + (mp+r)) / (x + p) = kx + m + r/(x+p)
    const k = pick([-2, -1, 1, 2, 3]);
    const m = randInt(-4, 4);
    const p = pick([-3, -2, -1, 1, 2, 3]);
    const r = pick([-5, -3, -2, 2, 3, 4, 5]);
    const B = k * p + m;
    const C0 = m * p + r;
    const numStr = fmtPoly([[k, 2], [B, 1], [C0, 0]]);
    const denStr = fmtLinear(1, p);
    const correct = `$y = ${fmtLinear(k, m)}$`;
    const { options, answer, optionOrder } = makeUniqueOptions(correct, [
      `$y = ${fmtLinear(k, m + 2)}$`,
      `$y = ${fmtLinear(k, -m)}$`,
      `$y = ${fmtLinear(k, B)}$`,
      `$y = ${fmtLinear(-k, m)}$`,
    ]);
    return {
      id: `${uid}_p1_q5`,
      num: 5,
      stem: `Đường tiệm cận xiên của đồ thị hàm số $y = \\dfrac{${numStr}}{${denStr}}$ có phương trình là:`,
      options, answer, optionOrder,
      solution: `Chia đa thức: $y = ${fmtLinear(k, m)} + \\dfrac{${r}}{${denStr}}$.\nVì $\\lim\\limits_{x \\to \\pm\\infty} \\left[y - (${fmtLinear(k, m)})\\right] = \\lim\\limits_{x \\to \\pm\\infty} \\dfrac{${r}}{${denStr}} = 0$ nên tiệm cận xiên là $y = ${fmtLinear(k, m)}$.`,
    };
  }

  function genP1Q6(uid) {
    const start = pick([140, 145, 150, 155]);
    const step = pick([5, 10]);
    const edges = Array.from({ length: 6 }, (_, i) => start + i * step);
    const freqs = [randInt(3, 8), randInt(8, 14), randInt(11, 18), randInt(6, 12), randInt(3, 7)];
    const st = groupedStats(edges, freqs);
    const headers = ['Chiều cao (cm)', ...freqs.map((_, i) => `[${edges[i]};${edges[i + 1]})`)];
    const rows = [['Số học sinh', ...freqs.map(String)]];

    // Pick standard deviation interval avoiding exact boundary
    const half = step === 5 ? 0.5 : 1;
    const low = Math.floor(st.std / half) * half;
    const distLow = st.std - low;
    const distHigh = (low + half) - st.std;
    if (Math.min(distLow, distHigh) < 0.05) {
      // Fall back to clean range question when too close to bin boundary
      const correct = `$${st.range}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$${step}$`,
        `$${edges[edges.length - 1]}$`,
        `$${edges[0]}$`,
        `$${st.range - step}$`,
      ]);
      return {
        id: `${uid}_p1_q6`,
        num: 6,
        stem: 'Khảo sát chiều cao (cm) của học sinh một lớp 12, ta được bảng số liệu sau:',
        table: { headers, rows },
        stemAfter: 'Khoảng biến thiên của mẫu số liệu ghép nhóm trên bằng:',
        options, answer, optionOrder,
        solution: `Khoảng biến thiên $R = ${edges[edges.length - 1]} - ${edges[0]} = ${st.range}$.`,
      };
    }

    const fmtBin = (a) => `$(${fmtDec(a, 1)}; ${fmtDec(a + half, 1)})$`;
    const correct = fmtBin(low);
    const { options, answer, optionOrder } = makeUniqueOptions(correct, [
      fmtBin(low - half),
      fmtBin(low + half),
      fmtBin(low + 2 * half),
      fmtBin(Math.max(0, low - 2 * half)),
    ]);
    return {
      id: `${uid}_p1_q6`,
      num: 6,
      stem: 'Khảo sát chiều cao (cm) của học sinh một lớp 12, ta được bảng số liệu sau:',
      table: { headers, rows },
      stemAfter: 'Độ lệch chuẩn của mẫu số liệu ghép nhóm trên thuộc khoảng nào sau đây?',
      options, answer, optionOrder,
      solution: `Cỡ mẫu $n = ${st.n}$.\nGiá trị đại diện: $${st.mids.map((m) => fmtDec(m, 1)).join(';\\ ')}$.\n• Số trung bình: $\\bar{x} \\approx ${fmtDecFixed(st.mean, 3)}$.\n• Phương sai: $s^2 \\approx ${fmtDecFixed(st.variance, 3)}$.\n• Độ lệch chuẩn: $s = \\sqrt{s^2} \\approx ${fmtDecFixed(st.std, 2)} \\in ${correct.replace(/\$/g, '')}$.`,
    };
  }

  function genP1Q7(uid) {
    if (Math.random() < 0.55) {
      const a = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
      const b = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
      const c = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
      const plane = pick(['Oxy', 'Oxz', 'Oyz']);
      const sym = plane === 'Oxy' ? [a, b, -c] : plane === 'Oxz' ? [a, -b, c] : [-a, b, c];
      const correct = `$${fmtCoord(sym[0], sym[1], sym[2])}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$${fmtCoord(-sym[0], -sym[1], -sym[2])}$`,
        `$${fmtCoord(a, b, c)}$`,
        `$${fmtCoord(b, a, sym[2])}$`,
        `$${fmtCoord(-a, -b, c)}$`,
      ]);
      return {
        id: `${uid}_p1_q7`,
        num: 7,
        stem: `Trong không gian $Oxyz$, cho $\\overrightarrow{OM} = ${fmtVecIJK(a, b, c)}$. Tọa độ điểm đối xứng của $M$ qua mặt phẳng $(${plane})$ là:`,
        options, answer, optionOrder,
        solution: `Ta có $M${fmtCoord(a, b, c)}$.\nĐiểm đối xứng qua mặt phẳng $(${plane})$ giữ nguyên hai tọa độ thuộc $(${plane})$ và đổi dấu tọa độ còn lại: $${fmtCoord(sym[0], sym[1], sym[2])}$.`,
      };
    } else {
      const gx = randInt(-3, 4);
      const gy = randInt(-3, 4);
      const gz = randInt(-2, 3);
      const ax = randInt(-2, 3), ay = randInt(-2, 3), az = randInt(-2, 3);
      const bx = randInt(-2, 3), by = randInt(-2, 3), bz = randInt(-2, 3);
      const cx = 3 * gx - ax - bx, cy = 3 * gy - ay - by, cz = 3 * gz - az - bz;
      const lenSq = gx * gx + gy * gy + gz * gz;
      const sqrtVal = Math.sqrt(lenSq);
      const isInt = Math.abs(sqrtVal - Math.round(sqrtVal)) < 1e-9;
      const correct = isInt ? `$${Math.round(sqrtVal)}$` : `$\\sqrt{${lenSq}}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$${lenSq}$`,
        `$\\sqrt{${lenSq + 3}}$`,
        `$\\sqrt{${Math.max(2, lenSq - 2)}}$`,
        `$${Math.round(sqrtVal) + 2}$`,
      ]);
      return {
        id: `${uid}_p1_q7`,
        num: 7,
        stem: `Trong không gian $Oxyz$, cho tam giác $ABC$ có $A${fmtCoord(ax, ay, az)}$, $B${fmtCoord(bx, by, bz)}$, $C${fmtCoord(cx, cy, cz)}$. Gọi $G$ là trọng tâm tam giác $ABC$. Độ dài vectơ $\\overrightarrow{OG}$ bằng:`,
        options, answer, optionOrder,
        solution: `Tọa độ trọng tâm $G = \\dfrac{A + B + C}{3} = ${fmtCoord(gx, gy, gz)}$.\nĐộ dài $|\\overrightarrow{OG}| = \\sqrt{${gx}^2 + ${gy}^2 + ${gz}^2} = ${correct.replace(/\$/g, '')}$.`,
      };
    }
  }

  function genP1Q8(uid) {
    if (Math.random() < 0.55) {
      const edge = pick([4, 6, 8, 10, 12]);
      const askOpp = Math.random() < 0.5;
      if (askOpp) {
        const correct = `$0$`;
        const { options, answer, optionOrder } = makeUniqueOptions(correct, [
          `$${edge * edge}$`,
          `$${(edge * edge) / 2}$`,
          `$-${(edge * edge) / 2}$`,
          `$-${edge * edge}$`,
        ]);
        return {
          id: `${uid}_p1_q8`,
          num: 8,
          stem: `Cho tứ diện đều $ABCD$ cạnh bằng $${edge}$. Tính tích vô hướng $\\overrightarrow{AB}\\cdot\\overrightarrow{CD}$.`,
          options, answer, optionOrder,
          solution: `Trong tứ diện đều, các cặp cạnh đối luôn vuông góc nhau ($AB \\perp CD$).\nDo đó $\\overrightarrow{AB}\\cdot\\overrightarrow{CD} = 0$.`,
        };
      } else {
        const val = (edge * edge) / 2;
        const correct = `$${val}$`;
        const { options, answer, optionOrder } = makeUniqueOptions(correct, [
          `$0$`,
          `$${edge * edge}$`,
          `$-${val}$`,
          `$${edge * 2}$`,
        ]);
        return {
          id: `${uid}_p1_q8`,
          num: 8,
          stem: `Cho tứ diện đều $ABCD$ cạnh bằng $${edge}$. Tính tích vô hướng $\\overrightarrow{AB}\\cdot\\overrightarrow{AC}$.`,
          options, answer, optionOrder,
          solution: `Tam giác $ABC$ đều cạnh $${edge}$ nên $(\\overrightarrow{AB}, \\overrightarrow{AC}) = 60^\\circ$.\nSuy ra $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = ${edge}\\cdot ${edge}\\cdot\\cos 60^\\circ = ${val}$.`,
        };
      }
    } else {
      const correct = '$\\overrightarrow{AM} = \\overrightarrow{AB} + \\overrightarrow{AD} + \\dfrac{1}{2}\\overrightarrow{AA\'}$';
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        '$\\overrightarrow{AM} = \\overrightarrow{AB} + \\overrightarrow{AD} + \\overrightarrow{AA\'}$',
        '$\\overrightarrow{AM} = \\dfrac{1}{2}\\overrightarrow{AB} + \\overrightarrow{AD} + \\overrightarrow{AA\'}$',
        '$\\overrightarrow{AM} = \\overrightarrow{AB} + \\dfrac{1}{2}\\overrightarrow{AD} + \\dfrac{1}{2}\\overrightarrow{AA\'}$',
      ]);
      return {
        id: `${uid}_p1_q8`,
        num: 8,
        stem: "Cho hình hộp $ABCD.A'B'C'D'$. Gọi $M$ là trung điểm của cạnh $CC'$. Đẳng thức nào sau đây là đúng?",
        svgKey: 'v1_p1_q11',
        options, answer, optionOrder,
        solution: "Theo quy tắc hình bình hành: $\\overrightarrow{AM} = \\overrightarrow{AC} + \\overrightarrow{CM} = \\overrightarrow{AB} + \\overrightarrow{AD} + \\dfrac{1}{2}\\overrightarrow{CC'} = \\overrightarrow{AB} + \\overrightarrow{AD} + \\dfrac{1}{2}\\overrightarrow{AA'}$.",
      };
    }
  }

  function genP1Q9(uid) {
    if (Math.random() < 0.5) {
      const uLen = pick([3, 4, 5, 6]);
      const vLen = pick([4, 5, 6, 8]);
      const ang = pick([60, 120, 90]);
      const val = ang === 90 ? 0 : ang === 60 ? (uLen * vLen) / 2 : -(uLen * vLen) / 2;
      const correct = `$${val}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$${-val}$`,
        `$${uLen * vLen}$`,
        `$${(uLen * vLen) / 2}\\sqrt{3}$`,
        `$${uLen + vLen}$`,
      ]);
      return {
        id: `${uid}_p1_q9`,
        num: 9,
        stem: `Cho hai vectơ $\\vec{u}$ và $\\vec{v}$ thỏa mãn $|\\vec{u}| = ${uLen}$, $|\\vec{v}| = ${vLen}$ và $(\\vec{u}, \\vec{v}) = ${ang}^\\circ$. Tính $\\vec{u}\\cdot\\vec{v}$.`,
        options, answer, optionOrder,
        solution: `$\\vec{u}\\cdot\\vec{v} = |\\vec{u}|\\cdot|\\vec{v}|\\cdot\\cos ${ang}^\\circ = ${uLen} \\cdot ${vLen} \\cdot \\left(${ang === 90 ? '0' : ang === 60 ? '\\dfrac{1}{2}' : '-\\dfrac{1}{2}'}\\right) = ${val}$.`,
      };
    } else {
      const cfg = pick([
        { u: [1, -1, 0], v: [0, 1, 0], ang: 135 },
        { u: [1, 1, 0], v: [1, 0, 0], ang: 45 },
        { u: [-1, 1, 0], v: [1, 0, 0], ang: 135 },
        { u: [1, 0, 1], v: [0, 1, 1], ang: 60 },
        { u: [1, 0, -1], v: [0, 1, 1], ang: 120 },
      ]);
      const correct = `$${cfg.ang}^\\circ$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        '$45^\\circ$', '$60^\\circ$', '$120^\\circ$', '$135^\\circ$', '$90^\\circ$',
      ]);
      const dot = cfg.u[0] * cfg.v[0] + cfg.u[1] * cfg.v[1] + cfg.u[2] * cfg.v[2];
      return {
        id: `${uid}_p1_q9`,
        num: 9,
        stem: `Trong không gian $Oxyz$, cho $\\vec{u} = ${fmtCoord(...cfg.u)}$ và $\\vec{v} = ${fmtCoord(...cfg.v)}$. Góc giữa hai vectơ $\\vec{u}$ và $\\vec{v}$ là:`,
        options, answer, optionOrder,
        solution: `Ta có $\\cos(\\vec{u}, \\vec{v}) = \\dfrac{\\vec{u}\\cdot\\vec{v}}{|\\vec{u}|\\cdot|\\vec{v}|} = \\dfrac{${dot}}{\\sqrt{${cfg.u[0] ** 2 + cfg.u[1] ** 2 + cfg.u[2] ** 2}}\\cdot\\sqrt{${cfg.v[0] ** 2 + cfg.v[1] ** 2 + cfg.v[2] ** 2}}}$.\nSuy ra $(\\vec{u}, \\vec{v}) = ${cfg.ang}^\\circ$.`,
      };
    }
  }

  function genP1Q10(uid) {
    if (Math.random() < 0.5) {
      // Collinear vectors
      const k = pick([-3, -2, 2, 3]);
      const vx = pick([-2, -1, 1, 2]);
      const vy = pick([-2, -1, 1, 2, 3]);
      const vz = pick([-2, -1, 1, 2]);
      const shift = randInt(-4, 4);
      const mAns = k * vy - shift;
      const correct = `$m = ${mAns}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$m = ${mAns + 2}$`,
        `$m = ${mAns - 3}$`,
        `$m = ${-mAns}$`,
        `$m = ${mAns + 1}$`,
      ]);
      return {
        id: `${uid}_p1_q10`,
        num: 10,
        stem: `Trong không gian $Oxyz$, cho hai vectơ $\\vec{u} = (${k * vx};\\ ${shift === 0 ? 'm' : fmtLinear(1, shift, 'm')};\\ ${k * vz})$ và $\\vec{v} = ${fmtCoord(vx, vy, vz)}$. Giá trị của $m$ để hai vectơ $\\vec{u}, \\vec{v}$ cùng phương là:`,
        options, answer, optionOrder,
        solution: `Hai vectơ cùng phương khi $\\dfrac{${k * vx}}{${vx}} = \\dfrac{${shift === 0 ? 'm' : fmtLinear(1, shift, 'm')}}{${vy}} = \\dfrac{${k * vz}}{${vz}} = ${k}$.\nSuy ra $${shift === 0 ? 'm' : fmtLinear(1, shift, 'm')} = ${k * vy} \\Leftrightarrow m = ${mAns}$.`,
      };
    } else {
      // Perpendicular vectors
      const ux = pick([-2, -1, 1, 2, 3]);
      const uy = pick([-2, -1, 1, 2, 3]);
      const uz = pick([1, 2, -1, -2]);
      const vx = pick([-3, -2, 1, 2, 3]);
      const vy = pick([-2, -1, 1, 2, 3]);
      const target = -(ux * vx + uy * vy);
      const mAns = target; // uz * m = - (ux*vx + uy*vy) -> set uz=1 or adjust
      const uzz = 1;
      const ans = -(ux * vx + uy * vy);
      const correct = `$m = ${ans}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$m = ${-ans}$`,
        `$m = ${ans + 2}$`,
        `$m = ${ans - 1}$`,
        `$m = ${ans + 4}$`,
      ]);
      return {
        id: `${uid}_p1_q10`,
        num: 10,
        stem: `Trong không gian $Oxyz$, cho hai vectơ $\\vec{u} = (${ux};\\ ${uy};\\ ${uzz})$ và $\\vec{v} = (${vx};\\ ${vy};\\ m)$. Giá trị của $m$ để $\\vec{u} \\perp \\vec{v}$ là:`,
        options, answer, optionOrder,
        solution: `$\\vec{u} \\perp \\vec{v} \\Leftrightarrow \\vec{u}\\cdot\\vec{v} = 0 \\Leftrightarrow ${ux}\\cdot(${vx}) + ${uy}\\cdot(${vy}) + ${uzz}\\cdot m = 0 \\Leftrightarrow m = ${ans}$.`,
      };
    }
  }

  function genP1Q11(uid) {
    const mode = pick(['rev', 'vel', 'temp', 'force']);
    if (mode === 'rev') {
      const p0 = pick([200, 300, 400, 500, 600]);
      const k = pick([2, 3, 4, 5]);
      const x0 = pick([10, 15, 20, 25, 30]);
      const rev = x0 * (p0 - k * x0);
      const correct = `${rev} (triệu đồng)`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `${p0 - k * x0} (triệu đồng)`,
        `${x0 * p0} (triệu đồng)`,
        `${rev - k * x0 * x0} (triệu đồng)`,
        `${rev + 200} (triệu đồng)`,
      ]);
      return {
        id: `${uid}_p1_q11`,
        num: 11,
        stem: `Một công ty đưa ra hàm giá bán mỗi sản phẩm là $p(x) = ${p0} - ${k}x$ (triệu đồng), trong đó $x$ là số sản phẩm bán được. Doanh thu của công ty khi bán ra $${x0}$ sản phẩm là:`,
        options, answer, optionOrder,
        solution: `Doanh thu $R(x) = x\\cdot p(x) = x(${p0} - ${k}x)$.\nVới $x = ${x0}$: $R(${x0}) = ${x0} \\cdot (${p0} - ${k * x0}) = ${rev}$ (triệu đồng).`,
      };
    } else if (mode === 'vel') {
      const a = pick([2, 3, 4, 5]);
      const b = randInt(3, 12);
      const vMax = 3 * a * a + b;
      const correct = `$${vMax}$ m/s`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$${b}$ m/s`,
        `$${vMax - 3}$ m/s`,
        `$${vMax + 6}$ m/s`,
        `$${3 * a * a}$ m/s`,
      ]);
      return {
        id: `${uid}_p1_q11`,
        num: 11,
        stem: `Một chất điểm chuyển động theo quy luật $s(t) = -t^3 + ${3 * a}t^2 + ${b}t$ (m), với $t \\ge 0$ (giây). Vận tốc lớn nhất của chất điểm đạt được là:`,
        options, answer, optionOrder,
        solution: `Vận tốc $v(t) = s'(t) = -3t^2 + ${6 * a}t + ${b} = -3(t - ${a})^2 + ${vMax} \\le ${vMax}$.\nVận tốc lớn nhất đạt $${vMax}$ m/s tại $t = ${a}$ giây.`,
      };
    } else if (mode === 'temp') {
      // Incubator temperature T(t) = -t^3 + 3at^2 + c
      const a = pick([2, 3, 4]);
      const c = pick([20, 22, 24, 25]);
      const askTime = Math.random() < 0.5;
      if (askTime) {
        const correct = `$t = ${a}$ (phút)`;
        const { options, answer, optionOrder } = makeUniqueOptions(correct, [
          `$t = ${2 * a}$ (phút)`,
          `$t = ${a + 1}$ (phút)`,
          `$t = ${Math.max(1, a - 1)}$ (phút)`,
          `$t = ${3 * a}$ (phút)`,
        ]);
        return {
          id: `${uid}_p1_q11`,
          num: 11,
          stem: `Nhiệt độ của một lò ấp sau $t$ phút bật máy được mô hình hóa bởi $T(t) = -t^3 + ${3 * a}t^2 + ${c}$ ($^\\circ\\text{C}$, $0 \\le t \\le ${2 * a}$). Nhiệt độ lò tăng nhanh nhất tại thời điểm:`,
          options, answer, optionOrder,
          solution: `Tốc độ tăng nhiệt độ là $T'(t) = -3t^2 + ${6 * a}t = -3(t - ${a})^2 + ${3 * a * a}$.\nĐạt cực đại tại $t = ${a}$ phút.`,
        };
      } else {
        const tMax = 4 * a * a * a + c;
        const correct = `$${tMax}^\\circ\\text{C}$`;
        const { options, answer, optionOrder } = makeUniqueOptions(correct, [
          `$${c}^\\circ\\text{C}$`,
          `$${2 * a * a * a + c}^\\circ\\text{C}$`,
          `$${tMax + 10}^\\circ\\text{C}$`,
          `$${tMax - 12}^\\circ\\text{C}$`,
        ]);
        return {
          id: `${uid}_p1_q11`,
          num: 11,
          stem: `Nhiệt độ của một lò ấp sau $t$ phút bật máy được cho bởi $T(t) = -t^3 + ${3 * a}t^2 + ${c}$ ($^\\circ\\text{C}$, $0 \\le t \\le ${2 * a}$). Nhiệt độ cao nhất mà lò đạt được trong khoảng thời gian trên là:`,
          options, answer, optionOrder,
          solution: `Ta có $T'(t) = -3t^2 + ${6 * a}t = 0 \\Leftrightarrow t = 0$ hoặc $t = ${2 * a}$.\n$T(0) = ${c}^\\circ\\text{C}$, $T(${2 * a}) = -${8 * a * a * a} + ${12 * a * a * a} + ${c} = ${tMax}^\\circ\\text{C}$.`,
        };
      }
    } else {
      // Resultant of two forces with exact integer magnitude
      const cfg = pick([
        { f1: 30, f2: 40, ang: 90, res: 50 },
        { f1: 60, f2: 80, ang: 90, res: 100 },
        { f1: 50, f2: 50, ang: 120, res: 50 },
        { f1: 30, f2: 50, ang: 60, res: 70 },
        { f1: 50, f2: 80, ang: 120, res: 70 },
      ]);
      const correct = `$${cfg.res}$ N`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$${cfg.f1 + cfg.f2}$ N`,
        `$${Math.abs(cfg.f2 - cfg.f1)}$ N`,
        `$${cfg.res + 10}$ N`,
        `$${cfg.res + 20}$ N`,
      ]);
      return {
        id: `${uid}_p1_q11`,
        num: 11,
        stem: `Hai lực $\\vec{F}_1, \\vec{F}_2$ cùng tác dụng vào một vật tại điểm $O$ với $|\\vec{F}_1| = ${cfg.f1}$ N, $|\\vec{F}_2| = ${cfg.f2}$ N và góc giữa hai lực bằng $${cfg.ang}^\\circ$. Độ lớn hợp lực $\\vec{F} = \\vec{F}_1 + \\vec{F}_2$ là:`,
        options, answer, optionOrder,
        solution: `Áp dụng định lý côsin cho hợp lực:\n$|\\vec{F}| = \\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos ${cfg.ang}^\\circ} = \\sqrt{${cfg.f1}^2 + ${cfg.f2}^2 + 2\\cdot ${cfg.f1}\\cdot ${cfg.f2}\\cos ${cfg.ang}^\\circ} = ${cfg.res}$ N.`,
      };
    }
  }

  function genP1Q12(uid) {
    const mode = pick(['landing', 'balloon_dist', 'drone_pos']);
    if (mode === 'landing') {
      const dx = pick([-4, -2, 2, 4, 6]);
      const dy = pick([-4, -2, 2, 4, 6]);
      const dz = -2;
      const zA = pick([4, 5, 6, 7]);
      const t = zA / 2;
      const xA = randInt(1, 6);
      const yA = randInt(2, 9);
      const xB = xA + dx, yB = yA + dy, zB = zA + dz;
      const a = xA + dx * t;
      const b = yA + dy * t;
      const askDiff = Math.random() < 0.5;
      const ans = askDiff ? b - a : a + b;
      const correct = `$S = ${fmtDec(ans, 1)}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$S = ${fmtDec(-ans, 1)}$`,
        `$S = ${fmtDec(ans + 2, 1)}$`,
        `$S = ${fmtDec(askDiff ? a + b : b - a, 1)}$`,
        `$S = ${fmtDec(ans - 3, 1)}$`,
      ]);
      return {
        id: `${uid}_p1_q12`,
        num: 12,
        stem: `Trong không gian $Oxyz$ (đơn vị: km), mặt phẳng $(Oxy)$ trùng với mặt sân bay. Một máy bay bay thẳng từ $A${fmtCoord(xA, yA, zA)}$ qua $B${fmtCoord(xB, yB, zB)}$ rồi tiếp tục giữ hướng bay để hạ cánh tại $M(a; b; 0)$. Tính $S = ${askDiff ? 'b - a' : 'a + b'}$.`,
        options, answer, optionOrder,
        solution: `Ta có $\\overrightarrow{AB} = ${fmtCoord(dx, dy, dz)}$.\nVới $\\overrightarrow{AM} = t\\overrightarrow{AB}$, ta có $M(${xA} + ${dx}t;\\ ${yA} + ${dy}t;\\ ${zA} - 2t)$.\nDo $M \\in (Oxy) \\Rightarrow ${zA} - 2t = 0 \\Rightarrow t = ${fmtDec(t, 1)}$.\nSuy ra $a = ${fmtDec(a, 1)}$, $b = ${fmtDec(b, 1)} \\Rightarrow S = ${fmtDec(ans, 1)}$.`,
      };
    } else if (mode === 'balloon_dist') {
      // Exact Pythagorean quadruple distance between two hot air balloons / drones
      const quad = pick([
        { d: [2, 3, 6], len: 7 },
        { d: [1, 4, 8], len: 9 },
        { d: [2, 6, 9], len: 11 },
        { d: [3, 4, 12], len: 13 },
      ]);
      const sc = pick([10, 20, 50]);
      const x1 = randInt(50, 120), y1 = randInt(50, 120), z1 = randInt(80, 150);
      const sx = pick([1, -1]), sy = pick([1, -1]), sz = pick([1, -1]);
      const dx = sx * quad.d[0] * sc, dy = sy * quad.d[1] * sc, dz = sz * quad.d[2] * sc;
      const x2 = x1 + dx, y2 = y1 + dy, z2 = z1 + dz;
      const dist = quad.len * sc;
      const correct = `$${dist}$ m`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$${dist + sc}$ m`,
        `$${dist - sc}$ m`,
        `$${Math.abs(dx) + Math.abs(dy) + Math.abs(dz)}$ m`,
        `$${dist + 2 * sc}$ m`,
      ]);
      return {
        id: `${uid}_p1_q12`,
        num: 12,
        stem: `Trong không gian $Oxyz$ (đơn vị: mét), hai chiếc khinh khí cầu đang ở vị trí $A${fmtCoord(x1, y1, z1)}$ và $B${fmtCoord(x2, y2, z2)}$. Khoảng cách giữa hai khinh khí cầu là:`,
        options, answer, optionOrder,
        solution: `Ta có $\\overrightarrow{AB} = ${fmtCoord(dx, dy, dz)}$.\nKhoảng cách $AB = \\sqrt{(${dx})^2 + (${dy})^2 + (${dz})^2} = ${dist}$ m.`,
      };
    } else {
      // Drone moving at constant velocity vector v
      const x0 = randInt(10, 40), y0 = randInt(10, 40), z0 = randInt(20, 60);
      const vx = pick([-4, -3, 3, 4, 5]), vy = pick([-4, -2, 2, 4, 6]), vz = pick([-2, -1, 1, 2, 3]);
      const t = pick([4, 5, 6, 10]);
      const nx = x0 + vx * t, ny = y0 + vy * t, nz = z0 + vz * t;
      const correct = `$${fmtCoord(nx, ny, nz)}$`;
      const { options, answer, optionOrder } = makeUniqueOptions(correct, [
        `$${fmtCoord(x0 + vx, y0 + vy, z0 + vz)}$`,
        `$${fmtCoord(nx, ny, z0 - vz * t)}$`,
        `$${fmtCoord(nx + vx, ny, nz)}$`,
        `$${fmtCoord(x0 - vx * t, y0 - vy * t, z0 - vz * t)}$`,
      ]);
      return {
        id: `${uid}_p1_q12`,
        num: 12,
        stem: `Một flycam xuất phát tại vị trí $A${fmtCoord(x0, y0, z0)}$ (đơn vị: mét), bay đều với vectơ vận tốc $\\vec{v} = ${fmtCoord(vx, vy, vz)}$ (m/s). Sau $${t}$ giây, vị trí của flycam là:`,
        options, answer, optionOrder,
        solution: `Vị trí sau $${t}$ giây là $M = A + ${t}\\vec{v} = (${x0} + ${t}\\cdot(${vx});\\ ${y0} + ${t}\\cdot(${vy});\\ ${z0} + ${t}\\cdot(${vz})) = ${fmtCoord(nx, ny, nz)}$.`,
      };
    }
  }

  // ==========================================================================
  // PART II (4 fresh True/False questions, 4 statements each)
  // ==========================================================================
  function genP2Q1(uid) {
    // Oxyz geometry on fresh points A, B, C
    const A = [randInt(0, 3), randInt(-3, 2), randInt(-1, 3)];
    const B = [A[0] + pick([-3, -2, 2, 3]), A[1] + pick([-3, -2, 2, 3]), A[2] + pick([-2, -1, 1, 2])];
    const C = [randInt(-2, 3), randInt(-2, 3), randInt(1, 5)];
    const AB = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
    const AC = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    const BC = [C[0] - B[0], C[1] - B[1], C[2] - B[2]];

    // a) M on Ox so ABM right at A -> AB.AM = 0 -> AB[0]*(m - A[0]) + AB[1]*(-A[1]) + AB[2]*(-A[2]) = 0
    const mVal = A[0] + (AB[1] * A[1] + AB[2] * A[2]) / AB[0];
    const aTrue = Math.random() < 0.5;
    const thresh = Math.floor(mVal) - 1;
    const aClaimGt = aTrue ? true : false;
    const aText = aClaimGt
      ? `Điểm $M \\in Ox$ sao cho tam giác $ABM$ vuông tại $A$ có hoành độ lớn hơn $${thresh}$.`
      : `Điểm $M \\in Ox$ sao cho tam giác $ABM$ vuông tại $A$ có hoành độ nhỏ hơn $${thresh}$.`;
    const aSol = `• **a) ${aTrue ? 'Đúng' : 'Sai'}:** Gọi $M(m; 0; 0)$. $\\overrightarrow{AB} = ${fmtCoord(...AB)}$, $\\overrightarrow{AM} = (m - ${A[0]};\\ ${-A[1]};\\ ${-A[2]})$. Giải $\\overrightarrow{AB}\\cdot\\overrightarrow{AM} = 0$ được $m = ${fmtFrac(AB[0] * A[0] + AB[1] * A[1] + AB[2] * A[2], AB[0])} \\approx ${fmtDec(mVal, 2)}$.`;

    // b) Dot product AB.AC
    const dot = AB[0] * AC[0] + AB[1] * AC[1] + AB[2] * AC[2];
    const bTrue = Math.random() < 0.5;
    const bClaim = bTrue ? dot : dot + pick([-5, -3, 3, 5]);
    const bText = `$\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = ${bClaim}$.`;
    const bSol = `• **b) ${bTrue ? 'Đúng' : 'Sai'}:** $\\overrightarrow{AB} = ${fmtCoord(...AB)}$, $\\overrightarrow{AC} = ${fmtCoord(...AC)} \\Rightarrow \\overrightarrow{AB}\\cdot\\overrightarrow{AC} = ${dot}$.`;

    // c) Parallelogram ABCD
    const D = [A[0] + BC[0], A[1] + BC[1], A[2] + BC[2]];
    const cTrue = Math.random() < 0.5;
    const cShow = cTrue ? D : [D[0], D[1], D[2] + pick([-3, -2, 2, 3])];
    const cText = `Tứ giác $ABCD$ là hình bình hành thì $D${fmtCoord(...cShow)}$.`;
    const cSol = `• **c) ${cTrue ? 'Đúng' : 'Sai'}:** $\\overrightarrow{AD} = \\overrightarrow{BC} = ${fmtCoord(...BC)} \\Rightarrow D = A + \\overrightarrow{BC} = ${fmtCoord(...D)}$.`;

    // d) N on Oy maximizing NA^2 + 2NB^2 - 5NC^2 -> coeff of y^2 is 1+2-5=-2; -2(yA+2yB-5yC)y -> y_opt = (yA+2yB-5yC)/(-2)
    const yOptNum = A[1] + 2 * B[1] - 5 * C[1];
    const yOpt = yOptNum / -2;
    const dTrue = Math.random() < 0.5;
    const yShow = dTrue ? fmtFrac(yOptNum, -2) : fmtFrac(yOptNum + 4, -2);
    const dText = `Điểm $N \\in Oy$ sao cho $NA^2 + 2NB^2 - 5NC^2$ đạt giá trị lớn nhất có tọa độ là $N(0;\\ ${yShow};\\ 0)$.`;
    const dSol = `• **d) ${dTrue ? 'Đúng' : 'Sai'}:** Với $N(0; y; 0)$, biểu thức có dạng $-2y^2 - 2(${yOptNum})y + \\text{hằng số}$, đạt lớn nhất khi $y = ${fmtFrac(yOptNum, -2)}$.`;

    return {
      id: `${uid}_p2_q1`,
      num: 1,
      stem: `Trong không gian $Oxyz$, cho các điểm $A${fmtCoord(...A)}$, $B${fmtCoord(...B)}$ và $C${fmtCoord(...C)}$. Xét tính đúng, sai của các mệnh đề sau:`,
      statements: [
        { key: 'a', text: aText, answer: aTrue },
        { key: 'b', text: bText, answer: bTrue },
        { key: 'c', text: cText, answer: cTrue },
        { key: 'd', text: dText, answer: dTrue },
      ],
      solution: [aSol, bSol, cSol, dSol].join('\n'),
    };
  }

  function genP2Q2(uid) {
    // y = k(x - x0) + m + k*r^2 / (x - x0) -> extrema at x1 = x0 - r, x2 = x0 + r
    const k = pick([1, 2]);
    const x0 = pick([-2, -1, 1, 2]);
    const r = pick([1, 2, 3]);
    const m = randInt(-2, 3);
    const p = -x0; // denominator is x + p = x - x0
    const B = k * p + m;
    // numerator = (x - x0)(kx + B) + k*r^2 = k*x^2 + (B - k*x0)*x + (k*r^2 - B*x0)
    const numC2 = k;
    const numC1 = B - k * x0;
    const numC0 = k * r * r - B * x0;
    const x1 = x0 - r, x2 = x0 + r;
    const y1 = k * (-r) + m + k * (-r); // = m - 2kr
    const y2 = k * r + m + k * r;       // = m + 2kr
    const dSq = (2 * r) ** 2 + (4 * k * r) ** 2; // 4r^2(1 + 4k^2)
    const lineSlope = 2 * k;
    const lineInt = m - 2 * k * x0;

    const numStr = fmtPoly([[numC2, 2], [numC1, 1], [numC0, 0]]);
    const denStr = fmtShift(x0);

    // a) Line through extrema: y = 2kx + (m - 2kx0)
    const aTrue = Math.random() < 0.5;
    const aInt = aTrue ? lineInt : lineInt + pick([-3, -2, 2, 3]);
    const aText = `Đường thẳng đi qua hai điểm cực trị của đồ thị hàm số là $y = ${fmtLinear(lineSlope, aInt)}$.`;
    const aSol = `• **a) ${aTrue ? 'Đúng' : 'Sai'}:** Đường thẳng qua hai cực trị có phương trình $y = \\dfrac{u'(x)}{v'(x)} = \\dfrac{${fmtLinear(2 * numC2, numC1)}}{1} = ${fmtLinear(lineSlope, lineInt)}$.`;

    // b) Vertical and slant asymptotes
    const bTrue = Math.random() < 0.5;
    const bText = bTrue
      ? `Tiệm cận đứng và tiệm cận xiên của đồ thị lần lượt là $x = ${x0}$ và $y = ${fmtLinear(k, B)}$.`
      : `Tiệm cận đứng và tiệm cận xiên của đồ thị lần lượt là $x = ${-x0}$ và $y = ${fmtLinear(k, B + 1)}$.`;
    const bSol = `• **b) ${bTrue ? 'Đúng' : 'Sai'}:** Chia đa thức được $y = ${fmtLinear(k, B)} + \\dfrac{${k * r * r}}{${denStr}}$, nên TCĐ là $x = ${x0}$ và TCX là $y = ${fmtLinear(k, B)}$.`;

    // c) Decreasing intervals (x1; x0) and (x0; x2)
    const cTrue = Math.random() < 0.5;
    const cText = cTrue
      ? `Hàm số nghịch biến trên các khoảng $(${x1}; ${x0})$ và $(${x0}; ${x2})$.`
      : `Hàm số đồng biến trên khoảng $(${x1}; ${x2})$.`;
    const cSol = `• **c) ${cTrue ? 'Đúng' : 'Sai'}:** $y' = ${k} - \\dfrac{${k * r * r}}{(${denStr})^2} = \\dfrac{${k}(x ${x1 < 0 ? `+ ${-x1}` : `- ${x1}`})(x ${x2 < 0 ? `+ ${-x2}` : `- ${x2}`})}{(${denStr})^2} < 0$ trên $(${x1}; ${x0})$ và $(${x0}; ${x2})$.`;

    // d) Distance between extrema
    const dTrue = Math.random() < 0.5;
    const dShow = dTrue ? dSq : dSq + pick([8, 12, -4]);
    const dText = `Khoảng cách giữa hai điểm cực trị của đồ thị hàm số bằng $\\sqrt{${dShow}}$.`;
    const dSol = `• **d) ${dTrue ? 'Đúng' : 'Sai'}:** Hai cực trị là $A${fmtCoord(x1, y1)}$ và $B${fmtCoord(x2, y2)}$. Do đó $AB = \\sqrt{(${2 * r})^2 + (${4 * k * r})^2} = \\sqrt{${dSq}}$.`;

    return {
      id: `${uid}_p2_q2`,
      num: 2,
      stem: `Cho hàm số $y = \\dfrac{${numStr}}{${denStr}}$ có đồ thị $(C)$. Xét tính đúng, sai của các mệnh đề sau:`,
      statements: [
        { key: 'a', text: aText, answer: aTrue },
        { key: 'b', text: bText, answer: bTrue },
        { key: 'c', text: cText, answer: cTrue },
        { key: 'd', text: dText, answer: dTrue },
      ],
      solution: [aSol, bSol, cSol, dSol].join('\n'),
    };
  }

  function genP2Q3(uid) {
    const ctx = pick([
      { topic: 'Thời gian (phút) tự học buổi tối của một số học sinh', col: 'Thời gian (phút)', row: 'Số học sinh', start: 30, step: 15 },
      { topic: 'Thời gian (phút) truy cập Internet mỗi ngày của một số học sinh', col: 'Thời gian (phút)', row: 'Số học sinh', start: 10, step: 5 },
      { topic: 'Quãng đường (km) chạy bộ mỗi tuần của một nhóm vận động viên', col: 'Quãng đường (km)', row: 'Số người', start: 5, step: 5 },
    ]);
    const edges = Array.from({ length: 6 }, (_, i) => ctx.start + i * ctx.step);
    const freqs = [randInt(3, 7), randInt(8, 14), randInt(12, 18), randInt(10, 16), randInt(3, 6)];
    const st = groupedStats(edges, freqs);
    const iqr = st.q3.value - st.q1.value;

    const aTrue = Math.random() < 0.5;
    const aText = `Khoảng biến thiên của mẫu số liệu ghép nhóm là $${aTrue ? st.range : st.range + ctx.step}$.`;
    const aSol = `• **a) ${aTrue ? 'Đúng' : 'Sai'}:** $R = ${edges[5]} - ${edges[0]} = ${st.range}$.`;

    const bTrue = Math.random() < 0.5;
    const wrongIdx = st.q3.groupIdx > 0 ? st.q3.groupIdx - 1 : st.q3.groupIdx + 1;
    const shownGrp = bTrue
      ? st.q3.groupLabel
      : `[${edges[wrongIdx]}; ${edges[wrongIdx + 1]})`;
    const bText = `Nhóm chứa tứ phân vị thứ ba $Q_3$ là $${shownGrp}$.`;
    const bSol = `• **b) ${bTrue ? 'Đúng' : 'Sai'}:** Cỡ mẫu $n = ${st.n}$, $\\dfrac{3n}{4} = ${fmtDec(st.q3.pos, 2)}$, tần số tích lũy: $${st.cum.join(',\\ ')}$, nên nhóm chứa $Q_3$ là $${st.q3.groupLabel}$.`;

    const q1Rounded = roundTo(st.q1.value, 1);
    const cTrue = Math.random() < 0.5;
    const cText = `Tứ phân vị thứ nhất $Q_1$ (làm tròn đến hàng phần mười) bằng $${fmtDec(cTrue ? q1Rounded : q1Rounded + 1.5, 1)}$.`;
    const cSol = `• **c) ${cTrue ? 'Đúng' : 'Sai'}:** $Q_1 = ${st.q1.low} + \\dfrac{${fmtDec(st.q1.pos, 2)} - ${st.q1.prev}}{${st.q1.freq}}\\cdot ${st.q1.h} \\approx ${fmtDecFixed(st.q1.value, 2)} \\approx ${fmtDec(q1Rounded, 1)}$.`;

    const bound = Math.round(iqr) + (Math.random() < 0.5 ? 2 : -2);
    const dClaim = Math.random() < 0.5 ? 'bé hơn' : 'lớn hơn';
    const dTrue = dClaim === 'bé hơn' ? iqr < bound : iqr > bound;
    const dText = `Khoảng tứ phân vị của mẫu số liệu ghép nhóm ${dClaim} $${bound}$.`;
    const dSol = `• **d) ${dTrue ? 'Đúng' : 'Sai'}:** $Q_3 \\approx ${fmtDecFixed(st.q3.value, 2)}$, $Q_1 \\approx ${fmtDecFixed(st.q1.value, 2)} \\Rightarrow \\Delta_Q = Q_3 - Q_1 \\approx ${fmtDecFixed(iqr, 2)}$.`;

    return {
      id: `${uid}_p2_q3`,
      num: 3,
      stem: `${ctx.topic} được thống kê ở bảng sau:`,
      table: {
        headers: [ctx.col, ...freqs.map((_, i) => `[${edges[i]};${edges[i + 1]})`)],
        rows: [[ctx.row, ...freqs.map(String)]],
      },
      statements: [
        { key: 'a', text: aText, answer: aTrue },
        { key: 'b', text: bText, answer: bTrue },
        { key: 'c', text: cText, answer: cTrue },
        { key: 'd', text: dText, answer: dTrue },
      ],
      solution: [aSol, bSol, cSol, dSol].join('\n'),
    };
  }

  function genP2Q4(uid) {
    const mode = pick(['drug', 'demand', 'motion']);
    if (mode === 'drug') {
      const k = pick([2, 3, 4, 5]);
      const n1 = pick([3, 4, 5, 6]);
      const Cval = n1 * (1 + k);
      const xMax = Math.sqrt(k);
      const maxVal = Cval / (2 * xMax);
      const testX = pick([3, 4, 5]);
      const valAtX = (Cval * testX) / (testX * testX + k);

      const aTrue = Math.random() < 0.5;
      const aText = `Giá trị của $C = ${aTrue ? Cval : Cval + k}$.`;
      const aSol = `• **a) ${aTrue ? 'Đúng' : 'Sai'}:** $N(1) = \\dfrac{C}{1 + ${k}} = ${n1} \\Rightarrow C = ${Cval}$.`;

      const bTrue = Math.random() < 0.5;
      const bShown = bTrue ? fmtFrac(Cval * testX, testX * testX + k) : fmtFrac(Cval * testX + 2, testX * testX + k);
      const bText = `Sau $${testX}$ phút, nồng độ thuốc trong máu là $${bShown}$ mg/l.`;
      const bSol = `• **b) ${bTrue ? 'Đúng' : 'Sai'}:** $N(${testX}) = \\dfrac{${Cval}\\cdot ${testX}}{${testX}^2 + ${k}} = ${fmtFrac(Cval * testX, testX * testX + k)} \\approx ${fmtDecFixed(valAtX, 2)}$ mg/l.`;

      const cap = Math.ceil(maxVal) + 1;
      const cTrue = Math.random() < 0.5;
      const cText = cTrue
        ? `Nồng độ thuốc trong máu không thể vượt quá $${cap}$ mg/l.`
        : `Tại một thời điểm nào đó, nồng độ thuốc trong máu đạt $${cap}$ mg/l.`;
      const cSol = `• **c) ${cTrue ? 'Đúng' : 'Sai'}:** $N'(x) = \\dfrac{${Cval}(${k} - x^2)}{(x^2 + ${k})^2} = 0 \\Leftrightarrow x = \\sqrt{${k}}$. Giá trị lớn nhất $N(\\sqrt{${k}}) = \\dfrac{${Cval}}{2\\sqrt{${k}}} \\approx ${fmtDecFixed(maxVal, 2)} < ${cap}$ mg/l.`;

      const incEnd = Math.ceil(xMax) + 1;
      const dTrue = Math.random() < 0.5;
      const dText = dTrue
        ? `Trong khoảng $(0; 1)$ nồng độ thuốc trong máu tăng dần.`
        : `Trong $${incEnd}$ phút đầu tiên nồng độ thuốc trong máu luôn tăng dần.`;
      const dSol = `• **d) ${dTrue ? 'Đúng' : 'Sai'}:** Hàm số chỉ tăng trên $(0; \\sqrt{${k}}) \\approx (0; ${fmtDecFixed(xMax, 2)})$ rồi giảm dần.`;

      return {
        id: `${uid}_p2_q4`,
        num: 4,
        stem: `Khi loại thuốc A được tiêm vào bệnh nhân, nồng độ thuốc trong máu (mg/l) sau $x$ phút được mô hình hóa bởi $N(x) = \\dfrac{Cx}{x^2 + ${k}}$, $x > 0$. Biết sau $1$ phút nồng độ thuốc là $${n1}$ mg/l.`,
        statements: [
          { key: 'a', text: aText, answer: aTrue },
          { key: 'b', text: bText, answer: bTrue },
          { key: 'c', text: cText, answer: cTrue },
          { key: 'd', text: dText, answer: dTrue },
        ],
        solution: [aSol, bSol, cSol, dSol].join('\n'),
      };
    } else if (mode === 'demand') {
      // Linear demand: sell 1000 units at p0 million, reduce 0.5 -> +100 units => p(x) = (p0 + 5) - 0.005x
      const prod = pick(['chiếc ti vi', 'máy lọc khí', 'laptop văn phòng']);
      const p0 = pick([12, 14, 16]);
      const pInt = p0 + 5; // 17, 19, 21
      const xRev = pInt * 100;
      const pRev = pInt / 2;
      const drop = p0 - pRev;
      const maxRev = 50 * pInt * pInt;
      const cLin = pInt % 2 === 1 ? 3 : 2; // ensures (pInt + cLin)/2 is exact integer!
      const pOpt = (pInt + cLin) / 2;
      const fixed = pick([10000, 12000]);

      const aTrue = Math.random() < 0.5;
      const aText = `Hàm cầu biểu diễn giá bán $p$ (triệu đồng) theo số lượng $x$ là $p(x) = ${aTrue ? pInt : pInt + 1} - 0,005x$.`;
      const aSol = `• **a) ${aTrue ? 'Đúng' : 'Sai'}:** Hệ số góc là $\\dfrac{-0,5}{100} = -0,005$. Qua $(1000; ${p0})$ suy ra $p(x) = ${pInt} - 0,005x$.`;

      const bTrue = Math.random() < 0.5;
      const bText = `Để doanh thu mỗi tuần đạt lớn nhất, cần giảm giá bán $${fmtDec(bTrue ? drop : drop + 1, 1)}$ triệu đồng/sản phẩm.`;
      const bSol = `• **b) ${bTrue ? 'Đúng' : 'Sai'}:** Doanh thu $R(x) = x(${pInt} - 0,005x)$ đạt max tại $x = ${xRev}$, khi đó $p = ${fmtDec(pRev, 1)}$, giảm $${p0} - ${fmtDec(pRev, 1)} = ${fmtDec(drop, 1)}$ triệu đồng.`;

      const cTrue = Math.random() < 0.5;
      const cText = `Doanh thu tối đa mỗi tuần có thể đạt được là $${cTrue ? maxRev : maxRev + 950}$ triệu đồng.`;
      const cSol = `• **c) ${cTrue ? 'Đúng' : 'Sai'}:** $R_{\\max} = ${xRev} \\cdot ${fmtDec(pRev, 1)} = ${maxRev}$ triệu đồng.`;

      const dTrue = Math.random() < 0.5;
      const dText = `Nếu hàm chi phí hàng tuần là $C(x) = ${fixed} + ${cLin}x$ (triệu đồng) thì nên bán với giá $${dTrue ? pOpt : pOpt + 1}$ triệu đồng để lợi nhuận lớn nhất.`;
      const dSol = `• **d) ${dTrue ? 'Đúng' : 'Sai'}:** Lợi nhuận $L(x) = -0,005x^2 + ${pInt - cLin}x - ${fixed}$ đạt max tại $x = ${(pInt - cLin) * 100}$, khi đó $p = ${pOpt}$ triệu đồng.`;

      return {
        id: `${uid}_p2_q4`,
        num: 4,
        stem: `Một nhà sản xuất trung bình bán được $1000$ ${prod} mỗi tuần với giá $${p0}$ triệu đồng/chiếc. Cứ giảm giá $500$ nghìn đồng/chiếc thì số lượng bán ra tăng thêm $100$ chiếc mỗi tuần (quan hệ tuyến tính). Gọi $x$ là số sản phẩm bán được mỗi tuần.`,
        statements: [
          { key: 'a', text: aText, answer: aTrue },
          { key: 'b', text: bText, answer: bTrue },
          { key: 'c', text: cText, answer: cTrue },
          { key: 'd', text: dText, answer: dTrue },
        ],
        solution: [aSol, bSol, cSol, dSol].join('\n'),
      };
    } else {
      // Motion s(t) = -t^3 + 3at^2 + bt
      const a = pick([2, 3, 4]);
      const b = pick([6, 9, 12, 15]);
      const t0 = pick([1, 2]);
      const vAtT0 = -3 * t0 * t0 + 6 * a * t0 + b;
      const vMax = 3 * a * a + b;

      const aTrue = Math.random() < 0.5;
      const aText = `Vận tốc tức thời của vật là $v(t) = -3t^2 + ${aTrue ? 6 * a : 3 * a}t + ${b}$ (m/s).`;
      const aSol = `• **a) ${aTrue ? 'Đúng' : 'Sai'}:** Đạo hàm $v(t) = s'(t) = -3t^2 + ${6 * a}t + ${b}$.`;

      const bTrue = Math.random() < 0.5;
      const bText = `Tại thời điểm $t = ${t0}$ giây, vận tốc của vật bằng $${bTrue ? vAtT0 : vAtT0 + 4}$ m/s.`;
      const bSol = `• **b) ${bTrue ? 'Đúng' : 'Sai'}:** $v(${t0}) = -3(${t0}^2) + ${6 * a}(${t0}) + ${b} = ${vAtT0}$ m/s.`;

      const cTrue = Math.random() < 0.5;
      const cText = `Vận tốc lớn nhất mà vật đạt được bằng $${cTrue ? vMax : vMax + 3}$ m/s.`;
      const cSol = `• **c) ${cTrue ? 'Đúng' : 'Sai'}:** $v(t) = -3(t - ${a})^2 + ${vMax} \\le ${vMax}$, đạt max tại $t = ${a}$ giây.`;

      const dTrue = Math.random() < 0.5;
      const dText = dTrue
        ? `Trong khoảng thời gian $(${a}; ${a + 2})$ giây, vật chuyển động chậm dần.`
        : `Trong khoảng thời gian $(0; ${a})$ giây, gia tốc của vật luôn âm.`;
      const dSol = `• **d) ${dTrue ? 'Đúng' : 'Sai'}:** Gia tốc $a(t) = v'(t) = -6t + ${6 * a}$ dương trên $(0; ${a})$ và âm trên $(${a}; ${a + 2})$; ngoài ra $v(t) > 0$ trên $(${a}; ${a + 2})$ nên vật chậm dần trên $(${a}; ${a + 2})$.`;

      return {
        id: `${uid}_p2_q4`,
        num: 4,
        stem: `Một ô tô thử nghiệm chuyển động thẳng theo phương trình $s(t) = -t^3 + ${3 * a}t^2 + ${b}t$ (m), với $t \\ge 0$ (giây). Xét tính đúng, sai của các mệnh đề sau:`,
        statements: [
          { key: 'a', text: aText, answer: aTrue },
          { key: 'b', text: bText, answer: bTrue },
          { key: 'c', text: cText, answer: cTrue },
          { key: 'd', text: dText, answer: dTrue },
        ],
        solution: [aSol, bSol, cSol, dSol].join('\n'),
      };
    }
  }

  // ==========================================================================
  // PART III (6 fresh short-answer questions)
  // ==========================================================================
  function genP3Q1(uid) {
    const mode = pick(['cubic_dist', 'asym_area', 'open_box']);
    if (mode === 'cubic_dist') {
      const r1 = pick([-2, -1]);
      const r2 = r1 + pick([2, 3, 4]);
      const d = randInt(-3, 4);
      const c3 = 2;
      const c2 = -3 * (r1 + r2);
      const c1 = 6 * r1 * r2;
      const f = (x) => c3 * x ** 3 + c2 * x ** 2 + c1 * x + d;
      const y1 = f(r1), y2 = f(r2);
      const dist = Math.hypot(r2 - r1, y2 - y1);
      const rounded = roundTo(dist, 1);
      return {
        id: `${uid}_p3_q1`,
        num: 1,
        stem: `Đồ thị hàm số $y = ${fmtPoly([[c3, 3], [c2, 2], [c1, 1], [d, 0]])}$ có hai điểm cực trị là $A, B$. Tìm khoảng cách giữa hai điểm $A$ và $B$ (làm tròn đến hàng phần mười).`,
        answer: fmtDec(rounded, 1),
        numeric: rounded,
        tolerance: 0.06,
        unit: '',
        solution: `Ta có $y' = ${fmtPoly([[3 * c3, 2], [2 * c2, 1], [c1, 0]])} = 0 \\Leftrightarrow x = ${r1}$ hoặc $x = ${r2}$.\nHai điểm cực trị: $A${fmtCoord(r1, y1)}$ và $B${fmtCoord(r2, y2)}$.\nKhoảng cách $AB = \\sqrt{(${r2 - r1})^2 + (${y2 - y1})^2} = \\sqrt{${(r2 - r1) ** 2 + (y2 - y1) ** 2}} \\approx ${fmtDecFixed(dist, 2)} \\approx ${fmtDec(rounded, 1)}$.`,
      };
    } else if (mode === 'asym_area') {
      const b = pick([2, 4, 6, 8, 10]);
      const c = randInt(5, 20);
      const area = (b * b) / 2;
      return {
        id: `${uid}_p3_q1`,
        num: 1,
        stem: `Cho hàm số $y = \\dfrac{x^2 + ${b}x + ${c}}{x}$. Đường tiệm cận xiên của đồ thị hàm số tạo với hai trục tọa độ một tam giác có diện tích bằng bao nhiêu?`,
        answer: `${area}`,
        numeric: area,
        tolerance: 0.01,
        unit: '',
        solution: `Ta có $y = x + ${b} + \\dfrac{${c}}{x}$, nên tiệm cận xiên là $y = x + ${b}$.\nGiao với $Ox$: $A(${-b}; 0)$; giao với $Oy$: $B(0; ${b})$.\nDiện tích tam giác $OAB$: $S = \\dfrac{1}{2}\\cdot ${b}\\cdot ${b} = ${area}$.`,
      };
    } else {
      // Open-top box optimization from square sheet side a
      const a = pick([12, 18, 24, 30, 36]);
      const xOpt = a / 6;
      const vMax = (2 * a * a * a) / 27;
      return {
        id: `${uid}_p3_q1`,
        num: 1,
        stem: `Từ một tấm tôn hình vuông cạnh $${a}$ cm, người ta cắt bỏ $4$ hình vuông bằng nhau cạnh $x$ (cm) ở $4$ góc rồi gập lên thành chiếc hộp không nắp (như hình vẽ). Thể tích lớn nhất của chiếc hộp là bao nhiêu $\\text{cm}^3$?`,
        svgHtml: svgOpenBox(a),
        answer: `${vMax}`,
        numeric: vMax,
        tolerance: 0.01,
        unit: 'cm³',
        solution: `Thể tích hộp: $V(x) = x(${a} - 2x)^2$, với $0 < x < ${a / 2}$.\nĐạo hàm: $V'(x) = (${a} - 2x)(${a} - 6x) = 0 \\Leftrightarrow x = ${xOpt}$ cm.\nThể tích lớn nhất: $V(${xOpt}) = ${xOpt}\\cdot(${a - 2 * xOpt})^2 = ${vMax}\\text{ cm}^3$.`,
      };
    }
  }

  function genP3Q2(uid) {
    const mode = pick(['plane', 'cable_bc', 'tripod']);
    if (mode === 'plane') {
      const ax = randInt(600, 900);
      const ay = randInt(400, 650);
      const az = randInt(5, 9);
      const dx = randInt(60, 160) * 2;
      const dy = randInt(20, 60) * 2;
      const dz = pick([2, 4]);
      const bx = ax + dx, by = ay + dy, bz = az + dz;
      const cx = bx + dx / 2, cy = by + dy / 2, cz = bz + dz / 2;
      const sum = cx + cy + cz;
      return {
        id: `${uid}_p3_q2`,
        num: 2,
        stem: `Trong không gian $Oxyz$ (đơn vị: km), một máy bay bay thẳng với vận tốc không đổi từ $A${fmtCoord(ax, ay, az)}$ đến $B${fmtCoord(bx, by, bz)}$ trong $10$ phút. Sau $5$ phút tiếp theo, máy bay ở vị trí $C(x; y; z)$. Tính $x + y + z$.`,
        answer: `${sum}`,
        numeric: sum,
        tolerance: 0.01,
        unit: '',
        solution: `Trong $10$ phút: $\\overrightarrow{AB} = ${fmtCoord(dx, dy, dz)}$.\nTrong $5$ phút tiếp theo: $\\overrightarrow{BC} = \\dfrac{1}{2}\\overrightarrow{AB} = ${fmtCoord(dx / 2, dy / 2, dz / 2)}$.\nVậy $C${fmtCoord(cx, cy, cz)} \\Rightarrow x + y + z = ${sum}$.`,
      };
    } else if (mode === 'cable_bc') {
      const B = [randInt(-2, 0), randInt(-2, 0), pick([2, 4])];
      const u = [pick([2, 4]), pick([2, 4]), 2];
      const C = [B[0] + u[0], B[1] + u[1], B[2] + u[2]];
      const A = [randInt(0, 3), randInt(-1, 2), randInt(1, 5)];
      const BA = [A[0] - B[0], A[1] - B[1], A[2] - B[2]];
      const denom = u[0] ** 2 + u[1] ** 2 + u[2] ** 2;
      const numer = BA[0] * u[0] + BA[1] * u[1] + BA[2] * u[2];
      let t = numer / denom;
      if (t < 0) t = 0;
      if (t > 1) t = 1;
      const hx = B[0] + t * u[0];
      const hy = B[1] + t * u[1];
      const hz = B[2] + t * u[2];
      const diff = roundTo(hy - hz, 1);
      return {
        id: `${uid}_p3_q2`,
        num: 2,
        stem: `Trong không gian $Oxyz$ (đơn vị: mét), sợi cáp thẳng nối $B${fmtCoord(...B)}$ và $C${fmtCoord(...C)}$. Từ trạm $A${fmtCoord(...A)}$, kỹ sư kéo dây thẳng đến điểm $H(a; b; c)$ trên đoạn $BC$ sao cho độ dài ngắn nhất. Tính $b - c$ (làm tròn đến hàng phần mười).`,
        answer: fmtDec(diff, 1),
        numeric: diff,
        tolerance: 0.06,
        unit: '',
        solution: `$\\overrightarrow{BC} = ${fmtCoord(...u)}$. Điểm $H$ trên đoạn $BC$ có $t = ${fmtDecFixed(t, 3)}$ (với $\\overrightarrow{AH}\\perp\\overrightarrow{BC}$).\nTọa độ $H\\left(${fmtDecFixed(hx, 2)};\\ ${fmtDecFixed(hy, 2)};\\ ${fmtDecFixed(hz, 2)}\\right)$.\nSuy ra $b - c \\approx ${fmtDecFixed(hy - hz, 2)} \\approx ${fmtDec(diff, 1)}$.`,
      };
    } else {
      // Equilibrium of 3 equal cables suspending a chandelier/load
      const tri = pick([
        { r: 3, h: 4, L: 5 },
        { r: 6, h: 8, L: 10 },
        { r: 5, h: 12, L: 13 },
      ]);
      const k = pick([10, 15, 20, 25, 30, 40]);
      const P = 3 * tri.h * k;
      const T = k * tri.L;
      return {
        id: `${uid}_p3_q2`,
        num: 2,
        stem: `Một chiếc đèn chùm nặng $P = ${P}$ N được treo cân bằng tại điểm $S$ nhờ $3$ sợi dây cáp bằng nhau dài $L = ${tri.L}$ m, đầu trên gắn cách đều nhau tại $A, B, C$ trên đường tròn trần nhà bán kính $R = ${tri.r}$ m (khoảng cách từ $S$ đến trần là $h = ${tri.h}$ m, như hình vẽ). Độ lớn lực căng trên mỗi sợi dây cáp bằng bao nhiêu N?`,
        svgHtml: svgTripod(tri.r, tri.h, tri.L),
        answer: `${T}`,
        numeric: T,
        tolerance: 0.01,
        unit: 'N',
        solution: `Do đối xứng, $3$ dây có cùng lực căng $T$.\nChiếu phương trình cân bằng lực lên phương thẳng đứng:\n$3T\\cdot\\dfrac{h}{L} = P \\Rightarrow T = \\dfrac{P\\cdot L}{3h} = \\dfrac{${P}\\cdot ${tri.L}}{3\\cdot ${tri.h}} = ${T}$ N.`,
      };
    }
  }

  function genP3Q3(uid) {
    if (Math.random() < 0.55) {
      const start = pick([80, 85, 90, 95]);
      const step = 5;
      const edges = Array.from({ length: 7 }, (_, i) => start + i * step);
      const freqs = [randInt(1, 3), randInt(3, 6), randInt(7, 10), randInt(9, 13), randInt(3, 5), randInt(1, 3)];
      const st = groupedStats(edges, freqs);
      const askQ1 = Math.random() < 0.6;
      const q = askQ1 ? st.q1 : st.q3;
      const rounded = roundTo(q.value, 1);
      return {
        id: `${uid}_p3_q3`,
        num: 3,
        stem: `Đo chiều cao (đơn vị: cm) của $${st.n}$ bé mầm non, thu được biểu đồ số liệu ghép nhóm sau:`,
        svgHtml: svgHistogram(edges, freqs, 'Chiều cao (cm)', `${uid}_h3`),
        stemAfter: `Hãy tìm tứ phân vị ${askQ1 ? 'thứ nhất $Q_1$' : 'thứ ba $Q_3$'} của mẫu số liệu ghép nhóm trên (làm tròn đến hàng phần mười).`,
        answer: fmtDec(rounded, 1),
        numeric: rounded,
        tolerance: 0.06,
        unit: 'cm',
        solution: `Tần số các nhóm lần lượt: $${freqs.join(',\\ ')}$, cỡ mẫu $n = ${st.n}$.\nVị trí ${askQ1 ? '$Q_1$' : '$Q_3$'} là $${fmtDec(q.pos, 2)}$, thuộc nhóm $${q.groupLabel}$.\n$${askQ1 ? 'Q_1' : 'Q_3'} = ${q.low} + \\dfrac{${fmtDec(q.pos, 2)} - ${q.prev}}{${q.freq}}\\cdot ${q.h} \\approx ${fmtDecFixed(q.value, 3)} \\approx ${fmtDec(rounded, 1)}$ cm.`,
      };
    } else {
      // Grouped standard deviation from table (rent / electricity / salary)
      const ctx = pick([
        { stem: 'Khảo sát chi phí thuê nhà hằng tháng (triệu đồng) của một số giáo viên, thu được bảng số liệu:', col: 'Chi phí (triệu)', row: 'Số người', start: 3, step: 3, unit: 'triệu đồng' },
        { stem: 'Khảo sát tiền điện hằng tháng (trăm nghìn đồng) của một số hộ gia đình, thu được bảng số liệu:', col: 'Tiền điện (trăm nghìn)', row: 'Số hộ', start: 4, step: 4, unit: 'trăm nghìn' },
      ]);
      const edges = Array.from({ length: 6 }, (_, i) => ctx.start + i * ctx.step);
      const freqs = [randInt(3, 6), randInt(7, 11), randInt(12, 16), randInt(10, 14), randInt(5, 9)];
      const st = groupedStats(edges, freqs);
      const rounded = roundTo(st.std, 2);
      return {
        id: `${uid}_p3_q3`,
        num: 3,
        stem: ctx.stem,
        table: {
          headers: [ctx.col, ...freqs.map((_, i) => `[${edges[i]};${edges[i + 1]})`)],
          rows: [[ctx.row, ...freqs.map(String)]],
        },
        stemAfter: 'Tính độ lệch chuẩn của mẫu số liệu ghép nhóm trên (không làm tròn trung gian, kết quả cuối làm tròn đến hàng phần trăm).',
        answer: fmtDecFixed(rounded, 2),
        numeric: rounded,
        tolerance: 0.02,
        unit: ctx.unit,
        solution: `Cỡ mẫu $n = ${st.n}$. Giá trị đại diện: $${st.mids.map((m) => fmtDec(m, 1)).join(';\\ ')}$.\n• Số trung bình: $\\bar{x} \\approx ${fmtDecFixed(st.mean, 4)}$.\n• Phương sai: $s^2 \\approx ${fmtDecFixed(st.variance, 4)}$.\n• Độ lệch chuẩn: $s = \\sqrt{s^2} \\approx ${fmtDecFixed(st.std, 4)} \\approx ${fmtDecFixed(rounded, 2)}$.`,
      };
    }
  }

  function genP3Q4(uid) {
    const mode = pick(['apartment', 'tax_profit', 'boat_fuel']);
    if (mode === 'apartment') {
      const basePrice = pick([6, 7, 8, 9]);
      const N = 10 * basePrice + pick([16, 20, 24, 30, 36]);
      const fixed = pick([40, 50, 60]);
      const xOpt = (N - 10 * basePrice) / 2;
      const optPrice = basePrice + 0.1 * xOpt;
      return {
        id: `${uid}_p3_q4`,
        num: 4,
        stem: `Khu chung cư có $${N}$ căn hộ; giá thuê $${basePrice}$ triệu đồng/tháng thì cho thuê hết; cứ tăng giá $100$ nghìn đồng/tháng thì có thêm $1$ căn bỏ trống. Chi phí vận hành cố định $${fixed}$ triệu đồng/tháng. Tìm giá thuê (triệu đồng/tháng) để lợi nhuận mỗi tháng lớn nhất.`,
        answer: fmtDec(optPrice, 1),
        numeric: optPrice,
        tolerance: 0.02,
        unit: 'triệu đồng',
        solution: `Gọi $x$ là số lần tăng $0,1$ triệu đồng.\nLợi nhuận: $L(x) = (${basePrice} + 0,1x)(${N} - x) - ${fixed} = -0,1x^2 + ${fmtDec(0.1 * N - basePrice, 1)}x + ${basePrice * N - fixed}$.\nĐạt max tại $x = ${xOpt}$.\nGiá thuê tối ưu: $${basePrice} + 0,1\\cdot ${xOpt} = ${fmtDec(optPrice, 1)}$ (triệu đồng/tháng).`,
      };
    } else if (mode === 'tax_profit') {
      const xOpt = pick([20, 25, 30, 35, 40]);
      const B = 20 * xOpt;
      const Radj = 850 - B < 100 ? 1200 : 1000;
      const cFinal = 0.85 * Radj - B;
      const d = pick([300, 400, 500]);
      return {
        id: `${uid}_p3_q4`,
        num: 4,
        stem: `Chi phí trung bình (nghìn đồng) sản xuất một đơn vị sản phẩm là $C(x) = 8,3x + ${cFinal} + \\dfrac{${d}}{x}$. Tổng doanh thu khi bán $x$ sản phẩm là $R(x) = ${Radj}x - 2x^2$ (nghìn đồng, $0 < x < 500$). Nếu đánh thuế $15\\%$ trên doanh thu, công ty cần bán bao nhiêu sản phẩm để lợi nhuận đạt lớn nhất?`,
        answer: `${xOpt}`,
        numeric: xOpt,
        tolerance: 0.01,
        unit: 'sản phẩm',
        solution: `Doanh thu sau thuế: $0,85R(x) = ${0.85 * Radj}x - 1,7x^2$.\nTổng chi phí: $T(x) = x\\cdot C(x) = 8,3x^2 + ${cFinal}x + ${d}$.\nLợi nhuận: $P(x) = -10x^2 + ${B}x - ${d}$, đạt max tại $x = \\dfrac{${B}}{20} = ${xOpt}$ (sản phẩm).`,
      };
    } else {
      // Boat running upstream fuel optimization: v_opt = 1.5 * v0
      const v0 = pick([6, 8, 10, 12, 14]);
      const vOpt = 1.5 * v0;
      const dist = pick([80, 100, 120, 150]);
      return {
        id: `${uid}_p3_q4`,
        num: 4,
        stem: `Một con tàu chạy ngược dòng sông có vận tốc dòng nước là $${v0}$ km/h trên quãng đường dài $${dist}$ km. Biết chi phí nhiên liệu mỗi giờ tỉ lệ thuận với lập phương vận tốc của tàu so với nước đứng yên ($C_{\\text{giờ}} = k v^3$, $v > ${v0}$). Tìm vận tốc $v$ (km/h) của tàu so với nước để tổng chi phí nhiên liệu trên cả hành trình là nhỏ nhất.`,
        answer: `${vOpt}`,
        numeric: vOpt,
        tolerance: 0.01,
        unit: 'km/h',
        solution: `Vận tốc thực ngược dòng là $v - ${v0}$, thời gian chạy $t = \\dfrac{${dist}}{v - ${v0}}$.\nTổng chi phí nhiên liệu: $C(v) = ${dist}k\\cdot\\dfrac{v^3}{v - ${v0}}$.\nĐạo hàm: $C'(v) = ${dist}k\\cdot\\dfrac{v^2(2v - ${3 * v0})}{(v - ${v0})^2} = 0 \\Leftrightarrow v = \\dfrac{${3 * v0}}{2} = ${vOpt}$ (km/h).`,
      };
    }
  }

  function genP3Q5(uid) {
    const mode = pick(['river', 'pool', 'tank', 'island_cable']);
    if (mode === 'river') {
      const W = pick([80, 100, 120, 150]);
      const k = pick([2, 3, 4]);
      const swim = (W * k) / Math.sqrt(k * k - 1);
      const rounded = Math.round(swim);
      return {
        id: `${uid}_p3_q5`,
        num: 5,
        stem: `Một nhân viên cứu hộ cần tiếp cận người bị nạn ở bờ sông đối diện. Sông thẳng, hai bờ song song, rộng $${W}\\text{ m}$, nước đứng yên; vận tốc bơi bằng $\\dfrac{1}{${k}}$ vận tốc chạy trên bờ. Vị trí người bị nạn cách cứu hộ $1\\text{ km}$ theo đường chim bay. Nhân viên phải bơi bao nhiêu mét để đến nơi nhanh nhất (làm tròn đến hàng đơn vị)?`,
        svgHtml: svgRiver(W, 1000),
        answer: `${rounded}`,
        numeric: rounded,
        tolerance: 0.6,
        unit: 'm',
        solution: `Đặt $t$ là đoạn bờ còn lại tương ứng với quãng đường bơi $d = \\sqrt{${W}^2 + t^2}$.\nThời gian: $T(t) = \\dfrac{L - t}{${k}v} + \\dfrac{\\sqrt{${W}^2 + t^2}}{v}$.\nGiải $T'(t) = 0 \\Leftrightarrow ${k}t = \\sqrt{${W}^2 + t^2} \\Rightarrow t = \\dfrac{${W}}{\\sqrt{${k * k - 1}}}$.\nQuãng đường bơi: $d = ${k}t = \\dfrac{${k * W}}{\\sqrt{${k * k - 1}}} \\approx ${fmtDecFixed(swim, 2)} \\approx ${rounded}\\text{ m}$.`,
      };
    } else if (mode === 'pool') {
      const side = pick([10, 12, 14, 16]);
      const areaGarden = side * side;
      const depth = pick([1, 1.5, 2]);
      const sBase = (side / 2) ** 2;
      const sWalls = 4 * (side / 2) * depth;
      const cost = sBase * 1 + sWalls * 0.5;
      return {
        id: `${uid}_p3_q5`,
        num: 5,
        stem: `Bác An xây bể bơi trẻ em trong mảnh vườn hình vuông $ABCD$ diện tích $${areaGarden}\\text{ m}^2$. Bể dạng hình hộp chữ nhật có hai đỉnh đối diện ở đáy là $A$ và $E \\in BD$, cạnh song song cạnh vườn như hình vẽ. Độ sâu bể là $${fmtDec(depth, 1)}\\text{ m}$. Chi phí lát gạch nền là $1\\,000\\,000\\text{ VNĐ/m}^2$ và thành bể là $500\\,000\\text{ VNĐ/m}^2$. Khi diện tích đáy bể lớn nhất, tổng chi phí lát nền và $4$ thành bể là bao nhiêu triệu đồng?`,
        svgHtml: svgPool(side),
        answer: fmtDec(cost, 1),
        numeric: cost,
        tolerance: 0.02,
        unit: 'triệu đồng',
        solution: `Cạnh vườn là $\\sqrt{${areaGarden}} = ${side}\\text{ m}$.\nĐặt $AM = x \\Rightarrow S_{\\text{đáy}} = x(${side} - x) \\le ${fmtDec(sBase, 1)}\\text{ m}^2$, đạt max khi $x = ${side / 2}\\text{ m}$.\n• Nền: $${fmtDec(sBase, 1)}\\cdot 1 = ${fmtDec(sBase, 1)}$ triệu đồng.\n• $4$ thành bể: $4\\cdot ${side / 2}\\cdot ${fmtDec(depth, 1)}\\cdot 0,5 = ${fmtDec(sWalls * 0.5, 1)}$ triệu đồng.\n• Tổng chi phí: $${fmtDec(cost, 1)}$ triệu đồng.`,
      };
    } else if (mode === 'tank') {
      // Open-top square-base tank minimizing material cost
      const x0 = pick([2, 3, 4, 5]);
      const V = x0 * x0 * x0;
      const minCost = 3 * x0 * x0;
      return {
        id: `${uid}_p3_q5`,
        num: 5,
        stem: `Người ta cần xây một bể chứa nước không nắp dạng hình hộp chữ nhật có đáy hình vuông và thể tích $${V}\\text{ m}^3$. Biết chi phí làm đáy bể là $1\\,000\\,000\\text{ VNĐ/m}^2$ và chi phí làm $4$ thành bể là $500\\,000\\text{ VNĐ/m}^2$. Tổng chi phí xây dựng tối thiểu là bao nhiêu triệu đồng?`,
        answer: `${minCost}`,
        numeric: minCost,
        tolerance: 0.01,
        unit: 'triệu đồng',
        solution: `Gọi cạnh đáy là $x > 0$ (m), chiều cao là $h = \\dfrac{${V}}{x^2}$ (m).\nTổng chi phí: $C(x) = x^2\\cdot 1 + 4xh\\cdot 0,5 = x^2 + \\dfrac{${2 * V}}{x}$ (triệu đồng).\nTheo bất đẳng thức AM–GM (hoặc đạo hàm $C'(x) = 0$): $x^2 + \\dfrac{${V}}{x} + \\dfrac{${V}}{x} \\ge 3\\sqrt[3]{${V}^2} = ${minCost}$, đạt khi $x = ${x0}$ m.`,
      };
    } else {
      // Fiber cable from shore A to island B with exact integer optimal cost
      const cfg = pick([
        { c2: 30, c1: 50, d: 4, xOpt: 3, hyp: 5, L: 10 },
        { c2: 30, c1: 50, d: 8, xOpt: 6, hyp: 10, L: 12 },
        { c2: 40, c1: 50, d: 3, xOpt: 4, hyp: 5, L: 10 },
        { c2: 40, c1: 50, d: 6, xOpt: 8, hyp: 10, L: 14 },
        { c2: 50, c1: 130, d: 12, xOpt: 5, hyp: 13, L: 15 },
      ]);
      const cost = cfg.c2 * (cfg.L - cfg.xOpt) + cfg.c1 * cfg.hyp;
      return {
        id: `${uid}_p3_q5`,
        num: 5,
        stem: `Một đảo $B$ cách bờ biển thẳng (tại điểm $H$) một khoảng $BH = ${cfg.d}$ km. Trạm phát điện $A$ nằm trên bờ cách $H$ một đoạn $AH = ${cfg.L}$ km (như hình vẽ). Người ta kéo đường cáp dọc bờ từ $A$ đến $M \\in AH$ rồi rẽ thẳng dưới biển từ $M$ ra đảo $B$. Biết chi phí cáp trên bờ là $${cfg.c2}$ triệu đồng/km và dưới biển là $${cfg.c1}$ triệu đồng/km. Tổng chi phí lắp đặt nhỏ nhất là bao nhiêu triệu đồng?`,
        svgHtml: svgCableIsland(cfg.d, cfg.L),
        answer: `${cost}`,
        numeric: cost,
        tolerance: 0.01,
        unit: 'triệu đồng',
        solution: `Đặt $HM = x$ ($0 \\le x \\le ${cfg.L}$).\nTổng chi phí: $C(x) = ${cfg.c2}(${cfg.L} - x) + ${cfg.c1}\\sqrt{${cfg.d}^2 + x^2}$.\nGiải $C'(x) = -${cfg.c2} + \\dfrac{${cfg.c1}x}{\\sqrt{${cfg.d}^2 + x^2}} = 0 \\Rightarrow x = ${cfg.xOpt}$ km.\nChi phí tối thiểu: $C(${cfg.xOpt}) = ${cfg.c2}\\cdot ${cfg.L - cfg.xOpt} + ${cfg.c1}\\cdot ${cfg.hyp} = ${cost}$ triệu đồng.`,
      };
    }
  }

  function genP3Q6(uid) {
    const mode = pick(['led_floor', 'tower_oxy', 'drone_wall']);
    if (mode === 'led_floor') {
      const xA = pick([2, 2.5, 3, 3.5]);
      const yA = pick([0.4, 0.5, 0.6, 0.8]);
      const zA = pick([1.8, 2, 2.2, 2.5]);
      const xB = pick([0.3, 0.4, 0.5, 0.6]);
      const yB = pick([1.5, 1.8, 2, 2.4]);
      const zB = pick([2, 2.2, 2.5, 2.8]);
      const dSq = (xB - xA) ** 2 + (yB - yA) ** 2 + (zB + zA) ** 2;
      const dist = Math.sqrt(dSq);
      const rounded = roundTo(dist, 2);
      return {
        id: `${uid}_p3_q6`,
        num: 6,
        stem: `Trong căn phòng thiết lập hệ trục $Oxyz$ (đơn vị: mét) như hình vẽ, mặt sàn là $(Oxy)$, hai tường là $(Oxz)$ và $(Oyz)$. Hai cây thông Noel đặt sao cho đỉnh $A$ cách $(Oxz)$ $${fmtDec(yA, 1)}\\text{ m}$, cách $(Oyz)$ $${fmtDec(xA, 1)}\\text{ m}$, cao $${fmtDec(zA, 1)}\\text{ m}$; đỉnh $B$ cách $(Oxz)$ $${fmtDec(yB, 1)}\\text{ m}$, cách $(Oyz)$ $${fmtDec(xB, 1)}\\text{ m}$, cao $${fmtDec(zB, 1)}\\text{ m}$. Người ta nối dây LED thẳng từ $A$ đến điểm $P$ trên mặt sàn rồi lên $B$. Tổng độ dài dây LED ngắn nhất là bao nhiêu mét (làm tròn đến hàng phần trăm)?`,
        svgKey: 'v1_p3_q6',
        answer: fmtDecFixed(rounded, 2),
        numeric: rounded,
        tolerance: 0.02,
        unit: 'm',
        solution: `Tọa độ $A(${fmtDec(xA, 1)};\\ ${fmtDec(yA, 1)};\\ ${fmtDec(zA, 1)})$ và $B(${fmtDec(xB, 1)};\\ ${fmtDec(yB, 1)};\\ ${fmtDec(zB, 1)})$.\nLấy $A'(${fmtDec(xA, 1)};\\ ${fmtDec(yA, 1)};\\ -${fmtDec(zA, 1)})$ đối xứng $A$ qua $(Oxy)$.\nĐộ dài ngắn nhất: $A'B = \\sqrt{${fmtDecFixed(dSq, 2)}} \\approx ${fmtDecFixed(dist, 4)} \\approx ${fmtDecFixed(rounded, 2)}\\text{ m}$.`,
      };
    } else if (mode === 'tower_oxy') {
      // Station M(a;b;0) minimizing MA^2 + MB^2 + MC^2
      const gx = randInt(1, 6), gy = randInt(1, 6), gz = randInt(2, 5);
      const ax = randInt(-2, 4), ay = randInt(-2, 4), az = randInt(1, 6);
      const bx = randInt(-2, 5), by = randInt(-2, 5), bz = randInt(1, 6);
      const cx = 3 * gx - ax - bx, cy = 3 * gy - ay - by, cz = 3 * gz - az - bz;
      const sum = gx + gy;
      return {
        id: `${uid}_p3_q6`,
        num: 6,
        stem: `Trong không gian $Oxyz$ (mặt đất là $(Oxy)$, đơn vị: km), ba trạm thu phát đặt tại $A${fmtCoord(ax, ay, az)}$, $B${fmtCoord(bx, by, bz)}$ và $C${fmtCoord(cx, cy, cz)}$. Kỹ sư chọn vị trí trạm trung tâm $M(a; b; 0)$ trên mặt đất sao cho $MA^2 + MB^2 + MC^2$ đạt giá trị nhỏ nhất. Tính $a + b$.`,
        answer: `${sum}`,
        numeric: sum,
        tolerance: 0.01,
        unit: '',
        solution: `Gọi $G = \\dfrac{A + B + C}{3} = ${fmtCoord(gx, gy, gz)}$ là trọng tâm $\\triangle ABC$.\nTa có $MA^2 + MB^2 + MC^2 = 3MG^2 + GA^2 + GB^2 + GC^2$, nhỏ nhất khi $M$ là hình chiếu của $G$ lên $(Oxy)$, tức $M(${gx};\\ ${gy};\\ 0)$.\nVậy $a + b = ${gx} + ${gy} = ${sum}$.`,
      };
    } else {
      // Drone touches wall (Oxz) then flies to B -> shortest path A'B
      const xA = randInt(1, 5), yA = randInt(2, 5), zA = randInt(2, 6);
      const xB = randInt(6, 10), yB = randInt(2, 6), zB = randInt(3, 8);
      const dSq = (xB - xA) ** 2 + (yB + yA) ** 2 + (zB - zA) ** 2;
      const dist = Math.sqrt(dSq);
      const rounded = roundTo(dist, 2);
      return {
        id: `${uid}_p3_q6`,
        num: 6,
        stem: `Một flycam bay thẳng từ $A${fmtCoord(xA, yA, zA)}$ chạm vào một điểm $K$ trên bức tường kính thuộc mặt phẳng $(Oxz)$ rồi bay thẳng đến $B${fmtCoord(xB, yB, zB)}$ (đơn vị: mét). Quãng đường bay ngắn nhất của flycam là bao nhiêu mét (làm tròn đến hàng phần trăm)?`,
        answer: fmtDecFixed(rounded, 2),
        numeric: rounded,
        tolerance: 0.02,
        unit: 'm',
        solution: `Lấy điểm $A'${fmtCoord(xA, -yA, zA)}$ đối xứng với $A$ qua $(Oxz)$.\nVì $KA = KA'$ nên $KA + KB = KA' + KB \\ge A'B$.\nQuãng đường ngắn nhất: $A'B = \\sqrt{(${xB - xA})^2 + (${yB + yA})^2 + (${zB - zA})^2} = \\sqrt{${dSq}} \\approx ${fmtDecFixed(dist, 4)} \\approx ${fmtDecFixed(rounded, 2)}$ m.`,
      };
    }
  }

  // Main factory
  window.generateFreshExam = function (roundNumber) {
    const n = roundNumber || 1;
    const uid = `gen_${n}_${Date.now()}_${randInt(100, 999)}`;
    return {
      id: 'gen',
      code: `ĐỀ MỚI #${n}`,
      title: 'Đề ôn tập cuối học kỳ I (Sinh ngẫu nhiên)',
      subtitle: 'Năm học 2026–2027 • Môn: Toán lớp 12',
      durationMinutes: 90,
      totalPoints: 10,
      description: 'Tự động sinh 22 câu hỏi mới hoàn toàn (hàm số, đồ thị, thống kê, Oxyz & tối ưu thực tế) mỗi lần bấm.',
      part1: [
        genP1Q1(uid),
        genP1Q2(uid),
        genP1Q3(uid),
        genP1Q4(uid),
        genP1Q5(uid),
        genP1Q6(uid),
        genP1Q7(uid),
        genP1Q8(uid),
        genP1Q9(uid),
        genP1Q10(uid),
        genP1Q11(uid),
        genP1Q12(uid),
      ],
      part2: [
        genP2Q1(uid),
        genP2Q2(uid),
        genP2Q3(uid),
        genP2Q4(uid),
      ],
      part3: [
        genP3Q1(uid),
        genP3Q2(uid),
        genP3Q3(uid),
        genP3Q4(uid),
        genP3Q5(uid),
        genP3Q6(uid),
      ],
    };
  };
})();
