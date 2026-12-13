// Curated practice bank for 國三會考 prep, authored against the Taiwan
// 國中 108課綱 scope. Teaching material only — no user data lives here.
// Each question: 4 options, one correct answer, and a written 解析.

import { GENERATED_QUESTIONS } from "./bank-gen";
import { CAP_QUESTIONS } from "./bank-cap";
import { CAP_ANNOTATIONS } from "./bank-annotations";
import { LISTENING_BANK_40 } from "./bank-listening";
import { WEB_QUESTIONS } from "./bank-web";
import { T09_QUESTIONS } from "./bank-t09";

export type SubjectKey = "math" | "chinese" | "english" | "science" | "social";

export interface Question {
  key: string;
  subject: SubjectKey;
  chapter: string;
  // CAP v2 (sixth task, 2026-11-28): rule-classified 主題. Weak-point
  // stats group by subject + topic; questions without a topic (built-in
  // and generated banks) group by chapter instead.
  topic?: string;
  // CAP v2 quarantined items stay in the bank file for the record but are
  // never served: figure/chart questions, ambiguous blank positions, a
  // stem referencing a diagram that is not in the text, etc.
  quarantined?: boolean;
  quarantine_reason?: string;
  // 文言文註解 recovered verbatim from the official papers
  // (bank-annotations.ts): term + 白話 gloss pairs printed beside the
  // passage in the real exam paper. Only 36 CAP questions carry them;
  // the client renders a 註解 block in the explanation area only when
  // this is present and non-empty.
  annotations?: { term: string; gloss: string }[];
  // Web bank (bank-web.ts, 2026-11-29 merge): rows carry a `kind`.
  // "choice" is the default everywhere else (built-in / generated / CAP
  // rows omit it). "listening" rows (225, English) carry a `script` and
  // `category` but NO recorded audio yet — they are never served
  // anywhere until MP3s exist (see questionsFor). "fill_in" rows (112,
  // math) have no options and `answerIndex: null`; they carry `answer`,
  // `acceptedAnswers` and `unit`, and are served ONLY in mock exams,
  // whose player has a text input and fill grading — the lesson player
  // is tap-to-answer only, so fill-ins never enter lessons.
  kind?: "choice" | "listening" | "fill_in";
  script?: string;
  category?: string;
  answer?: string;
  acceptedAnswers?: string[];
  unit?: string;
  // English cloze （克漏字）: 25 web questions (5 articles × 5 blanks)
  // whose stems never say WHICH blank they ask about ("Which word is
  // best for ______?" or no trailer at all). The conversion verified
  // each question's options fit exactly one blank and the questions
  // sit in blank order inside their article group, so the merge below
  // stamps the 1-based target as `blankIndex`; the client highlights
  // that gap in the stem and labels it 第 N 格.
  blankIndex?: number;
  difficulty: 1 | 2 | 3;
  stem: string;
  passage?: string;
  options: string[];
  answerIndex: number | null;
  explanation: string;
}

export const SUBJECTS: {
  key: SubjectKey;
  name: string;
  color: string;
  soft: string;
  priority: number;
  note: string;
}[] = [
  { key: "math", name: "數學", color: "#e05252", soft: "#fdeeee", priority: 1, note: "最優先補強" },
  { key: "chinese", name: "國文", color: "#7c5cbf", soft: "#f1ecfb", priority: 2, note: "閱讀與文言文" },
  { key: "science", name: "自然", color: "#3d9970", soft: "#e9f6ef", priority: 3, note: "理化計算是關鍵" },
  { key: "social", name: "社會", color: "#b07d2b", soft: "#faf2e2", priority: 4, note: "靠理解與整理" },
  { key: "english", name: "英文", color: "#0f766e", soft: "#e6f4f2", priority: 5, note: "保持手感即可" },
];

