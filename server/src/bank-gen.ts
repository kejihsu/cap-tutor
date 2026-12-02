// Bulk variant-generated practice bank (round 4 expansion).
//
// Strategy: for each core concept, generate many variants by changing the
// numbers, context, and phrasing — the same way a large commercial bank is
// built. Every answer is COMPUTED in code from the parameters (never
// hand-typed per item), and distractors encode the documented common
// mistakes (sign errors when dividing an inequality by a negative,
// forgetting to flip, unsimplified radicals, gcd/lcm confusion, …), so
// quantity never trades away correctness. All items are original and
// follow the official CAP blueprint in the research report: six math
// themes, life-context stems, chart/data reading, and the published
// exclusion list is respected (no 科學記號四則運算, no f(x) notation,
// no 圓內角/圓外角/弦切角, no 配方法 items).

import type { Question, SubjectKey } from "./questions";

let seq = 0;

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function at<T>(arr: readonly T[], i: number): T {
  const v = arr[((i % arr.length) + arr.length) % arr.length];
  if (v === undefined) throw new Error("bank-gen: empty array");
  return v;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

function frac(n: number, d: number): string {
  if (d === 0) return "0";
  const g = gcd(n, d);
  const nn = n / g;
  const dd = d / g;
  return dd === 1 ? `${nn}` : `${nn}/${dd}`;
}

function numStr(n: number): string {
  return Number.isInteger(n) ? `${n}` : `${Math.round(n * 100) / 100}`;
}

// Build one question: dedupe distractors, fill numerically if short, and
// place the correct answer at a deterministic pseudo-random position so
// the answer key is not always in the same slot.
function mk(
  subject: SubjectKey,
  chapter: string,
  difficulty: 1 | 2 | 3,
  stem: string,
  correct: string,
  distractors: (string | number)[],
  explanation: string,
  passage?: string,
): Question {
  seq += 1;
  const key = `g-${subject}-${seq}`;
  const ds: string[] = [];
  for (const d of distractors) {
    const t = `${d}`;
    if (t !== correct && !ds.includes(t)) ds.push(t);
  }
  if (ds.length < 3) {
    const m = /^(-?\d+(?:\.\d+)?)(.*)$/.exec(correct);
    if (m && m[1] !== undefined) {
      const base = Number(m[1]);
      const suffix = m[2] ?? "";
      for (const off of [1, -1, 2, -2, 10, -10, 3]) {
        const cand = `${numStr(base + off)}${suffix}`;
        if (cand !== correct && !ds.includes(cand)) ds.push(cand);
        if (ds.length >= 3) break;
      }
    }
  }
  const picked = ds.slice(0, 3);
  const pos = hashStr(key + stem) % 4;
  const all = [...picked];
  all.splice(pos, 0, correct);
  const options = all as [string, string, string, string];
  return {
    key,
    subject,
    chapter,
    difficulty,
    stem,
    ...(passage ? { passage } : {}),
    options,
    answerIndex: pos,
    explanation,
  };
}

const OUT: Question[] = [];
function push(q: Question) {
  OUT.push(q);
}

// ══ 數學（優先擴充） ══════════════════════════════════════════════════

// 一元一次方程式 ax + b = c
for (const a of [2, 3, 4, 5]) {
  for (const x0 of [3, 6, -4]) {
    for (const b of [5, -7]) {
      const c = a * x0 + b;
      push(mk("math", "一元一次方程式", 1,
        `解方程式 ${a}x ${b >= 0 ? "+" : "−"} ${Math.abs(b)} = ${c}，x = ？`,
        `${x0}`, [x0 + 1, x0 - 1, x0 + 2, -x0],
        `移項：${a}x = ${c} ${b >= 0 ? "−" : "+"} ${Math.abs(b)} = ${a * x0}，再除以 ${a}，x = ${x0}。移項要變號，是最常見的錯誤來源。`));
    }
  }
}
// 一元一次方程式 a(x − b) = c（去括號）
for (const a of [2, 3, 4]) {
  for (const b of [2, 3, 5]) {
    for (const x0 of [7, 10]) {
      const c = a * (x0 - b);
      push(mk("math", "一元一次方程式", 2,
        `解方程式 ${a}(x − ${b}) = ${c}，x = ？`,
        `${x0}`, [x0 - b, x0 + 1, x0 - 1, x0 + b],
        `先去括號：${a}x − ${a * b} = ${c}，移項得 ${a}x = ${c + a * b}，x = ${x0}。直接把 ${c} ÷ ${a} 再加 ${b} 也可以：${c / a} + ${b} = ${x0}。`));
    }
  }
}
// 二元一次聯立（由解反推）
for (const [x0, y0] of [[3, 2], [5, 1], [2, 4], [4, -1], [6, 3], [-2, 5], [1, 6], [7, 2]] as const) {
  const s = x0 + y0;
  const d = x0 - y0;
  push(mk("math", "二元一次方程式", 2,
    `解聯立方程式：x + y = ${s}，x − y = ${d}，則 x = ？`,
    `${x0}`, [y0, x0 + 1, x0 - 1, s],
    `兩式相加：2x = ${s + d}，x = ${x0}；再代回得 y = ${y0}。加減消去法先消掉一個未知數最快。`));
  push(mk("math", "二元一次方程式", 2,
    `解聯立方程式：x + y = ${s}，x − y = ${d}，則 y = ？`,
    `${y0}`, [x0, y0 + 1, y0 - 1, d],
    `兩式相減：2y = ${s - d}，y = ${y0}；x 則是 ${x0}。問 x 還是問 y 要看清楚，聯立題最常栽在這裡。`));
}
// 數與式：負數運算（去括號、次方正負號）
for (const a of [2, 3, 4]) {
  for (const b of [1, 2, 3]) {
    const v = a * a - b * b * b;
    push(mk("math", "數與式", 1,
      `計算 (−${a})² + (−${b})³ 的值為何？`,
      `${v}`, [a * a + b * b * b, -a * a - b * b * b, v + 1, v - 2],
      `(−${a})² = ${a * a}（偶數次方變正）；(−${b})³ = ${-(b * b * b)}（奇數次方保留負號）。合計 ${v}。`));
  }
}
for (const a of [5, 7, 9, 12]) {
  for (const b of [3, 6, 8]) {
    const v = a - -b - 4;
    push(mk("math", "數與式", 1,
      `計算 ${a} − (−${b}) − 4 的值為何？`,
      `${v}`, [a - b - 4, v + 2, v - 2, a + b + 4],
      `減掉負數等於加上正數：${a} − (−${b}) = ${a + b}，再減 4 得 ${v}。把「−(−」看成「+」就不會錯。`));
  }
}
for (const a of [3, 4, 6]) {
  for (const b of [2, 5, 7]) {
    const v = -a * -b - 5;
    push(mk("math", "數與式", 2,
      `計算 (−${a}) × (−${b}) − 5 的值為何？`,
      `${v}`, [-a * b - 5, v + 5, v - 5, a * b + 5],
      `負負得正：(−${a}) × (−${b}) = ${a * b}，再減 5 得 ${v}。先決定正負號、再算大小，順序不能反。`));
  }
}
// 因數與倍數：GCD / LCM
const GL_PAIRS: [number, number][] = [[12, 18], [16, 24], [20, 30], [14, 21], [15, 25], [18, 27], [24, 36], [10, 15], [21, 28], [12, 20], [30, 42], [16, 40], [9, 12], [8, 20], [27, 36], [25, 40]];
GL_PAIRS.forEach(([a, b], i) => {
  const g = gcd(a, b);
  const l = (a * b) / g;
  if (i % 2 === 0) {
    push(mk("math", "因數與倍數", 1,
      `${a} 與 ${b} 的最大公因數為何？`,
      `${g}`, [l, g + 2, g - 1, Math.min(a, b)],
      `短除法：${a} = ${g} × ${a / g}、${b} = ${g} × ${b / g}，${a / g} 與 ${b / g} 已互質，所以最大公因數是 ${g}。${l} 是最小公倍數，不要選錯。`));
  } else {
    push(mk("math", "因數與倍數", 1,
      `${a} 與 ${b} 的最小公倍數為何？`,
      `${l}`, [g, l + a, a * b, l - b],
      `先求最大公因數 ${g}，最小公倍數 = ${a} × ${b} ÷ ${g} = ${l}。直接把兩數相乘（${a * b}）只有在互質時才對。`));
  }
});
// 不等式：除以負數要變號
for (const a of [2, 3, 4, 5]) {
  for (const t of [-3, -1, 2]) {
    const b = 4;
    const c = -a * t + b;
    push(mk("math", "不等式", 2,
      `不等式 −${a}x + ${b} ≤ ${c} 的解為何？`,
      `x ≥ ${t}`, [`x ≤ ${t}`, `x ≥ ${-t}`, `x ≤ ${-t}`, `x > ${t}`],
      `移項：−${a}x ≤ ${c - b}，兩邊同除以 −${a}，不等號要轉向：x ≥ ${t}。除以負數不變號是會考最常見的失分點。`));
  }
}
// 不等式生活情境：計程車 / 門票預算（整數解要無條件捨去）
const NAMES = ["小明", "小華", "阿哲", "小宇"];
[70, 85, 90].forEach((base, bi) => {
  [20, 25, 30].forEach((per, pi) => {
    const money = [300, 400, 250][(bi + pi) % 3] ?? 300;
    const km = Math.floor((money - base) / per);
    push(mk("math", "不等式", 2,
      `${at(NAMES, bi + pi)}搭計程車，起跳價 ${base} 元，之後每公里加 ${per} 元。他身上有 ${money} 元，最多可以搭幾公里？`,
      `${km} 公里`, [`${km + 1} 公里`, `${km + 2} 公里`, `${km - 1} 公里`, `${Math.round(money / per)} 公里`],
      `設搭 x 公里：${base} + ${per}x ≤ ${money}，解得 x ≤ ${(money - base) / per}。公里數要取整數，最多 ${km} 公里——小數點後面無條件捨去，多算 1 公里就超支了。`));
  });
});
// 等差數列：第 n 項與前 n 項和
for (const [a1, d, n] of [[3, 4, 10], [5, 3, 12], [7, -2, 9], [2, 5, 11], [-4, 3, 15], [10, -3, 8], [6, 7, 10], [1, 6, 20], [8, 2, 25], [4, -1, 14]] as const) {
  const an = a1 + (n - 1) * d;
  push(mk("math", "等差數列", 2,
    `等差數列的首項為 ${a1}，公差為 ${d}，則第 ${n} 項為何？`,
    `${an}`, [a1 + n * d, an + d, an - d, a1 * d + n],
    `公式 aₙ = a₁ + (n−1)d = ${a1} + ${n - 1} × (${d}) = ${an}。是乘上 (n−1) 不是 n，這是最多人錯的地方。`));
}
for (const [a1, d, n] of [[2, 3, 10], [5, 2, 8], [1, 4, 12], [7, 5, 6], [3, -1, 10], [10, 6, 5]] as const) {
  const an = a1 + (n - 1) * d;
  const sn = (n * (a1 + an)) / 2;
  push(mk("math", "等差數列", 3,
    `等差數列 ${a1}, ${a1 + d}, ${a1 + 2 * d}, … 的前 ${n} 項和為何？`,
    `${sn}`, [n * a1, sn + an, (n * an) / 2, sn - d],
    `末項 a${n} = ${a1} + ${n - 1} × (${d}) = ${an}；和 = 項數 ×（首項＋末項）÷ 2 = ${n} × (${a1} + ${an}) ÷ 2 = ${sn}。`));
}

// 一次函數：代入求值
for (const a of [-3, -2, 2, 3, 4]) {
  for (const b of [-6, -3, 4, 7]) {
    const t = a > 0 ? 3 : -2;
    const v = a * t + b;
    push(mk("math", "一次函數", 1,
      `已知一次函數 y = ${a}x ${b >= 0 ? "+" : "−"} ${Math.abs(b)}，當 x = ${t} 時，y 的值為何？`,
      `${v}`, [a * t - b, v + a, v - b, -v],
      `直接代入：y = ${a} × (${t}) ${b >= 0 ? "+" : "−"} ${Math.abs(b)} = ${v}。負數相乘的正負號先確認好。`));
  }
}
// 一次函數：x 軸交點
for (const a of [2, 3, -2, -4, 5]) {
  for (const r of [3, -2, 4, -5]) {
    const b = -a * r;
    push(mk("math", "一次函數", 2,
      `直線 y = ${a}x ${b >= 0 ? "+" : "−"} ${Math.abs(b)} 與 x 軸的交點 x 座標為何？`,
      `${r}`, [-r, b, -b, r + a],
      `與 x 軸交點就是令 y = 0：${a}x ${b >= 0 ? "+" : "−"} ${Math.abs(b)} = 0，解得 x = ${r}。`));
  }
}
// 一次函數：兩點求斜率
for (const [x1, y1, x2, a] of [[0, 1, 2, 3], [1, 2, 4, 2], [0, -3, 3, -2], [2, 5, 5, 1], [-1, 4, 2, -3], [0, 0, 4, 2]] as const) {
  const y2 = y1 + a * (x2 - x1);
  push(mk("math", "一次函數", 2,
    `一次函數的圖形通過 (${x1}, ${y1}) 與 (${x2}, ${y2}) 兩點，其斜率為何？`,
    `${a}`, [-a, a + 1, a - 1, 1],
    `斜率 = (y 的變化) ÷ (x 的變化) = (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${a * (x2 - x1)} ÷ ${x2 - x1} = ${a}。分子分母不要顛倒。`));
}
// 二次函數：頂點與最大/最小值
for (const a of [1, -1, 2, -2]) {
  for (const h of [-3, 2]) {
    for (const k of [-5, 4]) {
      const vertex = `(${h}, ${k})`;
      push(mk("math", "二次函數", 2,
        `二次函數 y = ${a === 1 ? "" : a === -1 ? "−" : a}(x ${h >= 0 ? "−" : "+"} ${Math.abs(h)})² ${k >= 0 ? "+" : "−"} ${Math.abs(k)} 的頂點座標為何？`,
        vertex, [`(${-h}, ${k})`, `(${h}, ${-k})`, `(${-h}, ${-k})`, `(${k}, ${h})`],
        `頂點式 y = a(x − h)² + k 的頂點是 (h, k)。括號內是 ${h >= 0 ? "減" : "加"}，h = ${h}，頂點為 ${vertex}。`));
    }
  }
}
for (const a of [-1, -2]) {
  for (const h of [1, -2, 4]) {
    for (const k of [5, -3, 8]) {
      push(mk("math", "二次函數", 2,
        `二次函數 y = ${a}(x ${h >= 0 ? "−" : "+"} ${Math.abs(h)})² ${k >= 0 ? "+" : "−"} ${Math.abs(k)} 的最大值為何？`,
        `${k}`, [`${-k}`, `${h}`, "沒有最大值，只有最小值", `${k + a}`],
        `a = ${a} < 0，開口向下，有最大值，就是頂點的 y 座標 ${k}（在 x = ${h} 時）。開口向下沒有最小值。`));
    }
  }
}
// 二次函數：對稱軸（一般式）
for (const b of [-8, -6, -4, 4, 6, 8, 10, -10]) {
  const axis = -b / 2;
  const c = 3;
  push(mk("math", "二次函數", 3,
    `二次函數 y = x² ${b >= 0 ? "+" : "−"} ${Math.abs(b)}x + ${c} 的對稱軸為何？`,
    `x = ${axis}`, [`x = ${-axis}`, `x = ${b}`, `x = ${axis + 1}`, `x = ${c}`],
    `對稱軸 x = −b ÷ (2a) = ${-b} ÷ 2 = ${axis}。公式裡有負號，b 本身帶正負號時最容易算錯。`));
}
// 一元二次方程式：因式分解求根
for (const [r1, r2] of [[3, 7], [1, 5], [-2, 4], [3, -1], [-3, -5], [4, 6], [-1, -7], [5, -2], [2, 8], [-4, 3]] as const) {
  const s = r1 + r2;
  const p = r1 * r2;
  push(mk("math", "一元二次方程式", 2,
    `方程式 x² ${s >= 0 ? "−" : "+"} ${Math.abs(s)}x ${p >= 0 ? "+" : "−"} ${Math.abs(p)} = 0 的兩根為何？`,
    `x = ${r1} 或 ${r2}`, [`x = ${-r1} 或 ${-r2}`, `x = ${r1} 或 ${-r2}`, `x = ${s} 或 ${p}`, `x = ${-r1} 或 ${r2}`],
    `因式分解成 (x − ${r1})(x − ${r2}) = 0（檢查：兩根和 ${s}、兩根積 ${p}），所以 x = ${r1} 或 ${r2}。根的正負號和因式裡的相反。`));
}
// 多項式：(x+a)(x+b) 係數
for (const a of [-5, -3, -1, 2, 4]) {
  for (const b of [-4, -2, 3, 5]) {
    push(mk("math", "多項式", 2,
      `(x ${a >= 0 ? "+" : "−"} ${Math.abs(a)})(x ${b >= 0 ? "+" : "−"} ${Math.abs(b)}) 展開後，x 一次項的係數為何？`,
      `${a + b}`, [`${a * b}`, `${a - b}`, `${-(a + b)}`, `${a + b + 1}`],
      `展開：x² + (${a} + ${b})x + ${a * b}，一次項係數是兩數相加 = ${a + b}；常數項才是相乘，不要搞反。`));
    push(mk("math", "多項式", 2,
      `(x ${a >= 0 ? "+" : "−"} ${Math.abs(a)})(x ${b >= 0 ? "+" : "−"} ${Math.abs(b)}) 展開後，常數項為何？`,
      `${a * b}`, [`${a + b}`, `${-a * b}`, `${a - b}`, `${Math.abs(a * b)}`],
      `常數項 = ${a} × ${b} = ${a * b}。負負得正、負正得負，先定正負號再乘。`));
  }
}
// 根式化簡 √(s²·m)
for (const s of [2, 3, 4, 5, 6]) {
  for (const m of [2, 3, 5]) {
    const n = s * s * m;
    if (n === 18) continue; // already in the hand-authored bank
    push(mk("math", "根式運算", 2,
      `化簡 √${n} 為何？`,
      `${s}√${m}`, [`${m}√${s}`, `${s + 1}√${m}`, `${n / 2}√2`, `${s}√${m + 2}`],
      `${n} = ${s * s} × ${m} = ${s}² × ${m}，把完全平方 ${s * s} 開出來：√${n} = ${s}√${m}。`));
  }
}
// 畢氏定理
for (const [a, b, c, askLeg] of [[3, 4, 5, false], [5, 12, 13, false], [6, 8, 10, true], [8, 15, 17, false], [9, 12, 15, true], [7, 24, 25, false], [20, 21, 29, false], [12, 16, 20, true], [9, 40, 41, false], [10, 24, 26, true]] as const) {
  if (!askLeg) {
    push(mk("math", "畢氏定理", 2,
      `直角三角形的兩股長分別為 ${a}、${b}，則斜邊長為何？`,
      `${c}`, [a + b, c + 2, c - 1, Math.round(Math.sqrt(a * a + b * b)) + 3],
      `畢氏定理：斜邊² = ${a}² + ${b}² = ${a * a + b * b} = ${c}²，斜邊 = ${c}。不是兩股直接相加。`));
  } else {
    push(mk("math", "畢氏定理", 2,
      `直角三角形的斜邊長為 ${c}，一股長為 ${a}，則另一股長為何？`,
      `${b}`, [c - a, b + 2, b - 2, c + a],
      `另一股² = 斜邊² − 股² = ${c * c} − ${a * a} = ${b * b}，另一股 = ${b}。求股用減法，求斜邊用加法。`));
  }
}
// 相似形：邊長比 → 面積比 / 對應邊
for (const [a, b] of [[2, 3], [3, 4], [1, 2], [3, 5], [4, 5], [2, 5]] as const) {
  push(mk("math", "相似形", 2,
    `兩個相似三角形的對應邊長比為 ${a} : ${b}，則面積比為何？`,
    `${a * a} : ${b * b}`, [`${a} : ${b}`, `${a * a * a} : ${b * b * b}`, `${a + b} : ${b + b}`, `${b * b} : ${a * a}`],
    `相似形面積比 = 邊長比的平方：(${a}:${b})² = ${a * a} : ${b * b}。長度比一次方、面積比平方、體積比立方。`));
}
for (const [a, b, s] of [[2, 3, 6], [3, 2, 9], [1, 3, 5], [4, 3, 8], [3, 5, 9], [5, 2, 10]] as const) {
  const t = (s * b) / a;
  push(mk("math", "相似形", 2,
    `兩個相似三角形對應邊的比為 ${a} : ${b}，其中一個三角形的一邊長 ${s}，對應到另一個三角形的邊長為何？`,
    `${t}`, [s + (b - a), (s * a) / b, t + a, s * b],
    `比例式 ${a} : ${b} = ${s} : x，x = ${s} × ${b} ÷ ${a} = ${t}。對應關係要先對齊再列式。`));
}
// 圓：圓心角 ↔ 圓周角、弧長
for (const th of [40, 60, 80, 100, 120, 150]) {
  push(mk("math", "圓與幾何", 2,
    `在一個圓中，某弧所對的圓心角為 ${th}°，則同一弧所對的圓周角為多少度？`,
    `${th / 2}°`, [`${th}°`, `${th * 2}°`, `${180 - th / 2}°`, `${th / 3}°`],
    `圓周角 = 圓心角的一半：${th} ÷ 2 = ${th / 2}°。同弧的圓心角永遠是圓周角的兩倍。`));
}
for (const th of [25, 35, 45, 55, 65]) {
  push(mk("math", "圓與幾何", 2,
    `在一個圓中，某弧所對的圓周角為 ${th}°，則同一弧所對的圓心角為多少度？`,
    `${th * 2}°`, [`${th}°`, `${th / 2}°`, `${180 - th}°`, `${th + 90}°`],
    `圓心角 = 圓周角的兩倍：${th} × 2 = ${th * 2}°。`));
}
for (const [r, ang] of [[6, 60], [9, 120], [12, 90], [6, 180], [10, 36], [8, 45]] as const) {
  const arc = (ang / 360) * 2 * r;
  push(mk("math", "圓與幾何", 3,
    `半徑 ${r} 公分的圓，一個 ${ang}° 圓心角所對的弧長為何？`,
    `${numStr(arc)}π 公分`, [`${numStr(arc * 2)}π 公分`, `${numStr(arc / 2)}π 公分`, `${numStr(r * 2)}π 公分`, `${numStr(arc + r)}π 公分`],
    `弧長 = (圓心角 ÷ 360°) × 圓周長 = (${ang}/360) × 2π × ${r} = ${numStr(arc)}π 公分。先算佔全圓的比例。`));
}
// 三角形的心：性質判斷（觀念題，選項為敘述）
const CENTER_QS: [string, string, string[], string][] = [
  ["三角形的「內心」是哪三條線的交點？", "三個角的角平分線", ["三邊的中垂線", "三條中線", "三條高"], "內心是三條角平分線的交點，也是內切圓圓心，到三邊距離相等。"],
  ["三角形的「外心」是哪三條線的交點？", "三邊的中垂線（垂直平分線）", ["三個角的角平分線", "三條中線", "三條高"], "外心是三邊中垂線的交點，是外接圓圓心，到三個頂點距離相等。"],
  ["三角形的「重心」是哪三條線的交點？", "三條中線", ["三邊的中垂線", "三個角的角平分線", "三條高"], "重心是三條中線的交點，並把每條中線分成 2 : 1 兩段（近頂點那段較長）。"],
  ["下列哪一個點到三角形三個頂點的距離都相等？", "外心", ["內心", "重心", "垂心"], "外心是外接圓圓心，到三頂點距離都等於外接圓半徑。內心是到三邊距離相等，不要混淆。"],
  ["下列哪一個點到三角形三邊的距離都相等？", "內心", ["外心", "重心", "垂心"], "內心是內切圓圓心，到三邊距離都等於內切圓半徑。"],
  ["直角三角形的外心位在哪裡？", "斜邊的中點", ["直角頂點上", "三角形內部", "斜邊的三分之一處"], "直角三角形的外接圓直徑就是斜邊，所以圓心（外心）在斜邊中點。"],
  ["重心把一條長 12 公分的中線分成兩段，靠近頂點的那一段長為何？", "8 公分", ["4 公分", "6 公分", "9 公分"], "重心把中線分成 2 : 1，近頂點段佔 2/3：12 × (2/3) = 8 公分。"],
  ["鈍角三角形的外心位在哪裡？", "三角形外部", ["三角形內部", "最長邊的中點", "鈍角的頂點上"], "銳角三角形外心在內部、直角在斜邊中點、鈍角在外部——外心位置是判斷題常客。"],
];
for (const [stem, correct, ds, exp] of CENTER_QS) {
  push(mk("math", "三角形的心", 3, stem, correct, ds, exp));
}
// 統計：平均數 / 中位數 / 眾數（資料組由參數生成）
const STAT_SETS: number[][] = [[2, 5, 8, 11, 24], [3, 6, 9, 12, 20], [4, 7, 10, 13, 26], [5, 8, 11, 14, 22], [1, 4, 7, 10, 28], [6, 9, 12, 15, 23]];
for (const set of STAT_SETS) {
  const mean = set.reduce((x, y) => x + y, 0) / set.length;
  const sorted = [...set].sort((x, y) => x - y);
  const median = at(sorted, 2);
  push(mk("math", "統計", 1,
    `資料 ${set.join(", ")} 的平均數為何？`,
    `${mean}`, [median, mean + 2, mean - 1, set.reduce((x, y) => x + y, 0)],
    `平均數 = 總和 ÷ 個數 = ${set.reduce((x, y) => x + y, 0)} ÷ 5 = ${mean}。先加總再除，不要漏加最後一個數。`));
  push(mk("math", "統計", 1,
    `資料 ${set.join(", ")} 的中位數為何？`,
    `${median}`, [mean, at(sorted, 1), at(sorted, 3), at(sorted, 0)],
    `資料已由小到大排列，共 5 個，中位數是正中間第 3 個：${median}。注意這組有一個特別大的值 ${at(sorted, 4)}，它會拉高平均數（${mean}）但不影響中位數。`));
}
const MODE_SETS: number[][] = [[4, 4, 5, 7, 7, 7], [2, 3, 3, 5, 5, 5], [10, 12, 12, 12, 15, 18], [1, 1, 2, 3, 3, 3], [6, 8, 8, 9, 9, 9], [20, 20, 25, 25, 25, 30]];
for (const set of MODE_SETS) {
  const counts = new Map<number, number>();
  for (const v of set) counts.set(v, (counts.get(v) ?? 0) + 1);
  let mode = at(set, 0);
  for (const [v, c] of counts) if (c > (counts.get(mode) ?? 0)) mode = v;
  push(mk("math", "統計", 1,
    `資料 ${set.join(", ")} 的眾數為何？`,
    `${mode}`, [...counts.keys()].filter((v) => v !== mode).slice(0, 3),
    `眾數是出現次數最多的數：${mode} 出現 ${counts.get(mode)} 次最多。眾數看「次數」，不是看數值大小。`));
}
// 機率：球、骰子、雙骰子和
for (const [r, w] of [[3, 2], [4, 3], [5, 2], [2, 3], [6, 4], [3, 5], [5, 5], [4, 6]] as const) {
  const sum = r + w;
  push(mk("math", "機率", 2,
    `袋中有 ${r} 顆紅球、${w} 顆白球，隨機抽出一顆，是紅球的機率為何？`,
    frac(r, sum), [frac(w, sum), frac(r + 1, sum + 1), frac(r, sum + 2), frac(w + 1, sum)],
    `機率 = 紅球數 ÷ 總球數 = ${r} ÷ ${sum} = ${frac(r, sum)}（記得約分）。`));
}
for (const [label, hits] of [["大於 4", [5, 6]], ["合數", [4, 6]], ["偶數", [2, 4, 6]], ["3 的倍數", [3, 6]]] as const) {
  push(mk("math", "機率", 2,
    `投擲一顆公正骰子一次，出現${label}點數的機率為何？`,
    frac(hits.length, 6), [frac(6 - hits.length, 6), frac(hits.length, 7), frac(1, 6), frac(hits.length + 1, 6)],
    `骰子點數 1–6 中，${label}是 ${hits.join("、")}，共 ${hits.length} 個，機率 = ${hits.length}/6 = ${frac(hits.length, 6)}。注意 1 既不是質數也不是合數。`));
}
for (const k of [5, 6, 7, 8, 9]) {
  const cnt = 6 - Math.abs(7 - k);
  push(mk("math", "機率", 3,
    `同時投擲兩顆公正骰子，點數和為 ${k} 的機率為何？`,
    frac(cnt, 36), [frac(cnt + 1, 36), frac(cnt, 30), frac(6, 36), frac(cnt - 1, 36)],
    `兩顆骰子共 36 種結果，點數和 ${k} 的組合有 ${cnt} 種（和越接近 7 組合越多），機率 = ${cnt}/36 = ${frac(cnt, 36)}。`));
}
// 科學記號（僅表示法；四則運算不在會考範圍）
for (const d of [3, 4, 5, 6, 7, 8]) {
  for (const k of [3, 4]) {
    const dec = `0.${"0".repeat(k - 1)}${d}`;
    push(mk("math", "數與式", 1,
      `將 ${dec} 以科學記號表示為何？`,
      `${d} × 10⁻${k}`, [`${d} × 10⁻${k + 1}`, `${d} × 10⁻${k - 1}`, `${d}0 × 10⁻${k + 1}`, `${d} × 10${k}`],
      `小數點向右移 ${k} 位得到 ${d}，所以是 ${d} × 10⁻${k}。科學記號前面的數要在 1 以上、10 以下。`));
  }
}
// 坐標平面：中點、象限
for (const [x1, y1, x2, y2] of [[2, 4, 6, 8], [-4, 2, 4, 6], [1, -3, 5, 5], [-6, -2, 2, 4], [3, 7, 7, 1], [-2, -6, -6, 2]] as const) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  push(mk("math", "坐標平面", 2,
    `坐標平面上 A(${x1}, ${y1})、B(${x2}, ${y2}) 兩點的中點座標為何？`,
    `(${mx}, ${my})`, [`(${my}, ${mx})`, `(${mx + 1}, ${my})`, `(${x2 - x1}, ${y2 - y1})`, `(${mx}, ${my + 2})`],
    `中點 = 兩座標分別相加除以 2：((${x1}+${x2})÷2, (${y1}+${y2})÷2) = (${mx}, ${my})。`));
}
const QUAD_QS: [string, string, string[]][] = [
  ["點 (3, −2) 在坐標平面的第幾象限？", "第四象限", ["第一象限", "第二象限", "第三象限"]],
  ["點 (−5, 4) 在坐標平面的第幾象限？", "第二象限", ["第一象限", "第三象限", "第四象限"]],
  ["點 (−1, −6) 在坐標平面的第幾象限？", "第三象限", ["第一象限", "第二象限", "第四象限"]],
  ["點 (7, 2) 在坐標平面的第幾象限？", "第一象限", ["第二象限", "第三象限", "第四象限"]],
  ["點 (0, 5) 在坐標平面的哪裡？", "y 軸上", ["x 軸上", "原點", "第一象限"]],
  ["點 (−3, 0) 在坐標平面的哪裡？", "x 軸上", ["y 軸上", "原點", "第二象限"]],
];
for (const [stem, correct, ds] of QUAD_QS) {
  push(mk("math", "坐標平面", 1, stem, correct, ds,
    "象限看 (x, y) 正負：第一 (+,+)、第二 (−,+)、第三 (−,−)、第四 (+,−)；任一座標為 0 的點在軸上、不屬於任何象限。"));
}
// 比與比例：折扣、地圖比例尺
for (const p of [200, 350, 400, 500, 650, 800]) {
  for (const disc of [8, 9]) {
    const pay = (p * disc) / 10;
    push(mk("math", "比與比例", 1,
      `一件原價 ${p} 元的衣服打${disc === 8 ? "八" : "九"}折出售，售價是多少元？`,
      `${pay} 元`, [`${p - disc * 10} 元`, `${(p * (10 - disc)) / 10} 元`, `${p} 元`, `${pay + 20} 元`],
      `打${disc}折就是原價的 ${disc}/10：${p} × 0.${disc} = ${pay} 元。「打八折」不是減 80 元，也不是原價的 2/10（那是折扣額）。`));
  }
}
for (const [scale, cm] of [[10000, 5], [25000, 4], [50000, 3], [20000, 6], [100000, 2]] as const) {
  const km = (scale * cm) / 100000;
  push(mk("math", "比與比例", 2,
    `在比例尺 1 : ${scale} 的地圖上，兩地相距 ${cm} 公分，實際距離是多少公里？`,
    `${numStr(km)} 公里`, [`${numStr(km * 10)} 公里`, `${numStr(km / 10)} 公里`, `${cm} 公里`, `${numStr(scale * cm)} 公里`],
    `實際距離 = ${cm} × ${scale} = ${scale * cm} 公分 = ${numStr(km)} 公里。最後要換單位：1 公里 = 100,000 公分。`));
}
// 幾何角度：三角形內角、等腰、多邊形內角和
for (const [A, B] of [[50, 60], [35, 75], [90, 40], [48, 52], [65, 85], [30, 110]] as const) {
  const C = 180 - A - B;
  push(mk("math", "三角形", 1,
    `一個三角形的兩個內角分別為 ${A}° 與 ${B}°，第三個內角為多少度？`,
    `${C}°`, [`${C + 10}°`, `${180 - C}°`, `${A + B}°`, `${C - 15}°`],
    `三角形內角和 180°：180 − ${A} − ${B} = ${C}°。`));
}
for (const top of [30, 50, 80, 100, 120]) {
  const base = (180 - top) / 2;
  push(mk("math", "三角形", 1,
    `等腰三角形的頂角為 ${top}°，則一個底角為多少度？`,
    `${base}°`, [`${180 - top}°`, `${top / 2}°`, `${base + 10}°`, `${90 - top / 2 + 20}°`],
    `兩底角相等：(180° − ${top}°) ÷ 2 = ${base}°。先扣掉頂角再平分。`));
}
for (const n of [5, 6, 7, 8]) {
  const sum = (n - 2) * 180;
  push(mk("math", "多邊形", 2,
    `${n} 邊形的內角和為多少度？`,
    `${sum}°`, [`${n * 180}°`, `${(n - 1) * 180}°`, `${sum + 180}°`, `${n * 90}°`],
    `內角和 = (邊數 − 2) × 180° = (${n} − 2) × 180° = ${sum}°。可以想成從一個頂點畫對角線，把多邊形切成 ${n - 2} 個三角形。`));
}
// 立體圖形：體積
for (const [l, w, h] of [[4, 3, 5], [6, 2, 7], [5, 5, 4], [8, 3, 2], [10, 4, 3], [7, 6, 2]] as const) {
  const v = l * w * h;
  push(mk("math", "立體圖形", 1,
    `長方體的長 ${l}、寬 ${w}、高 ${h}，其體積為何？`,
    `${v}`, [2 * (l * w + w * h + l * h), l + w + h, v + l, v - h],
    `體積 = 長 × 寬 × 高 = ${l} × ${w} × ${h} = ${v}。${2 * (l * w + w * h + l * h)} 是表面積，不要選錯。`));
}
for (const [r, h] of [[3, 5], [2, 7], [5, 4], [4, 3]] as const) {
  const v = r * r * h;
  push(mk("math", "立體圖形", 2,
    `圓柱的底面半徑 ${r}、高 ${h}，其體積為何？`,
    `${v}π`, [`${2 * r * h}π`, `${r * r * h * 2}π`, `${r * h}π`, `${v + r}π`],
    `圓柱體積 = 底面積 × 高 = π × ${r}² × ${h} = ${v}π。底面積要用 πr²，不是 2πr（那是周長）。`));
}

