import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, desc, eq, lte } from "drizzle-orm";
import * as schema from "./schema";
import {
LISTENING_ITEMS,
LISTENING_MAP,
QUESTION_MAP,
QUESTIONS,
SUBJECTS,
WRITING_MAP,
WRITING_PROMPTS,
questionsFor,
type Question,
type SubjectKey,
} from "./questions";
import { MATH_MOCK_MAP, MATH_MOCK_QUESTIONS } from "./bank-math-mock";
import { MATH_SOLUTIONS } from "./bank-math-solutions";
import { T09_SOLUTIONS } from "./bank-t09-solutions";

// Full worked solutions (bank-math-solutions.ts): math questions serve
// numbered derivation steps + an 易錯提醒 tip in place of the old short
// 解析. Only math keys exist in the map; every other subject returns
// null and keeps its existing explanation rendering untouched.
const solutionField = z
  .object({ steps: z.array(z.string()), tip: z.string() })
  .nullable();

function mathSolution(key: string): { steps: string[]; tip: string } | null {
  const sol = MATH_SOLUTIONS[key] ?? T09_SOLUTIONS[key];
  return sol ? { steps: [...sol.steps], tip: sol.tip } : null;
}

/**
 * Computes a 0..100 focus score from active elapsed time, window switches,
 * away duration, and idle auto-pauses.
 */
function computeFocusScore(
  elapsedSeconds: number,
  blurCount: number,
  blurSeconds: number,
  idlePauseCount: number,
): number {
  const blurRatioPenalty = Math.round(
    (blurSeconds / Math.max(60, elapsedSeconds + blurSeconds)) * 40,
  );
  const penalty = blurCount * 4 + blurRatioPenalty + idlePauseCount * 3;
  return Math.max(0, Math.min(100, 100 - penalty));
}

// ── Taipei date helpers ────────────────────────────────────────────────────

function taipeiDateKeyOf(d: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

function taipeiToday(): { dateKey: string; weekday: number } {
  const dateKey = taipeiDateKeyOf(new Date());
  const weekday = new Date(`${dateKey}T00:00:00Z`).getUTCDay();
  return { dateKey, weekday };
}

function addDays(dateKey: string, n: number): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function daysBetween(fromKey: string, toKey: string): number {
  const a = new Date(`${fromKey}T00:00:00Z`).getTime();
  const b = new Date(`${toKey}T00:00:00Z`).getTime();
  return Math.round((b - a) / 86400000);
}

// ── True-random question selection ────────────────────────────────────────
// Parent feedback (2026-11-27): "every time I press start, the first
// question is the same one." Root cause (diagnosed with Antigravity's
// v2 review): Array.prototype.sort is stable, so sorting by attempt count
// alone leaves every never-attempted question in original bank order —
// the first question was always the bank's first row. Fix: bucket by
// priority (fewest attempts first), then run a real Fisher-Yates shuffle
// INSIDE each bucket, so priority is kept but order is genuinely random
// on every single start — including the very first question.
function shuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = arr[i];
    const b = arr[j];
    if (a !== undefined && b !== undefined) {
      arr[i] = b;
      arr[j] = a;
    }
  }
  return arr;
}

function bucketedShuffle<T>(items: readonly T[], bucketOf: (item: T) => number): T[] {
  const buckets = new Map<number, T[]>();
  for (const item of items) {
    const key = bucketOf(item);
    const group = buckets.get(key) ?? [];
    group.push(item);
    buckets.set(key, group);
  }
  const keys = [...buckets.keys()].sort((a, b) => a - b);
  const out: T[] = [];
  for (const key of keys) out.push(...shuffle(buckets.get(key) ?? []));
  return out;
}

// Cram school is Mon / Wed / Fri → light days. Sun is rest (optional vocab).
const DAY_PLAN: Record<
  number,
  { mode: "light" | "full" | "rest"; focus: SubjectKey; label: string }
> = {
  0: { mode: "rest", focus: "english", label: "休息日・英文單字輕鬆看" },
  1: { mode: "light", focus: "math", label: "補習日・輕量複習" },
  2: { mode: "full", focus: "math", label: "完整日・數學主攻" },
  3: { mode: "light", focus: "science", label: "補習日・輕量複習" },
  4: { mode: "full", focus: "chinese", label: "完整日・國文＋數學" },
  5: { mode: "light", focus: "social", label: "補習日・輕量複習" },
  6: { mode: "full", focus: "math", label: "週六・綜合練習" },
};

const WEEK_PLAN = [
  { weekday: 1, day: "週一", mode: "light", focus: "math", note: "補習日：錯題重練 15 分鐘" },
  { weekday: 2, day: "週二", mode: "full", focus: "math", note: "數學主攻 30–60 分鐘" },
  { weekday: 3, day: "週三", mode: "light", focus: "science", note: "補習日：自然輕量 15 分鐘" },
  { weekday: 4, day: "週四", mode: "full", focus: "chinese", note: "國文主攻＋數學錯題" },
  { weekday: 5, day: "週五", mode: "light", focus: "social", note: "補習日：社會輕量 15 分鐘" },
  { weekday: 6, day: "週六", mode: "full", focus: "math", note: "綜合練習＋錯題本檢討" },
  { weekday: 0, day: "週日", mode: "rest", focus: "english", note: "休息或英文單字，不勉強" },
] as const;