export const QUESTIONS: Question[] = [
  // ── 數學 ──────────────────────────────────────────────
  {
    key: "m-func-1",
    subject: "math",
    chapter: "一次函數",
    difficulty: 1,
    stem: "已知一次函數 y = 3x − 5，當 x = 4 時，y 的值為何？",
    options: ["7", "12", "−7", "17"],
    answerIndex: 0,
    explanation: "把 x = 4 代入：y = 3×4 − 5 = 12 − 5 = 7。代入法是函數題最基本也最穩的第一步。",
  },
  {
    key: "m-func-2",
    subject: "math",
    chapter: "一次函數",
    difficulty: 2,
    stem: "直線 y = −2x + 6 與 x 軸的交點座標為何？",
    options: ["(0, 6)", "(3, 0)", "(−3, 0)", "(6, 0)"],
    answerIndex: 1,
    explanation: "與 x 軸交點的 y 座標為 0。令 0 = −2x + 6，解得 x = 3，所以交點是 (3, 0)。記住：x 軸交點令 y=0，y 軸交點令 x=0。",
  },
  {
    key: "m-quad-1",
    subject: "math",
    chapter: "一元二次方程式",
    difficulty: 2,
    stem: "方程式 x² − 5x + 6 = 0 的兩根為何？",
    options: ["x = 1 或 6", "x = 2 或 3", "x = −2 或 −3", "x = 5 或 6"],
    answerIndex: 1,
    explanation: "因式分解：找兩個數相乘得 +6、相加得 −5，就是 −2 和 −3。所以 (x−2)(x−3) = 0，兩根為 2 和 3。",
  },
  {
    key: "m-quad-2",
    subject: "math",
    chapter: "二次函數",
    difficulty: 2,
    stem: "二次函數 y = (x − 2)² + 3 的頂點座標為何？",
    options: ["(−2, 3)", "(2, −3)", "(2, 3)", "(−2, −3)"],
    answerIndex: 2,
    explanation: "頂點式 y = a(x − h)² + k 的頂點是 (h, k)。這裡 h = 2、k = 3，頂點為 (2, 3)。注意括號內是減號，所以 h 是正的。",
  },
  {
    key: "m-geo-1",
    subject: "math",
    chapter: "圓與幾何",
    difficulty: 2,
    stem: "一個圓的半徑為 7 公分，其圓周長約為多少公分？（π 以 22/7 計算）",
    options: ["22 公分", "44 公分", "154 公分", "88 公分"],
    answerIndex: 1,
    explanation: "圓周長 = 2πr = 2 × (22/7) × 7 = 44 公分。別和面積公式 πr² 搞混：周長是一次方，面積是平方。",
  },
  {
    key: "m-geo-2",
    subject: "math",
    chapter: "相似形",
    difficulty: 3,
    stem: "兩個相似三角形對應邊長比為 2 : 3，則它們的面積比為何？",
    options: ["2 : 3", "4 : 9", "8 : 27", "√2 : √3"],
    answerIndex: 1,
    explanation: "相似形面積比 = 邊長比的平方。(2:3)² = 4:9。這是會考愛考的觀念：長度比一次方、面積比平方、體積比立方。",
  },
  {
    key: "m-prob-1",
    subject: "math",
    chapter: "機率",
    difficulty: 1,
    stem: "投擲一枚公正硬幣兩次，兩次都是正面的機率為何？",
    options: ["1/2", "1/3", "1/4", "3/4"],
    answerIndex: 2,
    explanation: "兩次投擲共有 4 種等可能結果：正正、正反、反正、反反。只有「正正」符合，機率 = 1/4。列出所有結果就不會漏。",
  },
  {
    key: "m-num-1",
    subject: "math",
    chapter: "數與式",
    difficulty: 1,
    stem: "計算 √(144) + (−3)² 的值為何？",
    options: ["3", "21", "−21", "15"],
    answerIndex: 1,
    explanation: "√144 = 12；(−3)² = 9（負數平方變正數）。12 + 9 = 21。最常見的錯誤是把 (−3)² 算成 −9。",
  },

  // ── 國文 ──────────────────────────────────────────────
  {
    key: "c-read-1",
    subject: "chinese",
    chapter: "文言文閱讀",
    difficulty: 2,
    passage: "《論語》：「學而不思則罔，思而不學則殆。」",
    stem: "下列何者最接近這句話的意思？",
    options: [
      "只要努力讀書，不必多想",
      "只空想不讀書，就能通達道理",
      "學習與思考必須並重",
      "讀書與思考都沒有用處",
    ],
    answerIndex: 2,
    explanation: "「罔」是迷惘，「殆」是危險。只學不思會迷惘，只思不學會危險，所以孔子強調學思並重。文言文先抓關鍵字義，再看整句邏輯。",
  },
  {
    key: "c-read-2",
    subject: "chinese",
    chapter: "字音字形",
    difficulty: 1,
    stem: "下列各組「」內的字，讀音完全相同的是哪一組？",
    options: ["「差」遣／參「差」不齊", "「樂」在其中／「樂」器", "「行」走／銀「行」", "「重」量／「重」複"],
    answerIndex: 3,
    explanation: "「重量」與「重複」的「重」都讀 ㄓㄨㄥˋ。其餘各組都是破音字：差遣 ㄔㄞ／參差 ㄘ；樂 ㄌㄜˋ／樂器 ㄩㄝˋ；行走 ㄒㄧㄥˊ／銀行 ㄏㄤˊ。",
  },
  {
    key: "c-rhet-1",
    subject: "chinese",
    chapter: "修辭",
    difficulty: 1,
    stem: "「月亮像一彎小船，停泊在夜空的港灣。」這句話主要使用了哪種修辭？",
    options: ["誇飾", "譬喻", "擬人", "借代"],
    answerIndex: 1,
    explanation: "用「像」把月亮比作小船，是譬喻（明喻）。譬喻三要素：喻體（月亮）、喻詞（像）、喻依（小船）都齊全。",
  },
  {
    key: "c-cls-1",
    subject: "chinese",
    chapter: "文言文閱讀",
    difficulty: 3,
    passage: "陶淵明〈桃花源記〉：「土地平曠，屋舍儼然，有良田、美池、桑竹之屬。」",
    stem: "文中「屋舍儼然」的「儼然」最適合解釋為何？",
    options: ["排列整齊的樣子", "高大雄偉的樣子", "破舊不堪的樣子", "隱隱約約的樣子"],
    answerIndex: 0,
    explanation: "「儼然」形容整齊嚴整的樣子。桃花源的屋舍排列整齊，呼應世外桃源井然有序的氛圍。文言字詞要放回句子的情境判斷。",
  },
  {
    key: "c-mod-1",
    subject: "chinese",
    chapter: "白話文閱讀",
    difficulty: 2,
    passage: "「真正的勇敢，不是不感到害怕，而是帶著害怕，仍然向前走。」",
    stem: "這句話主要想表達什麼？",
    options: [
      "勇敢的人從不害怕",
      "害怕時應該立刻停下",
      "面對恐懼仍能行動，才是勇敢",
      "向前走就能消除一切恐懼",
    ],
    answerIndex: 2,
    explanation: "句子用「不是……而是……」的句式重新定義勇敢：重點不在沒有恐懼，而在帶著恐懼行動。閱讀題看到轉折句式，答案通常在「而是」之後。",
  },
  {
    key: "c-idiom-1",
    subject: "chinese",
    chapter: "成語運用",
    difficulty: 2,
    stem: "下列成語運用最恰當的是哪一句？",
    options: [
      "他考試作弊被抓，真是差強人意",
      "這間老店生意興隆，客人絡繹不絕",
      "弟弟把房間弄得亂七八糟，真是井井有條",
      "他不學無術，卻能口若懸河地通過面試",
    ],
    answerIndex: 1,
    explanation: "「絡繹不絕」形容人車連續不斷，用在客人多的老店恰當。「差強人意」指大致令人滿意，不能用在作弊；「井井有條」與亂七八糟矛盾；「不學無術」與「口若懸河」語意不合。",
  },

  // ── 英文 ──────────────────────────────────────────────
  {
    key: "e-tense-1",
    subject: "english",
    chapter: "時態",
    difficulty: 1,
    stem: "She ______ to school by bus every day.",
    options: ["go", "goes", "went", "going"],
    answerIndex: 1,
    explanation: "「every day」表示習慣，主詞 She 是第三人稱單數，動詞要加 -es，所以用 goes。看到 every day / usually 這類字，先想「現在簡單式」。",
  },
  {
    key: "e-tense-2",
    subject: "english",
    chapter: "時態",
    difficulty: 2,
    stem: "I ______ my homework when my mom came home last night.",
    options: ["do", "did", "was doing", "have done"],
    answerIndex: 2,
    explanation: "「when + 過去式」表示短動作打斷長動作：媽媽回家（短）時，我正在寫功課（長），長動作用過去進行式 was doing。",
  },
  {
    key: "e-vocab-1",
    subject: "english",
    chapter: "單字",
    difficulty: 1,
    stem: "The library is a ______ place. Everyone reads quietly there.",
    options: ["noisy", "quiet", "crowded", "dirty"],
    answerIndex: 1,
    explanation: "後句說大家都安靜地閱讀，所以圖書館是 quiet（安靜的）。文意題要用後面的句子找線索，不要只看空格前後。",
  },
  {
    key: "e-gram-1",
    subject: "english",
    chapter: "文法",
    difficulty: 2,
    stem: "This book is ______ than that one.",
    options: ["interesting", "more interesting", "most interesting", "interestinger"],
    answerIndex: 1,
    explanation: "有 than 就是比較級。interesting 是長字（多音節），比較級要用 more + 原形：more interesting。短字才加 -er。",
  },
  {
    key: "e-read-1",
    subject: "english",
    chapter: "閱讀測驗",
    difficulty: 2,
    passage: "Tom gets up at 6:30 every morning. He rides his bike to school because his house is near the school. After school, he plays basketball with his friends.",
    stem: "How does Tom go to school?",
    options: ["By bus", "By bike", "On foot", "By train"],
    answerIndex: 1,
    explanation: "文中寫 \"He rides his bike to school\"，所以是騎腳踏車。閱讀題答案幾乎都在原文裡，回頭找關鍵句最穩。",
  },
  {
    key: "e-pass-1",
    subject: "english",
    chapter: "被動式",
    difficulty: 3,
    stem: "The window ______ by the strong wind last night.",
    options: ["broke", "was broken", "breaks", "is breaking"],
    answerIndex: 1,
    explanation: "窗戶是「被」打破的，要用被動式 be + p.p.；時間是 last night（過去），所以用 was broken。",
  },

  // ── 自然 ──────────────────────────────────────────────
  {
    key: "s-phys-1",
    subject: "science",
    chapter: "電學",
    difficulty: 2,
    stem: "一個電阻為 10 歐姆的電器，接上 20 伏特的電源，通過的電流為多少安培？",
    options: ["0.5 安培", "2 安培", "200 安培", "30 安培"],
    answerIndex: 1,
    explanation: "歐姆定律 V = IR，所以 I = V ÷ R = 20 ÷ 10 = 2 安培。理化計算先寫公式、再代數字、最後看單位，就不容易亂。",
  },
  {
    key: "s-chem-1",
    subject: "science",
    chapter: "莫耳與濃度",
    difficulty: 2,
    stem: "食鹽（NaCl）的莫耳質量約為 58.5 g/mol。58.5 克的食鹽是多少莫耳？",
    options: ["0.5 mol", "1 mol", "2 mol", "58.5 mol"],
    answerIndex: 1,
    explanation: "莫耳數 = 質量 ÷ 莫耳質量 = 58.5 ÷ 58.5 = 1 mol。質量剛好等於莫耳質量時就是 1 莫耳。",
  },
  {
    key: "s-bio-1",
    subject: "science",
    chapter: "遺傳",
    difficulty: 2,
    stem: "豌豆高莖（T）對矮莖（t）為顯性。基因型 Tt 的豌豆自花授粉，子代出現矮莖的機率為何？",
    options: ["0%", "25%", "50%", "75%"],
    answerIndex: 1,
    explanation: "Tt × Tt 的子代基因型比例為 TT : Tt : tt = 1 : 2 : 1。矮莖必須是 tt，機率 = 1/4 = 25%。畫棋盤方格最清楚。",
  },
  {
    key: "s-phys-2",
    subject: "science",
    chapter: "力與運動",
    difficulty: 1,
    stem: "一輛汽車在 2 小時內行駛了 120 公里，它的平均速率為多少？",
    options: ["60 km/h", "120 km/h", "240 km/h", "30 km/h"],
    answerIndex: 0,
    explanation: "平均速率 = 距離 ÷ 時間 = 120 ÷ 2 = 60 km/h。注意題目問的是速率（只有大小），不是速度（有方向）。",
  },
  {
    key: "s-earth-1",
    subject: "science",
    chapter: "板塊與地科",
    difficulty: 1,
    stem: "臺灣位於哪兩個板塊的交界附近，因此地震頻繁？",
    options: [
      "歐亞板塊與太平洋板塊",
      "歐亞板塊與菲律賓海板塊",
      "菲律賓海板塊與印澳板塊",
      "太平洋板塊與北美板塊",
    ],
    answerIndex: 1,
    explanation: "臺灣位於歐亞板塊與菲律賓海板塊的聚合交界，菲律賓海板塊向西北擠壓，才造就中央山脈與頻繁地震。",
  },
  {
    key: "s-chem-2",
    subject: "science",
    chapter: "酸鹼鹽",
    difficulty: 1,
    stem: "下列哪一種水溶液是酸性的？",
    options: ["肥皂水", "檸檬汁", "小蘇打水", "氨水"],
    answerIndex: 1,
    explanation: "檸檬汁含有檸檬酸，pH 小於 7，是酸性。肥皂水、小蘇打水、氨水都是鹼性（pH 大於 7）。",
  },

  // ── 社會 ──────────────────────────────────────────────
  {
    key: "so-hist-1",
    subject: "social",
    chapter: "臺灣史",
    difficulty: 1,
    stem: "1895 年，臺灣因清朝與日本簽訂哪一個條約而被割讓給日本？",
    options: ["南京條約", "馬關條約", "辛丑條約", "天津條約"],
    answerIndex: 1,
    explanation: "甲午戰爭後，清朝與日本簽訂馬關條約，割讓臺灣、澎湖。南京條約是鴉片戰爭後割讓香港，別混淆。",
  },
  {
    key: "so-geo-1",
    subject: "social",
    chapter: "臺灣地理",
    difficulty: 1,
    stem: "臺灣最長的河流是哪一條？",
    options: ["淡水河", "高屏溪", "濁水溪", "大甲溪"],
    answerIndex: 2,
    explanation: "濁水溪全長約 186 公里，是臺灣最長的河流，也是南北氣候的分界參考。高屏溪則是流域面積最大的河流，兩個「最」要分清楚。",
  },
  {
    key: "so-civ-1",
    subject: "social",
    chapter: "公民與法律",
    difficulty: 2,
    stem: "我國負責解釋憲法、統一解釋法令的機關是哪一個？",
    options: ["立法院", "行政院", "司法院大法官", "監察院"],
    answerIndex: 2,
    explanation: "釋憲是司法院大法官的職權。五院分工是公民必考：行政院執行、立法院立法、司法院司法、考試院考試、監察院監察。",
  },
  {
    key: "so-hist-2",
    subject: "social",
    chapter: "中國史",
    difficulty: 2,
    stem: "結束春秋戰國分裂局面、統一度量衡與文字的朝代是哪一個？",
    options: ["漢朝", "唐朝", "秦朝", "隋朝"],
    answerIndex: 2,
    explanation: "秦始皇統一六國後，推行「書同文、車同軌」，統一度量衡與文字。隋朝的功績是開鑿大運河與創立科舉，別搞混。",
  },
  {
    key: "so-geo-2",
    subject: "social",
    chapter: "世界地理",
    difficulty: 2,
    stem: "臺灣的經緯度位置大約落在哪個範圍？",
    options: [
      "北緯 22–25 度，東經 120–122 度",
      "南緯 22–25 度，西經 120–122 度",
      "北緯 35–40 度，東經 135–140 度",
      "北緯 10–15 度，東經 100–105 度",
    ],
    answerIndex: 0,
    explanation: "臺灣本島約在北緯 21.9–25.3 度、東經 120–122 度之間，北回歸線（23.5 度）通過嘉義一帶。這是判斷氣候帶的基礎座標。",
  },
  {
    key: "so-civ-2",
    subject: "social",
    chapter: "公民與經濟",
    difficulty: 2,
    stem: "當某商品價格上升時，依需求法則，在其他條件不變下，消費者對該商品的需求量會如何？",
    options: ["增加", "減少", "不變", "先增後減"],
    answerIndex: 1,
    explanation: "需求法則：價格與需求量呈反向關係——價格上升，需求量減少；價格下降，需求量增加。前提是「其他條件不變」。",
  },
  // ── 數學擴充（第二批） ──────────────────────────────
  { key: "m-num-2", subject: "math", chapter: "數與式", difficulty: 1, stem: "若 |x| = 5，則 x 的值為何？", options: ["5", "−5", "5 或 −5", "0"], answerIndex: 2, explanation: "絕對值表示到原點的距離為 5，x 可以是 5 或 −5，兩個都要寫。" },
  { key: "m-eq-1", subject: "math", chapter: "二元一次方程式", difficulty: 2, stem: "解聯立方程式：x + y = 7，x − y = 3，則 x = ？", options: ["2", "3", "5", "4"], answerIndex: 2, explanation: "兩式相加：2x = 10，所以 x = 5，再代回得 y = 2。加減消去法是最快的。" },
  { key: "m-ineq-1", subject: "math", chapter: "不等式", difficulty: 2, stem: "不等式 2x − 4 > 6 的解為何？", options: ["x > 1", "x > 5", "x < 5", "x > 10"], answerIndex: 1, explanation: "2x > 10，x > 5。移項不變號，除以正數也不變號。" },
  { key: "m-poly-1", subject: "math", chapter: "多項式", difficulty: 2, stem: "(x + 3)(x − 3) 展開後為何？", options: ["x² − 9", "x² + 9", "x² − 6x − 9", "x² + 6x − 9"], answerIndex: 0, explanation: "平方差公式 (a+b)(a−b)=a²−b²，所以結果是 x²−9，中間項會消掉。" },
  { key: "m-sqrt-1", subject: "math", chapter: "根式運算", difficulty: 2, stem: "化簡 √18 為何？", options: ["2√3", "3√2", "9√2", "√9×2 不能化簡"], answerIndex: 1, explanation: "18 = 9×2，√9=3，所以 √18 = 3√2。找最大的完全平方因數是關鍵。" },
  { key: "m-func-3", subject: "math", chapter: "一次函數", difficulty: 2, stem: "一次函數 y = 2x + 1 的圖形通過下列哪一點？", options: ["(1, 2)", "(2, 5)", "(0, 0)", "(−1, 1)"], answerIndex: 1, explanation: "把 (2,5) 代入：2×2+1=5，成立。逐一代入檢查最穩。" },
  { key: "m-geo-3", subject: "math", chapter: "三角形", difficulty: 2, stem: "三角形一個外角等於 110°，其中一個不相鄰內角為 45°，另一個不相鄰內角為何？", options: ["55°", "65°", "70°", "35°"], answerIndex: 1, explanation: "外角定理：外角 = 兩個不相鄰內角和，所以另一角 = 110−45 = 65°。" },
  { key: "m-geo-4", subject: "math", chapter: "四邊形", difficulty: 2, stem: "下列何者一定是平行四邊形的性質？", options: ["對角線互相垂直", "對角線等長", "對邊平行且等長", "四個角都是直角"], answerIndex: 2, explanation: "平行四邊形定義就是兩組對邊平行，且對邊等長、對角相等、對角線互相平分。" },
  { key: "m-stat-1", subject: "math", chapter: "統計", difficulty: 1, stem: "一組資料 3, 7, 5, 9, 5 的中位數為何？", options: ["5", "7", "5.8", "3"], answerIndex: 0, explanation: "先排序：3,5,5,7,9，中間那個是 5。中位數一定要先排序再取中間。" },
  { key: "m-stat-2", subject: "math", chapter: "統計", difficulty: 1, stem: "一組資料 2, 4, 4, 6, 8, 4 的眾數為何？", options: ["2", "4", "6", "8"], answerIndex: 1, explanation: "眾數是出現次數最多的數，4 出現 3 次最多，所以眾數是 4。" },
  { key: "m-quad-3", subject: "math", chapter: "一元二次方程式", difficulty: 3, stem: "用配方法解 x² + 6x + 5 = 0，其中 (x+3)² 會等於多少？", options: ["4", "9", "14", "−4"], answerIndex: 0, explanation: "x²+6x = −5，兩邊加 9：(x+3)² = 4，再開根號 x+3=±2，得 x=−1 或 −5。" },
  { key: "m-prob-2", subject: "math", chapter: "機率", difficulty: 2, stem: "袋中有 3 顆紅球、2 顆白球，隨機抽出一顆是白球的機率為何？", options: ["2/3", "2/5", "3/5", "1/2"], answerIndex: 1, explanation: "總共 5 顆，白球 2 顆，機率 = 2/5。機率 = 符合的數量 ÷ 總數量。" },
  { key: "m-ratio-1", subject: "math", chapter: "比與比例", difficulty: 1, stem: "若 3 : x = 6 : 10，則 x = ？", options: ["3", "5", "6", "9"], answerIndex: 1, explanation: "內項乘積 = 外項乘積：6x = 30，x = 5。" },
  { key: "m-seq-1", subject: "math", chapter: "等差數列", difficulty: 2, stem: "等差數列 5, 9, 13, 17, … 的第 10 項為何？", options: ["37", "41", "45", "49"], answerIndex: 1, explanation: "公差 d=4，a10 = 5 + (10−1)×4 = 5+36 = 41。" },
  // ── 國文擴充 ──────────────────────────────────────
  { key: "c-poem-1", subject: "chinese", chapter: "詩詞賞析", difficulty: 2, passage: "李白〈靜夜思〉：「舉頭望明月，低頭思故鄉。」", stem: "這兩句詩主要抒發哪種情感？", options: ["登高望遠的豪情", "思念故鄉的鄉愁", "對月飲酒的閒適", "送別友人的不捨"], answerIndex: 1, explanation: "「思故鄉」直接點出鄉愁。望月是觸景，思鄉是生情，這是古典詩常見的結構。" },
  { key: "c-cls-2", subject: "chinese", chapter: "文言文閱讀", difficulty: 2, passage: "《孟子》：「天將降大任於是人也，必先苦其心志，勞其筋骨。」", stem: "這段話的主旨為何？", options: ["上天偏愛受苦的人", "磨練是成就大事的必經過程", "勞苦工作才能賺錢", "命運由上天決定無法改變"], answerIndex: 1, explanation: "「必先」強調磨練在先、大任在後，主旨是逆境能鍛鍊人，是勵志名句。" },
  { key: "c-word-1", subject: "chinese", chapter: "字義", difficulty: 1, stem: "「不恥下問」的「恥」字意思為何？", options: ["羞恥、以…為恥", "恥笑別人", "不知羞恥", "榮耀"], answerIndex: 0, explanation: "「不恥下問」是不以向地位低的人請教為恥，形容謙虛好學。" },
  { key: "c-rhet-2", subject: "chinese", chapter: "修辭", difficulty: 2, stem: "「教室裡靜得連一根針掉在地上都聽得見」主要使用哪種修辭？", options: ["譬喻", "誇飾", "轉化", "設問"], answerIndex: 1, explanation: "用誇張的說法強調非常安靜，是誇飾。誇飾是故意言過其實來加強印象。" },
  { key: "c-idiom-2", subject: "chinese", chapter: "成語運用", difficulty: 2, stem: "下列成語何者用來形容「學習不專心、三心二意」最恰當？", options: ["專心致志", "心猿意馬", "全神貫注", "聚精會神"], answerIndex: 1, explanation: "「心猿意馬」比喻心思不定，就像猿跳馬奔一樣難以控制。其餘三個都是專心的意思。" },
  { key: "c-read-3", subject: "chinese", chapter: "白話文閱讀", difficulty: 2, passage: "「時間是最公平的，每個人每天都有二十四小時，差別只在你把時間花在哪裡。」", stem: "作者想強調的重點是什麼？", options: ["時間過得很快", "如何運用時間決定一個人的成就", "每天睡滿八小時很重要", "公平就是每個人都一樣"], answerIndex: 1, explanation: "後半句「差別只在…」是重點：時間總量相同，運用方式才是關鍵。" },
  { key: "c-cls-3", subject: "chinese", chapter: "文言文閱讀", difficulty: 3, passage: "范仲淹〈岳陽樓記〉：「先天下之憂而憂，後天下之樂而樂。」", stem: "這句話展現了作者怎樣的胸懷？", options: ["及時行樂的人生觀", "以天下為己任的擔當", "歸隱山林的志向", "明哲保身的智慧"], answerIndex: 1, explanation: "憂在天下人之前、樂在天下人之後，是把天下福祉放在個人享樂之前的擔當。" },
  { key: "c-gram-1", subject: "chinese", chapter: "語文常識", difficulty: 1, stem: "下列何者是「書信」中對長輩的提稱語？", options: ["台鑒", "膝下", "手足", "賢弟"], answerIndex: 1, explanation: "寫信給父母、祖父母用「膝下」表示敬意。「台鑒」用於平輩或一般收信人。" },
  { key: "c-read-4", subject: "chinese", chapter: "文言文閱讀", difficulty: 2, passage: "《論語》：「三人行，必有我師焉。擇其善者而從之，其不善者而改之。」", stem: "下列解說何者正確？", options: ["三個人中一定有一個是老師", "要學習他人的優點，並反省他人的缺點", "跟三個人同行比較安全", "老師只會出現在三人之中"], answerIndex: 1, explanation: "重點在「擇善而從、不善而改」：每個人都有值得學習或警惕之處。" },
  { key: "c-poem-2", subject: "chinese", chapter: "詩詞賞析", difficulty: 2, passage: "王維〈相思〉：「紅豆生南國，春來發幾枝？願君多采擷，此物最相思。」", stem: "詩中「紅豆」象徵什麼？", options: ["豐收", "相思之情", "南國風光", "友誼長存"], answerIndex: 1, explanation: "紅豆又稱相思豆，詩人借紅豆寄託對友人的思念，是借物抒情。" },
  // ── 英文擴充 ──────────────────────────────────────
  { key: "e-vocab-2", subject: "english", chapter: "單字", difficulty: 1, stem: "It is ______ to say thank you when someone helps you.", options: ["polite", "rude", "angry", "lazy"], answerIndex: 0, explanation: "說謝謝是有禮貌的，所以是 polite。rude 是無禮，正好相反。" },
  { key: "e-vocab-3", subject: "english", chapter: "單字", difficulty: 2, stem: "The doctor told him to ______ more water and get enough sleep.", options: ["drink", "drinks", "drank", "drinking"], answerIndex: 0, explanation: "tell someone to + 原形動詞，所以用 drink。" },
  { key: "e-gram-2", subject: "english", chapter: "文法", difficulty: 2, stem: "The boy ______ is playing basketball is my brother.", options: ["which", "who", "what", "where"], answerIndex: 1, explanation: "先行詞是人 (the boy)，關係代名詞用 who。which 用於事物。" },
  { key: "e-gram-3", subject: "english", chapter: "時態", difficulty: 2, stem: "I ______ in Taipei for ten years. I love this city.", options: ["live", "lived", "have lived", "will live"], answerIndex: 2, explanation: "for ten years + 從過去持續到現在，用現在完成式 have lived。" },
  { key: "e-tense-3", subject: "english", chapter: "時態", difficulty: 1, stem: "We ______ a test tomorrow, so we are studying hard now.", options: ["have", "had", "will have", "has"], answerIndex: 2, explanation: "tomorrow 是未來時間，用 will have。" },
  { key: "e-prep-1", subject: "english", chapter: "文法", difficulty: 1, stem: "My birthday is ______ May 10th.", options: ["in", "on", "at", "for"], answerIndex: 1, explanation: "具體日期用 on，月份用 in，時刻用 at。May 10th 是日期所以用 on。" },
  { key: "e-read-2", subject: "english", chapter: "閱讀測驗", difficulty: 2, passage: "Mary likes animals very much. She has two cats and a dog at home. Every weekend, she goes to the animal shelter to help take care of homeless animals.", stem: "What does Mary do on weekends?", options: ["She goes shopping", "She helps at an animal shelter", "She plays basketball", "She visits her grandparents"], answerIndex: 1, explanation: "文中寫 every weekend she goes to the animal shelter to help，答案就在原文。" },
  { key: "e-read-3", subject: "english", chapter: "閱讀測驗", difficulty: 3, passage: "Studying for a big test can be stressful. Teachers suggest taking short breaks, sleeping well, and studying a little every day instead of studying all night before the test.", stem: "What do teachers suggest?", options: ["Study all night before the test", "Take breaks and study a little every day", "Never sleep before a test", "Only study on weekends"], answerIndex: 1, explanation: "文中建議 short breaks, sleeping well, studying a little every day，所以選 B。" },
  { key: "e-comp-1", subject: "english", chapter: "克漏字", difficulty: 2, stem: "If it ______ tomorrow, we will stay at home.", options: ["rains", "rain", "rained", "will rain"], answerIndex: 0, explanation: "If 引導的條件句，主詞 it 用 rains，後面主句才用 will。記住：If + 現在式，主句 + will。" },
  { key: "e-vocab-4", subject: "english", chapter: "單字", difficulty: 2, stem: "The mountain is so ______ that it takes five hours to climb to the top.", options: ["high", "short", "low", "easy"], answerIndex: 0, explanation: "爬五小時表示山很高，用 high。short/low 都不合文意。" },
  // ── 自然擴充 ──────────────────────────────────────
  { key: "s-phys-3", subject: "science", chapter: "密度", difficulty: 1, stem: "一個物體質量 200 公克、體積 50 立方公分，它的密度為多少 g/cm³？", options: ["0.25", "4", "250", "10000"], answerIndex: 1, explanation: "密度 = 質量 ÷ 體積 = 200 ÷ 50 = 4 g/cm³。" },
  { key: "s-chem-3", subject: "science", chapter: "原子與元素", difficulty: 1, stem: "下列何者是化學元素符號寫法正確的例子？", options: ["CO 表示鈷元素", "Co 表示鈷元素", "cO 表示鈷元素", "co 表示鈷元素"], answerIndex: 1, explanation: "元素符號第一個字母大寫、第二個字母小寫。Co 是鈷，CO 是一氧化碳（化合物）。" },
  { key: "s-bio-2", subject: "science", chapter: "生態系", difficulty: 1, stem: "在生態系中，能進行光合作用、自製養分的生物扮演什麼角色？", options: ["消費者", "分解者", "生產者", "掠食者"], answerIndex: 2, explanation: "植物能自製養分，是生產者；動物吃別人是消費者；細菌真菌是分解者。" },
  { key: "s-bio-3", subject: "science", chapter: "人體生理", difficulty: 2, stem: "人體消化系統中，吸收養分的主要器官是哪一個？", options: ["胃", "小腸", "大腸", "肝臟"], answerIndex: 1, explanation: "小腸內壁有絨毛，表面積大，是吸收養分的主要場所。大腸主要吸收水分。" },
  { key: "s-earth-2", subject: "science", chapter: "天氣與氣候", difficulty: 2, stem: "臺灣夏季常有午後雷陣雨，主要是因為什麼作用旺盛？", options: ["輻射冷卻", "對流作用", "鋒面滯留", "颱風外圍環流"], answerIndex: 1, explanation: "夏季地面受熱強烈，空氣上升對流旺盛，水氣凝結成積雨雲，就容易有午後雷陣雨。" },
  { key: "s-phys-4", subject: "science", chapter: "波動與聲音", difficulty: 2, stem: "聲音在空氣中的傳播速率約為多少？", options: ["3 公尺/秒", "34 公尺/秒", "340 公尺/秒", "300000 公里/秒"], answerIndex: 2, explanation: "聲速在 15°C 空氣中約 340 m/s。300000 km/s 是光速，別混淆。" },
  { key: "s-chem-4", subject: "science", chapter: "酸鹼鹽", difficulty: 2, stem: "用石蕊試紙檢驗，下列何者會使藍色石蕊試紙變紅色？", options: ["肥皂水", "食醋", "石灰水", "小蘇打水"], answerIndex: 1, explanation: "酸性溶液使藍色石蕊變紅。食醋是酸性，其餘都是鹼性。" },
  { key: "s-phys-5", subject: "science", chapter: "電學", difficulty: 2, stem: "兩個 6 歐姆電阻串聯，總電阻為多少歐姆？", options: ["3 歐姆", "6 歐姆", "12 歐姆", "36 歐姆"], answerIndex: 2, explanation: "串聯總電阻直接相加：6+6=12 Ω。並聯才是倒數和。" },
  { key: "s-bio-4", subject: "science", chapter: "遺傳", difficulty: 1, stem: "人類的性別由哪一對染色體決定？", options: ["第 1 對", "第 23 對（性染色體）", "第 21 對", "第 46 對"], answerIndex: 1, explanation: "人類有 23 對染色體，第 23 對是性染色體：XX 為女性，XY 為男性。" },
  { key: "s-earth-3", subject: "science", chapter: "板塊與地科", difficulty: 2, stem: "臺灣的中央山脈主要是因為什麼作用形成的？", options: ["火山噴發", "板塊擠壓抬升", "河流侵蝕", "風力堆積"], answerIndex: 1, explanation: "菲律賓海板塊向西北擠壓歐亞板塊，地層被推擠抬升形成中央山脈。" },
  // ── 社會擴充 ──────────────────────────────────────
  { key: "so-hist-3", subject: "social", chapter: "臺灣史", difficulty: 2, stem: "日治時期，臺灣總督府為了增加米糖產量，興建了哪一座重要的水利工程？", options: ["石門水庫", "嘉南大圳", "曾文水庫", "翡翠水庫"], answerIndex: 1, explanation: "嘉南大圳由八田與一設計，1930 年完工，讓嘉南平原成為臺灣穀倉。" },
  { key: "so-hist-4", subject: "social", chapter: "世界史", difficulty: 2, stem: "第二次世界大戰結束於西元哪一年？", options: ["1918 年", "1939 年", "1945 年", "1950 年"], answerIndex: 2, explanation: "二戰 1939–1945 年。1918 年是一戰結束，別混淆。" },
  { key: "so-geo-3", subject: "social", chapter: "臺灣地理", difficulty: 2, stem: "臺灣哪一個地區因為冬季東北季風迎風面，成為著名的多雨區，有「雨港」之稱的是哪裡？", options: ["高雄", "基隆", "臺南", "屏東"], answerIndex: 1, explanation: "基隆冬季迎東北季風，雨日多，有雨港、雨都之稱。" },
  { key: "so-geo-4", subject: "social", chapter: "人口與都市", difficulty: 1, stem: "人口金字塔底部寬、頂部窄，表示該地區人口結構為何？", options: ["高齡化嚴重", "出生率高、年輕人口多", "人口負成長", "男女比例失衡"], answerIndex: 1, explanation: "底部寬代表幼年人口多，出生率高，屬於成長型金字塔。" },
  { key: "so-civ-3", subject: "social", chapter: "公民與法律", difficulty: 2, stem: "依我國憲法，人民的言論、講學、著作及出版自由屬於哪一類權利？", options: ["受益權", "自由權", "參政權", "平等權"], answerIndex: 1, explanation: "言論自由是自由權，國家原則上不得干預。參政權是選舉罷免等參與政治的權利。" },
  { key: "so-civ-4", subject: "social", chapter: "公民與經濟", difficulty: 2, stem: "在市場經濟中，決定商品價格的主要力量是什麼？", options: ["政府定價", "供給與需求", "廠商成本", "消費者喜好"], answerIndex: 1, explanation: "市場價格由供給與需求共同決定，達到均衡時價格趨於穩定。" },
  { key: "so-hist-5", subject: "social", chapter: "中國史", difficulty: 2, stem: "科舉制度正式創立於哪一個朝代？", options: ["漢朝", "隋朝", "唐朝", "宋朝"], answerIndex: 1, explanation: "隋文帝創立科舉的雛形，隋煬帝設進士科，唐朝發揚光大。漢朝用的是察舉制。" },
  { key: "so-geo-5", subject: "social", chapter: "世界地理", difficulty: 1, stem: "世界上最大的海洋是哪一個？", options: ["大西洋", "印度洋", "太平洋", "北極海"], answerIndex: 2, explanation: "太平洋面積最大，約占地球表面三分之一。" },
  { key: "so-civ-5", subject: "social", chapter: "公民與法律", difficulty: 1, stem: "我國總統的任期是幾年？", options: ["3 年", "4 年", "5 年", "6 年"], answerIndex: 1, explanation: "總統任期 4 年，連選得連任一次。" },
  { key: "so-hist-6", subject: "social", chapter: "臺灣史", difficulty: 1, stem: "鄭成功來臺驅逐了哪一個國家的殖民統治？", options: ["西班牙", "葡萄牙", "荷蘭", "法國"], answerIndex: 2, explanation: "1662 年鄭成功擊敗荷蘭人，結束荷蘭在臺灣 38 年的統治。" },
  // ── 第三批擴充（家長反應題目重覆、題量不足後新增） ──────────────
  // ── 數學第三批 ──────────────────────────────────────
  { key: "m-num-3", subject: "math", chapter: "數與式", difficulty: 1, stem: "將 0.00045 以科學記號表示為何？", options: ["4.5 × 10⁻⁴", "4.5 × 10⁻³", "45 × 10⁻⁵", "4.5 × 10⁴"], answerIndex: 0, explanation: "小數點向右移 4 位得到 4.5，所以是 4.5 × 10⁻⁴。科學記號前面的數要在 1 以上、10 以下，45 × 10⁻⁵ 形式不標準。" },
  { key: "m-num-4", subject: "math", chapter: "數與式", difficulty: 1, stem: "(−2)³ + (−2)² 的值為何？", options: ["−4", "−12", "4", "0"], answerIndex: 0, explanation: "(−2)³ = −8（奇數次方保留負號），(−2)² = 4（偶數次方變正）。−8 + 4 = −4。" },
  { key: "m-eq-2", subject: "math", chapter: "一元一次方程式", difficulty: 1, stem: "解方程式 3(x − 2) = 2x + 5，x = ？", options: ["11", "7", "1", "−1"], answerIndex: 0, explanation: "展開：3x − 6 = 2x + 5，移項得 x = 11。先去括號再移項，是解這類方程式的固定流程。" },
  { key: "m-ineq-2", subject: "math", chapter: "不等式", difficulty: 2, stem: "不等式 −3x + 6 ≤ 9 的解為何？", options: ["x ≥ −1", "x ≤ −1", "x ≥ 1", "x ≤ 5"], answerIndex: 0, explanation: "−3x ≤ 3，兩邊同除以 −3，不等號要轉向：x ≥ −1。除以負數變號是最高頻的錯誤點。" },
  { key: "m-poly-2", subject: "math", chapter: "多項式", difficulty: 2, stem: "(2x + 1)(x − 3) 展開後，一次項的係數為何？", options: ["−5", "−7", "5", "−3"], answerIndex: 0, explanation: "展開：2x² − 6x + x − 3 = 2x² − 5x − 3，一次項係數是 −5。記得把 −6x 和 +x 合併。" },
  { key: "m-sqrt-2", subject: "math", chapter: "根式運算", difficulty: 1, stem: "√50 化簡後為何？", options: ["5√2", "2√5", "25√2", "不能化簡"], answerIndex: 0, explanation: "50 = 25 × 2，√25 = 5，所以 √50 = 5√2。" },
  { key: "m-seq-2", subject: "math", chapter: "等差數列", difficulty: 2, stem: "等差數列的首項為 3，公差為 −2，則第 8 項為何？", options: ["−11", "−13", "13", "−9"], answerIndex: 0, explanation: "a₈ = 3 + (8−1)×(−2) = 3 − 14 = −11。公差是負的，越後面越小。" },
  { key: "m-func-4", subject: "math", chapter: "一次函數", difficulty: 2, stem: "一次函數的圖形通過 (0, 3) 與 (2, 7) 兩點，當 x = 5 時，y = ？", options: ["13", "11", "15", "12"], answerIndex: 0, explanation: "斜率 = (7−3)÷(2−0) = 2，函數是 y = 2x + 3。x = 5 時 y = 2×5 + 3 = 13。" },
  { key: "m-func-5", subject: "math", chapter: "二次函數", difficulty: 2, stem: "二次函數 y = −(x − 1)² + 2 的最大值為何？", options: ["2", "1", "−2", "0"], answerIndex: 0, explanation: "x² 前面是負號，開口向下，有最大值。頂點是 (1, 2)，所以最大值是 2。" },
  { key: "m-quad-4", subject: "math", chapter: "一元二次方程式", difficulty: 2, stem: "方程式 x² = 5x 的解為何？", options: ["x = 5", "x = 0 或 5", "x = 0 或 −5", "x = 25"], answerIndex: 1, explanation: "移項：x² − 5x = 0，因式分解 x(x − 5) = 0，所以 x = 0 或 5。千萬不要兩邊直接同除 x，會漏掉 x = 0 這個根。" },
  { key: "m-quad-5", subject: "math", chapter: "二次函數", difficulty: 3, stem: "二次函數 y = x² − 4x + 3 的圖形與 x 軸交點的 x 座標之和為何？", options: ["4", "3", "−4", "7"], answerIndex: 0, explanation: "x² − 4x + 3 = (x−1)(x−3)，交點 x 座標是 1 和 3，和為 4。也可以用根與係數關係：兩根和 = −b/a = 4。" },
  { key: "m-geo-5", subject: "math", chapter: "圓與幾何", difficulty: 2, stem: "半徑 8 公分的圓，一個 90° 圓心角所對的弧長為何？", options: ["4π 公分", "8π 公分", "2π 公分", "16π 公分"], answerIndex: 0, explanation: "弧長 = (90/360) × 2π × 8 = 4π 公分。先算佔全圓的比例，再乘圓周長。" },
  { key: "m-geo-6", subject: "math", chapter: "三角形", difficulty: 1, stem: "等腰三角形的頂角為 40°，則一個底角為多少度？", options: ["70°", "40°", "140°", "60°"], answerIndex: 0, explanation: "兩個底角相等：(180° − 40°) ÷ 2 = 70°。" },
  { key: "m-geo-7", subject: "math", chapter: "三角形", difficulty: 2, stem: "兩條平行線被一直線所截，若同位角為 65°，則其內錯角為多少度？", options: ["65°", "115°", "25°", "90°"], answerIndex: 0, explanation: "平行線的內錯角相等，且同位角與內錯角在此相等，所以是 65°。115° 是同側內角（互補）。" },
  { key: "m-geo-8", subject: "math", chapter: "立體圖形", difficulty: 1, stem: "長方體的長 5、寬 4、高 3，其體積為何？", options: ["60", "47", "94", "27"], answerIndex: 0, explanation: "體積 = 長 × 寬 × 高 = 5 × 4 × 3 = 60。94 是表面積，不要混淆。" },
  { key: "m-geo-9", subject: "math", chapter: "圓與幾何", difficulty: 3, stem: "在圓中，直徑所對的圓周角為多少度？", options: ["90°", "180°", "45°", "60°"], answerIndex: 0, explanation: "直徑所對的圓心角是 180°，圓周角是圓心角的一半，所以是 90°。這是圓的重要定理，會考常考。" },
  { key: "m-stat-3", subject: "math", chapter: "統計", difficulty: 1, stem: "資料 4, 6, 8, 10 的平均數為何？", options: ["7", "8", "6", "7.5"], answerIndex: 0, explanation: "(4 + 6 + 8 + 10) ÷ 4 = 28 ÷ 4 = 7。" },
  { key: "m-stat-4", subject: "math", chapter: "統計", difficulty: 2, stem: "資料 5, 5, 6, 7, 10 的平均數與中位數，何者較大？", options: ["平均數較大", "中位數較大", "兩者一樣大", "無法比較"], answerIndex: 0, explanation: "平均數 = 33 ÷ 5 = 6.6，中位數 = 6，所以平均數較大。資料裡有特別大的值（10）時，平均數會被拉高。" },
  { key: "m-prob-3", subject: "math", chapter: "機率", difficulty: 2, stem: "投擲一顆公正骰子一次，出現質數點數的機率為何？", options: ["1/2", "1/3", "2/3", "1/6"], answerIndex: 0, explanation: "骰子點數中的質數是 2、3、5，共 3 個，機率 = 3/6 = 1/2。注意 1 不是質數。" },
  { key: "m-ratio-2", subject: "math", chapter: "比與比例", difficulty: 2, stem: "兩平行線截兩條直線，已知一組對應線段長為 2 與 3，另一組中一段長 4，則其對應線段長為何？", options: ["6", "5", "8", "12"], answerIndex: 0, explanation: "平行線截出的線段成比例：2 : 3 = 4 : x，2x = 12，x = 6。" },
  // ── 國文第三批 ──────────────────────────────────────
  { key: "c-cls-4", subject: "chinese", chapter: "文言文閱讀", difficulty: 2, passage: "歐陽脩〈醉翁亭記〉：「醉翁之意不在酒，在乎山水之間也。」", stem: "這句話最適合解釋為何？", options: ["醉翁喝酒的樂趣不在酒，而在欣賞山水", "醉翁酒量不好，不能多喝", "醉翁想把酒賣給遊客", "醉翁其實討厭喝酒"], answerIndex: 0, explanation: "「意不在酒」點出重點不在酒本身，而在山水之樂。這是全文主旨句，之後寫遊宴之樂都是為了襯托它。" },
  { key: "c-cls-5", subject: "chinese", chapter: "文言文閱讀", difficulty: 1, passage: "《論語》：「己所不欲，勿施於人。」", stem: "這句話的意思為何？", options: ["自己不要的東西要送給別人", "自己不想要的，不要強加在別人身上", "別人給的東西不要拒絕", "想要的東西要自己去爭取"], answerIndex: 1, explanation: "「施」是施加。自己不願意接受的，就不要加在別人身上，這是孔子「恕」的精神，也就是同理心。" },
  { key: "c-cls-6", subject: "chinese", chapter: "文言文閱讀", difficulty: 3, passage: "諸葛亮〈出師表〉：「鞠躬盡瘁，死而後已。」", stem: "這句話表現的精神為何？", options: ["做事要量力而為", "竭盡心力，直到生命結束", "工作到死令人悲哀", "要保重身體不要過勞"], answerIndex: 1, explanation: "「盡瘁」是竭盡心力，「死而後已」是到死才停止。諸葛亮以此表明為國奉獻到底的決心。" },
  { key: "c-cls-7", subject: "chinese", chapter: "文言文閱讀", difficulty: 2, passage: "《論語》：「溫故而知新，可以為師矣。」", stem: "下列解說何者正確？", options: ["複習舊知識能領悟新道理，就有資格當老師", "天氣溫暖時學習效果最好", "老朋友比新朋友重要", "只有當老師才能學到新東西"], answerIndex: 0, explanation: "「故」是舊的知識，「新」是新的體會。複習不是死背，而是從舊知識中得到新理解。" },
  { key: "c-poem-3", subject: "chinese", chapter: "詩詞賞析", difficulty: 2, passage: "杜甫〈春望〉：「感時花濺淚，恨別鳥驚心。」", stem: "這兩句詩主要抒發哪種情感？", options: ["對國家破碎、親人離散的悲痛", "春天賞花的喜悅", "對故鄉父母的思念", "被鳥鳴嚇到的驚訝"], answerIndex: 0, explanation: "安史之亂中國破家亡，詩人連看到花、聽到鳥鳴都觸景傷情，「感時」「恨別」是關鍵字。" },
  { key: "c-poem-4", subject: "chinese", chapter: "詩詞賞析", difficulty: 2, passage: "馬致遠〈天淨沙・秋思〉：「夕陽西下，斷腸人在天涯。」", stem: "這句話主要表達什麼？", options: ["遊子漂泊異鄉的愁苦", "登山看夕陽的感動", "秋天豐收的喜悅", "與友人重逢的期待"], answerIndex: 0, explanation: "「斷腸人」是傷心欲絕的旅人，「天涯」是遙遠的異鄉，全曲寫遊子思鄉之苦。" },
  { key: "c-word-2", subject: "chinese", chapter: "字音字形", difficulty: 2, stem: "下列各組中，「」內字的讀音完全相同的是哪一組？", options: ["「強」迫／勉「強」", "自「強」不息／倔「強」", "「重」要／「重」新", "「行」走／銀「行」"], answerIndex: 0, explanation: "「強迫」「勉強」的「強」都讀 ㄑㄧㄤˇ。自強 ㄑㄧㄤˊ／倔強 ㄐㄧㄤˋ；重要 ㄓㄨㄥˋ／重新 ㄔㄨㄥˊ；行走 ㄒㄧㄥˊ／銀行 ㄏㄤˊ，都不同。" },
  { key: "c-word-3", subject: "chinese", chapter: "字義", difficulty: 2, stem: "「亡羊補牢」的「牢」是什麼意思？", options: ["牲口的圈欄", "監獄", "牢固", "牢房"], answerIndex: 0, explanation: "「牢」本義是關牲口的圈欄。羊跑了再修補羊圈，比喻事後補救還來得及。古字義常和現代常用義不同，要靠上下文判斷。" },
  { key: "c-rhet-3", subject: "chinese", chapter: "修辭", difficulty: 2, stem: "下列何者使用了「借代」修辭？", options: ["白衣天使在醫院裡忙碌", "月亮像一彎小船", "他氣得頭髮都豎起來了", "山在微笑，水在歌唱"], answerIndex: 0, explanation: "「白衣天使」用護理師的服裝特徵代指護理師本人，是借代。B 是譬喻，C 是誇飾，D 是擬人（轉化）。" },
  { key: "c-idiom-3", subject: "chinese", chapter: "成語運用", difficulty: 1, stem: "「畫蛇添足」比喻什麼？", options: ["做多餘的事，反而弄巧成拙", "畫畫技術非常高超", "做事很有創意", "幫別人完成作品"], answerIndex: 0, explanation: "蛇本來沒有腳，畫上腳反而多餘。比喻多此一舉、反而把事情搞砸。" },
  { key: "c-gram-2", subject: "chinese", chapter: "語文常識", difficulty: 2, stem: "寫信給老師時，信封或信首的提稱語最適合用下列何者？", options: ["道鑒", "膝下", "台鑒", "手鑒"], answerIndex: 0, explanation: "對師長、學者用「道鑒」表示敬意；「膝下」用於父母、祖父母；「台鑒」用於平輩或一般對象。" },
  { key: "c-mod-2", subject: "chinese", chapter: "白話文閱讀", difficulty: 2, passage: "「與其假日一次讀十小時，不如每天專心讀一小時。大腦記住的，往往不是你花了多久，而是你有多專心。」", stem: "作者想強調的重點是什麼？", options: ["讀書時間越長越好", "專注程度比時間長短更重要", "每天最多只能讀一小時", "大腦不需要休息"], answerIndex: 1, explanation: "最後一句直接點題：記憶的關鍵在專注，不在時間長短。「與其……不如……」也是提示重點在後半句。" },
  // ── 英文第三批 ──────────────────────────────────────
  { key: "e-vocab-5", subject: "english", chapter: "單字", difficulty: 1, stem: "You should ______ your hands before eating.", options: ["wash", "watch", "water", "walk"], answerIndex: 0, explanation: "吃飯前要洗手 wash your hands。watch 是看、water 是水、walk 是走路，形近字最容易選錯。" },
  { key: "e-vocab-6", subject: "english", chapter: "單字", difficulty: 1, stem: "It is dangerous to ride a bike without a ______.", options: ["helmet", "ticket", "wallet", "glasses"], answerIndex: 0, explanation: "騎腳踏車不戴安全帽 (helmet) 很危險。先看句意再選字，不要只看眼熟。" },
  { key: "e-gram-4", subject: "english", chapter: "文法", difficulty: 2, stem: "I like apples, and Tom does ______.", options: ["also", "too", "either", "so"], answerIndex: 1, explanation: "肯定句句尾用 too 表示「也」。either 用在否定句句尾，also 放在句中（動詞前），位置不同。" },
  { key: "e-tense-4", subject: "english", chapter: "時態", difficulty: 1, stem: "Look! The baby ______ now.", options: ["cries", "is crying", "cry", "cried"], answerIndex: 1, explanation: "Look! 和 now 都提示「正在發生」，用現在進行式 be + V-ing：is crying。" },
  { key: "e-comp-2", subject: "english", chapter: "克漏字", difficulty: 2, stem: "There ______ a lot of people at the park yesterday.", options: ["was", "were", "is", "are"], answerIndex: 1, explanation: "yesterday 是過去，主詞 people 是複數，所以用 were。There be 句型要看後面的名詞是單數還複數。" },
  { key: "e-gram-5", subject: "english", chapter: "文法", difficulty: 2, stem: "Of the three boys, John is ______.", options: ["tall", "taller", "the tallest", "more tall"], answerIndex: 2, explanation: "三者以上比較用最高級，而且前面要加 the：the tallest。Of the three 是最高級的訊號。" },
  { key: "e-pass-2", subject: "english", chapter: "被動式", difficulty: 2, stem: "English ______ in many countries around the world.", options: ["speaks", "is spoken", "spoke", "speaking"], answerIndex: 1, explanation: "英文是「被說」的，主詞 English 是受詞角色，用被動式 is spoken。先判斷主詞是動作的執行者還是承受者。" },
  { key: "e-tense-5", subject: "english", chapter: "時態", difficulty: 2, stem: "He has ______ finished his homework, so he can play games now.", options: ["already", "yet", "ever", "never"], answerIndex: 0, explanation: "肯定句的現在完成式用 already（已經）；yet 用在否定句和疑問句句尾。" },
  { key: "e-gram-6", subject: "english", chapter: "文法", difficulty: 2, stem: "I went to the store ______ some milk.", options: ["buy", "buys", "to buy", "buying"], answerIndex: 2, explanation: "表示目的用不定詞 to + 原形動詞：went to the store to buy milk（去商店買牛奶）。" },
  { key: "e-comp-3", subject: "english", chapter: "克漏字", difficulty: 2, stem: "______ it was raining, we still went for a walk.", options: ["Although", "Because", "So", "But"], answerIndex: 0, explanation: "前後是讓步關係：雖然下雨，我們還是去散步。Although 引導讓步子句，而且不能再和 but 並用。" },
  { key: "e-read-4", subject: "english", chapter: "閱讀測驗", difficulty: 2, passage: "Our school started a recycling program this year. Students put plastic bottles, cans, and paper into different boxes. Last month, we recycled more than 500 bottles.", stem: "What do students put into different boxes?", options: ["Books and pencils", "Plastic bottles, cans, and paper", "Food and drinks", "Clothes and shoes"], answerIndex: 1, explanation: "原文第二句直接寫了 plastic bottles, cans, and paper。細節題回原文對照就好，不要用常識猜。" },
  { key: "e-read-5", subject: "english", chapter: "閱讀測驗", difficulty: 3, passage: "Taipei has a great MRT system. It is fast and clean, and the stations are easy to find. Many students take the MRT to school because it is cheaper than taking a taxi and faster than the bus during rush hour.", stem: "Why do many students take the MRT to school?", options: ["It is free for students", "It is cheaper than a taxi and faster than the bus at rush hour", "It stops in front of every school", "It is slower but more comfortable"], answerIndex: 1, explanation: "because 後面就是原因：比計程車便宜、尖峰時間比公車快。看到 Why 題，先找 because。" },
  // ── 自然第三批 ──────────────────────────────────────
  { key: "s-chem-5", subject: "science", chapter: "化學反應與質量守恆", difficulty: 2, stem: "10 公克的 A 與 5 公克的 B 完全反應，只生成物質 C，則 C 的質量為多少？", options: ["15 公克", "5 公克", "10 公克", "50 公克"], answerIndex: 0, explanation: "質量守恆定律：反應前後總質量不變，10 + 5 = 15 公克。前提是「完全反應、沒有氣體逸散」。" },
  { key: "s-chem-6", subject: "science", chapter: "酸鹼鹽", difficulty: 2, stem: "酚酞指示劑滴入鹼性溶液中，會呈現什麼顏色？", options: ["粉紅色", "無色", "藍色", "黃色"], answerIndex: 0, explanation: "酚酞在酸性和中性溶液中無色，在鹼性溶液中變粉紅色（偏強鹼會更接近紅色）。" },
  { key: "s-chem-7", subject: "science", chapter: "原子與元素", difficulty: 2, stem: "二氧化碳（CO₂）的分子量為多少？（C = 12，O = 16）", options: ["44", "28", "32", "40"], answerIndex: 0, explanation: "CO₂ = 12 + 16 × 2 = 44。氧有兩個，要乘 2，這是最常見的漏算。" },
  { key: "s-phys-6", subject: "science", chapter: "力與運動", difficulty: 2, stem: "質量 5 公斤的物體受到 10 牛頓的合力，其加速度為多少 m/s²？", options: ["2", "0.5", "50", "15"], answerIndex: 0, explanation: "牛頓第二運動定律 F = ma，所以 a = F ÷ m = 10 ÷ 5 = 2 m/s²。" },
  { key: "s-phys-7", subject: "science", chapter: "功與能量", difficulty: 2, stem: "把 2 公斤的物體舉高 3 公尺（g = 10 m/s²），增加的重力位能為多少焦耳？", options: ["60 焦耳", "6 焦耳", "15 焦耳", "30 焦耳"], answerIndex: 0, explanation: "重力位能 = mgh = 2 × 10 × 3 = 60 焦耳。" },
  { key: "s-phys-8", subject: "science", chapter: "電學", difficulty: 3, stem: "6 歐姆與 3 歐姆的電阻並聯，總電阻為多少歐姆？", options: ["2 歐姆", "9 歐姆", "4.5 歐姆", "18 歐姆"], answerIndex: 0, explanation: "並聯：1/R = 1/6 + 1/3 = 1/2，所以 R = 2 Ω。並聯總電阻一定比最小的那個還小，可用來檢查答案。" },
  { key: "s-phys-9", subject: "science", chapter: "光與透鏡", difficulty: 2, stem: "光照射到平面鏡，入射角為 30°，則反射角為多少度？", options: ["30°", "60°", "90°", "0°"], answerIndex: 0, explanation: "反射定律：入射角 = 反射角（都以法線為基準量），所以反射角也是 30°。" },
  { key: "s-bio-5", subject: "science", chapter: "生態系", difficulty: 2, stem: "食物鏈「草 → 蚱蜢 → 青蛙 → 蛇」中，青蛙扮演的角色為何？", options: ["二級消費者", "生產者", "一級消費者", "分解者"], answerIndex: 0, explanation: "蚱蜢吃草是一級消費者，青蛙吃蚱蜢是二級消費者，蛇再上一級。箭頭方向是能量流動的方向。" },
  { key: "s-bio-6", subject: "science", chapter: "人體生理", difficulty: 1, stem: "推動血液在全身循環的器官是哪一個？", options: ["心臟", "肺臟", "肝臟", "腎臟"], answerIndex: 0, explanation: "心臟像幫浦，不斷收縮把血液送到全身。肺負責氣體交換，腎負責過濾。" },
  { key: "s-bio-7", subject: "science", chapter: "植物的構造與功能", difficulty: 1, stem: "植物進行蒸散作用時，水分主要從哪個部位散失？", options: ["葉", "根", "莖", "花"], answerIndex: 0, explanation: "葉的氣孔是水分散失的主要出口。蒸散作用也能帶動根部吸水往上運輸。" },
  { key: "s-earth-4", subject: "science", chapter: "天文", difficulty: 1, stem: "地球自轉一圈造成的主要現象是什麼？", options: ["晝夜交替", "四季變化", "月相盈虧", "洋流流向固定"], answerIndex: 0, explanation: "地球自轉（約 24 小時）造成晝夜交替；公轉加上地軸傾斜才造成四季變化。自轉與公轉的影響要分清楚。" },
  { key: "s-earth-5", subject: "science", chapter: "板塊與地科", difficulty: 2, stem: "岩石受到風吹、日曬、雨淋，逐漸破碎成小顆粒的過程稱為什麼作用？", options: ["風化作用", "侵蝕作用", "搬運作用", "沉積作用"], answerIndex: 0, explanation: "風化是岩石在原地破碎；侵蝕是被水、風帶走；搬運是移動過程；沉積是停下來堆積。四個作用的順序常一起考。" },
  // ── 社會第三批 ──────────────────────────────────────
  { key: "so-hist-7", subject: "social", chapter: "臺灣史", difficulty: 2, stem: "臺灣於西元哪一年解除戒嚴？", options: ["1949 年", "1979 年", "1987 年", "2000 年"], answerIndex: 2, explanation: "1987 年政府宣布解嚴，臺灣實施 38 年的戒嚴結束，之後報禁、黨禁陸續開放，是民主化的重要里程碑。" },
  { key: "so-hist-8", subject: "social", chapter: "世界史", difficulty: 1, stem: "工業革命最早起源於哪一個國家？", options: ["法國", "英國", "美國", "德國"], answerIndex: 1, explanation: "18 世紀後半，工業革命從英國紡織業開始，因為英國有煤鐵、資金、勞力和殖民地市場等條件。" },
  { key: "so-hist-9", subject: "social", chapter: "中國史", difficulty: 1, stem: "唐太宗在位期間政治清明、經濟繁榮，這段治世被稱為什麼？", options: ["貞觀之治", "文景之治", "開元盛世", "康乾盛世"], answerIndex: 0, explanation: "貞觀是唐太宗的年號。文景之治是西漢，開元盛世是唐玄宗前期，康乾盛世是清朝，朝代要對應好。" },
  { key: "so-hist-10", subject: "social", chapter: "臺灣史", difficulty: 2, stem: "1624 年荷蘭人來到臺灣南部，在今日哪一個城市建立統治據點？", options: ["臺南", "基隆", "高雄", "淡水"], answerIndex: 0, explanation: "荷蘭人在大員（今臺南安平）建熱蘭遮城；西班牙人則在北部基隆、淡水。南北兩個殖民者不要搞混。" },
  { key: "so-geo-6", subject: "social", chapter: "臺灣地理", difficulty: 1, stem: "臺灣面積最大的平原是哪一個？", options: ["嘉南平原", "臺北盆地", "屏東平原", "蘭陽平原"], answerIndex: 0, explanation: "嘉南平原是臺灣最大的平原，也是最重要的農業區，有「臺灣穀倉」之稱。臺北是盆地不是平原。" },
  { key: "so-geo-7", subject: "social", chapter: "世界地理", difficulty: 2, stem: "臺灣與北京的時差為多少？", options: ["0 小時", "1 小時", "2 小時", "12 小時"], answerIndex: 0, explanation: "臺灣和中國都使用 UTC+8 標準時間，所以沒有時差。時差看的是時區，不是直線距離。" },
  { key: "so-geo-8", subject: "social", chapter: "人口與都市", difficulty: 2, stem: "某地區人口 200 萬人、面積 100 平方公里，其人口密度為多少？", options: ["每平方公里 2 萬人", "每平方公里 2 千人", "每平方公里 20 萬人", "每平方公里 200 人"], answerIndex: 0, explanation: "人口密度 = 人口總數 ÷ 面積 = 2,000,000 ÷ 100 = 20,000 人/平方公里。" },
  { key: "so-geo-9", subject: "social", chapter: "臺灣地理", difficulty: 2, stem: "臺灣西南部夏季的降雨主要來自哪一種季風？", options: ["西南季風", "東北季風", "西北季風", "東南季風"], answerIndex: 0, explanation: "夏季西南季風從海洋帶來豐沛水氣，西南部是迎風面而多雨；冬季則換東北季風影響北部、東北部。" },
  { key: "so-civ-6", subject: "social", chapter: "公民與法律", difficulty: 1, stem: "依現行民法規定，我國的成年年齡是幾歲？", options: ["18 歲", "20 歲", "16 歲", "21 歲"], answerIndex: 0, explanation: "民法已修法，自 2023 年起成年年齡為 18 歲，滿 18 歲可以獨立簽約、開戶等。舊課本寫 20 歲，要更新。" },
  { key: "so-civ-7", subject: "social", chapter: "公民與經濟", difficulty: 2, stem: "選擇去看電影，就必須放棄在家讀書的時間；這種「被放棄選項的價值」稱為什麼？", options: ["機會成本", "沉沒成本", "生產成本", "固定成本"], answerIndex: 0, explanation: "機會成本是做選擇時所放棄的最大價值。資源有限，每個選擇都有機會成本。" },
  { key: "so-civ-8", subject: "social", chapter: "公民與法律", difficulty: 2, stem: "我國法律位階由高到低的順序為何？", options: ["憲法＞法律＞命令", "法律＞憲法＞命令", "命令＞法律＞憲法", "憲法＞命令＞法律"], answerIndex: 0, explanation: "憲法是國家根本大法，位階最高；立法院制定的法律次之；行政機關訂的命令最低，下位階不能牴觸上位階。" },
  { key: "so-civ-9", subject: "social", chapter: "公民與經濟", difficulty: 1, stem: "「通貨膨脹」指的是下列哪一種現象？", options: ["整體物價水準持續上漲", "失業率持續下降", "出口總額增加", "銀行利率下降"], answerIndex: 0, explanation: "通貨膨脹是整體物價持續上漲，同樣的錢能買到的東西變少，也就是貨幣購買力下降。" },
];

