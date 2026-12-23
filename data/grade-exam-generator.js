/* Procedural Grade 6–11 Math Exam Generator (CT GDPT 2018)
   Every grade produces a complete 22-question exam (12 TN + 4 Đ/S + 6 TLN = 10.0 pts)
   with exact verified math, real-world word problems, clean KaTeX, and P2 bullet solutions. */
(function () {
  const LETTERS = ['A', 'B', 'C', 'D'];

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
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function gcd(a, b) {
    let x = Math.abs(Math.round(a)), y = Math.abs(Math.round(b));
    while (y) { const t = x % y; x = y; y = t; }
    return x || 1;
  }
  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }
  function fmtDec(val, digits = 1) {
    const f = Math.pow(10, digits);
    const r = Math.round((val + (val >= 0 ? Number.EPSILON : -Number.EPSILON)) * f) / f;
    const s = digits > 0 ? r.toFixed(digits).replace(/\.?0+$/, '') : r.toFixed(0);
    return (s === '-0' ? '0' : s).replace('.', ',');
  }
  function roundTo(val, digits = 1) {
    const f = Math.pow(10, digits);
    const r = Math.round((val + (val >= 0 ? Number.EPSILON : -Number.EPSILON)) * f) / f;
    return Object.is(r, -0) ? 0 : r;
  }
  function fmtFrac(num, den) {
    if (den === 0) return '0';
    let n = num, d = den;
    if (d < 0) { n = -n; d = -d; }
    if (n === 0) return '0';
    const g = gcd(n, d); n /= g; d /= g;
    if (d === 1) return `${n}`;
    return n < 0 ? `-\\dfrac{${-n}}{${d}}` : `\\dfrac{${n}}{${d}}`;
  }
  function fmtLinear(k, m, v = 'x') {
    let out = '';
    if (k !== 0) out = k === 1 ? v : k === -1 ? `-${v}` : `${k}${v}`;
    if (m !== 0) out += !out ? `${m}` : m > 0 ? ` + ${m}` : ` - ${-m}`;
    return out || '0';
  }
  function fmtPoly(terms) {
    let out = '';
    for (const [c, deg] of terms) {
      if (c === 0) continue;
      const absC = Math.abs(c);
      const sign = c < 0 ? (out ? ' - ' : '-') : (out ? ' + ' : '');
      const body = deg === 0 ? `${absC}` : `${absC === 1 ? '' : absC}${deg === 1 ? 'x' : `x^{${deg}}`}`;
      out += sign + body;
    }
    return out || '0';
  }
  function makeOpts(correct, cands) {
    const seen = new Set([correct]);
    const pool = [correct];
    for (const c of cands) {
      if (pool.length >= 4) break;
      if (c !== null && c !== undefined && c !== '' && !seen.has(c)) {
        seen.add(c); pool.push(c);
      }
    }
    let pad = 1;
    while (pool.length < 4) {
      const f = `$${pad + 99}$`;
      if (!seen.has(f)) { seen.add(f); pool.push(f); }
      pad++;
    }
    const sh = shuffle(pool);
    const options = {}, optionOrder = {};
    let answer = 'A';
    LETTERS.forEach((l, i) => {
      options[l] = sh[i];
      optionOrder[l] = l;
      if (sh[i] === correct) answer = l;
    });
    return { options, answer, optionOrder };
  }
  function makeP1(uid, num, stem, correct, cands, solution) {
    const { options, answer, optionOrder } = makeOpts(correct, cands);
    return { id: `${uid}_p1_q${num}`, num, stem, options, answer, optionOrder, solution };
  }
  function makeP2(uid, num, stem, items) {
    // items: [{ text, answer, sol }]
    const keys = ['a', 'b', 'c', 'd'];
    const statements = items.map((it, i) => ({ key: keys[i], text: it.text, answer: Boolean(it.answer) }));
    const solution = items.map((it, i) => `• **${keys[i]}) ${it.answer ? 'Đúng' : 'Sai'}:** ${it.sol}`).join('\n');
    return { id: `${uid}_p2_q${num}`, num, stem, statements, solution };
  }
  function makeP3(uid, num, stem, numeric, digits, unit, solution, tol) {
    const rounded = roundTo(numeric, digits);
    const ansStr = fmtDec(rounded, digits);
    return {
      id: `${uid}_p3_q${num}`,
      num,
      stem,
      answer: ansStr,
      numeric: rounded,
      tolerance: tol !== undefined ? tol : (digits === 0 ? 0.01 : digits === 1 ? 0.06 : 0.02),
      unit: unit || '',
      solution,
    };
  }

  // ==========================================================================
  // LỚP 6
  // ==========================================================================
  function genGrade6(uid) {
    const a1 = randInt(3, 7), b1 = randInt(2, 4), c1 = randInt(4, 15);
    const p1_1 = (() => {
      const val = a1 ** b1 + c1;
      return makeP1(uid, 1, `Giá trị của biểu thức $${a1}^{${b1}} + ${c1}$ là:`, `$${val}$`,
        [`$${a1 * b1 + c1}$`, `$${val + a1}$`, `$${val - 2}$`, `$${val + 5}$`],
        `$${a1}^{${b1}} + ${c1} = ${a1 ** b1} + ${c1} = ${val}$.`);
    })();

    const p1_2 = (() => {
      const k = pick([4, 6, 8, 9, 12]);
      const x = k * pick([2, 3]), y = k * pick([3, 5]);
      const g = gcd(x, y);
      return makeP1(uid, 2, `Ước chung lớn nhất $\\text{ƯCLN}(${x}, ${y})$ bằng:`, `$${g}$`,
        [`$${lcm(x, y)}$`, `$${Math.max(1, g - 2)}$`, `$${g * 2}$`, `$${Math.max(1, Math.floor(g / 2))}$`],
        `Phân tích thừa số nguyên tố hai số $${x}$ và $${y}$, suy ra $\\text{ƯCLN}(${x}, ${y}) = ${g}$.`);
    })();

    const p1_3 = (() => {
      const m = pick([4, 6, 8, 9]), n = pick([6, 10, 12, 15]);
      const L = lcm(m, n);
      return makeP1(uid, 3, `Bội chung nhỏ nhất $\\text{BCNN}(${m}, ${n})$ là:`, `$${L}$`,
        [`$${gcd(m, n)}$`, `$${m * n}$`, `$${L + m}$`, `$${Math.max(1, L - n)}$`],
        `Bội chung nhỏ nhất của $${m}$ và $${n}$ là $${L}$.`);
    })();

    const p1_4 = (() => {
      const t1 = -randInt(2, 8), inc = randInt(5, 14), t2 = t1 + inc;
      return makeP1(uid, 4, `Buổi sáng nhiệt độ tại Sa Pa là $${t1}^\\circ\\text{C}$. Đến trưa nhiệt độ tăng thêm $${inc}^\\circ\\text{C}$. Nhiệt độ buổi trưa là:`,
        `$${t2}^\\circ\\text{C}$`, [`$${t1 - inc}^\\circ\\text{C}$`, `$${-t2}^\\circ\\text{C}$`, `$${inc - Math.abs(t1) + 2}^\\circ\\text{C}$`],
        `Nhiệt độ buổi trưa là $${t1} + ${inc} = ${t2}^\\circ\\text{C}$.`);
    })();

    const p1_5 = (() => {
      const x = -randInt(10, 25), y = randInt(12, 30), res = x + y;
      return makeP1(uid, 5, `Kết quả của phép tính $(${x}) + ${y}$ là:`, `$${res}$`,
        [`$${-res}$`, `$${Math.abs(x) + y}$`, `$${res - 2}$`, `$${res + 4}$`],
        `$(${x}) + ${y} = ${res}$.`);
    })();

    const p1_6 = (() => {
      const base = pick([2, 3, 4]), e1 = randInt(2, 4), e2 = randInt(2, 3);
      return makeP1(uid, 6, `Viết tích $${base}^{${e1}} \\cdot ${base}^{${e2}}$ dưới dạng một lũy thừa:`,
        `$${base}^{${e1 + e2}}$`, [`$${base}^{${e1 * e2}}$`, `$${base * 2}^{${e1 + e2}}$`, `$${base}^{${Math.abs(e1 - e2) + 1}}$`],
        `Nhân hai lũy thừa cùng cơ số ta cộng số mũ: $${base}^{${e1}} \\cdot ${base}^{${e2}} = ${base}^{${e1 + e2}}$.`);
    })();

    const p1_7 = (() => {
      const n = pick([4, 6, 8, 9, 10, 12]), k = pick([2, 3, 5]);
      return makeP1(uid, 7, `Trong các số sau, số nào là bội của $${n}$?`, `$${n * k}$`,
        [`$${n * k + 1}$`, `$${n * k + 2}$`, `$${n * k + 3}$`],
        `Vì $${n * k} \\vdots ${n}$ nên $${n * k}$ là bội của $${n}$.`);
    })();

    const p1_8 = (() => {
      const w = randInt(5, 10), l = w + randInt(3, 8), P = 2 * (w + l);
      return makeP1(uid, 8, `Một sân trường hình chữ nhật dài $${l}$ m, rộng $${w}$ m. Chu vi của sân trường là:`,
        `$${P}$ m`, [`$${w * l}$ m`, `$${w + l}$ m`, `$${P + 4}$ m`],
        `Chu vi $P = 2(${l} + ${w}) = ${P}$ m.`);
    })();

    const p1_9 = (() => {
      const d1 = pick([6, 8, 10, 12]), d2 = pick([8, 10, 12, 14]), S = (d1 * d2) / 2;
      return makeP1(uid, 9, `Diện tích hình thoi có hai đường chéo dài $${d1}$ cm và $${d2}$ cm là:`,
        `$${S}\\text{ cm}^2$`, [`$${d1 * d2}\\text{ cm}^2$`, `$${2 * (d1 + d2)}\\text{ cm}^2$`, `$${S + 6}\\text{ cm}^2$`],
        `Diện tích hình thoi $S = \\dfrac{${d1}\\cdot ${d2}}{2} = ${S}\\text{ cm}^2$.`);
    })();

    const p1_10 = (() => {
      const AB = pick([6, 8, 10, 12, 14]);
      return makeP1(uid, 10, `Cho $M$ là trung điểm của đoạn thẳng $AB$. Biết $AB = ${AB}$ cm, độ dài đoạn thẳng $AM$ bằng:`,
        `$${AB / 2}$ cm`, [`$${AB}$ cm`, `$${AB * 2}$ cm`, `$${AB / 2 + 1}$ cm`],
        `Vì $M$ là trung điểm $AB$ nên $AM = \\dfrac{AB}{2} = ${AB / 2}$ cm.`);
    })();

    const p1_11 = (() => {
      const ang = pick([35, 50, 65, 75, 110, 125, 140, 90]);
      const kind = ang < 90 ? 'Góc nhọn' : ang === 90 ? 'Góc vuông' : 'Góc tù';
      return makeP1(uid, 11, `Góc có số đo $${ang}^\\circ$ là loại góc nào?`, kind,
        ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'],
        `So sánh $${ang}^\\circ$ với $90^\\circ$ và $180^\\circ$, ta kết luận đây là **${kind}**.`);
    })();

    const p1_12 = (() => {
      const price = pick([200, 300, 400, 500]), pct = pick([10, 15, 20, 25]);
      const pay = price * (100 - pct) / 100;
      return makeP1(uid, 12, `Một chiếc áo giá gốc $${price}$ nghìn đồng được giảm giá $${pct}\\%$. Số tiền phải trả sau khi giảm là:`,
        `$${pay}$ nghìn đồng`, [`$${(price * pct) / 100}$ nghìn đồng`, `$${price + (price * pct) / 100}$ nghìn đồng`, `$${pay - 20}$ nghìn đồng`],
        `Số tiền giảm: $${price}\\cdot ${pct}\\% = ${(price * pct) / 100}$ nghìn đồng. Số tiền phải trả: $${price} - ${(price * pct) / 100} = ${pay}$ nghìn đồng.`);
    })();

    const p2_1 = (() => {
      const d1 = pick([4, 6]), d2 = pick([6, 8]);
      const A = -randInt(5, 12), B = randInt(3, 10);
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 1, `Cho hai số nguyên $a = ${A}$ và $b = ${B}$. Xét tính đúng, sai:`, [
        { text: `$a < b$.`, answer: tA ? A < B : false, sol: `Số nguyên âm $${A}$ luôn nhỏ hơn số nguyên dương $${B}$.` },
        { text: `Số đối của $a$ là $${tB ? -A : A}$.`, answer: tB, sol: `Số đối của $${A}$ là $${-A}$.` },
        { text: `Tổng $a + b = ${tC ? A + B : A - B}$.`, answer: tC, sol: `$a + b = (${A}) + ${B} = ${A + B}$.` },
        { text: `Tích $a\\cdot b = ${tD ? A * B : -A * B}$.`, answer: tD, sol: `$a\\cdot b = (${A})\\cdot ${B} = ${A * B}$.` },
      ].map((it, idx) => idx === 0 ? { text: tA ? `$a < b$.` : `$a > b$.`, answer: tA, sol: `Số âm $${A}$ luôn nhỏ hơn số dương $${B}$.` } : it));
    })();

    const p2_2 = (() => {
      const n1 = pick([12, 18, 24]), n2 = pick([18, 24, 30]);
      if (n1 === n2) return makeP2(uid, 2, 'Cho hai số tự nhiên $12$ và $18$.', [
        { text: '$\\text{ƯCLN}(12, 18) = 6$.', answer: true, sol: 'ƯCLN(12, 18) = 6.' },
        { text: '$\\text{BCNN}(12, 18) = 36$.', answer: true, sol: 'BCNN(12, 18) = 36.' },
        { text: 'Số $12$ là số nguyên tố.', answer: false, sol: '$12$ chia hết cho $2, 3, 4, 6$ nên là hợp số.' },
        { text: 'Cả hai số đều chia hết cho $6$.', answer: true, sol: '$12 = 6\\cdot 2$ và $18 = 6\\cdot 3$.' },
      ]);
      const g = gcd(n1, n2), L = lcm(n1, n2);
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 2, `Cho hai số tự nhiên $${n1}$ và $${n2}$. Xét tính đúng, sai:`, [
        { text: `$\\text{ƯCLN}(${n1}, ${n2}) = ${tA ? g : g + 2}$.`, answer: tA, sol: `$\\text{ƯCLN}(${n1}, ${n2}) = ${g}$.` },
        { text: `$\\text{BCNN}(${n1}, ${n2}) = ${tB ? L : L + n1}$.`, answer: tB, sol: `$\\text{BCNN}(${n1}, ${n2}) = ${L}$.` },
        { text: `Cả hai số đều chia hết cho $6$.`, answer: true, sol: `$${n1}$ và $${n2}$ đều là bội của $6$.` },
        { text: `Tích $\\text{ƯCLN}\\cdot\\text{BCNN} = ${tD ? n1 * n2 : n1 * n2 + 12}$.`, answer: tD, sol: `$\\text{ƯCLN}\\cdot\\text{BCNN} = ${n1}\\cdot ${n2} = ${n1 * n2}$.` },
      ]);
    })();

    const p2_3 = (() => {
      const a = pick([6, 8, 10]), b = pick([4, 6, 8]);
      const P = 2 * (a + b), S = a * b;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 3, `Một mảnh vườn hình chữ nhật có chiều dài $${a}$ m và chiều rộng $${b}$ m. Xét tính đúng, sai:`, [
        { text: `Chu vi mảnh vườn là $${tA ? P : P + 4}$ m.`, answer: tA, sol: `$P = 2(${a} + ${b}) = ${P}$ m.` },
        { text: `Diện tích mảnh vườn là $${tB ? S : S + 6}\\text{ m}^2$.`, answer: tB, sol: `$S = ${a}\\cdot ${b} = ${S}\\text{ m}^2$.` },
        { text: tC ? `Mỗi góc của mảnh vườn bằng $90^\\circ$.` : `Hai đường chéo mảnh vườn không bằng nhau.`, answer: tC, sol: 'Hình chữ nhật có $4$ góc vuông ($90^\\circ$) và $2$ đường chéo bằng nhau.' },
        { text: `Nếu làm hàng rào quanh vườn (trừ cổng $2$ m) thì cần $${tD ? P - 2 : P + 2}$ m lưới.`, answer: tD, sol: `Chiều dài hàng rào: $${P} - 2 = ${P - 2}$ m.` },
      ]);
    })();

    const p2_4 = (() => {
      const total = pick([40, 50, 60]), pct = pick([20, 40, 50]), good = (total * pct) / 100;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 4, `Lớp 6A có $${total}$ học sinh, trong đó số học sinh giỏi chiếm $${pct}\\%$ cả lớp. Xét tính đúng, sai:`, [
        { text: `Số học sinh giỏi là $${tA ? good : good + 4}$ em.`, answer: tA, sol: `$${total}\\cdot ${pct}\\% = ${good}$ học sinh.` },
        { text: `Số học sinh còn lại chiếm $${tB ? 100 - pct : pct + 10}\\%$.`, answer: tB, sol: `$100\\% - ${pct}\\% = ${100 - pct}\\%$.` },
        { text: `Số học sinh còn lại là $${tC ? total - good : total - good - 3}$ em.`, answer: tC, sol: `$${total} - ${good} = ${total - good}$ em.` },
        { text: tD ? `Phân số chỉ số học sinh giỏi là $${fmtFrac(good, total)}$.` : `Tỉ số học sinh giỏi và cả lớp là $${fmtFrac(total - good, total)}$.`, answer: tD, sol: `Phân số chỉ số học sinh giỏi là $\\dfrac{${good}}{${total}} = ${fmtFrac(good, total)}$.` },
      ]);
    })();

    const p3_1 = (() => {
      const x = randInt(3, 12), a = randInt(2, 6), b = randInt(3, 15), c = a * x + b;
      return makeP3(uid, 1, `Tìm số tự nhiên $x$ biết $${a}x + ${b} = ${c}$.`, x, 0, '',
        `$${a}x = ${c} - ${b} = ${c - b} \\Rightarrow x = ${x}$.`);
    })();

    const p3_2 = (() => {
      const k = pick([6, 8, 12, 15]);
      const nam = k * 2, nu = k * 3;
      const g = gcd(nam, nu);
      return makeP3(uid, 2, `Có $${nam}$ bạn nam và $${nu}$ bạn nữ chia đều vào các tổ sao cho số nam và số nữ ở mỗi tổ bằng nhau. Có thể chia được nhiều nhất bao nhiêu tổ?`,
        g, 0, 'tổ', `Số tổ nhiều nhất là $\\text{ƯCLN}(${nam}, ${nu}) = ${g}$ tổ.`);
    })();

    const p3_3 = (() => {
      const d1 = pick([4, 6, 8]), d2 = pick([6, 8, 10]);
      const L = lcm(d1, d2);
      return makeP3(uid, 3, `An cứ $${d1}$ ngày trực nhật một lần, Bình cứ $${d2}$ ngày trực nhật một lần. Hôm nay hai bạn cùng trực nhật. Hỏi sau ít nhất bao nhiêu ngày nữa hai bạn lại cùng trực nhật?`,
        L, 0, 'ngày', `Số ngày ít nhất là $\\text{BCNN}(${d1}, ${d2}) = ${L}$ ngày.`);
    })();

    const p3_4 = (() => {
      const side = pick([6, 8, 10, 12]), tile = 0.5;
      const numTiles = (side * side) / (tile * tile);
      return makeP3(uid, 4, `Người ta lát kín một căn phòng hình vuông cạnh $${side}$ m bằng các viên gạch vuông cạnh $0,5$ m. Hỏi cần bao nhiêu viên gạch?`,
        numTiles, 0, 'viên', `Diện tích phòng: $${side}^2 = ${side * side}\\text{ m}^2$. Diện tích $1$ viên gạch: $0,5^2 = 0,25\\text{ m}^2$. Số viên gạch: $${side * side} : 0,25 = ${numTiles}$ viên.`);
    })();

    const p3_5 = (() => {
      const price = pick([15, 18, 20, 25]), qty = randInt(3, 6), paid = 200;
      const change = paid - price * qty;
      return makeP3(uid, 5, `Lan mua $${qty}$ quyển vở giá $${price}$ nghìn đồng/quyển và đưa cho cô bán hàng tờ $200$ nghìn đồng. Hỏi Lan nhận lại bao nhiêu nghìn đồng tiền thừa?`,
        change, 0, 'nghìn đồng', `Tổng tiền vở: $${qty}\\cdot ${price} = ${price * qty}$ nghìn đồng. Tiền thừa: $200 - ${price * qty} = ${change}$ nghìn đồng.`);
    })();

    const p3_6 = (() => {
      const a = randInt(-15, -5), b = randInt(10, 25), diff = b - a;
      return makeP3(uid, 6, `Một tàu ngầm đang ở độ sâu $${a}$ m so với mực nước biển, một máy bay ở độ cao $${b}$ m so với mực nước biển. Khoảng cách theo phương thẳng đứng giữa máy bay và tàu ngầm là bao nhiêu mét?`,
        diff, 0, 'm', `Khoảng cách là $${b} - (${a}) = ${diff}$ m.`);
    })();

    return {
      part1: [p1_1, p1_2, p1_3, p1_4, p1_5, p1_6, p1_7, p1_8, p1_9, p1_10, p1_11, p1_12],
      part2: [p2_1, p2_2, p2_3, p2_4],
      part3: [p3_1, p3_2, p3_3, p3_4, p3_5, p3_6],
    };
  }

  // ==========================================================================
  // LỚP 7
  // ==========================================================================
  function genGrade7(uid) {
    const p1_1 = (() => {
      const n = pick([4, 9, 16, 25, 36, 49, 64, 81, 100]);
      const r = Math.sqrt(n);
      return makeP1(uid, 1, `Căn bậc hai số học của $${n}$ là:`, `$${r}$`,
        [`$-${r}$`, `$\\pm ${r}$`, `$${r + 2}$`],
        `Vì $${r} \\ge 0$ và $${r}^2 = ${n}$ nên $\\sqrt{${n}} = ${r}$.`);
    })();

    const p1_2 = (() => {
      const x = -randInt(3, 15);
      return makeP1(uid, 2, `Giá trị tuyệt đối $|${x}|$ bằng:`, `$${-x}$`,
        [`$${x}$`, `$0$`, `$${-x + 2}$`],
        `Giá trị tuyệt đối của số âm $${x}$ là số đối của nó: $${-x}$.`);
    })();

    const p1_3 = (() => {
      const a = pick([2, 3, 4]), b = pick([3, 5, 7]), k = pick([2, 3, 4]);
      return makeP1(uid, 3, `Tìm $x$ biết tỉ lệ thức $\\dfrac{x}{${a}} = \\dfrac{${b * k}}{${a * k}}$:`, `$${b}$`,
        [`$${b * k}$`, `$${a * k}$`, `$${b + 2}$`],
        `$x = \\dfrac{${a}\\cdot ${b * k}}{${a * k}} = ${b}$.`);
    })();

    const p1_4 = (() => {
      const base = pick([2, 3, 5]), e1 = randInt(2, 4), e2 = randInt(2, 3);
      return makeP1(uid, 4, `Kết quả của phép tính $\\left(${base}^{${e1}}\\right)^{${e2}}$ là:`, `$${base}^{${e1 * e2}}$`,
        [`$${base}^{${e1 + e2}}$`, `$${base * e2}^{${e1}}$`, `$${base}^{${e1 * e2 + 1}}$`],
        `Lũy thừa của lũy thừa: $\\left(${base}^{${e1}}\\right)^{${e2}} = ${base}^{${e1}\\cdot ${e2}} = ${base}^{${e1 * e2}}$.`);
    })();

    const p1_5 = (() => {
      const a = pick([40, 55, 60, 70, 80, 110, 125]);
      return makeP1(uid, 5, `Hai góc kề bù có một góc bằng $${a}^\\circ$. Số đo góc còn lại là:`, `$${180 - a}^\\circ$`,
        [`$${90 - Math.min(80, a)}^\\circ$`, `$${a}^\\circ$`, `$${180 - a + 10}^\\circ$`],
        `Tổng hai góc kề bù bằng $180^\\circ$, nên góc còn lại bằng $180^\\circ - ${a}^\\circ = ${180 - a}^\\circ$.`);
    })();

    const p1_6 = (() => {
      const A = randInt(40, 70), B = randInt(40, 70), C = 180 - A - B;
      return makeP1(uid, 6, `Cho $\\triangle ABC$ có $\\widehat{A} = ${A}^\\circ$, $\\widehat{B} = ${B}^\\circ$. Số đo $\\widehat{C}$ là:`, `$${C}^\\circ$`,
        [`$${A + B}^\\circ$`, `$${C + 10}^\\circ$`, `$${C - 10}^\\circ$`],
        `Tổng $3$ góc trong tam giác bằng $180^\\circ \\Rightarrow \\widehat{C} = 180^\\circ - (${A}^\\circ + ${B}^\\circ) = ${C}^\\circ$.`);
    })();

    const p1_7 = (() => {
      const a = pick([3, 4, 5]), b = pick([2, 3, 4]), h = pick([4, 5, 6]), V = a * b * h;
      return makeP1(uid, 7, `Thể tích hình hộp chữ nhật có ba kích thước $${a}$ cm, $${b}$ cm, $${h}$ cm là:`,
        `$${V}\\text{ cm}^3$`, [`$${a + b + h}\\text{ cm}^3$`, `$${2 * (a * b + b * h + a * h)}\\text{ cm}^3$`, `$${V + 10}\\text{ cm}^3$`],
        `$V = ${a}\\cdot ${b}\\cdot ${h} = ${V}\\text{ cm}^3$.`);
    })();

    const p1_8 = (() => {
      const deg = pick([3, 4, 5, 6]), c = pick([2, 3, -4, 5]);
      return makeP1(uid, 8, `Bậc của đa thức $P(x) = ${fmtPoly([[c, deg], [3, 2], [-5, 0]])}$ là:`, `$${deg}$`,
        [`$${c}$`, `$${deg + 2}$`, `$2$`],
        `Bậc của đa thức một biến là số mũ lớn nhất của biến, tức là $${deg}$.`);
    })();

    const p1_9 = (() => {
      const a = pick([2, 3, 4]), r = pick([-2, -1, 1, 2, 3]), b = -a * r;
      return makeP1(uid, 9, `Nghiệm của đa thức $f(x) = ${fmtLinear(a, b)}$ là:`, `$x = ${r}$`,
        [`$x = ${-r}$`, `$x = ${b}$`, `$x = ${r + 1}$`],
        `Cho $${fmtLinear(a, b)} = 0 \\Leftrightarrow x = ${r}$.`);
    })();

    const p1_10 = (() => {
      const workers = pick([4, 6, 8]), days = pick([6, 9, 12]), w2 = workers * 1.5;
      const d2 = (workers * days) / w2;
      return makeP1(uid, 10, `Biết $${workers}$ công nhân làm xong một công việc trong $${days}$ ngày. Với cùng năng suất, $${w2}$ công nhân làm xong công việc đó trong:`,
        `$${d2}$ ngày`, [`$${days * 1.5}$ ngày`, `$${d2 + 2}$ ngày`, `$${Math.max(1, d2 - 1)}$ ngày`],
        `Hai đại lượng tỉ lệ nghịch: số ngày cần là $\\dfrac{${workers}\\cdot ${days}}{${w2}} = ${d2}$ ngày.`);
    })();

    const p1_11 = (() => {
      const ang = pick([35, 45, 55, 65, 75]);
      return makeP1(uid, 11, `Hai đường thẳng cắt nhau tạo thành một góc $${ang}^\\circ$. Góc đối đỉnh với nó có số đo bằng:`, `$${ang}^\\circ$`,
        [`$${180 - ang}^\\circ$`, `$${90 - Math.min(80, ang)}^\\circ$`, `$${ang * 2}^\\circ$`],
        `Hai góc đối đỉnh luôn bằng nhau, nên bằng $${ang}^\\circ$.`);
    })();

    const p1_12 = (() => {
      const n = pick([2, 3, 4]), k = pick([2, 3, 4]);
      const val = Math.round(n * k * 10);
      return makeP1(uid, 12, `Một bể cá hình hộp chữ nhật dài $${k}$ m, rộng $1$ m, cao $0,8$ m. Lượng nước tối đa bể chứa được là:`,
        `$${fmtDec(k * 0.8, 1)}\\text{ m}^3$`, [`$${fmtDec(k + 1.8, 1)}\\text{ m}^3$`, `$${fmtDec(k * 1.6, 1)}\\text{ m}^3$`, `$${fmtDec(k * 0.4, 1)}\\text{ m}^3$`],
        `$V = ${k}\\cdot 1\\cdot 0,8 = ${fmtDec(k * 0.8, 1)}\\text{ m}^3$.`);
    })();

    const p2_1 = (() => {
      const a = pick([2, 3]), b = pick([3, 5]), k = pick([4, 6]);
      const x = a * k, y = b * k;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 1, `Cho hai số $x, y$ thỏa mãn $\\dfrac{x}{${a}} = \\dfrac{y}{${b}}$ và $x + y = ${x + y}$. Xét tính đúng, sai:`, [
        { text: `Áp dụng tính chất dãy tỉ số bằng nhau ta được $\\dfrac{x + y}{${a + b}} = ${tA ? k : k + 1}$.`, answer: tA, sol: `$\\dfrac{${x + y}}{${a + b}} = ${k}$.` },
        { text: `Giá trị $x = ${tB ? x : y}$.`, answer: tB, sol: `$x = ${a}\\cdot ${k} = ${x}$.` },
        { text: `Giá trị $y = ${tC ? y : y + a}$.`, answer: tC, sol: `$y = ${b}\\cdot ${k} = ${y}$.` },
        { text: `Hiệu $y - x = ${tD ? y - x : x - y}$.`, answer: tD, sol: `$y - x = ${y} - ${x} = ${y - x}$.` },
      ]);
    })();

    const p2_2 = (() => {
      const p = pick([2, 3]), q = randInt(-3, 3), x0 = pick([1, 2]);
      const val = p * x0 * x0 + q;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 2, `Cho đa thức $P(x) = ${fmtPoly([[p, 2], [q, 0]])}$. Xét tính đúng, sai:`, [
        { text: `Bậc của đa thức $P(x)$ là $${tA ? 2 : p}$.`, answer: tA, sol: 'Số mũ lớn nhất của $x$ là $2$.' },
        { text: `Hệ số tự do là $${tB ? q : p}$.`, answer: tB, sol: `Hệ số tự do là $${q}$.` },
        { text: `Giá trị $P(${x0}) = ${tC ? val : val + 2}$.`, answer: tC, sol: `$P(${x0}) = ${p}\\cdot ${x0}^2 + (${q}) = ${val}$.` },
        { text: `Giá trị $P(0) = ${tD ? q : 0}$.`, answer: tD, sol: `$P(0) = ${q}$.` },
      ]);
    })();

    const p2_3 = (() => {
      const peak = pick([40, 50, 70, 80]), base = (180 - peak) / 2;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 3, `Cho $\\triangle ABC$ cân tại $A$ có góc ở đỉnh $\\widehat{A} = ${peak}^\\circ$. Xét tính đúng, sai:`, [
        { text: `Hai góc ở đáy bằng nhau: $\\widehat{B} = \\widehat{C}$.`, answer: true, sol: 'Tính chất tam giác cân tại $A$.' },
        { text: `Số đo góc ở đáy $\\widehat{B} = ${tB ? base : base + 10}^\\circ$.`, answer: tB, sol: `$\\widehat{B} = \\dfrac{180^\\circ - ${peak}^\\circ}{2} = ${base}^\\circ$.` },
        { text: `Tổng ba góc của tam giác bằng $${tC ? 180 : 360}^\\circ$.`, answer: tC, sol: 'Tổng ba góc trong một tam giác luôn bằng $180^\\circ$.' },
        { text: `Hai cạnh bên bằng nhau: $AB = AC$.`, answer: tD, sol: tD ? 'Đúng theo định nghĩa tam giác cân tại $A$.' : 'Sai vì ta đang xét phát biểu phủ định.' },
      ].map((it, idx) => idx === 3 ? { text: tD ? `Hai cạnh bên bằng nhau: $AB = AC$.` : `Cạnh $AB$ luôn lớn hơn cạnh $AC$.`, answer: tD, sol: 'Tam giác cân tại $A$ có $AB = AC$.' } : it));
    })();

    const p2_4 = (() => {
      const d = pick([4, 5, 6]), r = pick([2, 3, 4]), h = pick([2, 3]);
      const sxq = 2 * (d + r) * h, V = d * r * h;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 4, `Một căn phòng hình hộp chữ nhật dài $${d}$ m, rộng $${r}$ m, cao $${h}$ m. Xét tính đúng, sai:`, [
        { text: `Diện tích sàn nhà là $${tA ? d * r : d + r}\\text{ m}^2$.`, answer: tA, sol: `$S_{\\text{đáy}} = ${d}\\cdot ${r} = ${d * r}\\text{ m}^2$.` },
        { text: `Diện tích xung quanh là $${tB ? sxq : sxq + 8}\\text{ m}^2$.`, answer: tB, sol: `$S_{\\text{xq}} = 2(${d} + ${r})\\cdot ${h} = ${sxq}\\text{ m}^2$.` },
        { text: `Thể tích phòng là $${tC ? V : V + 6}\\text{ m}^3$.`, answer: tC, sol: `$V = ${d}\\cdot ${r}\\cdot ${h} = ${V}\\text{ m}^3$.` },
        { text: tD ? `Diện tích sơn trần và $4$ bức tường là $${sxq + d * r}\\text{ m}^2$.` : `Diện tích sơn trần và $4$ bức tường là $${sxq}\\text{ m}^2$.`, answer: tD, sol: `$S = S_{\\text{xq}} + S_{\\text{trần}} = ${sxq} + ${d * r} = ${sxq + d * r}\\text{ m}^2$.` },
      ]);
    })();

    const p3_1 = (() => {
      const k = pick([5, 8, 10, 12]), sum = k * (2 + 3 + 5);
      return makeP3(uid, 1, `Chia $${sum}$ triệu đồng tiền thưởng cho $3$ tổ theo tỉ lệ $2 : 3 : 5$. Hỏi tổ nhận nhiều nhất được bao nhiêu triệu đồng?`,
        5 * k, 0, 'triệu đồng', `Tổng số phần: $2 + 3 + 5 = 10$. Tổ nhiều nhất nhận: $\\dfrac{${sum}}{10}\\cdot 5 = ${5 * k}$ triệu đồng.`);
    })();

    const p3_2 = (() => {
      const a = randInt(2, 5), b = randInt(1, 6), x = randInt(2, 5);
      const val = a * x * x - b * x + 4;
      return makeP3(uid, 2, `Tính giá trị biểu thức $A = ${a}x^2 - ${b}x + 4$ tại $x = ${x}$.`,
        val, 0, '', `$A = ${a}\\cdot ${x}^2 - ${b}\\cdot ${x} + 4 = ${val}$.`);
    })();

    const p3_3 = (() => {
      const d = pick([3, 4, 5]), r = pick([2, 3]), h = pick([1.5, 2]);
      const V = d * r * h * 1000;
      return makeP3(uid, 3, `Một bể nước hình hộp chữ nhật dài $${d}$ m, rộng $${r}$ m, cao $${fmtDec(h, 1)}$ m. Hỏi bể chứa đầy được bao nhiêu lít nước? ($1\\text{ m}^3 = 1000$ lít).`,
        V, 0, 'lít', `$V = ${d}\\cdot ${r}\\cdot ${fmtDec(h, 1)} = ${fmtDec(d * r * h, 1)}\\text{ m}^3 = ${V}$ lít.`);
    })();

    const p3_4 = (() => {
      const v = pick([30, 40, 50]), t = pick([2, 3, 4]), s = v * t;
      return makeP3(uid, 4, `Một ô tô chạy với vận tốc $${v}$ km/h trong $${t}$ giờ thì hết quãng đường. Nếu tăng vận tốc lên $${v * 1.5}$ km/h thì cần bao nhiêu giờ để đi hết quãng đường đó?`,
        roundTo(s / (v * 1.5), 1), 1, 'giờ', `Quãng đường $s = ${v}\\cdot ${t} = ${s}$ km. Thời gian mới: $t' = \\dfrac{${s}}{${v * 1.5}} = ${fmtDec(s / (v * 1.5), 1)}$ giờ.`);
    })();

    const p3_5 = (() => {
      const n1 = pick([9, 16, 25, 36]), n2 = pick([4, 9, 16, 25]);
      const ans = Math.sqrt(n1) * 2 + Math.sqrt(n2);
      return makeP3(uid, 5, `Tính giá trị biểu thức $2\\sqrt{${n1}} + \\sqrt{${n2}}$.`,
        ans, 0, '', `$2\\cdot ${Math.sqrt(n1)} + ${Math.sqrt(n2)} = ${ans}$.`);
    })();

    const p3_6 = (() => {
      const base = pick([50, 55, 60, 65, 70]), peak = 180 - 2 * base;
      return makeP3(uid, 6, `Một tam giác cân có góc ở đáy bằng $${base}^\\circ$. Tính số đo góc ở đỉnh (đơn vị: độ).`,
        peak, 0, 'độ', `Góc ở đỉnh bằng $180^\\circ - 2\\cdot ${base}^\\circ = ${peak}^\\circ$.`);
    })();

    return {
      part1: [p1_1, p1_2, p1_3, p1_4, p1_5, p1_6, p1_7, p1_8, p1_9, p1_10, p1_11, p1_12],
      part2: [p2_1, p2_2, p2_3, p2_4],
      part3: [p3_1, p3_2, p3_3, p3_4, p3_5, p3_6],
    };
  }

  // ==========================================================================
  // LỚP 8
  // ==========================================================================
  function genGrade8(uid) {
    const p1_1 = (() => {
      const a = pick([2, 3, 4, 5]);
      return makeP1(uid, 1, `Khai triển hằng đẳng thức $(x + ${a})^2$ ta được:`,
        `$x^2 + ${2 * a}x + ${a * a}$`,
        [`$x^2 + ${a * a}$`, `$x^2 + ${a}x + ${a * a}$`, `$x^2 - ${2 * a}x + ${a * a}$`],
        `$(x + ${a})^2 = x^2 + 2\\cdot ${a}x + ${a}^2 = x^2 + ${2 * a}x + ${a * a}$.`);
    })();

    const p1_2 = (() => {
      const a = pick([2, 3, 4, 5, 6]);
      return makeP1(uid, 2, `Phân tích đa thức $x^2 - ${a * a}$ thành nhân tử:`,
        `$(x - ${a})(x + ${a})$`,
        [`$(x - ${a})^2$`, `$(x + ${a})^2$`, `$(x - ${a * a})(x + 1)$`],
        `Hiệu hai bình phương: $x^2 - ${a * a} = (x - ${a})(x + ${a})$.`);
    })();

    const p1_3 = (() => {
      const a = pick([-3, -2, 2, 3, 4]), b = randInt(-5, 5);
      return makeP1(uid, 3, `Hệ số góc của đường thẳng $y = ${fmtLinear(a, b)}$ là:`, `$${a}$`,
        [`$${b}$`, `$${-a}$`, `$${a + 1}$`],
        `Đường thẳng $y = ax + b$ có hệ số góc là $a = ${a}$.`);
    })();

    const p1_4 = (() => {
      const a = pick([2, 3, -2, -3]), b = randInt(-4, 4);
      return makeP1(uid, 4, `Đường thẳng nào sau đây **song song** với đường thẳng $y = ${fmtLinear(a, b)}$?`,
        `$y = ${fmtLinear(a, b + 3)}$`,
        [`$y = ${fmtLinear(-a, b)}$`, `$y = ${fmtLinear(a + 1, b)}$`, `$y = ${fmtLinear(a, b)}$`],
        `Hai đường thẳng song song có cùng hệ số góc $a = ${a}$ và tung độ gốc khác nhau ($${b + 3} \\ne ${b}$).`);
    })();

    const p1_5 = (() => {
      const tri = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
      return makeP1(uid, 5, `Tam giác vuông có hai cạnh góc vuông là $${tri[0]}$ cm và $${tri[1]}$ cm. Độ dài cạnh huyền là:`,
        `$${tri[2]}$ cm`, [`$${tri[0] + tri[1]}$ cm`, `$${tri[2] + 2}$ cm`, `$${tri[2] - 1}$ cm`],
        `Theo Pythagore: $c = \\sqrt{${tri[0]}^2 + ${tri[1]}^2} = ${tri[2]}$ cm.`);
    })();

    const p1_6 = (() => {
      const a = pick([4, 6, 8]), h = pick([3, 6, 9]);
      const V = (a * a * h) / 3;
      return makeP1(uid, 6, `Thể tích hình chóp tứ giác đều cạnh đáy $${a}$ cm, chiều cao $${h}$ cm là:`,
        `$${V}\\text{ cm}^3$`, [`$${a * a * h}\\text{ cm}^3$`, `$${(a * h) / 2}\\text{ cm}^3$`, `$${V + 12}\\text{ cm}^3$`],
        `$V = \\dfrac{1}{3} S_{\\text{đáy}}\\cdot h = \\dfrac{1}{3}\\cdot ${a}^2\\cdot ${h} = ${V}\\text{ cm}^3$.`);
    })();

    const p1_7 = (() => {
      const k = pick([-3, -2, 2, 3, 4]);
      return makeP1(uid, 7, `Điều kiện xác định của phân thức $\\dfrac{x + 1}{${fmtLinear(1, -k)}}$ là:`,
        `$x \\ne ${k}$`, [`$x \\ne ${-k}$`, `$x \\ne -1$`, `$x = ${k}$`],
        `Mẫu số khác $0 \\Leftrightarrow ${fmtLinear(1, -k)} \\ne 0 \\Leftrightarrow x \\ne ${k}$.`);
    })();

    const p1_8 = (() => {
      const a = pick([2, 3]), b = randInt(-5, 5), x = pick([2, 3, 4]);
      const y = a * x + b;
      return makeP1(uid, 8, `Điểm nào sau đây thuộc đồ thị hàm số $y = ${fmtLinear(a, b)}$?`,
        `$(${x}; ${y})$`, [`$(${x}; ${y + 2})$`, `$(${x}; ${y - 3})$`, `$(0; ${a})$`],
        `Thay $x = ${x}$ vào hàm số được $y = ${a}\\cdot ${x} + (${b}) = ${y}$.`);
    })();

    const p1_9 = (() => {
      const AB = pick([6, 8, 10]), ratio = pick([2, 3]);
      return makeP1(uid, 9, `Cho $\\triangle ABC \\backsim \\triangle DEF$ theo tỉ số đồng dạng $k = ${ratio}$. Nếu $DE = ${AB}$ cm thì $AB$ bằng:`,
        `$${AB * ratio}$ cm`, [`$${fmtDec(AB / ratio, 1)}$ cm`, `$${AB + ratio}$ cm`, `$${AB * ratio + 2}$ cm`],
        `Ta có $\\dfrac{AB}{DE} = ${ratio} \\Rightarrow AB = ${ratio}\\cdot ${AB} = ${AB * ratio}$ cm.`);
    })();

    const p1_10 = (() => {
      const side = pick([5, 6, 8, 10]);
      return makeP1(uid, 10, `Chu vi hình thoi có độ dài cạnh $${side}$ cm bằng:`, `$${4 * side}$ cm`,
        [`$${side * side}$ cm`, `$${2 * side}$ cm`, `$${4 * side + 4}$ cm`],
        `Hình thoi có $4$ cạnh bằng nhau nên $P = 4\\cdot ${side} = ${4 * side}$ cm.`);
    })();

    const p1_11 = (() => {
      const a = pick([3, 4, 5]), b = pick([1, 2]);
      return makeP1(uid, 11, `Thu gọn biểu thức $(x + ${a})(x - ${a}) + ${b}$ ta được:`,
        `$x^2 - ${a * a - b}$`, [`$x^2 + ${a * a + b}$`, `$x^2 - ${a * a}$`, `$x^2 - ${2 * a}x + ${b}$`],
        `$(x + ${a})(x - ${a}) + ${b} = x^2 - ${a * a} + ${b} = x^2 - ${a * a - b}$.`);
    })();

    const p1_12 = (() => {
      const x = randInt(2, 6), a = pick([2, 3, 4]), b = randInt(2, 8);
      return makeP1(uid, 12, `Nghiệm của phương trình $${a}x - ${b} = ${a * x - b}$ là:`,
        `$x = ${x}$`, [`$x = ${x + 1}$`, `$x = ${-x}$`, `$x = ${Math.max(1, x - 2)}$`],
        `$${a}x = ${a * x} \\Leftrightarrow x = ${x}$.`);
    })();

    const p2_1 = (() => {
      const a = pick([2, 3, 4]);
      const b = pick([2, 3]), x0 = 2;
      const val = (x0 + a) * (x0 + a);
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 1, `Cho biểu thức $A = (x + ${a})^2 - x(x + ${2 * a})$. Xét tính đúng, sai:`, [
        { text: `Khai triển $(x + ${a})^2 = x^2 + ${tA ? 2 * a : a}x + ${a * a}$.`, answer: tA, sol: `$(x + ${a})^2 = x^2 + ${2 * a}x + ${a * a}$.` },
        { text: `Sau khi rút gọn, $A = ${tB ? a * a : a}$.`, answer: tB, sol: `$A = x^2 + ${2 * a}x + ${a * a} - x^2 - ${2 * a}x = ${a * a}$.` },
        { text: tC ? 'Giá trị của $A$ không phụ thuộc vào biến $x$.' : 'Giá trị của $A$ luôn phụ thuộc vào biến $x$.', answer: tC, sol: `Vì $A = ${a * a}$ là hằng số nên không phụ thuộc $x$.` },
        { text: `Khi $x = ${x0}$ thì $(x + ${a})^2 = ${tD ? val : val + 4}$.`, answer: tD, sol: `$(${x0} + ${a})^2 = ${val}$.` },
      ]);
    })();

    const p2_2 = (() => {
      const a = pick([2, 3]), b = pick([2, 4, -2, -4]);
      const y0 = b, x0 = -b / a;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 2, `Cho hàm số bậc nhất $y = ${fmtLinear(a, b)}$ có đồ thị $(d)$. Xét tính đúng, sai:`, [
        { text: `Hệ số góc của $(d)$ bằng $${tA ? a : b}$.`, answer: tA, sol: `Hệ số góc là $a = ${a}$.` },
        { text: `$(d)$ cắt trục tung tại điểm $(0; ${tB ? y0 : -y0})$.`, answer: tB, sol: `Thay $x = 0 \\Rightarrow y = ${b}$.` },
        { text: `$(d)$ cắt trục hoành tại điểm $(${tC ? fmtDec(x0, 1) : fmtDec(-x0, 1)}; 0)$.`, answer: tC, sol: `Cho $y = 0 \\Rightarrow x = ${fmtDec(x0, 1)}$.` },
        { text: `Đường thẳng $y = ${fmtLinear(tD ? a : a + 1, b + 5)}$ song song với $(d)$.`, answer: tD, sol: `Song song với $(d)$ khi cùng hệ số góc $a = ${a}$.` },
      ]);
    })();

    const p2_3 = (() => {
      const h = pick([3, 6, 9]), a = pick([6, 8, 10]);
      const V = (a * a * h) / 3;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 3, `Một hình chóp tứ giác đều có cạnh đáy $a = ${a}$ cm, chiều cao $h = ${h}$ cm. Xét tính đúng, sai:`, [
        { text: `Diện tích đáy bằng $${tA ? a * a : 4 * a}\\text{ cm}^2$.`, answer: tA, sol: `Đáy là hình vuông cạnh $${a}$ nên $S_{\\text{đáy}} = ${a * a}\\text{ cm}^2$.` },
        { text: `Chu vi đáy bằng $${tB ? 4 * a : 2 * a}$ cm.`, answer: tB, sol: `Chu vi đáy là $4\\cdot ${a} = ${4 * a}$ cm.` },
        { text: `Thể tích hình chóp bằng $${tC ? V : a * a * h}\\text{ cm}^3$.`, answer: tC, sol: `$V = \\dfrac{1}{3}\\cdot ${a * a}\\cdot ${h} = ${V}\\text{ cm}^3$.` },
        { text: tD ? 'Các mặt bên của hình chóp tứ giác đều là các tam giác cân bằng nhau.' : 'Các mặt bên của hình chóp tứ giác đều là hình chữ nhật.', answer: tD, sol: 'Tính chất hình chóp tứ giác đều.' },
      ]);
    })();

    const p2_4 = (() => {
      const c1 = pick([6, 9]), c2 = pick([8, 12]), hyp = Math.hypot(c1, c2);
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 4, `Cho hình chữ nhật $ABCD$ có $AB = ${c1}$ cm, $BC = ${c2}$ cm. Xét tính đúng, sai:`, [
        { text: `Độ dài đường chéo $AC = ${tA ? hyp : c1 + c2}$ cm.`, answer: tA, sol: `Pythagore: $AC = \\sqrt{${c1}^2 + ${c2}^2} = ${hyp}$ cm.` },
        { text: `Hai đường chéo $AC$ và $BD$ bằng nhau.`, answer: true, sol: 'Tính chất hình chữ nhật.' },
        { text: `Diện tích hình chữ nhật là $${tC ? c1 * c2 : 2 * (c1 + c2)}\\text{ cm}^2$.`, answer: tC, sol: `$S = ${c1}\\cdot ${c2} = ${c1 * c2}\\text{ cm}^2$.` },
        { text: `Chu vi hình chữ nhật là $${tD ? 2 * (c1 + c2) : c1 + c2}$ cm.`, answer: tD, sol: `$P = 2(${c1} + ${c2}) = ${2 * (c1 + c2)}$ cm.` },
      ]);
    })();

    const p3_1 = (() => {
      // Shadow similarity (Thalès): tree height / tree shadow = stick height / stick shadow
      const stickH = pick([1.5, 2]), stickS = pick([1, 2]), k = pick([4, 5, 6, 7]);
      const treeS = stickS * k, treeH = stickH * k;
      return makeP3(uid, 1, `Một cái cọc cao $${fmtDec(stickH, 1)}$ m cắm thẳng đứng có bóng trên mặt đất dài $${stickS}$ m. Cùng lúc đó, bóng của một cây cao dài $${treeS}$ m. Hỏi chiều cao của cây là bao nhiêu mét?`,
        treeH, 1, 'm', `Hai tam giác vuông tạo bởi cọc/cây và bóng đồng dạng: $h = \\dfrac{${fmtDec(stickH, 1)}\\cdot ${treeS}}{${stickS}} = ${fmtDec(treeH, 1)}$ m.`);
    })();

    const p3_2 = (() => {
      const a = pick([2, 3, 4]), b = pick([3, 4, 5]), x = pick([2, 3]);
      return makeP3(uid, 2, `Giải phương trình $${a}(x - 1) + ${b} = ${a * (x - 1) + b}$. Giá trị của $x$ bằng bao nhiêu?`,
        x, 0, '', `$${a}(x - 1) = ${a * (x - 1)} \\Rightarrow x - 1 = ${x - 1} \\Rightarrow x = ${x}$.`);
    })();

    const p3_3 = (() => {
      const tri = pick([[6, 8, 10], [9, 12, 15], [5, 12, 13]]);
      return makeP3(uid, 3, `Một thang dài $${tri[2]}$ m tựa vào bức tường thẳng đứng, chân thang cách chân tường $${tri[0]}$ m. Hỏi đỉnh thang chạm tường ở độ cao bao nhiêu mét?`,
        tri[1], 0, 'm', `Theo Pythagore: $h = \\sqrt{${tri[2]}^2 - ${tri[0]}^2} = ${tri[1]}$ m.`);
    })();

    const p3_4 = (() => {
      const a = pick([6, 8, 12]), h = pick([6, 9, 12]);
      return makeP3(uid, 4, `Tính thể tích hình chóp tứ giác đều có cạnh đáy $${a}$ cm và chiều cao $${h}$ cm.`,
        (a * a * h) / 3, 0, 'cm³', `$V = \\dfrac{1}{3}\\cdot ${a}^2\\cdot ${h} = ${(a * a * h) / 3}\\text{ cm}^3$.`);
    })();

    const p3_5 = (() => {
      const n = pick([48, 52, 98, 102]);
      const val = n * n;
      return makeP3(uid, 5, `Tính nhanh giá trị biểu thức $${n}^2$ bằng hằng đẳng thức.`,
        val, 0, '', `$${n}^2 = ${val}$.`);
    })();

    const p3_6 = (() => {
      const baseFee = pick([10, 15, 20]), perKm = pick([10, 12, 15]), km = pick([5, 6, 8, 10]);
      const total = baseFee + perKm * km;
      return makeP3(uid, 6, `Giá cước taxi gồm giá mở cửa $${baseFee}$ nghìn đồng và $${perKm}$ nghìn đồng cho mỗi km tiếp theo. Hỏi đi $${km}$ km phải trả bao nhiêu nghìn đồng?`,
        total, 0, 'nghìn đồng', `Tổng tiền: $${baseFee} + ${perKm}\\cdot ${km} = ${total}$ nghìn đồng.`);
    })();

    return {
      part1: [p1_1, p1_2, p1_3, p1_4, p1_5, p1_6, p1_7, p1_8, p1_9, p1_10, p1_11, p1_12],
      part2: [p2_1, p2_2, p2_3, p2_4],
      part3: [p3_1, p3_2, p3_3, p3_4, p3_5, p3_6],
    };
  }

  // ==========================================================================
  // LỚP 9
  // ==========================================================================
  function genGrade9(uid) {
    const p1_1 = (() => {
      const x = randInt(2, 6), y = randInt(1, 5);
      return makeP1(uid, 1, `Cặp số nào sau đây là nghiệm của hệ $\\begin{cases} x + y = ${x + y} \\\\ x - y = ${x - y} \\end{cases}$?`,
        `$(${x}; ${y})$`,
        [`$(${y}; ${x})$`, `$(${x + 1}; ${y})$`, `$(${x}; ${y + 1})$`, `$(${x - 1}; ${y + 1})$`, `$(${x}; ${y - 1})$`],
        `Cộng hai phương trình: $2x = ${2 * x} \\Rightarrow x = ${x},\\ y = ${y}$.`);
    })();

    const p1_2 = (() => {
      const a = pick([2, 3, 4, 5]);
      return makeP1(uid, 2, `Điều kiện xác định của căn thức $\\sqrt{${fmtLinear(1, -a)}}$ là:`,
        `$x \\ge ${a}$`, [`$x > ${a}$`, `$x \\le ${a}$`, `$x \\ge ${-a}$`],
        `Biểu thức dưới căn không âm: $${fmtLinear(1, -a)} \\ge 0 \\Leftrightarrow x \\ge ${a}$.`);
    })();

    const p1_3 = (() => {
      const r = pick([2, 3, 4, 5]), n = r * r * r;
      return makeP1(uid, 3, `Giá trị của $\\sqrt[3]{${n}} - \\sqrt[3]{-8}$ bằng:`, `$${r + 2}$`,
        [`$${r - 2}$`, `$${r}$`, `$${r + 4}$`],
        `$\\sqrt[3]{${n}} - (-2) = ${r} + 2 = ${r + 2}$.`);
    })();

    const p1_4 = (() => {
      const tri = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
      return makeP1(uid, 4, `Cho $\\triangle ABC$ vuông tại $A$ có $AB = ${tri[0]}$, $AC = ${tri[1]}$, $BC = ${tri[2]}$. Giá trị của $\\sin B$ là:`,
        `$${fmtFrac(tri[1], tri[2])}$`,
        [`$${fmtFrac(tri[0], tri[2])}$`, `$${fmtFrac(tri[1], tri[0])}$`, `$${fmtFrac(tri[0], tri[1])}$`],
        `$\\sin B = \\dfrac{\\text{đối}}{\\text{huyền}} = \\dfrac{AC}{BC} = ${fmtFrac(tri[1], tri[2])}$.`);
    })();

    const p1_5 = (() => {
      const r = pick([3, 4, 5, 6, 8]);
      return makeP1(uid, 5, `Độ dài cung tròn $60^\\circ$ của đường tròn bán kính $R = ${r}$ cm là:`,
        `$${fmtFrac(r, 3)}\\pi$ cm`, [`$${2 * r}\\pi$ cm`, `$${fmtFrac(r, 6)}\\pi$ cm`, `$${r}\\pi$ cm`],
        `$l = \\dfrac{\\pi R n}{180} = \\dfrac{\\pi\\cdot ${r}\\cdot 60}{180} = ${fmtFrac(r, 3)}\\pi$ cm.`);
    })();

    const p1_6 = (() => {
      const r1 = randInt(1, 5), r2 = randInt(-3, 4);
      const b = -(r1 + r2), c = r1 * r2;
      return makeP1(uid, 6, `Tổng hai nghiệm của phương trình $x^2 ${b === 0 ? '' : b > 0 ? `+ ${b}x` : `- ${-b}x`} ${c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${-c}`} = 0$ là:`,
        `$${r1 + r2}$`, [`$${-(r1 + r2)}$`, `$${c}$`, `$${r1 + r2 + 2}$`],
        `Theo hệ thức Vi-ét: $x_1 + x_2 = -\\dfrac{b}{a} = ${r1 + r2}$.`);
    })();

    const p1_7 = (() => {
      const a = pick([2, 3, -2, -3]), x = pick([2, 3]);
      return makeP1(uid, 7, `Hàm số $y = ${a}x^2$ đi qua điểm nào sau đây?`,
        `$(${x}; ${a * x * x})$`, [`$(${x}; ${a * x})$`, `$(${x}; ${-a * x * x})$`, `$(0; ${a})$`],
        `Thay $x = ${x}$ vào hàm số: $y = ${a}\\cdot ${x}^2 = ${a * x * x}$.`);
    })();

    const p1_8 = (() => {
      const r = pick([4, 5, 6, 8]);
      return makeP1(uid, 8, `Diện tích hình quạt tròn bán kính $R = ${r}$ cm, góc ở tâm $90^\\circ$ là:`,
        `$${fmtFrac(r * r, 4)}\\pi\\text{ cm}^2$`, [`$${r * r}\\pi\\text{ cm}^2$`, `$${2 * r}\\pi\\text{ cm}^2$`, `$${fmtFrac(r * r, 2)}\\pi\\text{ cm}^2$`],
        `$S_q = \\dfrac{\\pi R^2\\cdot 90}{360} = ${fmtFrac(r * r, 4)}\\pi\\text{ cm}^2$.`);
    })();

    const p1_9 = (() => {
      const a = pick([2, 3, 4]), b = randInt(2, 10);
      return makeP1(uid, 9, `Nghiệm của bất phương trình $${a}x - ${b} > ${a * 2 - b}$ là:`,
        `$x > 2$`, [`$x < 2$`, `$x \\ge 2$`, `$x > -2$`],
        `$${a}x > ${2 * a} \\Leftrightarrow x > 2$.`);
    })();

    const p1_10 = (() => {
      const a = pick([2, 3, 5]);
      return makeP1(uid, 10, `Khử mẫu rồi rút gọn $\\dfrac{${a * 2}}{\\sqrt{${a}}}$ ta được:`,
        `$2\\sqrt{${a}}$`, [`$\\sqrt{${a}}$`, `$${a}\\sqrt{2}$`, `$4\\sqrt{${a}}$`],
        `$\\dfrac{${2 * a}}{\\sqrt{${a}}} = \\dfrac{${2 * a}\\sqrt{${a}}}{${a}} = 2\\sqrt{${a}}$.`);
    })();

    const p1_11 = (() => {
      const ang = pick([30, 40, 50, 65, 70]);
      return makeP1(uid, 11, `Trên đường tròn $(O)$, góc ở tâm $\\widehat{AOB} = ${2 * ang}^\\circ$. Số đo góc nội tiếp $\\widehat{AMB}$ chắn cung nhỏ $AB$ bằng:`,
        `$${ang}^\\circ$`, [`$${2 * ang}^\\circ$`, `$${180 - ang}^\\circ$`, `$${ang + 15}^\\circ$`],
        `Góc nội tiếp bằng nửa số đo góc ở tâm cùng chắn một cung: $\\dfrac{${2 * ang}^\\circ}{2} = ${ang}^\\circ$.`);
    })();

    const p1_12 = (() => {
      const R = pick([5, 10, 13]), d = R === 5 ? 3 : R === 10 ? 6 : 5;
      const half = Math.sqrt(R * R - d * d);
      return makeP1(uid, 12, `Đường tròn $(O; ${R}\\text{ cm})$ có dây $AB$ cách tâm $O$ một khoảng $${d}$ cm. Độ dài dây $AB$ là:`,
        `$${2 * half}$ cm`, [`$${half}$ cm`, `$${R + d}$ cm`, `$${2 * half + 2}$ cm`],
        `Nửa dây cung: $\\sqrt{${R}^2 - ${d}^2} = ${half}$ cm $\\Rightarrow AB = ${2 * half}$ cm.`);
    })();

    const p2_1 = (() => {
      const r1 = pick([1, 2, 3]), r2 = r1 + pick([2, 3]);
      const b = -(r1 + r2), c = r1 * r2, delta = b * b - 4 * c;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 1, `Cho phương trình bậc hai $x^2 - ${r1 + r2}x + ${c} = 0$. Xét tính đúng, sai:`, [
        { text: `Biệt thức $\\Delta = ${tA ? delta : delta + 4}$.`, answer: tA, sol: `$\\Delta = (${b})^2 - 4\\cdot ${c} = ${delta}$.` },
        { text: tB ? 'Phương trình có hai nghiệm phân biệt.' : 'Phương trình vô nghiệm.', answer: tB, sol: `Vì $\\Delta = ${delta} > 0$ nên có hai nghiệm phân biệt.` },
        { text: `Tổng hai nghiệm bằng $${tC ? r1 + r2 : -(r1 + r2)}$.`, answer: tC, sol: `$x_1 + x_2 = ${r1 + r2}$.` },
        { text: `Tích hai nghiệm bằng $${tD ? c : -c}$.`, answer: tD, sol: `$x_1 x_2 = ${c}$.` },
      ]);
    })();

    const p2_2 = (() => {
      const tri = pick([[6, 8, 10], [9, 12, 15], [5, 12, 13]]);
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 2, `Cho $\\triangle ABC$ vuông tại $A$ có $AB = ${tri[0]}$ cm, $AC = ${tri[1]}$ cm. Xét tính đúng, sai:`, [
        { text: `Cạnh huyền $BC = ${tA ? tri[2] : tri[2] + 2}$ cm.`, answer: tA, sol: `$BC = \\sqrt{${tri[0]}^2 + ${tri[1]}^2} = ${tri[2]}$ cm.` },
        { text: `$\\sin B = ${tB ? fmtFrac(tri[1], tri[2]) : fmtFrac(tri[0], tri[2])}$.`, answer: tB, sol: `$\\sin B = \\dfrac{AC}{BC} = ${fmtFrac(tri[1], tri[2])}$.` },
        { text: `$\\cos B = ${tC ? fmtFrac(tri[0], tri[2]) : fmtFrac(tri[1], tri[2])}$.`, answer: tC, sol: `$\\cos B = \\dfrac{AB}{BC} = ${fmtFrac(tri[0], tri[2])}$.` },
        { text: `$\\tan C = ${tD ? fmtFrac(tri[0], tri[1]) : fmtFrac(tri[1], tri[0])}$.`, answer: tD, sol: `$\\tan C = \\dfrac{AB}{AC} = ${fmtFrac(tri[0], tri[1])}$.` },
      ]);
    })();

    const p2_3 = (() => {
      const x = randInt(3, 8), y = randInt(2, 6);
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 3, `Một hình chữ nhật có chiều dài $x$ và chiều rộng $y$ thỏa mãn $x + y = ${x + y}$ và $x - y = ${x - y}$ (cm). Xét tính đúng, sai:`, [
        { text: `Chiều dài $x = ${tA ? x : x + 1}$ cm.`, answer: tA, sol: `$2x = ${2 * x} \\Rightarrow x = ${x}$ cm.` },
        { text: `Chiều rộng $y = ${tB ? y : y + 2}$ cm.`, answer: tB, sol: `$y = ${x + y} - ${x} = ${y}$ cm.` },
        { text: `Chu vi là $${tC ? 2 * (x + y) : x + y}$ cm.`, answer: tC, sol: `$P = 2(${x + y}) = ${2 * (x + y)}$ cm.` },
        { text: `Diện tích là $${tD ? x * y : x * y + 5}\\text{ cm}^2$.`, answer: tD, sol: `$S = ${x}\\cdot ${y} = ${x * y}\\text{ cm}^2$.` },
      ]);
    })();

    const p2_4 = (() => {
      const R = pick([5, 6, 8]);
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 4, `Cho đường tròn $(O; ${R}\\text{ cm})$ và điểm $M$ sao cho $OM = ${R * 2}$ cm. Kẻ tiếp tuyến $MA$ với $(O)$ ($A$ là tiếp điểm). Xét tính đúng, sai:`, [
        { text: tA ? '$OA \\perp MA$ tại $A$.' : '$OA$ không vuông góc với $MA$.', answer: tA, sol: 'Tiếp tuyến luôn vuông góc bán kính tại tiếp điểm.' },
        { text: `Độ dài tiếp tuyến $MA = ${tB ? `${R}\\sqrt{3}` : `${R * 2}`}$ cm.`, answer: tB, sol: `$MA = \\sqrt{(${2 * R})^2 - ${R}^2} = ${R}\\sqrt{3}$ cm.` },
        { text: `Số đo góc $\\widehat{AMO} = ${tC ? 30 : 45}^\\circ$.`, answer: tC, sol: `$\\sin\\widehat{AMO} = \\dfrac{R}{2R} = \\dfrac{1}{2} \\Rightarrow \\widehat{AMO} = 30^\\circ$.` },
        { text: `Đường kính của đường tròn bằng $${tD ? 2 * R : R}$ cm.`, answer: tD, sol: `$d = 2R = ${2 * R}$ cm.` },
      ]);
    })();

    const p3_1 = (() => {
      const x = randInt(3, 8), y = randInt(2, 6), p1 = 10, p2 = 15;
      return makeP3(uid, 1, `An mua $${x}$ quyển vở và $${y}$ cây bút hết $${x * p1 + y * p2}$ nghìn đồng. Biết tổng số vở và bút là $${x + y}$ món, giá $1$ quyển vở là $10$ nghìn và $1$ cây bút là $15$ nghìn. Hỏi An mua bao nhiêu quyển vở?`,
        x, 0, 'quyển', `Giải hệ $\\begin{cases} x + y = ${x + y} \\\\ 10x + 15y = ${x * p1 + y * p2} \\end{cases}$ được $x = ${x}$.`);
    })();

    const p3_2 = (() => {
      // Height of tower using tan(alpha)
      const dist = pick([20, 30, 40, 50]), ang = pick([30, 45, 60]);
      const h = ang === 45 ? dist : ang === 60 ? dist * Math.sqrt(3) : dist / Math.sqrt(3);
      return makeP3(uid, 2, `Từ một điểm cách chân tháp $${dist}$ m, người ta nhìn thấy đỉnh tháp dưới góc nâng $${ang}^\\circ$. Chiều cao của tháp là bao nhiêu mét (làm tròn đến hàng phần mười)?`,
        h, 1, 'm', `$h = ${dist}\\cdot\\tan ${ang}^\\circ \\approx ${fmtDec(h, 2)} \\approx ${fmtDec(roundTo(h, 1), 1)}$ m.`);
    })();

    const p3_3 = (() => {
      const r1 = pick([2, 3, 4]), r2 = pick([4, 5, 6]);
      return makeP3(uid, 3, `Cho phương trình $x^2 - ${r1 + r2}x + ${r1 * r2} = 0$ có hai nghiệm $x_1, x_2$. Tính giá trị biểu thức $x_1^2 + x_2^2$.`,
        r1 * r1 + r2 * r2, 0, '', `Theo Vi-ét: $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2 = ${r1 + r2}^2 - 2\\cdot ${r1 * r2} = ${r1 * r1 + r2 * r2}$.`);
    })();

    const p3_4 = (() => {
      const r = pick([4, 5, 6]);
      const area = Math.PI * r * r;
      return makeP3(uid, 4, `Tính diện tích hình tròn có bán kính $R = ${r}$ cm (lấy $\\pi \\approx 3,14$, làm tròn đến hàng phần mười).`,
        3.14 * r * r, 1, 'cm²', `$S = \\pi R^2 \\approx 3,14\\cdot ${r * r} = ${fmtDec(3.14 * r * r, 2)} \\approx ${fmtDec(roundTo(3.14 * r * r, 1), 1)}\\text{ cm}^2$.`);
    })();

    const p3_5 = (() => {
      const R = pick([5, 10, 13]), half = R === 5 ? 4 : R === 10 ? 8 : 12;
      const d = Math.sqrt(R * R - half * half);
      return makeP3(uid, 5, `Cho đường tròn $(O; ${R}\\text{ cm})$ và dây cung $AB = ${2 * half}$ cm. Khoảng cách từ tâm $O$ đến dây $AB$ bằng bao nhiêu cm?`,
        d, 0, 'cm', `$OH = \\sqrt{R^2 - (AB/2)^2} = \\sqrt{${R}^2 - ${half}^2} = ${d}$ cm.`);
    })();

    const p3_6 = (() => {
      const a = pick([2, 3, 4]), b = randInt(5, 12);
      return makeP3(uid, 6, `Giá trị của biểu thức $\\sqrt{${a * a}} + \\sqrt{${b * b}} - ${a}$ bằng bao nhiêu?`,
        b, 0, '', `$${a} + ${b} - ${a} = ${b}$.`);
    })();

    return {
      part1: [p1_1, p1_2, p1_3, p1_4, p1_5, p1_6, p1_7, p1_8, p1_9, p1_10, p1_11, p1_12],
      part2: [p2_1, p2_2, p2_3, p2_4],
      part3: [p3_1, p3_2, p3_3, p3_4, p3_5, p3_6],
    };
  }

  // ==========================================================================
  // LỚP 10
  // ==========================================================================
  function genGrade10(uid) {
    const p1_1 = (() => {
      const nA = pick([20, 25, 30]), nB = pick([18, 22, 26]), both = pick([8, 10, 12]);
      const union = nA + nB - both;
      return makeP1(uid, 1, `Lớp 10A có $${nA}$ học sinh thích Toán, $${nB}$ học sinh thích Văn và $${both}$ học sinh thích cả hai môn. Số học sinh thích ít nhất một trong hai môn là:`,
        `$${union}$`, [`$${nA + nB}$`, `$${both}$`, `$${union - 4}$`],
        `$n(A \\cup B) = n(A) + n(B) - n(A \\cap B) = ${nA} + ${nB} - ${both} = ${union}$.`);
    })();

    const p1_2 = (() => {
      const h = pick([-2, -1, 1, 2, 3]), k = randInt(-3, 4), a = pick([1, 2, -1]);
      const b = -2 * a * h, c = a * h * h + k;
      return makeP1(uid, 2, `Tọa độ đỉnh $I$ của parabol $y = ${fmtPoly([[a, 2], [b, 1], [c, 0]])}$ là:`,
        `$(${h}; ${k})$`, [`$(${-h}; ${k})$`, `$(${h}; ${-k})$`, `$(${h + 1}; ${k})$`],
        `Hoành độ đỉnh $x_I = -\\dfrac{b}{2a} = ${h}$, tung độ $y_I = ${k}$.`);
    })();

    const p1_3 = (() => {
      const a = [randInt(-3, 4), randInt(-3, 4)], b = [randInt(-3, 4), randInt(-3, 4)];
      const dot = a[0] * b[0] + a[1] * b[1];
      return makeP1(uid, 3, `Trong mặt phẳng $Oxy$, cho $\\vec{u} = (${a[0]}; ${a[1]})$ và $\\vec{v} = (${b[0]}; ${b[1]})$. Tích vô hướng $\\vec{u}\\cdot\\vec{v}$ bằng:`,
        `$${dot}$`, [`$${-dot}$`, `$${dot + 3}$`, `$${a[0] + b[0] + a[1] + b[1]}$`],
        `$\\vec{u}\\cdot\\vec{v} = (${a[0]})(${b[0]}) + (${a[1]})(${b[1]}) = ${dot}$.`);
    })();

    const p1_4 = (() => {
      const uLen = pick([3, 4, 5]), vLen = pick([4, 6, 8]), ang = pick([60, 120]);
      const val = ang === 60 ? (uLen * vLen) / 2 : -(uLen * vLen) / 2;
      return makeP1(uid, 4, `Cho $|\\vec{a}| = ${uLen}$, $|\\vec{b}| = ${vLen}$ và $(\\vec{a}, \\vec{b}) = ${ang}^\\circ$. Tích vô hướng $\\vec{a}\\cdot\\vec{b}$ là:`,
        `$${val}$`, [`$${-val}$`, `$${uLen * vLen}$`, `$${val + 4}$`],
        `$\\vec{a}\\cdot\\vec{b} = ${uLen}\\cdot ${vLen}\\cdot\\cos ${ang}^\\circ = ${val}$.`);
    })();

    const p1_5 = (() => {
      const a = pick([6, 8, 10]), b = pick([6, 8, 10]), ang = pick([30, 90, 150]);
      const S = ang === 90 ? (a * b) / 2 : (a * b) / 4;
      return makeP1(uid, 5, `Diện tích tam giác $ABC$ biết $AB = ${a}$, $AC = ${b}$, $\\widehat{A} = ${ang}^\\circ$ bằng:`,
        `$${S}$`, [`$${a * b}$`, `$${2 * S + 4}$`, `$${S + 3}$`],
        `$S = \\dfrac{1}{2}AB\\cdot AC\\cdot\\sin ${ang}^\\circ = ${S}$.`);
    })();

    const p1_6 = (() => {
      const p1 = pick([1, 2, 3]), p2 = pick([1, 2, 3]);
      return makeP1(uid, 6, `Điểm nào sau đây thuộc miền nghiệm của bất phương trình $x + 2y \\le 5$?`,
        `$(${p1}; 1)$`, [`$(4; 2)$`, `$(3; 2)$`, `$(5; 1)$`],
        `Thay $(${p1}; 1)$: $${p1} + 2\\cdot 1 = ${p1 + 2} \\le 5$ (thỏa mãn).`);
    })();

    const p1_7 = (() => {
      const arr = [randInt(2, 5), randInt(5, 7), randInt(7, 9), randInt(9, 12), randInt(12, 16)].sort((a, b) => a - b);
      const R = arr[4] - arr[0];
      return makeP1(uid, 7, `Khoảng biến thiên của mẫu số liệu $\\{${arr.join(';\\ ')}\\}$ là:`,
        `$${R}$`, [`$${arr[2]}$`, `$${arr[4]}$`, `$${R - 2}$`],
        `$R = x_{\\max} - x_{\\min} = ${arr[4]} - ${arr[0]} = ${R}$.`);
    })();

    const p1_8 = (() => {
      const arr = [randInt(1, 3), randInt(4, 6), randInt(7, 9), randInt(10, 12), randInt(13, 15)].sort((a, b) => a - b);
      return makeP1(uid, 8, `Trung vị của mẫu số liệu $\\{${arr.join(';\\ ')}\\}$ là:`,
        `$${arr[2]}$`, [`$${arr[1]}$`, `$${arr[3]}$`, `$${arr[2] + 1}$`],
        `Dãy đã sắp xếp gồm $5$ số nên trung vị là số đứng giữa: $${arr[2]}$.`);
    })();

    const p1_9 = (() => {
      const ax = randInt(-2, 4), ay = randInt(-2, 4), bx = randInt(-2, 5), by = randInt(-2, 5);
      return makeP1(uid, 9, `Cho $A(${ax}; ${ay})$ và $B(${bx}; ${by})$. Tọa độ vectơ $\\overrightarrow{AB}$ là:`,
        `$(${bx - ax}; ${by - ay})$`, [`$(${ax - bx}; ${ay - by})$`, `$(${ax + bx}; ${ay + by})$`, `$(${bx - ax}; ${ay - by})$`],
        `$\\overrightarrow{AB} = (x_B - x_A; y_B - y_A) = (${bx - ax}; ${by - ay})$.`);
    })();

    const p1_10 = (() => {
      const h = randInt(-3, 4);
      return makeP1(uid, 10, `Trục đối xứng của parabol $y = x^2 ${-2 * h === 0 ? '' : -2 * h > 0 ? `+ ${-2 * h}x` : `- ${2 * h}x`} + 3$ là:`,
        `$x = ${h}$`, [`$x = ${-h}$`, `$y = ${h}$`, `$x = ${2 * h}$`],
        `Trục đối xứng $x = -\\dfrac{b}{2a} = ${h}$.`);
    })();

    const p1_11 = (() => {
      const A = randInt(1, 5), B = A + pick([2, 3]);
      return makeP1(uid, 11, `Cho $A = [${A}; ${B + 2}]$ và $B = [${B}; ${B + 5}]$. Tập hợp $A \\cap B$ là:`,
        `$[${B}; ${B + 2}]$`, [`$[${A}; ${B + 5}]$`, `$[${A}; ${B}]$`, `$[${B + 2}; ${B + 5}]$`],
        `Phần giao của hai đoạn là $[${B}; ${B + 2}]$.`);
    })();

    const p1_12 = (() => {
      const cfg = pick([[3, 5, 60, 7], [5, 8, 60, 7], [5, 8, 120, Math.sqrt(129)], [6, 10, 60, Math.sqrt(76)]]).slice(0, 4);
      const a = 3, b = 5, c = 7;
      return makeP1(uid, 12, `Cho $\\triangle ABC$ có $b = 3$, $c = 5$ và $\\widehat{A} = 120^\\circ$. Độ dài cạnh $a$ bằng:`,
        `$7$`, [`$8$`, `$\\sqrt{19}$`, `$6$`],
        `Định lý côsin: $a^2 = 3^2 + 5^2 - 2\\cdot 3\\cdot 5\\cos 120^\\circ = 49 \\Rightarrow a = 7$.`);
    })();

    const p2_1 = (() => {
      const h = pick([1, 2, 3]), y0 = randInt(-2, 3), a = pick([1, -1]);
      const b = -2 * a * h, c = a * h * h + y0;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 1, `Cho hàm số bậc hai $y = ${fmtPoly([[a, 2], [b, 1], [c, 0]])}$. Xét tính đúng, sai:`, [
        { text: `Trục đối xứng là $x = ${tA ? h : -h}$.`, answer: tA, sol: `$x = -\\dfrac{b}{2a} = ${h}$.` },
        { text: `Tọa độ đỉnh là $I(${tB ? h : -h}; ${y0})$.`, answer: tB, sol: `Đỉnh $I(${h}; ${y0})$.` },
        { text: `Đồ thị cắt trục tung tại $(0; ${tC ? c : y0})$.`, answer: tC, sol: `Thay $x = 0 \\Rightarrow y = ${c}$.` },
        { text: tD ? `Hàm số có giá trị ${a > 0 ? 'nhỏ nhất' : 'lớn nhất'} bằng $${y0}$.` : `Hàm số có giá trị ${a > 0 ? 'lớn nhất' : 'nhỏ nhất'} bằng $${y0}$.`, answer: tD, sol: `Với $a = ${a}$, hàm đạt giá trị ${a > 0 ? 'nhỏ nhất' : 'lớn nhất'} bằng $${y0}$ tại $x = ${h}$.` },
      ]);
    })();

    const p2_2 = (() => {
      const A = [randInt(0, 3), randInt(-2, 2)], B = [A[0] + 3, A[1] + 4];
      const d = 5;
      const mid = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 2, `Trong mặt phẳng $Oxy$, cho $A(${A[0]}; ${A[1]})$ và $B(${B[0]}; ${B[1]})$. Xét tính đúng, sai:`, [
        { text: `$\\overrightarrow{AB} = (${tA ? '3; 4' : '4; 3'})$.`, answer: tA, sol: `$\\overrightarrow{AB} = (3; 4)$.` },
        { text: `Độ dài đoạn $AB = ${tB ? d : 7}$.`, answer: tB, sol: `$AB = \\sqrt{3^2 + 4^2} = 5$.` },
        { text: `Trung điểm $I$ của $AB$ có tọa độ $(${tC ? fmtDec(mid[0], 1) : fmtDec(mid[0] + 1, 1)}; ${fmtDec(mid[1], 1)})$.`, answer: tC, sol: `$I = (${fmtDec(mid[0], 1)}; ${fmtDec(mid[1], 1)})$.` },
        { text: `Vectơ $\\vec{n} = (${tD ? '-4; 3' : '4; 3'})$ vuông góc với $\\overrightarrow{AB}$.`, answer: tD, sol: `$(-4)\\cdot 3 + 3\\cdot 4 = 0$.` },
      ]);
    })();

    const p2_3 = (() => {
      const nA = pick([20, 24, 28]), nB = pick([16, 20, 24]), both = pick([6, 8, 10]);
      const onlyA = nA - both, union = nA + nB - both;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 3, `Một câu lạc bộ có $${nA}$ bạn chơi bóng đá, $${nB}$ bạn chơi cầu lông và $${both}$ bạn chơi cả hai môn. Xét tính đúng, sai:`, [
        { text: `Số bạn chỉ chơi bóng đá là $${tA ? onlyA : nA}$.`, answer: tA, sol: `$${nA} - ${both} = ${onlyA}$ bạn.` },
        { text: `Số bạn chơi ít nhất một trong hai môn là $${tB ? union : nA + nB}$.`, answer: tB, sol: `$${nA} + ${nB} - ${both} = ${union}$ bạn.` },
        { text: `Số bạn chỉ chơi cầu lông là $${tC ? nB - both : nB - both + 2}$.`, answer: tC, sol: `$${nB} - ${both} = ${nB - both}$ bạn.` },
        { text: `Nếu cả nhóm có $${union + 4}$ người thì có $${tD ? 4 : 6}$ bạn không chơi môn nào trong hai môn trên.`, answer: tD, sol: `$${union + 4} - ${union} = 4$ bạn.` },
      ]);
    })();

    const p2_4 = (() => {
      const a = 6, b = 8, c = 10, p = 12, S = 24;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 4, `Cho tam giác $ABC$ có ba cạnh $a = 6$, $b = 8$, $c = 10$. Xét tính đúng, sai:`, [
        { text: `Nửa chu vi $p = ${tA ? p : 24}$.`, answer: tA, sol: `$p = \\dfrac{6 + 8 + 10}{2} = 12$.` },
        { text: `Diện tích tam giác là $S = ${tB ? S : 48}$.`, answer: tB, sol: `$S = \\dfrac{6\\cdot 8}{2} = 24$.` },
        { text: `Bán kính đường tròn ngoại tiếp $R = ${tC ? 5 : 10}$.`, answer: tC, sol: `Tam giác vuông nên $R = \\dfrac{c}{2} = 5$.` },
        { text: `Bán kính đường tròn nội tiếp $r = ${tD ? 2 : 3}$.`, answer: tD, sol: `$r = \\dfrac{S}{p} = \\dfrac{24}{12} = 2$.` },
      ]);
    })();

    const p3_1 = (() => {
      const h = pick([2, 3, 4]), k = pick([4, 6, 8, 9]);
      return makeP3(uid, 1, `Một quả bóng được ném lên theo quỹ đạo parabol $h(t) = -(t - ${h})^2 + ${k}$ (m, $t \\ge 0$). Độ cao lớn nhất của quả bóng là bao nhiêu mét?`,
        k, 0, 'm', `Vì $-(t - ${h})^2 \\le 0$ nên $h_{\\max} = ${k}$ m đạt tại $t = ${h}$ s.`);
    })();

    const p3_2 = (() => {
      // Distance across a lake using Cosine Law
      const b = pick([30, 50, 60]), c = pick([50, 80, 100]);
      const ang = 60;
      const a = Math.sqrt(b * b + c * c - b * c);
      return makeP3(uid, 2, `Để đo khoảng cách giữa hai điểm $B, C$ bên kia hồ, người ta chọn điểm $A$ sao cho $AB = ${c}$ m, $AC = ${b}$ m và $\\widehat{BAC} = 60^\\circ$. Tính khoảng cách $BC$ (làm tròn đến hàng phần mười).`,
        a, 1, 'm', `Định lý côsin: $BC = \\sqrt{${c}^2 + ${b}^2 - 2\\cdot ${c}\\cdot ${b}\\cos 60^\\circ} \\approx ${fmtDec(a, 2)} \\approx ${fmtDec(roundTo(a, 1), 1)}$ m.`);
    })();

    const p3_3 = (() => {
      const nA = pick([20, 25, 30]), nB = pick([15, 20, 25]), total = pick([35, 40, 45]);
      const realTotal = Math.max(total, Math.max(nA, nB) + 5);
      const both = nA + nB - realTotal;
      return makeP3(uid, 3, `Một lớp có $${realTotal}$ học sinh đều đăng ký ít nhất một trong hai CLB: Tin học ($${nA}$ bạn) hoặc Tiếng Anh ($${nB}$ bạn). Có bao nhiêu bạn đăng ký cả hai CLB?`,
        both, 0, 'bạn', `$n(A \\cap B) = ${nA} + ${nB} - ${realTotal} = ${both}$ bạn.`);
    })();

    const p3_4 = (() => {
      const a = [randInt(1, 5), randInt(1, 5)], b = [randInt(1, 5), randInt(1, 5)];
      const dot = a[0] * b[0] + a[1] * b[1];
      return makeP3(uid, 4, `Trong mặt phẳng $Oxy$, tính $\\vec{u}\\cdot\\vec{v}$ với $\\vec{u} = (${a[0]}; ${a[1]})$ và $\\vec{v} = (${b[0]}; ${b[1]})$.`,
        dot, 0, '', `$\\vec{u}\\cdot\\vec{v} = ${a[0]}\\cdot ${b[0]} + ${a[1]}\\cdot ${b[1]} = ${dot}$.`);
    })();

    const p3_5 = (() => {
      const arr = [randInt(5, 7), randInt(6, 8), randInt(7, 9), randInt(8, 10), randInt(6, 9)];
      const mean = arr.reduce((s, v) => s + v, 0) / arr.length;
      return makeP3(uid, 5, `Tính điểm trung bình của mẫu số liệu $\\{${arr.join(';\\ ')}\\}$ (làm tròn đến hàng phần mười).`,
        mean, 1, '', `$\\bar{x} = \\dfrac{${arr.join(' + ')}}{5} = ${fmtDec(mean, 1)}$.`);
    })();

    const p3_6 = (() => {
      const p = pick([20, 30, 40]), q = pick([15, 25]);
      return makeP3(uid, 6, `Tìm giá trị lớn nhất của biểu thức $F(x, y) = ${p}x + ${q}y$ với $x \\ge 0, y \\ge 0, x + y \\le 6$ (đạt tại đỉnh $(6; 0)$).`,
        p * 6, 0, '', `Tại các đỉnh $(0;0)\\to 0$, $(0;6)\\to ${6 * q}$, $(6;0)\\to ${6 * p}$. Vậy $F_{\\max} = ${6 * p}$.`);
    })();

    return {
      part1: [p1_1, p1_2, p1_3, p1_4, p1_5, p1_6, p1_7, p1_8, p1_9, p1_10, p1_11, p1_12],
      part2: [p2_1, p2_2, p2_3, p2_4],
      part3: [p3_1, p3_2, p3_3, p3_4, p3_5, p3_6],
    };
  }

  // ==========================================================================
  // LỚP 11
  // ==========================================================================
  function genGrade11(uid) {
    const p1_1 = (() => {
      const u1 = randInt(1, 5), d = randInt(2, 6), n = pick([5, 6, 7, 8, 10]);
      const un = u1 + (n - 1) * d;
      return makeP1(uid, 1, `Cho cấp số cộng $(u_n)$ có $u_1 = ${u1}$ và công sai $d = ${d}$. Số hạng $u_{${n}}$ bằng:`,
        `$${un}$`, [`$${u1 + n * d}$`, `$${un - d}$`, `$${u1 * d}$`],
        `$u_{${n}} = u_1 + (${n} - 1)d = ${u1} + ${n - 1}\\cdot ${d} = ${un}$.`);
    })();

    const p1_2 = (() => {
      const u1 = pick([2, 3, 4]), q = pick([2, 3]), n = pick([4, 5]);
      const un = u1 * q ** (n - 1);
      return makeP1(uid, 2, `Cho cấp số nhân $(u_n)$ có $u_1 = ${u1}$ và công bội $q = ${q}$. Số hạng $u_{${n}}$ bằng:`,
        `$${un}$`, [`$${u1 * q ** n}$`, `$${u1 + (n - 1) * q}$`, `$${un + q}$`],
        `$u_{${n}} = u_1\\cdot q^{${n - 1}} = ${u1}\\cdot ${q}^{${n - 1}} = ${un}$.`);
    })();

    const p1_3 = (() => {
      const a = pick([2, 3, 4, 5]), b = pick([1, 2, 3]);
      return makeP1(uid, 3, `Giá trị của giới hạn $\\lim \\dfrac{${a}n + 1}{${b}n - 3}$ bằng:`,
        `$${fmtFrac(a, b)}$`, [`$0$`, `$+\\infty$`, `$${fmtFrac(b, a)}$`],
        `Chia tử và mẫu cho $n$, giới hạn bằng $${fmtFrac(a, b)}$.`);
    })();

    const p1_4 = (() => {
      const a = pick([2, 3, 4]), x0 = pick([1, 2, 3]), lim = a * x0 + 5;
      return makeP1(uid, 4, `Giới hạn $\\lim\\limits_{x \\to ${x0}} (${a}x + 5)$ bằng:`,
        `$${lim}$`, [`$${a + 5}$`, `$${lim + 2}$`, `$0$`],
        `Thay trực tiếp $x = ${x0}$: $${a}\\cdot ${x0} + 5 = ${lim}$.`);
    })();

    const p1_5 = (() => {
      const a = pick([2, 3, 4]), b = randInt(1, 5);
      return makeP1(uid, 5, `Tập giá trị của hàm số $y = ${a}\\sin x + ${b}$ là:`,
        `$[${b - a}; ${b + a}]$`, [`$[-1; 1]$`, `$[-${a}; ${a}]$`, `$[0; ${b + a}]$`],
        `Vì $-1 \\le \\sin x \\le 1 \\Rightarrow ${b - a} \\le ${a}\\sin x + ${b} \\le ${b + a}$.`);
    })();

    const p1_6 = (() => {
      const n = pick([10, 12, 14]);
      return makeP1(uid, 6, `Nghiệm của phương trình $\\sin x = 1$ là:`,
        `$x = \\dfrac{\\pi}{2} + k2\\pi\\ (k \\in \\mathbb{Z})$`,
        [`$x = \\pi + k2\\pi\\ (k \\in \\mathbb{Z})$`, `$x = k\\pi\\ (k \\in \\mathbb{Z})$`, `$x = \\dfrac{\\pi}{2} + k\\pi\\ (k \\in \\mathbb{Z})$`],
        `$\\sin x = 1 \\Leftrightarrow x = \\dfrac{\\pi}{2} + k2\\pi\\ (k \\in \\mathbb{Z})$.`);
    })();

    const p1_7 = (() => {
      const a = pick([2, 3, 5]);
      return makeP1(uid, 7, `Trong không gian, cho hai đường thẳng song song $a$ và $b$. Có bao nhiêu mặt phẳng chứa cả $a$ và $b$?`,
        `$1$`, [`$0$`, `$2$`, `Vô số`],
        `Hai đường thẳng song song xác định duy nhất $1$ mặt phẳng.`);
    })();

    const p1_8 = (() => {
      const k = pick([2, 3, 4]);
      return makeP1(uid, 8, `Giới hạn $\\lim\\limits_{x \\to +\\infty} \\dfrac{${k}}{x^2 + 1}$ bằng:`,
        `$0$`, [`$${k}$`, `$+\\infty$`, `$1$`],
        `Khi $x \\to +\\infty$, mẫu số tiến đến $+\\infty$ nên phân thức tiến đến $0$.`);
    })();

    const p1_9 = (() => {
      const u1 = randInt(2, 5), d = randInt(1, 4), n = pick([4, 5, 6]);
      const Sn = (n * (2 * u1 + (n - 1) * d)) / 2;
      return makeP1(uid, 9, `Tổng $${n}$ số hạng đầu của cấp số cộng có $u_1 = ${u1}, d = ${d}$ bằng:`,
        `$${Sn}$`, [`$${Sn + n}$`, `$${n * u1}$`, `$${Sn - d}$`],
        `$S_{${n}} = \\dfrac{${n}(2\\cdot ${u1} + ${n - 1}\\cdot ${d})}{2} = ${Sn}$.`);
    })();

    const p1_10 = (() => {
      const p = pick([2, 3, 4]);
      return makeP1(uid, 10, `Giá trị của $\\log_{${p}} ${p ** 3}$ bằng:`, `$3$`,
        [`$${p}$`, `$2$`, `$4$`],
        `Vì $${p}^3 = ${p ** 3}$ nên $\\log_{${p}} ${p ** 3} = 3$.`);
    })();

    const p1_11 = (() => {
      return makeP1(uid, 11, `Trong hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành, giao tuyến của hai mặt phẳng $(SAB)$ và $(SCD)$ là:`,
        'Đường thẳng qua $S$ song song $AB$ và $CD$',
        ['Đường thẳng $AC$', 'Đường thẳng $BD$', 'Đường thẳng $SO$'],
        'Hai mặt phẳng lần lượt chứa hai đường song song $AB \\parallel CD$ và có điểm chung $S$ nên giao tuyến đi qua $S$ và song song $AB$.');
    })();

    const p1_12 = (() => {
      const a = pick([2, 3, 4]);
      return makeP1(uid, 12, `Nghiệm của phương trình $${a}^x = ${a ** 4}$ là:`, `$x = 4$`,
        [`$x = 2$`, `$x = ${a}$`, `$x = 3$`],
        `$${a}^x = ${a}^4 \\Leftrightarrow x = 4$.`);
    })();

    const p2_1 = (() => {
      const u1 = pick([10, 12, 15]), d = pick([2, 3]);
      const u5 = u1 + 4 * d, S10 = (10 * (2 * u1 + 9 * d)) / 2;
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 1, `Một rạp hát có $10$ hàng ghế, hàng đầu có $${u1}$ ghế và mỗi hàng sau nhiều hơn hàng trước $${d}$ ghế. Xét tính đúng, sai:`, [
        { text: tA ? `Số ghế các hàng lập thành cấp số cộng với $d = ${d}$.` : `Số ghế các hàng lập thành cấp số nhân công bội $${d}$.`, answer: tA, sol: 'Mỗi hàng tăng thêm số ghế không đổi nên là cấp số cộng.' },
        { text: `Hàng thứ $5$ có $${tB ? u5 : u5 + 2}$ ghế.`, answer: tB, sol: `$u_5 = ${u1} + 4\\cdot ${d} = ${u5}$ ghế.` },
        { text: `Hàng cuối cùng (hàng $10$) có $${tC ? u1 + 9 * d : u1 + 10 * d}$ ghế.`, answer: tC, sol: `$u_{10} = ${u1} + 9\\cdot ${d} = ${u1 + 9 * d}$ ghế.` },
        { text: `Tổng số ghế của cả rạp là $${tD ? S10 : S10 + 10}$ ghế.`, answer: tD, sol: `$S_{10} = \\dfrac{10(${u1} + ${u1 + 9 * d})}{2} = ${S10}$ ghế.` },
      ]);
    })();

    const p2_2 = (() => {
      const a = pick([2, 3, 4]), b = pick([1, 2]);
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 2, `Cho dãy số $(u_n)$ với $u_n = \\dfrac{${a}n + 1}{${b}n + 2}$. Xét tính đúng, sai:`, [
        { text: `Giới hạn $\\lim u_n = ${tA ? fmtFrac(a, b) : fmtFrac(b, a)}$.`, answer: tA, sol: `Chia tử và mẫu cho $n$ được $\\lim u_n = ${fmtFrac(a, b)}$.` },
        { text: `Số hạng $u_1 = ${tB ? fmtFrac(a + 1, b + 2) : fmtFrac(a, b)}$.`, answer: tB, sol: `Thay $n = 1$: $u_1 = ${fmtFrac(a + 1, b + 2)}$.` },
        { text: tC ? 'Dãy số $(u_n)$ có giới hạn hữu hạn.' : 'Dãy số $(u_n)$ tiến ra vô cực.', answer: tC, sol: `Giới hạn hữu hạn bằng $${fmtFrac(a, b)}$.` },
        { text: `Số hạng $u_2 = ${tD ? fmtFrac(2 * a + 1, 2 * b + 2) : fmtFrac(2 * a, 2 * b)}$.`, answer: tD, sol: `Thay $n = 2$: $u_2 = ${fmtFrac(2 * a + 1, 2 * b + 2)}$.` },
      ]);
    })();

    const p2_3 = (() => {
      const a = pick([2, 3]), b = pick([1, 3]);
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 3, `Cho hàm số lượng giác $y = ${a}\\cos x + ${b}$. Xét tính đúng, sai:`, [
        { text: `Giá trị lớn nhất của hàm số là $${tA ? a + b : a}$.`, answer: tA, sol: `Vì $\\cos x \\le 1 \\Rightarrow y_{\\max} = ${a} + ${b} = ${a + b}$.` },
        { text: `Giá trị nhỏ nhất của hàm số là $${tB ? b - a : -a}$.`, answer: tB, sol: `Vì $\\cos x \\ge -1 \\Rightarrow y_{\\min} = ${b} - ${a} = ${b - a}$.` },
        { text: `Tại $x = 0$, ta có $y(0) = ${tC ? a + b : b}$.`, answer: tC, sol: `$\\cos 0 = 1 \\Rightarrow y(0) = ${a + b}$.` },
        { text: tD ? 'Hàm số tuần hoàn với chu kì $2\\pi$.' : 'Hàm số tuần hoàn với chu kì $\\pi$.', answer: tD, sol: 'Hàm $y = a\\cos x + b$ có chu kì $2\\pi$.' },
      ]);
    })();

    const p2_4 = (() => {
      const tA = Math.random() < 0.5, tB = Math.random() < 0.5, tC = Math.random() < 0.5, tD = Math.random() < 0.5;
      return makeP2(uid, 4, `Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M, N$ lần lượt là trung điểm của $SA, SB$. Xét tính đúng, sai:`, [
        { text: tA ? '$MN$ là đường trung bình của $\\triangle SAB$ nên $MN \\parallel AB$.' : '$MN$ cắt đường thẳng $AB$.', answer: tA, sol: 'Tính chất đường trung bình trong tam giác.' },
        { text: tB ? '$MN \\parallel (ABCD)$.' : '$MN$ cắt mặt phẳng $(ABCD)$.', answer: tB, sol: 'Vì $MN \\parallel AB \\subset (ABCD)$ nên $MN \\parallel (ABCD)$.' },
        { text: tC ? '$MN \\parallel CD$.' : '$MN \\perp CD$.', answer: tC, sol: '$MN \\parallel AB$ và $AB \\parallel CD \\Rightarrow MN \\parallel CD$.' },
        { text: tD ? '$MN = \\dfrac{1}{2}AB$.' : '$MN = 2AB$.', answer: tD, sol: 'Đường trung bình bằng nửa cạnh đáy.' },
      ]);
    })();

    const p3_1 = (() => {
      const u1 = pick([10, 12, 15, 18]), d = pick([2, 3]), rows = pick([12, 15, 20]);
      const total = (rows * (2 * u1 + (rows - 1) * d)) / 2;
      return makeP3(uid, 1, `Một hội trường có $${rows}$ hàng ghế. Hàng đầu có $${u1}$ ghế, mỗi hàng sau nhiều hơn hàng trước $${d}$ ghế. Hỏi hội trường có tất cả bao nhiêu ghế?`,
        total, 0, 'ghế', `$S_{${rows}} = \\dfrac{${rows}(2\\cdot ${u1} + ${rows - 1}\\cdot ${d})}{2} = ${total}$ ghế.`);
    })();

    const p3_2 = (() => {
      const P = pick([100, 150, 200]), r = pick([6, 7, 8]), yrs = pick([2, 3]);
      const amt = P * Math.pow(1 + r / 100, yrs);
      return makeP3(uid, 2, `Gửi tiết kiệm $${P}$ triệu đồng theo hình thức lãi kép với lãi suất $${r}\\%$/năm. Sau $${yrs}$ năm nhận được cả gốc lẫn lãi là bao nhiêu triệu đồng (làm tròn đến hàng phần mười)?`,
        amt, 1, 'triệu đồng', `$A = ${P}(1 + ${fmtDec(r / 100, 2)})^{${yrs}} \\approx ${fmtDec(amt, 2)} \\approx ${fmtDec(roundTo(amt, 1), 1)}$ triệu đồng.`);
    })();

    const p3_3 = (() => {
      const a = pick([2, 3, 4, 5]), b = pick([2, 4, 5]);
      return makeP3(uid, 3, `Tính giới hạn $\\lim \\dfrac{${a * b}n^2 + 3n - 1}{${b}n^2 + 5}$.`,
        a, 0, '', `Chia tử và mẫu cho $n^2$: $\\lim = \\dfrac{${a * b}}{${b}} = ${a}$.`);
    })();

    const p3_4 = (() => {
      const u1 = pick([3, 4, 5]), q = 2, n = pick([4, 5]);
      const Sn = (u1 * (q ** n - 1)) / (q - 1);
      return makeP3(uid, 4, `Tính tổng $${n}$ số hạng đầu của cấp số nhân có $u_1 = ${u1}$, $q = 2$.`,
        Sn, 0, '', `$S_{${n}} = ${u1}\\cdot\\dfrac{2^{${n}} - 1}{2 - 1} = ${Sn}$.`);
    })();

    const p3_5 = (() => {
      const x = pick([2, 3, 4]), b = pick([2, 3]);
      return makeP3(uid, 5, `Giải phương trình mũ $${b}^{x + 1} = ${b ** (x + 1)}$. Tìm $x$.`,
        x, 0, '', `$x + 1 = ${x + 1} \\Rightarrow x = ${x}$.`);
    })();

    const p3_6 = (() => {
      const k = pick([2, 3, 4]), x0 = pick([1, 2, 3]);
      const val = k * x0 * x0 + 2 * x0;
      return makeP3(uid, 6, `Cho hàm số $f(x) = ${k}x^2 + 2x$ liên tục trên $\\mathbb{R}$. Tính $\\lim\\limits_{x \\to ${x0}} f(x)$.`,
        val, 0, '', `Do hàm liên tục nên $\\lim\\limits_{x \\to ${x0}} f(x) = f(${x0}) = ${k}\\cdot ${x0}^2 + 2\\cdot ${x0} = ${val}$.`);
    })();

    return {
      part1: [p1_1, p1_2, p1_3, p1_4, p1_5, p1_6, p1_7, p1_8, p1_9, p1_10, p1_11, p1_12],
      part2: [p2_1, p2_2, p2_3, p2_4],
      part3: [p3_1, p3_2, p3_3, p3_4, p3_5, p3_6],
    };
  }

  const GRADE_META = {
    6: { title: 'Đề ôn tập Toán lớp 6', duration: 60, fn: genGrade6 },
    7: { title: 'Đề ôn tập Toán lớp 7', duration: 60, fn: genGrade7 },
    8: { title: 'Đề ôn tập Toán lớp 8', duration: 60, fn: genGrade8 },
    9: { title: 'Đề ôn tập Toán lớp 9', duration: 90, fn: genGrade9 },
    10: { title: 'Đề ôn tập Toán lớp 10', duration: 90, fn: genGrade10 },
    11: { title: 'Đề ôn tập Toán lớp 11', duration: 90, fn: genGrade11 },
  };

  window.generateGradeExam = function (grade, roundNumber) {
    const g = Number(grade) || 12;
    const n = roundNumber || 1;
    if (g === 12 && typeof window.generateFreshExam === 'function') {
      const ex = window.generateFreshExam(n);
      ex.grade = 12;
      ex.id = 'gen_g12';
      ex.code = `TOÁN 12 • #${n}`;
      return ex;
    }
    const meta = GRADE_META[g] || GRADE_META[6];
    const uid = `g${g}_${n}_${Date.now()}_${randInt(100, 999)}`;
    const content = meta.fn(uid);
    return {
      id: `gen_g${g}`,
      grade: g,
      code: `TOÁN ${g} • #${n}`,
      title: meta.title,
      subtitle: `Năm học 2026–2027 • Môn: Toán lớp ${g}`,
      durationMinutes: meta.duration,
      totalPoints: 10,
      description: `Đề tự động sinh 22 câu hỏi mới hoàn toàn đúng chương trình Toán lớp ${g} (CT GDPT 2018), có bài toán thực tế & lời giải chi tiết.`,
      ...content,
    };
  };
})();