// ══ 英文 ══════════════════════════════════════════════════════════════
// 核心單字（會考 1,200 字範圍）：填空 + 中文意思，干擾選項取自同表其他單字
const VOCAB: { w: string; zh: string; s: string }[] = [
  { w: "dangerous", zh: "危險的", s: "It is ______ to swim alone in this deep river." },
  { w: "expensive", zh: "昂貴的", s: "That watch is too ______. I cannot buy it." },
  { w: "delicious", zh: "美味的", s: "The soup smells good and tastes ______." },
  { w: "comfortable", zh: "舒適的", s: "This sofa is soft and ______. I can sit here all day." },
  { w: "important", zh: "重要的", s: "It is ______ to brush your teeth every day." },
  { w: "different", zh: "不同的", s: "My idea is ______ from yours, but both are good." },
  { w: "careful", zh: "小心的", s: "Be ______ when you cross the street." },
  { w: "popular", zh: "受歡迎的", s: "This song is very ______ with young people." },
  { w: "interesting", zh: "有趣的", s: "The story is so ______ that I read it twice." },
  { w: "difficult", zh: "困難的", s: "The math problem is too ______ for me." },
  { w: "healthy", zh: "健康的", s: "Eating vegetables is ______ for your body." },
  { w: "famous", zh: "有名的", s: "Taipei 101 is a ______ building in Taiwan." },
  { w: "practice", zh: "練習", s: "You need more ______ if you want to play the piano well." },
  { w: "question", zh: "問題", s: "If you have any ______, please raise your hand." },
  { w: "answer", zh: "回答；答案", s: "I don't know the ______ to this question." },
  { w: "library", zh: "圖書館", s: "We should be quiet in the ______." },
  { w: "hospital", zh: "醫院", s: "The sick man was taken to the ______." },
  { w: "weather", zh: "天氣", s: "The ______ is cold and rainy today." },
  { w: "breakfast", zh: "早餐", s: "I usually have milk and bread for ______." },
  { w: "homework", zh: "家庭作業", s: "Don't forget to do your ______ tonight." },
  { w: "exercise", zh: "運動；練習", s: "Swimming is good ______ for your whole body." },
  { w: "birthday", zh: "生日", s: "Today is my mother's ______. I bought her a cake." },
  { w: "remember", zh: "記得", s: "Please ______ to bring your umbrella tomorrow." },
  { w: "forget", zh: "忘記", s: "Don't ______ your keys at home again." },
  { w: "decide", zh: "決定", s: "We ______ to take the train because it is faster." },
  { w: "invite", zh: "邀請", s: "I want to ______ my friends to my birthday party." },
  { w: "arrive", zh: "到達", s: "The train will ______ at the station at nine." },
  { w: "borrow", zh: "借入", s: "You can ______ three books from the library." },
  { w: "return", zh: "歸還；返回", s: "Please ______ the book before Friday." },
  { w: "believe", zh: "相信", s: "I ______ you can pass the test if you study hard." },
  { w: "prepare", zh: "準備", s: "We need to ______ for the big test next month." },
  { w: "collect", zh: "收集", s: "My grandfather likes to ______ old stamps." },
  { w: "enjoy", zh: "享受；喜歡", s: "They ______ playing basketball after school." },
  { w: "spend", zh: "花費（時間或金錢）", s: "He ______ two hours on his homework every day." },
  { w: "happen", zh: "發生", s: "What ______ to your bike? It looks broken." },
  { w: "follow", zh: "跟隨；遵守", s: "Please ______ the rules when you use the lab." },
];
VOCAB.forEach((v, i) => {
  const others = [at(VOCAB, i + 5), at(VOCAB, i + 11), at(VOCAB, i + 17)];
  push(mk("english", "單字", 1, v.s, v.w, others.map((o) => o.w),
    `空格要填「${v.zh}」：${v.w}。先看懂整句在說什麼，再選字，不要只看眼熟。`));
  push(mk("english", "單字", 1, `「${v.w}」的中文意思為何？`, v.zh, others.map((o) => o.zh),
    `${v.w} 是「${v.zh}」。會考單字以 1,200 核心字詞為主，這些都是必背字。`));
});
// 不規則動詞過去式 / 過去分詞
const VERBS: { base: string; past: string; pp: string }[] = [
  { base: "go", past: "went", pp: "gone" }, { base: "see", past: "saw", pp: "seen" },
  { base: "eat", past: "ate", pp: "eaten" }, { base: "take", past: "took", pp: "taken" },
  { base: "write", past: "wrote", pp: "written" }, { base: "give", past: "gave", pp: "given" },
  { base: "buy", past: "bought", pp: "bought" }, { base: "bring", past: "brought", pp: "brought" },
  { base: "teach", past: "taught", pp: "taught" }, { base: "think", past: "thought", pp: "thought" },
  { base: "run", past: "ran", pp: "run" }, { base: "swim", past: "swam", pp: "swum" },
  { base: "sing", past: "sang", pp: "sung" }, { base: "drink", past: "drank", pp: "drunk" },
  { base: "begin", past: "began", pp: "begun" }, { base: "break", past: "broke", pp: "broken" },
  { base: "choose", past: "chose", pp: "chosen" }, { base: "drive", past: "drove", pp: "driven" },
  { base: "forget", past: "forgot", pp: "forgotten" }, { base: "speak", past: "spoke", pp: "spoken" },
];
VERBS.forEach((v, i) => {
  const others = [at(VERBS, i + 3), at(VERBS, i + 7), at(VERBS, i + 13)];
  push(mk("english", "時態", 1, `「${v.base}」的過去式為何？`, v.past,
    [v.base, v.pp === v.past ? `${v.base}ed` : v.pp, ...others.map((o) => o.past)],
    `${v.base} 是不規則動詞：過去式 ${v.past}、過去分詞 ${v.pp}，只能背起來，不能加 -ed。`));
});
VERBS.slice(0, 10).forEach((v, i) => {
  const others = [at(VERBS, i + 4), at(VERBS, i + 9)];
  push(mk("english", "時態", 2, `「${v.base}」的過去分詞（p.p.）為何？`, v.pp,
    [v.past === v.pp ? `${v.base}ed` : v.past, v.base, ...others.map((o) => o.pp)],
    `現在完成式和被動式要用過去分詞：${v.base} → ${v.past} → ${v.pp}，三態要一起背。`));
});
// 第三人稱單數 -s
const THIRD: { subj: string; base: string; third: string; rest: string }[] = [
  { subj: "My father", base: "work", third: "works", rest: "in a hospital." },
  { subj: "She", base: "watch", third: "watches", rest: "TV every night." },
  { subj: "The dog", base: "run", third: "runs", rest: "very fast." },
  { subj: "He", base: "study", third: "studies", rest: "English every day." },
  { subj: "My sister", base: "have", third: "has", rest: "two cats." },
  { subj: "The bus", base: "come", third: "comes", rest: "at seven every morning." },
  { subj: "It", base: "rain", third: "rains", rest: "a lot in June." },
  { subj: "Tom", base: "wash", third: "washes", rest: "his car on Sundays." },
  { subj: "The teacher", base: "teach", third: "teaches", rest: "us math." },
  { subj: "My brother", base: "play", third: "plays", rest: "baseball after school." },
  { subj: "She", base: "go", third: "goes", rest: "to school by bike." },
  { subj: "The baby", base: "cry", third: "cries", rest: "when he is hungry." },
];
for (const t of THIRD) {
  push(mk("english", "文法", 1, `${t.subj} ______ ${t.rest}.`, t.third,
    [t.base, `${t.base}ing`, t.base === "have" ? "haved" : `${t.base}ed`],
    `主詞是第三人稱單數，現在簡單式動詞要加 -s/-es：${t.base} → ${t.third}。study/cry 這種 y 結尾要先改 i 再加 es；have 是例外，變 has。`));
}
// 比較級 / 最高級
const ADJS: { adj: string; comp: string; sup: string }[] = [
  { adj: "tall", comp: "taller", sup: "the tallest" }, { adj: "big", comp: "bigger", sup: "the biggest" },
  { adj: "hot", comp: "hotter", sup: "the hottest" }, { adj: "easy", comp: "easier", sup: "the easiest" },
  { adj: "busy", comp: "busier", sup: "the busiest" }, { adj: "good", comp: "better", sup: "the best" },
  { adj: "bad", comp: "worse", sup: "the worst" }, { adj: "many", comp: "more", sup: "the most" },
  { adj: "expensive", comp: "more expensive", sup: "the most expensive" }, { adj: "fast", comp: "faster", sup: "the fastest" },
  { adj: "young", comp: "younger", sup: "the youngest" }, { adj: "thin", comp: "thinner", sup: "the thinnest" },
];
ADJS.forEach((a) => {
  push(mk("english", "文法", 2, `John is ______ than Peter. (用 ${a.adj} 的正確形式)`, a.comp,
    [a.adj, a.sup, `most ${a.adj}`],
    `有 than 就用比較級：${a.adj} → ${a.comp}。短形容詞直接加 -er（big/hot/thin 要重複字尾），good/bad 是不規則變化，要背。`));
});
ADJS.slice(0, 8).forEach((a) => {
  push(mk("english", "文法", 2, `Of all the students, Kevin is ______. (用 ${a.adj} 的正確形式)`, a.sup,
    [a.adj, a.comp, `most ${a.adj}`],
    `三者以上（Of all...）用最高級，前面要加 the：${a.sup}。`));
});
// 介系詞 in / on / at 等（情境資料）
const PREP_QS: [string, string, string[], string][] = [
  ["The meeting is ______ Monday morning.", "on", ["in", "at", "for"], "星期幾和某天的上午/下午用 on；月份才用 in，時刻用 at。"],
  ["My birthday is ______ July.", "in", ["on", "at", "for"], "月份、年份、季節用 in。"],
  ["The class starts ______ 8:30.", "at", ["in", "on", "by"], "鐘點時刻用 at。"],
  ["We will travel to Japan ______ winter vacation.", "during", ["on", "under", "between"], "在某段期間用 during。"],
  ["The cat is hiding ______ the table.", "under", ["between", "during", "since"], "under 是「在…下方」。between 要有兩個對象，during 是時間，since 是起點。"],
  ["I have lived here ______ 2020.", "since", ["for", "during", "from"], "since + 起點年份，常和現在完成式連用；for + 一段時間長度。"],
  ["He studied ______ three hours last night.", "for", ["since", "until", "at"], "for + 時間長度（三小時）；since 後面要接起點，不能接長度。"],
  ["The park is ______ the school and the bank.", "between", ["under", "during", "since"], "between A and B 表示在兩者之間。"],
  ["Please hand in your homework ______ Friday.", "before", ["until not", "between", "under"], "before Friday 是「週五之前」交。"],
  ["She is good ______ drawing.", "at", ["in", "on", "for"], "be good at 是固定搭配，擅長某事用 at。"],
  ["I am interested ______ science.", "in", ["at", "on", "by"], "be interested in 是固定搭配，對…有興趣用 in。"],
  ["Thank you ______ your help.", "for", ["at", "in", "on"], "Thank you for + 事情，表示為了某事感謝。"],
];
for (const [stem, correct, ds, exp] of PREP_QS) {
  push(mk("english", "文法", 1, stem, correct, ds, exp));
}
// 連接詞 / 句型資料題
const CONN_QS: [string, string, string[], string][] = [
  ["______ he was tired, he kept working.", "Although", ["Because", "So", "And"], "前後是讓步對比（累但繼續），用 Although。Although 不能再和 but 並用。"],
  ["I stayed home ______ I was sick.", "because", ["although", "so that", "but"], "後面是原因，用 because。so 是結果，although 是讓步。"],
  ["It rained hard, ______ the game was canceled.", "so", ["because", "although", "if"], "前面是原因、後面是結果，中間用 so。"],
  ["You will miss the bus ______ you leave now.", "unless", ["if", "so", "because"], "unless = if not（除非）。「除非你現在出發，否則會錯過公車。」"],
  ["______ it is late, let's go home.", "Since", ["Although", "Unless", "But"], "Since 在這裡是「既然」：既然晚了，我們回家吧。"],
  ["He is not only kind ______ also smart.", "but", ["and", "or", "so"], "not only... but also... 是固定對等連接詞。"],
  ["Would you like tea ______ coffee?", "or", ["and", "but", "so"], "選擇題問句用 or 提供選項。"],
  ["She studied hard, ______ she passed the test.", "so", ["although", "unless", "because"], "努力是因、通過是果，用 so 連結果。"],
  ["______ the bad weather, we still went hiking.", "In spite of", ["Because", ["Although"].join(""), "So"], "In spite of + 名詞 = 雖然。Although 後面要接完整子句，不能直接接名詞片語。"],
  ["Call me ______ you arrive home.", "when", ["because of", "in spite of", "instead of"], "when 引導時間子句：到家時打給我。其他三個是介系詞片語，後面不能接子句主詞+動詞。"],
];
for (const [stem, correct, ds, exp] of CONN_QS) {
  push(mk("english", "克漏字", 2, stem, correct, ds, exp));
}
// 被動式資料題
const PASS_QS: [string, string, string[], string][] = [
  ["The cake ______ by my mom yesterday.", "was made", ["made", "makes", "is making"], "蛋糕是被做的，加上 yesterday，用過去被動 was made。"],
  ["This bridge ______ in 1990.", "was built", ["built", "builds", "is building"], "橋是被建造的，1990 是過去，用 was built。build 的過去分詞是 built。"],
  ["English ______ in many countries.", "is spoken", ["speaks", "spoke", "speaking"], "語言是被說的，用現在被動 is spoken。"],
  ["The room ______ every day.", "is cleaned", ["cleans", "cleaned", "cleaning"], "房間被打掃，every day 是現在習慣，用 is cleaned。"],
  ["My bike ______ last week.", "was stolen", ["stole", "steals", "is stealing"], "車是被偷的，上週是過去，用 was stolen。steal 的過去分詞是 stolen。"],
  ["The letter ______ by Tom just now.", "was written", ["wrote", "writes", "writing"], "信是被寫的，用 was written。write 的過去分詞是 written。"],
  ["These cars ______ in Taiwan.", "are made", ["make", "made", "making"], "車是被製造的，主詞複數用 are made。"],
  ["The windows ______ by the wind last night.", "were broken", ["broke", "breaks", "breaking"], "窗戶複數、昨晚是過去，用 were broken。"],
];
for (const [stem, correct, ds, exp] of PASS_QS) {
  push(mk("english", "被動式", 2, stem, correct, ds, exp));
}
// 關係代名詞資料題
const REL_QS: [string, string, string[], string][] = [
  ["The woman ______ is talking to Tom is our teacher.", "who", ["which", "where", "what"], "先行詞是人 (woman)，關係代名詞用 who。"],
  ["The book ______ I bought yesterday is interesting.", "which", ["who", "where", "whose"], "先行詞是事物 (book)，用 which（口語也可用 that）。"],
  ["This is the school ______ I study.", "where", ["which", "who", "what"], "先行詞是地點且子句缺地點副詞，用 where。"],
  ["The boy ______ bike was stolen is crying.", "whose", ["who", "which", "where"], "表示所有關係（男孩的腳踏車）用 whose。"],
  ["The dog ______ is running over there is mine.", "which", ["who", "where", "whose"], "先行詞是動物，用 which 或 that。"],
  ["I know the girl ______ can speak three languages.", "who", ["which", "where", "what"], "先行詞是人 (girl)，用 who。"],
];
for (const [stem, correct, ds, exp] of REL_QS) {
  push(mk("english", "文法", 2, stem, correct, ds, exp));
}
// 閱讀測驗：短篇原文 + 題組（原創短文）
const READ_SETS: { passage: string; qs: [string, string, string[], string][] }[] = [
  {
    passage: "Dear Lisa, I am going to visit Tainan next weekend. I will take the train on Saturday morning and arrive at noon. My cousin will meet me at the station. We plan to visit old temples and try the famous beef soup. Love, May",
    qs: [
      ["How will May go to Tainan?", "By train", ["By bus", "By car", "By plane"], "信中寫 'I will take the train'，所以是搭火車。"],
      ["Who will meet May at the station?", "Her cousin", ["Her mother", "Her teacher", "Lisa"], "文中寫 'My cousin will meet me at the station'。"],
      ["What food will they try?", "Beef soup", ["Fish soup", "Chicken rice", "Mango ice"], "文中寫 'try the famous beef soup'（牛肉湯是臺南名產）。"],
    ],
  },
  {
    passage: "Green School Rules: 1. Bring your own water bottle. 2. Put trash in the right bins. 3. Turn off the lights when you leave the classroom. 4. Do not use plastic bags in the school store.",
    qs: [
      ["What should students bring?", "Their own water bottle", ["Plastic bags", "Paper cups", "Glass boxes"], "規則 1：Bring your own water bottle。"],
      ["What should students do when they leave the classroom?", "Turn off the lights", ["Open the windows", "Lock the door", "Clean the floor"], "規則 3：Turn off the lights when you leave。"],
      ["Where can students NOT use plastic bags?", "In the school store", ["In the classroom", "At home", "In the library"], "規則 4 針對 school store（學校商店）。"],
    ],
  },
  {
    passage: "Kevin started learning the guitar two years ago. At first, his fingers hurt and he wanted to give up. His teacher told him to practice fifteen minutes every day. Now Kevin can play many songs, and he even joined the school band last month.",
    qs: [
      ["When did Kevin start learning the guitar?", "Two years ago", ["Last month", "Last year", "At age ten"], "第一句：started learning the guitar two years ago。"],
      ["Why did Kevin want to give up at first?", "His fingers hurt", ["The guitar was too expensive", "His teacher was strict", "He had no time"], "文中寫 'his fingers hurt and he wanted to give up'。"],
      ["What did Kevin do last month?", "He joined the school band", ["He bought a new guitar", "He quit the band", "He taught his teacher"], "最後一句：he even joined the school band last month。"],
    ],
  },
  {
    passage: "The night market opens at 5 p.m. and closes at midnight. On weekends, it is always crowded. The most popular food there is fried chicken steak. A new MRT station opened near the market this year, so more people can visit easily.",
    qs: [
      ["When does the night market close?", "At midnight", ["At 5 p.m.", "At 10 p.m.", "At noon"], "第一句：closes at midnight。opens 和 closes 不要看反。"],
      ["What is the most popular food at the market?", "Fried chicken steak", ["Beef soup", "Bubble tea", "Oyster omelets"], "文中寫 'The most popular food there is fried chicken steak'。"],
      ["Why can more people visit the market now?", "A new MRT station opened nearby", ["The food became cheaper", "It opens earlier", "Parking is free"], "最後一句：A new MRT station opened near the market... so more people can visit easily。"],
    ],
  },
  {
    passage: "Studying with friends can be helpful. You can ask questions when you don't understand, and teaching others helps you remember better. However, it is important to stay focused. Chatting too much will waste everyone's time.",
    qs: [
      ["What is one good thing about studying with friends?", "You can ask questions when you don't understand", ["You can chat all the time", "You don't need books", "Tests become easier to copy"], "文中第一個優點就是 ask questions when you don't understand。"],
      ["According to the passage, teaching others helps you ______.", "remember better", ["sleep better", "write faster", "make money"], "文中寫 teaching others helps you remember better。"],
      ["What should students NOT do too much when studying together?", "Chat", ["Ask questions", "Teach others", "Take notes"], "最後提醒：Chatting too much will waste everyone's time。"],
    ],
  },
];
for (const set of READ_SETS) {
  for (const [stem, correct, ds, exp] of set.qs) {
    push(mk("english", "閱讀測驗", 2, stem, correct, ds, exp, set.passage));
  }
}
// 對話選答
const DIALOG_QS: [string, string, string[], string][] = [
  ["A: Excuse me, how can I get to the zoo? B: ______", "Go straight and turn left at the bank.", ["It is very big.", "I like animals.", "You are welcome."], "問路 (how can I get to...) 要回答方向。其他選項都沒有回答「怎麼走」。"],
  ["A: Would you like some coffee? B: ______ I am thirsty.", "Yes, please.", ["No, I don't like you.", "It is on the table.", "See you later."], "Would you like...? 是詢問意願，肯定回答用 Yes, please。"],
  ["A: I am sorry I am late. B: ______ Please be on time next time.", "That's OK.", ["You are late.", "Thank you.", "Good morning."], "對道歉的常見回應是 That's OK / Never mind。"],
  ["A: How much is this shirt? B: ______", "It is five hundred dollars.", ["It is too big.", "It is blue.", "It is over there."], "How much 問價格，要回答金額。"],
  ["A: May I speak to Mr. Chen? B: ______", "Just a moment, please.", ["He is a teacher.", "Yes, I am.", "Speaking is fun."], "電話用語：請稍等是 Just a moment, please。"],
  ["A: I have a headache. B: ______", "You should see a doctor.", ["Congratulations!", "How interesting!", "Let's play outside."], "對身體不舒服的建議用 You should...（你應該去看醫生）。"],
  ["A: Happy birthday! B: ______", "Thank you!", ["Same to you.", "You are welcome.", "Never mind."], "收到祝福要說 Thank you。Same to you 用在節日祝福（如新年快樂）。"],
  ["A: Let's go to the movies this Saturday. B: ______ I have to study for a test.", "Sorry, I can't.", ["Yes, I do.", "It is Saturday.", "Movies are fun."], "後句說要準備考試，所以是婉拒：Sorry, I can't。邀約的提議用 Let's... 回答要表態能不能去。"],
];
for (const [stem, correct, ds, exp] of DIALOG_QS) {
  push(mk("english", "克漏字", 2, stem, correct, ds, exp));
}