// Round-4 bulk expansion: variant-generated questions (computed answers,
// misconception-based distractors) are appended to the hand-authored bank.
// See bank-gen.ts for the generation strategy and correctness approach.
QUESTIONS.push(...GENERATED_QUESTIONS);

// Round-6 expansion (2026-11-28): official CAP past-paper questions
// (104–115 年， text-only selection) imported from the cleaned external
// bank — see bank-cap.ts for provenance. Sixth task (same day) swapped
// in the v2 cleaned bank: 1,252 questions, 14 of them quarantined
// (kept in the file, never served). Seventh task (v6.1, same day)
// swapped in the v6.1 bank: 33 more items quarantined after a parent
// screenshot caught a stem pointing at a missing report (47 total,
// kept in the file, never served). Eighth task (v6.2, same day) swapped
// in the v6.2 bank: the 33 missing passages were recovered verbatim
// from the official papers where they exist as text — 26 items are
// back in service and only 21 stay quarantined (kept in the file,
// never served). v6.3 (same day) swapped in the v6.3 bank: a parent
// screenshot caught cap-107-國文-30 （使醫治病／用人治國） whose stem
// refers to 「這段文字」— a phrasing the v6.1 pointer patterns missed —
// and a widened re-sweep quarantined 48 more of the same class
// （國文 44, 社會 1, 自然 3), 69 quarantined in total. v6.4 (same
// day) swapped in the v6.4 bank: a full audit read all 786 served
// no-passage items one by one and quarantined 10 more defects
// （國文 6, 社會 1, 自然 1, 英文 2) — including two English items whose
// stems name a specific story/passage that is not in the bank with
// truncated options (cap-111-英語閱讀-20, cap-111參考-英語閱讀-18)
// and 4 "merged" items whose stem embeds its own (A)–(D) options
// while the options array belongs to another question — 79
// quarantined in total. The merged bank holds 2,473 questions,
// 2,394 of them servable.
// v6.4 final (tenth task, same day) swapped in the finished v6.4
// bank: 51 missing passages recovered verbatim from the official
// papers are back in service, and the 5 merged items were split and
// rebuilt as 9 questions (cap-109-國文-07a/07b, cap-112-國文-11a/11b,
// cap-113-國文-13a/13b, cap-115-國文-17a/17b + 1) with 4 answers
// corrected against the official answer tables. The CAP bank now
// holds 1,256 questions with only 23 quarantined; the merged bank
// holds 2,477 questions, 2,454 of them servable （數學 483、國文 698、
// 英文 566、社會 380、自然 327). 文言文註解 from the official papers
// are attached below from bank-annotations.ts.
QUESTIONS.push(...CAP_QUESTIONS);
for (const q of CAP_QUESTIONS) {
  const ann = CAP_ANNOTATIONS[q.key];
  if (ann && ann.length > 0) q.annotations = ann;
}

