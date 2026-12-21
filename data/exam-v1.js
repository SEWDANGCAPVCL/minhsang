/* Đề V1 - Đề ôn tập cuối học kỳ I môn Toán lớp 12 (2026-2027) */
(function () {
  const R = String.raw;

  window.EXAM_V1 = {
    id: 'v1',
    code: 'ĐỀ V1',
    title: 'Đề ôn tập cuối học kỳ I',
    subtitle: 'Năm học 2026–2027 • Môn: Toán lớp 12',
    durationMinutes: 90,
    totalPoints: 10,
    description: 'Đầy đủ 3 phần theo cấu trúc mới Bộ GD&ĐT: hàm số, tiệm cận, mẫu số liệu ghép nhóm và hình học tọa độ Oxyz.',
    part1: [
      {
        id: 'v1_p1_q1',
        num: 1,
        stem: R`Cho hàm số $y = \dfrac{ax + b}{cx - 1}$ có đồ thị như hình vẽ bên dưới. Trong các hệ số $a, b, c$ có bao nhiêu số dương?`,
        svgKey: 'v1_p1_q1',
        options: { A: '2', B: '0', C: '1', D: '3' },
        answer: 'A',
        solution: R`Từ đồ thị ta thấy:
• Tiệm cận đứng: $x = \dfrac{1}{c} = 1 \Rightarrow c = 1 > 0$.
• Tiệm cận ngang: $y = \dfrac{a}{c} = -1 \Rightarrow a = -c = -1 < 0$.
• Giao điểm với trục $Oy$: $(0; -b) = (0; -2) \Rightarrow b = 2 > 0$.
Vậy trong 3 hệ số $a, b, c$ có $2$ số dương ($b$ và $c$).`,
      },
      {
        id: 'v1_p1_q2',
        num: 2,
        stem: R`Hàm số $y = -x^3 + 3x^2$ đồng biến trên khoảng nào dưới đây?`,
        options: {
          A: R`$(0; 2)$`,
          B: R`$(-\infty; 0)$`,
          C: R`$(2; +\infty)$`,
          D: R`$(0; 4)$`,
        },
        answer: 'A',
        solution: R`Ta có $y' = -3x^2 + 6x = -3x(x - 2)$.
Cho $y' > 0 \Leftrightarrow -3x(x - 2) > 0 \Leftrightarrow 0 < x < 2$.
Vậy hàm số đồng biến trên khoảng $(0; 2)$.`,
      },
      {
        id: 'v1_p1_q3',
        num: 3,
        stem: R`Cho hàm số $f(x)$ liên tục trên đoạn $[-2; 2]$ có đồ thị như hình vẽ. Giá trị nhỏ nhất của hàm số trên đoạn $[-2; 2]$ là`,
        svgKey: 'v1_p1_q3',
        options: { A: '1', B: '2', C: '-1', D: '3' },
        answer: 'C',
        solution: R`Quan sát đồ thị trên đoạn $[-2; 2]$, điểm thấp nhất của đồ thị có tọa độ $(1; -1)$.
Vậy $\min\limits_{[-2; 2]} f(x) = f(1) = -1$.`,
      },
      {
        id: 'v1_p1_q4',
        num: 4,
        stem: R`Đồ thị hàm số $y = \dfrac{1 + 2x}{x - 1}$ có đường tiệm cận ngang là`,
        options: {
          A: R`$x = 1$`,
          B: R`$y = 2$`,
          C: R`$x = 2$`,
          D: R`$y = 1$`,
        },
        answer: 'B',
        solution: R`Ta có $\lim\limits_{x \to \pm\infty} \dfrac{1 + 2x}{x - 1} = 2$.
Vậy đường tiệm cận ngang của đồ thị hàm số là $y = 2$.`,
      },
      {
        id: 'v1_p1_q5',
        num: 5,
        stem: R`Khảo sát chiều cao (đơn vị cm) của học sinh lớp 12A, ta thu được kết quả như sau:`,
        table: {
          headers: ['Kết quả đo (cm)', '[150;155)', '[155;160)', '[160;165)', '[165;170)', '[170;175)'],
          rows: [['Số học sinh', '6', '10', '14', '5', '5']],
        },
        stemAfter: R`Độ lệch chuẩn của mẫu số liệu ghép nhóm trên thuộc khoảng nào sau đây?`,
        options: {
          A: R`$(5,5; 6)$`,
          B: R`$(6; 6,5)$`,
          C: R`$(6,5; 7)$`,
          D: R`$(7; 7,5)$`,
        },
        answer: 'B',
        solution: R`Cỡ mẫu $n = 6 + 10 + 14 + 5 + 5 = 40$.
Giá trị đại diện các nhóm lần lượt là: $152,5;\ 157,5;\ 162,5;\ 167,5;\ 172,5$.
• Số trung bình:
$\bar{x} = \dfrac{6 \cdot 152,5 + 10 \cdot 157,5 + 14 \cdot 162,5 + 5 \cdot 167,5 + 5 \cdot 172,5}{40} = \dfrac{6465}{40} = 161,625$.
• Phương sai: $s^2 = \dfrac{1}{40}\sum n_i c_i^2 - \bar{x}^2 = 26158,75 - 161,625^2 = 36,109375$.
• Độ lệch chuẩn: $s = \sqrt{36,109375} \approx 6,01 \in (6; 6,5)$.`,
      },
      {
        id: 'v1_p1_q6',
        num: 6,
        stem: R`Trong không gian $Oxyz$, cho vectơ $\overrightarrow{OM} = 2\vec{j} - 3\vec{i} - \vec{k}$. Tìm tọa độ điểm đối xứng của $M$ qua mặt phẳng $(Oxy)$.`,
        options: {
          A: R`$(-3; 2; 1)$`,
          B: R`$(3; -2; -1)$`,
          C: R`$(2; -3; 1)$`,
          D: R`$(-2; 3; -1)$`,
        },
        answer: 'A',
        solution: R`Ta có $\overrightarrow{OM} = -3\vec{i} + 2\vec{j} - \vec{k} \Rightarrow M(-3; 2; -1)$.
Điểm đối xứng của $M(x; y; z)$ qua mặt phẳng $(Oxy)$ có tọa độ $(x; y; -z)$, tức là $(-3; 2; 1)$.`,
      },
      {
        id: 'v1_p1_q7',
        num: 7,
        stem: R`Đường cong trong hình bên là đồ thị của hàm số nào sau đây?`,
        svgKey: 'v1_p1_q7',
        options: {
          A: R`$y = x^3 - 3x + 1$`,
          B: R`$y = -x^3 + 3x^2 + 1$`,
          C: R`$y = x^3 - 3x - 4$`,
          D: R`$y = x^3 - 3x^2 - 1$`,
        },
        answer: 'A',
        solution: R`Đồ thị là hàm bậc ba có hệ số $a > 0$ (nhánh phải đi lên) và đi qua điểm $(0; 1)$ nên hệ số tự do bằng $1$.
Kiểm tra hàm $y = x^3 - 3x + 1$: $y' = 3x^2 - 3 = 0 \Leftrightarrow x = \pm 1$; cực đại tại $(-1; 3)$ và cực tiểu tại $(1; -1)$, khớp đồ thị.`,
      },
      {
        id: 'v1_p1_q8',
        num: 8,
        stem: R`Khi gắn hệ tọa độ $Oxyz$ (đơn vị trên mỗi trục tính theo kilômét) vào một sân bay, mặt phẳng $(Oxy)$ trùng với mặt sân bay. Một máy bay bay theo đường thẳng từ vị trí $A(3; 7; 5)$ đến vị trí $B(10; 8; 3)$ và tiếp tục bay thẳng với vận tốc và hướng không đổi để hạ cánh tại vị trí $M(a; b; 0)$. Tính $S = b - a$.`,
        options: {
          A: R`$S = 11$`,
          B: R`$S = -\dfrac{8}{5}$`,
          C: R`$S = -11$`,
          D: R`$S = \dfrac{8}{5}$`,
        },
        answer: 'C',
        solution: R`Ta có $\overrightarrow{AB} = (7; 1; -2)$.
Vì $M$ nằm trên đường thẳng $AB$ nên $\overrightarrow{AM} = t\overrightarrow{AB} = (7t; t; -2t)$, suy ra $M(3 + 7t;\ 7 + t;\ 5 - 2t)$.
Do $M \in (Oxy)$ nên $5 - 2t = 0 \Rightarrow t = \dfrac{5}{2} = 2,5$.
Vậy $a = 3 + 7 \cdot 2,5 = 20,5$ và $b = 7 + 2,5 = 9,5$.
Suy ra $S = b - a = 9,5 - 20,5 = -11$.`,
      },
      {
        id: 'v1_p1_q9',
        num: 9,
        stem: R`Cho $\vec{u} = (-1; 1; 0)$, $\vec{v} = (0; -1; 0)$. Góc giữa hai vectơ $\vec{u}$ và $\vec{v}$ là`,
        options: { A: R`$120^\circ$`, B: R`$135^\circ$`, C: R`$60^\circ$`, D: R`$45^\circ$` },
        answer: 'B',
        solution: R`Ta có $\cos(\vec{u}, \vec{v}) = \dfrac{\vec{u}\cdot\vec{v}}{|\vec{u}|\cdot|\vec{v}|} = \dfrac{(-1)\cdot 0 + 1\cdot(-1) + 0\cdot 0}{\sqrt{2}\cdot 1} = -\dfrac{1}{\sqrt{2}}$.
Suy ra $(\vec{u}, \vec{v}) = 135^\circ$.`,
      },
      {
        id: 'v1_p1_q10',
        num: 10,
        stem: R`Tiệm cận xiên của đồ thị hàm số $y = \dfrac{x^2 + 3x + 5}{x + 2}$ là`,
        options: {
          A: R`$y = x + 3$`,
          B: R`$y = x + 1$`,
          C: R`$y = x + 2$`,
          D: R`$y = x$`,
        },
        answer: 'B',
        solution: R`Chia đa thức: $y = \dfrac{(x + 2)(x + 1) + 3}{x + 2} = x + 1 + \dfrac{3}{x + 2}$.
Vì $\lim\limits_{x \to \pm\infty} [y - (x + 1)] = \lim\limits_{x \to \pm\infty} \dfrac{3}{x + 2} = 0$, nên tiệm cận xiên là $y = x + 1$.`,
      },
      {
        id: 'v1_p1_q11',
        num: 11,
        stem: R`Cho hình hộp $ABCD.A'B'C'D'$. Gọi $M$ là trung điểm của đoạn thẳng $CC'$. Đẳng thức nào sau đây là đúng?`,
        svgKey: 'v1_p1_q11',
        options: {
          A: R`$\overrightarrow{AM} = \overrightarrow{AB} + \overrightarrow{AD} + \overrightarrow{AA'}$`,
          B: R`$\overrightarrow{AM} = \dfrac{1}{2}\overrightarrow{AB} + \overrightarrow{AD} + \overrightarrow{AA'}$`,
          C: R`$\overrightarrow{AM} = \overrightarrow{AB} + \dfrac{1}{2}\overrightarrow{AD} + \dfrac{1}{2}\overrightarrow{AA'}$`,
          D: R`$\overrightarrow{AM} = \overrightarrow{AB} + \overrightarrow{AD} + \dfrac{1}{2}\overrightarrow{AA'}$`,
        },
        answer: 'D',
        solution: R`Theo quy tắc hình bình hành và quy tắc ba điểm:
$\overrightarrow{AM} = \overrightarrow{AC} + \overrightarrow{CM} = (\overrightarrow{AB} + \overrightarrow{AD}) + \dfrac{1}{2}\overrightarrow{CC'} = \overrightarrow{AB} + \overrightarrow{AD} + \dfrac{1}{2}\overrightarrow{AA'}$.`,
      },
      {
        id: 'v1_p1_q12',
        num: 12,
        stem: R`Cho tứ diện đều $ABCD$ cạnh bằng $6$. Tính $\overrightarrow{AB}\cdot\overrightarrow{CD}$.`,
        options: {
          A: R`$18$`,
          B: R`$-36$`,
          C: R`$-18$`,
          D: R`$0$`,
        },
        answer: 'D',
        solution: R`Trong tứ diện đều, các cặp cạnh đối luôn vuông góc với nhau: $AB \perp CD$.
Do đó $\overrightarrow{AB}\cdot\overrightarrow{CD} = 0$.
(Có thể kiểm chứng: $\overrightarrow{AB}\cdot(\overrightarrow{AD}-\overrightarrow{AC}) = 6\cdot 6\cos 60^\circ - 6\cdot 6\cos 60^\circ = 0$).`,
      },
    ],
    part2: [
      {
        id: 'v1_p2_q1',
        num: 1,
        stem: R`Trong không gian $Oxyz$, cho các điểm $A(3; -2; 1)$, $B(1; 3; -1)$ và $C(0; 2; 5)$. Xét tính đúng sai của các mệnh đề sau:`,
        statements: [
          { key: 'a', text: R`Điểm $M$ thuộc trục hoành sao cho tam giác $ABM$ vuông tại $A$ thì điểm $M$ có hoành độ lớn hơn $6$.`, answer: true },
          { key: 'b', text: R`$\overrightarrow{AB}\cdot\overrightarrow{AC} = 18$.`, answer: true },
          { key: 'c', text: R`Tứ giác $ABCD$ là hình bình hành thì $D(2; -3; 3)$.`, answer: false },
          { key: 'd', text: R`Điểm $N$ thuộc trục tung sao cho $NA^2 + 2NB^2 - 5NC^2$ đạt giá trị lớn nhất thì $N$ có tọa độ là $N(0; 3; 0)$.`, answer: true },
        ],
        solution: R`• **a) Đúng:** Gọi $M(m; 0; 0) \in Ox$. $\overrightarrow{AB} = (-2; 5; -2)$, $\overrightarrow{AM} = (m - 3; 2; -1)$.
$\triangle ABM$ vuông tại $A \Leftrightarrow \overrightarrow{AB}\cdot\overrightarrow{AM} = 0 \Leftrightarrow -2(m - 3) + 10 + 2 = 0 \Leftrightarrow m = 9 > 6$.
• **b) Đúng:** $\overrightarrow{AC} = (-3; 4; 4) \Rightarrow \overrightarrow{AB}\cdot\overrightarrow{AC} = (-2)(-3) + 5\cdot 4 + (-2)\cdot 4 = 6 + 20 - 8 = 18$.
• **c) Sai:** $ABCD$ là hình bình hành $\Leftrightarrow \overrightarrow{AD} = \overrightarrow{BC} = (-1; -1; 6) \Rightarrow D = A + (-1; -1; 6) = (2; -3; 7) \ne (2; -3; 3)$.
• **d) Đúng:** Gọi $N(0; y; 0) \in Oy$. Ta có:
$P = NA^2 + 2NB^2 - 5NC^2 = (1+2-5)y^2 - 2[(-2) + 2(3) - 5(2)]y + \text{hằng số}$
$= -2y^2 + 12y + \text{hằng số} = -2(y - 3)^2 + \text{hằng số}$.
Do đó $P$ lớn nhất khi $y = 3$, tức $N(0; 3; 0)$.`,
      },
      {
        id: 'v1_p2_q2',
        num: 2,
        stem: R`Cho hàm số $y = \dfrac{x^2 - 3x + 5}{x + 1}$ có đồ thị $(C)$.`,
        statements: [
          { key: 'a', text: R`Đường thẳng đi qua điểm cực đại và điểm cực tiểu của đồ thị hàm số là $y = 2x + 3$.`, answer: false },
          { key: 'b', text: R`Đồ thị $(C)$ có tiệm cận ngang là đường thẳng $x = -1$.`, answer: false },
          { key: 'c', text: R`Đường thẳng $y = x + 1$ là tiệm cận xiên của đồ thị $(C)$.`, answer: false },
          { key: 'd', text: R`Hàm số nghịch biến trên khoảng $(-4; -1)$ và $(-1; 2)$.`, answer: true },
        ],
        solution: R`• **a) Sai:** Đường thẳng đi qua hai điểm cực trị của hàm $y = \dfrac{u(x)}{v(x)}$ là $y = \dfrac{u'(x)}{v'(x)} = \dfrac{2x - 3}{1} = 2x - 3$ (không phải $2x + 3$).
• **b) Sai:** Đường thẳng $x = -1$ là tiệm cận **đứng**; đồ thị không có tiệm cận ngang.
• **c) Sai:** Chia đa thức: $y = x - 4 + \dfrac{9}{x + 1}$, nên tiệm cận xiên là $y = x - 4$.
• **d) Đúng:** $y' = 1 - \dfrac{9}{(x + 1)^2} = \dfrac{(x - 2)(x + 4)}{(x + 1)^2}$.
Ta có $y' < 0$ với mọi $x \in (-4; -1)$ và $x \in (-1; 2)$, nên hàm số nghịch biến trên từng khoảng $(-4; -1)$ và $(-1; 2)$.`,
      },
      {
        id: 'v1_p2_q3',
        num: 3,
        stem: R`Thời gian (phút) truy cập Internet mỗi buổi tối của một số học sinh được cho ở bảng sau:`,
        table: {
          headers: ['Thời gian (phút)', '[9,5;12,5)', '[12,5;15,5)', '[15,5;18,5)', '[18,5;21,5)', '[21,5;24,5)'],
          rows: [['Số học sinh', '4', '12', '14', '23', '3']],
        },
        statements: [
          { key: 'a', text: R`Khoảng biến thiên của mẫu số liệu là $15$.`, answer: true },
          { key: 'b', text: R`Nhóm chứa tứ phân vị thứ ba là $[15,5; 18,5)$.`, answer: false },
          { key: 'c', text: R`Tứ phân vị thứ nhất là $Q_1 = 15$.`, answer: true },
          { key: 'd', text: R`Khoảng tứ phân vị của mẫu số liệu ghép nhóm bé hơn $6$.`, answer: true },
        ],
        solution: R`Cỡ mẫu $n = 4 + 12 + 14 + 23 + 3 = 56$. Tần số tích lũy: $4,\ 16,\ 30,\ 53,\ 56$.
• **a) Đúng:** $R = 24,5 - 9,5 = 15$.
• **b) Sai:** Vị trí $Q_3$ là $\dfrac{3n}{4} = 42 \in (30; 53]$, nên nhóm chứa $Q_3$ là $[18,5; 21,5)$.
• **c) Đúng:** Vị trí $Q_1$ là $\dfrac{n}{4} = 14 \in (4; 16]$, thuộc nhóm $[12,5; 15,5)$:
$Q_1 = 12,5 + \dfrac{14 - 4}{12} \cdot 3 = 12,5 + 2,5 = 15$.
• **d) Đúng:** $Q_3 = 18,5 + \dfrac{42 - 30}{23} \cdot 3 = 18,5 + \dfrac{36}{23} \approx 20,07$.
Suy ra $\Delta_Q = Q_3 - Q_1 \approx 20,07 - 15 = 5,07 < 6$.`,
      },
      {
        id: 'v1_p2_q4',
        num: 4,
        stem: R`Khi loại thuốc A được tiêm vào bệnh nhân, nồng độ thuốc trong máu (mg/l) sau $x$ phút (kể từ khi bắt đầu tiêm) được mô hình hóa bởi công thức $N(x) = \dfrac{Cx}{x^2 + 2}$, $x > 0$. Biết rằng sau $1$ phút thì nồng độ thuốc trong máu là $6$ mg/l.`,
        statements: [
          { key: 'a', text: R`Giá trị của $C = 18$.`, answer: true },
          { key: 'b', text: R`Sau $4$ phút thì nồng độ thuốc trong máu là $9$ mg/l.`, answer: false },
          { key: 'c', text: R`Tại một thời điểm nào đó, nồng độ thuốc trong máu sẽ đạt $7$ mg/l.`, answer: false },
          { key: 'd', text: R`Trong $2$ phút đầu tiên nồng độ thuốc trong máu tăng dần.`, answer: false },
        ],
        solution: R`• **a) Đúng:** $N(1) = \dfrac{C}{1 + 2} = 6 \Rightarrow C = 18$.
• **b) Sai:** $N(4) = \dfrac{18 \cdot 4}{16 + 2} = \dfrac{72}{18} = 4$ mg/l ($\ne 9$).
• **c) Sai:** $N'(x) = \dfrac{18(2 - x^2)}{(x^2 + 2)^2} = 0 \Leftrightarrow x = \sqrt{2}$ (vì $x > 0$).
Giá trị lớn nhất $N(\sqrt{2}) = \dfrac{18\sqrt{2}}{4} = \dfrac{9\sqrt{2}}{2} \approx 6,36 < 7$, nên không bao giờ đạt $7$ mg/l.
• **d) Sai:** Hàm số chỉ tăng trên $(0; \sqrt{2}) \approx (0; 1,41)$ rồi giảm trên $(\sqrt{2}; 2)$.`,
      },
    ],
    part3: [
      {
        id: 'v1_p3_q1',
        num: 1,
        stem: R`Đồ thị hàm số $y = f(x) = x^3 - 3x^2 - 9x + 1$ có hai điểm cực trị là $A, B$. Tìm khoảng cách giữa hai điểm $A$ và $B$ (kết quả làm tròn đến hàng phần mười).`,
        answer: '32,2',
        numeric: 32.2,
        tolerance: 0.05,
        unit: '',
        solution: R`Ta có $y' = 3x^2 - 6x - 9 = 0 \Leftrightarrow x = -1$ hoặc $x = 3$.
• $x = -1 \Rightarrow y = 6 \Rightarrow A(-1; 6)$.
• $x = 3 \Rightarrow y = -26 \Rightarrow B(3; -26)$.
Khoảng cách $AB = \sqrt{(3 + 1)^2 + (-26 - 6)^2} = \sqrt{16 + 1024} = \sqrt{1040} \approx 32,25 \approx 32,2$.`,
      },
      {
        id: 'v1_p3_q2',
        num: 2,
        stem: R`Trong không gian với hệ trục tọa độ $Oxyz$ cho trước (đơn vị đo là kilômét), ra đa phát hiện một chiếc máy bay di chuyển với vận tốc và hướng không đổi từ $A(800; 500; 7)$ đến điểm $B(940; 550; 9)$ trong $10$ phút. Nếu máy bay tiếp tục giữ nguyên vận tốc và hướng bay thì tọa độ của máy bay sau $5$ phút tiếp theo là $C(x; y; z)$. Tính $x + y + z$.`,
        answer: '1595',
        numeric: 1595,
        tolerance: 0.01,
        unit: '',
        solution: R`Trong $10$ phút, vectơ dịch chuyển là $\overrightarrow{AB} = (140; 50; 2)$.
Trong $5$ phút tiếp theo (nửa thời gian, giữ nguyên vận tốc và hướng), $\overrightarrow{BC} = \dfrac{1}{2}\overrightarrow{AB} = (70; 25; 1)$.
Suy ra $C = (940 + 70;\ 550 + 25;\ 9 + 1) = (1010; 575; 10)$.
Vậy $x + y + z = 1010 + 575 + 10 = 1595$.`,
      },
      {
        id: 'v1_p3_q3',
        num: 3,
        stem: R`Trong đợt khám sức khỏe định kỳ đầu năm học tại một trường mầm non, nhân viên y tế đã đo chiều cao (đơn vị: cm) của $30$ bé lớp Mầm và thu được biểu đồ số liệu ghép nhóm như sau:`,
        svgKey: 'v1_p3_q3',
        stemAfter: R`Nhà trường muốn lập danh sách $25\%$ số trẻ có chiều cao thấp nhất lớp để tư vấn chế độ dinh dưỡng bổ sung cho phụ huynh. Hãy tìm tứ phân vị thứ nhất $Q_1$ của mẫu số liệu ghép nhóm trên để xác định ngưỡng chiều cao này (làm tròn kết quả đến hàng phần mười).`,
        answer: '96,6',
        numeric: 96.6,
        tolerance: 0.05,
        unit: 'cm',
        solution: R`Đọc tần số từ biểu đồ: $[85;90): 1,\ [90;95): 4,\ [95;100): 8,\ [100;105): 12,\ [105;110): 3,\ [110;115): 2$.
Cỡ mẫu $n = 30$, suy ra $\dfrac{n}{4} = 7,5$.
Tần số tích lũy đến hết nhóm $[90;95)$ là $1 + 4 = 5$, đến hết nhóm $[95;100)$ là $5 + 8 = 13$.
Vậy nhóm chứa $Q_1$ là $[95; 100)$:
$Q_1 = 95 + \dfrac{7,5 - 5}{8} \cdot 5 = 95 + 1,5625 = 96,5625 \approx 96,6$ (cm).`,
      },
      {
        id: 'v1_p3_q4',
        num: 4,
        stem: R`Khu chung cư có $100$ căn hộ; giá thuê $8$ triệu đồng/tháng thì cho thuê hết; cứ tăng giá $100$ nghìn đồng/tháng thì có thêm $1$ căn bỏ trống. Chi phí vận hành cố định $50$ triệu đồng/tháng. Tìm giá thuê (triệu đồng/tháng) để tổng lợi nhuận mỗi tháng lớn nhất, với giá thuê được tăng theo từng mức $100$ nghìn đồng/tháng.`,
        answer: '9',
        numeric: 9,
        tolerance: 0.01,
        unit: 'triệu đồng',
        solution: R`Gọi $x$ ($x \in \mathbb{N}, 0 \le x \le 100$) là số lần tăng giá thêm $0,1$ triệu đồng/tháng.
• Giá thuê mỗi căn: $8 + 0,1x$ (triệu đồng).
• Số căn cho thuê được: $100 - x$ (căn).
• Lợi nhuận hàng tháng:
$L(x) = (8 + 0,1x)(100 - x) - 50 = -0,1x^2 + 2x + 750$.
Hàm bậc hai đạt giá trị lớn nhất tại $x = -\dfrac{b}{2a} = -\dfrac{2}{2(-0,1)} = 10$.
Vậy giá thuê tối ưu là $8 + 0,1 \cdot 10 = 9$ (triệu đồng/tháng).`,
      },
      {
        id: 'v1_p3_q5',
        num: 5,
        stem: R`Một nhân viên cứu hộ đang ở bờ sông bên này, cần tiếp cận một người bị nạn nằm ngay sát mép bờ sông bên kia. Xem đoạn sông này thẳng, hai bờ song song, rộng $100\text{ m}$ và nước chảy không đáng kể; vận tốc bơi của nhân viên cứu hộ bằng một phần ba vận tốc chạy bộ trên bờ. Biết vị trí người bị nạn cách nhân viên cứu hộ $1\text{ km}$ theo đường chim bay. Giả sử nhân viên cứu hộ có thể kết hợp chạy dọc bờ sông và bơi thẳng qua sông. Hỏi người này phải bơi bao nhiêu mét để đến nơi nhanh nhất (làm tròn kết quả đến hàng đơn vị)?`,
        svgKey: 'v1_p3_q5',
        answer: '106',
        numeric: 106,
        tolerance: 0.5,
        unit: 'm',
        solution: R`Khoảng cách dọc bờ sông giữa hình chiếu của $B$ và $A$ là $L = \sqrt{1000^2 - 100^2} = \sqrt{990000} \approx 994,99\text{ m}$.
Gọi $x$ ($0 \le x \le L$) là quãng đường chạy trên bờ, thì quãng đường bơi là $\sqrt{100^2 + (L - x)^2}$.
Đặt $t = L - x$ là đoạn còn lại dọc bờ, vận tốc chạy là $3v$, vận tốc bơi là $v$.
Thời gian đến nơi: $T(t) = \dfrac{L - t}{3v} + \dfrac{\sqrt{100^2 + t^2}}{v}$.
Đạo hàm: $T'(t) = -\dfrac{1}{3v} + \dfrac{t}{v\sqrt{100^2 + t^2}} = 0 \Leftrightarrow 3t = \sqrt{100^2 + t^2} \Leftrightarrow 8t^2 = 100^2 \Leftrightarrow t = \dfrac{100}{2\sqrt{2}} = 25\sqrt{2}\text{ m}$.
Quãng đường bơi ngắn nhất (để nhanh nhất) là:
$d = \sqrt{100^2 + t^2} = 3t = 75\sqrt{2} \approx 106,07 \approx 106\text{ m}$.`,
      },
      {
        id: 'v1_p3_q6',
        num: 6,
        stem: R`Một căn phòng hình hộp chữ nhật với hệ trục $Oxyz$ được thiết lập như hình vẽ, đơn vị đo trong không gian $Oxyz$ là mét. Mặt sàn nằm trong mặt phẳng $(Oxy)$, hai mặt tường là $(Oxz)$ và $(Oyz)$; căn phòng nằm về phía các tọa độ không âm. Trong phòng có hai cây thông Noel. Cây thông bên trái đặt cách mặt tường $(Oxz)$ $0,5\text{ m}$, cách mặt tường $(Oyz)$ $3\text{ m}$ và cao $2\text{ m}$. Cây thông bên phải đặt cách mặt tường $(Oxz)$ $1,5\text{ m}$, cách mặt tường $(Oyz)$ $0,3\text{ m}$ và cao $2,5\text{ m}$. Trên đỉnh hai cây thông có treo hai ngôi sao trang trí $A$ và $B$. Từ $A, B$ người ta nối hai dây đèn LED trang trí đến cùng một điểm trên mặt sàn để tạo thành một chữ V. Giả sử hai cây thông thẳng đứng và dây LED được kéo thẳng. Tổng độ dài dây LED ngắn nhất cần sử dụng là bao nhiêu mét (kết quả làm tròn đến hàng phần trăm)?`,
        svgKey: 'v1_p3_q6',
        answer: '5,34',
        numeric: 5.34,
        tolerance: 0.01,
        unit: 'm',
        solution: R`Tọa độ đỉnh hai ngôi sao:
• Cây trái: $A(3;\ 0,5;\ 2)$.
• Cây phải: $B(0,3;\ 1,5;\ 2,5)$.
Điểm $P \in (Oxy)$. Lấy $A'$ đối xứng với $A$ qua $(Oxy)$: $A'(3;\ 0,5;\ -2)$.
Theo bất đẳng thức tam giác: $PA + PB = PA' + PB \ge A'B$.
Dấu bằng xảy ra khi $P$ là giao điểm của $A'B$ và $(Oxy)$.
Độ dài ngắn nhất:
$A'B = \sqrt{(0,3 - 3)^2 + (1,5 - 0,5)^2 + (2,5 + 2)^2} = \sqrt{7,29 + 1 + 20,25} = \sqrt{28,54} \approx 5,3423 \approx 5,34\text{ m}$.`,
      },
    ],
  };
})();