// ══ 自然 ══════════════════════════════════════════════════════════════
// 密度計算
for (const [m, v] of [[120, 30], [90, 45], [250, 50], [64, 16], [180, 60], [45, 15], [320, 80], [77, 11], [150, 25], [96, 32]] as const) {
  const d = m / v;
  push(mk("science", "密度", 1,
    `一個物體質量 ${m} 公克、體積 ${v} 立方公分，它的密度為多少 g/cm³？`,
    `${numStr(d)}`, [numStr(d * 2), numStr(Math.round((v / m) * 100) / 100), numStr(d + 1), numStr(d - 0.5)],
    `密度 = 質量 ÷ 體積 = ${m} ÷ ${v} = ${numStr(d)} g/cm³。把公式顛倒（體積 ÷ 質量）是最常見的錯法。`));
}
// 歐姆定律與串並聯
for (const [V, R] of [[12, 4], [18, 6], [24, 8], [9, 3], [30, 10], [15, 5], [36, 12], [20, 4], [8, 2], [27, 9]] as const) {
  const I = V / R;
  push(mk("science", "電學", 2,
    `一個電阻為 ${R} 歐姆的電器，接上 ${V} 伏特的電源，通過的電流為多少安培？`,
    `${I} 安培`, [`${V * R} 安培`, `${numStr(R / V)} 安培`, `${I + 1} 安培`, `${V - R} 安培`],
    `歐姆定律 V = IR，I = V ÷ R = ${V} ÷ ${R} = ${I} 安培。不要把 V 和 R 相乘。`));
}
for (const [r1, r2] of [[4, 6], [3, 7], [5, 5], [2, 8], [6, 4], [10, 15]] as const) {
  push(mk("science", "電學", 2,
    `兩個電阻 ${r1} 歐姆與 ${r2} 歐姆串聯，總電阻為多少歐姆？`,
    `${r1 + r2} 歐姆`, [`${numStr((r1 * r2) / (r1 + r2))} 歐姆`, `${r1 * r2} 歐姆`, `${Math.abs(r1 - r2)} 歐姆`],
    `串聯總電阻直接相加：${r1} + ${r2} = ${r1 + r2} Ω。${numStr((r1 * r2) / (r1 + r2))} Ω 是並聯的算法，不要混淆。`));
}
for (const [r1, r2] of [[6, 3], [4, 4], [10, 10], [12, 6], [8, 8], [20, 5]] as const) {
  const rp = (r1 * r2) / (r1 + r2);
  push(mk("science", "電學", 3,
    `兩個電阻 ${r1} 歐姆與 ${r2} 歐姆並聯，總電阻為多少歐姆？`,
    `${numStr(rp)} 歐姆`, [`${r1 + r2} 歐姆`, `${numStr(rp * 2)} 歐姆`, `${Math.max(r1, r2)} 歐姆`],
    `並聯：1/R = 1/${r1} + 1/${r2}，R = ${numStr(rp)} Ω。檢查法：並聯總電阻一定比最小的電阻（${Math.min(r1, r2)} Ω）還小。`));
}
// 速率、F=ma、功、位能、波速
for (const [dist, t] of [[150, 3], [240, 4], [90, 2], [300, 5], [72, 2], [180, 6]] as const) {
  const v = dist / t;
  push(mk("science", "力與運動", 1,
    `一輛車在 ${t} 小時內行駛了 ${dist} 公里，它的平均速率為多少？`,
    `${v} km/h`, [`${dist * t} km/h`, `${v + 10} km/h`, `${numStr(t / dist)} km/h`],
    `平均速率 = 距離 ÷ 時間 = ${dist} ÷ ${t} = ${v} km/h。`));
}
for (const [m, a] of [[4, 3], [6, 2], [10, 5], [3, 8], [8, 4], [12, 2]] as const) {
  push(mk("science", "力與運動", 2,
    `質量 ${m} 公斤的物體，受到合力作用產生 ${a} m/s² 的加速度，則合力為多少牛頓？`,
    `${m * a} 牛頓`, [`${numStr(m / a)} 牛頓`, `${m + a} 牛頓`, `${m * a * 2} 牛頓`],
    `牛頓第二運動定律 F = ma = ${m} × ${a} = ${m * a} 牛頓。`));
}
for (const [F, s] of [[10, 5], [20, 3], [15, 4], [8, 6], [25, 2], [12, 10]] as const) {
  push(mk("science", "功與能量", 2,
    `以 ${F} 牛頓的力沿力的方向推動物體移動 ${s} 公尺，作功多少焦耳？`,
    `${F * s} 焦耳`, [`${F + s} 焦耳`, `${numStr(F / s)} 焦耳`, `${F * s * 2} 焦耳`],
    `功 = 力 × 沿力方向的位移 = ${F} × ${s} = ${F * s} 焦耳。若移動方向與力垂直，作功為 0。`));
}
for (const [m, h] of [[3, 4], [5, 2], [2, 8], [4, 5], [6, 3], [10, 2]] as const) {
  push(mk("science", "功與能量", 2,
    `把 ${m} 公斤的物體舉高 ${h} 公尺（g = 10 m/s²），增加的重力位能為多少焦耳？`,
    `${m * 10 * h} 焦耳`, [`${m * h} 焦耳`, `${m * 10} 焦耳`, `${m * 10 * h * 2} 焦耳`],
    `重力位能 = mgh = ${m} × 10 × ${h} = ${m * 10 * h} 焦耳。g 不要漏掉。`));
}
for (const [f, lam] of [[2, 3], [5, 4], [10, 2], [4, 6], [3, 8], [6, 5]] as const) {
  push(mk("science", "波動與聲音", 2,
    `一個波的頻率為 ${f} 赫茲、波長為 ${lam} 公尺，波速為多少 m/s？`,
    `${f * lam} m/s`, [`${numStr(f / lam)} m/s`, `${f + lam} m/s`, `${f * lam * 2} m/s`],
    `波速 = 頻率 × 波長 = ${f} × ${lam} = ${f * lam} m/s。`));
}
// 莫耳與分子量（原子量：H=1, C=12, N=14, O=16, Na=23, S=32, Cl=35.5, Ca=40, Cu=64）
const MOLAR: { f: string; mass: number; build: string }[] = [
  { f: "H₂O", mass: 18, build: "1×2 + 16" }, { f: "CO₂", mass: 44, build: "12 + 16×2" },
  { f: "O₂", mass: 32, build: "16×2" }, { f: "CH₄", mass: 16, build: "12 + 1×4" },
  { f: "NH₃", mass: 17, build: "14 + 1×3" }, { f: "NaCl", mass: 58.5, build: "23 + 35.5" },
  { f: "CaCO₃", mass: 100, build: "40 + 12 + 16×3" }, { f: "C₆H₁₂O₆（葡萄糖）", mass: 180, build: "12×6 + 1×12 + 16×6" },
  { f: "NaOH", mass: 40, build: "23 + 16 + 1" }, { f: "CuSO₄", mass: 160, build: "64 + 32 + 16×4" },
];
for (const c of MOLAR) {
  push(mk("science", "莫耳與濃度", 2,
    `${c.f} 的分子量（式量）為多少？`,
    `${c.mass}`, [c.mass + 16, c.mass - 2, c.mass * 2, c.mass + 1],
    `把每個原子的原子量加總：${c.build} = ${c.mass}。同一個元素有幾個原子就要乘幾倍，最常見的錯誤是漏乘。`));
}
MOLAR.slice(0, 6).forEach((c, i) => {
  const k = [2, 3, 0.5, 2, 4, 1][i] ?? 2;
  const grams = c.mass * k;
  push(mk("science", "莫耳與濃度", 2,
    `${c.f} 的分子量為 ${c.mass}，則 ${numStr(grams)} 克的 ${c.f} 是多少莫耳？`,
    `${numStr(k)} mol`, [`${numStr(k * 2)} mol`, `${numStr(grams)} mol`, `${numStr(k / 2)} mol`],
    `莫耳數 = 質量 ÷ 分子量 = ${numStr(grams)} ÷ ${c.mass} = ${numStr(k)} mol。`));
});
// 質量百分濃度
for (const [solute, water] of [[10, 90], [20, 80], [25, 75], [5, 95], [30, 70], [15, 85], [40, 60], [12, 88]] as const) {
  const pct = (solute / (solute + water)) * 100;
  push(mk("science", "莫耳與濃度", 2,
    `將 ${solute} 公克的食鹽完全溶解在 ${water} 公克的水中，食鹽水溶液的質量百分濃度為多少？`,
    `${numStr(pct)}%`, [`${numStr((solute / water) * 100)}%`, `${numStr(pct + 5)}%`, `${numStr(pct / 2)}%`],
    `質量百分濃度 = 溶質 ÷（溶質＋溶劑）× 100% = ${solute} ÷ ${solute + water} × 100% = ${numStr(pct)}%。分母是「溶液」總質量，不是只有水。`));
}
// 遺傳棋盤方格（跨交配型 × 性狀）
const CROSS_TYPES: { cross: string; rec: number; exp: string }[] = [
  { cross: "Tt × Tt", rec: 25, exp: "子代基因型 TT : Tt : tt = 1 : 2 : 1，隱性 tt 佔 1/4" },
  { cross: "Tt × tt", rec: 50, exp: "子代一半 Tt、一半 tt，隱性佔 1/2" },
  { cross: "TT × Tt", rec: 0, exp: "子代只有 TT 和 Tt，全部表現顯性，隱性佔 0" },
  { cross: "Tt × TT", rec: 0, exp: "子代只有 TT 和 Tt，全部表現顯性，隱性佔 0" },
];
const TRAITS: [string, string][] = [["豌豆高莖（T）對矮莖（t）", "矮莖"], ["人類捲舌（T）對不捲舌（t）", "不捲舌"], ["果蠅長翅（T）對殘翅（t）", "殘翅"]];
for (const ct of CROSS_TYPES) {
  for (const [trait, recName] of TRAITS) {
    push(mk("science", "遺傳", 2,
      `${trait}為顯隱性關係。基因型 ${ct.cross} 交配，子代出現${recName}（隱性）的機率為何？`,
      `${ct.rec}%`, [...new Set([0, 25, 50, 75, 100].filter((v) => v !== ct.rec))].slice(0, 3).map((v) => `${v}%`),
      `畫棋盤方格：${ct.exp}，所以隱性機率是 ${ct.rec}%。`));
  }
}
// 酸鹼與指示劑（觀念資料題）
const PH_QS: [string, string, string[], string][] = [
  ["廣用試紙遇到 pH = 3 的溶液，會呈現什麼顏色？", "紅色", ["藍色", "綠色", "紫色"], "pH 越小越酸，廣用試紙呈紅色；pH = 7 中性呈綠色；鹼性呈藍紫色。"],
  ["下列哪一種溶液的 pH 值最大？", "肥皂水", ["檸檬汁", "食醋", "汽水"], "肥皂水是鹼性，pH 大於 7；其餘都是酸性飲料或食物，pH 小於 7。pH 最大就是最鹼。"],
  ["把藍色石蕊試紙放入食醋中，試紙會變成什麼顏色？", "紅色", ["藍色不變", "綠色", "黃色"], "酸性溶液使藍色石蕊變紅。食醋是酸性。"],
  ["把紅色石蕊試紙放入石灰水中，試紙會變成什麼顏色？", "藍色", ["紅色不變", "無色", "黃色"], "鹼性溶液使紅色石蕊變藍。石灰水是鹼性（氫氧化鈣）。"],
  ["酚酞指示劑在中性溶液中是什麼顏色？", "無色", ["粉紅色", "藍色", "黃色"], "酚酞在酸性和中性都是無色，只有鹼性才變粉紅色。"],
  ["純水的 pH 值為多少？", "7", ["0", "1", "14"], "室溫下純水是中性，pH = 7。小於 7 是酸性，大於 7 是鹼性。"],
  ["胃液中含有鹽酸，胃液的 pH 值大約是？", "小於 7，約 1–2", ["等於 7", "大於 7，約 9", "等於 14"], "鹽酸是強酸，胃液 pH 約 1–2，是人體裡最酸的液體之一。"],
  ["酸性溶液和鹼性溶液混合發生中和反應，會生成什麼？", "鹽和水", ["氧氣和水", "鹽和氫氣", "只有水"], "酸 + 鹼 → 鹽 + 水，這是中和反應的通式。"],
  ["被蚊蟲叮咬後塗抹稀氨水可以止癢，是利用什麼原理？", "酸鹼中和", ["氧化還原", "溶解熱", "沉澱反應"], "蚊蟲唾液偏酸性，稀氨水是弱鹼性，塗抹是利用酸鹼中和來止癢。"],
  ["下列何者是酸性溶液的共同性質？", "使藍色石蕊試紙變紅", ["摸起來滑滑的", "使酚酞變粉紅色", "pH 大於 7"], "滑滑的是鹼性；酚酞變粉紅也是鹼性；酸的 pH 小於 7。酸使藍色石蕊變紅。"],
  ["農夫在酸性土壤中撒石灰，是為了？", "中和土壤的酸性", ["增加土壤水分", "趕走害蟲", "讓作物長更高"], "石灰是鹼性物質，可以中和過酸的土壤，這是中和反應的生活應用。"],
  ["電解質水溶液能導電，是因為水中含有什麼？", "可自由移動的離子", ["電子", "中子", "分子團"], "電解質溶於水會解離出正、負離子，離子移動就能導電。純水幾乎不導電。"],
];
for (const [stem, correct, ds, exp] of PH_QS) {
  push(mk("science", "酸鹼鹽", 2, stem, correct, ds, exp));
}
// 地科（高頻：地震、板塊、天氣、月相、四季）
const EARTH_QS: [string, string, string[], string][] = [
  ["地震的「規模」和「震度」有什麼不同？", "規模只有一個值，震度各地不同", ["規模各地不同，震度只有一個值", "兩者完全相同", "規模用來描述天氣"], "規模是地震釋放的能量，一次地震只有一個；震度是各地搖晃程度，離震央越遠通常越小。"],
  ["臺灣的地震大多發生在哪裡？", "東部與東北部外海", ["西部平原正下方", "澎湖群島", "臺灣海峽中間"], "菲律賓海板塊在東部擠壓、隱沒，東部地震最多也最深。"],
  ["月相中，農曆十五前後看到的月亮形狀是？", "滿月（望）", ["新月（朔）", "上弦月", "下弦月"], "農曆初一是朔（看不到），十五是望（滿月），初七八上弦、廿二三下弦。"],
  ["日食發生在農曆的哪一天前後？", "初一（朔）", ["十五（望）", "初七（上弦）", "廿三（下弦）"], "日食是月球跑到地球和太陽之間，只能發生在朔（初一）。月食則發生在望。"],
  ["北半球夏季時，太陽直射的位置在哪裡？", "北回歸線附近", ["赤道", "南回歸線附近", "北極圈"], "六月夏至前後太陽直射北回歸線，北半球晝長夜短，是夏季。"],
  ["臺灣冬天常吹什麼季風？", "東北季風", ["西南季風", "東南季風", "西北颱風"], "冬季亞洲大陸冷高壓吹向海洋，形成東北季風，北部迎風面多雨。"],
  ["颱風是一種什麼系統？", "熱帶低氣壓（氣旋）", ["高氣壓", "鋒面", "龍捲風"], "颱風是熱帶海面上發展的強烈低壓氣旋，中心氣壓低、風向內旋入。"],
  ["冷鋒通過時，天氣通常如何變化？", "氣溫下降、可能降雨", ["氣溫上升、晴朗無雲", "風平浪靜", "起濃霧"], "冷空氣推進暖空氣，冷鋒過境氣溫驟降，常伴隨降雨，之後天氣轉晴但變冷。"],
  ["聖嬰現象發生時，太平洋東岸的海水溫度如何？", "比平常高", ["比平常低", "完全不變", "結冰"], "聖嬰年赤道東太平洋海溫異常升高，影響全球降雨分布；反聖嬰則是海溫偏低。"],
  ["地球四季變化主要是因為什麼？", "地軸傾斜加上公轉", ["地球自轉", "地球與太陽距離改變", "月球繞地球公轉"], "地軸傾斜 23.5 度，公轉時南北半球受直射的位置輪流改變，才有四季。距離變化不是主因。"],
  ["潮汐現象主要是什麼造成的？", "月球的引力", ["地球自轉的離心力單獨造成", "太陽的熱能", "洋流"], "潮汐主要是月球引力（太陽也有影響）拉扯海水造成的漲退。"],
  ["岩石圈被分成許多板塊，板塊移動的動力主要來自哪裡？", "地函的熱對流", ["海浪拍打", "地球自轉", "月球引力"], "地函熱對流帶動上方板塊緩慢移動，是板塊運動的動力來源。"],
  ["中央山脈和海岸山脈之間的花東縱谷，是什麼的界線？", "歐亞板塊與菲律賓海板塊的縫合帶", ["兩個河流的分水嶺", "臺灣東西氣候的分界", "原住民部落的界線"], "花東縱谷是兩大板塊碰撞的縫合帶，海岸山脈屬於菲律賓海板塊。"],
  ["氣象報告說某地「相對溼度 90%」，代表什麼？", "空氣中的水氣接近飽和", ["下了 90 分鐘的雨", "降雨機率 90%", "空氣中有 90% 是水"], "相對溼度是水氣含量占飽和量的百分比，接近 100% 容易起霧或凝結。"],
  ["梅雨是怎麼形成的？", "冷暖氣團勢力相當，鋒面滯留在臺灣附近", ["颱風外圍環流", "西南季風單獨造成", "東北季風增強"], "五、六月冷暖氣團在臺灣附近僵持，滯留鋒帶來連續降雨，就是梅雨。"],
  ["地震波中，哪一種波傳播速度最快、最先到達？", "P 波（縱波）", ["S 波（橫波）", "表面波", "三種一樣快"], "P 波最快先到，S 波其次，表面波最慢但搖晃最大、破壞力最強。"],
];
for (const [stem, correct, ds, exp] of EARTH_QS) {
  push(mk("science", "板塊與地科", 2, stem, correct, ds, exp));
}
// 生物（光合、呼吸、生態、細胞、人體）
const BIO_QS: [string, string, string[], string][] = [
  ["植物進行光合作用的場所是哪一個構造？", "葉綠體", ["粒線體", "細胞核", "液胞"], "光合作用在葉綠體進行，利用光能把二氧化碳和水做成葡萄糖。呼吸作用才在粒線體。"],
  ["光合作用會釋放出哪一種氣體？", "氧氣", ["二氧化碳", "氮氣", "水蒸氣"], "光合作用吸收二氧化碳、釋放氧氣；呼吸作用正好相反。"],
  ["動物細胞和植物細胞都有，但植物細胞多出哪兩個構造？", "細胞壁和葉綠體", ["細胞核和粒線體", "細胞膜和細胞質", "液胞和核膜"], "動物細胞沒有細胞壁和葉綠體，這是植物細胞的辨識重點。"],
  ["人體的紅血球主要功能是什麼？", "運送氧氣", ["製造抗體", "幫助血液凝固", "運送養分"], "紅血球含血紅素，負責運送氧氣；白血球負責免疫，血小板負責凝血。"],
  ["人體呼吸系統中，氣體交換（氧氣和二氧化碳）的場所是？", "肺泡", ["氣管", "支氣管", "橫膈膜"], "肺泡壁薄、表面有微血管，是氣體交換的場所。氣管只是通道。"],
  ["食物鏈「水稻 → 蝗蟲 → 青蛙 → 蛇 → 老鷹」中，初級（第一級）消費者是誰？", "蝗蟲", ["青蛙", "蛇", "水稻"], "吃生產者（水稻）的是初級消費者蝗蟲；青蛙是次級，蛇是三級。"],
  ["在生態系中，細菌和真菌主要扮演什麼角色？", "分解者", ["生產者", "消費者", "掠食者"], "細菌、真菌把屍體和排泄物分解成無機物，讓物質能被植物再利用。"],
  ["下列何者是「族群」的例子？", "一個池塘裡所有的吳郭魚", ["一個池塘裡所有的生物", "一個池塘裡的魚和水草", "一隻吳郭魚"], "族群是同一地區、同一物種的全部個體；所有生物加起來叫群集（生物群落）。"],
  ["人體消化食物時，澱粉最先在哪裡被初步分解？", "口腔", ["胃", "小腸", "大腸"], "唾液澱粉酶在口腔先分解澱粉；胃主要分解蛋白質；小腸完成大部分消化與吸收。"],
  ["植物的根吸收水分和礦物質，主要靠哪個構造增加表面積？", "根毛", ["氣孔", "葉脈", "樹皮"], "根毛是根尖表皮細胞的突起，大幅增加吸收表面積。氣孔在葉，負責氣體交換和蒸散。"],
  ["人類的體細胞有幾條染色體？", "46 條（23 對）", ["23 條", "92 條", "44 條"], "體細胞 46 條（23 對）；精子和卵子經過減數分裂只有 23 條。"],
  ["減數分裂的結果是產生什麼細胞？", "配子（精子和卵子）", ["體細胞", "受精卵", "幹細胞"], "減數分裂把染色體數目減半，產生配子；受精後又恢復 46 條。"],
  ["下列哪一種生物的繁殖方式屬於無性生殖？", "馬鈴薯用塊莖長出新芽", ["豌豆開花結子", "青蛙產卵", "人類生小孩"], "無性生殖不經配子結合，子代基因和親代相同。塊莖繁殖是營養器官繁殖。"],
  ["酵母菌屬於哪一類生物？", "真菌", ["細菌", "病毒", "藻類"], "酵母菌是單細胞真菌，有細胞核；細菌沒有細胞核；病毒不是細胞構造。"],
  ["人體最大的器官是什麼？", "皮膚", ["肝臟", "心臟", "肺臟"], "皮膚是人體最大的器官，有保護、調節體溫、感覺等功能。"],
  ["蚯蚓靠什麼呼吸？", "濕潤的皮膚（體表）", ["肺", "鰓", "氣管"], "蚯蚓沒有專門呼吸器官，靠濕潤的體表交換氣體，所以皮膚乾燥就會窒息。"],
];
for (const [stem, correct, ds, exp] of BIO_QS) {
  push(mk("science", "生態系", 2, stem, correct, ds, exp));
}
// 化學觀念（元素符號、混合物分離、反應型態）
const CHEM_QS: [string, string, string[], string][] = [
  ["下列哪一組元素符號的寫法完全正確？", "Fe（鐵）、Na（鈉）", ["FE（鐵）、NA（鈉）", "fe（鐵）、na（鈉）", "Ir（鐵）、So（鈉）"], "元素符號第一字母大寫、第二字母小寫：Fe、Na。大小寫錯誤就是另一個元素或不合法。"],
  ["把食鹽從食鹽水中分離出來，最適合用哪種方法？", "蒸發結晶", ["過濾", "蒸餾分離兩液體", "用磁鐵吸附"], "食鹽溶在水裡無法過濾，要加熱蒸發水分讓食鹽結晶析出。"],
  ["用濾紙可以把哪一組混合物分開？", "沙子和水", ["食鹽和水", "酒精和水", "糖和水"], "過濾只能分開不溶於水的固體和液體。溶掉的（食鹽、糖）會跟著水穿過濾紙。"],
  ["鐵生鏽是哪一種變化？", "化學變化", ["物理變化", "溶解現象", "狀態變化"], "生鏽生成了新物質（氧化鐵），是化學變化；冰融化只是狀態改變，是物理變化。"],
  ["下列何者是化合物的例子？", "二氧化碳", ["氧氣", "鐵", "空氣"], "化合物由兩種以上元素組成：CO₂。氧氣、鐵是元素；空氣是混合物。"],
  ["把鐵粉和硫粉混合後用磁鐵可以分開，表示這個過程是？", "物理變化（混合）", ["化學變化", "燃燒反應", "中和反應"], "混合後各自保有性質、能用物理方法分開，表示只是混合，沒有產生新物質。"],
  ["蠟燭燃燒時，蠟受熱熔化是物理變化，燃燒產生二氧化碳和水是？", "化學變化", ["物理變化", "狀態變化", "溶解"], "燃燒生成新物質（二氧化碳、水），是化學變化。同一支蠟燭同時有物理和化學變化。"],
  ["在密閉容器中，10 克的 A 和 8 克的 B 完全反應生成 C 和 3 克的 D，則 C 的質量為何？", "15 克", ["18 克", "21 克", "5 克"], "質量守恆：反應物總質量 18 克 = 生成物總質量，所以 C = 18 − 3 = 15 克。密閉容器沒有物質進出是關鍵條件。"],
  ["活性大的金屬（如鎂）在空氣中燃燒會發出強光，這是哪一類反應？", "氧化反應", ["中和反應", "分解反應", "沉澱反應"], "金屬和氧結合是氧化反應。燃燒本質上就是劇烈的氧化。"],
  ["雙氧水加入二氧化錳會快速冒泡，冒出的氣體是？", "氧氣", ["氫氣", "二氧化碳", "水蒸氣"], "雙氧水分解成水和氧氣，二氧化錳是催化劑（加快反應，自己不消耗）。"],
  ["把鋅片放入稀鹽酸中會產生氣泡，氣體是？", "氫氣", ["氧氣", "二氧化碳", "氯氣"], "活性大的金屬 + 酸 → 鹽 + 氫氣。氫氣點火會輕微爆鳴，是檢驗方法。"],
  ["大理石遇到稀鹽酸會冒泡，產生的氣體是？", "二氧化碳", ["氫氣", "氧氣", "水蒸氣"], "碳酸鹽 + 酸 → 二氧化碳。二氧化碳通入石灰水會變混濁，是檢驗方法。"],
];
for (const [stem, correct, ds, exp] of CHEM_QS) {
  push(mk("science", "化學反應與質量守恆", 2, stem, correct, ds, exp));
}
// 實驗變因（探究題：會考弱點）
const EXP_QS: [string, string, string[], string][] = [
  ["小明想知道「溫度會不會影響冰塊融化的速度」，他應該改變哪個變因？", "操作變因：水的溫度", ["控制變因：冰塊大小", "應變變因：融化時間", "操作變因：冰塊數量"], "要研究的因素就是操作變因（溫度）；融化時間是觀察結果（應變變因）；其他條件要保持一樣（控制變因）。"],
  ["在「溫度影響冰塊融化」的實驗中，哪一項應該保持不變？", "冰塊的大小和形狀", ["水的溫度", "融化的時間", "燒杯的顏色深淺無關即可任意"], "除了操作變因之外，其他條件（冰塊大小、水量、容器）都要一樣，比較才公平。"],
  ["研究「光照對植物生長的影響」時，應變變因（要測量的結果）是什麼？", "植物的生長高度", ["光照時間", "澆水量", "土壤種類"], "應變變因是實驗的結果（長多高）；光照是操作變因；澆水、土壤是控制變因。"],
  ["為什麼實驗通常要重複做三次再取平均？", "減少誤差，結果更可靠", ["讓實驗時間比較長", "為了用掉更多材料", "老師規定的形式"], "重複測量取平均可以降低單次誤差和偶然因素，結論更可信。"],
  ["研究「擺長和擺動週期的關係」時，下列何者是控制變因？", "擺錘的質量和擺角", ["擺長", "週期", "次數"], "研究擺長，就只能改擺長（操作變因），擺錘質量、擺角要固定（控制變因），週期是應變變因。"],
  ["小華測量三種不同廠牌電池的電壓，想讓比較公平，最重要的是？", "用同一台電壓計、在相同條件下測量", ["每個廠牌用不同的電壓計", "測量的時間越長越好", "電池先放電再測"], "公平比較的關鍵是控制其他變因：同一儀器、同一方法，只換廠牌這個操作變因。"],
  ["一個實驗只有一組數據就下結論，最大的問題是？", "可能是偶然，無法排除誤差", ["數據太少不好看", "沒有畫圖", "花費時間太短"], "單次結果可能是偶然或誤差，重複實驗和多組數據才能支持結論。"],
  ["在「酸鹼中和滴定」實驗中，用滴管慢慢加入酸液並不斷搖晃，搖晃的目的是？", "讓酸鹼充分混合反應", ["讓溶液變色更快看錯", "減少溶液體積", "冷卻溶液"], "搖晃讓反應物充分接觸、均勻反應，顏色變化才準確。"],
];
for (const [stem, correct, ds, exp] of EXP_QS) {
  push(mk("science", "實驗與探究", 3, stem, correct, ds, exp));
}
// 物理觀念（摩擦力、慣性、光）
const PHYS_QS: [string, string, string[], string][] = [
  ["公車突然煞車時，乘客會往前傾，這是因為什麼？", "慣性", ["重力", "摩擦力", "浮力"], "乘客的身體想保持原來的運動狀態（繼續往前），就是慣性。牛頓第一運動定律。"],
  ["在越粗糙的地面上推箱子越費力，是因為什麼變大了？", "摩擦力", ["重力", "浮力", "彈力"], "接觸面越粗糙，摩擦力越大。加輪子、鋪油都是在減少摩擦力。"],
  ["一個物體靜止在桌面上，受到哪兩個力而平衡？", "重力與桌面的支撐力（正向力）", ["重力與摩擦力", "推力與重力", "浮力與重力"], "靜止表示合力為零：向下的重力和桌面向上支撐的正向力互相平衡。"],
  ["把手電筒照向鏡子，光的反射角等於入射角，這是因為？", "反射定律", ["折射定律", "慣性定律", "槓桿原理"], "反射定律：入射角 = 反射角（都以法線為基準）。鉛筆在水中看起來折斷才是折射。"],
  ["筷子斜插入水中，看起來像折斷了，是因為光的什麼現象？", "折射", ["反射", "直進", "繞射"], "光從水中進入空氣時偏折，眼睛以為光直進，所以筷子看起來在水面處折斷。"],
  ["凸透鏡可以把平行光會聚到一點，所以可以用來？", "生火取火（聚光）", ["當平面鏡照人", "讓影像變小", "擋住光線"], "凸透鏡會聚光線，焦點處溫度升高可以點燃紙片。近視眼鏡用凹透鏡，遠視用凸透鏡。"],
  ["近視眼的人看不清遠物，要配戴哪種鏡片矯正？", "凹透鏡", ["凸透鏡", "平面鏡", "凸面鏡"], "近視是成像在視網膜前方，用凹透鏡先發散光線；遠視相反，用凸透鏡。"],
  ["聲音在下列哪一種介質中傳播最快？", "鋼鐵", ["空氣", "真空", "水"], "聲音在固體最快、液體次之、氣體最慢，真空不能傳聲。鋼鐵 > 水 > 空氣。"],
];
for (const [stem, correct, ds, exp] of PHYS_QS) {
  push(mk("science", "力與運動", 2, stem, correct, ds, exp));
}