// ── Truncated-option sweep (2026-11-29, parent screenshots 圖一／圖三） ────
// The parent photographed two served CAP English reading questions
// whose options were cut down to their first word — the mock review
// showed 「正確答案：D. Children」 (cap-112-英語閱讀-37) and a lesson
// offered B「Shaking」／C「Animals」／D「Shaking」 (cap-107-英語閱讀-29).
// A full-bank sweep for the class (an option reduced to a 1–2-word
// fragment while its siblings are full sentences, or two options in one
// question identical) found 20 CAP items. Three are REPAIRED below:
// exactly one option is truncated, it is the correct answer, and the
// item's own explanation quotes the official answer verbatim
// （官方標準答案為 (X) …), so the full option text is restored from that
// quote — nothing is invented. The other 17 have at least one
// truncated DISTRACTOR whose full text exists nowhere in the bank, so
// they are quarantined with the same mechanism as every earlier defect
// round (never served on any path; a pre-existing mistake-book row for
// one is handled by the reviewable flag in getMistakes). The load-time
// guard at the bottom of this file gained two rules for this class
// (duplicate options; single-word fragment among sentence options in a
// passage question) so it cannot silently return.
// Follow-up (same day, parent asked to verify one specific item):
// the sweep found 20 but the parent's own count was 21 — the missing
// one is cap-115-英語閱讀-33, and it WAS still servable. All four of
// its options are single words (Sea／Colder／Pieces／Glass), so it had
// no sentence-length sibling for the sweep (or the guard) to compare
// against and no duplicate to trip on. Its explanation still betrays
// it: the quoted official answer for (C) is the full sentence "Pieces
// of glass become white on the outside after many years in the sea."
// while the stored option is just "Pieces" — and the same holds for
// the other three options, whose full texts exist nowhere in the
// bank, so like its group-mate cap-115-英語閱讀-32 it is quarantined
// below (21st item of this class: 3 repaired + 18 quarantined), and
// the guard gained a third rule (explanation-quote prefix check) for
// exactly this all-fragments shape.
const TRUNCATED_OPTION_REPAIRS: Record<string, { index: number; text: string }> = {
  // D was "He"; explanation quotes (D) in full.
  "cap-105-英語閱讀-23": { index: 3, text: "He is afraid of being by himself when he feels ghosts around." },
  // C was "“Make"; explanation quotes (C) in full.
  "cap-105-英語閱讀-31": { index: 2, text: "“Make a different plan or have a date with a different girl!”" },
  // D was "Children" — the parent's 圖一 screenshot; explanation quotes (D) in full.
  "cap-112-英語閱讀-37": { index: 3, text: "Children may miss the chance to find out what they really like." },
};
const TRUNCATED_OPTION_QUARANTINE: Record<string, string> = {
  "cap-104-英語閱讀-30": "選項 A／B／C 被截斷成單字（B、C 還重複），完整原文不在題庫中",
  "cap-104-英語閱讀-35": "選項 C／D 被截斷成單字（People／It），D 的完整原文不在題庫中",
  "cap-107-英語閱讀-23": "選項 B／C／D 被截斷成單字 They（且重複），C／D 完整原文不在題庫中",
  "cap-107-英語閱讀-29": "選項 B／C／D 被截斷成單字（Shaking／Animals／Shaking），B／C 完整原文不在題庫中",
  "cap-107-英語閱讀-33": "選項 D 被截斷成單字 They，完整原文不在題庫中",
  "cap-107-英語閱讀-36": "選項 C／D 被截斷成殘句（Tribespeople's／Working），D 的完整原文不在題庫中",
  "cap-109-英語閱讀-19": "選項 C 被截斷成單字 Matt，完整原文不在題庫中",
  "cap-109-英語閱讀-33": "選項 B／C／D 被截斷成單字（They／They／There），完整原文不在題庫中",
  "cap-109-英語閱讀-34": "選項 B／C／D 被截斷成單字 The，完整原文不在題庫中",
  "cap-110-英語閱讀-15": "選項 B／C／D 被截斷成單字（Telling／Inviting／Letting），C／D 完整原文不在題庫中",
  "cap-111參考-英語閱讀-36": "選項 C／D 被截斷成殘句（Tribespeople's／Working），D 的完整原文不在題庫中",
  "cap-112-英語閱讀-36": "選項 B／C 被截斷成單字（Parents／Children），完整原文不在題庫中",
  "cap-112-英語閱讀-38": "選項 B／C／D 被截斷成引句開頭（“Dolls／“Some／“If they），C／D 完整原文不在題庫中",
  "cap-112-英語閱讀-41": "選項 A／B／C 被截斷成單字（The／The／She），A／C 完整原文不在題庫中",
  "cap-114-英語閱讀-27": "選項 C 被截斷成單字 Why，完整原文不在題庫中",
  "cap-114-英語閱讀-33": "選項 A／B／C 被截斷成單字（Buyers／Builders／Builders），B／C 完整原文不在題庫中",
  "cap-115-英語閱讀-32": "四個選項全被截斷成單字（People／People／Glass／Glass），完整原文不在題庫中",
  "cap-115-英語閱讀-33": "四個選項全被截斷成單字（Sea／Colder／Pieces／Glass）；C 的完整原文雖見於解析，但 A／B／D 完整原文不在題庫中（同組 32 題的同型損毀，因四個選項皆為單字、無長選項可比對，第一輪掃描漏檢，家長點名核對後補隔離）",
};
for (const q of CAP_QUESTIONS) {
  const repair = TRUNCATED_OPTION_REPAIRS[q.key];
  if (repair) q.options[repair.index] = repair.text;
  const reason = TRUNCATED_OPTION_QUARANTINE[q.key];
  if (reason && !q.quarantined) {
    q.quarantined = true;
    q.quarantine_reason = `選項文字截斷（2026-11-29 家長截圖回報後全庫掃描）：${reason}`;
  }
}

