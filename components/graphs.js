/* Accurate inline SVG mathematical graphs and geometric diagrams for Toan 12 HK1 */
(function () {
  const C = {
    ink: '#0F2342',
    muted: '#5A6B84',
    grid: '#E6ECF4',
    axis: '#1E3354',
    asymptote: '#5B708E',
    curve: '#14539A',
    accent: '#C84B28',
    emerald: '#0E7C5B',
    gold: '#D98218',
    water: '#DCEBF9',
    waterStroke: '#5E99D4',
    paper: '#FFFFFF',
  };

  function makeCoord(cfg) {
    const { w, h, xmin, xmax, ymin, ymax, pad = { l: 26, r: 22, t: 22, b: 22 } } = cfg;
    const iw = w - pad.l - pad.r;
    const ih = h - pad.t - pad.b;
    const tx = (x) => pad.l + ((x - xmin) / (xmax - xmin)) * iw;
    const ty = (y) => pad.t + ((ymax - y) / (ymax - ymin)) * ih;
    const fx = (n) => Number(n.toFixed(2));
    return { w, h, xmin, xmax, ymin, ymax, tx, ty, fx };
  }

  function samplePath(fn, x0, x1, steps, coord, clipMinY, clipMaxY) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const x = x0 + ((x1 - x0) * i) / steps;
      const y = fn(x);
      if (!Number.isFinite(y)) continue;
      if (clipMinY !== undefined && y < clipMinY) continue;
      if (clipMaxY !== undefined && y > clipMaxY) continue;
      pts.push(`${pts.length === 0 ? 'M' : 'L'}${coord.fx(coord.tx(x))},${coord.fx(coord.ty(y))}`);
    }
    return pts.join(' ');
  }

  function axesSvg(coord, idSuffix, opts = {}) {
    const { showOrigin = true, oxLabel = 'x', oyLabel = 'y', oDx = -11, oDy = 14 } = opts;
    const x0 = coord.tx(0);
    const y0 = coord.ty(0);
    const left = coord.tx(coord.xmin);
    const right = coord.tx(coord.xmax);
    const top = coord.ty(coord.ymax);
    const bot = coord.ty(coord.ymin);
    return `
      <defs>
        <marker id="arr-${idSuffix}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${C.axis}" />
        </marker>
      </defs>
      <line x1="${coord.fx(left)}" y1="${coord.fx(y0)}" x2="${coord.fx(right)}" y2="${coord.fx(y0)}" stroke="${C.axis}" stroke-width="1.35" marker-end="url(#arr-${idSuffix})" />
      <line x1="${coord.fx(x0)}" y1="${coord.fx(bot)}" x2="${coord.fx(x0)}" y2="${coord.fx(top)}" stroke="${C.axis}" stroke-width="1.35" marker-end="url(#arr-${idSuffix})" />
      <text x="${coord.fx(right - 4)}" y="${coord.fx(y0 - 8)}" text-anchor="end" font-style="italic" font-family="Lora, Georgia, serif" font-size="14" fill="${C.ink}">${oxLabel}</text>
      <text x="${coord.fx(x0 - 9)}" y="${coord.fx(top + 10)}" text-anchor="end" font-style="italic" font-family="Lora, Georgia, serif" font-size="14" fill="${C.ink}">${oyLabel}</text>
      ${showOrigin ? `<text x="${coord.fx(x0 + oDx)}" y="${coord.fx(y0 + oDy)}" text-anchor="middle" font-style="italic" font-family="Lora, Georgia, serif" font-size="13" fill="${C.ink}">O</text>` : ''}
    `;
  }

  function buildRationalV1(idSuffix) {
    // y = (-x + 2) / (x - 1) = -1 + 1/(x - 1)
    const coord = makeCoord({ w: 340, h: 256, xmin: -2.4, xmax: 5.2, ymin: -3.9, ymax: 3.4 });
    const fn = (x) => (-x + 2) / (x - 1);
    const leftBranch = samplePath(fn, -2.35, 0.72, 90, coord, -3.85, 3.35);
    const rightBranch = samplePath(fn, 1.24, 5.05, 90, coord, -3.85, 3.35);
    const x1 = coord.fx(coord.tx(1));
    const xm1 = coord.fx(coord.ty(-1));
    return `
      <svg class="math-svg" viewBox="0 0 ${coord.w} ${coord.h}" role="img" aria-label="Đồ thị hàm phân thức bậc nhất trên bậc nhất">
        <rect width="${coord.w}" height="${coord.h}" rx="8" fill="${C.paper}" />
        <!-- Asymptotes -->
        <line x1="${x1}" y1="${coord.fx(coord.ty(coord.ymax))}" x2="${x1}" y2="${coord.fx(coord.ty(coord.ymin))}" stroke="${C.asymptote}" stroke-width="1.15" stroke-dasharray="5 4" />
        <line x1="${coord.fx(coord.tx(coord.xmin))}" y1="${xm1}" x2="${coord.fx(coord.tx(coord.xmax))}" y2="${xm1}" stroke="${C.asymptote}" stroke-width="1.15" stroke-dasharray="5 4" />
        ${axesSvg(coord, idSuffix, { oDx: -10, oDy: 14 })}
        <!-- Curve -->
        <path d="${leftBranch}" fill="none" stroke="${C.curve}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <path d="${rightBranch}" fill="none" stroke="${C.curve}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <!-- Key points and ticks -->
        <circle cx="${coord.fx(coord.tx(0))}" cy="${coord.fx(coord.ty(-2))}" r="3.2" fill="${C.accent}" />
        <circle cx="${coord.fx(coord.tx(2))}" cy="${coord.fx(coord.ty(0))}" r="3.2" fill="${C.accent}" />
        <line x1="${x1}" y1="${coord.fx(coord.ty(0) - 3)}" x2="${x1}" y2="${coord.fx(coord.ty(0) + 3)}" stroke="${C.axis}" stroke-width="1.2" />
        <text x="${coord.fx(coord.tx(1) + 7)}" y="${coord.fx(coord.ty(0) + 15)}" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">1</text>
        <text x="${coord.fx(coord.tx(2))}" y="${coord.fx(coord.ty(0) + 15)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">2</text>
        <text x="${coord.fx(coord.tx(0) - 10)}" y="${coord.fx(coord.ty(-1) + 4)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">-1</text>
        <text x="${coord.fx(coord.tx(0) - 10)}" y="${coord.fx(coord.ty(-2) + 4)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">-2</text>
      </svg>
    `;
  }

  function hermitePath(pts, stepsPerSeg, coord) {
    // pts: array of { x, y, m }
    const d = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const dx = p1.x - p0.x;
      for (let s = i === 0 ? 0 : 1; s <= stepsPerSeg; s++) {
        const t = s / stepsPerSeg;
        const t2 = t * t;
        const t3 = t2 * t;
        const h00 = 2 * t3 - 3 * t2 + 1;
        const h10 = t3 - 2 * t2 + t;
        const h01 = -2 * t3 + 3 * t2;
        const h11 = t3 - t2;
        const x = p0.x + dx * t;
        const y = h00 * p0.y + h10 * dx * p0.m + h01 * p1.y + h11 * dx * p1.m;
        d.push(`${d.length === 0 ? 'M' : 'L'}${coord.fx(coord.tx(x))},${coord.fx(coord.ty(y))}`);
      }
    }
    return d.join(' ');
  }

  const SVGS = {
    v1_p1_q1: buildRationalV1('v1q1'),

    v1_p1_q3: (function () {
      const coord = makeCoord({ w: 330, h: 248, xmin: -2.5, xmax: 2.75, ymin: -1.65, ymax: 3.75 });
      const curve = hermitePath(
        [
          { x: -2, y: 0, m: 4.8 },
          { x: -1, y: 3, m: 0 },
          { x: 0, y: 1, m: -3.0 },
          { x: 1, y: -1, m: 0 },
          { x: 2, y: 3, m: 6.2 },
        ],
        30,
        coord
      );
      return `
        <svg class="math-svg" viewBox="0 0 ${coord.w} ${coord.h}" role="img" aria-label="Đồ thị hàm số f(x) liên tục trên đoạn [-2; 2]">
          <rect width="${coord.w}" height="${coord.h}" rx="8" fill="${C.paper}" />
          <!-- Dashed guides -->
          <g stroke="${C.asymptote}" stroke-width="1.05" stroke-dasharray="4 3">
            <line x1="${coord.fx(coord.tx(-1))}" y1="${coord.fx(coord.ty(0))}" x2="${coord.fx(coord.tx(-1))}" y2="${coord.fx(coord.ty(3))}" />
            <line x1="${coord.fx(coord.tx(-1))}" y1="${coord.fx(coord.ty(3))}" x2="${coord.fx(coord.tx(2))}" y2="${coord.fx(coord.ty(3))}" />
            <line x1="${coord.fx(coord.tx(2))}" y1="${coord.fx(coord.ty(0))}" x2="${coord.fx(coord.tx(2))}" y2="${coord.fx(coord.ty(3))}" />
            <line x1="${coord.fx(coord.tx(1))}" y1="${coord.fx(coord.ty(0))}" x2="${coord.fx(coord.tx(1))}" y2="${coord.fx(coord.ty(-1))}" />
            <line x1="${coord.fx(coord.tx(0))}" y1="${coord.fx(coord.ty(-1))}" x2="${coord.fx(coord.tx(1))}" y2="${coord.fx(coord.ty(-1))}" />
          </g>
          ${axesSvg(coord, 'v1q3', { oDx: -11, oDy: 14 })}
          <path d="${curve}" fill="none" stroke="${C.curve}" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" />
          <!-- Key points -->
          <circle cx="${coord.fx(coord.tx(-2))}" cy="${coord.fx(coord.ty(0))}" r="3.2" fill="${C.curve}" />
          <circle cx="${coord.fx(coord.tx(-1))}" cy="${coord.fx(coord.ty(3))}" r="3.2" fill="${C.curve}" />
          <circle cx="${coord.fx(coord.tx(0))}" cy="${coord.fx(coord.ty(1))}" r="3" fill="${C.curve}" />
          <circle cx="${coord.fx(coord.tx(1))}" cy="${coord.fx(coord.ty(-1))}" r="3.5" fill="${C.accent}" />
          <circle cx="${coord.fx(coord.tx(2))}" cy="${coord.fx(coord.ty(3))}" r="3.2" fill="${C.curve}" />
          <!-- Labels -->
          <text x="${coord.fx(coord.tx(-2))}" y="${coord.fx(coord.ty(0) + 15)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">-2</text>
          <text x="${coord.fx(coord.tx(-1))}" y="${coord.fx(coord.ty(0) + 15)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">-1</text>
          <text x="${coord.fx(coord.tx(1))}" y="${coord.fx(coord.ty(0) - 7)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">1</text>
          <text x="${coord.fx(coord.tx(2))}" y="${coord.fx(coord.ty(0) + 15)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">2</text>
          <text x="${coord.fx(coord.tx(0) + 7)}" y="${coord.fx(coord.ty(3) - 5)}" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">3</text>
          <text x="${coord.fx(coord.tx(0) + 7)}" y="${coord.fx(coord.ty(1) - 2)}" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">1</text>
          <text x="${coord.fx(coord.tx(0) - 8)}" y="${coord.fx(coord.ty(-1) + 4)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">-1</text>
        </svg>
      `;
    })(),

    v1_p1_q7: (function () {
      // y = x^3 - 3x + 1
      const coord = makeCoord({ w: 320, h: 248, xmin: -2.5, xmax: 2.7, ymin: -1.65, ymax: 3.75 });
      const fn = (x) => x * x * x - 3 * x + 1;
      const curve = samplePath(fn, -2.18, 2.18, 120, coord, -1.6, 3.7);
      return `
        <svg class="math-svg" viewBox="0 0 ${coord.w} ${coord.h}" role="img" aria-label="Đồ thị hàm số bậc ba có cực đại tại (-1; 3) và cực tiểu tại (1; -1)">
          <rect width="${coord.w}" height="${coord.h}" rx="8" fill="${C.paper}" />
          <g stroke="${C.asymptote}" stroke-width="1.05" stroke-dasharray="4 3">
            <line x1="${coord.fx(coord.tx(-1))}" y1="${coord.fx(coord.ty(0))}" x2="${coord.fx(coord.tx(-1))}" y2="${coord.fx(coord.ty(3))}" />
            <line x1="${coord.fx(coord.tx(-1))}" y1="${coord.fx(coord.ty(3))}" x2="${coord.fx(coord.tx(0))}" y2="${coord.fx(coord.ty(3))}" />
            <line x1="${coord.fx(coord.tx(1))}" y1="${coord.fx(coord.ty(0))}" x2="${coord.fx(coord.tx(1))}" y2="${coord.fx(coord.ty(-1))}" />
            <line x1="${coord.fx(coord.tx(0))}" y1="${coord.fx(coord.ty(-1))}" x2="${coord.fx(coord.tx(1))}" y2="${coord.fx(coord.ty(-1))}" />
          </g>
          ${axesSvg(coord, 'v1q7', { oDx: -10, oDy: 14 })}
          <path d="${curve}" fill="none" stroke="${C.curve}" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="${coord.fx(coord.tx(-1))}" cy="${coord.fx(coord.ty(3))}" r="3.2" fill="${C.accent}" />
          <circle cx="${coord.fx(coord.tx(0))}" cy="${coord.fx(coord.ty(1))}" r="3" fill="${C.curve}" />
          <circle cx="${coord.fx(coord.tx(1))}" cy="${coord.fx(coord.ty(-1))}" r="3.2" fill="${C.accent}" />
          <text x="${coord.fx(coord.tx(-1))}" y="${coord.fx(coord.ty(0) + 15)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">-1</text>
          <text x="${coord.fx(coord.tx(1))}" y="${coord.fx(coord.ty(0) - 7)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">1</text>
          <text x="${coord.fx(coord.tx(0) + 8)}" y="${coord.fx(coord.ty(3) + 4)}" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">3</text>
          <text x="${coord.fx(coord.tx(0) + 8)}" y="${coord.fx(coord.ty(1) + 4)}" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">1</text>
          <text x="${coord.fx(coord.tx(0) - 8)}" y="${coord.fx(coord.ty(-1) + 4)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">-1</text>
        </svg>
      `;
    })(),

    v1_p1_q11: `
      <svg class="math-svg" viewBox="0 0 320 235" role="img" aria-label="Hình hộp ABCD.A'B'C'D' với M là trung điểm CC'">
        <rect width="320" height="235" rx="8" fill="${C.paper}" />
        <!-- Vertices:
          Bottom: A(108,162) back-left, D(246,162) back-right, B(54,206) front-left, C(192,206) front-right
          Top:    A'(132,38) back-left, D'(270,38) back-right, B'(78,82) front-left, C'(216,82) front-right
          M midpoint of CC': (204, 144)
        -->
        <!-- Hidden edges -->
        <g stroke="${C.asymptote}" stroke-width="1.4" stroke-dasharray="5 4">
          <line x1="108" y1="162" x2="54" y2="206" />
          <line x1="108" y1="162" x2="246" y2="162" />
          <line x1="108" y1="162" x2="132" y2="38" />
        </g>
        <!-- Vector AM (subtle dashed crimson) -->
        <line x1="108" y1="162" x2="204" y2="144" stroke="${C.accent}" stroke-width="1.5" stroke-dasharray="4 3" />
        <!-- Visible edges -->
        <g stroke="${C.curve}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">
          <polygon points="78,82 216,82 270,38 132,38" fill="#F2F6FC" fill-opacity="0.55" />
          <line x1="54" y1="206" x2="192" y2="206" />
          <line x1="192" y1="206" x2="246" y2="162" />
          <line x1="54" y1="206" x2="78" y2="82" />
          <line x1="192" y1="206" x2="216" y2="82" />
          <line x1="246" y1="162" x2="270" y2="38" />
        </g>
        <!-- Dots -->
        <circle cx="108" cy="162" r="2.8" fill="${C.ink}" />
        <circle cx="204" cy="144" r="4.2" fill="${C.accent}" />
        <!-- Labels -->
        <g font-family="Lora, Georgia, serif" font-style="italic" font-weight="600" font-size="14" fill="${C.ink}">
          <text x="93" y="160">A</text>
          <text x="39" y="213">B</text>
          <text x="190" y="224">C</text>
          <text x="252" y="167">D</text>
          <text x="122" y="30">A'</text>
          <text x="58" y="83">B'</text>
          <text x="222" y="90">C'</text>
          <text x="275" y="34">D'</text>
          <text x="213" y="149" fill="${C.accent}">M</text>
        </g>
      </svg>
    `,

    v1_p3_q3: (function () {
      const data = [
        { label: '85', v: 1 },
        { label: '90', v: 4 },
        { label: '95', v: 8 },
        { label: '100', v: 12 },
        { label: '105', v: 3 },
        { label: '110', v: 2 },
      ];
      const ox = 48;
      const oy = 198;
      const bw = 42;
      const maxH = 154;
      const maxVal = 14;
      const unitY = maxH / maxVal;
      let bars = '';
      let ticksX = '';
      data.forEach((d, i) => {
        const x = ox + i * bw;
        const h = d.v * unitY;
        const y = oy - h;
        bars += `
          <rect x="${x}" y="${y.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" fill="#9DC2EB" stroke="${C.curve}" stroke-width="1.3" />
          <text x="${x + bw / 2}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">${d.v}</text>
        `;
        ticksX += `<text x="${x}" y="${oy + 16}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="11" fill="${C.ink}">${d.label}</text>`;
      });
      ticksX += `<text x="${ox + data.length * bw}" y="${oy + 16}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="11" fill="${C.ink}">115</text>`;

      let ticksY = '';
      let gridY = '';
      for (let v = 0; v <= 14; v += 2) {
        const y = oy - v * unitY;
        ticksY += `<text x="${ox - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="11" fill="${C.ink}">${v}</text>`;
        if (v > 0) {
          gridY += `<line x1="${ox}" y1="${y.toFixed(1)}" x2="${ox + data.length * bw + 12}" y2="${y.toFixed(1)}" stroke="${C.grid}" stroke-width="1" />`;
        }
      }
      return `
        <svg class="math-svg math-svg-wide" viewBox="0 0 368 238" role="img" aria-label="Biểu đồ tần số ghép nhóm chiều cao 30 bé lớp Mầm">
          <defs>
            <marker id="arr-hist" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${C.axis}" />
            </marker>
          </defs>
          <rect width="368" height="238" rx="8" fill="${C.paper}" />
          ${gridY}
          ${bars}
          <line x1="${ox}" y1="${oy}" x2="${ox + data.length * bw + 26}" y2="${oy}" stroke="${C.axis}" stroke-width="1.4" marker-end="url(#arr-hist)" />
          <line x1="${ox}" y1="${oy}" x2="${ox}" y2="24" stroke="${C.axis}" stroke-width="1.4" marker-end="url(#arr-hist)" />
          ${ticksX}
          ${ticksY}
          <text x="${ox + 10}" y="18" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">Tần số</text>
          <text x="${ox + data.length * bw + 28}" y="${oy + 32}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">Chiều cao (cm)</text>
        </svg>
      `;
    })(),

    v1_p3_q5: `
      <svg class="math-svg math-svg-wide" viewBox="0 0 420 185" role="img" aria-label="Sơ đồ sông rộng 100 m và khoảng cách đường chim bay AB = 1000 m">
        <rect width="420" height="185" rx="8" fill="${C.paper}" />
        <!-- Banks -->
        <rect x="16" y="16" width="388" height="32" rx="4" fill="#EEF3E6" stroke="#C5D3B4" stroke-width="1" />
        <rect x="16" y="137" width="388" height="32" rx="4" fill="#EEF3E6" stroke="#C5D3B4" stroke-width="1" />
        <!-- Water -->
        <rect x="16" y="48" width="388" height="89" fill="${C.water}" stroke="${C.waterStroke}" stroke-width="1" />
        <g stroke="#B2D4F2" stroke-width="1.2" stroke-linecap="round">
          <path d="M36 74 Q58 68 80 74 T124 74" fill="none" />
          <path d="M210 92 Q232 86 254 92 T298 92" fill="none" />
          <path d="M72 114 Q94 108 116 114 T160 114" fill="none" />
          <path d="M268 122 Q290 116 312 122 T356 122" fill="none" />
        </g>
        <!-- Width arrow -->
        <line x1="348" y1="50" x2="348" y2="135" stroke="${C.ink}" stroke-width="1.2" stroke-dasharray="3 2" />
        <polygon points="348,48 344.5,56 351.5,56" fill="${C.ink}" />
        <polygon points="348,137 344.5,129 351.5,129" fill="${C.ink}" />
        <rect x="354" y="81" width="44" height="22" rx="4" fill="rgba(255,255,255,0.88)" />
        <text x="376" y="96" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.ink}">100 m</text>
        <!-- Diagonal AB -->
        <line x1="300" y1="137" x2="80" y2="48" stroke="${C.accent}" stroke-width="2" stroke-dasharray="6 4" />
        <rect x="164" y="79" width="60" height="22" rx="4" fill="rgba(255,255,255,0.92)" stroke="${C.accent}" stroke-width="0.9" />
        <text x="194" y="94" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="11.5" fill="${C.accent}">1000 m</text>
        <!-- Points -->
        <circle cx="80" cy="48" r="5" fill="${C.accent}" stroke="#fff" stroke-width="1.5" />
        <circle cx="300" cy="137" r="5" fill="${C.curve}" stroke="#fff" stroke-width="1.5" />
        <!-- Labels -->
        <text x="80" y="34" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="11" fill="${C.accent}">B (MỤC TIÊU)</text>
        <text x="210" y="35" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="11.5" fill="#465A38">Bờ sông</text>
        <text x="200" y="157" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="11.5" fill="#465A38">Bờ sông</text>
        <text x="300" y="158" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="700" font-size="12" fill="${C.curve}">A (Cứu hộ)</text>
      </svg>
    `,

    v1_p3_q6: `
      <svg class="math-svg math-svg-wide" viewBox="0 0 360 250" role="img" aria-label="Phòng góc hệ trục Oxyz với hai cây thông Noel và dây LED nối A-P-B">
        <defs>
          <marker id="arr-room" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${C.curve}" />
          </marker>
        </defs>
        <rect width="360" height="250" rx="8" fill="${C.paper}" />
        <!-- Room walls -->
        <polygon points="180,152 38,214 38,54 180,14" fill="#F6F8FC" stroke="#CFD9E6" stroke-width="1" />
        <polygon points="180,152 322,214 322,54 180,14" fill="#EDF2F9" stroke="#CFD9E6" stroke-width="1" />
        <polygon points="180,152 38,214 180,242 322,214" fill="#FFFFFF" stroke="#CFD9E6" stroke-width="1" />
        <!-- Axes -->
        <line x1="180" y1="152" x2="180" y2="16" stroke="${C.curve}" stroke-width="1.8" marker-end="url(#arr-room)" />
        <line x1="180" y1="152" x2="48" y2="210" stroke="${C.curve}" stroke-width="1.8" marker-end="url(#arr-room)" />
        <line x1="180" y1="152" x2="312" y2="210" stroke="${C.curve}" stroke-width="1.8" marker-end="url(#arr-room)" />
        <!-- Left Tree (A) -->
        <g transform="translate(106,100)">
          <rect x="-4" y="64" width="8" height="12" fill="#7A4F2B" rx="1" />
          <polygon points="0,0 -26,32 26,32" fill="#2A7A58" stroke="#1E5A40" stroke-width="1" />
          <polygon points="0,18 -31,52 31,52" fill="#22684A" stroke="#1E5A40" stroke-width="1" />
          <polygon points="0,36 -35,66 35,66" fill="#1C583E" stroke="#1E5A40" stroke-width="1" />
          <circle cx="0" cy="0" r="4.5" fill="${C.gold}" stroke="#fff" stroke-width="1.2" />
        </g>
        <!-- Right Tree (B) -->
        <g transform="translate(244,78)">
          <rect x="-4" y="80" width="8" height="12" fill="#7A4F2B" rx="1" />
          <polygon points="0,0 -22,36 22,36" fill="#2A7A58" stroke="#1E5A40" stroke-width="1" />
          <polygon points="0,20 -27,58 27,58" fill="#22684A" stroke="#1E5A40" stroke-width="1" />
          <polygon points="0,42 -31,82 31,82" fill="#1C583E" stroke="#1E5A40" stroke-width="1" />
          <circle cx="0" cy="0" r="4.5" fill="${C.gold}" stroke="#fff" stroke-width="1.2" />
        </g>
        <!-- LED wire A - P - B -->
        <polyline points="106,100 184,218 244,78" fill="none" stroke="${C.accent}" stroke-width="2.1" stroke-dasharray="5 3" />
        <circle cx="184" cy="218" r="4" fill="${C.accent}" stroke="#fff" stroke-width="1.2" />
        <!-- Labels -->
        <g font-family="Lora, Georgia, serif" font-style="italic" font-weight="600" font-size="14" fill="${C.ink}">
          <text x="167" y="22">z</text>
          <text x="41" y="204">x</text>
          <text x="311" y="204">y</text>
          <text x="166" y="151">O</text>
          <text x="90" y="96" fill="${C.accent}">A</text>
          <text x="253" y="75" fill="${C.accent}">B</text>
          <text x="184" y="236" text-anchor="middle" fill="${C.accent}">P</text>
        </g>
      </svg>
    `,

    v2_p1_q1: (function () {
      // y = -x^3 + 3x + 1: local min (-1, -1), (0, 1), local max (1, 3)
      const coord = makeCoord({ w: 320, h: 248, xmin: -2.4, xmax: 2.6, ymin: -1.65, ymax: 3.75 });
      const fn = (x) => -x * x * x + 3 * x + 1;
      const curve = samplePath(fn, -2.18, 2.18, 120, coord, -1.6, 3.7);
      return `
        <svg class="math-svg" viewBox="0 0 ${coord.w} ${coord.h}" role="img" aria-label="Đồ thị hàm số bậc ba có cực tiểu tại (-1; -1) và cực đại tại (1; 3)">
          <rect width="${coord.w}" height="${coord.h}" rx="8" fill="${C.paper}" />
          <g stroke="${C.asymptote}" stroke-width="1.05" stroke-dasharray="4 3">
            <line x1="${coord.fx(coord.tx(-1))}" y1="${coord.fx(coord.ty(0))}" x2="${coord.fx(coord.tx(-1))}" y2="${coord.fx(coord.ty(-1))}" />
            <line x1="${coord.fx(coord.tx(-1))}" y1="${coord.fx(coord.ty(-1))}" x2="${coord.fx(coord.tx(0))}" y2="${coord.fx(coord.ty(-1))}" />
            <line x1="${coord.fx(coord.tx(1))}" y1="${coord.fx(coord.ty(0))}" x2="${coord.fx(coord.tx(1))}" y2="${coord.fx(coord.ty(3))}" />
            <line x1="${coord.fx(coord.tx(0))}" y1="${coord.fx(coord.ty(3))}" x2="${coord.fx(coord.tx(1))}" y2="${coord.fx(coord.ty(3))}" />
          </g>
          ${axesSvg(coord, 'v2q1', { oDx: -10, oDy: 14 })}
          <path d="${curve}" fill="none" stroke="${C.curve}" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="${coord.fx(coord.tx(-1))}" cy="${coord.fx(coord.ty(-1))}" r="3.4" fill="${C.accent}" />
          <circle cx="${coord.fx(coord.tx(0))}" cy="${coord.fx(coord.ty(1))}" r="3" fill="${C.curve}" />
          <circle cx="${coord.fx(coord.tx(1))}" cy="${coord.fx(coord.ty(3))}" r="3.4" fill="${C.curve}" />
          <text x="${coord.fx(coord.tx(-1))}" y="${coord.fx(coord.ty(0) - 7)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">-1</text>
          <text x="${coord.fx(coord.tx(1))}" y="${coord.fx(coord.ty(0) + 15)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">1</text>
          <text x="${coord.fx(coord.tx(0) - 8)}" y="${coord.fx(coord.ty(3) + 4)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">3</text>
          <text x="${coord.fx(coord.tx(0) + 8)}" y="${coord.fx(coord.ty(1) + 4)}" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">1</text>
          <text x="${coord.fx(coord.tx(0) + 8)}" y="${coord.fx(coord.ty(-1) + 4)}" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">-1</text>
        </svg>
      `;
    })(),

    v2_p1_q5: (function () {
      // y = (x^2 - 4x + 3) / (x - 2) = x - 2 - 1 / (x - 2)
      const coord = makeCoord({ w: 340, h: 256, xmin: -1.8, xmax: 5.5, ymin: -3.6, ymax: 3.8 });
      const fn = (x) => (x * x - 4 * x + 3) / (x - 2);
      const leftBranch = samplePath(fn, -1.5, 1.78, 100, coord, -3.55, 3.75);
      const rightBranch = samplePath(fn, 2.26, 5.4, 100, coord, -3.55, 3.75);
      const x2 = coord.fx(coord.tx(2));
      return `
        <svg class="math-svg" viewBox="0 0 ${coord.w} ${coord.h}" role="img" aria-label="Đồ thị hàm phân thức có tiệm cận đứng x=2 và tiệm cận xiên y=x-2">
          <rect width="${coord.w}" height="${coord.h}" rx="8" fill="${C.paper}" />
          <!-- Asymptotes -->
          <line x1="${x2}" y1="${coord.fx(coord.ty(coord.ymax))}" x2="${x2}" y2="${coord.fx(coord.ty(coord.ymin))}" stroke="${C.asymptote}" stroke-width="1.15" stroke-dasharray="5 4" />
          <line x1="${coord.fx(coord.tx(-1.5))}" y1="${coord.fx(coord.ty(-3.5))}" x2="${coord.fx(coord.tx(5.4))}" y2="${coord.fx(coord.ty(3.4))}" stroke="${C.asymptote}" stroke-width="1.15" stroke-dasharray="5 4" />
          ${axesSvg(coord, 'v2q5', { oDx: -10, oDy: 14 })}
          <path d="${leftBranch}" fill="none" stroke="${C.curve}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          <path d="${rightBranch}" fill="none" stroke="${C.curve}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="${coord.fx(coord.tx(1))}" cy="${coord.fx(coord.ty(0))}" r="3.1" fill="${C.accent}" />
          <circle cx="${coord.fx(coord.tx(3))}" cy="${coord.fx(coord.ty(0))}" r="3.1" fill="${C.accent}" />
          <circle cx="${coord.fx(coord.tx(0))}" cy="${coord.fx(coord.ty(-2))}" r="2.8" fill="${C.asymptote}" />
          <text x="${coord.fx(coord.tx(1))}" y="${coord.fx(coord.ty(0) + 16)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">1</text>
          <text x="${coord.fx(coord.tx(2) - 7)}" y="${coord.fx(coord.ty(0) + 16)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">2</text>
          <text x="${coord.fx(coord.tx(3))}" y="${coord.fx(coord.ty(0) + 16)}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">3</text>
          <text x="${coord.fx(coord.tx(0) - 8)}" y="${coord.fx(coord.ty(-2) + 4)}" text-anchor="end" font-family="Be Vietnam Pro, sans-serif" font-size="12" fill="${C.ink}">-2</text>
        </svg>
      `;
    })(),

    v2_p2_q2_table: `
      <div class="bbt-wrap" role="img" aria-label="Bảng biến thiên của hàm số">
        <table class="bbt-table">
          <tr>
            <th class="bbt-head"><em>x</em></th>
            <td>−∞</td>
            <td></td>
            <td>0</td>
            <td></td>
            <td class="bbt-bar">2</td>
            <td></td>
            <td>4</td>
            <td></td>
            <td>+∞</td>
          </tr>
          <tr>
            <th class="bbt-head"><em>f'(x)</em></th>
            <td></td>
            <td class="bbt-sign">−</td>
            <td>0</td>
            <td class="bbt-sign">+</td>
            <td class="bbt-double"></td>
            <td class="bbt-sign">+</td>
            <td>0</td>
            <td class="bbt-sign">−</td>
            <td></td>
          </tr>
          <tr class="bbt-fx-row">
            <th class="bbt-head"><em>f(x)</em></th>
            <td class="bbt-top">+∞</td>
            <td class="bbt-arrow">
              <svg viewBox="0 0 48 44" aria-hidden="true">
                <line x1="6" y1="6" x2="40" y2="36" stroke="#14539A" stroke-width="1.6" />
                <polygon points="43,39 34,37 39,31" fill="#14539A" />
              </svg>
            </td>
            <td class="bbt-bot">−3</td>
            <td class="bbt-arrow">
              <svg viewBox="0 0 48 44" aria-hidden="true">
                <line x1="6" y1="36" x2="40" y2="6" stroke="#14539A" stroke-width="1.6" />
                <polygon points="43,3 34,5 39,11" fill="#14539A" />
              </svg>
            </td>
            <td class="bbt-double-split">
              <span class="bbt-top">+∞</span>
              <span class="bbt-bot">−∞</span>
            </td>
            <td class="bbt-arrow">
              <svg viewBox="0 0 48 44" aria-hidden="true">
                <line x1="6" y1="36" x2="40" y2="6" stroke="#14539A" stroke-width="1.6" />
                <polygon points="43,3 34,5 39,11" fill="#14539A" />
              </svg>
            </td>
            <td class="bbt-top">13</td>
            <td class="bbt-arrow">
              <svg viewBox="0 0 48 44" aria-hidden="true">
                <line x1="6" y1="6" x2="40" y2="36" stroke="#14539A" stroke-width="1.6" />
                <polygon points="43,39 34,37 39,31" fill="#14539A" />
              </svg>
            </td>
            <td class="bbt-bot">−∞</td>
          </tr>
        </table>
      </div>
    `,

    v2_p3_q2: buildRationalV1('v2p3q2'),

    v2_p3_q4: `
      <svg class="math-svg" viewBox="0 0 250 245" role="img" aria-label="Mảnh vườn hình vuông ABCD và bể bơi AMEN với E thuộc đường chéo BD">
        <rect width="250" height="245" rx="8" fill="${C.paper}" />
        <!-- Square ABCD: A(42,36), B(42,204), C(210,204), D(210,36) -->
        <!-- E on BD (midpoint for visual max area): E(126,120), M(42,120), N(126,36) -->
        <rect x="42" y="36" width="168" height="168" fill="#F8FAFC" stroke="${C.ink}" stroke-width="1.8" />
        <!-- Shaded pool AMEN -->
        <rect x="42" y="36" width="84" height="84" fill="${C.water}" stroke="${C.curve}" stroke-width="2" />
        <!-- Diagonal BD -->
        <line x1="42" y1="204" x2="210" y2="36" stroke="${C.accent}" stroke-width="1.5" stroke-dasharray="5 3" />
        <!-- E dot -->
        <circle cx="126" cy="120" r="4" fill="${C.accent}" />
        <!-- Pool label -->
        <text x="84" y="82" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="600" font-size="11.5" fill="${C.curve}">Bể bơi</text>
        <!-- Vertices -->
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
    `,
  };

  window.EXAM_SVGS = SVGS;
})();