async function computeStreak(ctx: Ctx, todayKey: string): Promise<number> {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select({ dateKey: schema.studySessions.dateKey })
    .from(schema.studySessions)
    .where(eq(schema.studySessions.completed, 1));
  const days = new Set(rows.map((r) => r.dateKey));
  let streak = 0;
  let cursor = todayKey;
  if (!days.has(cursor)) cursor = addDays(cursor, -1); // today not done yet — don't break the streak
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

async function getExamDate(ctx: Ctx): Promise<string> {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select()
    .from(schema.settings)
    .where(eq(schema.settings.key, "exam_date"));
  // 116 年會考 is a two-day exam, 2027-05-15 (Sat) – 2027-05-16 (Sun);
  // the countdown targets the FIRST day. A date the parent explicitly
  // stored via updateExamDate is always respected.
  return rows[0]?.value ?? "2027-05-15";
}

// ── 115 年會考等級對照（心測中心 2026-06-05 公告的計分結果說明）──────────
// The real CAP publishes its 答對題數／加權分數 ↔ 等級對照表 only AFTER
// each year's exam, so the 116 年 (2027) cutoffs do not exist yet and
// cannot be known in advance. Mock results are therefore ESTIMATED
// against the 115 年 tables and always labelled 推估 in the UI.
// Bands are [grade, min, max] on each table's own scale, best first.
// 國文/社會/自然 use raw correct counts; the English count table is the
// official 免參加聽力 table (reading correct count → overall grade on
// the 115 年 43-question reading paper), because this artifact's English
// mocks are reading-only. Math grades come from the weighted score
// (選擇 85% + 非選 15%, out of 100).
const GRADE_BANDS_115: Record<string, { total: number; bands: [string, number, number][] }> = {
  chinese: { total: 42, bands: [["A++", 40, 42], ["A+", 39, 39], ["A", 36, 38], ["B++", 32, 35], ["B+", 28, 31], ["B", 17, 27], ["C", 0, 16]] },
  social: { total: 54, bands: [["A++", 52, 54], ["A+", 51, 51], ["A", 48, 50], ["B++", 41, 47], ["B+", 34, 40], ["B", 20, 33], ["C", 0, 19]] },
  science: { total: 50, bands: [["A++", 47, 50], ["A+", 46, 46], ["A", 43, 45], ["B++", 36, 42], ["B+", 29, 35], ["B", 19, 28], ["C", 0, 18]] },
  english: { total: 43, bands: [["A++", 42, 43], ["A+", 41, 41], ["A", 38, 40], ["B++", 33, 37], ["B+", 26, 32], ["B", 14, 25], ["C", 0, 13]] },
};
const MATH_WEIGHTED_BANDS_115: [string, number, number][] = [
  ["A++", 91.6, 100], ["A+", 85.7, 91.59], ["A", 77.1, 85.69],
  ["B++", 68.7, 77.09], ["B+", 59.4, 68.69], ["B", 39.0, 59.39], ["C", 0, 38.99],
];
const ENGLISH_WEIGHTED_BANDS_115: [string, number, number][] = [
  ["A++", 98.14, 100], ["A+", 96.28, 98.13], ["A", 90.7, 96.27],
  ["B++", 82.3, 90.69], ["B+", 69.28, 82.29], ["B", 38.43, 69.27], ["C", 0, 38.42],
];

function bandFor(bands: [string, number, number][], value: number): string {
  for (const [grade, min, max] of bands) if (value >= min && value <= max) return grade;
  const top = bands[0];
  return top && value > top[2] ? top[0] : "C";
}

// Estimates a CAP grade for one subject's mock result against the 115 年
// tables. Papers shorter/longer than the 115 年 paper are scaled
// proportionally to the table's question count first.
function estimateGrade115(subject: string, correct: number, total: number): { grade: string; detail: string } | null {
  if (total <= 0) return null;
  if (subject === "math") {
    // The bank has no non-choice questions, so the weighted score can
    // only be bracketed: 非選 0 分 → lower end, 非選滿分 → upper end.
    const low = (correct / total) * 85;
    const high = low + 15;
    const gLow = bandFor(MATH_WEIGHTED_BANDS_115, Math.round(low * 100) / 100);
    const gHigh = bandFor(MATH_WEIGHTED_BANDS_115, Math.round(high * 100) / 100);
    return {
      grade: gLow === gHigh ? gLow : `${gHigh}～${gLow}`,
      detail: `答對 ${correct}/${total} 題；數學加權分數推估 ${low.toFixed(1)}～${high.toFixed(1)} 分（非選占 15%，本模考沒有非選題，所以給區間）`,
    };
  }
  const table = GRADE_BANDS_115[subject];
  if (!table) return null;
  const scaled = Math.round((correct / total) * table.total);
  const grade = bandFor(table.bands, scaled);
  const bandIdx = table.bands.findIndex(([g]) => g === grade);
  const nextBand = bandIdx > 0 ? table.bands[bandIdx - 1] : null;
  const needHere = nextBand ? Math.max(1, Math.ceil((nextBand[1] / table.total) * total) - correct) : 0;
  const gapNote = nextBand ? `；再多對約 ${needHere} 題可達 ${nextBand[0]}` : "（已達最高等級區間！）";
  const detail = subject === "english"
    ? `閱讀答對 ${correct}/${total} 題，換算成 115 年閱讀 ${table.total} 題約 ${scaled} 題${gapNote}（用「免聽力」對照表推估；正式英語等級是閱讀 80%＋聽力 20% 加權）`
    : `答對 ${correct}/${total} 題，換算成 115 年 ${table.total} 題約 ${scaled} 題${gapNote}`;
  return { grade, detail };
}

const subjectKeySchema = z.enum(["math", "chinese", "english", "science", "social"]);

const publicQuestion = z.object({
  key: z.string(),
  subject: z.string(),
  chapter: z.string(),
  difficulty: z.number(),
  stem: z.string(),
  passage: z.string().optional(),
  options: z.array(z.string()),
  // Cloze target blank (web bank): present only on the 25 English
  // cloze questions whose stems don't name their blank; the client
  // highlights that gap and labels it 第 N 格.
  blankIndex: z.number().optional(),
});

// Shared lesson-side shape for a served question (answers never leave
// the server). Used by startSession, fetchMoreQuestions and
// startFilteredReview so all three serve identical payloads.
function toPublicQuestion(q: Question) {
  return {
    key: q.key,
    subject: q.subject,
    chapter: q.chapter,
    difficulty: q.difficulty,
    stem: q.stem,
    ...(q.passage ? { passage: q.passage } : {}),
    options: [...q.options],
    ...(q.blankIndex != null ? { blankIndex: q.blankIndex } : {}),
  };
}

// Mock-exam questions add a kind: the math mock bank (bank-math-mock.ts)
// contains fill-in questions (kind "fill", answered with a text input,
// `unit` shown after the blank) alongside choice questions, and the
// math paper also draws web-bank fill-ins (kind "fill_in" in the bank,
// mapped to "fill" here). Other subjects' mock papers are choice-only.
const mockQuestion = z.object({
  key: z.string(),
  subject: z.string(),
  chapter: z.string(),
  difficulty: z.number(),
  kind: z.enum(["choice", "fill"]),
  stem: z.string(),
  passage: z.string().optional(),
  options: z.array(z.string()),
  unit: z.string().optional(),
  blankIndex: z.number().optional(),
});

// Fill-in grading: compare after stripping all whitespace and a trailing
// unit the student may have typed (the bank's acceptedAnswers already
// list comma variants like "4,000" alongside "4000").
function normalizeFillAnswer(raw: string, unit: string): string {
  let s = raw.replace(/\s+/g, "");
  if (unit && s.endsWith(unit)) s = s.slice(0, s.length - unit.length);
  return s;
}

function gradeFillAnswer(item: { acceptedAnswers?: string[]; unit?: string }, raw: string | undefined): boolean {
  if (!raw || !raw.trim()) return false;
  const unit = item.unit ?? "";
  const given = normalizeFillAnswer(raw, unit);
  return (item.acceptedAnswers ?? []).some((a) => normalizeFillAnswer(a, unit) === given);
}

// Unified lesson-side lookup: main-bank questions plus the math mock
// bank's CHOICE questions (scenario sub-questions), converted to the
// lesson Question shape so mistake-book review can serve and grade them.
// Fill-in questions are deliberately NOT convertible — the lesson player
// is tap-to-answer only; fill mistakes stay readable in the mistake book
// and are re-tested by taking another math mock.
// Whether a mistake-book row can actually be re-practised in the
// lesson player right now. A row stops being reviewable when its
// question leaves the servable bank: quarantined after a defect sweep
// (e.g. cap-111參考-社會-43, quarantined for a missing chart AFTER the
// student had already missed it), split/renamed by a bank rebuild, or
// a mock fill-in (the lesson player has no text input). Unreviewable
// rows used to keep counting as "due" forever: the mistake book's
// per-subject review button counted them, but startSession's review
// mode silently filters unservable questions out and tops the session
// up with fresh practice — so the student finished review session
// after review session (the parent's 圖四 report) while the button and
// the due count never moved. Due signals (this helper) therefore count
// only reviewable rows, and getMistakes flags the rest so the book can
// label them instead of presenting them as pending work.
function mistakeReviewable(questionKey: string): boolean {
  const q = lookupQuestion(questionKey);
  return q != null && !q.quarantined && q.kind !== "fill_in";
}

// The narrower check behind every "due" signal (mistake-book subject
// buttons, dashboard banner, daily snapshot): those all start a
// session through startSession's review mode, which resolves due
// mistakes through QUESTION_MAP only — so a row counts as due only
// when THAT path can serve it. (Math-mock scenario choice questions
// stay reviewable via the filtered-review path above, but the due
// button cannot serve them, so they are not "due" either.)
function mistakeDueReviewable(questionKey: string): boolean {
  const q = QUESTION_MAP[questionKey];
  return q != null && !q.quarantined && q.kind !== "fill_in";
}

function lookupQuestion(key: string): Question | undefined {
  const q = QUESTION_MAP[key];
  if (q) return q;
  const mq = MATH_MOCK_MAP[key];
  if (mq && mq.kind === "choice" && mq.options && mq.options.length === 4 && mq.answerIndex != null) {
    return {
      key: mq.key,
      subject: "math",
      chapter: mq.chapter,
      difficulty: mq.difficulty,
      stem: mq.stem,
      ...(mq.passage ? { passage: mq.passage } : {}),
      options: mq.options as [string, string, string, string],
      answerIndex: mq.answerIndex,
      explanation: mq.explanation,
    };
  }
  return undefined;
}

// Weak-point grouping (sixth task, 2026-11-28): CAP v2 questions carry a
// `topic` （主題）, so the weak stats group by subject + topic and the
// home page, parent report and outcomes page show real topic names
// （文言文閱讀、字彙…) instead of bare exam years. Attempts and mistakes
// only store the question's chapter (for CAP that is the exam year), so
// the topic is resolved live from the bank by questionKey; questions
// without a topic (built-in, generated, math-mock banks) fall back to
// their stored chapter label.
function weakGroupOf(questionKey: string, storedChapter: string): string {
  return QUESTION_MAP[questionKey]?.topic ?? storedChapter;
}

// Weak-point rule (parent report 2026-11-28: the 「最需加強」 calculation
// "looked wrong"). Diagnosis: the three surfaces that name a weakness
// each used a different, sample-blind rule — the dashboard flagged any
// topic with ≥1 attempt under 60% (a single wrong answer = 0% instantly
// became a 「弱點」, and the list was unbounded), the outcomes page had
// NO accuracy threshold at all (the least-bad chapter was listed even
// at 90%+), and everywhere sorted purely by accuracy, so 0/2 outranked
// 12 wrong out of 30 attempts. One shared rule now applies everywhere:
// a topic/chapter only counts as needing work with real evidence —
// at least 3 attempts, at least 2 wrong, and accuracy below 60% — and
// ranking is by wrong-answer count first (most evidence of a problem
// first), then by accuracy. One unlucky wrong answer, or a chapter
// practised only once or twice, can no longer be named the weakest.
const WEAK_MIN_ATTEMPTS = 3;
const WEAK_MIN_WRONG = 2;
const WEAK_MAX_ACCURACY = 0.6;

function isWeakGroup(n: number, c: number): boolean {
  return (
    n >= WEAK_MIN_ATTEMPTS &&
    n - c >= WEAK_MIN_WRONG &&
    c / n < WEAK_MAX_ACCURACY
  );
}

function compareWeak(
  a: { n: number; c: number },
  b: { n: number; c: number },
): number {
  const wrongDiff = b.n - b.c - (a.n - a.c);
  if (wrongDiff !== 0) return wrongDiff;
  const accDiff = a.c / a.n - b.c / b.n;
  if (accDiff !== 0) return accDiff;
  return b.n - a.n;
}

// ── Actions ────────────────────────────────────────────────────────────────

export const Actions = {
  getDashboard: defineAction({
    description:
      "Returns the student home dashboard: exam countdown, today's light/full plan, streak, per-subject progress, due mistakes, and the weekly rhythm.",
    request: z.object({}),
    response: z.object({
      todayKey: z.string(),
      weekday: z.number(),
      daysLeft: z.number(),
      examDate: z.string(),
      mode: z.string(),
      modeLabel: z.string(),
      focusSubject: z.string(),
      streak: z.number(),
      totalSessions: z.number(),
      totalMinutes: z.number(),
      dueMistakes: z.number(),
      openMistakes: z.number(),
      masteredMistakes: z.number(),
      todayDone: z.boolean(),
      subjects: z.array(
        z.object({
          key: z.string(),
          name: z.string(),
          color: z.string(),
          soft: z.string(),
          note: z.string(),
          attempts: z.number(),
          correct: z.number(),
          accuracy: z.number(),
          bankSize: z.number(),
          weakChapters: z.array(z.string()),
        }),
      ),
      weekPlan: z.array(
        z.object({
          weekday: z.number(),
          day: z.string(),
          mode: z.string(),
          focus: z.string(),
          note: z.string(),
        }),
      ),
      recentSessions: z.array(
        z.object({
          id: z.number(),
          subject: z.string(),
          mode: z.string(),
          dateKey: z.string(),
          totalQuestions: z.number(),
          correctCount: z.number(),
          plannedMinutes: z.number(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const { dateKey, weekday } = taipeiToday();
      const plan = DAY_PLAN[weekday] ?? DAY_PLAN[2]!;
      const examDate = await getExamDate(ctx);
      const streak = await computeStreak(ctx, dateKey);

      const allAttempts = await db.select().from(schema.attempts);
      const completedSessions = await db
        .select()
        .from(schema.studySessions)
        .where(eq(schema.studySessions.completed, 1))
        .orderBy(desc(schema.studySessions.id));
      const mistakeRows = await db.select().from(schema.mistakes);
      const dueMistakes = mistakeRows.filter(
        (m) =>
          m.status === "open" &&
          m.nextDue <= dateKey &&
          mistakeDueReviewable(m.questionKey),
      ).length;

      const subjects = SUBJECTS.map((s) => {
        const mine = allAttempts.filter((a) => a.subject === s.key);
        const correct = mine.filter((a) => a.isCorrect === 1).length;
        const byChapter = new Map<string, { n: number; c: number }>();
        for (const a of mine) {
          const group = weakGroupOf(a.questionKey, a.chapter);
          const cur = byChapter.get(group) ?? { n: 0, c: 0 };
          cur.n += 1;
          if (a.isCorrect === 1) cur.c += 1;
          byChapter.set(group, cur);
        }
        const weakChapters = [...byChapter.entries()]
          .filter(([, v]) => isWeakGroup(v.n, v.c))
          .sort((a, b) => compareWeak(a[1], b[1]))
          .slice(0, 3)
          .map(([name]) => name);
        return {
          key: s.key,
          name: s.name,
          color: s.color,
          soft: s.soft,
          note: s.note,
          attempts: mine.length,
          correct,
          accuracy: mine.length ? Math.round((correct / mine.length) * 100) : 0,
          bankSize: questionsFor(s.key).length,
          weakChapters,
        };
      });

      return {
        todayKey: dateKey,
        weekday,
        daysLeft: Math.max(0, daysBetween(dateKey, examDate)),
        examDate,
        mode: plan.mode,
        modeLabel: plan.label,
        focusSubject: plan.focus,
        streak,
        totalSessions: completedSessions.length,
        totalMinutes: completedSessions.reduce(
          (sum, s) => sum + Math.round(s.elapsedSeconds / 60),
          0,
        ),
        dueMistakes,
        openMistakes: mistakeRows.filter(
          (m) => m.status === "open" && mistakeReviewable(m.questionKey),
        ).length,
        masteredMistakes: mistakeRows.filter((m) => m.status === "mastered").length,
        todayDone: completedSessions.some((s) => s.dateKey === dateKey),
        subjects,
        weekPlan: WEEK_PLAN.map((w) => ({ ...w })),
        recentSessions: completedSessions.slice(0, 5).map((s) => ({
          id: s.id,
          subject: s.subject,
          mode: s.mode,
          dateKey: s.dateKey,
          totalQuestions: s.totalQuestions,
          correctCount: s.correctCount,
          plannedMinutes: s.plannedMinutes,
        })),
      };
    },
  }),

  startSession: defineAction({
    description:
      "Starts a study session for one subject and returns its questions (without answers). Selection is bucketed true-random: fewest-attempted questions and weak chapters get priority buckets, but order inside each bucket is Fisher-Yates shuffled, so the first question differs on every start. Practice is time-boxed and unlimited: it returns the subject's whole bank and the client keeps pulling more via fetchMoreQuestions until the chosen minutes run out. Diagnostic stays a fixed 10 Q spread across chapters; review serves due mistakes in random order.",
    request: z.object({
      subject: subjectKeySchema,
      mode: z.enum(["diagnostic", "practice", "review"]),
      plannedMinutes: z.number().int().min(10).max(90),
    }),
    response: z.object({
      sessionId: z.number(),
      timed: z.boolean(),
      timeLimitSeconds: z.number(),
      questions: z.array(publicQuestion),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { dateKey } = taipeiToday();
      const bank = questionsFor(args.subject);

      // Lifetime attempt stats drive the priority buckets for every mode:
      // fewest-attempted questions first, weak chapters earlier within the
      // same attempt count — but the order inside each bucket is a true
      // Fisher-Yates shuffle, so pressing "start" never serves the same
      // first question twice in a row (see bucketedShuffle above).
      const past = await db
        .select()
        .from(schema.attempts)
        .where(eq(schema.attempts.subject, args.subject));
      const seen = new Map<string, number>();
      const chapterStats = new Map<string, { n: number; c: number }>();
      for (const a of past) {
        seen.set(a.questionKey, (seen.get(a.questionKey) ?? 0) + 1);
        const cur = chapterStats.get(a.chapter) ?? { n: 0, c: 0 };
        cur.n += 1;
        if (a.isCorrect === 1) cur.c += 1;
        chapterStats.set(a.chapter, cur);
      }
      // Bucket key: attempts dominate (×100); within the same attempt
      // count, weaker chapters (lower accuracy, never-tried = 0) come in
      // earlier buckets. Two questions sharing a bucket are ordered purely
      // by the shuffle.
      const priorityBucket = (q: (typeof QUESTIONS)[number]): number => {
        const s = chapterStats.get(q.chapter);
        const weak = !s || s.n === 0 ? 0 : Math.round((s.c / s.n) * 10);
        return (seen.get(q.key) ?? 0) * 100 + weak;
      };

      let picked: (typeof QUESTIONS)[number][] = [];
      if (args.mode === "review") {
        const due = await db
          .select()
          .from(schema.mistakes)
          .where(
            and(
              eq(schema.mistakes.subject, args.subject),
              eq(schema.mistakes.status, "open"),
              lte(schema.mistakes.nextDue, dateKey),
            ),
          )
          .orderBy(schema.mistakes.lastWrongAt);
        // Due mistakes in random order — review must not open with the
        // same oldest mistake every time either.
        picked = shuffle(
          due
            .map((m) => QUESTION_MAP[m.questionKey])
            // Quarantined questions are never served, even when an old
            // mistake-book row still points at one. Web fill-ins are
            // also excluded: a fill-in mistake from a math mock needs
            // a text input, which the lesson player doesn't have (same
            // rule as the math-mock bank's own fill-ins).
            .filter((q): q is NonNullable<typeof q> => q != null && !q.quarantined && q.kind !== "fill_in"),
        );
        if (picked.length === 0) {
          picked = bucketedShuffle(bank, priorityBucket).slice(0, 10);
        }
        // If only a few due, top up with fresh practice so review isn't just 2-3 Q
        if (picked.length > 0 && picked.length < 8) {
          const pickedKeys = new Set(picked.map((q) => q.key));
          const extra = bucketedShuffle(
            bank.filter((q) => !pickedKeys.has(q.key)),
            priorityBucket,
          ).slice(0, 8 - picked.length);
          picked = [...picked, ...extra];
        }
      } else if (args.mode === "diagnostic") {
        // Spread 10 questions across chapters: each chapter contributes
        // its least-attempted questions first, but both the chapter order
        // and the pick inside each chapter's attempt-tier are shuffled,
        // so a retaken diagnostic opens differently every time.
        const groups = new Map<string, (typeof QUESTIONS)[number][]>();
        for (const q of bank) {
          const g = groups.get(q.chapter) ?? [];
          g.push(q);
          groups.set(q.chapter, g);
        }
        const chapters = shuffle(
          [...groups.values()].map((g) =>
            bucketedShuffle(g, (q) => seen.get(q.key) ?? 0),
          ),
        );
        const target = Math.min(10, bank.length);
        picked = [];
        let round = 0;
        while (picked.length < target) {
          let progressed = false;
          for (const g of chapters) {
            const q = g[round];
            if (q) {
              picked.push(q);
              progressed = true;
              if (picked.length >= target) break;
            }
          }
          if (!progressed) break;
          round += 1;
        }
      } else {
        // Timed, unlimited practice: serve the WHOLE bank, bucketed by
        // (fewest attempts, weakest chapter) with a true shuffle inside
        // each bucket. When the student finishes the bank before time is
        // up, the client calls fetchMoreQuestions for another pass — the
        // clock, not a question count, ends the session.
        picked = bucketedShuffle(bank, priorityBucket);
      }

      const inserted = await db
        .insert(schema.studySessions)
        .values({
          subject: args.subject,
          mode: args.mode,
          plannedMinutes: args.plannedMinutes,
          dateKey,
        })
        .returning({ id: schema.studySessions.id });
      const session = inserted[0];
      if (!session) throw new Error("startSession: insert returned no rows");
      ctx.invalidateQueries();
      return {
        sessionId: session.id,
        timed: args.mode === "practice",
        timeLimitSeconds: args.mode === "practice" ? args.plannedMinutes * 60 : 0,
        questions: picked.map(toPublicQuestion),
      };
    },
  }),

  fetchMoreQuestions: defineAction({
    description:
      "Returns the next batch of questions for an ongoing timed practice session: questions not yet served in this session first (weak chapters first), then a re-shuffled second pass over the bank so a session never runs out of questions before its time is up.",
    request: z.object({
      sessionId: z.number().int().positive(),
      subject: subjectKeySchema,
      servedKeys: z.array(z.string().min(1).max(64)).max(300),
    }),
    response: z.object({
      questions: z.array(publicQuestion),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const sessionRows = await db
        .select()
        .from(schema.studySessions)
        .where(eq(schema.studySessions.id, args.sessionId));
      const session = sessionRows[0];
      if (!session) throw new Error("找不到這堂課，請重新開始。");
      if (session.completed === 1) throw new Error("這堂課已經結束了。");
      const bank = questionsFor(args.subject);
      const served = new Set(args.servedKeys);
      const past = await db
        .select()
        .from(schema.attempts)
        .where(eq(schema.attempts.subject, args.subject));
      const seen = new Map<string, number>();
      const chapterStats = new Map<string, { n: number; c: number }>();
      for (const a of past) {
        seen.set(a.questionKey, (seen.get(a.questionKey) ?? 0) + 1);
        const cur = chapterStats.get(a.chapter) ?? { n: 0, c: 0 };
        cur.n += 1;
        if (a.isCorrect === 1) cur.c += 1;
        chapterStats.set(a.chapter, cur);
      }
      const chapterScore = (chapter: string): number => {
        const s = chapterStats.get(chapter);
        if (!s || s.n === 0) return 0;
        return Math.round((s.c / s.n) * 10);
      };
      // Fresh questions first: bucketed by (fewest lifetime attempts,
      // weakest chapter), true-shuffled inside each bucket — same engine
      // as startSession, so mid-session batches are random too.
      const fresh = bucketedShuffle(
        bank.filter((q) => !served.has(q.key)),
        (q) => (seen.get(q.key) ?? 0) * 100 + chapterScore(q.chapter),
      );
      let picked: (typeof QUESTIONS)[number][] = fresh.slice(0, 8);
      if (picked.length < 8) {
        // Bank exhausted this session: second pass over the questions
        // attempted the fewest times overall, skipping the last 8 served
        // so a repeat never comes straight back.
        const recent = new Set(args.servedKeys.slice(-8));
        const again = bank
          .filter((q) => !recent.has(q.key))
          .map((q) => ({ q, r: (seen.get(q.key) ?? 0) * 2 + Math.random() }))
          .sort((a, b) => a.r - b.r)
          .map((x) => x.q);
        picked = [...picked, ...again.slice(0, 8 - picked.length)];
      }
      return {
        questions: picked.map(toPublicQuestion),
      };
    },
  }),

  submitAnswer: defineAction({
    description:
      "Records one answer, returns whether it was correct plus the explanation, and files wrong answers into the mistake book automatically.",
    request: z.object({
      sessionId: z.number().int().positive(),
      questionKey: z.string().min(1).max(64),
      chosenIndex: z.number().int().min(0).max(3),
      spentSeconds: z.number().int().min(0).max(3600).optional(),
    }),
    response: z.object({
      isCorrect: z.boolean(),
      correctIndex: z.number(),
      explanation: z.string(),
      annotations: z.array(z.object({ term: z.string(), gloss: z.string() })),
      solution: solutionField,
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const q = lookupQuestion(args.questionKey);
      if (!q) throw new Error("找不到這道題目，請重新開始課程。");
      // Fill-ins (answerIndex null) are graded from their fillText in
      // mock exams only; the lesson player can never legitimately
      // submit one, so refuse rather than mis-grade it as a choice.
      const correctIndex = q.answerIndex;
      if (correctIndex == null) throw new Error("這題是填空題，要用寫的作答，請到模擬考區的數學模考練習。");
      const sessionRows = await db
        .select()
        .from(schema.studySessions)
        .where(eq(schema.studySessions.id, args.sessionId));
      const session = sessionRows[0];
      if (!session) throw new Error("找不到這堂課，請重新開始。");

      const isCorrect = args.chosenIndex === correctIndex;
      const { dateKey } = taipeiToday();

      await db.insert(schema.attempts).values({
        sessionId: args.sessionId,
        questionKey: q.key,
        subject: q.subject,
        chapter: q.chapter,
        isCorrect: isCorrect ? 1 : 0,
        spentSeconds: args.spentSeconds ?? 0,
      });
      await db
        .update(schema.studySessions)
        .set({
          totalQuestions: session.totalQuestions + 1,
          correctCount: session.correctCount + (isCorrect ? 1 : 0),
        })
        .where(eq(schema.studySessions.id, args.sessionId));

      if (!isCorrect) {
        // File into the mistake book, due again tomorrow.
        const existing = await db
          .select()
          .from(schema.mistakes)
          .where(eq(schema.mistakes.questionKey, q.key));
        const prev = existing[0];
        if (prev) {
          await db
            .update(schema.mistakes)
            .set({
              status: "open",
              wrongCount: prev.wrongCount + 1,
              lastWrongAt: new Date(),
              nextDue: addDays(dateKey, 1),
              masteredAt: null,
            })
            .where(eq(schema.mistakes.id, prev.id));
        } else {
          await db.insert(schema.mistakes).values({
            questionKey: q.key,
            subject: q.subject,
            chapter: q.chapter,
            status: "open",
            wrongCount: 1,
            nextDue: addDays(dateKey, 1),
          });
        }
      } else if (session.mode === "review") {
        await db
          .update(schema.mistakes)
          .set({ status: "mastered", masteredAt: new Date() })
          .where(
            and(
              eq(schema.mistakes.questionKey, q.key),
              eq(schema.mistakes.status, "open"),
            ),
          );
      }
      ctx.invalidateQueries();
      return {
        isCorrect,
        correctIndex,
        explanation: q.explanation,
        annotations: q.annotations ?? [],
        solution: mathSolution(q.key),
      };
    },
  }),

  finishSession: defineAction({
    description: "Marks a study session complete with its elapsed time and returns a summary with KPI: accuracy, average seconds per question, and questions per 10 minutes (pace).",
    request: z.object({
      sessionId: z.number().int().positive(),
      elapsedSeconds: z.number().int().min(0).max(7200),
      blurCount: z.number().int().min(0).max(999).optional(),
      blurSeconds: z.number().int().min(0).max(7200).optional(),
      idlePauseCount: z.number().int().min(0).max(999).optional(),
    }),
    response: z.object({
      totalQuestions: z.number(),
      correctCount: z.number(),
      accuracy: z.number(),
      streak: z.number(),
      plannedMinutes: z.number(),
      avgSecondsPerQuestion: z.number(),
      questionsPer10Min: z.number(),
      blurCount: z.number(),
      blurSeconds: z.number(),
      idlePauseCount: z.number(),
      focusScore: z.number(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { dateKey } = taipeiToday();
      const blurCount = args.blurCount ?? 0;
      const blurSeconds = args.blurSeconds ?? 0;
      const idlePauseCount = args.idlePauseCount ?? 0;
      await db
        .update(schema.studySessions)
        .set({
          completed: 1,
          elapsedSeconds: args.elapsedSeconds,
          blurCount,
          blurSeconds,
          idlePauseCount,
          completedAt: new Date(),
        })
        .where(eq(schema.studySessions.id, args.sessionId));
      const rows = await db
        .select()
        .from(schema.studySessions)
        .where(eq(schema.studySessions.id, args.sessionId));
      const s = rows[0];
      const streak = await computeStreak(ctx, dateKey);
      ctx.invalidateQueries();
      const total = s?.totalQuestions ?? 0;
      return {
        totalQuestions: total,
        correctCount: s?.correctCount ?? 0,
        accuracy: s && total > 0
          ? Math.round((s.correctCount / total) * 100)
          : 0,
        streak,
        plannedMinutes: s?.plannedMinutes ?? 0,
        avgSecondsPerQuestion: total > 0 ? Math.round(args.elapsedSeconds / total) : 0,
        questionsPer10Min: args.elapsedSeconds > 0
          ? Math.round((total / (args.elapsedSeconds / 600)) * 10) / 10
          : 0,
        blurCount,
        blurSeconds,
        idlePauseCount,
        focusScore: computeFocusScore(args.elapsedSeconds, blurCount, blurSeconds, idlePauseCount),
      };
    },
  }),

  getMistakes: defineAction({
    description: "Lists the mistake book with everything the classified view needs: subject, chapter, difficulty, wrong count, last-wrong time, due date, mastery status, and the student's error-reason tag. The client groups/filters by subject tab, chapter, reason, and status, and sorts by recent / most-wrong / hardest.",
    request: z.object({}),
    response: z.object({
      mistakes: z.array(
        z.object({
          id: z.number(),
          questionKey: z.string(),
          subject: z.string(),
          subjectName: z.string(),
          chapter: z.string(),
          stem: z.string(),
          blankIndex: z.number().optional(),
          difficulty: z.number(),
          status: z.string(),
          reason: z.string(),
          wrongCount: z.number(),
          nextDue: z.string(),
          lastWrongAt: z.string(),
          due: z.boolean(),
          reviewable: z.boolean(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const { dateKey } = taipeiToday();
      const rows = await db.select().from(schema.mistakes);
      const nameOf = (k: string) =>
        SUBJECTS.find((s) => s.key === k)?.name ?? k;
      const list = rows
        .map((m) => {
          const q = QUESTION_MAP[m.questionKey];
          const mq = q ? undefined : MATH_MOCK_MAP[m.questionKey];
          return {
            id: m.id,
            questionKey: m.questionKey,
            subject: m.subject,
            subjectName: nameOf(m.subject),
            // Label by 主題 (topic) when the bank has one — the stored
            // chapter for CAP questions is just the exam year.
            chapter: q?.topic ?? m.chapter,
            stem: q?.stem ?? (mq ? (mq.passage ? `${mq.groupTitle ?? "情境題組"}：${mq.stem}` : mq.stem) : "（題目已更新）"),
            ...(q?.blankIndex != null ? { blankIndex: q.blankIndex } : {}),
            difficulty: q?.difficulty ?? mq?.difficulty ?? 2,
            status: m.status,
            reason: m.reason,
            wrongCount: m.wrongCount,
            nextDue: m.nextDue,
            lastWrongAt: m.lastWrongAt.toISOString(),
            // "Due" means actionable today: the due-review path must be
            // able to serve the question (see mistakeDueReviewable). An
            // unservable row stays in the book, flagged reviewable:
            // false, instead of posing as pending work forever.
            due:
              m.status === "open" &&
              m.nextDue <= dateKey &&
              mistakeDueReviewable(m.questionKey),
            reviewable: mistakeReviewable(m.questionKey),
          };
        })
        .sort((a, b) => {
          if (a.status !== b.status) return a.status === "open" ? -1 : 1;
          return a.nextDue.localeCompare(b.nextDue);
        });
      return { mistakes: list };
    },
  }),

  tagMistakeReason: defineAction({
    description: "Tags why a mistake-book question was answered wrong (concept / careless / misread / vocab / timeout / untagged), from the lesson feedback card or the mistake book. Used by the classified mistake book's reason filter.",
    request: z.object({
      questionKey: z.string().min(1).max(64),
      reason: z.enum(["concept", "careless", "misread", "vocab", "timeout", "untagged"]),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args): Promise<{ ok: boolean }> {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.mistakes)
        .where(eq(schema.mistakes.questionKey, args.questionKey));
      const row = rows[0];
      if (!row) throw new Error("找不到這題的錯題紀錄。");
      await db
        .update(schema.mistakes)
        .set({ reason: args.reason })
        .where(eq(schema.mistakes.id, row.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  startFilteredReview: defineAction({
    description: "Starts an untimed review lesson from an explicit set of mistake-book question keys (the classified mistake book's 'review the current filter' button). Questions are served in shuffled order; answering correctly in review mode masters the mistake, same as a normal review session.",
    request: z.object({
      questionKeys: z.array(z.string().min(1).max(64)).min(1).max(60),
    }),
    response: z.object({
      sessionId: z.number(),
      questions: z.array(publicQuestion),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { dateKey } = taipeiToday();
      const seenKeys = new Set<string>();
      const picked: (typeof QUESTIONS)[number][] = [];
      let fillOnly = 0;
      for (const key of args.questionKeys) {
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        const q = lookupQuestion(key);
        if (q && !q.quarantined && q.kind !== "fill_in") picked.push(q);
        else if ((q && q.kind === "fill_in") || MATH_MOCK_MAP[key]) fillOnly++;
      }
      if (picked.length === 0) {
        if (fillOnly > 0) throw new Error("選到的錯題是數學填空題 — 填空題要用寫的算，沒辦法在這裡點選重練。請對照錯題本自己算一遍，或到模擬考區再考一次數學驗收。");
        throw new Error("這些錯題的題目已更新，請重新整理錯題本。");
      }
      const subjects = new Set(picked.map((q) => q.subject));
      const sessionSubject = subjects.size === 1 ? picked[0]!.subject : "mixed";
      const inserted = await db
        .insert(schema.studySessions)
        .values({
          subject: sessionSubject,
          mode: "review",
          plannedMinutes: 15,
          dateKey,
        })
        .returning({ id: schema.studySessions.id });
      const session = inserted[0];
      if (!session) throw new Error("無法開始重練，請再試一次。");
      ctx.invalidateQueries();
      return {
        sessionId: session.id,
        questions: shuffle(picked).map(toPublicQuestion),
      };
    },
  }),

  getParentReport: defineAction({
    description:
      "Returns the parent progress report: last-7-days activity, per-subject accuracy, weak chapters, mistake-book status, and recent sessions.",
    request: z.object({}),
    response: z.object({
      weekSessions: z.number(),
      weekMinutes: z.number(),
      weekQuestions: z.number(),
      weekAccuracy: z.number(),
      streak: z.number(),
      totalSessions: z.number(),
      openMistakes: z.number(),
      masteredMistakes: z.number(),
      subjects: z.array(
        z.object({
          key: z.string(),
          name: z.string(),
          color: z.string(),
          attempts: z.number(),
          accuracy: z.number(),
        }),
      ),
      weakChapters: z.array(
        z.object({
          subjectName: z.string(),
          chapter: z.string(),
          attempts: z.number(),
          wrong: z.number(),
          accuracy: z.number(),
        }),
      ),
      recentSessions: z.array(
        z.object({
          id: z.number(),
          subjectName: z.string(),
          mode: z.string(),
          dateKey: z.string(),
          totalQuestions: z.number(),
          correctCount: z.number(),
          minutes: z.number(),
        }),
      ),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const { dateKey } = taipeiToday();
      const weekStart = addDays(dateKey, -6);
      const nameOf = (k: string) =>
        k === "mixed" ? "跨科錯題" : SUBJECTS.find((s) => s.key === k)?.name ?? k;

      const completed = await db
        .select()
        .from(schema.studySessions)
        .where(eq(schema.studySessions.completed, 1))
        .orderBy(desc(schema.studySessions.id));
      const week = completed.filter((s) => s.dateKey >= weekStart);
      const allAttempts = await db.select().from(schema.attempts);
      const weekAttempts = allAttempts.filter((a) => {
        const sess = completed.find((s) => s.id === a.sessionId);
        return sess != null && sess.dateKey >= weekStart;
      });
      const mistakeRows = await db.select().from(schema.mistakes);

      const chapterStats = new Map<
        string,
        { subject: string; chapter: string; n: number; c: number }
      >();
      for (const a of allAttempts) {
        const group = weakGroupOf(a.questionKey, a.chapter);
        const key = `${a.subject}|${group}`;
        const cur = chapterStats.get(key) ?? {
          subject: a.subject,
          chapter: group,
          n: 0,
          c: 0,
        };
        cur.n += 1;
        if (a.isCorrect === 1) cur.c += 1;
        chapterStats.set(key, cur);
      }

      return {
        weekSessions: week.length,
        weekMinutes: week.reduce((sum, s) => sum + Math.round(s.elapsedSeconds / 60), 0),
        weekQuestions: weekAttempts.length,
        weekAccuracy: weekAttempts.length
          ? Math.round(
              (weekAttempts.filter((a) => a.isCorrect === 1).length /
                weekAttempts.length) *
                100,
            )
          : 0,
        streak: await computeStreak(ctx, dateKey),
        totalSessions: completed.length,
        openMistakes: mistakeRows.filter(
          (m) => m.status === "open" && mistakeReviewable(m.questionKey),
        ).length,
        masteredMistakes: mistakeRows.filter((m) => m.status === "mastered").length,
        subjects: SUBJECTS.map((s) => {
          const mine = allAttempts.filter((a) => a.subject === s.key);
          const c = mine.filter((a) => a.isCorrect === 1).length;
          return {
            key: s.key,
            name: s.name,
            color: s.color,
            attempts: mine.length,
            accuracy: mine.length ? Math.round((c / mine.length) * 100) : 0,
          };
        }),
        weakChapters: [...chapterStats.values()]
          .filter((v) => isWeakGroup(v.n, v.c))
          .sort(compareWeak)
          .slice(0, 5)
          .map((v) => ({
            subjectName: nameOf(v.subject),
            chapter: v.chapter,
            attempts: v.n,
            wrong: v.n - v.c,
            accuracy: Math.round((v.c / v.n) * 100),
          })),
        recentSessions: completed.slice(0, 8).map((s) => ({
          id: s.id,
          subjectName: nameOf(s.subject),
          mode: s.mode,
          dateKey: s.dateKey,
          totalQuestions: s.totalQuestions,
          correctCount: s.correctCount,
          minutes: Math.max(1, Math.round(s.elapsedSeconds / 60)),
        })),
      };
    },
  }),

  updateExamDate: defineAction({
    description: "Updates the 會考 exam date used for the countdown (YYYY-MM-DD).",
    request: z.object({ examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
    response: z.object({ examDate: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .insert(schema.settings)
        .values({ key: "exam_date", value: args.examDate })
        .onConflictDoUpdate({
          target: schema.settings.key,
          set: { value: args.examDate },
        });
      ctx.invalidateQueries();
      return { examDate: args.examDate };
    },
  }),

  resetAllData: defineAction({
    description:
      "Erases ALL learning data — study sessions, attempts, the mistake book, mock exams and their attempts, English writings and practice logs, and daily snapshots — so the student starts from zero. Settings (e.g. the exam date) are kept. The client must pass confirmed: true; the parent view asks twice before calling this.",
    request: z.object({ confirmed: z.literal(true) }),
    response: z.object({
      ok: z.boolean(),
      cleared: z.object({
        sessions: z.number(),
        attempts: z.number(),
        mistakes: z.number(),
        mockExams: z.number(),
        englishLogs: z.number(),
        writings: z.number(),
      }),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const sessions = await db.select({ id: schema.studySessions.id }).from(schema.studySessions);
      const attemptRows = await db.select({ id: schema.attempts.id }).from(schema.attempts);
      const mistakeRows = await db.select({ id: schema.mistakes.id }).from(schema.mistakes);
      const mockRows = await db.select({ id: schema.mockExams.id }).from(schema.mockExams);
      const logRows = await db.select({ id: schema.englishPracticeLogs.id }).from(schema.englishPracticeLogs);
      const writingRows = await db.select({ id: schema.englishWritings.id }).from(schema.englishWritings);
      await db.delete(schema.attempts);
      await db.delete(schema.mockAttempts);
      await db.delete(schema.studySessions);
      await db.delete(schema.mockExams);
      await db.delete(schema.mistakes);
      await db.delete(schema.englishWritings);
      await db.delete(schema.englishPracticeLogs);
      await db.delete(schema.dailySnapshots);
      ctx.invalidateQueries();
      return {
        ok: true,
        cleared: {
          sessions: sessions.length,
          attempts: attemptRows.length,
          mistakes: mistakeRows.length,
          mockExams: mockRows.length,
          englishLogs: logRows.length,
          writings: writingRows.length,
        },
      };
    },
  }),

  refreshDaily: defineAction({
    description:
      "Daily refresh: snapshots today's plan mode, focus subject, streak, and due mistake count. Safe to run repeatedly; never rewrites past sessions or attempts.",
    request: z.object({}),
    response: z.object({
      dateKey: z.string(),
      mode: z.string(),
      focusSubject: z.string(),
      streak: z.number(),
      dueMistakes: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const { dateKey, weekday } = taipeiToday();
      const plan = DAY_PLAN[weekday] ?? DAY_PLAN[2]!;
      const streak = await computeStreak(ctx, dateKey);
      const openRows = await db
        .select()
        .from(schema.mistakes)
        .where(
          and(
            eq(schema.mistakes.status, "open"),
            lte(schema.mistakes.nextDue, dateKey),
          ),
        );
      // Only rows the review path can actually serve count as due —
      // unservable rows (quarantined / removed questions) would
      // otherwise inflate the snapshot forever (see
      // mistakeDueReviewable).
      const open = openRows.filter((m) => mistakeDueReviewable(m.questionKey));
      await db
        .insert(schema.dailySnapshots)
        .values({
          dateKey,
          mode: plan.mode,
          focusSubject: plan.focus,
          streak,
          dueMistakes: open.length,
        })
        .onConflictDoUpdate({
          target: schema.dailySnapshots.dateKey,
          set: {
            mode: plan.mode,
            focusSubject: plan.focus,
            streak,
            dueMistakes: open.length,
          },
        });
      return {
        dateKey,
        mode: plan.mode,
        focusSubject: plan.focus,
        streak,
        dueMistakes: open.length,
      };
    },
  }),

  // ── Mock exam zone (timed, no instant feedback, real-exam pacing) ──────
  getMockInfo: defineAction({
    description: "Returns mock exam reference: real 會考 timing per subject, the official rules/scoring reference, and past mock history summary. (Classroom mocks themselves are single-subject, 50 minutes — see startMockExam.)",
    request: z.object({}),
    response: z.object({
      realTiming: z.array(z.object({ subject: z.string(), subjectName: z.string(), minutes: z.number(), questions: z.string(), note: z.string() })),
      history: z.array(z.object({ id: z.number(), title: z.string(), dateKey: z.string(), totalQuestions: z.number(), correctCount: z.number(), accuracy: z.number(), elapsedSeconds: z.number(), timeLimitMinutes: z.number(), overtime: z.boolean(), gradeEstimate: z.string() })),
      totalMocks: z.number(),
      bestAccuracy: z.number(),
      rules: z.object({
        examDates: z.string(),
        scheduleNote: z.string(),
        schedule: z.array(z.object({ day: z.string(), sessions: z.array(z.object({ time: z.string(), label: z.string(), minutes: z.number() })) })),
        scoringNotes: z.array(z.string()),
        gradeTables: z.array(z.object({ title: z.string(), rows: z.array(z.object({ grade: z.string(), range: z.string() })) })),
        estimateNote: z.string(),
        gsatContrast: z.array(z.object({ item: z.string(), cap: z.string(), gsat: z.string() })),
        gsatNote: z.string(),
        sources: z.array(z.object({ label: z.string(), url: z.string() })),
      }),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.mockExams).where(eq(schema.mockExams.completed, 1)).orderBy(desc(schema.mockExams.id));
      const countRows = (subject: string) => {
        const t = GRADE_BANDS_115[subject];
        if (!t) return [];
        return t.bands.map(([grade, min, max]) => ({ grade, range: min === max ? `${min} 題` : `${min}–${max} 題` }));
      };
      const scoreRows = (bands: [string, number, number][]) =>
        bands.map(([grade, min, max]) => ({ grade, range: `${min.toFixed(2)}–${max.toFixed(2)} 分` }));
      return {
        realTiming: [
          { subject: "social", subjectName: "社會", minutes: 70, questions: "50–60 題", note: "115 年實際 54 題" },
          { subject: "math", subjectName: "數學", minutes: 80, questions: "選擇 23–28 題＋非選 2 題", note: "115 年實際：選擇 25＋非選 2；非選占加權 15%" },
          { subject: "chinese", subjectName: "國文", minutes: 70, questions: "38–46 題", note: "115 年實際 42 題" },
          { subject: "writing", subjectName: "寫作測驗", minutes: 50, questions: "1 題（寫 1 篇作文）", note: "一至六級分，單獨呈現，不併入國文" },
          { subject: "science", subjectName: "自然", minutes: 70, questions: "45–55 題", note: "115 年實際 50 題" },
          { subject: "englishReading", subjectName: "英語閱讀", minutes: 60, questions: "40–45 題", note: "115 年實際 43 題；占英語加權 80%" },
          { subject: "englishListening", subjectName: "英語聽力", minutes: 25, questions: "20–30 題（3 選 1）", note: "115 年實際 21 題；占英語加權 20%" },
        ],
        history: rows.slice(0, 10).map((r) => ({
          id: r.id, title: r.title, dateKey: r.dateKey,
          totalQuestions: r.totalQuestions, correctCount: r.correctCount,
          accuracy: r.totalQuestions ? Math.round((r.correctCount / r.totalQuestions) * 100) : 0,
          elapsedSeconds: r.elapsedSeconds, timeLimitMinutes: r.timeLimitMinutes,
          overtime: r.elapsedSeconds > r.timeLimitMinutes * 60,
          gradeEstimate: r.scope === "single" && r.subject ? estimateGrade115(r.subject, r.correctCount, r.totalQuestions)?.grade ?? "" : "",
        })),
        totalMocks: rows.length,
        bestAccuracy: rows.length ? Math.max(...rows.map((r) => r.totalQuestions ? Math.round((r.correctCount / r.totalQuestions) * 100) : 0)) : 0,
        // Official rules & scoring reference. Figures: 心測中心官網
        // 「考試科目與題型」(verified 2026-11-27), 《116 年問與答》考程,
        // and the 115 年計分結果說明 (published 2026-06-05). 116 年
        // cutoffs are published only after the 2027 exam — everything
        // grade-like here is the 115 年 table, labelled as such.
        rules: {
          examDates: "116 年會考：2027 年 5 月 15 日（六）–16 日（日），共 2 天",
          scheduleNote: "下表是《116 年國中教育會考問與答》的規劃考程；正式版以 2027 年 1 月公布的 116 年簡章為準。成績預定 2027 年 6 月 4 日公布。",
          schedule: [
            { day: "第一天・5 月 15 日（六）", sessions: [
              { time: "08:30–09:40", label: "社會", minutes: 70 },
              { time: "10:30–11:50", label: "數學", minutes: 80 },
              { time: "13:50–15:00", label: "國文", minutes: 70 },
              { time: "15:50–16:40", label: "寫作測驗", minutes: 50 },
            ] },
            { day: "第二天・5 月 16 日（日）", sessions: [
              { time: "08:30–09:40", label: "自然", minutes: 70 },
              { time: "10:30–11:30", label: "英語（閱讀）", minutes: 60 },
              { time: "12:05–12:30", label: "英語（聽力）", minutes: 25 },
            ] },
          ],
          scoringNotes: [
            "五科（國文、數學、英語、社會、自然）採「標準參照」：A＝精熟（精通熟習該科國中階段的知識與能力）、B＝基礎（具備基本學力）、C＝待加強（尚未具備基本學力）。切分由專家依能力描述做標準設定，不是照排名比例切，所以不是「前幾 % 才是 A」。",
            "A 和 B 裡面再加標示：「++」是該等級的前 25%，「+」是前 26%～50%，沒有標示的是後 50%；C 不加標示。答對題數相同的人一定是同一個標示，所以實際比例會略有出入。115 年 A++ 只占全體考生約 6–8%，因為它是「A 等級裡面的前 25%」，不是全體的前 25%。",
            "A／B 的門檻每年大致穩定、只差約 1 題（例如國文 A 門檻 36 題、社會 48 題、自然 43 題，114 與 115 年完全相同）；「++／+」的界線則每年依當年考生的分布重算。",
            "各科的答對題數對照表是考完才公布的（115 年：6 月 2 日公布對照表、6 月 5 日公布成績）。116 年的門檻現在不存在、查不到，本區的推估等級一律用 115 年對照表，並標明是推估。",
            "英語和數學不看單一答對題數，用加權分數（滿分 100 分）：英語＝閱讀答對率 × 80 ＋ 聽力答對率 × 20；數學＝選擇答對率 × 85 ＋ 非選得分率 × 15。",
            "英語聽力單獨只有「基礎／待加強」兩級（115 年答對 13 題達基礎）；成績單會分別列閱讀、聽力等級，再列英語整體等級。",
            "寫作測驗單獨以一至六級分呈現，不併入國文等級。",
          ],
          gradeTables: [
            { title: "國文（115 年共 42 題）・答對題數", rows: countRows("chinese") },
            { title: "社會（115 年共 54 題）・答對題數", rows: countRows("social") },
            { title: "自然（115 年共 50 題）・答對題數", rows: countRows("science") },
            { title: "英語整體（加權分數，滿分 100）", rows: scoreRows(ENGLISH_WEIGHTED_BANDS_115) },
            { title: "數學整體（加權分數，滿分 100）", rows: scoreRows(MATH_WEIGHTED_BANDS_115) },
            { title: "英語只看閱讀（免聽力對照，115 年閱讀共 43 題）", rows: countRows("english") },
          ],
          estimateNote: "白話版（115 年）：國文、社會想拿 A++ 最多只能錯 2 題、自然最多錯 3 題；想達到 A（精熟），國文最多錯 6 題、社會最多錯 6 題、自然最多錯 7 題。英語閱讀單獨要 38 題以上才達精熟。",
          gsatContrast: [
            { item: "誰考的", cap: "國三生，升高中職用", gsat: "高三生，升大學用" },
            { item: "成績怎麼呈現", cap: "A++／A+／A／B++／B+／B／C 三等級加標示；寫作 1–6 級分", gsat: "每科 0–15 級分，另公布五標（頂標、前標、均標、後標、底標）" },
            { item: "考幾天・每科多久", cap: "2 天；每科 25–80 分鐘", gsat: "3 天（116 學測 2027 年 1 月 22–24 日）；每科 90–110 分鐘" },
            { item: "計分性質", cap: "標準參照（能力等級）＋等級內相對標示", gsat: "級分制，依原始分數與級距劃分" },
          ],
          gsatNote: "家長問的「學測」是高中生升大學的考試，跟國三要考的「會考」是兩套完全不同的規則；這間教室全部照會考規則走。",
          sources: [
            { label: "心測中心官網・考試科目與題型", url: "https://cap.rcpet.edu.tw/test2.html" },
            { label: "心測中心・115 年國中教育會考各科計分與閱卷結果說明（學校網站轉載）", url: "https://www.ffjh.tyc.edu.tw/uploads/1780632716601cuzf9HbS.pdf" },
          ],
        },
      };
    },
  }),

  getResources: defineAction({
    description: "Returns the external free question-bank resources (official CAP past papers and large free practice platforms) with subject coverage, scale, and free status, for the 題庫來源 section.",
    request: z.object({}),
    response: z.object({
      resources: z.array(z.object({
        name: z.string(),
        url: z.string(),
        subjects: z.string(),
        scale: z.string(),
        free: z.string(),
        note: z.string(),
      })),
      bankTotal: z.number(),
      bankBySubject: z.array(z.object({ subject: z.string(), subjectName: z.string(), count: z.number() })),
      pendingListening: z.number(),
      mockOnlyFillIn: z.number(),
    }),
    async handler() {
      return {
        // Sources and figures are from the 2026-11-26 research report.
        // Only 均一's 100,000+ total is site-stated; the past-paper totals
        // are the report's estimates and are labelled 估算; where a site
        // publishes no total, the scale says so instead of inventing one.
        resources: [
          { name: "均一教育平台", url: "https://www.junyiacademy.org", subjects: "數學、自然、英文", scale: "10 萬題以上（網站公布）", free: "免費", note: "非營利平台，影片加練習，數學最完整，弱科補底首選。" },
          { name: "心測中心・歷屆試題", url: "https://cap.rcpet.edu.tw/examination.html", subjects: "五科＋寫作", scale: "102–115 年歷屆・約 3,000 題（估算）", free: "免費", note: "官方真題、參考答案、各題通過率與試題分析都在這裡；要練完整一份考卷就用這個。" },
          { name: "國中會考衝刺 App", url: "https://www.guozhong.app/", subjects: "五科", scale: "105–115 年真題・約 2,500 題以上（估算）", free: "免費", note: "線上刷歷屆真題，錯題會自動複習。" },
          { name: "教育部因材網", url: "https://adl.edu.tw", subjects: "國文、數學、自然、英文", scale: "題數未公布", free: "免費（教育雲端帳號登入）", note: "教育部官方平台，會依程度推薦題目，還有 AI 學伴「e 度」。" },
          { name: "Cool English 酷英", url: "https://www.coolenglish.edu.tw", subjects: "英文", scale: "題數未公布", free: "完全免費", note: "國教署的英文平台，國中區有會考增分區，聽說讀寫和 1,200 核心單字都能練。" },
          { name: "學得快", url: "https://goodlearn5.github.io/learn5/", subjects: "五科", scale: "數百個單元（網站公布）", free: "完全免費・無廣告", note: "非營利平台，有模考專區、錯題本，還能推估會考等級。" },
          { name: "國中會考入口網站 cap-exam-hub", url: "https://cap-exam-hub.pages.dev/", subjects: "五科", scale: "題數未公布", free: "免費", note: "老師整理的歷屆題加解析，還有分類練習和自編題。" },
        ],
        // Bank total: quarantined CAP items are in the bank file but
        // never served, so they are not counted here. After the
        // 2026-11-29 web-bank merge this is 5,454 (2,454 + 3,000); the
        // per-subject counts use the same non-quarantined rule so the
        // chips sum to the total. Two honest caveats the UI states:
        // 225 of the English questions are listening items whose MP3s
        // are not recorded yet (served nowhere until they are), and
        // 112 math fill-ins appear only in mock exams — so the number
        // a student can actually be served today is 5,454 − 225 =
        // 5,229.
        bankTotal: QUESTIONS.filter((q) => !q.quarantined).length,
        bankBySubject: SUBJECTS.map((s) => ({
          subject: s.key,
          subjectName: s.name,
          count: QUESTIONS.filter((q) => q.subject === s.key && !q.quarantined).length,
        })),
        pendingListening: QUESTIONS.filter((q) => q.kind === "listening").length,
        mockOnlyFillIn: QUESTIONS.filter((q) => q.kind === "fill_in").length,
      };
    },
  }),

  startMockExam: defineAction({
    description: "Starts a timed single-subject mock exam: every subject is 50 minutes (V4 rule). The math paper is the dedicated fill-in + scenario-group bank (30 questions, groups kept together) plus 10 fill-ins drawn least-attempted-first from the web bank's 112 math fill-ins (40 questions total); other subjects draw a 50-minute paper from the main bank, least-attempted first. Web listening questions (no audio yet) and quarantined questions are never in any paper. Returns questions without answers; grading happens only on submit, like the real exam.",
    request: z.object({
      subject: subjectKeySchema,
    }),
    response: z.object({
      examId: z.number(),
      title: z.string(),
      timeLimitSeconds: z.number(),
      timeLimitMinutes: z.number(),
      questions: z.array(mockQuestion),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { dateKey } = taipeiToday();
      const minutes = 50; // V4: every mock exam is single-subject, 50 minutes.
      const subjectName = SUBJECTS.find((s) => s.key === args.subject)?.name ?? "";
      const title = `${subjectName}模擬考・50 分鐘`;
      // Selection: bucketed true-random, same engine as lessons —
      // fewest-attempted questions get priority buckets, order inside a
      // bucket is Fisher-Yates shuffled, so consecutive mock exams never
      // open with the same paper.
      const allPast = await db
        .select({ questionKey: schema.attempts.questionKey })
        .from(schema.attempts);
      const seenCount = new Map<string, number>();
      for (const a of allPast) seenCount.set(a.questionKey, (seenCount.get(a.questionKey) ?? 0) + 1);
      type MockQ = z.infer<typeof mockQuestion>;
      let picked: MockQ[];
      if (args.subject === "math") {
        // The math paper is the whole dedicated bank (30 questions:
        // 15 standalone fill-ins and 5 scenario groups) PLUS 10 fill-ins
        // drawn from the web bank's 112 math fill-ins, least-attempted
        // first — the web fill-ins live only in mock exams (the lesson
        // player has no text input), and rotating 10 at a time keeps
        // the paper at 40 questions for the 50-minute limit. Blocks (a
        // single fill-in, or one group's 3 sub-questions in order) are
        // shuffled as units so a group's 連環題 always stay together
        // and in order, while the paper's block order changes every
        // time.
        const toMock = (q: (typeof MATH_MOCK_QUESTIONS)[number]): MockQ => ({
          key: q.key, subject: "math", chapter: q.chapter, difficulty: q.difficulty,
          kind: q.kind, stem: q.stem,
          ...(q.passage ? { passage: q.passage } : {}),
          options: q.options ? [...q.options] : [],
          ...(q.kind === "fill" ? { unit: q.unit ?? "" } : {}),
        });
        const singles = MATH_MOCK_QUESTIONS.filter((q) => !q.passage);
        const groupIds = [...new Set(MATH_MOCK_QUESTIONS.filter((q) => q.passage).map((q) => q.key.split("-").slice(0, 3).join("-")))];
        const blocks: MockQ[][] = singles.map((q) => [toMock(q)]);
        for (const gid of groupIds) {
          blocks.push(MATH_MOCK_QUESTIONS.filter((q) => q.key.startsWith(`${gid}-`)).map(toMock));
        }
        const webFills = bucketedShuffle(
          QUESTIONS.filter((q) => q.subject === "math" && q.kind === "fill_in" && !q.quarantined),
          (q) => seenCount.get(q.key) ?? 0,
        ).slice(0, 10);
        for (const q of webFills) {
          blocks.push([{
            key: q.key, subject: "math", chapter: q.chapter, difficulty: q.difficulty,
            kind: "fill" as const, stem: q.stem,
            ...(q.passage ? { passage: q.passage } : {}),
            options: [] as string[],
            unit: q.unit ?? "",
          }]);
        }
        picked = shuffle(blocks).flat();
      } else {
        // 50-minute paper sizes per subject (the grade estimate scales
        // the result onto the 115 年 paper size, so a shorter paper
        // still estimates honestly).
        const counts: Record<string, number> = { chinese: 30, english: 35, science: 35, social: 35 };
        const count = counts[args.subject] ?? 30;
        const bySeen = (q: (typeof QUESTIONS)[number]) => seenCount.get(q.key) ?? 0;
        const chosen = bucketedShuffle(questionsFor(args.subject), bySeen);
        picked = shuffle(chosen.slice(0, Math.min(count, chosen.length))).map((q) => ({
          key: q.key, subject: q.subject, chapter: q.chapter, difficulty: q.difficulty,
          kind: "choice" as const, stem: q.stem,
          ...(q.passage ? { passage: q.passage } : {}),
          options: [...q.options],
          ...(q.blankIndex != null ? { blankIndex: q.blankIndex } : {}),
        }));
      }
      const inserted = await db.insert(schema.mockExams).values({
        title, scope: "single", subject: args.subject, level: "standard",
        timeLimitMinutes: minutes, totalQuestions: picked.length, dateKey,
      }).returning({ id: schema.mockExams.id });
      const exam = inserted[0];
      if (!exam) throw new Error("無法建立模擬考，請再試一次");
      ctx.invalidateQueries();
      return {
        examId: exam.id, title, timeLimitSeconds: minutes * 60, timeLimitMinutes: minutes,
        questions: picked,
      };
    },
  }),

  submitMockExam: defineAction({
    description: "Grades a mock exam all at once (choice by option index, math fill-ins by normalized text match against the accepted answers), records attempts, files wrong answers into the mistake book, and returns a full review with per-question explanations and pacing analysis.",
    request: z.object({
      examId: z.number().int().positive(),
      elapsedSeconds: z.number().int().min(0).max(10800),
      blurCount: z.number().int().min(0).max(999).optional(),
      blurSeconds: z.number().int().min(0).max(10800).optional(),
      idlePauseCount: z.number().int().min(0).max(999).optional(),
      answers: z.array(z.object({
        questionKey: z.string().min(1).max(64),
        chosenIndex: z.number().int().min(-1).max(3),
        fillText: z.string().max(64).optional(),
        spentSeconds: z.number().int().min(0).max(3600).optional(),
      })),
    }),
    response: z.object({
      totalQuestions: z.number(), correctCount: z.number(), accuracy: z.number(),
      elapsedSeconds: z.number(), timeLimitMinutes: z.number(), avgSecondsPerQuestion: z.number(),
      paceVerdict: z.string(),
      blurCount: z.number(), blurSeconds: z.number(), idlePauseCount: z.number(), focusScore: z.number(),
      gradeEstimates: z.array(z.object({ subject: z.string(), subjectName: z.string(), grade: z.string(), detail: z.string() })),
      gradeEstimateNote: z.string(),
      subjectBreakdown: z.array(z.object({ subject: z.string(), subjectName: z.string(), total: z.number(), correct: z.number(), accuracy: z.number() })),
      review: z.array(z.object({ questionKey: z.string(), subjectName: z.string(), chapter: z.string(), kind: z.string(), stem: z.string(), passage: z.string().optional(), blankIndex: z.number().optional(), options: z.array(z.string()), chosenIndex: z.number(), correctIndex: z.number(), fillAnswer: z.string(), correctAnswerText: z.string(), isCorrect: z.boolean(), explanation: z.string(), annotations: z.array(z.object({ term: z.string(), gloss: z.string() })), solution: solutionField })),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const { dateKey } = taipeiToday();
      const examRows = await db.select().from(schema.mockExams).where(eq(schema.mockExams.id, args.examId));
      const exam = examRows[0];
      if (!exam) throw new Error("找不到這份模擬考");
      let correct = 0;
      const review: { questionKey: string; subjectName: string; chapter: string; kind: string; stem: string; passage?: string; blankIndex?: number; options: string[]; chosenIndex: number; correctIndex: number; fillAnswer: string; correctAnswerText: string; isCorrect: boolean; explanation: string; annotations: { term: string; gloss: string }[]; solution: { steps: string[]; tip: string } | null }[] = [];
      const bySubject = new Map<string, { total: number; correct: number }>();
      for (const ans of args.answers) {
        const q = QUESTION_MAP[ans.questionKey];
        const mq = q ? undefined : MATH_MOCK_MAP[ans.questionKey];
        if (!q && !mq) continue;
        const subject = q ? q.subject : "math";
        const chapter = q ? q.chapter : mq!.chapter;
        // Main-bank questions are choice unless they are web-bank
        // fill-ins (kind "fill_in", answerIndex null), which the math
        // paper serves as kind "fill" and grades from fillText with
        // the same normalized matching as the dedicated mock bank.
        const kind = q ? (q.kind === "fill_in" ? "fill" : "choice") : mq!.kind;
        const isFill = kind === "fill";
        const answered = isFill ? !!(ans.fillText && ans.fillText.trim()) : ans.chosenIndex !== -1;
        const isCorrect = q
          ? isFill
            ? gradeFillAnswer(q, ans.fillText)
            : ans.chosenIndex === q.answerIndex
          : isFill
            ? gradeFillAnswer(mq!, ans.fillText)
            : ans.chosenIndex === (mq!.answerIndex ?? -1);
        if (isCorrect) correct++;
        const cur = bySubject.get(subject) ?? { total: 0, correct: 0 };
        cur.total++; if (isCorrect) cur.correct++;
        bySubject.set(subject, cur);
        await db.insert(schema.mockAttempts).values({ examId: args.examId, questionKey: ans.questionKey, subject, chapter, chosenIndex: isFill ? -1 : ans.chosenIndex, isCorrect: isCorrect ? 1 : 0, spentSeconds: ans.spentSeconds ?? 0 });
        // Also count toward overall progress
        await db.insert(schema.attempts).values({ sessionId: args.examId, questionKey: ans.questionKey, subject, chapter, isCorrect: isCorrect ? 1 : 0, spentSeconds: ans.spentSeconds ?? 0 });
        if (!isCorrect && answered) {
          const existing = await db.select().from(schema.mistakes).where(eq(schema.mistakes.questionKey, ans.questionKey));
          const prev = existing[0];
          if (prev) {
            await db.update(schema.mistakes).set({ status: "open", wrongCount: prev.wrongCount + 1, lastWrongAt: new Date(), nextDue: addDays(dateKey, 1), masteredAt: null }).where(eq(schema.mistakes.id, prev.id));
          } else {
            await db.insert(schema.mistakes).values({ questionKey: ans.questionKey, subject, chapter, status: "open", wrongCount: 1, nextDue: addDays(dateKey, 1) });
          }
        }
        const name = SUBJECTS.find((s) => s.key === subject)?.name ?? subject;
        review.push({
          questionKey: ans.questionKey, subjectName: name, chapter, kind,
          stem: q ? q.stem : mq!.stem,
          ...((q?.passage ?? mq?.passage) ? { passage: (q?.passage ?? mq?.passage)! } : {}),
          ...(q?.blankIndex != null ? { blankIndex: q.blankIndex } : {}),
          options: q ? [...q.options] : mq!.options ? [...mq!.options] : [],
          chosenIndex: isFill ? -1 : ans.chosenIndex,
          correctIndex: q ? (q.answerIndex ?? -1) : (mq!.answerIndex ?? -1),
          fillAnswer: isFill ? (ans.fillText ?? "") : "",
          correctAnswerText: isFill ? `${(q ? q.answer : mq!.answer) ?? ""}${(q ? q.unit : mq!.unit) ? ` ${(q ? q.unit : mq!.unit)}` : ""}` : "",
          isCorrect,
          explanation: q ? q.explanation : mq!.explanation,
          annotations: q?.annotations ?? [],
          solution: mathSolution(ans.questionKey),
        });
      }
      // Denominator is the whole paper (stored at start), not just the
      // answers submitted — unanswered questions count as not correct,
      // so submitting 3/15 can never show 100%.
      const total = Math.max(exam.totalQuestions, args.answers.length);
      const unansweredCount = total - review.filter((r) => r.kind === "fill" ? r.fillAnswer.trim() !== "" : r.chosenIndex !== -1).length;
      const blurCount = args.blurCount ?? 0;
      const blurSeconds = args.blurSeconds ?? 0;
      const idlePauseCount = args.idlePauseCount ?? 0;
      await db.update(schema.mockExams).set({ completed: 1, correctCount: correct, totalQuestions: total, elapsedSeconds: args.elapsedSeconds, blurCount, blurSeconds, idlePauseCount, completedAt: new Date() }).where(eq(schema.mockExams.id, args.examId));
      const avg = total ? Math.round(args.elapsedSeconds / total) : 0;
      const limitSec = exam.timeLimitMinutes * 60;
      let paceVerdict = "";
      if (args.elapsedSeconds > limitSec) paceVerdict = `超時 ${Math.round((args.elapsedSeconds - limitSec) / 60)} 分鐘交卷 — 正式考試會直接收卷，要練習先跳過難題、最後再回頭。`;
      else if (avg > 150) paceVerdict = "每題平均花超過 2 分半，速度偏慢。自然、社會每題要控制在 1 分鐘左右。";
      else if (avg > 90) paceVerdict = "節奏中等，數學大題可以慢，但選擇題要練習果斷選答、不戀戰。";
      else paceVerdict = "作答速度在安全範圍內，還有時間檢查 — 正式考試記得留 5 分鐘檢查畫卡。";
      if (unansweredCount > 0) paceVerdict += ` 另有 ${unansweredCount} 題未作答，已計入未答對，正確率以整份考卷 ${total} 題計算。`;
      ctx.invalidateQueries();
      return {
        totalQuestions: total, correctCount: correct, accuracy: total ? Math.round((correct / total) * 100) : 0,
        elapsedSeconds: args.elapsedSeconds, timeLimitMinutes: exam.timeLimitMinutes, avgSecondsPerQuestion: avg, paceVerdict,
        blurCount,
        blurSeconds,
        idlePauseCount,
        focusScore: computeFocusScore(args.elapsedSeconds, blurCount, blurSeconds, idlePauseCount),
        gradeEstimates: [...bySubject.entries()].flatMap(([k, v]) => {
          const est = estimateGrade115(k, v.correct, v.total);
          return est ? [{ subject: k, subjectName: SUBJECTS.find((s) => s.key === k)?.name ?? k, grade: est.grade, detail: est.detail }] : [];
        }),
        gradeEstimateNote: "推估等級用 115 年心測中心公布的對照表換算；116 年（2027）的官方對照表要等考完才會公布，門檻每年大約差 1 題，所以這是接近正式標準的推估，不是正式成績。",
        subjectBreakdown: [...bySubject.entries()].map(([k, v]) => ({ subject: k, subjectName: SUBJECTS.find((s) => s.key === k)?.name ?? k, total: v.total, correct: v.correct, accuracy: v.total ? Math.round((v.correct / v.total) * 100) : 0 })),
        review,
      };
    },
  }),

  // ── English listening room （英文聽力） ────────────────────────────────
  // Speaking was removed from the classroom entirely (2026-11-28, V4):
  // no speaking prompts, no evaluateSpeaking action, no speaking stats.
  // Speaking practice happens outside the artifact, with a parent
  // guiding the student through Muse / Gemini voice conversation.
  getEnglishHub: defineAction({
    description: "Returns the English listening room （英文聽力）: all 48 listening items in freshly shuffled order on every call (the room must never open on the same first item), plus legacy writing prompts/history and practice stats kept for the outcomes and parent views. Speaking is no longer part of the classroom.",
    request: z.object({}),
    response: z.object({
      listening: z.array(z.object({ id: z.string(), title: z.string(), level: z.string(), transcript: z.string(), question: z.string(), options: z.array(z.string()) })),
      writing: z.array(z.object({ id: z.string(), title: z.string(), promptEn: z.string(), promptZh: z.string(), minWords: z.number(), hints: z.array(z.string()) })),
      stats: z.object({ listeningDone: z.number(), listeningAccuracy: z.number(), listeningTotal: z.number(), writingCount: z.number(), readingDone: z.number() }),
      recentWritings: z.array(z.object({ id: z.number(), promptTitle: z.string(), content: z.string(), wordCount: z.number(), score: z.number(), feedbackJson: z.string(), createdAt: z.string() })),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const logs = await db.select().from(schema.englishPracticeLogs);
      const writings = await db.select().from(schema.englishWritings).orderBy(desc(schema.englishWritings.id));
      const lis = logs.filter((l) => l.skill === "listening");
      const attempts = await db.select().from(schema.attempts).where(eq(schema.attempts.subject, "english"));
      return {
        // Shuffled per call: the room opens on a random listening item
        // every time, never a fixed first item.
        listening: shuffle(LISTENING_ITEMS).map((i) => ({ id: i.id, title: i.title, level: i.level, transcript: i.transcript, question: i.question, options: [...i.options] })),
        writing: WRITING_PROMPTS.map((p) => ({ ...p, hints: [...p.hints] })),
        stats: {
          listeningDone: lis.length,
          listeningAccuracy: lis.length ? Math.round(lis.reduce((s, l) => s + l.score, 0) / lis.length) : 0,
          listeningTotal: LISTENING_ITEMS.length,
          writingCount: writings.length,
          readingDone: attempts.length,
        },
        recentWritings: writings.slice(0, 5).map((w) => ({ id: w.id, promptTitle: w.promptTitle, content: w.content, wordCount: w.wordCount, score: w.score, feedbackJson: w.feedbackJson, createdAt: w.createdAt.toISOString() })),
      };
    },
  }),

  submitListening: defineAction({
    description: "Checks one listening comprehension answer and logs it.",
    request: z.object({ itemId: z.string().min(1).max(32), chosenIndex: z.number().int().min(0).max(3) }),
    response: z.object({ isCorrect: z.boolean(), correctIndex: z.number(), explanation: z.string(), transcript: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const item = LISTENING_MAP[args.itemId];
      if (!item) throw new Error("找不到這段聽力");
      const isCorrect = args.chosenIndex === item.answerIndex;
      await db.insert(schema.englishPracticeLogs).values({ skill: "listening", itemId: item.id, title: item.title, score: isCorrect ? 100 : 0, detail: isCorrect ? "答對" : "答錯" });
      ctx.invalidateQueries();
      return { isCorrect, correctIndex: item.answerIndex, explanation: item.explanation, transcript: item.transcript };
    },
  }),

  submitWriting: defineAction({
    description: "Grades an English writing submission with AI: score, grammar/vocabulary/structure feedback, corrected version, and per-error explanations in Chinese. Stores the result.",
    request: z.object({ promptId: z.string().min(1).max(32), content: z.string().trim().min(10).max(2000) }),
    response: z.object({
      id: z.number(), score: z.number(), wordCount: z.number(),
      feedback: z.object({
        summaryZh: z.string(), grammarFeedback: z.string(), vocabularyFeedback: z.string(), structureFeedback: z.string(), correctedVersion: z.string(), encouragement: z.string(),
        errors: z.array(z.object({ original: z.string(), correction: z.string(), explanationZh: z.string() })),
      }),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const prompt = WRITING_MAP[args.promptId];
      if (!prompt) throw new Error("找不到這個寫作題目");
      const wordCount = args.content.trim().split(/\s+/).filter(Boolean).length;
      const feedbackSchema = z.object({
        score: z.number().min(1).max(5),
        summaryZh: z.string(),
        grammarFeedback: z.string(),
        vocabularyFeedback: z.string(),
        structureFeedback: z.string(),
        correctedVersion: z.string(),
        encouragement: z.string(),
        errors: z.array(z.object({ original: z.string(), correction: z.string(), explanationZh: z.string() })),
      });
      const result = await ctx.inference.complete(
        `你是一位台灣國中英文老師，正在批改國三學生準備會考的英文作文。請用繁體中文給回饋，語氣鼓勵但具體，不要太嚴厲。\n\n題目：${prompt.promptEn}\n題目中文：${prompt.promptZh}\n最低字數：${prompt.minWords} 字，學生寫了 ${wordCount} 字。\n\n學生作文：\n${args.content}\n\n評分 1-5 分（5 分是會考優秀水準）。correctedVersion 請給出修正文法錯誤、保留學生原意與用字的版本。errors 最多列 5 個最重要的錯誤。`,
        { schema: feedbackSchema },
      );
      const inserted = await db.insert(schema.englishWritings).values({
        promptId: prompt.id, promptTitle: prompt.title, content: args.content, wordCount, score: Math.round(result.score), feedbackJson: JSON.stringify(result),
      }).returning({ id: schema.englishWritings.id });
      const row = inserted[0];
      if (!row) throw new Error("儲存作文失敗");
      await db.insert(schema.englishPracticeLogs).values({ skill: "writing", itemId: prompt.id, title: prompt.title, score: Math.round(result.score) * 20, detail: `${wordCount} 字` });
      ctx.invalidateQueries();
      return { id: row.id, score: Math.round(result.score), wordCount, feedback: result };
    },
  }),

  // ── Learning outcomes (KPI dashboard) ─────────────────────────────────
  getOutcomes: defineAction({
    description:
      "Returns the learning-outcomes dashboard: overall KPI (total questions, accuracy, study minutes, pace, active days), this-week vs last-week comparison, last-7-days daily activity for charting, per-subject trend (first-half vs second-half accuracy), chapter strength ranking, mistake mastery, mock exam trend, and English listening/reading/writing stats (speaking left the classroom in V4 and is not tracked here). All computed from real recorded attempts and sessions.",
    request: z.object({}),
    response: z.object({
      hasData: z.boolean(),
      totalQuestions: z.number(),
      totalCorrect: z.number(),
      overallAccuracy: z.number(),
      totalMinutes: z.number(),
      totalSessions: z.number(),
      activeDays: z.number(),
      streak: z.number(),
      avgSecondsPerQuestion: z.number(),
      avgQuestionsPerSession: z.number(),
      thisWeek: z.object({ questions: z.number(), accuracy: z.number(), minutes: z.number(), sessions: z.number() }),
      lastWeek: z.object({ questions: z.number(), accuracy: z.number(), minutes: z.number(), sessions: z.number() }),
      daily: z.array(z.object({
        dateKey: z.string(),
        label: z.string(),
        questions: z.number(),
        correct: z.number(),
        accuracy: z.number(),
        minutes: z.number(),
        repeatWrong: z.number(),
        repeatFixed: z.number(),
        trackedSessions: z.number(),
        focusScore: z.number().nullable(),
        blurCount: z.number(),
        blurSeconds: z.number(),
        idlePauseCount: z.number(),
        rushWrongCount: z.number(),
      })),
      repeatStats: z.object({
        firstTimeTotal: z.number(),
        firstTimeAccuracy: z.number(),
        repeatTotal: z.number(),
        repeatAccuracy: z.number(),
        revengeTotal: z.number(),
        revengeFixed: z.number(),
        revengeRate: z.number(),
        stubbornTotal: z.number(),
        stubbornRemaining: z.number(),
        stubbornCleared: z.number(),
        rushWrongCount: z.number(),
        rushTimedWrongTotal: z.number(),
      }),
      chapterMasteryLevels: z.object({
        weak: z.number(),
        borderline: z.number(),
        mastered: z.number(),
      }),
      focusStats: z.object({
        trackedSessions: z.number(),
        avgFocusScore: z.number().nullable(),
        totalBlurCount: z.number(),
        totalBlurSeconds: z.number(),
        totalBlurMinutes: z.number(),
        totalIdlePauses: z.number(),
      }),
      subjects: z.array(z.object({
        key: z.string(), name: z.string(), color: z.string(),
        attempts: z.number(), correct: z.number(), accuracy: z.number(),
        firstHalfAccuracy: z.number(), secondHalfAccuracy: z.number(), trendDelta: z.number(),
        masteredChapters: z.number(), totalChapters: z.number(),
      })),
      chapters: z.array(z.object({ subjectName: z.string(), chapter: z.string(), attempts: z.number(), wrong: z.number(), accuracy: z.number() })),
      mistakesOpen: z.number(),
      mistakesMastered: z.number(),
      masteryRate: z.number(),
      mockCount: z.number(),
      mockAvgAccuracy: z.number(),
      mockLatestAccuracy: z.number(),
      mockTrendDelta: z.number(),
      english: z.object({
        listeningDone: z.number(), listeningAccuracy: z.number(),
        writingCount: z.number(), writingAvgScore: z.number(),
        readingDone: z.number(),
      }),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const { dateKey } = taipeiToday();
      const nameOf = (k: string) => SUBJECTS.find((s) => s.key === k)?.name ?? k;

      const completed = await db
        .select()
        .from(schema.studySessions)
        .where(eq(schema.studySessions.completed, 1))
        .orderBy(schema.studySessions.id);
      const mocks = await db
        .select()
        .from(schema.mockExams)
        .where(eq(schema.mockExams.completed, 1))
        .orderBy(schema.mockExams.id);
      const allAttempts = await db
        .select()
        .from(schema.attempts)
        .orderBy(schema.attempts.id);
      const sessionById = new Map(completed.map((s) => [s.id, s]));
      // Date each attempt by its own Taipei createdAt timestamp (falling back
      // to session dateKey) so interrupted/in-progress sessions and mock-exam
      // attempts are all counted consistently with the 5-subject totals.
      const datedAttempts = allAttempts
        .map((a) => ({
          a,
          date: a.createdAt ? taipeiDateKeyOf(new Date(a.createdAt)) : sessionById.get(a.sessionId)?.dateKey,
        }))
        .filter((x): x is { a: (typeof allAttempts)[number]; date: string } => x.date != null);

      const totalQuestions = allAttempts.length;
      const totalCorrect = allAttempts.filter((a) => a.isCorrect === 1).length;
      const totalSeconds = completed.reduce((sum, s) => sum + s.elapsedSeconds, 0);
      const activeDays = new Set(completed.map((s) => s.dateKey)).size;

      const weekStart = addDays(dateKey, -6);
      const lastWeekStart = addDays(dateKey, -13);
      const lastWeekEnd = addDays(dateKey, -7);
      const periodStats = (from: string, to: string) => {
        const sess = completed.filter((s) => s.dateKey >= from && s.dateKey <= to);
        const att = datedAttempts.filter((x) => x.date >= from && x.date <= to);
        const corr = att.filter((x) => x.a.isCorrect === 1).length;
        return {
          questions: att.length,
          accuracy: att.length ? Math.round((corr / att.length) * 100) : 0,
          minutes: sess.reduce((sum, s) => sum + Math.round(s.elapsedSeconds / 60), 0),
          sessions: sess.length,
        };
      };

      const priorSeen = new Set<string>();
      const priorWrong = new Set<string>();
      const dailyRepeat = new Map<string, { repeatWrong: number; repeatFixed: number }>();
      const dailyRushWrong = new Map<string, number>();
      let firstTimeTotal = 0;
      let firstTimeCorrect = 0;
      let repeatTotal = 0;
      let repeatCorrect = 0;
      let revengeTotal = 0;
      let revengeFixed = 0;
      let rushWrongCount = 0;
      let rushTimedWrongTotal = 0;

      for (const x of datedAttempts) {
        const key = x.a.questionKey;
        const ok = x.a.isCorrect === 1;
        const isFirst = !priorSeen.has(key);
        const hadWrongBefore = priorWrong.has(key);
        if (isFirst) {
          firstTimeTotal++;
          if (ok) firstTimeCorrect++;
        } else {
          repeatTotal++;
          if (ok) repeatCorrect++;
        }
        if (hadWrongBefore) {
          revengeTotal++;
          const dEntry = dailyRepeat.get(x.date) ?? { repeatWrong: 0, repeatFixed: 0 };
          if (ok) {
            revengeFixed++;
            dEntry.repeatFixed++;
          } else {
            dEntry.repeatWrong++;
          }
          dailyRepeat.set(x.date, dEntry);
        }
        const spent = (x.a as { spentSeconds?: number }).spentSeconds ?? 0;
        if (!ok && spent > 0) {
          rushTimedWrongTotal++;
          if (spent <= 8) {
            rushWrongCount++;
            dailyRushWrong.set(x.date, (dailyRushWrong.get(x.date) ?? 0) + 1);
          }
        }
        priorSeen.add(key);
        if (!ok) priorWrong.add(key);
      }

      const trackedAll = [...completed, ...mocks].filter(
        (r) => typeof (r as { blurCount?: unknown }).blurCount === "number",
      ) as { dateKey: string; elapsedSeconds: number; blurCount: number; blurSeconds: number; idlePauseCount: number }[];

      const daily: {
        dateKey: string;
        label: string;
        questions: number;
        correct: number;
        accuracy: number;
        minutes: number;
        repeatWrong: number;
        repeatFixed: number;
        trackedSessions: number;
        focusScore: number | null;
        blurCount: number;
        blurSeconds: number;
        idlePauseCount: number;
        rushWrongCount: number;
      }[] = [];
      const weekdayNames = ["日", "一", "二", "三", "四", "五", "六"];
      for (let i = 6; i >= 0; i--) {
        const dk = addDays(dateKey, -i);
        const att = datedAttempts.filter((x) => x.date === dk);
        const corr = att.filter((x) => x.a.isCorrect === 1).length;
        const sess = completed.filter((s) => s.dateKey === dk);
        const dayTracked = trackedAll.filter((r) => r.dateKey === dk);
        const dayFocusSum = dayTracked.reduce(
          (sum, r) => sum + computeFocusScore(r.elapsedSeconds, r.blurCount, r.blurSeconds ?? 0, r.idlePauseCount ?? 0),
          0,
        );
        const wd = new Date(`${dk}T00:00:00Z`).getUTCDay();
        const dr = dailyRepeat.get(dk);
        daily.push({
          dateKey: dk,
          label: i === 0 ? "今天" : `週${weekdayNames[wd] ?? ""}`,
          questions: att.length,
          correct: corr,
          accuracy: att.length ? Math.round((corr / att.length) * 100) : 0,
          minutes: sess.reduce((sum, s) => sum + Math.round(s.elapsedSeconds / 60), 0),
          repeatWrong: dr?.repeatWrong ?? 0,
          repeatFixed: dr?.repeatFixed ?? 0,
          trackedSessions: dayTracked.length,
          focusScore: dayTracked.length ? Math.round(dayFocusSum / dayTracked.length) : null,
          blurCount: dayTracked.reduce((sum, r) => sum + r.blurCount, 0),
          blurSeconds: dayTracked.reduce((sum, r) => sum + (r.blurSeconds ?? 0), 0),
          idlePauseCount: dayTracked.reduce((sum, r) => sum + (r.idlePauseCount ?? 0), 0),
          rushWrongCount: dailyRushWrong.get(dk) ?? 0,
        });
      }

      const mistakeRows = await db.select().from(schema.mistakes);
      const subjects = SUBJECTS.map((s) => {
        const mine = allAttempts.filter((a) => a.subject === s.key);
        const corr = mine.filter((a) => a.isCorrect === 1).length;
        const half = Math.floor(mine.length / 2);
        const first = mine.slice(0, half);
        const second = mine.slice(half);
        const accOf = (arr: typeof mine) =>
          arr.length ? Math.round((arr.filter((a) => a.isCorrect === 1).length / arr.length) * 100) : 0;
        const firstAcc = mine.length >= 4 ? accOf(first) : 0;
        const secondAcc = mine.length >= 4 ? accOf(second) : 0;
        const chapterSet = new Map<string, { n: number; c: number }>();
        for (const a of mine) {
          const group = weakGroupOf(a.questionKey, a.chapter);
          const cur = chapterSet.get(group) ?? { n: 0, c: 0 };
          cur.n += 1;
          if (a.isCorrect === 1) cur.c += 1;
          chapterSet.set(group, cur);
        }
        const masteredChapters = [...chapterSet.values()].filter(
          (v) => v.n >= 2 && v.c / v.n >= 0.8,
        ).length;
        return {
          key: s.key,
          name: s.name,
          color: s.color,
          attempts: mine.length,
          correct: corr,
          accuracy: mine.length ? Math.round((corr / mine.length) * 100) : 0,
          firstHalfAccuracy: firstAcc,
          secondHalfAccuracy: secondAcc,
          trendDelta: mine.length >= 4 ? secondAcc - firstAcc : 0,
          masteredChapters,
          totalChapters: chapterSet.size,
        };
      });

      const chapterStats = new Map<string, { subject: string; chapter: string; n: number; c: number }>();
      for (const a of allAttempts) {
        const group = weakGroupOf(a.questionKey, a.chapter);
        const key = `${a.subject}|${group}`;
        const cur = chapterStats.get(key) ?? { subject: a.subject, chapter: group, n: 0, c: 0 };
        cur.n += 1;
        if (a.isCorrect === 1) cur.c += 1;
        chapterStats.set(key, cur);
      }
      const chapters = [...chapterStats.values()]
        .filter((v) => isWeakGroup(v.n, v.c))
        .sort(compareWeak)
        .slice(0, 5)
        .map((v) => ({
          subjectName: nameOf(v.subject),
          chapter: v.chapter,
          attempts: v.n,
          wrong: v.n - v.c,
          accuracy: Math.round((v.c / v.n) * 100),
        }));

      const mockAcc = (m: (typeof mocks)[number]) =>
        m.totalQuestions ? Math.round((m.correctCount / m.totalQuestions) * 100) : 0;
      const mockHalf = Math.floor(mocks.length / 2);
      const mockFirstAvg = mocks.length >= 2 && mockHalf > 0
        ? Math.round(mocks.slice(0, mockHalf).reduce((s, m) => s + mockAcc(m), 0) / mockHalf)
        : 0;
      const mockSecond = mocks.slice(mockHalf);
      const mockSecondAvg = mocks.length >= 2 && mockSecond.length > 0
        ? Math.round(mockSecond.reduce((s, m) => s + mockAcc(m), 0) / mockSecond.length)
        : 0;

      const logs = await db.select().from(schema.englishPracticeLogs);
      const writings = await db.select().from(schema.englishWritings);
      const lis = logs.filter((l) => l.skill === "listening");
      const engAttempts = allAttempts.filter((a) => a.subject === "english");

      const open = mistakeRows.filter(
        (m) => m.status === "open" && mistakeReviewable(m.questionKey),
      ).length;
      const mastered = mistakeRows.filter((m) => m.status === "mastered").length;
      const stubbornRows = mistakeRows.filter((m) => m.wrongCount >= 2);
      const stubbornRemaining = stubbornRows.filter(
        (m) => m.status === "open" && mistakeReviewable(m.questionKey),
      ).length;
      const stubbornCleared = stubbornRows.filter((m) => m.status === "mastered").length;

      let weakChapters = 0;
      let borderlineChapters = 0;
      let masteredChaptersTotal = 0;
      for (const v of chapterStats.values()) {
        if (v.n < 2) continue;
        const ratio = v.c / v.n;
        if (ratio >= 0.8) masteredChaptersTotal++;
        else if (ratio >= 0.6) borderlineChapters++;
        else weakChapters++;
      }

      const trackedRows = trackedAll;
      const focusScoreSum = trackedRows.reduce(
        (sum, r) => sum + computeFocusScore(r.elapsedSeconds, r.blurCount, r.blurSeconds ?? 0, r.idlePauseCount ?? 0),
        0,
      );
      const totalBlurCount = trackedRows.reduce((sum, r) => sum + r.blurCount, 0);
      const totalBlurSeconds = trackedRows.reduce((sum, r) => sum + (r.blurSeconds ?? 0), 0);
      const totalIdlePauses = trackedRows.reduce((sum, r) => sum + (r.idlePauseCount ?? 0), 0);

      return {
        hasData: totalQuestions > 0 || completed.length > 0,
        totalQuestions,
        totalCorrect,
        overallAccuracy: totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
        totalMinutes: Math.round(totalSeconds / 60),
        totalSessions: completed.length,
        activeDays,
        streak: await computeStreak(ctx, dateKey),
        avgSecondsPerQuestion: totalQuestions
          ? Math.round(totalSeconds / Math.max(1, completed.reduce((sum, s) => sum + s.totalQuestions, 0) || totalQuestions))
          : 0,
        avgQuestionsPerSession: completed.length
          ? Math.round((completed.reduce((sum, s) => sum + s.totalQuestions, 0) / completed.length) * 10) / 10
          : 0,
        thisWeek: periodStats(weekStart, dateKey),
        lastWeek: periodStats(lastWeekStart, lastWeekEnd),
        daily,
        repeatStats: {
          firstTimeTotal,
          firstTimeAccuracy: firstTimeTotal ? Math.round((firstTimeCorrect / firstTimeTotal) * 100) : 0,
          repeatTotal,
          repeatAccuracy: repeatTotal ? Math.round((repeatCorrect / repeatTotal) * 100) : 0,
          revengeTotal,
          revengeFixed,
          revengeRate: revengeTotal ? Math.round((revengeFixed / revengeTotal) * 100) : 0,
          stubbornTotal: stubbornRows.length,
          stubbornRemaining,
          stubbornCleared,
          rushWrongCount,
          rushTimedWrongTotal,
        },
        chapterMasteryLevels: {
          weak: weakChapters,
          borderline: borderlineChapters,
          mastered: masteredChaptersTotal,
        },
        focusStats: {
          trackedSessions: trackedRows.length,
          avgFocusScore: trackedRows.length ? Math.round(focusScoreSum / trackedRows.length) : null,
          totalBlurCount,
          totalBlurSeconds,
          totalBlurMinutes: Math.round(totalBlurSeconds / 60),
          totalIdlePauses,
        },
        subjects,
        chapters,
        mistakesOpen: open,
        mistakesMastered: mastered,
        masteryRate: open + mastered > 0 ? Math.round((mastered / (open + mastered)) * 100) : 0,
        mockCount: mocks.length,
        mockAvgAccuracy: mocks.length ? Math.round(mocks.reduce((s, m) => s + mockAcc(m), 0) / mocks.length) : 0,
        mockLatestAccuracy: mocks.length ? mockAcc(mocks[mocks.length - 1]!) : 0,
        mockTrendDelta: mocks.length >= 2 ? mockSecondAvg - mockFirstAvg : 0,
        english: {
          listeningDone: lis.length,
          listeningAccuracy: lis.length ? Math.round(lis.reduce((s, l) => s + l.score, 0) / lis.length) : 0,
          writingCount: writings.length,
          writingAvgScore: writings.length ? Math.round((writings.reduce((s, w) => s + w.score, 0) / writings.length) * 10) / 10 : 0,
          readingDone: engAttempts.length,
        },
      };
    },
  }),
} satisfies ActionsModule;