// ── Double-underline repair (2026-11-29, parent report「沒有雙底線」) ────
// The parent photographed cap-107-國文-44 （青州客） in a lesson: the
// stem asks which omitted subject at the double-underlined places is
// NOT the guest, but the passage on screen carried no underline at
// all — the PDF-to-text conversion dropped the mark (a full-bank scan
// found zero U+0333/U+0332 combining underlines in either bank). The
// four underlined spans in the official 107 國文 paper are exactly
// the four option clauses — 向城而去／見人皆揖之／亦不應／復遇便風
// 得歸 — and each occurs exactly once in the stored passage, whose
// text matches the official paper verbatim. The spans are wrapped
// below in ⟦ ⟧ markers; the client renders a marked span as a real
// CSS double underline (PassageText in App.tsx, .dbl-under in
// theme.css). Stem, options, answer and explanation are untouched.
// The load-time guard gained the matching rule: a served stem that
// says 雙底線 must carry the marker in its stem or passage.
// Same-class scope: cap-106-社會-24 is the only other 雙底線 stem in
// the bank. Its underlined span sits inside the paragraph quoted in
// its stem and can only be located from the official 106 社會 paper,
// which is not in the local papers folder; guessing the span would
// print a wrong mark, so the item is quarantined below until that
// paper can be checked — the same mechanism as every earlier defect
// round (a pre-existing mistake-book row for it is handled by the
// reviewable flag in getMistakes, like the v23 fix).
const DOUBLE_UNDERLINE_SPANS: Record<string, string[]> = {
  "cap-107-國文-44": ["向城而去", "見人皆揖之", "亦不應", "復遇便風得歸"],
};
for (const q of CAP_QUESTIONS) {
  const spans = DOUBLE_UNDERLINE_SPANS[q.key];
  if (!spans) continue;
  if (!q.passage) {
    throw new Error(
      `雙底線修復失敗：${q.key} 沒有文章可標記，請先補回文章再上線。`,
    );
  }
  for (const span of spans) {
    const occurrences = q.passage.split(span).length - 1;
    if (occurrences !== 1) {
      throw new Error(
        `雙底線修復失敗：${q.key} 的文章中「${span}」出現 ${occurrences} 次（預期恰好 1 次），無法安全標記。`,
      );
    }
    q.passage = q.passage.replace(span, `⟦${span}⟧`);
  }
}
const DOUBLE_UNDERLINE_QUARANTINE: Record<string, string> = {
  "cap-106-社會-24": "題幹指向引文中的雙底線處，但題庫未保留標記位置；需查官方 106 年社會試卷才能還原標記，查證前隔離",
};
// ── Additional CAP defects (2026-12-13, duplicate/truncated options & missing game board) ──
const EXTRA_CAP_QUARANTINE: Record<string, string> = {
  "cap-104-英語閱讀-26": "原題遊戲棋盤與方向圖示遺失，四個選項只剩殘缺箭頭符號，學生無從判斷",
  "cap-104-英語閱讀-27": "與 cap-104-英語閱讀-26 共用缺圖的遊戲規則題組，圖示遺失無法作答",
  "cap-104-英語閱讀-30": "選項文字截斷且重複（B/C 皆為 Girls）",
  "cap-107-英語閱讀-23": "選項文字截斷且重複（B/C/D 皆為 They）",
  "cap-107-英語閱讀-29": "選項文字截斷且重複（B/D 皆為 Shaking）",
  "cap-109-英語閱讀-33": "選項文字截斷且重複（B/C 皆為 They）",
  "cap-109-英語閱讀-34": "選項文字截斷且重複（B/C/D 皆為 The）",
  "cap-112-英語閱讀-41": "選項文字截斷且重複（A/B 皆為 The，選 A 會被判錯）",
  "cap-114-英語閱讀-33": "選項文字截斷且重複（B/C 皆為 Builders）",
  "cap-115-英語閱讀-32": "選項文字截斷且重複（A/B 皆為 People、C/D 皆為 Glass）",
};
const PUA_GLYPH_MAP: Record<string, string> = {
  "\uf081": "①",
  "\uf082": "②",
  "\uf083": "③",
  "\uf084": "④",
  "\uf0b2": "•",
};
const PUA_GLYPH_RE = /[\uf081\uf082\uf083\uf084\uf0b2]/g;
const cleanPua = (t: string) => t.replace(PUA_GLYPH_RE, (ch) => PUA_GLYPH_MAP[ch] ?? ch);