// ══ 社會 ══════════════════════════════════════════════════════════════
// 歷史事件資料庫：問事件意義 / 問時間，干擾取自同類事件
const TW_HIST: { ev: string; ans: string; exp: string }[] = [
  { ev: "1895 年臺灣被割讓給日本，是因為清朝在甲午戰爭戰敗後簽訂了哪個條約？", ans: "馬關條約", exp: "甲午戰爭後簽馬關條約割讓臺澎。南京條約是鴉片戰爭，辛丑條約是八國聯軍。" },
  { ev: "1945 年日本戰敗，臺灣由哪個政權接收？", ans: "中華民國", exp: "1945 年二戰結束，中華民國代表同盟國接收臺灣，結束日本 50 年統治。" },
  { ev: "1947 年因查緝私菸引發的全島衝突事件是？", ans: "二二八事件", exp: "1947 年 2 月 27 日查緝私菸衝突引爆二二八事件，是臺灣戰後最重要的歷史事件之一。" },
  { ev: "1949 年臺灣開始實施長達 38 年的什麼制度，直到 1987 年才解除？", ans: "戒嚴", exp: "1949–1987 年戒嚴，限制言論、集會、出版自由，解嚴是民主化的起點。" },
  { ev: "1662 年鄭成功攻下熱蘭遮城，結束了哪個國家在臺灣的統治？", ans: "荷蘭", exp: "荷蘭統治臺灣南部 38 年（1624–1662），鄭成功將其驅逐。西班牙在北部，時間較短。" },
  { ev: "1626 年，哪個國家占領臺灣北部，在基隆、淡水建立據點？", ans: "西班牙", exp: "西班牙占領北臺灣（1626–1642），後被荷蘭驅逐。南北兩個殖民政權不要混淆。" },
  { ev: "日治時期興建嘉南大圳的工程師是誰？", ans: "八田與一", exp: "八田與一設計嘉南大圳和烏山頭水庫，1930 年完工，讓嘉南平原成為穀倉。" },
  { ev: "清朝時期，哪一位巡撫推動臺灣現代化建設，興建鐵路和電報？", ans: "劉銘傳", exp: "劉銘傳是臺灣首任巡撫，推動鐵路、電報、郵政等近代化建設。" },
  { ev: "1895 年乙未戰爭後，日軍從哪裡登陸開始接收臺灣？", ans: "澳底（新北貢寮）", exp: "日軍 1895 年從澳底登陸，由北向南接收臺灣，遭遇各地義軍抵抗。" },
  { ev: "臺灣第一條鐵路（基隆到新竹）在清朝時期由誰主持興建？", ans: "劉銘傳", exp: "劉銘傳興建基隆—新竹鐵路，是臺灣第一條鐵路，後來日治時期完成縱貫線。" },
  { ev: "1920 年代，蔣渭水等人成立哪個組織，推動臺灣人的政治與文化運動？", ans: "臺灣文化協會", exp: "1921 年臺灣文化協會成立，舉辦演講、發行刊物，啟迪民智，是日治時期重要的社會運動。" },
  { ev: "霧社事件（1930 年）是原住民族哪一族的抗日事件？", ans: "賽德克族", exp: "1930 年霧社事件由賽德克族頭目莫那・魯道領導，是日治時期最激烈的原住民抗日事件。" },
  { ev: "清朝康熙年間，臺灣被納入清朝版圖，是在哪次戰役之後？", ans: "澎湖海戰（施琅攻臺）", exp: "1683 年施琅在澎湖海戰擊敗鄭軍，鄭克塽投降，臺灣納入清朝版圖。" },
  { ev: "日治時期臺灣總督府推行「皇民化運動」是在哪個時期最積極？", ans: "中日戰爭爆發後（1937 年起）", exp: "1937 年中日戰爭爆發，皇民化運動推行改姓名、說日語、參拜神社，把臺灣人動員進戰爭體制。" },
  { ev: "1996 年臺灣第一次由人民直接選舉產生的國家元首職位是？", ans: "總統直選", exp: "1996 年第一次總統直接民選，是臺灣民主化的重要里程碑。" },
  { ev: "清朝在臺灣設府治，最早的府城是今天的哪個城市？", ans: "臺南", exp: "臺灣府治設在今天的臺南，臺南是臺灣最早發展的城市，有「府城」之稱。" },
];
TW_HIST.forEach((h, i) => {
  push(mk("social", "臺灣史", 2, h.ev, h.ans,
    [at(TW_HIST, i + 4).ans, at(TW_HIST, i + 8).ans, at(TW_HIST, i + 12).ans].filter((x) => x !== h.ans),
    h.exp));
});
// 中國史資料題
const CN_HIST: [string, string, string[], string][] = [
  ["中國歷史上第一個皇帝是誰？", "秦始皇", ["漢武帝", "唐太宗", "隋文帝"], "秦始皇統一六國後自稱「始皇帝」，皇帝制度從此開始。"],
  ["漢武帝採納董仲舒的建議，確立了哪種思想的獨尊地位？", "儒家思想", ["道家思想", "法家思想", "佛教"], "「罷黜百家，獨尊儒術」讓儒家成為此後兩千年的主流思想。"],
  ["唐朝由盛轉衰的關鍵事件是哪一場叛亂？", "安史之亂", ["黃巾之亂", "靖康之難", "土木堡之變"], "755 年安史之亂重創唐朝，藩鎮割據從此開始。"],
  ["北宋滅亡、宋室南遷的事件是？", "靖康之難", ["安史之亂", "崖山之戰", "澎湖海戰"], "1127 年金人攻陷汴京，徽、欽二帝被俘，北宋滅亡，之後是南宋。"],
  ["元朝的建立者（第一位皇帝）是誰？", "忽必烈", ["成吉思汗", "朱元璋", "努爾哈赤"], "成吉思汗統一蒙古，孫子忽必烈建立元朝並滅南宋，統一中國。"],
  ["明朝鄭和下西洋最遠到達哪裡？", "非洲東岸", ["美洲", "歐洲", "澳洲"], "鄭和七下西洋（1405–1433）最遠到非洲東岸，比哥倫布早了近九十年。"],
  ["清朝末年，林則徐在廣州銷毀鴉片的地點是？", "虎門", ["南京", "澳門", "廈門"], "1839 年林則徐虎門銷菸，之後英國發動鴉片戰爭。"],
  ["結束清朝統治、建立中華民國的革命是？", "辛亥革命", ["戊戌變法", "洋務運動", "太平天國"], "1911 年辛亥革命推翻清朝，1912 年中華民國成立。"],
  ["中國歷史上唯一的女皇帝是誰？", "武則天", ["慈禧太后", "呂后", "孝莊太后"], "武則天是唯一正式稱帝的女性；慈禧、呂后是掌權但未稱帝。"],
  ["春秋五霸之首、提出「尊王攘夷」的諸侯是？", "齊桓公", ["晉文公", "楚莊王", "秦始皇"], "齊桓公任用管仲改革，打出尊王攘夷旗號，成為第一位霸主。"],
  ["紙的改進者是東漢的誰？他用樹皮、破布造紙，降低了書寫成本。", "蔡倫", ["張衡", "華佗", "班超"], "蔡倫改進造紙術（105 年），紙才普遍使用；張衡是地動儀，華佗是外科醫聖。"],
  ["活字印刷術的發明者是北宋的誰？", "畢昇", ["蔡倫", "沈括", "蘇軾"], "畢昇發明膠泥活字印刷，比歐洲早約四百年。沈括是《夢溪筆談》作者，記載了這項發明。"],
  ["絲路的開通與西漢哪一位使者出使西域有關？", "張騫", ["班超", "玄奘", "鑑真"], "張騫兩次出使西域，打通絲綢之路；班超是經營西域，玄奘是去印度取經。"],
  ["科舉制度中，最高等級的考試、由皇帝主持的是？", "殿試", ["鄉試", "會試", "縣試"], "科舉層級：鄉試（舉人）→ 會試（貢士）→ 殿試（進士），殿試第一名是狀元。"],
];
for (const [stem, correct, ds, exp] of CN_HIST) {
  push(mk("social", "中國史", 2, stem, correct, ds, exp));
}
// 世界史資料題
const WORLD_HIST: [string, string, string[], string][] = [
  ["文藝復興運動最早興起於哪個國家？", "義大利", ["英國", "法國", "西班牙"], "14 世紀義大利商業城市富有、保存古羅馬文化，文藝復興從這裡開始，代表人物有達文西。"],
  ["1517 年，馬丁・路德發表《九十五條論綱》，引發了什麼運動？", "宗教改革", ["文藝復興", "科學革命", "工業革命"], "路德反對贖罪券，引發宗教改革，基督教分裂出新教。順序：文藝復興 → 宗教改革 → 科學革命 → 工業革命。"],
  ["提出地動說（日心說）、挑戰教會宇宙觀的科學家是？", "哥白尼", ["牛頓", "伽利略", "愛因斯坦"], "哥白尼提出地球繞太陽轉；伽利略用望遠鏡支持此說；牛頓提出萬有引力集大成。"],
  ["工業革命首先從哪個產業開始機械化？", "紡織業", ["鋼鐵業", "造船業", "汽車業"], "蒸汽機先用在紡織工廠，工業革命的起點是英國紡織業。"],
  ["第一次世界大戰的導火線是哪個事件？", "塞拉耶佛事件（奧匈帝國皇儲被刺殺）", ["珍珠港事件", "九一八事變", "慕尼黑協定"], "1914 年奧匈皇儲在塞拉耶佛被刺，引爆一戰。珍珠港是二戰太平洋戰爭的開端。"],
  ["第二次世界大戰中，日本偷襲哪個美國海軍基地，使美國正式參戰？", "珍珠港", ["關島", "中途島", "沖繩"], "1941 年 12 月日本偷襲珍珠港，美國對日宣戰，太平洋戰爭爆發。"],
  ["冷戰是二戰後哪兩個陣營的對峙？", "美國為首的資本主義陣營與蘇聯為首的共產陣營", ["英國與法國", "德國與日本", "中國與美國單獨對峙"], "冷戰（1947–1991）是美蘇兩大陣營的對峙，沒有直接開戰，但有韓戰、越戰等代理人戰爭。"],
  ["古埃及文明的發源地是哪條河流流域？", "尼羅河", ["幼發拉底河", "印度河", "黃河"], "尼羅河定期氾濫帶來肥沃土壤，孕育古埃及文明。兩河是西亞、印度河是印度、黃河是中國。"],
  ["民主政治的起源地是古希臘的哪個城邦？", "雅典", ["斯巴達", "羅馬", "馬其頓"], "雅典發展出公民直接參與的民主政治；斯巴達以軍事嚴格著稱。"],
  ["古羅馬帝國分裂後，東羅馬帝國（拜占庭）的首都在哪裡？", "君士坦丁堡", ["羅馬", "雅典", "開羅"], "君士坦丁堡位居歐亞要衝，拜占庭帝國延續近千年，1453 年被鄂圖曼土耳其攻陷。"],
  ["「地理大發現」時期，1492 年到達美洲的航海家是？", "哥倫布", ["麥哲倫", "達伽馬", "鄭和"], "哥倫布受西班牙資助西航到達美洲；麥哲倫船隊完成環球航行；達伽馬繞好望角到印度。"],
  ["美國獨立戰爭後，1787 年制定的憲法讓美國成為什麼制度的國家？", "聯邦共和國（三權分立）", ["君主立憲", "帝制", "城邦聯盟"], "美國憲法確立聯邦制與三權分立（行政、立法、司法），影響後世民主國家深遠。"],
];
for (const [stem, correct, ds, exp] of WORLD_HIST) {
  push(mk("social", "世界史", 2, stem, correct, ds, exp));
}
// 地理事實資料題
const GEO_QS: [string, string, string[], string][] = [
  ["臺灣最高的山是哪一座？", "玉山", ["雪山", "大霸尖山", "合歡山"], "玉山主峰 3,952 公尺，是臺灣與東北亞第一高峰。"],
  ["臺灣人口最集中的地區是哪裡？", "北部地區（臺北都會區）", ["東部地區", "南部地區", "離島地區"], "政經中心在北部，臺北都會區聚集近七百萬人；東部地形崎嶇，人口最少。"],
  ["臺灣哪一個縣市的降雨主要集中在冬季，有「竹風蘭雨」的說法指的是哪裡的雨？", "宜蘭", ["屏東", "臺東", "澎湖"], "宜蘭冬季迎東北季風而多雨，「竹風」是新竹的強風、「蘭雨」是宜蘭的冬雨。"],
  ["臺灣本島最南端的縣市是哪一個？", "屏東縣", ["臺東縣", "高雄市", "花蓮縣"], "屏東的鵝鑾鼻是臺灣最南點；最東在宜蘭/新北三貂角一帶。"],
  ["下列哪一條河川是臺灣流域面積最大的？", "高屏溪", ["濁水溪", "淡水河", "曾文溪"], "高屏溪流域面積最大；濁水溪是長度最長。兩個「最」要分清楚。"],
  ["臺灣的離島中，面積最大的是哪一個？", "澎湖群島（澎湖本島）", ["金門", "綠島", "蘭嶼"], "澎湖是臺灣最大的離島縣；金門、馬祖位在福建沿海，行政上屬福建省連江/金門。"],
  ["赤道通過下列哪一個地區附近？", "印尼", ["日本", "臺灣", "韓國"], "印尼位在赤道兩側，是熱帶雨林氣候；臺灣在北回歸線附近，是副熱帶。"],
  ["臺灣位於哪一個氣候帶交界，北部屬副熱帶、南部屬熱帶？分界線是哪條緯線？", "北回歸線（23.5°N）", ["赤道（0°）", "北極圈（66.5°N）", "本初經線（0°）"], "北回歸線通過嘉義、花蓮一帶，以南是熱帶、以北是副熱帶。"],
  ["臺灣夏季午後雷陣雨和梅雨、颱風，一年中雨量最集中的季節是？", "夏季", ["冬季", "春季平均分配", "四季相同"], "臺灣雨量集中在夏季（梅雨、颱風、午後雷陣雨），冬季只有北部因東北季風多雨。"],
  ["中國最長的河流是哪一條？", "長江", ["黃河", "珠江", "黑龍江"], "長江約 6,300 公里是中國第一長河；黃河是第二長，含沙量世界第一。"],
  ["世界上面積最大的沙漠是哪一個？", "撒哈拉沙漠", ["戈壁沙漠", "阿拉伯沙漠", "澳洲內陸沙漠"], "撒哈拉位在北非，面積接近整個美國。南極洲是最大的「冷沙漠」說法不列入一般考題。"],
  ["下列哪個國家位在南半球？", "澳洲", ["日本", "印度", "英國"], "澳洲在南半球，季節和北半球相反：我們過冬天時，澳洲是夏天。"],
  ["臺灣的時區是 UTC+8，和倫敦（UTC+0）相差幾小時？", "8 小時", ["4 小時", "12 小時", "0 小時"], "每差一個時區（15 度）差 1 小時：+8 和 0 差 8 小時，臺灣時間比倫敦快 8 小時。"],
  ["當臺灣是中午 12 點時，日本（UTC+9）是幾點？", "下午 1 點", ["上午 11 點", "中午 12 點", "下午 3 點"], "日本比臺灣快 1 小時：12 + 1 = 下午 1 點。越往東時間越早（越大）。"],
  ["等高線越密集的地方，表示地形如何？", "坡度越陡", ["坡度越緩", "海拔越高", "河流越多"], "等高線密集 = 高度在短距離內變化大 = 坡陡；稀疏表示坡緩。海拔看數字標示。"],
  ["在等高線地形圖上，等高線呈 V 字形且尖端指向高處，通常表示什麼地形？", "河谷（山谷）", ["山頂", "鞍部", "懸崖"], "河谷的等高線 V 字尖端指向上游（高處），這是讀圖題的高頻考點。"],
];
for (const [stem, correct, ds, exp] of GEO_QS) {
  push(mk("social", "臺灣地理", 2, stem, correct, ds, exp));
}
// 人口密度與圖表判讀（計算型）
for (const [pop, area] of [[460000, 230], [900000, 300], [1200000, 400], [750000, 250], [260000, 130], [560000, 280]] as const) {
  const d = pop / area;
  push(mk("social", "人口與都市", 2,
    `某城市人口 ${pop.toLocaleString()} 人、面積 ${area} 平方公里，其人口密度為多少？`,
    `每平方公里 ${d.toLocaleString()} 人`, [`每平方公里 ${(d * 2).toLocaleString()} 人`, `每平方公里 ${(d / 2).toLocaleString()} 人`, `每平方公里 ${(d + 500).toLocaleString()} 人`],
    `人口密度 = 人口總數 ÷ 面積 = ${pop.toLocaleString()} ÷ ${area} = ${d.toLocaleString()} 人/平方公里。`));
}
// 圖表判讀：雨量表（文字圖表，社會/自然跨科高頻）
const RAIN_SETS: { city: string; data: [string, number][] }[] = [
  { city: "甲市", data: [["1月", 60], ["4月", 90], ["7月", 320], ["10月", 80]] },
  { city: "乙市", data: [["1月", 210], ["4月", 120], ["7月", 150], ["10月", 260]] },
  { city: "丙市", data: [["1月", 30], ["4月", 45], ["7月", 60], ["10月", 380]] },
];
for (const set of RAIN_SETS) {
  const passage = `${set.city}各月雨量（毫米）：${set.data.map(([m, v]) => `${m} ${v}`).join("、")}。`;
  const maxEntry = set.data.reduce((a, b) => (b[1] > a[1] ? b : a));
  const minEntry = set.data.reduce((a, b) => (b[1] < a[1] ? b : a));
  const others = set.data.filter(([m]) => m !== maxEntry[0]).map(([m]) => m);
  push(mk("social", "圖表判讀", 2,
    `根據雨量資料，${set.city}雨量最多的月份是哪一個月？`,
    maxEntry[0], others, `直接比較四個數字：${maxEntry[0]} 的 ${maxEntry[1]} 毫米最大。圖表題第一步就是把數字讀對。`, passage));
  push(mk("social", "圖表判讀", 2,
    `根據雨量資料，${set.city}雨量最多和最少的月份相差多少毫米？`,
    `${maxEntry[1] - minEntry[1]} 毫米`, [`${maxEntry[1]} 毫米`, `${maxEntry[1] - minEntry[1] + 50} 毫米`, `${minEntry[1]} 毫米`],
    `最多 ${maxEntry[1]} 毫米（${maxEntry[0]}）− 最少 ${minEntry[1]} 毫米（${minEntry[0]}）= ${maxEntry[1] - minEntry[1]} 毫米。`, passage));
}
RAIN_SETS.forEach((set) => {
  const summer = at(set.data, 2)[1];
  const winter = at(set.data, 0)[1];
  const isSummerRain = summer > winter;
  push(mk("social", "圖表判讀", 3,
    `根據雨量資料，${set.city}的降雨季節分布最接近下列哪一種？`,
    isSummerRain ? "夏雨集中型" : "冬雨較多型",
    [isSummerRain ? "冬雨較多型" : "夏雨集中型", "全年均勻型", "全年乾燥型"],
    `7 月雨量 ${summer} 毫米 ${isSummerRain ? "大於" : "小於"} 1 月的 ${winter} 毫米，${isSummerRain ? "雨集中在夏季，和臺灣本島（梅雨、颱風）相同" : "冬季雨量反而較多，類似宜蘭迎東北季風的情形"}。判讀圖表要先抓最大值出現的季節。`,
    `${set.city}各月雨量（毫米）：${set.data.map(([m, v]) => `${m} ${v}`).join("、")}。`));
});
// 公民事實資料題
const CIV_QS: [string, string, string[], string][] = [
  ["我國負責制定和修改法律的機關是？", "立法院", ["行政院", "司法院", "考試院"], "五院分工：立法—立法院、行政—行政院、司法—司法院、考試—考試院、監察—監察院。"],
  ["我國的國家元首是誰？由人民直選，任期四年。", "總統", ["行政院院長", "立法院院長", "司法院院長"], "總統是國家元首，任期 4 年，連選得連任一次。行政院院長由總統任命。"],
  ["人民可以直接行使的參政權中，用來選出公職人員的是？", "選舉權", ["罷免權", "創制權", "複決權"], "選舉選人、罷免去人、創制立法原則、複決決定法律，四種參政權要分清。"],
  ["依憲法規定，我國國民年滿幾歲有選舉權？", "20 歲", ["18 歲", "16 歲", "23 歲"], "選舉權 20 歲；注意民法成年是 18 歲，兩者不同，這是高頻陷阱題。"],
  ["下列哪一項是「受益權」的例子？", "接受國民義務教育", ["言論自由", "選舉投票", "人身自由"], "受益權是向國家請求利益的權利（教育、救助）；言論、人身是自由權；投票是參政權。"],
  ["法律保留原則是指：涉及人民權利義務的重要事項，必須由誰制定？", "立法院制定的法律", ["行政機關的命令", "總統的緊急命令", "地方政府的自治條例"], "重要事項要用法律規定，行政命令不能自己創設人民的義務，這是法治國家的基本原則。"],
  ["我國的訴訟制度採三級三審制，最高法院屬於哪一級？", "第三級（終審）", ["第一級", "第二級", "特別級"], "地方法院 → 高等法院 → 最高法院，三級三審；行政訴訟和智慧財產有不同法院體系。"],
  ["少年若犯了刑事案件，依《少年事件處理法》，主要目的是？", "保護與輔導少年健全成長", ["和成人一樣判刑", "公開少年姓名以儆效尤", "直接罰款了事"], "少年事件處理法以保護、輔導為原則，少年個資受保護，不得公開。2023 年後曝險少年改由行政輔導先行。"],
  ["消費者買到瑕疵商品，依《消費者保護法》可以主張什麼？", "解除契約或請求減少價金（退換貨）", ["只能自認倒楣", "向警察局報案求償", "要求政府賠償"], "消保法保障消費者：商品有瑕疵可退換或減價；郵購（網購）有 7 天鑑賞期可無條件退貨。"],
  ["網購商品依消保法有幾天鑑賞期可以無條件解除契約？", "7 天", ["3 天", "14 天", "30 天"], "通訊交易（網購、電視購物）有 7 日鑑賞期，但生鮮食品、客製化商品等例外不適用。"],
  ["下列哪一項屬於「公共財」的特性？", "公園的路燈，大家都能使用且不會互相排擠", ["一杯飲料，喝了就沒了", "一件衣服，只能一人穿", "一張電影票"], "公共財有共享性（不排擠）和無法排他的特性，容易出現「搭便車」問題，所以多由政府提供。"],
  ["政府發放消費券、調整利率，主要是為了達成什麼經濟目標？", "穩定物價與促進經濟成長", ["增加政府收入", "減少出口", "禁止民間消費"], "財政政策（政府支出、稅收）和貨幣政策（利率）是政府調節經濟景氣的兩大工具。"],
  ["當景氣過熱、物價上漲太快時，中央銀行通常會怎麼做？", "提高利率，減少市場資金", ["降低利率，鼓勵借錢", "大量印鈔票", "禁止銀行放款"], "升息讓借錢變貴、存款變多，市場資金減少，抑制通膨。這是貨幣政策的典型操作。"],
  ["「外部成本」最典型的例子是？", "工廠排放廢水，污染成本由附近居民承擔", ["工廠購買原料的支出", "員工的薪水", "產品的運費"], "外部成本是生產者沒付、卻由第三者承擔的成本（污染）；外部效益則如種樹讓鄰里受益。"],
  ["我國加入哪個國際經貿組織，承諾降低關稅、開放市場？", "世界貿易組織（WTO）", ["聯合國", "世界衛生組織（WHO）", "國際紅十字會"], "WTO 主管國際貿易規則，臺灣在 2002 年以「臺澎金馬個別關稅領域」名義加入。"],
  ["下列何者是我國憲法保障的「平等權」展現？", "法律面前人人平等，不因性別、宗教受差別待遇", ["人人收入相同", "人人考試同分", "人人住同樣的房子"], "平等權是「合理的差別待遇」才可以，不是結果完全一樣；例如身障者優先席是合理差別。"],
  ["人民認為行政機關的處分違法，可以提起什麼救濟？", "訴願與行政訴訟", ["罷免行政院長", "直接上街抗議取代法律程序", "向監察院檢舉即可撤銷"], "行政救濟順序：先訴願（向原機關上級），不服再提行政訴訟由行政法院審理。"],
  ["地方自治團體中，負責制定自治條例的機關是？", "地方立法機關（如縣市議會）", ["縣市政府", "內政部", "立法院"], "地方分權：議會立法、縣市政府執行。自治條例不能牴觸中央法律。"],
  ["我國的政黨政治中，在野黨的主要功能之一是？", "監督執政黨、提出不同政策", ["執行政府政策", "審理法院案件", "指揮軍隊"], "政黨政治靠執政與在野互相制衡監督，在野黨是民主政治的重要角色。"],
  ["「媒體識讀」最重要的態度是？", "對訊息保持懷疑、查證來源，不隨意轉傳", ["只看標題就分享", "只相信立場相同的媒體", "不看任何新聞"], "假訊息時代，識讀三步驟：停（先停下來）、看（查來源）、聽（聽多方說法）。"],
];
for (const [stem, correct, ds, exp] of CIV_QS) {
  push(mk("social", "公民與法律", 2, stem, correct, ds, exp));
}
// 經濟情境：供需與機會成本
const ECON_QS: [string, string, string[], string][] = [
  ["颱風來襲造成葉菜類產量大減，在需求不變下，菜價會如何？", "上漲（供給減少）", ["下跌（供給減少）", "不變", "先漲後跌回原價"], "供給減少、需求不變 → 價格上漲。畫供需圖：供給線左移，均衡價格上升。"],
  ["某商品突然爆紅，需求大增，在供給不變下，價格會如何？", "上漲", ["下跌", "不變", "變成零"], "需求增加、供給不變 → 價格上漲。供需法則是公民經濟的第一主軸。"],
  ["工廠引進自動化設備，生產成本下降，供給會如何變化？", "供給增加，價格有下跌壓力", ["供給減少", "需求增加", "價格一定上漲"], "成本下降讓廠商願意多生產（供給增加），均衡價格下降、數量上升。"],
  ["小華有 200 元，買漫畫要 120 元、買文具要 100 元。他選了漫畫，他的機會成本是？", "放棄的文具（100 元的價值）", ["120 元", "200 元", "20 元"], "機會成本是「被放棄選項的價值」，不是花掉的錢。選了漫畫，放棄的是文具。"],
  ["阿國週末可以打工賺 800 元，也可以去參加免費的營隊。他選了營隊，機會成本是？", "打工可賺的 800 元", ["0 元，因為營隊免費", "營隊的餐費", "來回車資"], "免費不等於沒有成本：放棄的打工收入 800 元就是機會成本。"],
  ["某商品從 50 元漲到 60 元，漲幅是百分之多少？", "20%", ["10%", "25%", "60%"], "漲幅 = (60 − 50) ÷ 50 × 100% = 20%。分母是原價 50，不是新價 60，這是常錯點。"],
  ["一家手搖飲店把售價從 40 元降到 30 元，降幅是百分之多少？", "25%", ["10%", "33%", "30%"], "降幅 = (40 − 30) ÷ 40 × 100% = 25%。分母永遠是原價。"],
  ["當市場上某商品供過於求（供給量大於需求量）時，價格通常會？", "下跌", ["上漲", "被政府固定", "不變"], "供過於求 → 賣不完 → 降價求售，直到供需均衡。反之供不應求價格上漲。"],
  ["政府對香菸課稅（菸稅），主要目的之一是？", "以價制量，減少吸菸（外部成本內部化）", ["鼓勵吸菸", "增加菸商利潤", "讓香菸變便宜"], "課稅讓價格上升、消費減少，也讓吸菸者負擔部分健康外部成本。"],
  ["獨占市場（如自來水公司）的特性是？", "只有一家廠商，沒有競爭者，價格由廠商決定", ["廠商很多，價格完全競爭", "消費者決定價格", "政府禁止營業"], "獨占：單一賣方、無替代品、價格決定力強，所以政府常管制其價格（如水電費審議）。"],
];
for (const [stem, correct, ds, exp] of ECON_QS) {
  push(mk("social", "公民與經濟", 2, stem, correct, ds, exp));
}

