/* Đề V2 - Đề ôn tập cuối học kỳ I môn Toán lớp 12 (2026-2027) */
(function () {
  const R = String.raw;

  window.EXAM_V2 = {
    id: 'v2',
    code: 'ĐỀ V2',
    title: 'Đề ôn tập cuối học kỳ I',
    subtitle: 'Năm học 2026–2027 • Môn: Toán lớp 12',
    durationMinutes: 90,
    totalPoints: 10,
    description: 'Đề luyện tập số 2 với bài toán thực tế doanh thu–lợi nhuận, thống kê thời gian đọc sách và cực trị khoảng cách Oxyz.',
    part1: [
      {
        id: 'v2_p1_q1',
        num: 1,
        stem: R`Cho hàm số $y = f(x)$ có đồ thị như hình vẽ sau. Điểm cực tiểu của đồ thị hàm số $y = f(x)$ là`,
        svgKey: 'v2_p1_q1',
        options: {
          A: R`$x = 1$`,
          B: R`$x = -1$`,
          C: R`$M(-1; -1)$`,
          D: R`$M(1; 3)$`,
        },
        answer: 'C',
        solution: R`Cần phân biệt rõ "điểm cực tiểu của **đồ thị** hàm số" là một điểm có đầy đủ tọa độ $(x; y)$.
Từ đồ thị, điểm cực tiểu là $M(-1; -1)$.`,
      },
      {
        id: 'v2_p1_q2',
        num: 2,
        stem: R`Khi điều tra cân nặng của $50$ bé trai $6$ tuổi ở một địa phương, người ta thống kê được kết quả như sau:`,
        table: {
          headers: ['Cân nặng (kg)', '[18;20)', '[20;22)', '[22;24)', '[24;26)'],
          rows: [['Tần số', '6', '23', '12', '9']],
        },
        stemAfter: R`Khoảng biến thiên của mẫu số liệu ghép nhóm trên bằng`,
        options: { A: '8', B: '18', C: '26', D: '2' },
        answer: 'A',
        solution: R`Khoảng biến thiên $R = u_{m+1} - u_1 = 26 - 18 = 8$.`,
      },
      {
        id: 'v2_p1_q3',
        num: 3,
        stem: R`Cho tứ diện $ABCD$. Lấy $G$ là trọng tâm của tam giác $BCD$. Phát biểu nào sau đây sai?`,
        options: {
          A: R`$\overrightarrow{GB} + \overrightarrow{GC} + \overrightarrow{GD} = \vec{0}$`,
          B: R`$\overrightarrow{GA} + \overrightarrow{GB} + \overrightarrow{GC} + \overrightarrow{GD} = \vec{0}$`,
          C: R`$\overrightarrow{GB} - \overrightarrow{GA} = \overrightarrow{AB}$`,
          D: R`$\overrightarrow{AB} + \overrightarrow{AC} + \overrightarrow{AD} = 3\overrightarrow{AG}$`,
        },
        answer: 'B',
        solution: R`Vì $G$ là trọng tâm $\triangle BCD$ nên $\overrightarrow{GB} + \overrightarrow{GC} + \overrightarrow{GD} = \vec{0}$.
Suy ra $\overrightarrow{GA} + \overrightarrow{GB} + \overrightarrow{GC} + \overrightarrow{GD} = \overrightarrow{GA} \ne \vec{0}$ (vì $A \notin (BCD)$).
Do đó phát biểu sai là $\overrightarrow{GA} + \overrightarrow{GB} + \overrightarrow{GC} + \overrightarrow{GD} = \vec{0}$.`,
      },
      {
        id: 'v2_p1_q4',
        num: 4,
        stem: R`Cho hai vectơ $\vec{u}$ và $\vec{v}$ thỏa mãn $|\vec{u}| = 5$, $|\vec{v}| = 8$ và $(\vec{u}, \vec{v}) = 60^\circ$. Tính $\vec{u}\cdot\vec{v}$.`,
        options: {
          A: R`$\vec{u}\cdot\vec{v} = 20$`,
          B: R`$\vec{u}\cdot\vec{v} = 20\sqrt{3}$`,
          C: R`$\vec{u}\cdot\vec{v} = -20$`,
          D: R`$\vec{u}\cdot\vec{v} = 40$`,
        },
        answer: 'A',
        solution: R`$\vec{u}\cdot\vec{v} = |\vec{u}|\cdot|\vec{v}|\cdot\cos 60^\circ = 5 \cdot 8 \cdot \dfrac{1}{2} = 20$.`,
      },
      {
        id: 'v2_p1_q5',
        num: 5,
        stem: R`Hàm số nào dưới đây có đồ thị như trong hình bên?`,
        svgKey: 'v2_p1_q5',
        options: {
          A: R`$y = \dfrac{x^2 - 4x + 3}{x - 2}$`,
          B: R`$y = \dfrac{x^2 + 2x - 3}{x - 2}$`,
          C: R`$y = \dfrac{x^2 + 2x + 1}{x + 2}$`,
          D: R`$y = \dfrac{-x^2 - 4x + 3}{x - 2}$`,
        },
        answer: 'A',
        solution: R`Từ đồ thị ta thấy:
• Tiệm cận đứng $x = 2$.
• Đồ thị đi qua hai điểm $(1; 0)$ và $(3; 0)$, tức $x = 1, x = 3$ là nghiệm tử số.
• Tiệm cận xiên $y = x - 2$ đi qua $(0; -2)$ và $(2; 0)$, khớp hoàn toàn với hàm số $y = \dfrac{x^2 - 4x + 3}{x - 2}$.`,
      },
      {
        id: 'v2_p1_q6',
        num: 6,
        stem: R`Trong không gian $Oxyz$, cho hai vectơ $\vec{u} = (2; m - 2; 1)$, $\vec{v} = (-2; 1; -1)$. Với giá trị nào của $m$ thì hai vectơ $\vec{u}, \vec{v}$ cùng phương?`,
        options: {
          A: R`$m = 7$`,
          B: R`$m = 1$`,
          C: R`$m = 0$`,
          D: R`$m = -4$`,
        },
        answer: 'B',
        solution: R`Hai vectơ cùng phương khi $\dfrac{2}{-2} = \dfrac{m - 2}{1} = \dfrac{1}{-1} = -1$.
Suy ra $m - 2 = -1 \Leftrightarrow m = 1$.`,
      },
      {
        id: 'v2_p1_q7',
        num: 7,
        stem: R`Trong không gian $Oxyz$, cho tam giác $ABC$ biết $A(2; 0; 1)$, $B(-1; 3; 0)$, $C(8; 6; 2)$. Gọi $G$ là trọng tâm tam giác $ABC$. Độ dài vectơ $\overrightarrow{OG}$ bằng`,
        options: { A: R`$\sqrt{19}$`, B: '3', C: '9', D: '19' },
        answer: 'A',
        solution: R`Tọa độ trọng tâm $G = \left(\dfrac{2 - 1 + 8}{3};\ \dfrac{0 + 3 + 6}{3};\ \dfrac{1 + 0 + 2}{3}\right) = (3; 3; 1)$.
Độ dài $|\overrightarrow{OG}| = \sqrt{3^2 + 3^2 + 1^2} = \sqrt{19}$.`,
      },
      {
        id: 'v2_p1_q8',
        num: 8,
        stem: R`Trong không gian $Oxyz$, cho vectơ $\overrightarrow{OA} = \vec{i} - \vec{j} - 2\vec{k}$ và $A'$ là điểm đối xứng của $A$ qua mặt phẳng $(Oxy)$. Mệnh đề nào sau đây đúng?`,
        options: {
          A: R`$\overrightarrow{OA'} = -\vec{j} + 2\vec{k}$`,
          B: R`$\overrightarrow{OA'} = \vec{i} - \vec{j}$`,
          C: R`$\overrightarrow{OA'} = -\vec{i} - \vec{j} + 2\vec{k}$`,
          D: R`$\overrightarrow{OA'} = \vec{i} - \vec{j} + 2\vec{k}$`,
        },
        answer: 'D',
        solution: R`Ta có $A(1; -1; -2)$. Đối xứng qua $(Oxy)$ giữ nguyên $x, y$ và đổi dấu $z$, nên $A'(1; -1; 2)$.
Vậy $\overrightarrow{OA'} = \vec{i} - \vec{j} + 2\vec{k}$.`,
      },
      {
        id: 'v2_p1_q9',
        num: 9,
        stem: R`Giá trị lớn nhất của hàm số $y = \sqrt{-x^2 - 2x + 3}$ là`,
        options: { A: R`$\sqrt{2}$`, B: '3', C: '0', D: '2' },
        answer: 'D',
        solution: R`Ta có $-x^2 - 2x + 3 = 4 - (x + 1)^2 \le 4$ (tập xác định $[-3; 1]$).
Dấu bằng xảy ra tại $x = -1$.
Do đó $\max y = \sqrt{4} = 2$.`,
      },
      {
        id: 'v2_p1_q10',
        num: 10,
        stem: R`Giá trị lớn nhất của hàm số $y = \dfrac{3x + 2}{x + 1}$ trên $[0; 2]$ bằng`,
        options: {
          A: '2',
          B: R`$\dfrac{8}{3}$`,
          C: R`$\dfrac{10}{3}$`,
          D: '3',
        },
        answer: 'B',
        solution: R`Ta có $y' = \dfrac{3 \cdot 1 - 2 \cdot 1}{(x + 1)^2} = \dfrac{1}{(x + 1)^2} > 0$ trên $[0; 2]$.
Hàm số đồng biến trên $[0; 2]$ nên $\max\limits_{[0; 2]} y = y(2) = \dfrac{3 \cdot 2 + 2}{2 + 1} = \dfrac{8}{3}$.`,
      },
      {
        id: 'v2_p1_q11',
        num: 11,
        stem: R`Một công ty sản xuất một loại sản phẩm. Bộ phận tài chính của công ty đưa ra hàm giá bán là $p(x) = 400 - 2x$, trong đó $p(x)$ (triệu đồng) là giá bán của mỗi sản phẩm mà tại giá bán này có $x$ sản phẩm được bán ra. Tính doanh thu của công ty nếu bán ra $20$ sản phẩm.`,
        options: {
          A: '1440 (triệu đồng)',
          B: '7200 (triệu đồng)',
          C: '360 (triệu đồng)',
          D: '720 (triệu đồng)',
        },
        answer: 'B',
        solution: R`Doanh thu $R(x) = x \cdot p(x) = x(400 - 2x)$.
Với $x = 20$: $R(20) = 20 \cdot (400 - 40) = 20 \cdot 360 = 7200$ (triệu đồng).`,
      },
      {
        id: 'v2_p1_q12',
        num: 12,
        stem: R`Tiệm cận xiên của đồ thị hàm số $y = \dfrac{2x^2 + 3x - 1}{x + 2}$ có phương trình`,
        options: {
          A: R`$y = 2x - 1$`,
          B: R`$y = 2x + 1$`,
          C: R`$y = x + 11$`,
          D: R`$y = 2x$`,
        },
        answer: 'A',
        solution: R`Chia đa thức: $y = \dfrac{(x + 2)(2x - 1) + 1}{x + 2} = 2x - 1 + \dfrac{1}{x + 2}$.
Vậy tiệm cận xiên là $y = 2x - 1$.`,
      },
    ],
    part2: [
      {
        id: 'v2_p2_q1',
        num: 1,
        stem: R`Trong không gian $Oxyz$, cho tứ diện $ABCD$ có các đỉnh $A(1; 0; 2)$, $B(3; -2; 1)$, $C(-1; -1; 4)$ và $D$ là một điểm bất kì không thuộc mặt phẳng $(ABC)$. Xét tính đúng, sai của các mệnh đề sau:`,
        statements: [
          { key: 'a', text: R`Cho $P$ là điểm thỏa mãn $\overrightarrow{PC} = 3\overrightarrow{PB}$. Khi đó $\overrightarrow{DP} = \dfrac{3}{4}\overrightarrow{DB} - \dfrac{1}{4}\overrightarrow{DC}$.`, answer: false },
          { key: 'b', text: R`Tọa độ của vectơ $\vec{x} = 2\overrightarrow{AB} + \overrightarrow{AC}$ là $(4; -1; -3)$.`, answer: false },
          { key: 'c', text: R`$\overrightarrow{AB} + \overrightarrow{CD} = \overrightarrow{AD} + \overrightarrow{CB}$.`, answer: true },
          { key: 'd', text: R`Cho điểm $G$ di động trên mặt phẳng $(Oxy)$. Khi biểu thức $M = |\overrightarrow{GA} + 2\overrightarrow{GB} + 3\overrightarrow{GC}|$ đạt giá trị nhỏ nhất thì $\widehat{AGB}$ là góc tù.`, answer: false },
        ],
        solution: R`• **a) Sai:** Từ $\overrightarrow{PC} = 3\overrightarrow{PB} \Leftrightarrow \overrightarrow{DC} - \overrightarrow{DP} = 3(\overrightarrow{DB} - \overrightarrow{DP}) \Leftrightarrow 2\overrightarrow{DP} = 3\overrightarrow{DB} - \overrightarrow{DC} \Leftrightarrow \overrightarrow{DP} = \dfrac{3}{2}\overrightarrow{DB} - \dfrac{1}{2}\overrightarrow{DC}$.
• **b) Sai:** $\overrightarrow{AB} = (2; -2; -1)$, $\overrightarrow{AC} = (-2; -1; 2) \Rightarrow \vec{x} = (4 - 2;\ -4 - 1;\ -2 + 2) = (2; -5; 0)$.
• **c) Đúng:** $\overrightarrow{AB} + \overrightarrow{CD} = (\overrightarrow{AD} + \overrightarrow{DB}) + (\overrightarrow{CB} + \overrightarrow{BD}) = \overrightarrow{AD} + \overrightarrow{CB}$ (vì $\overrightarrow{DB} + \overrightarrow{BD} = \vec{0}$).
• **d) Sai:** Gọi $I$ thỏa $\overrightarrow{IA} + 2\overrightarrow{IB} + 3\overrightarrow{IC} = \vec{0}$, ta được $I = \dfrac{A + 2B + 3C}{6} = \left(\dfrac{2}{3}; -\dfrac{7}{6}; \dfrac{8}{3}\right)$.
$M = 6|\overrightarrow{GI}|$ nhỏ nhất khi $G$ là hình chiếu của $I$ lên $(Oxy)$, tức $G\left(\dfrac{2}{3}; -\dfrac{7}{6}; 0\right)$.
Ta có $\overrightarrow{GA} = \left(\dfrac{1}{3}; \dfrac{7}{6}; 2\right)$, $\overrightarrow{GB} = \left(\dfrac{7}{3}; -\dfrac{5}{6}; 1\right)$.
Tích vô hướng $\overrightarrow{GA}\cdot\overrightarrow{GB} = \dfrac{7}{9} - \dfrac{35}{36} + 2 = \dfrac{65}{36} > 0$, suy ra $\widehat{AGB}$ là góc **nhọn**.`,
      },
      {
        id: 'v2_p2_q2',
        num: 2,
        stem: R`Cho hàm số $y = \dfrac{2x^2 - 3x + 6}{x - 2}$.`,
        statements: [
          { key: 'a', text: R`Đạo hàm của hàm số đã cho là $y' = \dfrac{2x^2 - 8x}{(x - 2)^2}$.`, answer: true },
          {
            key: 'b',
            text: R`Bảng biến thiên của hàm số đã cho là:`,
            svgKey: 'v2_p2_q2_table',
            answer: false,
          },
          { key: 'c', text: R`Tiệm cận đứng và tiệm cận xiên của đồ thị hàm số lần lượt là $x = 2$, $y = 2x + 1$.`, answer: true },
          { key: 'd', text: R`Khoảng cách giữa hai điểm cực trị của đồ thị hàm số bằng $4\sqrt{17}$.`, answer: true },
        ],
        solution: R`• **a) Đúng:** $y = 2x + 1 + \dfrac{8}{x - 2} \Rightarrow y' = 2 - \dfrac{8}{(x - 2)^2} = \dfrac{2(x - 2)^2 - 8}{(x - 2)^2} = \dfrac{2x^2 - 8x}{(x - 2)^2}$.
• **b) Sai:** Dấu của $y' = \dfrac{2x(x - 4)}{(x - 2)^2}$ trên $(-\infty; 0)$ và $(4; +\infty)$ là **dương** (+), còn trên $(0; 2)$ và $(2; 4)$ là **âm** (-). Bảng biến thiên đã cho bị ngược dấu và ngược chiều biến thiên (giá trị cực đại thực tế là $y(0) = -3$, cực tiểu là $y(4) = 13$).
• **c) Đúng:** Từ $y = 2x + 1 + \dfrac{8}{x - 2}$, tiệm cận đứng là $x = 2$ và tiệm cận xiên là $y = 2x + 1$.
• **d) Đúng:** Hai điểm cực trị là $A(0; -3)$ và $B(4; 13)$.
$AB = \sqrt{4^2 + 16^2} = \sqrt{16 + 256} = \sqrt{272} = 4\sqrt{17}$.`,
      },
      {
        id: 'v2_p2_q3',
        num: 3,
        stem: R`Một nhà sản xuất trung bình bán được $1000$ ti vi mỗi tuần với giá $14\,000$ nghìn đồng/chiếc. Theo ước tính, cứ giảm giá bán $500$ nghìn đồng/chiếc thì số lượng ti vi bán ra tăng thêm khoảng $100$ chiếc mỗi tuần. Giả sử quan hệ giữa giá bán và số lượng bán được là tuyến tính. Gọi $x$ là số ti vi bán được mỗi tuần ($x \in \mathbb{N}^*$), với giá bán không âm.`,
        statements: [
          { key: 'a', text: R`Hàm cầu biểu diễn giá bán $p$ (triệu đồng) theo số lượng ti vi $x$ bán được mỗi tuần là $p(x) = 19 - 0,005x$.`, answer: true },
          { key: 'b', text: R`Để doanh thu mỗi tuần đạt mức lớn nhất, nhà sản xuất nên giảm giá bán $4,5$ triệu đồng cho mỗi chiếc ti vi.`, answer: true },
          { key: 'c', text: R`Doanh thu tối đa mỗi tuần mà nhà sản xuất có thể đạt được là $19\,000$ triệu đồng.`, answer: false },
          { key: 'd', text: R`Nếu hàm chi phí hàng tuần là $C(x) = 12\,000 - 3x$ (triệu đồng) thì nhà sản xuất nên đặt giá bán $8$ triệu đồng/chiếc để lợi nhuận thu được là lớn nhất.`, answer: true },
        ],
        solution: R`• **a) Đúng:** Khi giảm $0,5$ triệu đồng, $x$ tăng $100$ chiếc, nên hệ số góc $\dfrac{-0,5}{100} = -0,005$.
Với $x = 1000, p = 14 \Rightarrow p(x) - 14 = -0,005(x - 1000) \Rightarrow p(x) = 19 - 0,005x$.
• **b) Đúng:** Doanh thu $R(x) = x(19 - 0,005x) = -0,005x^2 + 19x$.
Đạt max tại $x = \dfrac{19}{2 \cdot 0,005} = 1900$, khi đó giá bán $p = 19 - 0,005(1900) = 9,5$ triệu đồng.
Số tiền cần giảm: $14 - 9,5 = 4,5$ triệu đồng/chiếc.
• **c) Sai:** Doanh thu tối đa là $R(1900) = 1900 \cdot 9,5 = 18\,050$ triệu đồng ($\ne 19\,000$).
• **d) Đúng:** Lợi nhuận $L(x) = R(x) - C(x) = -0,005x^2 + 22x - 12\,000$.
Đạt max tại $x = \dfrac{22}{2 \cdot 0,005} = 2200$, khi đó $p(2200) = 19 - 0,005(2200) = 8$ triệu đồng/chiếc.`,
      },
      {
        id: 'v2_p2_q4',
        num: 4,
        stem: R`Khảo sát thời gian đọc sách của học sinh lớp 12A tại thư viện trường A trong một tuần được thống kê ở bảng sau:`,
        table: {
          headers: ['Thời gian (giờ)', '[1;2)', '[2;3)', '[3;4)', '[4;5)', '[5;6)'],
          rows: [['Số học sinh', '3', '7', '10', '15', '2']],
        },
        statements: [
          { key: 'a', text: R`Cỡ mẫu $n = 37$.`, answer: true },
          { key: 'b', text: R`Tứ phân vị thứ hai của mẫu số liệu ghép nhóm trên thuộc nhóm $[3; 4)$.`, answer: true },
          { key: 'c', text: R`Khoảng biến thiên của mẫu số liệu ghép nhóm về thời gian đọc sách của học sinh là $5$ (giờ).`, answer: true },
          { key: 'd', text: R`Trong các học sinh khảo sát ở trên, có trên $50\%$ học sinh đọc sách hơn $4,52$ giờ trong một tuần.`, answer: false },
        ],
        solution: R`Tần số tích lũy: $3,\ 10,\ 20,\ 35,\ 37$.
• **a) Đúng:** $n = 3 + 7 + 10 + 15 + 2 = 37$.
• **b) Đúng:** Vị trí trung vị $\dfrac{n}{2} = 18,5 \in (10; 20]$, thuộc nhóm $[3; 4)$.
• **c) Đúng:** $R = 6 - 1 = 5$ (giờ).
• **d) Sai:** Trung vị $Q_2 = 3 + \dfrac{18,5 - 10}{10} \cdot 1 = 3,85$ giờ $< 4,52$ giờ.
Hơn nữa, số học sinh đọc từ $4$ giờ trở lên chỉ là $15 + 2 = 17$ người ($17/37 \approx 45,9\% < 50\%$).`,
      },
    ],
    part3: [
      {
        id: 'v2_p3_q1',
        num: 1,
        stem: R`Cho hàm số $y = \dfrac{x^2 + 6x + 15}{x}$. Đường tiệm cận xiên của đồ thị hàm số tạo với hai trục tọa độ một tam giác có diện tích bằng bao nhiêu?`,
        answer: '18',
        numeric: 18,
        tolerance: 0.01,
        unit: '',
        solution: R`Ta có $y = x + 6 + \dfrac{15}{x}$, nên tiệm cận xiên là đường thẳng $d: y = x + 6$.
Giao với $Ox$: $A(-6; 0)$; giao với $Oy$: $B(0; 6)$.
Diện tích tam giác $OAB$: $S = \dfrac{1}{2} \cdot OA \cdot OB = \dfrac{1}{2} \cdot 6 \cdot 6 = 18$.`,
      },
      {
        id: 'v2_p3_q2',
        num: 2,
        stem: R`Cho hàm số $y = \dfrac{ax + b}{x + c}$ có đồ thị như hình bên dưới, với $a, b, c \in \mathbb{Z}$. Tính giá trị của biểu thức $T = a + b + 2c$.`,
        svgKey: 'v2_p3_q2',
        answer: '-1',
        numeric: -1,
        tolerance: 0.01,
        unit: '',
        solution: R`Từ đồ thị ta đọc được:
• Tiệm cận đứng: $x = -c = 1 \Rightarrow c = -1$.
• Tiệm cận ngang: $y = a = -1$.
• Giao với trục $Oy$: $(0; \dfrac{b}{c}) = (0; -2) \Rightarrow b = -2c = 2$.
(Kiểm chứng giao với $Ox$: $y(2) = \dfrac{-2 + 2}{2 - 1} = 0$, đúng).
Vậy $T = a + b + 2c = (-1) + 2 + 2(-1) = -1$.`,
      },
      {
        id: 'v2_p3_q3',
        num: 3,
        stem: R`Khảo sát chi phí thuê nhà hằng tháng của một số giáo viên độc thân, trường X thu được số liệu dưới đây:`,
        table: {
          headers: ['Tiền thuê nhà (triệu đồng)', '[3;6)', '[6;9)', '[9;12)', '[12;15)', '[15;18)'],
          rows: [['Số giáo viên', '3', '7', '15', '14', '8']],
        },
        stemAfter: R`Tính độ lệch chuẩn chi phí thuê nhà hằng tháng của những giáo viên được khảo sát (không làm tròn kết quả các phép tính trung gian, chỉ làm tròn kết quả cuối cùng đến hàng phần trăm).`,
        answer: '3,36',
        numeric: 3.36,
        tolerance: 0.01,
        unit: 'triệu đồng',
        solution: R`Cỡ mẫu $n = 3 + 7 + 15 + 14 + 8 = 47$.
Giá trị đại diện: $4,5;\ 7,5;\ 10,5;\ 13,5;\ 16,5$.
• $\sum n_i c_i = 3(4,5) + 7(7,5) + 15(10,5) + 14(13,5) + 8(16,5) = 544,5 \Rightarrow \bar{x} = \dfrac{544,5}{47} \approx 11,5851$.
• $\sum n_i c_i^2 = 3(4,5^2) + 7(7,5^2) + 15(10,5^2) + 14(13,5^2) + 8(16,5^2) = 6837,75$.
• Phương sai: $s^2 = \dfrac{6837,75}{47} - \left(\dfrac{544,5}{47}\right)^2 = \dfrac{24894}{2209} \approx 11,2694$.
• Độ lệch chuẩn: $s = \sqrt{\dfrac{24894}{2209}} \approx 3,3570 \approx 3,36$.`,
      },
      {
        id: 'v2_p3_q4',
        num: 4,
        stem: R`Bác An muốn xây một chiếc bể bơi cho trẻ em trong mảnh vườn hình vuông $ABCD$ có diện tích $144\text{ m}^2$. Biết bể bơi có dạng hình hộp chữ nhật có hai đỉnh đối diện của đáy là $A$ và $E$, với $E$ thuộc đường chéo $BD$; các cạnh đáy bể song song với các cạnh mảnh vườn như hình vẽ. Độ sâu của bể bơi không đổi bằng $1,5\text{ m}$. Chi phí lát gạch cho nền bể là $1\,000\,000\text{ VNĐ/m}^2$ và chi phí lát gạch cho thành bể là $500\,000\text{ VNĐ/m}^2$. Hỏi khi diện tích đáy bể đạt giá trị lớn nhất thì chi phí phải bỏ ra để lát gạch cho nền và bốn thành bể bơi này là bao nhiêu triệu đồng?`,
        svgKey: 'v2_p3_q4',
        answer: '54',
        numeric: 54,
        tolerance: 0.01,
        unit: 'triệu đồng',
        solution: R`Cạnh mảnh vườn hình vuông là $AB = AD = \sqrt{144} = 12\text{ m}$.
Đặt $AM = x$ ($0 < x < 12$). Vì $E \in BD$ nên $\triangle BME$ vuông cân tại $M \Rightarrow ME = MB = 12 - x$.
Diện tích đáy bể: $S_{\text{đáy}} = x(12 - x) \le \left(\dfrac{x + 12 - x}{2}\right)^2 = 36\text{ m}^2$, đạt max khi $x = 6\text{ m}$ (đáy là hình vuông cạnh $6\text{ m}$).
• Diện tích nền: $S_{\text{đáy}} = 36\text{ m}^2 \Rightarrow$ chi phí $36 \cdot 1 = 36$ triệu đồng.
• Diện tích $4$ thành bể: $S_{\text{xq}} = 4 \cdot 6 \cdot 1,5 = 36\text{ m}^2 \Rightarrow$ chi phí $36 \cdot 0,5 = 18$ triệu đồng.
• Tổng chi phí: $36 + 18 = 54$ (triệu đồng).`,
      },
      {
        id: 'v2_p3_q5',
        num: 5,
        stem: R`Chi phí trung bình (tính bằng nghìn đồng) để công ty A sản xuất ra một đơn vị sản phẩm được cho bởi công thức $C(x) = 8,3x + 250 + \dfrac{400}{x}$. Hàm tổng doanh thu đạt được khi bán được $x$ sản phẩm là $R(x) = 1000x - 2x^2$ (nghìn đồng, với $0 < x < 500$, $x \in \mathbb{N}^*$). Giả sử số sản phẩm sản xuất bằng số sản phẩm bán được. Hỏi nếu chính phủ đánh thuế $15\%$ trên doanh thu thì công ty cần bán bao nhiêu sản phẩm để lợi nhuận đạt giá trị lớn nhất?`,
        answer: '30',
        numeric: 30,
        tolerance: 0.01,
        unit: 'sản phẩm',
        solution: R`• Tổng chi phí: $T(x) = x \cdot C(x) = 8,3x^2 + 250x + 400$.
• Doanh thu sau khi nộp thuế $15\%$: $0,85 \cdot R(x) = 0,85(1000x - 2x^2) = 850x - 1,7x^2$.
• Lợi nhuận:
$P(x) = (850x - 1,7x^2) - (8,3x^2 + 250x + 400) = -10x^2 + 600x - 400$.
Hàm bậc hai đạt giá trị lớn nhất tại $x = -\dfrac{600}{2(-10)} = 30$ (sản phẩm).`,
      },
      {
        id: 'v2_p3_q6',
        num: 6,
        stem: R`Trong một khu công viên giải trí, người ta chọn một hệ trục tọa độ $Oxyz$ (đơn vị trên mỗi trục là mét) với gốc $O$ đặt tại đài quan sát trung tâm, mặt phẳng $(Oxy)$ trùng với mặt đất và trục $Oz$ hướng thẳng đứng lên trên. Một sợi cáp thẳng được căng nối giữa hai trụ đỡ có đỉnh đặt tại vị trí $B(-1; -1; 4)$ và $C(1; 3; 6)$. Từ một trạm điều khiển đặt tại vị trí $A(1; 0; 2)$, kỹ sư cần kéo một đường dây tín hiệu thẳng đến gắn vào điểm $H(a; b; c)$ trên đoạn cáp $BC$ sao cho độ dài dây tín hiệu là ngắn nhất. Tính giá trị của $b - c$ (kết quả làm tròn đến hàng phần mười).`,
        answer: '-4,7',
        numeric: -4.7,
        tolerance: 0.05,
        unit: '',
        solution: R`Ta có $\overrightarrow{BC} = (2; 4; 2)$, suy ra điểm $H$ trên đường thẳng $BC$ có dạng $H(-1 + 2t;\ -1 + 4t;\ 4 + 2t)$ với $0 \le t \le 1$.
Vectơ $\overrightarrow{AH} = (-2 + 2t;\ -1 + 4t;\ 2 + 2t)$.
Độ dài $AH$ ngắn nhất khi $\overrightarrow{AH} \perp \overrightarrow{BC}$:
$2(-2 + 2t) + 4(-1 + 4t) + 2(2 + 2t) = 0 \Leftrightarrow 24t - 4 = 0 \Leftrightarrow t = \dfrac{1}{6} \in [0; 1]$.
Tọa độ $H\left(-\dfrac{2}{3};\ -\dfrac{1}{3};\ \dfrac{13}{3}\right)$.
Vậy $b - c = -\dfrac{1}{3} - \dfrac{13}{3} = -\dfrac{14}{3} \approx -4,67 \approx -4,7$.`,
      },
    ],
  };
})();