for (const q of CAP_QUESTIONS) {
  q.stem = cleanPua(q.stem);
  if (q.passage) q.passage = cleanPua(q.passage);
  q.options = q.options.map(cleanPua);
  q.explanation = cleanPua(q.explanation);
  const reason = DOUBLE_UNDERLINE_QUARANTINE[q.key];
  if (reason && !q.quarantined) {
    q.quarantined = true;
    q.quarantine_reason = `雙底線標記遺失（2026-11-29 家長截圖回報後全庫掃描）：${reason}`;
  }
  const extraReason = EXTRA_CAP_QUARANTINE[q.key];
  if (extraReason && !q.quarantined) {
    q.quarantined = true;
    q.quarantine_reason = `題庫瑕疵隔離（2026-12-13 全庫掃描）：${extraReason}`;
  }
}

// ── Web bank merge (2026-11-29, parent's 3000-question merge) ─────────────
// bank-web.ts is the converted 網路搜集題庫 delivered in AI_Hub
// shared_files/v6 (coordinator + 5 subject workers; validation:
// test_web_bank.js — ALL PASSED; detail: conversion_report.md there).
// 3,000 questions, 600 per subject: 2,663 choice, 225 English listening
// (script only, NO audio yet), 112 math fill-ins. The 40 國文寫作
// prompts from the same collection are deliberately NOT merged (they
// live in writing_prompts.json; the classroom has no writing-grading
// area for them in this round). Merged totals: 5,477 rows in the bank,
// 5,454 of them non-quarantined (2,454 existing + 3,000 web). Actually
// servable today: 5,229 — the 225 listening rows wait for their MP3s
// (questionsFor excludes them everywhere), and the 112 fill-ins serve
// only inside mock exams. No CAP row, answer or quarantine flag was
// touched by this merge.
QUESTIONS.push(...WEB_QUESTIONS);

// ── Answer-key corrections (2026-11-29, parent report「答案跟題目不符」) ──
// The parent photographed web-chi-464 in a lesson: the student picked
// C, the review marked B （詩、書、禮、樂、易、春秋） correct — but B
// is the 六經； the item's own explanation says so, and the 六義 the
// stem asks for are option A （風、雅、頌、賦、比、興）. The stored
// answerIndex pointed at the wrong option: the question and options
// are fine, the KEY was wrong. A same-class sweep of the whole
// servable bank followed (5,099 choice questions): every explanation
// that states an answer letter was compared against its key (1,215
// CAP-style 標準答案為 (X) quotes — 0 mismatches), and every item
// whose explanation references options by letter (169 non-CAP) or
// quotes a distractor's full text (50) was read item by item as a
// student. Exactly three items in the bank carry this defect, all in
// the web bank, and in each the item's own explanation proves the
// keyed option wrong and names the right content:
//   · web-chi-464 《詩經》六義 — keyed B; explanation: 六義是風、雅、
//     頌加賦、比、興 (option A), 「B是六經」.
//   · web-nat-090 圖釘壓力 — keyed B （針尖與圖釘帽壓力相等）;
//     explanation: 面積越小壓力越大，針尖的壓力大於圖釘帽 (option A),
//     and calls B a 力／壓力 confusion.
//   · web-chi-434 何者沒有錯別字 — keyed C （川流不熄）; explanation:
//     正確寫法是「川流不息」(option A), 「息」不能寫成「熄」.
// Only the keys are corrected below; stems, options and explanations
// are untouched, and no item is quarantined — each question is sound
// once its key points at the option its explanation defends. The
// load-time guard gained a rule for the mechanically checkable part
// of this class (an explanation that states its answer letter must
// agree with the key). Learning data is NOT rewritten: the reported
// item's mistake row (wrongCount 2 in the family's data) currently
// shows 已克服 — a later review answer matching the OLD key (B) was
// graded correct at the time; under the corrected key that answer
// was wrong, but the row stays as recorded and the family can see
// the item re-served with the right key from now on.
const ANSWER_INDEX_CORRECTIONS: Record<string, number> = {
  "web-chi-464": 0, // 六義 = 風、雅、頌、賦、比、興 (was keyed B 六經）
  "web-nat-090": 0, // 針尖壓力大於圖釘帽 (was keyed B 壓力相等）
  "web-chi-434": 0, // 正確寫法「川流不息」(was keyed C 川流不熄）
  // 2026-12-13 full-bank & 5-subject semantic audit corrections:
  "web-chi-435": 1, // 按部就班 (was keyed C 投機取巧)
  "web-chi-445": 1, // 一句溫暖的話影響深遠 (was keyed A)
  "web-chi-449": 1, // 記取教訓才能成功 (was keyed A)
  "web-chi-450": 2, // 面對挫折不放棄，勇敢再站起來 (was keyed B)
  "web-chi-454": 0, // 刻舟求劍比喻墨守成規 (was keyed D)
  "web-chi-563": 0, // 色彩對比的美感 (was keyed C)
  "web-chi-569": 1, // 豪邁不減、想為國效力的壯志 (was keyed D)
  "web-chi-571": 2, // 劉備 (was keyed A 曹操)
  "web-chi-573": 0, // 醞釀／蘊藏皆讀「運」(was keyed C)
  "web-chi-574": 3, // 雄辯「辯」(was keyed B 辮)
  "web-chi-577": 0, // 再接再厲 (was keyed C 迫不急待)
  "web-chi-579": 2, // 人情的溫暖 (was keyed A)
  "web-chi-580": 0, // 小鎮共同的記憶 (was keyed C)
  "web-chi-581": 0, // 懷念與珍惜 (was keyed C)
  "web-chi-582": 1, // 胸有成竹 (was keyed D 不知所措)
  "web-chi-583": 3, // 冷靜 (was keyed B 冷漠)
  "web-chi-585": 1, // 必須 (was keyed D 必定)
  "web-chi-591": 3, // 指鹿為馬：趙高 (was keyed B 項羽)
  "web-chi-592": 1, // 聞雞起舞：祖逖 (was keyed D 諸葛亮)
  "web-chi-596": 2, // 四書不包括《尚書》(was keyed A《孟子》)
  "web-chi-597": 2, // 清明 (was keyed A 大暑)
  "web-chi-598": 2, // 倒敘 (was keyed A 補敘)
  "web-en-511": 2, // cooked (was keyed D cook)
  "web-en-512": 0, // after school (was keyed D before)
  "web-en-514": 3, // looking forward to (was keyed A look)
  "web-en-515": 2, // will be (was keyed D is)
  "web-en-517": 2, // coming (was keyed D come)
  "web-en-518": 2, // so that (was keyed B because)
  "web-en-519": 1, // with (was keyed A of)
  "web-en-524": 0, // stopped talking (was keyed D talk)
  "web-en-525": 3, // enough (was keyed C too)
  "web-en-526": 0, // whose (was keyed C who)
};
const EXPLANATION_TEXT_CORRECTIONS: Record<string, string> = {
  "web-chi-454": "「刻舟求劍」是船已經走了，卻在船舷刻記號找落水的劍，比喻不懂隨著情況變化而墨守成規。B、C、D都不是這個成語的意思。",
  "web-en-166": "信中既有開心的事（同學友善、Emma 想來台灣），也有想家與聽不懂笑話的困難，D 最符合全文；A、B、C 都與信意相反。",
  "web-en-190": "全文在提醒網購要小心，D 最能概括主旨；A、B、C 都偏離重點。",
};
const EXTRA_WEB_QUARANTINE: Record<string, string> = {
  "web-chi-030": "題幹與解析「踱步／跺腳」及「間諜／間壁人家」皆有爭議",
  "web-chi-265": "四個選項讀音皆相同（「慰藉」「藉口」皆讀 ㄐㄧㄝˋ），無正確選項",
  "web-chi-351": "D「省視」亦讀第三聲（ㄒㄧㄥˇ），與 B 皆符合題意",
  "web-chi-513": "題解誤用錯字「興高彩烈」（正解應為「采」）",
  "web-en-031": "選項 C 漏掉 of（只寫 a lot），解析卻稱要用 a lot of",
  "web-en-447": "題幹結尾為 now（現在式），選項卻無單數現在式 is",
  "web-math-037": "50 為 2 的倍數已被抽走，正確機率應為 3/17 而非 4/17",
  "web-math-434": "聯立方程正解為 a=4, d=2，選項中無 4",
  "web-nat-023": "並聯電阻反而使燈泡分壓下降、電流變小，無正確選項",
};
for (const q of WEB_QUESTIONS) {
  const corrected = ANSWER_INDEX_CORRECTIONS[q.key];
  if (corrected != null) q.answerIndex = corrected;
  const fixedExp = EXPLANATION_TEXT_CORRECTIONS[q.key];
  if (fixedExp != null) q.explanation = fixedExp;
  const webQuarantineReason = EXTRA_WEB_QUARANTINE[q.key];
  if (webQuarantineReason && !q.quarantined) {
    q.quarantined = true;
    q.quarantine_reason = `題庫語意巡檢隔離（2026-12-13）：${webQuarantineReason}`;
  }
}