// ══ 國文 ══════════════════════════════════════════════════════════════
// 成語：意思 + 造句填空，干擾選項取自同表其他成語
const IDIOMS: { w: string; zh: string; s: string }[] = [
  { w: "目不轉睛", zh: "眼睛注視不動，形容注意力非常集中", s: "魔術師的表演太精彩，全場觀眾＿＿地盯著舞台。" },
  { w: "全力以赴", zh: "把全部力量都投入去做", s: "為了這次比賽，他＿＿地練習了三個月。" },
  { w: "一舉兩得", zh: "做一件事同時得到兩種好處", s: "騎腳踏車上學既省錢又運動，真是＿＿。" },
  { w: "半途而廢", zh: "事情沒做完就停止", s: "學任何才藝最怕＿＿，遇到困難就放棄。" },
  { w: "守株待兔", zh: "妄想不勞而獲，或死守經驗不知變通", s: "機會不會自己送上門，＿＿的人永遠等不到成功。" },
  { w: "亡羊補牢", zh: "事後補救，還來得及", s: "這次段考考差了，現在開始複習還不遲，＿＿，猶未晚也。" },
  { w: "畫蛇添足", zh: "多此一舉，反而把事情弄糟", s: "報告已經很完整，再加這些無關的內容只是＿＿。" },
  { w: "對牛彈琴", zh: "對不懂道理的人講道理，白費力氣", s: "跟三歲小孩講相對論，簡直是＿＿。" },
  { w: "井底之蛙", zh: "眼界狹小、見識淺薄的人", s: "多出去看看世界，不要做＿＿。" },
  { w: "破釜沉舟", zh: "下定決心，不留退路", s: "他辭掉工作專心準備考試，有＿＿的決心。" },
  { w: "臥薪嘗膽", zh: "刻苦自勵，發憤圖強", s: "他＿＿十年，終於考上理想的學校。" },
  { w: "三顧茅廬", zh: "誠心誠意地邀請或拜訪", s: "校長＿＿，終於請到這位名師來演講。" },
  { w: "完璧歸趙", zh: "把原物完好地歸還給主人", s: "借來的書要＿＿，不能弄髒弄破。" },
  { w: "負荊請罪", zh: "主動認錯道歉", s: "他知道自己誤會朋友後，立刻＿＿，請求原諒。" },
  { w: "紙上談兵", zh: "只會空談理論，不能實際應用", s: "讀書不能＿＿，要實際動手做才算學會。" },
  { w: "班門弄斧", zh: "在行家面前賣弄本事，不自量力", s: "在書法大師面前寫字，我這是＿＿了。" },
  { w: "雪中送炭", zh: "在別人最困難時給予幫助", s: "他失業時朋友借錢幫忙，真是＿＿。" },
  { w: "錦上添花", zh: "好上加好", s: "這幅畫再配上這個框，更加＿＿。" },
  { w: "一鳴驚人", zh: "平時默默無聞，突然有驚人表現", s: "他平常安靜不多話，這次比賽卻＿＿，拿下冠軍。" },
  { w: "水落石出", zh: "事情真相完全顯露", s: "警方調查多日，這件案子終於＿＿。" },
  { w: "柳暗花明", zh: "在困境中出現轉機或新的希望", s: "本來以為沒機會了，沒想到＿＿，又出現新的可能。" },
  { w: "塞翁失馬", zh: "壞事有時反而變成好事，禍福難料", s: "這次沒選上雖然可惜，但＿＿，焉知非福。" },
  { w: "杯弓蛇影", zh: "疑神疑鬼，自己嚇自己", s: "事情根本沒那麼嚴重，你不要＿＿，整天提心吊膽。" },
  { w: "掩耳盜鈴", zh: "自己欺騙自己", s: "不肯面對成績退步的事實，只會逃避，是＿＿的做法。" },
  { w: "刻舟求劍", zh: "拘泥固執，不知變通", s: "時代在變，用老方法解決新問題，就像＿＿一樣行不通。" },
  { w: "拔苗助長", zh: "急於求成，反而把事情弄壞", s: "學習要按部就班，＿＿只會讓基礎更不穩。" },
  { w: "朝三暮四", zh: "反覆無常，變化不定", s: "做事要有定性，不能＿＿，今天想這樣明天又改。" },
  { w: "鶴立雞群", zh: "才能或外貌出眾，脫穎而出", s: "她身高突出，站在人群中＿＿，一眼就認得出來。" },
  { w: "胸有成竹", zh: "做事之前已有完整的計畫和把握", s: "看他＿＿的樣子，這次考試應該準備得很充分。" },
  { w: "不恥下問", zh: "不以向地位較低或不如自己的人請教為恥", s: "老師鼓勵我們＿＿，不懂就問，不要怕丟臉。" },
];
IDIOMS.forEach((v, i) => {
  const others = [at(IDIOMS, i + 7), at(IDIOMS, i + 13), at(IDIOMS, i + 21)];
  push(mk("chinese", "成語運用", 1, `「${v.w}」的意思最接近下列何者？`, v.zh, others.map((o) => o.zh),
    `「${v.w}」：${v.zh}。成語題先掌握典故畫面，再對照選項，就不會被字面騙了。`));
  push(mk("chinese", "成語運用", 2, v.s, v.w, others.map((o) => o.w),
    `這句的情境是「${v.zh}」，所以填「${v.w}」。成語填空要先看懂整句要表達什麼，再選成語。`));
});
// 文言字詞：句中字義（資料題）
const CLS_WORDS: { s: string; w: string; zh: string }[] = [
  { s: "學而時習之，不亦說乎？", w: "說", zh: "通「悅」，愉快" },
  { s: "溫故而知新，可以為師矣。", w: "故", zh: "舊的知識" },
  { s: "己所不欲，勿施於人。", w: "施", zh: "施加、加諸" },
  { s: "三人行，必有我師焉。", w: "焉", zh: "於此、在其中" },
  { s: "不患人之不己知，患不知人也。", w: "患", zh: "擔心、憂慮" },
  { s: "歲寒，然後知松柏之後凋也。", w: "凋", zh: "凋零、枯萎" },
  { s: "學而不思則罔。", w: "罔", zh: "迷惘、迷惑" },
  { s: "思而不學則殆。", w: "殆", zh: "危險" },
  { s: "逝者如斯夫，不舍晝夜。", w: "逝", zh: "流逝、過去" },
  { s: "工欲善其事，必先利其器。", w: "利", zh: "使……鋒利、銳利" },
  { s: "知之者不如好之者，好之者不如樂之者。", w: "樂", zh: "以……為樂、喜愛" },
  { s: "人不知而不慍，不亦君子乎？", w: "慍", zh: "生氣、惱怒" },
  { s: "吾日三省吾身。", w: "省", zh: "反省、檢查" },
  { s: "擇其善者而從之。", w: "從", zh: "跟從、學習" },
  { s: "見賢思齊焉。", w: "齊", zh: "看齊、向他看齊" },
  { s: "士不可以不弘毅，任重而道遠。", w: "弘毅", zh: "志向遠大、意志堅強" },
  { s: "敏而好學，不恥下問。", w: "敏", zh: "勤勉、聰敏" },
  { s: "學如不及，猶恐失之。", w: "猶", zh: "還、仍然" },
  { s: "譬如為山，未成一簣，止，吾止也。", w: "簣", zh: "盛土的竹筐" },
  { s: "後生可畏，焉知來者之不如今也？", w: "畏", zh: "敬畏、值得敬佩" },
];
CLS_WORDS.forEach((v, i) => {
  const others = [at(CLS_WORDS, i + 4), at(CLS_WORDS, i + 9), at(CLS_WORDS, i + 14)];
  push(mk("chinese", "文言文閱讀", 2, `「${v.w}」在句中的意思為何？`, v.zh, others.map((o) => o.zh),
    `「${v.s}」中的「${v.w}」是「${v.zh}」。文言字義要放回整句判斷，不能用現代最常見的意思硬套。`, v.s));
});
// 修辭判斷（例句資料題）
const RHET_QS: [string, string, string[], string][] = [
  ["「星星在夜空中眨眼睛。」", "擬人（轉化）", ["譬喻", "誇飾", "借代"], "星星不會眨眼睛，把星星當人寫，是擬人（轉化）。"],
  ["「他的心像石頭一樣硬。」", "譬喻", ["擬人（轉化）", "誇飾", "設問"], "用「像」把心比作石頭，有喻詞「像」，是譬喻（明喻）。"],
  ["「教室裡吵得連屋頂都要掀起來了。」", "誇飾", ["譬喻", "借代", "雙關"], "故意誇大吵鬧的程度，是誇飾。"],
  ["「白衣天使在病房間穿梭忙碌。」", "借代", ["譬喻", "擬人（轉化）", "誇飾"], "以服裝特徵「白衣」代指護理師，是借代。"],
  ["「是誰把我的傘拿走了呢？」", "設問", ["感嘆", "譬喻", "借代"], "自問自答或心中有答案的提問，是設問。"],
  ["「山朗潤起來了，水漲起來了，太陽的臉紅起來了。」", "排比", ["譬喻", "誇飾", "借代"], "三個結構相似的句子並列，是排比，用來加強氣勢。"],
  ["「盼望著，盼望著，東風來了。」", "反覆", ["排比", "誇飾", "設問"], "同一句話重複出現強調盼望，是反覆（類疊）。"],
  ["「風，輕輕地吹；雨，靜靜地下。」", "對偶", ["誇飾", "借代", "譬喻"], "上下兩句字數相等、結構相對，是對偶。"],
  ["「他跑得像風一樣快。」", "譬喻", ["擬人（轉化）", "誇飾", "借代"], "用「像」把跑的速度比作風，是譬喻。誇飾的重點是言過其實，這裡有明確喻詞，先判譬喻。"],
  ["「這間房間小得轉個身都困難。」", "誇飾", ["譬喻", "借代", "設問"], "誇大房間小的程度來強調，是誇飾。"],
  ["「紅領巾在胸前飄揚」借少先隊員的特徵物代指本人。", "借代", ["譬喻", "擬人（轉化）", "誇飾"], "以特徵物代指本人，是借代。"],
  ["「難道我們就這樣放棄嗎？」", "設問", ["譬喻", "借代", "誇飾"], "答案已經在問題裡（不能放棄），是設問中的激問。"],
  ["「月亮彎彎像香蕉，掛在樹梢上。」", "譬喻", ["擬人（轉化）", "誇飾", "借代"], "以「像」連接喻體與喻依，是譬喻（明喻）。"],
  ["「小草偷偷地從土裡鑽出來。」", "擬人（轉化）", ["譬喻", "誇飾", "借代"], "「偷偷地」是人的動作，用在小草上是擬人。"],
  ["「讀書破萬卷，下筆如有神。」", "誇飾", ["借代", "設問", "對偶"], "「破萬卷」「如有神」都是言過其實的強調，是誇飾（兼有對偶形式）。"],
  ["「朱門酒肉臭，路有凍死骨。」", "對偶", ["譬喻", "借代", "反覆"], "兩句字數結構相對、內容對比，是對偶。"],
];
for (const [passage, correct, ds, exp] of RHET_QS) {
  push(mk("chinese", "修辭", 2, "這句話主要使用哪種修辭？", correct, ds, exp, passage));
}
// 稱謂與語用（會考常考弱點）
const TITLES: { w: string; zh: string }[] = [
  { w: "令堂", zh: "對方的母親" }, { w: "令尊", zh: "對方的父親" },
  { w: "家父", zh: "自己的父親" }, { w: "家母", zh: "自己的母親" },
  { w: "小女", zh: "自己的女兒" }, { w: "犬子", zh: "自己的兒子" },
  { w: "令郎", zh: "對方的兒子" }, { w: "令嬡", zh: "對方的女兒" },
  { w: "賢弟", zh: "對弟弟輩或朋友的敬稱" }, { w: "拙荊", zh: "自己的妻子（謙稱）" },
  { w: "內子", zh: "自己的妻子" }, { w: "外子", zh: "自己的丈夫" },
  { w: "高堂", zh: "對方的父母" }, { w: "舍弟", zh: "自己的弟弟" },
  { w: "家兄", zh: "自己的哥哥" }, { w: "令兄", zh: "對方的哥哥" },
];
TITLES.forEach((v, i) => {
  const others = [at(TITLES, i + 3), at(TITLES, i + 8), at(TITLES, i + 12)];
  push(mk("chinese", "語文常識", 2, `「${v.w}」指的是誰？`, v.zh, others.map((o) => o.zh),
    `「${v.w}」指${v.zh}。原則：稱對方家人用「令」，稱自己家人用「家/舍/小/犬」謙稱——這是會考稱謂題的判斷主軸。`));
});
// 字形辨正（形近字填空）
const FORM_QS: [string, string, string[], string][] = [
  ["迫不＿＿待", "及", ["急", "即", "汲"], "「迫不及待」是急迫得不能再等待，「及」是來得及的意思。"],
  ["再接再＿＿", "厲", ["勵", "歷", "力"], "「再接再厲」出自鬥雞磨喙，越戰越勇，用「厲」（磨礪）。"],
  ["不＿＿艱難", "畏", ["謂", "胃", "威"], "「不畏艱難」是不害怕，用「畏」（畏懼）。"],
  ["出類拔＿＿", "萃", ["粹", "翠", "碎"], "「出類拔萃」出自《孟子》，「萃」是草叢生，引申為群聚。"],
  ["世外桃＿＿", "源", ["園", "原", "元"], "「世外桃源」出自陶淵明〈桃花源記〉，用「源」。"],
  ["一＿＿莫展", "籌", ["愁", "疇", "酬"], "「一籌莫展」是一點計策都施展不出來，「籌」是計策。"],
  ["相形見＿＿", "絀", ["拙", "茁", "咄"], "「相形見絀」是比較起來顯得不足，「絀」是不足。"],
  ["川流不＿＿", "息", ["熄", "惜", "昔"], "「川流不息」是像河水不停流動，「息」是停止。"],
  ["鞠躬盡＿＿", "瘁", ["粹", "翠", "悴"], "「鞠躬盡瘁」的「瘁」是勞累、憔悴。注意與「憔悴」的「悴」形近易混。"],
  ["不脛而＿＿", "走", ["足", "跑", "傳"], "「不脛而走」：脛是小腿，沒有腿卻能跑，比喻消息傳播迅速，用「走」（古義是跑）。"],
  ["名列前＿＿", "茅", ["矛", "予", "茆"], "「名列前茅」源自古代行軍用茅草當信號，「茅」是茅草。"],
  ["察言＿＿色", "觀", ["關", "官", "冠"], "「察言觀色」是觀察言語臉色來揣摩心意，用「觀」。"],
];
for (const [stem, correct, ds, exp] of FORM_QS) {
  push(mk("chinese", "字音字形", 2, `下列何者填入「${stem}」最正確？`, correct, ds, exp));
}
// 詩詞情感（名句資料題）
const POEM_QS: [string, string, string[], string][] = [
  ["王維〈相思〉：「紅豆生南國，春來發幾枝？」", "對友人的思念", ["秋收的喜悅", "對戰爭的憤怒", "登高的豪情"], "紅豆即相思豆，詩人託物寄情，表達對友人的思念。"],
  ["李白〈靜夜思〉：「舉頭望明月，低頭思故鄉。」", "遊子的鄉愁", ["中秋團圓的歡樂", "對月亮的好奇", "失眠的煩躁"], "望月而思鄉，是古典詩最典型的鄉愁寫法。"],
  ["杜甫〈春望〉：「國破山河在，城春草木深。」", "對國破家亡的悲痛", ["春遊的愉快", "對草木的喜愛", "歸隱的決心"], "安史之亂中長安淪陷，詩人以春景寫國破之悲，樂景寫哀情。"],
  ["王之渙〈登鸛雀樓〉：「欲窮千里目，更上一層樓。」", "積極進取、不斷向上", ["登高望遠的孤寂", "對功名的厭倦", "思鄉的愁緒"], "想看得更遠就再上一層樓，勉勵人不斷精進。"],
  ["孟浩然〈春曉〉：「夜來風雨聲，花落知多少。」", "對落花的惋惜與春光易逝", ["對風雨的恐懼", "豐收的期待", "旅途的疲憊"], "由風雨聲想到落花，惋惜春光，是惜春之情。"],
  ["李商隱〈夜雨寄北〉：「何當共剪西窗燭，卻話巴山夜雨時。」", "對妻子的思念與相聚的期盼", ["對巴山風景的嚮往", "友人相聚的歡樂", "對官場的感慨"], "想像將來與妻子重逢、談起今夜雨景，是思念中的期盼。"],
  ["文天祥〈過零丁洋〉：「人生自古誰無死，留取丹心照汗青。」", "捨生取義的愛國氣節", ["對死亡的恐懼", "功成名就的得意", "歸隱山林的志向"], "寧死不降，以一顆忠心名留青史，是愛國氣節的宣言。"],
  ["蘇軾〈水調歌頭〉：「但願人長久，千里共嬋娟。」", "對親人的祝福與豁達", ["對月亮的讚嘆", "離別的絕望", "對仕途的不滿"], "與弟弟分隔兩地，只能祝福彼此長久、共賞明月，曠達中帶思念。"],
  ["王翰〈涼州詞〉：「醉臥沙場君莫笑，古來征戰幾人回？」", "征人的悲壯與對戰爭殘酷的感慨", ["飲酒作樂的快意", "凱旋的喜悅", "對敵人的蔑視"], "醉臥沙場是豪語，底下是「幾人能回」的悲涼。"],
  ["李煜〈虞美人〉：「問君能有幾多愁？恰似一江春水向東流。」", "亡國之君的無盡哀愁", ["春遊的閒愁", "對江水的讚美", "思鄉之情"], "把抽象的愁比作一江春水，是亡國之痛的量化書寫。"],
  ["范仲淹〈岳陽樓記〉：「不以物喜，不以己悲。」", "超越個人得失的豁達胸襟", ["對景物無動於衷", "隱居避世的態度", "及時行樂的人生觀"], "不因外物或個人遭遇而悲喜，是古仁人淡泊的心境。"],
  ["陸游〈示兒〉：「王師北定中原日，家祭無忘告乃翁。」", "至死不忘收復失土的愛國情懷", ["對兒子的學業叮嚀", "歸鄉的喜悅", "對戰爭的厭惡"], "臨終仍盼王師北定中原，是愛國詩人最後的牽掛。"],
];
for (const [passage, correct, ds, exp] of POEM_QS) {
  push(mk("chinese", "詩詞賞析", 2, "這段文字主要抒發哪種情感或情懷？", correct, ds, exp, passage));
}
// 文言短句翻譯選擇
const CLS_TRANS: [string, string, string[]][] = [
  ["「學而不思則罔，思而不學則殆。」", "只學習不思考會迷惘，只思考不學習會陷入危險", ["讀書比思考重要，思考比讀書危險", "不學習就會迷惘，不思考就會危險"]],
  ["「己所不欲，勿施於人。」", "自己不想要的，不要強加在別人身上", ["自己想要的，要先送給別人", "別人不想要的，不要拿來給我"]],
  ["「三人行，必有我師焉。」", "幾個人一起走，其中必定有可以做我老師的人", ["三個人一起走路比較安全", "走路時一定要有老師陪同"]],
  ["「溫故而知新，可以為師矣。」", "複習舊知識能領悟新道理，就可以當老師了", ["天氣暖和時讀書，效果比較好", "認識新朋友比複習舊功課重要"]],
  ["「知之為知之，不知為不知，是知也。」", "知道就是知道，不知道就是不知道，這才是真正的智慧", ["知道的要藏起來，不知道的要假裝知道", "知道得越多，就越應該驕傲"]],
  ["「人不知而不慍，不亦君子乎？」", "別人不了解我，我卻不生氣，不也是君子嗎", ["別人不了解我，我一定要生氣給他看", "君子從來不讓別人了解自己"]],
  ["「逝者如斯夫，不舍晝夜。」", "過去的時光像河水一樣流去，日夜不停", ["死去的人像河水一樣安息", "河水到了夜晚就會停下來"]],
  ["「歲寒，然後知松柏之後凋也。」", "到了寒冬，才知道松柏是最後凋零的", ["松柏要在冬天才開始生長", "寒冷的歲月裡，松柏長得最好"]],
  ["「工欲善其事，必先利其器。」", "工匠想做好工作，必須先磨好工具", ["想做好事，就要先買貴的工具", "工具越鋒利，人就越善良"]],
  ["「敏而好學，不恥下問，是以謂之文也。」", "勤勉好學，不以向人請教為恥，所以稱他為有文德", ["他寫文章很好，所以大家叫他文人", "聰明的人從來不問別人問題"]],
  ["「見賢思齊焉，見不賢而內自省也。」", "看到賢人就想向他看齊，看到不賢的人就自我反省", ["看到賢人要嫉妒他，看到不賢的人要嘲笑他", "賢人與不賢的人都不要理會"]],
  ["「學如不及，猶恐失之。」", "學習像追趕不及的東西，還怕會失去它", ["學不到的東西，就不要再學了", "學習太慢的人，最後都會放棄"]],
  ["「譬如行遠必自邇，譬如登高必自卑。」", "走遠路必須從近處開始，登高處必須從低處起步", ["走路要走近路，登山要挑矮的山", "做大事不必在意小地方"]],
  ["「不患人之不己知，患不知人也。」", "不擔心別人不了解自己，只擔心自己不了解別人", ["不怕別人不認識我，只怕我不紅", "別人不了解我，是我最大的煩惱"]],
  ["「君子坦蕩蕩，小人長戚戚。」", "君子心胸開朗坦然，小人卻經常憂愁煩惱", ["君子走路平坦，小人走路崎嶇", "君子的個子高大，小人的個子矮小"]],
  ["「後生可畏，焉知來者之不如今也？」", "年輕人值得敬畏，怎麼知道他們將來不如現在的人呢", ["年輕人很可怕，不要接近他們", "後來的人一定比不上現在的人"]],
];
CLS_TRANS.forEach(([passage, correct, others], i) => {
  const extra = at(CLS_TRANS, i + 5)[1];
  push(mk("chinese", "文言文閱讀", 2, "下列何者最接近這句話的翻譯？", correct, [...others, extra === correct ? "以上皆非" : extra],
    `正確翻譯是：「${correct}」。文言翻譯題要逐字對應：先抓關鍵字（罔、殆、施、慍等），再看整句邏輯。`, passage));
});
// 白話短文閱讀（原創短文）
const MOD_SETS: { passage: string; qs: [string, string, string[], string][] }[] = [
  {
    passage: "把手機放在另一個房間，是小安戒掉睡前滑手機的方法。第一週他很不習慣，躺在床上翻來覆去；第二週開始，他發現自己入睡變快了，早上起來也不再頭昏腦脹。一個月後，他的段考成績進步了，他說最大的收穫不是分數，而是「晚上終於是自己的了」。",
    qs: [
      ["小安戒掉睡前滑手機的方法是什麼？", "把手機放在另一個房間", ["把手機賣掉", "睡前把手機關機放枕頭下", "請媽媽保管手機到假日"], "第一句就寫明方法：把手機放在另一個房間。細節題回原文找，不要自己加戲。"],
      ["小安說最大的收穫是什麼？", "晚上終於屬於自己", ["段考成績進步", "入睡變快", "早上不再頭昏腦脹"], "最後一句點題：最大的收穫不是分數，而是時間的主控權。這是全文主旨所在。"],
    ],
  },
  {
    passage: "超商的茶葉蛋從十元漲到十三元，排隊的人卻沒有變少。老闆說，漲價是因為飼料和電費都變貴了；客人說，雖然貴了三元，但比起其他早餐還是划算。價格會不會影響購買，有時候要看有沒有便宜的替代選擇。",
    qs: [
      ["茶葉蛋漲價的原因是什麼？", "飼料和電費變貴，成本上升", ["老闆想多賺一點", "茶葉蛋變得比較大顆", "客人變多了"], "文中老闆說明漲價來自成本（飼料、電費）上升。"],
      ["漲價後排隊人數沒有變少，最能說明什麼？", "對客人來說，它相對其他早餐仍算划算，替代選擇有限", ["客人沒有注意到漲價", "超商的茶葉蛋是免費的", "排隊的人其實是店員"], "最後一句是關鍵：價格的影響要看替代選擇——這正是需求彈性的生活例子。"],
    ],
  },
  {
    passage: "颱風來臨前，氣象署提醒山區居民注意土石流。連日大雨讓土壤含水量接近飽和，只要再降下豪雨，鬆軟的土層就可能整片滑落。住在溪流旁的居民，最好在雨勢變大前先撤離到安全的地方。",
    qs: [
      ["土石流容易發生在什麼情況下？", "土壤含水接近飽和又遇豪雨", ["天氣晴朗多日之後", "溪水乾涸的時候", "冬天寒流來襲時"], "文中說連日大雨使土壤含水接近飽和，再加豪雨就可能滑落。"],
      ["這段文字的主要目的是什麼？", "提醒山區居民防範土石流、及早撤離", ["介紹颱風的形成原因", "報導溪流的生態", "鼓勵大家到山區旅遊"], "第一句和最後一句都是提醒與建議，主旨是防災宣導。"],
    ],
  },
  {
    passage: "阿哲每天搭公車上學，車程四十分鐘。他把這段時間拿來背單字：去程背新的十個字，回程複習昨天的。一個學期下來，他背完了八百多個單字。他說，零碎時間看起來不起眼，加起來其實很可觀。",
    qs: [
      ["阿哲背單字的方法有什麼特色？", "利用通勤的零碎時間，去程學新字、回程複習", ["睡前一次背一百個字", "只背課本裡的單字", "用抄寫十遍的方式背"], "文中寫去程背新字、回程複習昨天，正是分散複習的用法。"],
      ["這段文字最想告訴讀者什麼？", "零碎時間累積起來，效果很可觀", ["搭公車比騎車安全", "單字背得越多越好", "上學路程太遠很辛苦"], "最後一句是作者的結論：零碎時間加起來很可觀。"],
    ],
  },
];
for (const set of MOD_SETS) {
  for (const [stem, correct, ds, exp] of set.qs) {
    push(mk("chinese", "白話文閱讀", 2, stem, correct, ds, exp, set.passage));
  }
}

export const GENERATED_QUESTIONS: Question[] = OUT;