// Cloze target blanks for the 25 unmarked questions (see the
// `blankIndex` note on the Question type). The five article groups sit
// in consecutive key ranges; inside a group the questions are in blank
// order, so the target is the position within the group (1-based).
const CLOZE_UNMARKED_GROUPS: [number, number][] = [
  [191, 195], // Learning to Ride a Bike
  [196, 200], // Making a Birthday Cake
  [511, 515], // Dear Mina (letter)
  [516, 520], // How to Grow Beans in a Cup
  [576, 580], // How to Make Bubble Tea at Home
];
const WEB_BY_KEY: Record<string, Question> = Object.fromEntries(
  WEB_QUESTIONS.map((q) => [q.key, q]),
);
for (const [first, last] of CLOZE_UNMARKED_GROUPS) {
  for (let n = first; n <= last; n++) {
    const q = WEB_BY_KEY[`web-en-${String(n).padStart(3, "0")}`];
    if (q) q.blankIndex = n - first + 1;
  }
}

// ── Cloze target blanks, generic derivation (2026-11-29, parent 圖二） ───
// The 25 questions above are not the only unmarked cloze items: the
// parent photographed web-en-355 in a mock exam — the article has five
// gaps, the stem's only hint is a bare "5." at the very end, and no gap
// was highlighted, so the student could not tell which gap the options
// belonged to. Every remaining web English cloze group DOES carry a
// target reference in its final paragraph — "Choose the best word for
// blank N.", 「請選出第 N 格…」, or a trailing "N." — it was just never
// turned into blankIndex. Derivation: group questions by their stem
// with the final (reference) paragraph removed; inside a group, order
// by the referenced number; when the group size equals the number of
// gaps in the shared article, the target is the question's position in
// the group. Position (not the raw number) is the right target because
// one group's source numbering runs 14–17 over an article that renders
// only four gaps (web-en-091..094 — each item's explanation confirms
// its gap in order: being / playing / because / take care of). Groups
// whose size does not match the gap count, or items without a
// reference, are left unstamped rather than guessed at.
{
  const BLANK_RUN = /(?:_ *){3,}|＿+/g;
  const groups = new Map<string, { q: Question; ref: number }[]>();
  for (const q of WEB_QUESTIONS) {
    if (q.blankIndex != null || q.subject !== "english") continue;
    if (q.kind === "listening" || q.kind === "fill_in" || q.answerIndex == null) continue;
    const gaps = q.stem.match(BLANK_RUN);
    if (!gaps || gaps.length < 2) continue;
    const cut = q.stem.lastIndexOf("\n\n");
    if (cut < 0) continue;
    const tail = q.stem.slice(cut + 2);
    const refMatch =
      tail.match(/blank\s*(\d+)/i) ??
      tail.match(/第\s*(\d+)\s*格/) ??
      tail.match(/^(\d+)\.\s*$/);
    if (!refMatch || refMatch[1] == null) continue;
    const groupKey = q.stem.slice(0, cut);
    const group = groups.get(groupKey) ?? [];
    group.push({ q, ref: Number(refMatch[1]) });
    groups.set(groupKey, group);
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const first = group[0];
    if (!first) continue;
    const gapCount = (first.q.stem.match(BLANK_RUN) ?? []).length;
    if (group.length !== gapCount) continue;
    const ordered = [...group].sort((a, b) => a.ref - b.ref || a.q.key.localeCompare(b.q.key));
    ordered.forEach((entry, i) => {
      entry.q.blankIndex = i + 1;
    });
  }
}

QUESTIONS.push(...T09_QUESTIONS);

// ── Load-time bank guard (sixth task, 2026-11-28) ─────────────────────────
// The parent-reported display bugs all traced back to contaminated bank
// rows: the next question's passage leaked into an option, explanations
// swallowed other questions' text, leftover ￦ gloss marks and stray
// □／試題結束 markers reached the screen. Every question that will
// actually be SERVED (quarantined items are exempt — they never reach a
// student) must pass, mirroring shared_files/v6/test_v6_bank.js:
//   · every option ≤ 200 chars — sole exception: cap-104-英語閱讀-40
//     option A, a legitimate long "findings" option (that item is
//     quarantined in v2 anyway; the exception is kept so this guard and
//     the v6 script state the same rule);
//   · explanation ≤ 400 chars;
//   · stem / passage / options / explanation contain no  (U+F0A6,
//     the PDF private-use glyph that renders invisibly), ￦ (U+FFE6),
//     □ (U+25A1) or 試題結束;
//   · (v6.1) a stem that only points at external content (右列／左列／
//     右側／附圖／如圖／圖表／甲、乙二圖／根據本文／文中）, is shorter
//     than 60 chars and has NO passage is unanswerable — the passage /
//     chart it points at is not in the record (parent screenshot,
//     cap-111參考-社會-43). Such an item must carry its passage or be
//     quarantined; served as-is it fails the load;
//   · (v6.3) the pointer set is widened to the v6.3 sweep's patterns —
//     這段文字／這則／本詩／這首詩／這篇文章／這張圖／這項／這場／
//     這首曲／這闋詞／這二節詩／這份表格／畫線處／這段詩句／這段對話／
//     根據下列文字的結構說明 (parent screenshot, cap-107-國文-30, whose
//     「這段文字」 phrasing slipped past v6.1) — plus back-references
//     （上述／根據上述／根據以上／以下為／根據資料） that count only
//     when no substantive sentence precedes them (no 。 before the
//     match). A stem that already quotes its text inline (a 「……」
//     quote longer than 20 chars) is NOT missing its passage;
//   · (v6.4) a stem embedding two or more parenthesised option markers
//     — (A)……(B)… — is a MERGED question: the stem carries its own
//     options inline while the options array belongs to a different
//     question (conversion boundary error; 4 items found by the v6.4
//     audit). Such an item is unanswerable as served and fails the
//     load, however long the stem is and whether or not it has a
//     passage. Mirrors the no-merged-questions check in
//     test_v6_bank.js;
//   · (v6.4) English stems naming a specific text — "reading below" /
//     "reading this story" — with no passage fail the load (the two
//     English items quarantined in v6.4). The phrases sit in the
//     POINTER set like test_v6_bank.js has them, and are ADDITIONALLY
//     enforced without the <60-char gate: those two stems run
//     167–171 chars, so the length heuristic alone would not stop
//     them if they were ever un-quarantined;
//   · (v6.2) stem / passage / options / explanation contain no control
//     characters (C0/C1 ranges and DEL; newline and tab are allowed) —
//     7 items carried such residues until the v6.2 cleanup, and the
//     matching check in test_v6_bank.js (no-control-chars) states the
//     same rule. Note this is deliberately the control range only:
//     the Atbash/code-cipher glyphs in cap-106-國文-30's restored
//     passage and a few English option Ds are exam content, not
//     contamination, and they are not control characters;
//   · (2026-11-29) an explanation that states its own answer letter
//     （標準答案為 (X) 等） must agree with the stored answerIndex —
//     the mechanically checkable form of the parent's「答案跟題目
//     不符」defect class (three web-bank keys corrected at
//     ANSWER_INDEX_CORRECTIONS above after a full-bank sweep);
//   · (2026-11-29) a served stem mentioning 雙底線 must carry the
//     ⟦ ⟧ double-underline marker in its stem or passage — the
//     parent's「沒有雙底線」report (cap-107-國文-44, repaired at
//     DOUBLE_UNDERLINE_SPANS above; cap-106-社會-24 is quarantined
//     there because its span can only be located from the official
//     106 社會 paper, so it is exempt here as a quarantined item).
// Note: test_v6_bank.js checks U+FFE6 but the residue actually found in
// the wild is U+F0A6 (its JSON.stringify-based  check also cannot
// match) — that is how cap-111參考-英語閱讀-35 slipped through with
// U+F0A6 separators in its options/explanation. The separators there
// were normalized to → in bank-cap.ts at integration; this guard
// rejects BOTH codepoints so the class cannot return.
// A violation throws at module load: a contaminated bank fails loudly
// here instead of silently reaching the student.
const LONG_OPTION_EXCEPTION_KEY = "cap-104-英語閱讀-40";
// Web-bank pointer-guard exemptions (2026-11-29 merge): 9 web rows
// trip the <60-char pointer heuristic, but every one was read at merge
// time and its stem is fully self-contained — the "pointer" word is
// generic （文言文中／文章摘要）, refers to the stem's own inline quote
// or described event （這段文字／這場戰役／這項原則／這項觀察）, or names
// a standard textbook text the student has studied （鄒忌諷齊王納諫，
// one of the conversion's noted 課文題）. This matches the conversion
// report's per-item judgment of its 111 pointer hits (all
// self-contained false positives). The exemption is key-exact, like
// LONG_OPTION_EXCEPTION_KEY above: any OTHER row tripping the rule
// still fails the load.
const POINTER_GUARD_EXEMPT_KEYS = new Set([
  "web-chi-036",
  "web-chi-084",
  "web-chi-184",
  "web-chi-316",
  "web-nat-304",
  "web-soc-020",
  "web-soc-066",
  "web-soc-092",
  "web-soc-411",
]);
// v6.1 + v6.3: stems that merely point at content living outside the
// stem itself. Mirrors the POINTER / BACKREF checks in
// test_v6_bank.js (v6.3 widened set).
const POINTER_WITHOUT_PASSAGE =
  /右列|左列|右側|附圖|如圖|圖表|甲、乙二圖|根據本文|文中|這段文字|這則|本詩|這首詩|這篇文章|這張圖|這項|這場|這首曲|這闋詞|這二節詩|這份表格|畫線處|這段詩句|這段對話|根據下列文字的結構說明|reading below|reading this story/;
// v6.4: two parenthesised option markers inside one stem means the
// stem swallowed its own options — a merged question whose options
// array belongs to another item. Mirrors the MERGED check in
// test_v6_bank.js.
const MERGED_QUESTION = /\(\s*[A-D]\s*\).*\(\s*[A-D]\s*\)/s;
// v6.4: English stems naming a specific text ("reading below" /
// "reading this story") with no passage. Unlike the Chinese pointer
// set above this is NOT gated on stem length: the two v6.4 items'
// stems run 167–171 chars (they summarise the dictionary lookup
// around the missing text), so the <60-char heuristic would let
// them straight back in if they were ever un-quarantined.
const ENGLISH_READING_POINTER = /reading below|reading this story/;
// Back-references only signal a missing passage when nothing
// substantive precedes them in the stem (a 。 before the match means
// the stem already stated the facts it refers back to).
const BACKREF_WITHOUT_PASSAGE = /上述|根據上述|根據以上|以下為|根據資料/;
// A long quote inside the stem means the text IS inline, not missing.
const INLINE_LONG_QUOTE = /「[^」]{20,}」/;
// v6.2: control characters other than newline / tab. Mirrors the CTRL
// check in test_v6_bank.js. Written with explicit escapes so the rule
// is visible in source (the raw range would embed invisible bytes).
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/;
for (const q of QUESTIONS) {
  if (q.quarantined) continue;
  // Web listening rows are never served (no audio yet) and were
  // validated by test_web_bank.js in their own pipeline; the guard
  // below protects what a student can actually be served.
  if (q.kind === "listening") continue;
  const fields: [string, string][] = [
    ["題幹", q.stem],
    ["文章", q.passage ?? ""],
    ["解析", q.explanation],
    ...q.options.map((o, i): [string, string] => [`選項 ${"ABCD"[i] ?? i}`, o]),
  ];
  for (const [label, text] of fields) {
    if (
      text.includes("\uF0A6") ||
      text.includes("\uFFE6") ||
      text.includes("□") ||
      text.includes("試題結束")
    ) {
      throw new Error(
        `題庫驗證失敗：${q.key} 的${label}含有殘留標記（／￦／□／試題結束），請先清洗題庫再上線。`,
      );
    }
    if (CONTROL_CHARS.test(text)) {
      throw new Error(
        `題庫驗證失敗：${q.key} 的${label}含有控制字元（換行與 Tab 以外），請先清洗題庫再上線。`,
      );
    }
  }
  q.options.forEach((option, i) => {
    if (option.length > 200 && !(q.key === LONG_OPTION_EXCEPTION_KEY && i === 0)) {
      throw new Error(
        `題庫驗證失敗：${q.key} 的選項 ${"ABCD"[i] ?? i} 有 ${option.length} 字，超過 200 字上限（疑似混入其他題目的內容）。`,
      );
    }
  });
  // (2026-11-29) Truncated options — the parent's 圖一／圖三 screenshots:
  // options cut down to their first word ("Children", "Shaking", "They")
  // reached the student, sometimes duplicated inside one question. Two
  // rules: identical options in one question are never legitimate; and
  // in an English question WITH a passage, a single-word option while
  // at least two siblings are full sentences (≥5 words) is a fragment
  // of a cut-off sentence, not an answer. (Single-word options are
  // legitimate in vocabulary/grammar items — those have no passage and
  // their siblings are short too, so neither rule touches them.)
  {
    const trimmed = q.options.map((o) => o.trim());
    if (new Set(trimmed).size !== trimmed.length) {
      throw new Error(
        `題庫驗證失敗：${q.key} 有兩個選項文字完全相同（疑似選項被截斷後的殘句重複），請修復或將此題隔離。`,
      );
    }
    if (q.subject === "english" && q.passage) {
      const wordCounts = trimmed.map((o) => o.split(/\s+/).filter(Boolean).length);
      const sentenceSiblings = wordCounts.filter((n) => n >= 5).length;
      if (sentenceSiblings >= 2 && wordCounts.some((n) => n <= 1)) {
        throw new Error(
          `題庫驗證失敗：${q.key} 的選項中有單字殘句、其他選項卻是完整句子（選項文字被截斷），請修復或將此題隔離。`,
        );
      }
    }
    // Third shape (follow-up, same day): cap-115-英語閱讀-33 had ALL
    // FOUR options cut to single words, so neither rule above could
    // see it — no sentence sibling, no duplicate. Its explanation
    // still quotes the official correct answer in full, and the
    // stored correct option is merely that quote's first word.
    // Legitimate short answers ("Near.", "Spring.") quote back
    // exactly, so they never trip this; the check is gated on a
    // passage because non-passage items' explanation quotes run on
    // into section headers and would false-positive.
    if (q.subject === "english" && q.passage && q.answerIndex != null) {
      const quoteMatch = q.explanation.match(
        /官方標準答案為 \([A-D]\)\s*(.+?)。\s*（/s,
      );
      const quote = quoteMatch?.[1]?.trim();
      const stored = q.options[q.answerIndex]?.trim();
      if (quote && stored) {
        const quoteWords = quote.split(/\s+/).filter(Boolean).length;
        const storedWords = stored.split(/\s+/).filter(Boolean).length;
        if (
          quoteWords >= 5 &&
          storedWords <= 2 &&
          quote !== stored &&
          quote.startsWith(stored.replace(/[.!?。]+$/, ""))
        ) {
          throw new Error(
            `題庫驗證失敗：${q.key} 的正確選項只剩殘句「${stored}」，但解析引用的官方答案是完整句子（選項文字被截斷），請修復或將此題隔離。`,
          );
        }
      }
    }
  }
  // (2026-11-29) Answer-key consistency — the parent's「答案跟題目
  // 不符」report: web-chi-464's key pointed at B while its own
  // explanation (and the 六義 themselves) say A. The prose form of
  // that defect needs a human read (the sweep that found the three
  // bad keys is documented at ANSWER_INDEX_CORRECTIONS above), but
  // the letter form is mechanically exact: when an explanation
  // states its answer letter — 標準答案為 (X) / 答案為（X）/
  // 正確答案為 (X) / 應選 (X) — the stated letter must be the keyed
  // one. Verified against the full servable bank before this rule
  // shipped: 1,215 explanations state a letter, 0 disagreed.
  if (q.answerIndex != null) {
    const statedMatch =
      q.explanation.match(/標準答案為\s*[（(]([A-D])[)）]/) ??
      q.explanation.match(/答案為\s*[（(]([A-D])[)）]/) ??
      q.explanation.match(/答案是\s*[（(]([A-D])[)）]/) ??
      q.explanation.match(/正確答案為\s*[（(]([A-D])[)）]/) ??
      q.explanation.match(/正確選項為\s*[（(]([A-D])[)）]/) ??
      q.explanation.match(/應選\s*[（(]([A-D])[)）]/);
    const stated = statedMatch?.[1];
    if (stated && "ABCD".indexOf(stated) !== q.answerIndex) {
      throw new Error(
        `題庫驗證失敗：${q.key} 的解析自述答案為 ${stated}，但題庫答案指向 ${"ABCD"[q.answerIndex] ?? q.answerIndex}（答案與題目不符），請修正答案或將此題隔離。`,
      );
    }
    // No duplicate options in servable 4-choice questions
    if (q.options.length === 4 && new Set(q.options).size !== q.options.length) {
      throw new Error(
        `題庫驗證失敗：${q.key} 存在重複選項（${JSON.stringify(q.options)}），請修復或將此題隔離。`,
      );
    }
    // Check explicit 3-letter distractor list ("A、C、D 都...") on non-negative stems
    const isNegStem = /錯誤|不正確|並非|何者為非|不包括|不包含|不是|不屬於|不適合|不恰當|最不可能|沒有|哪一個錯|何者有誤|哪項錯/.test(q.stem);
    if (!isNegStem) {
      const ansLetter = "ABCD"[q.answerIndex];
      const threeDistractors = q.explanation.match(/([A-D])\s*[、,，與和及]\s*([A-D])\s*[、,，與和及]\s*([A-D])\s*(?:都|皆|均)/);
      if (threeDistractors) {
        const letters = [threeDistractors[1], threeDistractors[2], threeDistractors[3]];
        const after = q.explanation.slice(threeDistractors.index ?? 0, (threeDistractors.index ?? 0) + 35);
        if (ansLetter && new Set(letters).size === 3 && letters.includes(ansLetter) && !/都正確|皆正確|均正確|都是對/.test(after)) {
          throw new Error(
            `題庫驗證失敗：${q.key} 的解析將 ${ansLetter} 列為錯誤選項群組（${threeDistractors[0]}），與 answerIndex=${q.answerIndex} 矛盾。`,
          );
        }
      }
    }
  }
  // (2026-11-29) Double-underline presence — the parent's「沒有雙
  // 底線」report: cap-107-國文-44's stem asks about the double-
  // underlined places in its passage, but the passage carried no
  // mark at all, so the question pointed at something invisible.
  // A served stem that says 雙底線 must carry the ⟦ ⟧ marker in
  // its stem or passage (stamped at DOUBLE_UNDERLINE_SPANS above).
  if (
    q.stem.includes("雙底線") &&
    !`${q.stem}\n${q.passage ?? ""}`.includes("⟦")
  ) {
    throw new Error(
      `題庫驗證失敗：${q.key} 的題幹提到雙底線，但題幹／文章中沒有雙底線標記（⟦⟧），學生看不到題目所指的位置，請補上標記或將此題隔離。`,
    );
  }
  if (!q.passage && ENGLISH_READING_POINTER.test(q.stem)) {
    throw new Error(
      `題庫驗證失敗：${q.key} 的題幹提到指定的英文文章（reading below／reading this story）卻沒有附上文章，學生無從作答，請補回文章或將此題隔離。`,
    );
  }
  if (MERGED_QUESTION.test(q.stem)) {
    throw new Error(
      `題庫驗證失敗：${q.key} 的題幹內含兩個以上括號選項標記（(A)……(B)），是兩題合併損毀的題目（題幹內嵌自己的選項、選項陣列卻是另一題的），請修復或將此題隔離。`,
    );
  }
  if (q.explanation.length > 400) {
    throw new Error(
      `題庫驗證失敗：${q.key} 的解析有 ${q.explanation.length} 字，超過 400 字上限（疑似混入其他題目的內容）。`,
    );
  }
  if (!q.passage && q.stem.length < 60 && !INLINE_LONG_QUOTE.test(q.stem)) {
    let pointsOutside = POINTER_WITHOUT_PASSAGE.test(q.stem);
    if (!pointsOutside) {
      const backref = q.stem.match(BACKREF_WITHOUT_PASSAGE);
      if (backref && !q.stem.slice(0, backref.index).includes("。")) {
        pointsOutside = true;
      }
    }
    if (pointsOutside && !POINTER_GUARD_EXEMPT_KEYS.has(q.key)) {
      throw new Error(
        `題庫驗證失敗：${q.key} 的題幹指向外部內容（右列／圖表／本文／這段文字等）卻沒有附上文章，學生無從作答，請補回文章或將此題隔離。`,
      );
    }
  }
}

export const QUESTION_MAP: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((q) => [q.key, q]),
);

export function questionsFor(subject: SubjectKey): Question[] {
  // Quarantined CAP items are never served on any path — practice,
  // diagnostic, review top-ups and mock exams all draw from here.
  // Web-bank exclusions (2026-11-29 merge): "listening" rows have no
  // recorded audio yet, so they are served NOWHERE (not even the
  // listening room, which keeps its own 48 MP3-backed items) until
  // the MP3 batch exists; "fill_in" rows need a text input the lesson
  // player doesn't have, so lessons never see them — mock exams draw
  // them separately in startMockExam.
  return QUESTIONS.filter(
    (q) =>
      q.subject === subject &&
      !q.quarantined &&
      q.kind !== "listening" &&
      q.kind !== "fill_in",
  );
}

// ── English listening + writing content ──────────────────────────────────
// Listening: pre-recorded MP3 playback on the client (speechSynthesis was
// silently unavailable in the in-app browser); the student hears the clip
// first, transcript revealed only after answering. The room holds 48
// items: the 8 authored below (4 options each) plus the 40 CAP-format
// items in bank-listening.ts (3 options each, the real 會考 format).
// Speaking was REMOVED from the classroom entirely (2026-11-28, parent's
// V4 request): speaking practice now happens with a parent guiding the
// student through Muse / Gemini voice conversation outside the artifact.
// Writing: prompts graded by AI (ctx.inference) with correction; the lab
// UI no longer hosts writing (it lives in the classroom English subject),
// the prompts/history stay for the outcomes and parent views.

export interface ListeningItem {
  id: string;
  title: string;
  level: string;
  transcript: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const LISTENING_ITEMS: ListeningItem[] = [
  {
    id: "listen-1",
    title: "At the Library",
    level: "基礎",
    transcript: "Good morning. The library opens at eight in the morning and closes at nine in the evening. Students can borrow up to five books at a time for two weeks.",
    question: "How many books can a student borrow at a time?",
    options: ["Two books", "Three books", "Five books", "Nine books"],
    answerIndex: 2,
    explanation: "錄音說 'borrow up to five books'，所以最多借 5 本。聽力要抓數字關鍵字：時間和數量最常考。",
  },
  {
    id: "listen-2",
    title: "Weather Report",
    level: "基礎",
    transcript: "Here is the weather for tomorrow. It will be sunny and warm in the morning, but it may rain in the afternoon. Please bring an umbrella if you go out after lunch.",
    question: "What should you bring if you go out after lunch?",
    options: ["A jacket", "An umbrella", "Sunglasses", "A hat"],
    answerIndex: 1,
    explanation: "下午可能下雨，建議帶傘 (umbrella)。注意轉折詞 but 後面常是重點。",
  },
  {
    id: "listen-3",
    title: "School Trip",
    level: "進階",
    transcript: "Attention, students. Our school trip to the science museum is next Friday. The bus will leave at seven thirty, so please arrive at the school gate by seven fifteen. Don't forget to bring your student ID and lunch money.",
    question: "What time should students arrive at the school gate?",
    options: ["7:00", "7:15", "7:30", "8:00"],
    answerIndex: 1,
    explanation: "巴士 7:30 出發，但要 7:15 前到校門口集合。聽力常考這種「提早到」的細節差。",
  },
  {
    id: "listen-4",
    title: "Shopping Dialogue",
    level: "進階",
    transcript: "A: Excuse me, how much is this jacket? B: It's eight hundred dollars, but it's on sale today. You can get twenty percent off. A: Great, I'll take it.",
    question: "Why does the man decide to buy the jacket?",
    options: ["It is a new style", "It is on sale today", "It fits him well", "His friend likes it"],
    answerIndex: 1,
    explanation: "店員說今天打八折 (twenty percent off)，客人聽到 Great 就決定買，是因為特價。",
  },
  {
    id: "listen-5",
    title: "Phone Message",
    level: "挑戰",
    transcript: "Hi, this is Kevin. I'm calling about our basketball practice. Coach Wang said practice is moved from Wednesday to Thursday because the gym will be closed on Wednesday. See you at four on Thursday.",
    question: "Why was the practice moved?",
    options: ["The coach is sick", "The gym will be closed", "It will rain on Wednesday", "Too many players are busy"],
    answerIndex: 1,
    explanation: "因為體育館週三關閉 (gym will be closed)，所以練習改到週四。because 後面就是原因。",
  },
  {
    id: "listen-6",
    title: "Asking for Directions",
    level: "進階",
    transcript: "A: Excuse me, is the post office far from here? B: No, it is just around the corner. Go straight for two blocks and turn left. You will see it on your right.",
    question: "Where is the post office?",
    options: ["Across from the park", "Around the corner, on the right after turning left", "Behind the train station", "Next to the school gate"],
    answerIndex: 1,
    explanation: "路人說 just around the corner，走兩個街口左轉後在右手邊。問路聽力要跟著方向詞走：straight、turn left、on your right。",
  },
  {
    id: "listen-7",
    title: "Exam Announcement",
    level: "進階",
    transcript: "Good morning, class. Your English test will be on Friday morning, not Thursday. It covers Units Five and Six. Please bring a pencil and an eraser. No dictionaries are allowed in the classroom.",
    question: "When is the English test?",
    options: ["Thursday morning", "Friday morning", "Friday afternoon", "Next Monday"],
    answerIndex: 1,
    explanation: "老師特別更正：Friday morning, not Thursday。聽力最愛考這種「先說一個、再改口」的更正，聽到 not 要立刻改答案。",
  },
  {
    id: "listen-8",
    title: "At the Bus Stop",
    level: "挑戰",
    transcript: "A: Does this bus go to the night market? B: Yes, Bus 204 goes there. It comes every fifteen minutes. The ride takes about twenty minutes, and the ticket is fifteen dollars.",
    question: "How often does the bus come?",
    options: ["Every five minutes", "Every fifteen minutes", "Every twenty minutes", "Every thirty minutes"],
    answerIndex: 1,
    explanation: "comes every fifteen minutes 是班距。錄音裡出現三個數字（15 分鐘班距、20 分鐘車程、15 元票價），要聽清楚每個數字在講什麼。",
  },
];


export interface WritingPrompt {
  id: string;
  title: string;
  promptEn: string;
  promptZh: string;
  minWords: number;
  hints: string[];
}

export const WRITING_PROMPTS: WritingPrompt[] = [
  { id: "write-1", title: "My Best Friend", promptEn: "Write about your best friend. What does he or she look like? What do you like to do together?", promptZh: "寫你的好朋友：外表如何？你們喜歡一起做什麼？", minWords: 50, hints: ["先介紹名字和外表", "再寫你們一起做的事", "最後寫你為什麼喜歡他/她"] },
  { id: "write-2", title: "My Weekend Plan", promptEn: "What do you usually do on weekends? Write about your favorite weekend activities.", promptZh: "你週末通常做什麼？寫你最喜歡的週末活動。", minWords: 50, hints: ["用 usually / often / sometimes", "至少寫兩個活動", "注意現在簡單式第三人稱"] },
  { id: "write-3", title: "A Trip I Remember", promptEn: "Write about a trip you took with your family or friends. Where did you go? What did you do there?", promptZh: "寫一次難忘的旅行：去了哪裡？做了什麼？（注意：要用過去式）", minWords: 60, hints: ["全部用過去式 went / saw / ate", "按時間順序 first, then, finally", "最後寫你的感受"] },
  { id: "write-4", title: "My Dream Job", promptEn: "What is your dream job? Why do you want this job? What do you need to do to make your dream come true?", promptZh: "你的夢想職業是什麼？為什麼？要怎麼做才能實現？", minWords: 60, hints: ["用 I want to be a...", "用 because 說原因", "用 will / need to 說計畫"] },
  { id: "write-5", title: "My Favorite Subject", promptEn: "What is your favorite subject at school? Why do you like it? How do you study it?", promptZh: "你最喜歡的科目是什麼？為什麼喜歡？你怎麼讀這一科？", minWords: 50, hints: ["先說科目名稱", "用 because 給兩個理由", "最後寫你的讀書方法"] },
  { id: "write-6", title: "How I Prepare for a Test", promptEn: "How do you prepare for a big test? What do you do before the test, and how do you feel after it?", promptZh: "你怎麼準備大考？考前做什麼？考完有什麼感覺？", minWords: 60, hints: ["用 first, then, finally 排順序", "考前用現在式，考完感覺可用過去式", "結尾寫下次想改進的地方"] },
];

// 40 CAP-format listening items (bank-listening.ts) join the 8 authored
// items above: the listening room serves 48 items in total.
LISTENING_ITEMS.push(...LISTENING_BANK_40);

export const LISTENING_MAP: Record<string, ListeningItem> = Object.fromEntries(
  LISTENING_ITEMS.map((i) => [i.id, i]),
);
export const WRITING_MAP: Record<string, WritingPrompt> = Object.fromEntries(
  WRITING_PROMPTS.map((p) => [p.id, p]),
);
