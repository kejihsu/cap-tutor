import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
SafeAreaTopScrim,
setFailureNoticeText,
} from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields";
import {
ArrowLeft,
BarChart3,
BookOpen,
CalendarDays,
Check,
ChevronRight,
Clock,
Cloud,
Eye,
Flag,
Flame,
Headphones,
Home,
Maximize2,
Minimize2,
NotebookPen,
Pause,
Play,
RotateCcw,
Sparkles,
Timer,
TrendingUp,
Trophy,
Volume2,
X
} from "lucide-react";
import {
  pullAllCloudToLocal,
  pushAllLocalToCloud,
  signInWithGoogleCloud,
  signOutCloud,
  subscribeCloudSync,
  type CloudSyncState,
} from "./shims/cloud-sync";
import { api, type ApiResponse } from "./api";
import listen1Url from "./assets/audio/listen-1.mp3";
import listen2Url from "./assets/audio/listen-2.mp3";
import listen3Url from "./assets/audio/listen-3.mp3";
import listen4Url from "./assets/audio/listen-4.mp3";
import listen5Url from "./assets/audio/listen-5.mp3";
import listen6Url from "./assets/audio/listen-6.mp3";
import listen7Url from "./assets/audio/listen-7.mp3";
import listen8Url from "./assets/audio/listen-8.mp3";
import enListen001Url from "./assets/audio/en-listen-001.mp3";
import enListen002Url from "./assets/audio/en-listen-002.mp3";
import enListen003Url from "./assets/audio/en-listen-003.mp3";
import enListen004Url from "./assets/audio/en-listen-004.mp3";
import enListen005Url from "./assets/audio/en-listen-005.mp3";
import enListen006Url from "./assets/audio/en-listen-006.mp3";
import enListen007Url from "./assets/audio/en-listen-007.mp3";
import enListen008Url from "./assets/audio/en-listen-008.mp3";
import enListen009Url from "./assets/audio/en-listen-009.mp3";
import enListen010Url from "./assets/audio/en-listen-010.mp3";
import enListen011Url from "./assets/audio/en-listen-011.mp3";
import enListen012Url from "./assets/audio/en-listen-012.mp3";
import enListen013Url from "./assets/audio/en-listen-013.mp3";
import enListen014Url from "./assets/audio/en-listen-014.mp3";
import enListen015Url from "./assets/audio/en-listen-015.mp3";
import enListen016Url from "./assets/audio/en-listen-016.mp3";
import enListen017Url from "./assets/audio/en-listen-017.mp3";
import enListen018Url from "./assets/audio/en-listen-018.mp3";
import enListen019Url from "./assets/audio/en-listen-019.mp3";
import enListen020Url from "./assets/audio/en-listen-020.mp3";
import enListen021Url from "./assets/audio/en-listen-021.mp3";
import enListen022Url from "./assets/audio/en-listen-022.mp3";
import enListen023Url from "./assets/audio/en-listen-023.mp3";
import enListen024Url from "./assets/audio/en-listen-024.mp3";
import enListen025Url from "./assets/audio/en-listen-025.mp3";
import enListen026Url from "./assets/audio/en-listen-026.mp3";
import enListen027Url from "./assets/audio/en-listen-027.mp3";
import enListen028Url from "./assets/audio/en-listen-028.mp3";
import enListen029Url from "./assets/audio/en-listen-029.mp3";
import enListen030Url from "./assets/audio/en-listen-030.mp3";
import enListen031Url from "./assets/audio/en-listen-031.mp3";
import enListen032Url from "./assets/audio/en-listen-032.mp3";
import enListen033Url from "./assets/audio/en-listen-033.mp3";
import enListen034Url from "./assets/audio/en-listen-034.mp3";
import enListen035Url from "./assets/audio/en-listen-035.mp3";
import enListen036Url from "./assets/audio/en-listen-036.mp3";
import enListen037Url from "./assets/audio/en-listen-037.mp3";
import enListen038Url from "./assets/audio/en-listen-038.mp3";
import enListen039Url from "./assets/audio/en-listen-039.mp3";
import enListen040Url from "./assets/audio/en-listen-040.mp3";
import type { Actions } from "../../server/src/actions";

// Pre-recorded English listening audio, shipped with the app so playback
// never depends on the device's text-to-speech voices, which are silent
// in many in-app browsers. 48 clips: the original listen-1..8 plus the
// 40 CAP-format items (en-listen-001..040) added in V4. (The speak-*
// demo clips were removed with the speaking room in V4.)
const AUDIO_URLS: Record<string, string> = {
  "listen-1": listen1Url,
  "listen-2": listen2Url,
  "listen-3": listen3Url,
  "listen-4": listen4Url,
  "listen-5": listen5Url,
  "listen-6": listen6Url,
  "listen-7": listen7Url,
  "listen-8": listen8Url,
  "en-listen-001": enListen001Url,
  "en-listen-002": enListen002Url,
  "en-listen-003": enListen003Url,
  "en-listen-004": enListen004Url,
  "en-listen-005": enListen005Url,
  "en-listen-006": enListen006Url,
  "en-listen-007": enListen007Url,
  "en-listen-008": enListen008Url,
  "en-listen-009": enListen009Url,
  "en-listen-010": enListen010Url,
  "en-listen-011": enListen011Url,
  "en-listen-012": enListen012Url,
  "en-listen-013": enListen013Url,
  "en-listen-014": enListen014Url,
  "en-listen-015": enListen015Url,
  "en-listen-016": enListen016Url,
  "en-listen-017": enListen017Url,
  "en-listen-018": enListen018Url,
  "en-listen-019": enListen019Url,
  "en-listen-020": enListen020Url,
  "en-listen-021": enListen021Url,
  "en-listen-022": enListen022Url,
  "en-listen-023": enListen023Url,
  "en-listen-024": enListen024Url,
  "en-listen-025": enListen025Url,
  "en-listen-026": enListen026Url,
  "en-listen-027": enListen027Url,
  "en-listen-028": enListen028Url,
  "en-listen-029": enListen029Url,
  "en-listen-030": enListen030Url,
  "en-listen-031": enListen031Url,
  "en-listen-032": enListen032Url,
  "en-listen-033": enListen033Url,
  "en-listen-034": enListen034Url,
  "en-listen-035": enListen035Url,
  "en-listen-036": enListen036Url,
  "en-listen-037": enListen037Url,
  "en-listen-038": enListen038Url,
  "en-listen-039": enListen039Url,
  "en-listen-040": enListen040Url,
};

setFailureNoticeText((_error, message) => `出了點問題：${message} 請再試一次。`);

const FIELDS = actionFields<typeof Actions>();

type Dashboard = ApiResponse<typeof api, "getDashboard">;
type SubjectInfo = Dashboard["subjects"][number];
type PubQuestion = ApiResponse<typeof api, "startSession">["questions"][number];
type MistakeRow = ApiResponse<typeof api, "getMistakes">["mistakes"][number];
type Report = ApiResponse<typeof api, "getParentReport">;
type MockInfo = ApiResponse<typeof api, "getMockInfo">;
type MockQuestion = ApiResponse<typeof api, "startMockExam">["questions"][number];
type MockResultData = ApiResponse<typeof api, "submitMockExam">;
type EnglishHub = ApiResponse<typeof api, "getEnglishHub">;
type Outcomes = ApiResponse<typeof api, "getOutcomes">;

const MODE_NAME: Record<string, string> = {
  diagnostic: "診斷測驗",
  practice: "主科練習",
  review: "錯題重練",
  mock: "模擬考",
};

// Mistake-book error reasons (Antigravity v2 design, integrated): the
// student tags why a question went wrong; the mistake book can then be
// filtered by reason so "觀念不清" and "粗心" don't blur together.
const MISTAKE_REASONS = [
  { code: "concept", label: "觀念不清" },
  { code: "careless", label: "粗心計算" },
  { code: "misread", label: "題意看錯" },
  { code: "vocab", label: "單字／名詞不懂" },
  { code: "timeout", label: "時間不夠" },
  { code: "untagged", label: "未標記" },
] as const;
type MistakeReason = (typeof MISTAKE_REASONS)[number]["code"];
const REASON_LABEL: Record<string, string> = Object.fromEntries(
  MISTAKE_REASONS.map((r) => [r.code, r.label]),
);

interface MockSession {
  examId: number;
  title: string;
  timeLimitSeconds: number;
  timeLimitMinutes: number;
  questions: MockQuestion[];
  answers: Record<string, number>;
  fillAnswers: Record<string, string>;
  flagged: Set<string>;
  index: number;
  startedAt: number;
}

interface Lesson {
  sessionId: number;
  subjectKey: string;
  subjectName: string;
  color: string;
  soft: string;
  mode: string;
  timed: boolean;
  timeLimitSeconds: number;
  plannedMinutes: number;
  questions: PubQuestion[];
  index: number;
  chosen: number | null;
  feedback: { isCorrect: boolean; correctIndex: number; explanation: string; annotations: { term: string; gloss: string }[]; solution: { steps: string[]; tip: string } | null } | null;
  correctSoFar: number;
  startedAt: number;
}

interface Summary {
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  streak: number;
  subjectName: string;
  mode: string;
  elapsedSeconds: number;
  plannedMinutes: number;
  avgSecondsPerQuestion: number;
  questionsPer10Min: number;
  blurCount: number;
  blurSeconds: number;
  idlePauseCount: number;
  focusScore: number;
}

interface FocusMetrics {
  elapsedSeconds: number;
  blurCount: number;
  blurSeconds: number;
  idlePauseCount: number;
  spentByKey: Record<string, number>;
}

const BLUR_GRACE_SECONDS = 5;
const IDLE_TIMEOUT_SECONDS = 90;

/**
 * Tracks active study time, per-question time, window switches, and idle pauses
 * so away/idle time never inflates study duration or slows average pace.
 */
function useFocusGuard(currentQuestionKey: string) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [blurCount, setBlurCount] = useState(0);
  const [blurSeconds, setBlurSeconds] = useState(0);
  const [idlePauseCount, setIdlePauseCount] = useState(0);
  const [idlePaused, setIdlePaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const qKeyRef = useRef(currentQuestionKey);
  qKeyRef.current = currentQuestionKey;

  const spentByKeyRef = useRef<Record<string, number>>({});
  const lastActivityRef = useRef(Date.now());
  const hiddenSinceRef = useRef<number | null>(null);
  const countedBlurRef = useRef(false);
  const stateRef = useRef({ elapsedSeconds: 0, blurCount: 0, blurSeconds: 0, idlePauseCount: 0, idlePaused: false });
  stateRef.current = { elapsedSeconds, blurCount, blurSeconds, idlePauseCount, idlePaused };

  useEffect(() => {
    const markActivity = () => {
      lastActivityRef.current = Date.now();
    };
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((ev) => window.addEventListener(ev, markActivity, { passive: true }));

    const onVisOrBlur = () => {
      const hidden = document.visibilityState === "hidden" || !document.hasFocus();
      if (hidden) {
        if (hiddenSinceRef.current == null) {
          hiddenSinceRef.current = Date.now();
          countedBlurRef.current = false;
        }
      } else {
        hiddenSinceRef.current = null;
        countedBlurRef.current = false;
        lastActivityRef.current = Date.now();
      }
    };
    document.addEventListener("visibilitychange", onVisOrBlur);
    window.addEventListener("blur", onVisOrBlur);
    window.addEventListener("focus", onVisOrBlur);

    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);

    const timer = setInterval(() => {
      const hidden = document.visibilityState === "hidden" || !document.hasFocus();
      if (hidden) {
        if (hiddenSinceRef.current == null) {
          hiddenSinceRef.current = Date.now();
          countedBlurRef.current = false;
        }
        const awaySec = Math.floor((Date.now() - hiddenSinceRef.current) / 1000);
        if (awaySec >= BLUR_GRACE_SECONDS) {
          if (!countedBlurRef.current) {
            countedBlurRef.current = true;
            setBlurCount((c) => c + 1);
            setBlurSeconds((s) => s + BLUR_GRACE_SECONDS);
          } else {
            setBlurSeconds((s) => s + 1);
          }
          return;
        }
      } else if (hiddenSinceRef.current != null) {
        hiddenSinceRef.current = null;
        countedBlurRef.current = false;
      }

      if (stateRef.current.idlePaused) return;

      const idleSec = Math.floor((Date.now() - lastActivityRef.current) / 1000);
      if (idleSec >= IDLE_TIMEOUT_SECONDS) {
        setIdlePaused(true);
        setIdlePauseCount((c) => c + 1);
        return;
      }

      setElapsedSeconds((s) => s + 1);
      const k = qKeyRef.current;
      if (k) spentByKeyRef.current[k] = (spentByKeyRef.current[k] ?? 0) + 1;
    }, 1000);

    return () => {
      clearInterval(timer);
      events.forEach((ev) => window.removeEventListener(ev, markActivity));
      document.removeEventListener("visibilitychange", onVisOrBlur);
      window.removeEventListener("blur", onVisOrBlur);
      window.removeEventListener("focus", onVisOrBlur);
      document.removeEventListener("fullscreenchange", onFsChange);
    };
  }, []);

  const resumeFromIdle = () => {
    lastActivityRef.current = Date.now();
    setIdlePaused(false);
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Ignore if browser blocks fullscreen API.
    }
  };

  const getMetrics = (): FocusMetrics => ({
    elapsedSeconds: stateRef.current.elapsedSeconds,
    blurCount: stateRef.current.blurCount,
    blurSeconds: stateRef.current.blurSeconds,
    idlePauseCount: stateRef.current.idlePauseCount,
    spentByKey: { ...spentByKeyRef.current },
  });

  return {
    elapsedSeconds,
    blurCount,
    blurSeconds,
    idlePauseCount,
    idlePaused,
    resumeFromIdle,
    isFullscreen,
    toggleFullscreen,
    getMetrics,
  };
}

// Renders a question stem with fill-in blanks drawn as real underlined
// gaps (sixth task, 2026-11-28 — parent feedback: 「填空少了底線的
// 標示」). Runs of underscores (_____ in English / CAP stems) and
// full-width ＿ in 國文 stems become inline-block spans with a bottom
// border and a minimum width, so the blank is unmistakable instead of
// a faint row of underscore characters that whitespace handling can
// swallow. Everything else stays plain text; passages and explanations
// deliberately keep plain-text rendering.
function StemText({ text, highlightBlank }: { text: string; highlightBlank?: number }) {
  const parts = text.split(/((?:_ *){3,}|＿+)/g);
  let blankNo = 0;
  return (
    <>
      {parts.map((part, i) => {
        const isBlank = /^(?:_ *){3,}$/.test(part) || /^＿+$/.test(part);
        if (!isBlank) return <span key={i}>{part}</span>;
        blankNo += 1;
        const glyphs = part.replace(/ /g, "").length;
        // Cloze target blank (web bank, 2026-11-29): 25 English cloze
        // questions never say which of the article's blanks they ask
        // about, so the server stamps the target as blankIndex and the
        // matching gap is drawn in accent colour with its number in
        // it — the student can see exactly which gap to fill.
        const isTarget = highlightBlank != null && blankNo === highlightBlank;
        if (isTarget) {
          return (
            <span
              key={i}
              role="img"
              aria-label={`第 ${blankNo} 格（本題要填這一格）`}
              className="mx-1 inline-block border-b-[3px] align-baseline text-center text-[0.72em] font-black leading-none"
              style={{
                minWidth: `${Math.max(3, glyphs * 0.7)}rem`,
                borderColor: "var(--accent-ink)",
                backgroundColor: "color-mix(in srgb, var(--accent) 32%, transparent)",
                color: "var(--accent-ink)",
              }}
            >
              {blankNo}
            </span>
          );
        }
        return (
          <span
            key={i}
            role="img"
            aria-label="填空"
            className="mx-1 inline-block border-b-[3px] border-current align-baseline"
            style={{ minWidth: `${Math.max(3, glyphs * 0.7)}rem` }}
          >
            {"\u00A0"}
          </span>
        );
      })}
    </>
  );
}

// Renders a passage with the bank's double-underline markers: spans
// wrapped in ⟦ ⟧ — stamped server-side for questions whose stem asks
// about the 雙底線處 (see DOUBLE_UNDERLINE_SPANS in questions.ts;
// parent report「沒有雙底線」, 2026-11-29) — become real double
// underlines via the .dbl-under class. Everything else stays plain
// text, so passages without markers render exactly as before.
function PassageText({ text }: { text: string }) {
  const parts = text.split(/(⟦[^⟧]*⟧)/g);
  return (
    <>
      {parts.map((part, i) => {
        const marked = part.match(/^⟦([^⟧]*)⟧$/);
        if (!marked) return <span key={i}>{part}</span>;
        return (
          <span key={i} className="dbl-under">
            {marked[1]}
          </span>
        );
      })}
    </>
  );
}

// Label shown above a cloze stem whose question targets one specific
// blank (see StemText's highlightBlank).
function ClozeBlankNote({ blankIndex }: { blankIndex?: number }) {
  if (blankIndex == null) return null;
  return (
    <p className="mb-3 inline-block rounded-full px-3 py-1 text-sm font-black" style={{ backgroundColor: "color-mix(in srgb, var(--accent) 25%, transparent)", color: "var(--accent-ink)" }}>
      克漏字：本題考第 {blankIndex} 格（文章裡已用顏色標出來）
    </p>
  );
}

// 文言文註解 block shown in the explanation area for the 36 CAP
// classical-Chinese questions whose official exam paper prints term
// glosses beside the passage. Renders nothing when a question has no
// annotations, so non-文言文 questions are unaffected.
function AnnotationBlock({ annotations }: { annotations?: { term: string; gloss: string }[] }) {
  if (!annotations || annotations.length === 0) return null;
  return (
    <div className="mt-3 rounded-xl bg-[var(--surface)]/70 p-3">
      <p className="text-sm font-black">註解（官方試卷原文）</p>
      <ul className="mt-1.5 space-y-1">
        {annotations.map((a) => (
          <li key={a.term} className="text-sm leading-relaxed">
            <span className="font-bold">{a.term}</span>：{a.gloss}
          </li>
        ))}
      </ul>
    </div>
  );
}

// 完整解題步驟 for math questions (2026-11-29): numbered derivation
// steps in plain-text math (3 × 4 = 12, x² − 9x + 20 — shown exactly
// as written, no LaTeX conversion), closed by one 易錯提醒 tip. Only
// math questions carry a solution; every other subject keeps the
// plain 解析 paragraph, so this renders only when a solution exists.
function SolutionSteps({ solution }: { solution: { steps: string[]; tip: string } | null }) {
  if (!solution || solution.steps.length === 0) return null;
  return (
    <div className="mt-2">
      <p className="text-[16px] font-bold">解題步驟：</p>
      <ol className="mt-1.5 space-y-1.5">
        {solution.steps.map((step, i) => (
          <li key={i} className="flex gap-2 text-[15px] leading-relaxed">
            <span className="tnum flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface)]/80 text-[13px] font-black">{i + 1}</span>
            <span className="flex-1">{step}</span>
          </li>
        ))}
      </ol>
      {solution.tip && (
        <p className="mt-2.5 rounded-xl bg-[var(--surface)]/70 p-3 text-sm leading-relaxed">
          <span className="font-bold">易錯提醒：</span>
          {solution.tip}
        </p>
      )}
    </div>
  );
}

function fmtClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function App() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"student" | "parent">("student");
  const [view, setView] = useState<"home" | "mistakes" | "mock" | "english" | "outcomes" | "resources">("home");
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [mockSession, setMockSession] = useState<MockSession | null>(null);
  const [mockResult, setMockResult] = useState<MockResultData | null>(null);
  const [lastStartArgs, setLastStartArgs] = useState<{ subject: string; mode: "diagnostic" | "practice" | "review"; minutes: number; info: SubjectInfo } | null>(null);

  const dashboard = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api.getDashboard({}),
  });

  const startMut = useMutation({
    mutationFn: async (args: {
      subject: string;
      mode: "diagnostic" | "practice" | "review";
      plannedMinutes: number;
      subjectInfo: SubjectInfo;
    }) => {
      const res = await api.startSession({
        subject: args.subject as "math",
        mode: args.mode,
        plannedMinutes: args.plannedMinutes,
      });
      return { res, args };
    },
    onSuccess: ({ res, args }) => {
      setStartError(null);
      setSummary(null);
      setLastStartArgs({ subject: args.subject, mode: args.mode, minutes: args.plannedMinutes, info: args.subjectInfo });
      setLesson({
        sessionId: res.sessionId,
        subjectKey: args.subject,
        subjectName: args.subjectInfo.name,
        color: args.subjectInfo.color,
        soft: args.subjectInfo.soft,
        mode: args.mode,
        timed: res.timed,
        timeLimitSeconds: res.timeLimitSeconds,
        plannedMinutes: args.plannedMinutes,
        questions: res.questions,
        index: 0,
        chosen: null,
        feedback: null,
        correctSoFar: 0,
        startedAt: Date.now(),
      });
    },
    onError: (e) => setStartError(e instanceof Error ? e.message : "無法開始課程，請再試一次。"),
  });

  // Mistake book "review the current filter" — starts an untimed review
  // lesson from the exact question keys the classified view filtered to.
  const filteredReviewMut = useMutation({
    mutationFn: async (questionKeys: string[]) =>
      api.startFilteredReview({ questionKeys }),
    onSuccess: (res) => {
      setStartError(null);
      setSummary(null);
      const first = res.questions[0];
      const info = dashboard.data?.subjects.find((s) => s.key === first?.subject);
      const uniform = res.questions.every((q) => q.subject === first?.subject);
      setLesson({
        sessionId: res.sessionId,
        subjectKey: uniform && first ? first.subject : "mixed",
        subjectName: uniform && info ? info.name : "跨科錯題",
        color: uniform && info ? info.color : "#92400e",
        soft: uniform && info ? info.soft : "#f7ead9",
        mode: "review",
        timed: false,
        timeLimitSeconds: 0,
        plannedMinutes: 15,
        questions: res.questions,
        index: 0,
        chosen: null,
        feedback: null,
        correctSoFar: 0,
        startedAt: Date.now(),
      });
    },
    onError: (e) => setStartError(e instanceof Error ? e.message : "無法開始重練，請再試一次。"),
  });

  const startMockMut = useMutation({
    mutationFn: async (args: { subject: string }) => {
      const res = await api.startMockExam({ subject: args.subject as "math" });
      return res;
    },
    onSuccess: (res) => {
      setMockResult(null);
      setMockSession({ examId: res.examId, title: res.title, timeLimitSeconds: res.timeLimitSeconds, timeLimitMinutes: res.timeLimitMinutes, questions: res.questions, answers: {}, fillAnswers: {}, flagged: new Set(), index: 0, startedAt: Date.now() });
    },
    onError: (e) => setStartError(e instanceof Error ? e.message : "無法開始模擬考"),
  });

  const submitMockMut = useMutation({
    mutationFn: async (args: { session: MockSession; focus?: FocusMetrics }) => {
      const ms = args.session;
      const elapsed = args.focus?.elapsedSeconds ?? Math.round((Date.now() - ms.startedAt) / 1000);
      const answers = ms.questions.map((q) => q.kind === "fill"
        ? { questionKey: q.key, chosenIndex: -1, fillText: ms.fillAnswers[q.key] ?? "", spentSeconds: args.focus?.spentByKey[q.key] ?? 0 }
        : { questionKey: q.key, chosenIndex: ms.answers[q.key] ?? -1, spentSeconds: args.focus?.spentByKey[q.key] ?? 0 });
      const res = await api.submitMockExam({
        examId: ms.examId,
        elapsedSeconds: elapsed,
        blurCount: args.focus?.blurCount ?? 0,
        blurSeconds: args.focus?.blurSeconds ?? 0,
        idlePauseCount: args.focus?.idlePauseCount ?? 0,
        answers,
      });
      return res;
    },
    onSuccess: (res) => {
      setMockResult(res);
      setMockSession(null);
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["mockInfo"] });
      void queryClient.invalidateQueries({ queryKey: ["mistakes"] });
      void queryClient.invalidateQueries({ queryKey: ["report"] });
      void queryClient.invalidateQueries({ queryKey: ["outcomes"] });
    },
    onError: (e) => setStartError(e instanceof Error ? e.message : "交卷失敗，請再試一次"),
  });

  const finishMut = useMutation({
    mutationFn: async (args: { lesson: Lesson; focus?: FocusMetrics }) => {
      const elapsed = Math.max(
        1,
        args.focus?.elapsedSeconds ?? Math.round((Date.now() - args.lesson.startedAt) / 1000),
      );
      const res = await api.finishSession({
        sessionId: args.lesson.sessionId,
        elapsedSeconds: elapsed,
        blurCount: args.focus?.blurCount ?? 0,
        blurSeconds: args.focus?.blurSeconds ?? 0,
        idlePauseCount: args.focus?.idlePauseCount ?? 0,
      });
      return { res, elapsed, lesson: args.lesson };
    },
    onSuccess: ({ res, elapsed, lesson: l }) => {
      setSummary({
        totalQuestions: res.totalQuestions,
        correctCount: res.correctCount,
        accuracy: res.accuracy,
        streak: res.streak,
        subjectName: l.subjectName,
        mode: l.mode,
        elapsedSeconds: elapsed,
        plannedMinutes: res.plannedMinutes,
        avgSecondsPerQuestion: res.avgSecondsPerQuestion,
        questionsPer10Min: res.questionsPer10Min,
        blurCount: res.blurCount,
        blurSeconds: res.blurSeconds,
        idlePauseCount: res.idlePauseCount,
        focusScore: res.focusScore,
      });
      setLesson(null);
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void queryClient.invalidateQueries({ queryKey: ["mistakes"] });
      void queryClient.invalidateQueries({ queryKey: ["report"] });
      void queryClient.invalidateQueries({ queryKey: ["outcomes"] });
    },
    onError: (e) => setStartError(e instanceof Error ? e.message : "無法結束課程，請再試一次。"),
  });

  if (lesson) {
    return (
      <LessonPlayer
        lesson={lesson}
        setLesson={setLesson}
        onFinish={(focus) => {
          const answered = lesson.index + (lesson.feedback ? 1 : 0);
          if (answered === 0) {
            // Nothing answered yet — just leave, don't record an empty lesson.
            setLesson(null);
            return;
          }
          finishMut.mutate({ lesson, focus });
        }}
        finishing={finishMut.isPending}
      />
    );
  }

  if (mockSession) {
    return (
      <MockPlayer
        session={mockSession}
        setSession={setMockSession}
        onSubmit={(focus) => submitMockMut.mutate({ session: mockSession, focus })}
        submitting={submitMockMut.isPending}
        onAbort={() => setMockSession(null)}
      />
    );
  }

  if (mockResult) {
    return (
      <MockResultScreen
        result={mockResult}
        onHome={() => { setMockResult(null); setView("mock"); }}
        onRetry={() => { setMockResult(null); setView("mock"); }}
      />
    );
  }

  if (summary) {
    return (
      <SummaryScreen
        summary={summary}
        onHome={() => {
          setSummary(null);
          setView("home");
        }}
        onMistakes={() => {
          setSummary(null);
          setView("mistakes");
        }}
        onContinue={lastStartArgs ? () => {
          setSummary(null);
          startMut.mutate({ subject: lastStartArgs.subject, mode: lastStartArgs.mode === "diagnostic" ? "practice" : lastStartArgs.mode, plannedMinutes: lastStartArgs.minutes, subjectInfo: lastStartArgs.info });
        } : undefined}
        continuing={startMut.isPending}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-3xl px-4 pb-28">
        {tab === "student" ? (
          view === "home" ? (
            <StudentHome
              dashboard={dashboard.data}
              loading={dashboard.isPending}
              error={dashboard.error ? "讀取教室資料失敗，請下拉重新整理。" : null}
              startError={startError}
              starting={startMut.isPending}
              onStart={(subject, mode, minutes, info) =>
                startMut.mutate({ subject, mode, plannedMinutes: minutes, subjectInfo: info })
              }
              onOpenMistakes={() => setView("mistakes")}
            />
          ) : view === "mock" ? (
            <MockSetupView
              subjects={dashboard.data?.subjects ?? []}
              starting={startMockMut.isPending}
              startError={startError}
              onStart={(subject) => startMockMut.mutate({ subject })}
              onBack={() => setView("home")}
              onOpenResources={() => setView("resources")}
            />
          ) : view === "resources" ? (
            <ResourcesView onBack={() => setView("home")} />
          ) : view === "english" ? (
            <EnglishLabView onBack={() => setView("home")} />
          ) : view === "outcomes" ? (
            <OutcomesView onBack={() => setView("home")} />
          ) : (
            <MistakesView
              onBack={() => setView("home")}
              onStartReview={(info) =>
                startMut.mutate({
                  subject: info.key,
                  mode: "review",
                  plannedMinutes: 15,
                  subjectInfo: info,
                })
              }
              onStartFilteredReview={(keys) => filteredReviewMut.mutate(keys)}
              starting={startMut.isPending || filteredReviewMut.isPending}
              startError={startError}
              subjects={dashboard.data?.subjects ?? []}
            />
          )
        ) : (
          <ParentView examDate={dashboard.data?.examDate ?? "2027-05-15"} onOpenOutcomes={() => { setTab("student"); setView("outcomes"); }} />
        )}
      </main>

      {/* Bottom tab bar */}
      <nav
        aria-label="主要導覽"
        className="fixed inset-x-0 bottom-0 border-t border-[var(--border)] bg-[var(--surface)] pb-safe"
      >
        <div className="mx-auto flex max-w-3xl">
          <button type="button" aria-label="學生教室" onClick={() => { setTab("student"); setView("home"); }} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${tab === "student" && view === "home" ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>
            <Home size={21} strokeWidth={tab === "student" && view === "home" ? 2.4 : 1.8} />學生教室
          </button>
          <button type="button" aria-label="模擬考區" onClick={() => { setTab("student"); setView("mock"); }} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${tab === "student" && view === "mock" ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>
            <Timer size={21} strokeWidth={tab === "student" && view === "mock" ? 2.4 : 1.8} />模擬考
          </button>
          <button type="button" aria-label="英文聽力" onClick={() => { setTab("student"); setView("english"); }} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${tab === "student" && view === "english" ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>
            <Headphones size={21} strokeWidth={tab === "student" && view === "english" ? 2.4 : 1.8} />英文聽力
          </button>
          <button type="button" aria-label="錯題本" onClick={() => { setTab("student"); setView("mistakes"); }} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${tab === "student" && view === "mistakes" ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>
            <NotebookPen size={21} strokeWidth={tab === "student" && view === "mistakes" ? 2.4 : 1.8} />錯題本
          </button>
          <button type="button" aria-label="學習成效" onClick={() => { setTab("student"); setView("outcomes"); }} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${tab === "student" && view === "outcomes" ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>
            <TrendingUp size={21} strokeWidth={tab === "student" && view === "outcomes" ? 2.4 : 1.8} />學習成效
          </button>
          <button type="button" aria-label="家長進度" onClick={() => setTab("parent")} className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${tab === "parent" ? "text-[var(--text)]" : "text-[var(--dim)]"}`}>
            <BarChart3 size={21} strokeWidth={tab === "parent" ? 2.4 : 1.8} />家長進度
          </button>
        </div>
      </nav>
    </div>
  );
}

// ── Student home ───────────────────────────────────────────────────────────

function useCloudSync(): CloudSyncState {
  const [state, setState] = useState<CloudSyncState>({
    user: null,
    status: "loading",
    lastSyncedAt: null,
    error: null,
  });
  useEffect(() => {
    return subscribeCloudSync(setState);
  }, []);
  return state;
}

function CloudSyncCard() {
  const cloud = useCloudSync();
  const [busy, setBusy] = useState(false);
  return (
    <section
      aria-label="雲端同步設定"
      className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
    >
      <div className="flex items-center gap-2">
        <Cloud size={20} className={cloud.user ? "text-[var(--good)]" : "text-[var(--dim)]"} />
        <h2 className="font-black">雲端同步（跨裝置即時連線）</h2>
      </div>
      {cloud.user ? (
        <>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
            已登入 <strong className="text-[var(--text)]">{cloud.user.email}</strong>，狀態：
            <strong className={cloud.status === "error" ? "text-[var(--bad)]" : "text-[var(--good)]"}>
              {cloud.status === "syncing" ? "同步中…" : cloud.status === "error" ? "同步異常" : "已同步"}
            </strong>
            {cloud.lastSyncedAt ? `（${cloud.lastSyncedAt}）` : ""}。手機與電腦登入同一個 Google 帳號就會自動同步。
          </p>
          {cloud.error && <p className="mt-1 text-xs text-[var(--bad)]">{cloud.error}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={async () => { setBusy(true); await pushAllLocalToCloud(); setBusy(false); }}
              className="rounded-xl bg-[#1e2a3a] px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
            >
              立即上傳本機到雲端
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={async () => { setBusy(true); await pullAllCloudToLocal(); setBusy(false); }}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2 text-sm font-bold disabled:opacity-50"
            >
              從雲端拉取最新進度
            </button>
            <button
              type="button"
              onClick={() => { void signOutCloud(); }}
              className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm text-[var(--dim)]"
            >
              登出
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
            登入 Google 帳號後，刷題紀錄與錯題本會自動同步到雲端（Firebase），兒子用手機寫、爸媽出門用手機看「家長進度」都會是同一份最新數據。
          </p>
          <button
            type="button"
            onClick={() => { void signInWithGoogleCloud(); }}
            className="mt-3 rounded-xl bg-[#1e2a3a] px-4 py-2.5 text-sm font-bold text-white"
          >
            登入 Google 開啟雲端同步
          </button>
        </>
      )}
    </section>
  );
}

function StudentHome(props: {
  dashboard: Dashboard | undefined;
  loading: boolean;
  error: string | null;
  startError: string | null;
  starting: boolean;
  onStart: (
    subject: string,
    mode: "diagnostic" | "practice" | "review",
    minutes: number,
    info: SubjectInfo,
  ) => void;
  onOpenMistakes: () => void;
}) {
  const d = props.dashboard;
  const [minutes, setMinutes] = useState<number | null>(null);

  const focusInfo = useMemo(
    () => d?.subjects.find((s) => s.key === d.focusSubject) ?? d?.subjects[0],
    [d],
  );
  const defaultMinutes = d?.mode === "light" ? 15 : d?.mode === "rest" ? 15 : 30;
  const chosenMinutes = minutes ?? defaultMinutes;

  const cloud = useCloudSync();
  if (props.loading) {
    return <p className="py-16 text-center text-[var(--dim)]">教室準備中…</p>;
  }
  if (!d || !focusInfo) {
    return (
      <p className="py-16 text-center text-[var(--bad)]">
        {props.error ?? "讀取失敗，請稍後再試。"}
      </p>
    );
  }

  return (
    <div className="pt-4">
      {/* Cloud sync status bar */}
      <section
        aria-label="雲端同步狀態"
        className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm"
      >
        <div className="flex items-center gap-2">
          <Cloud size={17} className={cloud.user ? "text-[var(--good)]" : "text-[var(--dim)]"} />
          {cloud.user ? (
            <span>
              <strong className="text-[var(--good)]">
                {cloud.status === "syncing" ? "雲端同步中…" : cloud.status === "error" ? "雲端同步失敗" : "雲端已同步"}
              </strong>
              <span className="ml-1.5 text-xs text-[var(--dim)]">
                {cloud.user.email}
                {cloud.lastSyncedAt ? `・${cloud.lastSyncedAt}` : ""}
              </span>
            </span>
          ) : (
            <span className="text-[var(--dim)]">
              目前僅存於本機，換手機／電腦不會自動同步
            </span>
          )}
        </div>
        {!cloud.user && cloud.status !== "loading" && (
          <button
            type="button"
            aria-label="登入 Google 帳號開啟雲端同步"
            onClick={() => { void signInWithGoogleCloud(); }}
            className="rounded-xl bg-[#1e2a3a] px-3 py-1.5 text-xs font-bold text-white"
          >
            登入 Google 開啟雲端同步
          </button>
        )}
      </section>

      {/* Countdown + streak */}
      <section aria-label="會考倒數" className="flex items-stretch gap-3">
        <div className="flex-1 rounded-2xl bg-[#1e2a3a] px-5 py-4 text-white">
          <p className="flex items-center gap-1.5 text-sm text-white/70">
            <CalendarDays size={16} /> 距離會考
          </p>
          <p className="mt-1">
            <span className="tnum text-5xl font-black">{d.daysLeft}</span>
            <span className="ml-1 text-lg font-medium">天</span>
          </p>
          <p className="mt-1 text-xs text-white/60">
            116 年會考 2027-05-15（六）–05-16（日）共兩天・倒數以第一天起算・一天一點，來得及
          </p>
        </div>
        <div className="flex w-24 flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-2 py-4">
          <Flame size={26} className="text-[var(--accent)]" />
          <p className="tnum mt-1 text-2xl font-black">{d.streak}</p>
          <p className="text-xs text-[var(--dim)]">連續上課天</p>
        </div>
      </section>

      {/* Today's mission */}
      <section
        aria-label="今日任務"
        className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="rounded-full px-3 py-1 text-xs font-bold"
            style={{ backgroundColor: focusInfo.soft, color: focusInfo.color }}
          >
            {d.modeLabel}
          </span>
          {d.todayDone && (
            <span className="flex items-center gap-1 rounded-full bg-[var(--good-soft)] px-3 py-1 text-xs font-bold text-[var(--good)]">
              <Check size={13} /> 今天已完成一堂
            </span>
          )}
        </div>
        <h1 className="mt-3 text-2xl font-black leading-snug">
          今天主攻：{focusInfo.name}
          <span className="ml-2 text-base font-medium text-[var(--dim)]">
            {focusInfo.note}
          </span>
        </h1>

        <ol className="mt-4 space-y-2 text-[15px]">
          <li className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-xs font-bold">1</span>
            先重練到期錯題（約 5 分鐘）
          </li>
          <li className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-xs font-bold">2</span>
            {focusInfo.name}主科練習 — 不限題數，做完一題馬上接下一題
          </li>
          <li className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-xs font-bold">3</span>
            時間到自動下課結算，題數、正確率、速度一次算給你看（KPI）
          </li>
        </ol>

        <div className="mt-5">
          <p className="text-sm font-medium text-[var(--dim)]">今天想上多久？時間內不限題數，一直出題到時間到</p>
          <div className="mt-2 flex gap-2" role="group" aria-label="課程長度">
            {[{ m: 15, q: "不限題數" }, { m: 30, q: "不限題數" }, { m: 45, q: "不限題數" }, { m: 60, q: "不限題數" }].map(({ m, q }) => (
              <button
                key={m}
                type="button"
                aria-label={`${m} 分鐘，${q}`}
                aria-pressed={chosenMinutes === m}
                onClick={() => setMinutes(m)}
                className={`tnum flex-1 rounded-xl border px-2 py-2.5 font-bold ${
                  chosenMinutes === m
                    ? "border-[#1e2a3a] bg-[#1e2a3a] text-white"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
                }`}
              >
                <span className="block text-base">{m} 分</span>
                <span className={`block text-[11px] font-medium ${chosenMinutes === m ? "text-white/70" : "text-[var(--dim)]"}`}>{q}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
            選好時間就開始倒數：做完一題立刻接下一題，弱點章節優先出，題庫做完會換個順序再來一輪，不會沒題目。下課時自動結算 KPI — 總題數、正確率、平均每題幾秒、每 10 分鐘做幾題，進步都看得到。
          </p>
        </div>

        {props.startError && (
          <p className="mt-3 text-center text-sm text-[var(--bad)]">{props.startError}</p>
        )}
      </section>

      {/* Due mistakes banner */}
      {d.dueMistakes > 0 && (
        <button
          type="button"
          aria-label="去錯題本重練到期錯題"
          onClick={props.onOpenMistakes}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bad-soft)] p-4 text-left"
        >
          <NotebookPen size={24} className="shrink-0 text-[var(--bad)]" />
          <span className="flex-1">
            <span className="block font-bold">錯題本有 {d.dueMistakes} 題到期了</span>
            <span className="block text-sm text-[var(--dim)]">
              昨天錯的題今天重練，答對就過關。
            </span>
          </span>
          <ChevronRight size={20} className="text-[var(--dim)]" />
        </button>
      )}

      {/* Subjects */}
      <section aria-label="五科進度" className="mt-6">
        <h2 className="text-lg font-black">五科進度</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {d.subjects.map((s) => (
            <article
              key={s.key}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-lg font-black">
                  <span
                    className="inline-block h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                  {s.name}
                </h3>
                <span className="text-xs font-medium" style={{ color: s.color }}>
                  {s.note}
                </span>
              </div>
              {s.attempts > 0 ? (
                <>
                  <div
                    className="mt-3 h-2.5 overflow-hidden rounded-full bg-[var(--surface-alt)]"
                    role="progressbar"
                    aria-label={`${s.name}正確率`}
                    aria-valuenow={s.accuracy}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${s.accuracy}%`, backgroundColor: s.color }}
                    />
                  </div>
                  <p className="tnum mt-1.5 text-sm text-[var(--dim)]">
                    正確率 {s.accuracy}%・已練 {s.attempts} 題
                  </p>
                  {s.weakChapters.length > 0 && (
                    <p className="mt-1.5 flex flex-wrap gap-1.5">
                      {s.weakChapters.map((c) => (
                        <span
                          key={c}
                          className="rounded-full bg-[var(--bad-soft)] px-2 py-0.5 text-xs font-medium text-[var(--bad)]"
                        >
                          弱點：{c}
                        </span>
                      ))}
                    </p>
                  )}
                </>
              ) : (
                <p className="mt-3 text-sm text-[var(--dim)]">
                  還沒開始——先做一次診斷，看看卡在哪裡。
                </p>
              )}
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  aria-label={`練習${s.name}`}
                  disabled={props.starting}
                  onClick={() => props.onStart(s.key, "practice", chosenMinutes, s)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-xl py-2.5 font-bold text-white disabled:opacity-50"
                  style={{ backgroundColor: s.color }}
                >
                  <Play size={16} /> 練習
                </button>
                {s.attempts === 0 && (
                  <button
                    type="button"
                    aria-label={`診斷${s.name}`}
                    disabled={props.starting}
                    onClick={() => props.onStart(s.key, "diagnostic", 20, s)}
                    className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-[var(--border)] py-2.5 font-bold disabled:opacity-50"
                  >
                    <Sparkles size={16} /> 診斷
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Week rhythm */}
      <section aria-label="本週節奏" className="mt-6">
        <h2 className="text-lg font-black">本週節奏</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          一、三、五有補習，那些天只做輕量複習就好，不用硬撐。
        </p>
        <ul className="mt-3 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          {d.weekPlan.map((w) => {
            const info = d.subjects.find((s) => s.key === w.focus);
            const isToday = w.weekday === d.weekday;
            return (
              <li
                key={w.day}
                className={`flex items-center gap-3 px-4 py-3 ${isToday ? "bg-[var(--surface-alt)]" : ""}`}
              >
                <span className={`w-10 shrink-0 font-bold ${isToday ? "" : "text-[var(--dim)]"}`}>
                  {w.day}
                </span>
                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-xs font-bold"
                  style={{
                    backgroundColor: info?.soft ?? "var(--surface-alt)",
                    color: info?.color ?? "var(--dim)",
                  }}
                >
                  {info?.name ?? ""}
                  {w.mode === "light" ? "・輕量" : w.mode === "rest" ? "・休息" : ""}
                </span>
                <span className="flex-1 text-sm text-[var(--dim)]">{w.note}</span>
                {isToday && <span className="text-xs font-black text-[var(--accent-ink)]">今天</span>}
              </li>
            );
          })}
        </ul>
      </section>

      {d.recentSessions.length > 0 && (
        <section aria-label="最近上課紀錄" className="mt-6 pb-2">
          <h2 className="text-lg font-black">最近上課</h2>
          <ul className="mt-3 space-y-2">
            {d.recentSessions.map((s) => {
              const info = d.subjects.find((x) => x.key === s.subject);
              return (
                <li
                  key={s.id}
                  className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
                >
                  <BookOpen size={18} style={{ color: info?.color }} />
                  <span className="font-bold">{s.subject === "mixed" ? "跨科錯題" : info?.name ?? s.subject}</span>
                  <span className="text-sm text-[var(--dim)]">{MODE_NAME[s.mode] ?? s.mode}</span>
                  <span className="tnum ml-auto text-sm text-[var(--dim)]">
                    {s.dateKey.slice(5)}・{s.correctCount}/{s.totalQuestions} 題對
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

// ── Lesson player: one question per screen, tap to answer ──────────────────

function LessonPlayer(props: {
  lesson: Lesson;
  setLesson: (l: Lesson | null) => void;
  onFinish: (focus: FocusMetrics) => void;
  finishing: boolean;
}) {
  const { lesson, setLesson } = props;
  const currentQKey = lesson.questions[lesson.index]?.key ?? "";
  const focus = useFocusGuard(currentQKey);
  const elapsed = focus.elapsedSeconds;
  const [answerError, setAnswerError] = useState<string | null>(null);
  const finishingRef = useRef(false);

  const remaining = lesson.timed
    ? Math.max(0, lesson.timeLimitSeconds - elapsed)
    : null;

  // Timed practice: when the clock runs out, the lesson ends by itself and
  // the KPI summary is shown — no fixed question count anywhere.
  useEffect(() => {
    if (lesson.timed && remaining === 0 && !finishingRef.current) {
      finishingRef.current = true;
      props.onFinish(focus.getMetrics());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.timed, remaining]);

  const moreMut = useMutation({
    mutationFn: async () => {
      const res = await api.fetchMoreQuestions({
        sessionId: lesson.sessionId,
        subject: lesson.subjectKey as "math",
        servedKeys: lesson.questions.map((x) => x.key),
      });
      return res.questions;
    },
    onSuccess: (newOnes) => {
      if (newOnes.length === 0) {
        props.onFinish(focus.getMetrics());
        return;
      }
      setLesson({
        ...lesson,
        questions: [...lesson.questions, ...newOnes],
        index: lesson.index + 1,
        chosen: null,
        feedback: null,
      });
    },
    onError: (e) =>
      setAnswerError(e instanceof Error ? e.message : "出題失敗，請再按一次下一題。"),
  });

  // Error-reason tagging: after a wrong answer the student taps why it
  // went wrong; the tag lands on the mistake-book row so the classified
  // mistake book can filter by reason later.
  const [tagState, setTagState] = useState<{ key: string; reason: MistakeReason } | null>(null);
  const tagMut = useMutation({
    mutationFn: async (args: { questionKey: string; reason: MistakeReason }) =>
      api.tagMistakeReason({ questionKey: args.questionKey, reason: args.reason }),
    onSuccess: (_res, args) => setTagState({ key: args.questionKey, reason: args.reason }),
  });

  const answerMut = useMutation({
    mutationFn: async (chosen: number) => {
      const q = lesson.questions[lesson.index];
      if (!q) throw new Error("題目讀取失敗");
      const res = await api.submitAnswer({
        sessionId: lesson.sessionId,
        questionKey: q.key,
        chosenIndex: chosen,
        spentSeconds: focus.getMetrics().spentByKey[q.key] ?? 0,
      });
      return { res, chosen };
    },
    onSuccess: ({ res, chosen }) => {
      setAnswerError(null);
      setLesson({
        ...lesson,
        chosen,
        feedback: res,
        correctSoFar: lesson.correctSoFar + (res.isCorrect ? 1 : 0),
      });
    },
    onError: (e) =>
      setAnswerError(e instanceof Error ? e.message : "送出答案失敗，請再點一次。"),
  });

  const q = lesson.questions[lesson.index];
  if (!q) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p>這堂課沒有題目。</p>
        <button
          type="button"
          aria-label="回到教室"
          onClick={() => setLesson(null)}
          className="mt-4 rounded-xl bg-[#1e2a3a] px-5 py-3 font-bold text-white"
        >
          回到教室
        </button>
      </div>
    );
  }

  const isLast = lesson.index === lesson.questions.length - 1;
  const answeredCount = lesson.index + (lesson.feedback ? 1 : 0);
  const liveAccuracy = answeredCount > 0 ? Math.round((lesson.correctSoFar / answeredCount) * 100) : 0;
  const liveAvgSeconds = answeredCount > 0 ? Math.round(elapsed / answeredCount) : 0;
  const progress = lesson.timed
    ? Math.min(100, (elapsed / Math.max(1, lesson.timeLimitSeconds)) * 100)
    : (answeredCount / lesson.questions.length) * 100;
  const timeUrgent = remaining != null && remaining <= 60;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-3xl px-4 pb-10 pt-4">
        {/* Lesson header */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label="結束這堂課"
            onClick={() => props.onFinish(focus.getMetrics())}
            disabled={props.finishing}
            className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold disabled:opacity-50"
          >
            <ArrowLeft size={16} /> 結束
          </button>
          <span
            className="rounded-full px-3 py-1 text-sm font-bold"
            style={{ backgroundColor: lesson.soft, color: lesson.color }}
          >
            {lesson.subjectName}・{MODE_NAME[lesson.mode] ?? lesson.mode}
          </span>
          <button
            type="button"
            aria-label={focus.isFullscreen ? "退出全螢幕" : "進入全螢幕專注模式"}
            onClick={() => void focus.toggleFullscreen()}
            title="切換全螢幕專注模式"
            className="ml-auto flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--dim)]"
          >
            {focus.isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span className="hidden sm:inline">{focus.isFullscreen ? "退出專注" : "專注全螢幕"}</span>
          </button>
          {lesson.timed ? (
            <span className={`tnum flex items-center gap-1 rounded-full px-3 py-1 text-sm font-black ${timeUrgent ? "bg-[var(--bad)] text-white" : ""}`} style={timeUrgent ? undefined : { backgroundColor: lesson.soft, color: lesson.color }}>
              <Timer size={15} /> 剩 {fmtClock(remaining ?? 0)}
            </span>
          ) : (
            <span className="tnum flex items-center gap-1 text-sm font-medium text-[var(--dim)]">
              <Clock size={15} /> {fmtClock(elapsed)}
            </span>
          )}
        </div>
        {focus.idlePaused && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--accent)] bg-[var(--surface)] px-4 py-3 text-sm">
            <span><strong>已暫停計時：</strong>偵測到暫時休息或離開，這段時間不算入答題速度喔。</span>
            <button type="button" onClick={focus.resumeFromIdle} className="rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-black text-[#1e2a3a]">
              繼續計時
            </button>
          </div>
        )}

        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--surface-alt)]"
          role="progressbar"
          aria-label="課程進度"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${progress}%`, backgroundColor: lesson.color }}
          />
        </div>
        <p className="tnum mt-2 text-sm text-[var(--dim)]">
          {lesson.timed ? (
            <>第 {lesson.index + 1} 題・不限題數，時間到自動下課・{q.chapter}</>
          ) : (
            <>第 {lesson.index + 1} / {lesson.questions.length} 題・{q.chapter}</>
          )}
        </p>
        {answeredCount > 0 && (
          <div className="tnum mt-2 flex flex-wrap gap-1.5 text-xs font-bold" aria-label="即時 KPI">
            <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-2.5 py-1">已答 {answeredCount} 題</span>
            <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-2.5 py-1">答對 {lesson.correctSoFar} 題</span>
            <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-2.5 py-1">正確率 {liveAccuracy}%</span>
            <span className="rounded-full bg-[var(--surface)] border border-[var(--border)] px-2.5 py-1">平均每題 {liveAvgSeconds} 秒</span>
          </div>
        )}
        {lesson.timed && remaining != null && remaining <= 300 && remaining > 0 && (
          <p className="mt-2 text-sm font-bold text-[var(--bad)]">剩最後 {Math.ceil(remaining / 60)} 分鐘，把會的先寫完！</p>
        )}

        {/* Question */}
        <article key={q.key} className="pop-in mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          {q.passage && (
            <p className="mb-4 rounded-xl bg-[var(--surface-alt)] p-4 text-[17px] leading-relaxed">
              <PassageText text={q.passage} />
            </p>
          )}
          <ClozeBlankNote blankIndex={q.blankIndex} />
          <h1 className="text-xl font-bold leading-relaxed"><StemText text={q.stem} highlightBlank={q.blankIndex} /></h1>

          <div className="mt-5 space-y-3">
            {q.options.map((opt, i) => {
              const fb = lesson.feedback;
              let cls =
                "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]";
              if (fb) {
                if (i === fb.correctIndex)
                  cls = "border-[var(--good)] bg-[var(--good-soft)] text-[var(--text)]";
                else if (i === lesson.chosen)
                  cls = "border-[var(--bad)] bg-[var(--bad-soft)] text-[var(--text)]";
                else cls = "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]";
              }
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`選項 ${"ABCD"[i]}：${opt}`}
                  disabled={fb != null || answerMut.isPending}
                  onClick={() => answerMut.mutate(i)}
                  className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left text-lg font-medium disabled:cursor-default ${cls}`}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base font-black"
                    style={{
                      backgroundColor: lesson.soft,
                      color: lesson.color,
                    }}
                  >
                    {"ABCD"[i]}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {fb && i === fb.correctIndex && (
                    <Check size={22} className="shrink-0 text-[var(--good)]" />
                  )}
                  {fb && i === lesson.chosen && i !== fb.correctIndex && (
                    <X size={22} className="shrink-0 text-[var(--bad)]" />
                  )}
                </button>
              );
            })}
          </div>

          {answerError && (
            <p className="mt-3 text-sm text-[var(--bad)]">{answerError}</p>
          )}

          {lesson.feedback && (
            <div
              className={`mt-5 rounded-2xl p-4 ${
                lesson.feedback.isCorrect ? "bg-[var(--good-soft)]" : "bg-[var(--bad-soft)]"
              }`}
              role="status"
            >
              <p
                className={`text-lg font-black ${
                  lesson.feedback.isCorrect ? "text-[var(--good)]" : "text-[var(--bad)]"
                }`}
              >
                {lesson.feedback.isCorrect
                  ? "答對了，很好！"
                  : "沒關係，這題已經收進錯題本，明天會再練一次。"}
              </p>
              {lesson.feedback.solution ? (
                <SolutionSteps solution={lesson.feedback.solution} />
              ) : (
                <p className="mt-2 text-[16px] leading-relaxed">
                  <span className="font-bold">解析：</span>
                  {lesson.feedback.explanation}
                </p>
              )}
              <AnnotationBlock annotations={lesson.feedback.annotations} />
              {!lesson.feedback.isCorrect && (
                <div className="mt-3">
                  <p className="text-sm font-bold">這題為什麼錯？幫自己標一下，錯題本會照原因分類：</p>
                  <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="標記錯誤原因">
                    {MISTAKE_REASONS.filter((r) => r.code !== "untagged").map((r) => {
                      const active = tagState?.key === q.key && tagState.reason === r.code;
                      return (
                        <button
                          key={r.code}
                          type="button"
                          aria-label={`標記錯誤原因：${r.label}`}
                          aria-pressed={active}
                          disabled={tagMut.isPending}
                          onClick={() => tagMut.mutate({ questionKey: q.key, reason: r.code })}
                          className={`rounded-full border px-3 py-1.5 text-sm font-bold disabled:opacity-50 ${active ? "border-[#1e2a3a] bg-[#1e2a3a] text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}
                        >
                          {r.label}
                        </button>
                      );
                    })}
                  </div>
                  {tagState?.key === q.key && (
                    <p className="mt-1.5 text-xs font-bold text-[var(--good)]">已標記：{REASON_LABEL[tagState.reason]}（在錯題本可以再改）</p>
                  )}
                </div>
              )}
              <button
                type="button"
                aria-label={isLast && !lesson.timed ? "看這堂課的結果" : "下一題"}
                disabled={props.finishing || moreMut.isPending}
                onClick={() => {
                  if (lesson.timed && remaining === 0) {
                    props.onFinish();
                  } else if (isLast && lesson.timed) {
                    // Bank finished but time remains — pull the next batch
                    // and keep going until the clock runs out.
                    moreMut.mutate();
                  } else if (isLast) {
                    props.onFinish();
                  } else {
                    setLesson({
                      ...lesson,
                      index: lesson.index + 1,
                      chosen: null,
                      feedback: null,
                    });
                  }
                }}
                className="mt-4 w-full rounded-xl bg-[#1e2a3a] py-3.5 text-lg font-black text-white disabled:opacity-50"
              >
                {props.finishing
                  ? "結算中…"
                  : moreMut.isPending
                    ? "出題中…"
                    : isLast && !lesson.timed
                      ? "看結果"
                      : "下一題"}
              </button>
            </div>
          )}
        </article>
      </main>
    </div>
  );
}

// ── Summary ────────────────────────────────────────────────────────────────

function SummaryScreen(props: { summary: Summary; onHome: () => void; onMistakes?: () => void; onContinue?: () => void; continuing?: boolean }) {
  const s = props.summary;
  const isReview = s.mode === "review";
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-3xl px-4 pb-10 pt-10">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
          <Trophy size={44} className="mx-auto text-[var(--accent)]" />
          <h1 className="mt-3 text-2xl font-black">
            {s.subjectName}・{MODE_NAME[s.mode] ?? s.mode}完成！
          </h1>
          <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
            <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3">
              <p className="tnum whitespace-nowrap text-xl font-black sm:text-[26px]">
                {s.correctCount}
                <span className="text-sm text-[var(--dim)] sm:text-lg">/{s.totalQuestions}</span>
              </p>
              <p className="mt-0.5 text-xs text-[var(--dim)]">答對題數</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3">
              <p className="tnum whitespace-nowrap text-xl font-black sm:text-[26px]">{s.accuracy}%</p>
              <p className="mt-0.5 text-xs text-[var(--dim)]">正確率</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3">
              <p className="tnum flex items-center justify-center gap-1 whitespace-nowrap text-xl font-black sm:text-[26px]">
                <Flame size={20} className="shrink-0 text-[var(--accent)]" />
                {s.streak}
              </p>
              <p className="mt-0.5 text-xs text-[var(--dim)]">連續上課天</p>
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2 sm:mt-3 sm:gap-3" aria-label="本堂課 KPI">
            <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3">
              <p className="tnum whitespace-nowrap text-lg font-black sm:text-[22px]">{s.avgSecondsPerQuestion}<span className="text-xs text-[var(--dim)] sm:text-sm"> 秒</span></p>
              <p className="mt-0.5 text-xs text-[var(--dim)]">平均每題用時</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3">
              <p className="tnum whitespace-nowrap text-lg font-black sm:text-[22px]">{s.questionsPer10Min}<span className="text-xs text-[var(--dim)] sm:text-sm"> 題</span></p>
              <p className="mt-0.5 text-xs text-[var(--dim)]">每 10 分鐘題數</p>
            </div>
            <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3">
              <p className="tnum whitespace-nowrap text-lg font-black sm:text-[22px]">{Math.max(1, Math.round(s.elapsedSeconds / 60))}<span className="text-xs text-[var(--dim)] sm:text-sm">/{s.plannedMinutes} 分</span></p>
              <p className="mt-0.5 text-xs text-[var(--dim)]">實際 / 計畫時間</p>
            </div>
          </div>
          <p className="tnum mt-3 rounded-xl bg-[var(--surface-alt)] px-3 py-2 text-xs text-[var(--dim)]">
            <strong>專心度 {s.focusScore}%：</strong>離開畫面 {s.blurCount} 次（共 {s.blurSeconds} 秒）・自動暫停 {s.idlePauseCount} 次
          </p>
          <p className="mt-4 text-sm text-[var(--dim)]">
            {isReview
              ? `這輪錯題重練共複習了 ${s.totalQuestions} 題，用時 ${Math.max(1, Math.round(s.elapsedSeconds / 60))} 分鐘。`
              : `這堂課 ${Math.max(1, Math.round(s.elapsedSeconds / 60))} 分鐘內共做了 ${s.totalQuestions} 題（不限題數，時間到才下課）。`}
            {s.accuracy >= 80
              ? "正確率和速度都很好，保持這個節奏。"
              : s.accuracy >= 50
                ? "錯的題都進錯題本了，明天重練就會更熟；速度再慢慢拉上來。"
                : "今天的題比較難沒關係，先把解析看懂，錯題明天再戰，速度之後再練。"}
          </p>
          {isReview && props.onMistakes && (
            <button
              type="button"
              aria-label="回到錯題本"
              onClick={props.onMistakes}
              className="mt-6 w-full rounded-2xl bg-[#1e2a3a] py-4 text-lg font-black text-white"
            >
              回錯題本
            </button>
          )}
          {props.onContinue && (
            <button type="button" aria-label="再上同樣長度的一堂" disabled={props.continuing} onClick={props.onContinue} className={`${isReview && props.onMistakes ? "mt-3" : "mt-6"} w-full rounded-2xl bg-[#1e2a3a] py-4 text-lg font-black text-white disabled:opacity-50`}>
              {props.continuing ? "準備中…" : `再上一堂（${s.plannedMinutes} 分鐘・不限題數）`}
            </button>
          )}
          <button
            type="button"
            aria-label="回到教室首頁"
            onClick={props.onHome}
            className="mt-3 w-full rounded-2xl bg-[var(--accent)] py-4 text-xl font-black text-[#1e2a3a]"
          >
            回到教室
          </button>
          <p className="mt-3 text-xs text-[var(--dim)]">想看長期累積的題數、速度和各科進步，去下方「學習成效」頁，KPI 和趨勢都整理好了。</p>
        </div>
      </main>
    </div>
  );
}

// ── Mock exam: setup ─────────────────────────────────────────────────────
function MockSetupView(props: { subjects: SubjectInfo[]; starting: boolean; startError: string | null; onStart: (subject: string) => void; onBack: () => void; onOpenResources: () => void }) {
  const info = useQuery({ queryKey: ["mockInfo"], queryFn: () => api.getMockInfo({}) });
  const [subject, setSubject] = useState<string>("math");
  const [showRules, setShowRules] = useState(false);
  const data: MockInfo | undefined = info.data;
  const subjectInfo = props.subjects.find((s) => s.key === subject);
  return (
    <div className="pt-4">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="回到教室首頁" onClick={props.onBack} className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold"><ArrowLeft size={16} /> 教室</button>
        <h1 className="text-xl font-black">模擬考區</h1>
        <span className="ml-auto flex items-center gap-1 text-sm text-[var(--dim)]"><Timer size={15} /> 單科・50 分鐘</span>
      </div>

      <section aria-label="選擇科目開始模擬考" className="mt-4 rounded-2xl border-2 border-[#1e2a3a] bg-[var(--surface)] p-5">
        <p className="font-black">選一科，馬上開考</p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">全部單科、統一限時 <strong className="text-[var(--text)]">50 分鐘</strong>：選完不能馬上看答案、可以跳題和標記，時間到自動交卷，交卷後才統一看分數、配速分析和每題解析，錯題一樣會進錯題本。</p>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="選擇模擬考科目">
          {props.subjects.map((s) => (
            <button key={s.key} type="button" aria-label={`選擇${s.name}`} aria-pressed={subject === s.key} onClick={() => setSubject(s.key)} className="rounded-full px-5 py-2.5 font-bold text-white" style={{ backgroundColor: subject === s.key ? s.color : "#9a958a" }}>{s.name}</button>
          ))}
        </div>
        {subject === "math" && (
          <p className="mt-3 rounded-xl bg-[var(--surface-alt)] px-3.5 py-2.5 text-sm leading-relaxed">數學模考題本：專用題本的<strong>填空題＋5 組情境連環題組</strong>（每組 3 小題，共用一個情境）共 30 題，再從網路題庫抽 <strong>10 題填空</strong>，合計 40 題。填空題要動手算，這才是正式考試的感覺。</p>
        )}
        <button type="button" aria-label="開始模擬考" disabled={props.starting} onClick={() => props.onStart(subject)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] py-4 text-xl font-black text-[#1e2a3a] disabled:opacity-50">
          <Timer size={22} /> {props.starting ? "準備試卷中…" : `開始${subjectInfo?.name ?? ""}模擬考（50 分鐘）`}
        </button>
        {props.startError && <p className="mt-2 text-center text-sm text-[var(--bad)]">{props.startError}</p>}
        <p className="mt-2 text-center text-xs text-[var(--dim)]">開始後請一次寫完，中途離開不會暫停計時 — 這就是正式考試的感覺。</p>
      </section>

      <section aria-label="正式會考時間參考" className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
        <h2 className="font-black">正式會考怎麼考？先心裡有底</h2>
        <ul className="mt-3 space-y-2">
          {(data?.realTiming ?? []).map((r) => (
            <li key={r.subject} className="flex items-center gap-3 text-sm">
              <span className="w-10 font-bold">{r.subjectName}</span>
              <span className="tnum rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-xs font-bold">{r.minutes} 分鐘</span>
              <span className="text-[var(--dim)]">{r.questions}</span>
              <span className="ml-auto hidden text-xs text-[var(--dim)] sm:block">{r.note}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-[var(--dim)]">上面是正式會考的時間（給你參考配速）；這間教室的模擬考統一 50 分鐘，先把「在時間內寫完、會的先拿下」練起來。數學模考共 40 題：專用題本的填空題加情境連環題組 30 題，再加網路題庫的填空題 10 題；正式數學還有非選 2 題（占加權分數 15%），這裡沒辦法模擬，所以交卷後數學的推估等級會給一個區間。</p>
        <p className="mt-2 text-xs text-[var(--dim)]">想寫一整份真正的歷屆考卷？到<button type="button" aria-label="從模擬考區開啟題庫來源" onClick={props.onOpenResources} className="mx-1 font-bold text-[var(--accent-ink)] underline">題庫來源</button>開心測中心歷屆試題（102–115 年，含答案與各題通過率）。</p>
      </section>

      {data && (
        <section aria-label="會考規則與評分標準" className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="flex items-center gap-2">
            <h2 className="font-black">會考規則與評分標準（A++／A+／A／B 是怎麼來的）</h2>
            <button type="button" aria-label={showRules ? "收起評分標準" : "展開評分標準"} aria-expanded={showRules} onClick={() => setShowRules(!showRules)} className="ml-auto shrink-0 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-bold">{showRules ? "收起" : "展開"}</button>
          </div>
          {showRules && (
            <div className="mt-3">
              <p className="tnum font-bold">{data.rules.examDates}</p>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {data.rules.schedule.map((d) => (
                  <div key={d.day} className="rounded-xl bg-[var(--surface-alt)] p-3">
                    <p className="text-sm font-black">{d.day}</p>
                    <ul className="mt-1.5 space-y-1">
                      {d.sessions.map((s) => (
                        <li key={s.label} className="tnum flex items-baseline gap-2 text-sm"><span className="text-[var(--dim)]">{s.time}</span><span className="font-bold">{s.label}</span><span className="ml-auto text-[var(--dim)]">{s.minutes} 分鐘</span></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">{data.rules.scheduleNote}</p>

              <h3 className="mt-4 font-black">成績怎麼算</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                {data.rules.scoringNotes.map((n) => <li key={n.slice(0, 12)}>{n}</li>)}
              </ul>

              <h3 className="mt-4 font-black">115 年各等級對照表（模考推估就用這張）</h3>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {data.rules.gradeTables.map((t) => (
                  <div key={t.title} className="rounded-xl border border-[var(--border)] p-3">
                    <p className="text-sm font-black">{t.title}</p>
                    <ul className="mt-1.5 space-y-1">
                      {t.rows.map((row) => (
                        <li key={row.grade} className="tnum flex items-baseline gap-2 text-sm"><span className="w-9 shrink-0 font-black">{row.grade}</span><span className="text-[var(--dim)]">{row.range}</span></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">{data.rules.estimateNote}</p>

              <h3 className="mt-4 font-black">跟「學測」不一樣，別搞混</h3>
              <div className="mt-2 overflow-hidden rounded-xl border border-[var(--border)]">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-[var(--surface-alt)]"><th className="px-3 py-2 font-black">項目</th><th className="px-3 py-2 font-black">會考（國三考這個）</th><th className="px-3 py-2 font-black">學測（高中升大學）</th></tr>
                  </thead>
                  <tbody>
                    {data.rules.gsatContrast.map((c) => (
                      <tr key={c.item} className="border-t border-[var(--border)]"><td className="px-3 py-2 font-bold">{c.item}</td><td className="px-3 py-2">{c.cap}</td><td className="px-3 py-2 text-[var(--dim)]">{c.gsat}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">{data.rules.gsatNote}</p>
              <p className="mt-3 text-xs text-[var(--dim)]">資料來源：
                {data.rules.sources.map((s, i) => (
                  <span key={s.url}>{i > 0 && "、"}<a href={s.url} target="_blank" rel="noreferrer" aria-label={`開啟${s.label}（外部網站）`} className="font-bold text-[var(--accent-ink)] underline">{s.label}</a></span>
                ))}
              </p>
            </div>
          )}
        </section>
      )}

      {data && data.history.length > 0 && (
        <section aria-label="模擬考紀錄" className="mt-5">
          <h2 className="text-lg font-black">模擬考紀錄（共 {data.totalMocks} 次・最佳 {data.bestAccuracy}%）</h2>
          <ul className="mt-3 space-y-2">
            {data.history.map((h) => (
              <li key={h.id} className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                <span className="font-bold">{h.title}</span>
                {h.gradeEstimate && <span className="tnum shrink-0 rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 text-xs font-black" aria-label={`推估等級 ${h.gradeEstimate}`}>推估 {h.gradeEstimate}</span>}
                <span className="tnum ml-auto text-sm text-[var(--dim)]">{h.dateKey.slice(5)}・{h.correctCount}/{h.totalQuestions}・{h.accuracy}%・{Math.round(h.elapsedSeconds / 60)} 分{h.overtime ? "（超時）" : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// ── Mock exam: timed player ──────────────────────────────────────────────
function MockPlayer(props: { session: MockSession; setSession: (s: MockSession) => void; onSubmit: (focus: FocusMetrics) => void; submitting: boolean; onAbort: () => void }) {
  const { session, setSession } = props;
  const currentQKey = session.questions[session.index]?.key ?? "";
  const focus = useFocusGuard(currentQKey);
  const remaining = Math.max(0, session.timeLimitSeconds - focus.elapsedSeconds);
  const [showNav, setShowNav] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const submittedRef = useRef(false);
  useEffect(() => {
    if (remaining <= 0 && !submittedRef.current) {
      submittedRef.current = true;
      props.onSubmit(focus.getMetrics());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);
  const q = session.questions[session.index];
  if (!q) return null;
  const isAnswered = (qq: MockQuestion) => qq.kind === "fill" ? (session.fillAnswers[qq.key] ?? "").trim() !== "" : session.answers[qq.key] != null;
  const answeredCount = session.questions.filter(isAnswered).length;
  const isUrgent = remaining <= 300;
  const chosen = session.answers[q.key];
  const currentAnswered = isAnswered(q);
  const openSubmitConfirm = () => {
    setConfirmSubmit(true);
    setTimeout(() => {
      document.getElementById("mock-confirm-submit")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-3xl px-4 pb-10 pt-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#1e2a3a] px-3 py-1 text-sm font-bold text-white">{session.title}</span>
          <button
            type="button"
            aria-label={focus.isFullscreen ? "退出全螢幕" : "進入全螢幕專注模式"}
            onClick={() => void focus.toggleFullscreen()}
            className="ml-auto flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-bold text-[var(--dim)]"
          >
            {focus.isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span className="hidden sm:inline">{focus.isFullscreen ? "退出專注" : "專注全螢幕"}</span>
          </button>
          <span className={`tnum flex items-center gap-1 rounded-full px-3 py-1.5 font-black ${isUrgent ? "bg-[var(--bad)] text-white" : "bg-[var(--surface)] border border-[var(--border)]"}`}><Timer size={16} /> {fmtClock(remaining)} {isUrgent && "快沒時間了"}</span>
          <button type="button" aria-label="提前交卷" onClick={openSubmitConfirm} className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-sm font-black text-[#1e2a3a]">交卷</button>
        </div>
        {focus.idlePaused && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--accent)] bg-[var(--surface)] px-4 py-3 text-sm">
            <span><strong>模擬考暫停計時：</strong>偵測到暫時離開或休息，點一下繼續作答。</span>
            <button type="button" onClick={focus.resumeFromIdle} className="rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-black text-[#1e2a3a]">
              繼續考試
            </button>
          </div>
        )}
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-alt)]" role="progressbar" aria-label="模擬考進度" aria-valuenow={Math.round((answeredCount / session.questions.length) * 100)} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-[#1e2a3a]" style={{ width: `${(answeredCount / session.questions.length) * 100}%` }} />
        </div>
        <p className="tnum mt-2 text-sm text-[var(--dim)]">第 {session.index + 1} / {session.questions.length} 題・已答 {answeredCount} 題・未答 {session.questions.length - answeredCount} 題 {!currentAnswered && "・這題還沒答"}</p>

        <article className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          {q.passage && <p className="mb-4 whitespace-pre-line rounded-xl bg-[var(--surface-alt)] p-4 text-[17px] leading-relaxed"><PassageText text={q.passage} /></p>}
          <p className="text-xs font-bold text-[var(--dim)]">{q.chapter}{q.kind === "fill" ? "・填空題" : ""}</p>
          <div className="mt-2"><ClozeBlankNote blankIndex={q.blankIndex} /></div>
          <h1 className="mt-1 text-xl font-bold leading-relaxed"><StemText text={q.stem} highlightBlank={q.blankIndex} /></h1>
          {q.kind === "fill" ? (
            <div className="mt-5">
              <label htmlFor={`fill-${q.key}`} className="text-sm font-bold text-[var(--dim)]">你的答案（自己算出來再填，不要猜）</label>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id={`fill-${q.key}`}
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  aria-label="填空答案"
                  value={session.fillAnswers[q.key] ?? ""}
                  onChange={(e) => setSession({ ...session, fillAnswers: { ...session.fillAnswers, [q.key]: e.target.value } })}
                  placeholder="把算出來的答案填在這裡"
                  className="tnum min-w-0 flex-1 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 py-4 text-lg font-bold focus:border-[#1e2a3a] focus:outline-none"
                />
                {q.unit ? <span className="shrink-0 text-lg font-bold text-[var(--dim)]">{q.unit}</span> : null}
              </div>
              <p className="mt-2 text-xs text-[var(--dim)]">分數請寫最簡分數（例如 3/4）；有小數點的答案照題目要求填。</p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {q.options.map((opt, i) => (
                <button key={i} type="button" aria-label={`選項 ${"ABCD"[i]}：${opt}`} aria-pressed={chosen === i} onClick={() => setSession({ ...session, answers: { ...session.answers, [q.key]: i } })} className={`flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left text-lg font-medium ${chosen === i ? "border-[#1e2a3a] bg-[var(--surface-alt)]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-base font-black">{"ABCD"[i]}</span><span className="flex-1">{opt}</span>{chosen === i && <Check size={20} />}
                </button>
              ))}
            </div>
          )}
          <div className="mt-4 flex gap-2">
            <button type="button" aria-label="標記這題稍後回來" aria-pressed={session.flagged.has(q.key)} onClick={() => { const f = new Set(session.flagged); if (f.has(q.key)) f.delete(q.key); else f.add(q.key); setSession({ ...session, flagged: f }); }} className={`flex items-center gap-1 rounded-xl border px-3 py-2.5 text-sm font-bold ${session.flagged.has(q.key) ? "border-[var(--accent)] bg-[#fef3c7]" : "border-[var(--border)]"}`}><Flag size={15} /> {session.flagged.has(q.key) ? "已標記" : "標記跳過"}</button>
            <button type="button" aria-label="清除這題答案" onClick={() => { const a = { ...session.answers }; delete a[q.key]; const f = { ...session.fillAnswers }; delete f[q.key]; setSession({ ...session, answers: a, fillAnswers: f }); }} className="rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm font-bold">清除答案</button>
            <button type="button" aria-label="看全部題目進度" onClick={() => setShowNav(!showNav)} className="ml-auto rounded-xl border border-[var(--border)] px-3 py-2.5 text-sm font-bold">{showNav ? "收起題目總覽" : "題目總覽"}</button>
          </div>
          {showNav && (
            <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8" role="group" aria-label="題目總覽">
              {session.questions.map((qq, idx) => (
                <button key={qq.key} type="button" aria-label={`跳到第 ${idx + 1} 題`} onClick={() => setSession({ ...session, index: idx })} className={`tnum relative rounded-lg border py-2 text-sm font-bold ${idx === session.index ? "border-[#1e2a3a] bg-[#1e2a3a] text-white" : isAnswered(qq) ? "border-[var(--good)] bg-[var(--good-soft)]" : "border-[var(--border)]"}`}>{idx + 1}{session.flagged.has(qq.key) && <span className="absolute right-0.5 top-0.5 h-2 w-2 rounded-full bg-[var(--accent)]" />}</button>
              ))}
            </div>
          )}
        </article>

        <div className="mt-4 flex gap-2">
          <button type="button" aria-label="上一題" disabled={session.index === 0} onClick={() => setSession({ ...session, index: session.index - 1 })} className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3.5 font-bold disabled:opacity-40">上一題</button>
          {session.index < session.questions.length - 1 ? (
            <button type="button" aria-label="下一題" onClick={() => setSession({ ...session, index: session.index + 1 })} className="flex-1 rounded-xl bg-[#1e2a3a] py-3.5 font-bold text-white">下一題</button>
          ) : (
            <button type="button" aria-label="準備交卷" onClick={openSubmitConfirm} className="flex-1 rounded-xl bg-[var(--accent)] py-3.5 font-black text-[#1e2a3a]">準備交卷</button>
          )}
        </div>
        {confirmSubmit && (
          <div id="mock-confirm-submit" className="mt-4 rounded-2xl border-2 border-[var(--accent)] bg-[var(--surface)] p-5" role="alertdialog" aria-label="確認交卷">
            <p className="font-black">確定要交卷嗎？</p>
            <p className="mt-1 text-sm text-[var(--dim)]">已答 {answeredCount} / {session.questions.length} 題{answeredCount < session.questions.length ? `，還有 ${session.questions.length - answeredCount} 題沒答，沒答算錯喔。` : "，全部都有作答。"}交卷後才能看到分數和解析。</p>
            <div className="mt-3 flex gap-2">
              <button type="button" aria-label="取消交卷繼續作答" onClick={() => setConfirmSubmit(false)} className="flex-1 rounded-xl border border-[var(--border)] py-3 font-bold">繼續作答</button>
              <button type="button" aria-label="確認交卷" disabled={props.submitting} onClick={() => props.onSubmit(focus.getMetrics())} className="flex-1 rounded-xl bg-[var(--bad)] py-3 font-black text-white disabled:opacity-50">{props.submitting ? "批改中…" : "確認交卷"}</button>
            </div>
          </div>
        )}
        <button type="button" aria-label="放棄這次模擬考" onClick={props.onAbort} className="mt-4 w-full py-2 text-sm text-[var(--dim)] underline">放棄這次模擬考（不計分）</button>
      </main>
    </div>
  );
}

function MockResultScreen(props: { result: MockResultData; onHome: () => void; onRetry: () => void }) {
  const r = props.result;
  const [showReview, setShowReview] = useState(false);
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <main className="mx-auto w-full max-w-3xl px-4 pb-10 pt-6">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="flex items-center gap-2 font-black"><Trophy size={22} className="text-[var(--accent)]" /> 模擬考交卷完成</p>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center sm:gap-3">
            <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3"><p className="tnum whitespace-nowrap text-xl font-black sm:text-[26px]">{r.correctCount}<span className="text-sm text-[var(--dim)] sm:text-lg">/{r.totalQuestions}</span></p><p className="text-xs text-[var(--dim)]">答對題數</p></div>
            <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3"><p className="tnum whitespace-nowrap text-xl font-black sm:text-[26px]">{r.accuracy}%</p><p className="text-xs text-[var(--dim)]">正確率</p></div>
            <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3"><p className="tnum whitespace-nowrap text-xl font-black sm:text-[26px]">{Math.floor(r.elapsedSeconds / 60)}:{String(r.elapsedSeconds % 60).padStart(2, "0")}</p><p className="text-xs text-[var(--dim)]">用時 / 限時 {r.timeLimitMinutes} 分</p></div>
          </div>
          {r.gradeEstimates.length > 0 && (
            <div className="mt-4 rounded-xl bg-[var(--surface-alt)] p-4">
              <p className="text-sm font-black">推估會考等級（照 115 年對照表）</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {r.gradeEstimates.map((g) => (
                  <span key={g.subject} className="tnum inline-flex items-baseline gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-1.5"><span className="text-sm font-bold">{g.subjectName}</span><span className="text-xl font-black">{g.grade}</span></span>
                ))}
              </div>
              <ul className="mt-2 space-y-1">
                {r.gradeEstimates.map((g) => (
                  <li key={g.subject} className="tnum text-xs leading-relaxed text-[var(--dim)]">{g.subjectName}：{g.detail}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">{r.gradeEstimateNote}</p>
            </div>
          )}
          <p className="mt-3 text-sm"><strong>配速分析：</strong>每題平均 {r.avgSecondsPerQuestion} 秒。{r.paceVerdict}</p>
          <p className="tnum mt-2 rounded-xl bg-[var(--surface-alt)] px-3 py-2 text-xs text-[var(--dim)]">
            <strong>專心度 {r.focusScore}%：</strong>離開畫面 {r.blurCount} 次（共 {r.blurSeconds} 秒）・自動暫停 {r.idlePauseCount} 次
          </p>
          {r.subjectBreakdown.length > 1 && (
            <div className="mt-4 space-y-2">
              {r.subjectBreakdown.map((b) => (
                <div key={b.subject} className="flex items-center gap-3 text-sm"><span className="w-10 font-bold">{b.subjectName}</span><div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--surface-alt)]"><div className="h-full bg-[#1e2a3a]" style={{ width: `${b.accuracy}%` }} /></div><span className="tnum text-[var(--dim)]">{b.correct}/{b.total}・{b.accuracy}%</span></div>
              ))}
            </div>
          )}
          <p className="mt-3 text-sm text-[var(--dim)]">錯的題已經自動收進錯題本，明天會到期重練。</p>
          <div className="mt-5 flex gap-2">
            <button type="button" aria-label="看每題解析" onClick={() => setShowReview(!showReview)} className="flex-1 rounded-xl bg-[#1e2a3a] py-3.5 font-bold text-white">{showReview ? "收起解析" : "看每題解析"}</button>
            <button type="button" aria-label="回到模擬考區" onClick={props.onHome} className="flex-1 rounded-xl bg-[var(--accent)] py-3.5 font-black text-[#1e2a3a]">回模擬考區</button>
          </div>
        </div>
        {showReview && (
          <ul className="mt-4 space-y-3">
            {r.review.map((rev, idx) => (
              <li key={rev.questionKey} className={`rounded-2xl border p-4 ${rev.isCorrect ? "border-[var(--border)] bg-[var(--surface)]" : "border-[var(--bad)] bg-[var(--bad-soft)]"}`}>
                <p className="text-xs font-bold text-[var(--dim)]">第 {idx + 1} 題・{rev.subjectName}・{rev.chapter}{rev.blankIndex != null ? `・本題考第 ${rev.blankIndex} 格` : ""}・{rev.isCorrect ? "✓ 答對" : rev.chosenIndex === -1 ? "✗ 未作答" : "✗ 答錯"}</p>
                {rev.passage && <p className="mt-2 whitespace-pre-line rounded-lg bg-[var(--surface-alt)] p-3 text-sm leading-relaxed"><PassageText text={rev.passage} /></p>}
                <p className="mt-2 font-bold leading-relaxed"><StemText text={rev.stem} highlightBlank={rev.blankIndex} /></p>
                {rev.kind === "fill" ? (
                  <p className="mt-2 text-sm">你的答案：<strong>{rev.fillAnswer.trim() ? rev.fillAnswer : "未作答"}</strong>／正確答案：<strong>{rev.correctAnswerText}</strong></p>
                ) : (
                  <p className="mt-2 text-sm">你的答案：<strong>{rev.chosenIndex === -1 ? "未作答" : `${"ABCD"[rev.chosenIndex]}. ${rev.options[rev.chosenIndex] ?? ""}`}</strong>／正確答案：<strong>{"ABCD"[rev.correctIndex]}. {rev.options[rev.correctIndex]}</strong></p>
                )}
                {rev.solution ? (
                  <SolutionSteps solution={rev.solution} />
                ) : (
                  <p className="mt-2 text-sm leading-relaxed"><span className="font-bold">解析：</span>{rev.explanation}</p>
                )}
                <AnnotationBlock annotations={rev.annotations} />
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

// ── External question banks / 題庫來源 ───────────────────────────────────

type Resources = ApiResponse<typeof api, "getResources">;

function ResourcesView(props: { onBack: () => void }) {
  const res = useQuery({ queryKey: ["resources"], queryFn: () => api.getResources({}) });
  const data: Resources | undefined = res.data;
  return (
    <div className="pt-4">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="回到教室首頁" onClick={props.onBack} className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold"><ArrowLeft size={16} /> 教室</button>
        <h1 className="text-xl font-black">題庫來源・外部大題庫</h1>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
        教室裡的題目練熟之後，這裡還有<strong className="text-[var(--text)]">幾千到十萬題</strong>免費題庫可以接著練，全部都是查證過的來源。建議用法：平常在教室練弱點章節，週末到心測中心下載一份歷屆考卷照正式時間寫，英文另外用酷英補聽力。
      </p>

      {data && (
        <section aria-label="教室內建題庫" className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <h2 className="font-black">教室內建題庫（免出門先練這個）</h2>
          <p className="tnum mt-1 text-sm text-[var(--dim)]">共 {data.bankTotal} 題：歷屆會考題、教室原創題，再加上網路搜集題庫 3,000 題，全部附解析，做過的題會自動往後排，不會一直重複。其中英文聽力 {data.pendingListening} 題的錄音還沒做好，錄好之前不會出題；數學填充題 {data.mockOnlyFillIn} 題只會在模擬考出現，所以現在實際能練到的是 {data.bankTotal - data.pendingListening} 題。</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {data.bankBySubject.map((s) => (
              <span key={s.subject} className="tnum rounded-full bg-[var(--surface-alt)] px-3 py-1 text-sm font-bold">{s.subjectName} {s.count} 題</span>
            ))}
          </div>
        </section>
      )}

      {res.isPending ? (
        <p className="py-14 text-center text-[var(--dim)]">整理題庫來源中…</p>
      ) : !data ? (
        <p className="py-14 text-center text-[var(--bad)]">題庫來源讀取失敗，請稍後再試。</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {data.resources.map((r) => (
            <li key={r.url} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-black">{r.name}</h2>
                <span className="rounded-full bg-[var(--good-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--good)]">{r.free}</span>
                <span className="tnum rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 text-xs font-bold">{r.scale}</span>
              </div>
              <p className="mt-1 text-sm text-[var(--dim)]">科目：{r.subjects}</p>
              <p className="mt-1.5 text-sm leading-relaxed">{r.note}</p>
              <a
                href={r.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`開啟${r.name}（外部網站）`}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#1e2a3a] px-4 py-2.5 text-sm font-bold text-white"
              >
                開啟題庫 <ChevronRight size={16} />
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs leading-relaxed text-[var(--dim)]">
        題數說明：均一的「10 萬題以上」是該站公布的數字；歷屆試題與衝刺 App 的題數是依年份與每卷題數估算；沒有公布總題數的平台就直接寫「題數未公布」，不亂報數字。
      </p>
    </div>
  );
}

// ── Shared audio player for the listening room ──────────────────────────
function useAudioPlayer() {
  // ONE persistent Audio element for the whole room, created lazily on the
  // first user tap. The previous version created a brand-new element on
  // every play() and paused/discarded the old one in the same tick: on the
  // second play, the fresh element's play() promise was rejected by the
  // browser (AbortError — the play request was interrupted by the pause /
  // element swap), the catch showed "瀏覽器擋下了播放" and nothing ever
  // played again. Reusing one element removes that race entirely:
  // replaying a clip is just pause → rewind → play on the same element.
  //
  // Round 5 (parent: "聽力怪怪的"): three more fixes on top of that.
  // 1) The clips themselves were mastered too quiet (mean −26…−30 dB);
  //    all clips are loudness-normalized to ≈ −17 dB mean / −1.9 dB peak.
  // 2) The player had no pause and no progress: pressing play mid-clip
  //    silently restarted from 0, and during load the student couldn't
  //    tell whether anything was playing. Now there is a play/pause
  //    toggle, a live progress bar with elapsed/total time, a separate
  //    restart button, and a speed switch that changes rate in place
  //    instead of restarting the clip.
  // 3) Pitch preservation is forced on, so 0.82× slow playback keeps the
  //    teacher's voice natural instead of deep and distorted in browsers
  //    that pitch-shift by default.
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const watchdogRef = useRef<number | null>(null);
  const tokenRef = useRef(0);
  const currentIdRef = useRef<string | null>(null);
  const rateRef = useRef(1);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState<{ t: number; d: number }>({ t: 0, d: 0 });
  const [audioError, setAudioError] = useState<string | null>(null);

  const clearWatchdog = () => {
    if (watchdogRef.current != null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  };

  const getElement = (): HTMLAudioElement => {
    if (audioRef.current) return audioRef.current;
    const a = new Audio();
    a.preload = "auto";
    const pitchy = a as HTMLAudioElement & { preservesPitch?: boolean; mozPreservesPitch?: boolean; webkitPreservesPitch?: boolean };
    pitchy.preservesPitch = true;
    pitchy.mozPreservesPitch = true;
    pitchy.webkitPreservesPitch = true;
    a.addEventListener("playing", () => {
      clearWatchdog();
      a.playbackRate = rateRef.current;
      setAudioError(null);
      setIsPlaying(true);
    });
    a.addEventListener("pause", () => setIsPlaying(false));
    a.addEventListener("ended", () => {
      clearWatchdog();
      setIsPlaying(false);
      setProgress((p) => ({ t: p.d, d: p.d }));
    });
    a.addEventListener("timeupdate", () => {
      setProgress({ t: a.currentTime || 0, d: Number.isFinite(a.duration) ? a.duration : 0 });
    });
    a.addEventListener("loadedmetadata", () => {
      setProgress({ t: a.currentTime || 0, d: Number.isFinite(a.duration) ? a.duration : 0 });
    });
    a.addEventListener("error", () => {
      clearWatchdog();
      setIsPlaying(false);
      const code = a.error?.code ?? 0;
      if (code === 2) setAudioError("音檔載入失敗（網路問題），請檢查連線後再按一次播放。");
      else if (code === 3) setAudioError("音檔格式有問題，請跟老師說一聲。");
      else if (code === 4) setAudioError("這個瀏覽器讀不到這個音檔，請改用 Chrome 再試，或跟老師說一聲。");
      else setAudioError("音檔載入失敗，請再按一次播放；如果一直失敗，請跟老師說一聲。");
    });
    audioRef.current = a;
    return a;
  };

  // Shared play() driver: watchdog + one automatic retry on the transient
  // AbortError/NotAllowedError that browsers throw when a play request is
  // interrupted by a rewind/pause of the previous playback.
  const startPlayback = (a: HTMLAudioElement, token: number) => {
    a.playbackRate = rateRef.current;
    setIsPlaying(true);
    clearWatchdog();
    watchdogRef.current = window.setTimeout(() => {
      if (tokenRef.current === token && a.paused) {
        setIsPlaying(false);
        setAudioError("音檔沒有順利播放出來，請確認裝置沒有靜音、音量有開，再按一次播放。");
      }
    }, 3500);
    const attempt = (isRetry: boolean) => {
      void a.play().then(() => {
        if (tokenRef.current === token) a.playbackRate = rateRef.current;
      }).catch((err: unknown) => {
        if (tokenRef.current !== token) return; // superseded by a newer play/stop
        const name = err instanceof DOMException ? err.name : "";
        if (!isRetry && (name === "AbortError" || name === "NotAllowedError" || name === "")) {
          window.setTimeout(() => {
            if (tokenRef.current === token) attempt(true);
          }, 120);
          return;
        }
        clearWatchdog();
        setIsPlaying(false);
        setAudioError("瀏覽器擋下了播放，請再按一次播放鍵。");
      });
    };
    attempt(false);
  };

  // Restart semantics: a different clip loads from 0; the same clip
  // rewinds to 0. Used by the explicit "從頭再聽一次" button.
  const play = (id: string, rate = 1) => {
    const url = AUDIO_URLS[id];
    if (!url) {
      setAudioError("這段音檔還沒準備好，請先看文字練習，或跟老師說一聲。");
      return;
    }
    setAudioError(null);
    const a = getElement();
    const token = ++tokenRef.current;
    rateRef.current = rate;
    if (currentIdRef.current !== id) {
      currentIdRef.current = id;
      setCurrentId(id);
      setProgress({ t: 0, d: 0 });
      a.src = url;
    } else if (a.readyState > 0) {
      try {
        a.currentTime = 0;
      } catch {
        // Seeking before metadata is ready can throw in some browsers;
        // an ended element restarts from 0 on play() anyway.
      }
    }
    startPlayback(a, token);
  };

  // Toggle semantics for the main play button: same clip playing → pause
  // (position kept); same clip paused mid-way → resume where it stopped;
  // ended or a different clip → start from the beginning via play().
  const toggle = (id: string, rate = 1) => {
    if (currentIdRef.current === id && audioRef.current) {
      const a = audioRef.current;
      if (!a.paused && !a.ended) {
        tokenRef.current += 1;
        clearWatchdog();
        a.pause();
        return;
      }
      if (a.paused && !a.ended && a.readyState > 0 && a.currentTime > 0) {
        setAudioError(null);
        rateRef.current = rate;
        const token = ++tokenRef.current;
        startPlayback(a, token);
        return;
      }
    }
    play(id, rate);
  };

  // Change speed without restarting: applies live to the current clip and
  // is remembered for the next play().
  const setRate = (rate: number) => {
    rateRef.current = rate;
    if (audioRef.current) audioRef.current.playbackRate = rate;
  };

  const stop = () => {
    tokenRef.current += 1; // invalidate any in-flight play attempt
    clearWatchdog();
    audioRef.current?.pause();
    currentIdRef.current = null;
    setCurrentId(null);
    setIsPlaying(false);
    setProgress({ t: 0, d: 0 });
  };

  useEffect(() => () => {
    tokenRef.current += 1;
    audioRef.current?.pause();
    if (watchdogRef.current != null) window.clearTimeout(watchdogRef.current);
  }, []);
  return { play, toggle, setRate, stop, currentId, isPlaying, progress, audioError };
}

// ── English listening room （英文聽力） ──────────────────────────────────
// V4 (2026-11-28): speaking was removed from the classroom ENTIRELY —
// no speaking tab, no demo prompts, no typed self-check. Speaking
// practice now happens outside the artifact: a parent guides the student
// through Muse / Gemini voice conversation. This room is listening
// only, and the bank grew from 8 to 48 items (the 40 new ones are real
// CAP-format 3-option items with pre-recorded MP3s).

function EnglishLabView(props: { onBack: () => void }) {
  const queryClient = useQueryClient();
  const audio = useAudioPlayer();
  const hub = useQuery({ queryKey: ["englishHub"], queryFn: () => api.getEnglishHub({}) });
  const data: EnglishHub | undefined = hub.data;
  // Listening state. getEnglishHub returns the items shuffled, and the
  // room starts on a random one — never the same first item twice.
  const [listenIdx, setListenIdx] = useState<number | null>(null);
  const [listenChosen, setListenChosen] = useState<number | null>(null);
  const [listenFb, setListenFb] = useState<{ isCorrect: boolean; correctIndex: number; explanation: string; transcript: string } | null>(null);
  const [played, setPlayed] = useState(false);
  const [listenRate, setListenRate] = useState(0.82);
  const [heardIds, setHeardIds] = useState<string[]>([]);
  const listenMut = useMutation({
    mutationFn: async (args: { itemId: string; chosen: number }) => api.submitListening({ itemId: args.itemId, chosenIndex: args.chosen }),
    onSuccess: (res) => { setListenFb(res); void queryClient.invalidateQueries({ queryKey: ["englishHub"] }); },
  });

  // ── Locked list + starting index (v3 playback-jump fix, kept) ──────
  // The starting index must never be computed in the render body:
  // pressing play re-renders constantly (isPlaying flips, progress
  // timeupdate fires several times a second), and an unlocked random
  // index made the item jump mid-playback. The first loaded list and
  // its random starting index are locked into state exactly once;
  // refetches (getEnglishHub reshuffles server-side per call) can never
  // swap the items under a fixed index. Only 隨機下一段 moves the index.
  const [locked, setLocked] = useState<EnglishHub["listening"] | null>(null);
  useEffect(() => {
    if (!data || locked) return;
    setLocked(data.listening);
    setListenIdx(data.listening.length ? Math.floor(Math.random() * data.listening.length) : 0);
  }, [data, locked]);

  if (hub.isPending || !locked) return <p className="py-16 text-center text-[var(--dim)]">英文聽力準備中…</p>;
  if (!data) return <p className="py-16 text-center text-[var(--bad)]">讀取失敗，請稍後再試。</p>;
  const curListenIdx = listenIdx ?? 0;
  const listenItem = locked[curListenIdx];

  const nextListening = () => {
    if (!listenItem) return;
    const heard = [...new Set([...heardIds, listenItem.id])];
    const unplayed = locked.map((it, i) => ({ it, i })).filter(({ it }) => !heard.includes(it.id));
    const pool = unplayed.length > 0 ? unplayed : locked.map((it, i) => ({ it, i })).filter(({ i }) => i !== curListenIdx);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? { i: curListenIdx };
    setHeardIds(unplayed.length > 0 ? heard : [listenItem.id]);
    setListenIdx(pick.i);
    setListenChosen(null);
    setListenFb(null);
    setPlayed(false);
    audio.stop();
  };

  return (
    <div className="pt-4">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="回到教室首頁" onClick={props.onBack} className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold"><ArrowLeft size={16} /> 教室</button>
        <h1 className="text-xl font-black">英文聽力</h1>
        <span className="tnum ml-auto text-sm text-[var(--dim)]">共 {data.stats.listeningTotal} 段</span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">這裡只練<strong className="text-[var(--text)]">聽力</strong>：48 段預錄音檔（新增的 40 段照正式會考格式，3 選 1），每次進來隨機抽題，不會每次都同一段。可以暫停、看播放進度、切換速度；如果沒聲音，先確認裝置沒靜音、音量有開。讀和寫併回教室的英文科；<strong className="text-[var(--text)]">口說已移出教室</strong>，由家長帶著用 Muse 或 Gemini 的語音對談練習。</p>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5"><p className="tnum text-lg font-black">{data.stats.listeningDone}</p>聽力練習次</div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5"><p className="tnum text-lg font-black">{data.stats.listeningDone ? `${data.stats.listeningAccuracy}%` : "—"}</p>聽力正確率</div>
      </div>

      {listenItem && (
        <section aria-label="聽力練習" className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="flex items-center gap-2"><span className="rounded-full bg-[#e6f4f2] px-2.5 py-0.5 text-xs font-bold text-[#0f766e]">{listenItem.level}</span><h2 className="font-black">{listenItem.title}</h2><span className="tnum ml-auto text-sm text-[var(--dim)]">隨機抽題・共 {locked.length} 段</span></div>
          <p className="mt-2 text-sm text-[var(--dim)]">先按播放聽完整段（可以聽兩次），不要先看文字。播放中可以按暫停，速度可以隨時切換、不會從頭重播。聽完再回答問題，答完才會顯示原文。</p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" aria-label={audio.currentId === listenItem.id && audio.isPlaying ? "暫停播放" : "播放聽力音檔"} onClick={(e) => { e.preventDefault(); e.stopPropagation(); audio.toggle(listenItem.id, listenRate); setPlayed(true); }} className="flex items-center gap-2 rounded-xl bg-[#0f766e] px-5 py-3.5 font-black text-white">{audio.currentId === listenItem.id && audio.isPlaying ? <><Pause size={19} /> 暫停</> : audio.currentId === listenItem.id && audio.progress.t > 0 && audio.progress.t < audio.progress.d ? <><Play size={19} /> 繼續播放</> : <><Volume2 size={19} /> 播放</>}</button>
            <div role="group" aria-label="播放速度" className="flex overflow-hidden rounded-xl border border-[var(--border)]">
              <button type="button" aria-label="慢速" aria-pressed={listenRate === 0.82} onClick={() => { setListenRate(0.82); audio.setRate(0.82); }} className={`px-4 py-3.5 text-sm font-bold ${listenRate === 0.82 ? "bg-[#e6f4f2] text-[#0f766e]" : ""}`}>慢速</button>
              <button type="button" aria-label="正常速度" aria-pressed={listenRate === 1} onClick={() => { setListenRate(1); audio.setRate(1); }} className={`px-4 py-3.5 text-sm font-bold ${listenRate === 1 ? "bg-[#e6f4f2] text-[#0f766e]" : ""}`}>正常速</button>
            </div>
            <button type="button" aria-label="從頭再聽一次" onClick={(e) => { e.preventDefault(); e.stopPropagation(); audio.play(listenItem.id, listenRate); setPlayed(true); }} className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3.5 font-bold"><RotateCcw size={16} /> 從頭再聽一次</button>
          </div>
          {audio.currentId === listenItem.id && audio.progress.d > 0 && (
            <div className="mt-3">
              <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-alt)]" role="progressbar" aria-label="播放進度" aria-valuemin={0} aria-valuemax={Math.round(audio.progress.d)} aria-valuenow={Math.round(audio.progress.t)}><div className="h-full bg-[#0f766e] transition-[width] duration-200" style={{ width: `${Math.min(100, (audio.progress.t / audio.progress.d) * 100)}%` }} /></div>
              <p className="tnum mt-1 text-xs text-[var(--dim)]">{fmtClock(Math.floor(audio.progress.t))} / {fmtClock(Math.floor(audio.progress.d))}・{audio.isPlaying ? "播放中" : "已暫停"}{listenRate === 0.82 ? "・慢速" : "・正常速"}</p>
            </div>
          )}
          {audio.audioError && <p className="mt-2 text-sm font-bold text-[var(--bad)]" role="alert">{audio.audioError}</p>}
          {!played && <p className="mt-2 text-xs text-[var(--dim)]">提示：正式會考聽力只播一次，平常可以聽兩次，但要練習第一次就抓到關鍵字。</p>}
          <p className="mt-5 text-lg font-bold">{listenItem.question}</p>
          <div className="mt-3 space-y-2.5">
            {listenItem.options.map((opt, i) => {
              let cls = "border-[var(--border)]";
              if (listenFb) { if (i === listenFb.correctIndex) cls = "border-[var(--good)] bg-[var(--good-soft)]"; else if (i === listenChosen) cls = "border-[var(--bad)] bg-[var(--bad-soft)]"; }
              else if (listenChosen === i) cls = "border-[#0f766e] bg-[#e6f4f2]";
              return <button key={i} type="button" aria-label={`聽力選項 ${"ABCD"[i]}：${opt}`} disabled={!!listenFb || listenMut.isPending} onClick={() => { setListenChosen(i); listenMut.mutate({ itemId: listenItem.id, chosen: i }); }} className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left font-medium ${cls}`}><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-alt)] text-sm font-black">{"ABCD"[i]}</span>{opt}</button>;
            })}
          </div>
          {listenFb && (
            <div className={`mt-4 rounded-xl p-4 ${listenFb.isCorrect ? "bg-[var(--good-soft)]" : "bg-[var(--bad-soft)]"}`}>
              <p className="font-black">{listenFb.isCorrect ? "答對了！耳朵有抓到關鍵字。" : "沒關係，聽力就是要多聽才會進步。"}</p>
              <p className="mt-1 text-sm leading-relaxed">{listenFb.explanation}</p>
              <p className="mt-3 rounded-lg bg-[var(--surface)] p-3 text-sm leading-relaxed"><span className="font-bold">原文：</span>{listenFb.transcript}</p>
              <button type="button" aria-label="隨機下一段聽力" onClick={nextListening} className="mt-3 w-full rounded-xl bg-[#1e2a3a] py-3 font-bold text-white">隨機下一段（先抽還沒聽過的）</button>
            </div>
          )}
        </section>
      )}

    </div>
  );
}

// ── Learning outcomes (KPI dashboard) ────────────────────────────────────

function fmtAwayTime(sec: number): string {
  if (sec <= 0) return "0 秒";
  if (sec < 60) return `${sec} 秒`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s > 0 ? `${m} 分 ${s} 秒` : `${m} 分`;
}

function focusBadgeClass(score: number): string {
  if (score >= 85) return "bg-[var(--good-soft)] text-[var(--good)]";
  if (score >= 65) return "bg-[var(--surface-alt)] text-[var(--text)]";
  return "bg-[var(--bad-soft)] text-[var(--bad)]";
}

function DeltaChip({ delta, unit }: { delta: number; unit: string }) {
  if (delta === 0)
    return <span className="tnum inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-xs font-bold text-[var(--dim)]">持平</span>;
  const up = delta > 0;
  return (
    <span className={`tnum inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold ${up ? "bg-[var(--good-soft)] text-[var(--good)]" : "bg-[var(--bad-soft)] text-[var(--bad)]"}`}>
      {up ? "▲" : "▼"} {Math.abs(delta)}{unit}
    </span>
  );
}

function OutcomesView(props: { onBack: () => void }) {
  const outcomes = useQuery({ queryKey: ["outcomes"], queryFn: () => api.getOutcomes({}) });
  const o: Outcomes | undefined = outcomes.data;

  return (
    <div className="pt-4">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="回到教室首頁" onClick={props.onBack} className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold">
          <ArrowLeft size={16} /> 教室
        </button>
        <h1 className="text-xl font-black">學習成效</h1>
        <span className="ml-auto flex items-center gap-1 text-sm text-[var(--dim)]"><TrendingUp size={15} /> KPI 總覽</span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
        練習改成計時不限題數後，每堂課的題數、正確率和速度都會算進來。這一頁把累積成果、近 7 天趨勢和各科進步幅度整理在一起 — 有沒有進步，看數字就知道。
      </p>

      {outcomes.isPending ? (
        <p className="py-14 text-center text-[var(--dim)]">整理學習成效中…</p>
      ) : !o ? (
        <p className="py-14 text-center text-[var(--bad)]">成效資料讀取失敗，請稍後再試。</p>
      ) : !o.hasData ? (
        <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <TrendingUp size={36} className="mx-auto text-[var(--dim)]" />
          <p className="mt-3 font-bold">還沒有足夠的資料算成效</p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
            先完成一堂計時練習（例如 30 分鐘不限題數），這裡就會出現總題數、正確率、平均每題用時和近 7 天趨勢。練得越多，進步幅度越看得出來。
          </p>
          <button type="button" aria-label="回到教室開始練習" onClick={props.onBack} className="mt-4 rounded-xl bg-[var(--accent)] px-5 py-3 font-black text-[#1e2a3a]">回教室開始練習</button>
        </div>
      ) : (
        <>
          {/* KPI cards */}
          <section aria-label="成效 KPI 總覽" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { label: "累積總題數", value: `${o.totalQuestions}`, sub: `答對 ${o.totalCorrect} 題` },
              { label: "整體正確率", value: `${o.overallAccuracy}%`, sub: "全部科目加總" },
              { label: "累積學習時間", value: `${o.totalMinutes} 分`, sub: `${o.totalSessions} 堂課・${o.activeDays} 個上課日` },
              { label: "平均每題用時", value: o.avgSecondsPerQuestion ? `${o.avgSecondsPerQuestion} 秒` : "—", sub: "含看解析的時間" },
              { label: "每堂平均題數", value: `${o.avgQuestionsPerSession}`, sub: "計時練習不限題數" },
              { label: "連續上課", value: `${o.streak} 天`, sub: "保持節奏最重要" },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <p className="tnum text-[26px] font-black leading-none">{k.value}</p>
                <p className="mt-1.5 text-xs font-bold">{k.label}</p>
                <p className="text-xs text-[var(--dim)]">{k.sub}</p>
              </div>
            ))}
          </section>

          {/* Last 7 days chart */}
          <section aria-label="近七天練習量" className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
              <h2 className="font-black">近 7 天練習量</h2>
              <span className="text-xs text-[var(--dim)]">柱高 = 當天題數・下方是正確率與錯題回測</span>
            </div>
            {(() => {
              const max = Math.max(1, ...o.daily.map((d) => d.questions));
              return (
                <div className="mt-4 grid grid-cols-7 items-start gap-1.5 sm:gap-2" role="img" aria-label={`近七天每天題數：${o.daily.map((d) => `${d.label} ${d.questions} 題`).join("、")}`}>
                  {o.daily.map((d) => (
                    <div key={d.dateKey} className="flex flex-col items-center gap-1">
                      <span className="tnum h-4 text-[11px] font-black leading-4 sm:text-xs">{d.questions > 0 ? d.questions : ""}</span>
                      <div className="flex h-28 w-full items-end rounded-lg bg-[var(--surface-alt)]">
                        <div
                          className="w-full rounded-lg bg-[var(--accent)]"
                          style={{ height: `${d.questions > 0 ? Math.max(8, (d.questions / max) * 100) : 0}%` }}
                        />
                      </div>
                      <span className="whitespace-nowrap text-xs font-bold">{d.label}</span>
                      <span className="tnum whitespace-nowrap text-[11px] text-[var(--dim)]">{d.questions > 0 ? `${d.accuracy}%` : "休息"}</span>
                      {d.questions > 0 && (d.repeatWrong > 0 || d.repeatFixed > 0) && (
                        <div className="tnum flex flex-col items-center text-[10px] leading-tight">
                          {d.repeatWrong > 0 && <span className="whitespace-nowrap font-bold text-[var(--bad)]">再錯 {d.repeatWrong}</span>}
                          {d.repeatFixed > 0 && <span className="whitespace-nowrap font-bold text-[var(--good)]">救回 {d.repeatFixed}</span>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })()}
            <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[var(--border)] pt-3 text-sm sm:grid-cols-3">
              <div className="flex items-center justify-between gap-2 sm:block">
                <p className="text-xs text-[var(--dim)]">本週題數 vs 上週</p>
                <p className="tnum flex shrink-0 items-center gap-1.5 whitespace-nowrap font-black sm:mt-0.5 sm:flex-wrap">{o.thisWeek.questions} 題 <DeltaChip delta={o.thisWeek.questions - o.lastWeek.questions} unit=" 題" /></p>
              </div>
              <div className="flex items-center justify-between gap-2 sm:block">
                <p className="text-xs text-[var(--dim)]">本週正確率 vs 上週</p>
                <p className="tnum flex shrink-0 items-center gap-1.5 whitespace-nowrap font-black sm:mt-0.5 sm:flex-wrap">{o.thisWeek.questions ? `${o.thisWeek.accuracy}%` : "—"} <DeltaChip delta={o.thisWeek.questions && o.lastWeek.questions ? o.thisWeek.accuracy - o.lastWeek.accuracy : 0} unit="%" /></p>
              </div>
              <div className="flex items-center justify-between gap-2 sm:block">
                <p className="text-xs text-[var(--dim)]">本週學習時間</p>
                <p className="tnum flex shrink-0 items-center gap-1.5 whitespace-nowrap font-black sm:mt-0.5 sm:flex-wrap">{o.thisWeek.minutes} 分 <DeltaChip delta={o.thisWeek.minutes - o.lastWeek.minutes} unit=" 分" /></p>
              </div>
            </div>
          </section>

          {/* Focus & anti-distraction (overall + per-day breakdown) */}
          <section aria-label="專心度與防分心" className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Eye size={17} className="text-[var(--accent)]" />
                <h2 className="font-black">專心度與防分心追蹤</h2>
              </div>
              {o.focusStats.avgFocusScore != null ? (
                <span className={`tnum whitespace-nowrap rounded-full px-3 py-0.5 text-xs font-black ${focusBadgeClass(o.focusStats.avgFocusScore)}`}>
                  平均專心度 {o.focusStats.avgFocusScore}%
                </span>
              ) : (
                <span className="text-xs text-[var(--dim)]">新練習或模擬考開始記錄</span>
              )}
            </div>

            {o.focusStats.trackedSessions > 0 ? (
              <div className="tnum mt-3 grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3">
                  <p className="text-[11px] text-[var(--dim)]">已追蹤堂數</p>
                  <p className="mt-0.5 whitespace-nowrap text-lg font-black sm:text-xl">{o.focusStats.trackedSessions} 堂</p>
                </div>
                <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3">
                  <p className="text-[11px] text-[var(--dim)]">離開畫面</p>
                  <p className="mt-0.5 whitespace-nowrap text-lg font-black sm:text-xl">{o.focusStats.totalBlurCount} 次</p>
                  <p className="text-[11px] text-[var(--dim)]">共 {fmtAwayTime(o.focusStats.totalBlurSeconds)}</p>
                </div>
                <div className="rounded-xl bg-[var(--surface-alt)] p-2.5 sm:p-3">
                  <p className="text-[11px] text-[var(--dim)]">閒置暫停</p>
                  <p className="mt-0.5 whitespace-nowrap text-lg font-black sm:text-xl">{o.focusStats.totalIdlePauses} 次</p>
                  <p className="text-[11px] text-[var(--dim)]">發呆 &gt; 90 秒</p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
                之後每次練習或模擬考，切換分頁超過 5 秒或發呆超過 90 秒會自動暫停計時，避免掛網灌水。
              </p>
            )}

            <div className="mt-4 border-t border-[var(--border)] pt-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xs font-black">近 7 天每日分心明細</h3>
                <span className="text-[11px] text-[var(--dim)]">離開 &gt; 5 秒記 1 次，時間已自動扣掉</span>
              </div>
              <ul className="mt-2 divide-y divide-[var(--border)]">
                {[...o.daily].reverse().map((d) => (
                  <li key={d.dateKey} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-8 font-black">{d.label}</span>
                      <span className="tnum text-[var(--dim)]">{d.dateKey.slice(5)}</span>
                    </div>
                    {d.trackedSessions > 0 && d.focusScore != null ? (
                      <div className="tnum flex flex-wrap items-center justify-end gap-1.5">
                        <span className={`whitespace-nowrap rounded-full px-2 py-0.5 font-black ${focusBadgeClass(d.focusScore)}`}>
                          專心 {d.focusScore}%
                        </span>
                        <span className="whitespace-nowrap rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-[var(--dim)]">
                          {d.trackedSessions} 堂
                        </span>
                        <span className={`whitespace-nowrap rounded-full px-2 py-0.5 ${d.blurCount > 0 ? "bg-[var(--bad-soft)] font-bold text-[var(--bad)]" : "bg-[var(--surface-alt)] text-[var(--dim)]"}`}>
                          離開 {d.blurCount} 次{d.blurSeconds > 0 ? ` (${fmtAwayTime(d.blurSeconds)})` : ""}
                        </span>
                        <span className={`whitespace-nowrap rounded-full px-2 py-0.5 ${d.idlePauseCount > 0 ? "bg-[var(--bad-soft)] font-bold text-[var(--bad)]" : "bg-[var(--surface-alt)] text-[var(--dim)]"}`}>
                          暫停 {d.idlePauseCount} 次
                        </span>
                        {d.rushWrongCount > 0 && (
                          <span className="whitespace-nowrap rounded-full bg-[var(--bad-soft)] px-2 py-0.5 font-bold text-[var(--bad)]">
                            秒猜 {d.rushWrongCount} 題
                          </span>
                        )}
                      </div>
                    ) : d.questions > 0 ? (
                      <span className="text-[var(--dim)]">舊版刷題（未追蹤）</span>
                    ) : (
                      <span className="text-[var(--dim)]">休息</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* True progress & focus indicators */}
          <section aria-label="真實進步與專心度指標" className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-xs font-bold text-[var(--dim)]">初見新題 vs 重刷舊題</p>
              <div className="tnum mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <div>
                  <span className="text-2xl font-black">{o.repeatStats.firstTimeTotal ? `${o.repeatStats.firstTimeAccuracy}%` : "—"}</span>
                  <span className="ml-1 text-xs text-[var(--dim)]">新題（{o.repeatStats.firstTimeTotal} 題）</span>
                </div>
                <div className="text-sm text-[var(--dim)]">
                  重刷 <strong className="text-[var(--text)]">{o.repeatStats.repeatTotal ? `${o.repeatStats.repeatAccuracy}%` : "—"}</strong>（{o.repeatStats.repeatTotal} 題）
                </div>
              </div>
              <p className="mt-1.5 text-xs text-[var(--dim)]">看「新題正確率」有沒有上升，才不會被重刷熟題假象騙到。</p>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-xs font-bold text-[var(--dim)]">錯題復仇率（曾錯題再寫）</p>
              <div className="tnum mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-2xl font-black">{o.repeatStats.revengeTotal ? `${o.repeatStats.revengeRate}%` : "—"}</span>
                <span className="text-xs text-[var(--dim)]">
                  {o.repeatStats.revengeTotal
                    ? `共回測 ${o.repeatStats.revengeTotal} 題・救回 ${o.repeatStats.revengeFixed} 題`
                    : "重刷錯題後會出現在這裡"}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--dim)]">曾寫錯的題目再寫一次能答對的比例，反映訂正有沒有記牢。</p>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-xs font-bold text-[var(--dim)]">頑固魔王題（錯 2 次以上）</p>
              <div className="tnum mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-2xl font-black">{o.repeatStats.stubbornRemaining} 題</span>
                <span className="text-xs font-bold text-[var(--good)]">已攻克 {o.repeatStats.stubbornCleared} 題</span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--dim)]">累積卡關 ≥ 2 次的題目（共 {o.repeatStats.stubbornTotal} 題），清零魔王題最能拉高會考分數。</p>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-xs font-bold text-[var(--dim)]">章節紅綠燈 &amp; 秒猜提醒</p>
              <div className="tnum mt-2 flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-[var(--bad-soft)] px-2.5 py-0.5 text-[var(--bad)]">紅燈待補 {o.chapterMasteryLevels.weak}</span>
                <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5">黃燈邊緣 {o.chapterMasteryLevels.borderline}</span>
                <span className="rounded-full bg-[var(--good-soft)] px-2.5 py-0.5 text-[var(--good)]">綠燈精熟 {o.chapterMasteryLevels.mastered}</span>
              </div>
              <p className="tnum mt-2 text-xs text-[var(--dim)]">
                疑似秒猜（≤ 8 秒答錯）：
                {o.repeatStats.rushTimedWrongTotal > 0
                  ? `${o.repeatStats.rushWrongCount} / ${o.repeatStats.rushTimedWrongTotal} 題`
                  : "新課堂起開始統計"}
              </p>
            </div>
          </section>

          {/* Per-subject effectiveness + trend */}
          <section aria-label="各科成效與進步" className="mt-5">
            <h2 className="text-lg font-black">各科成效與進步幅度</h2>
            <p className="mt-1 text-sm text-[var(--dim)]">「進步幅度」是把每科的作答切成前半、後半比正確率 — 後半比較高，就表示真的有練進去。</p>
            <ul className="mt-3 space-y-3">
              {o.subjects.map((s) => (
                <li key={s.key} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-3.5 w-3.5 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="font-black">{s.name}</span>
                    <span className="tnum ml-auto text-sm text-[var(--dim)]">
                      {s.attempts > 0 ? `${s.correct}/${s.attempts} 題・${s.accuracy}%` : "尚未練習"}
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--surface-alt)]" role="progressbar" aria-label={`${s.name}正確率`} aria-valuenow={s.accuracy} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full rounded-full" style={{ width: `${s.accuracy}%`, backgroundColor: s.color }} />
                  </div>
                  <div className="tnum mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                    {s.attempts >= 4 ? (
                      <>
                        <span className="rounded-full bg-[var(--surface-alt)] px-2 py-0.5 font-bold">前半 {s.firstHalfAccuracy}%</span>
                        <span className="text-[var(--dim)]">→</span>
                        <span className="rounded-full bg-[var(--surface-alt)] px-2 py-0.5 font-bold">後半 {s.secondHalfAccuracy}%</span>
                        <DeltaChip delta={s.trendDelta} unit="%" />
                      </>
                    ) : (
                      <span className="text-[var(--dim)]">再多練幾題（至少 4 題）就會算出進步幅度</span>
                    )}
                    {s.totalChapters > 0 && (
                      <span className="ml-auto text-[var(--dim)]">已掌握章節 {s.masteredChapters}/{s.totalChapters}（章節正確率 ≥ 80%）</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Weakest chapters — shared evidence rule (server getOutcomes):
              a chapter is listed only with ≥3 attempts, ≥2 wrong and
              accuracy < 60%, ranked by wrong count first, so a single
              unlucky miss or a barely-practised chapter is never named
              the weakest. The basis is shown on every row. */}
          {o.chapters.length > 0 && (
            <section aria-label="最需要加強的章節" className="mt-5">
              <h2 className="text-lg font-black">最需要加強的章節</h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                列入條件：同一章節至少練 3 題、至少錯 2 題，而且正確率低於 60%；排序先看錯題數，錯愈多愈優先。只錯一題、或才練一兩題的章節不會被點名。
              </p>
              <ul className="mt-3 space-y-2">
                {o.chapters.slice(0, 5).map((c) => (
                  <li key={`${c.subjectName}-${c.chapter}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
                    <span className="font-bold">{c.subjectName}・{c.chapter}</span>
                    <span className="tnum shrink-0 whitespace-nowrap rounded-full bg-[var(--bad-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--bad)]">
                      正確率 {c.accuracy}%（錯 {c.wrong}/{c.attempts} 題）
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {o.chapters.length === 0 && (
            <section aria-label="最需要加強的章節" className="mt-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <h2 className="font-black">最需要加強的章節</h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                目前還沒有章節達到「需要加強」的門檻（同一章節至少練 3 題、至少錯 2 題、正確率低於 60%）。這代表暫時沒有證據充足的弱點 — 練習量再累積一些，真的卡住的章節就會浮出來，只錯一題的不會被誤判。
              </p>
            </section>
          )}

          {/* Mistakes + mock + English outcomes */}
          <section aria-label="錯題與模擬考成效" className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <h3 className="font-black">錯題本成效</h3>
              <p className="tnum mt-2 text-sm text-[var(--dim)]">已克服 {o.mistakesMastered} 題・待重練 {o.mistakesOpen} 題</p>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--surface-alt)]" role="progressbar" aria-label="錯題克服率" aria-valuenow={o.masteryRate} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-[var(--good)]" style={{ width: `${o.masteryRate}%` }} />
              </div>
              <p className="tnum mt-1.5 text-sm font-bold">克服率 {o.masteryRate}%</p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">錯題重練答對就過關。克服率往上爬，代表弱點真的有補起來，不是只做新題。</p>
            </div>
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <h3 className="font-black">模擬考成效</h3>
              {o.mockCount > 0 ? (
                <>
                  <p className="tnum mt-2 text-sm text-[var(--dim)]">共考 {o.mockCount} 次・平均正確率 {o.mockAvgAccuracy}%・最近一次 {o.mockLatestAccuracy}%</p>
                  <p className="tnum mt-2 flex items-center gap-1.5 text-sm font-bold">
                    後半段 vs 前半段 <DeltaChip delta={o.mockTrendDelta} unit="%" />
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">模擬考是最接近正式會考的指標：正確率之外，也要看有沒有在時間內寫完。</p>
                </>
              ) : (
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">還沒考過模擬考。平常練習看「會不會」，模擬考看「來不來得及」 — 建議每週至少考一次。</p>
              )}
            </div>
          </section>

          <section aria-label="英文成效" className="mt-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <h3 className="font-black">英文成效</h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">聽力在「英文聽力」練（48 段）；讀、寫併回教室英文科（同一套題庫）。口說已移出教室 — 由家長帶著用 Muse 或 Gemini 語音對談練習，不在這裡統計。</p>
            <div className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
              <div className="rounded-xl bg-[var(--surface-alt)] p-3"><p className="tnum text-xl font-black">{o.english.listeningDone} 次</p><p className="text-xs text-[var(--dim)]">聽力練習・正確率 {o.english.listeningDone ? `${o.english.listeningAccuracy}%` : "—"}</p></div>
              <div className="rounded-xl bg-[var(--surface-alt)] p-3"><p className="tnum text-xl font-black">{o.english.readingDone} 題</p><p className="text-xs text-[var(--dim)]">閱讀與文法答題（教室英文科）</p></div>
              <div className="rounded-xl bg-[var(--surface-alt)] p-3"><p className="tnum text-xl font-black">{o.english.writingCount} 篇</p><p className="text-xs text-[var(--dim)]">寫作・平均 {o.english.writingCount ? `${o.english.writingAvgScore}/5 分` : "—"}</p></div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

// ── Mistake book ───────────────────────────────────────────────────────────

function MistakesView(props: {
  onBack: () => void;
  onStartReview: (info: SubjectInfo) => void;
  onStartFilteredReview: (questionKeys: string[]) => void;
  starting: boolean;
  startError: string | null;
  subjects: SubjectInfo[];
}) {
  const queryClient = useQueryClient();
  const mistakes = useQuery({
    queryKey: ["mistakes"],
    queryFn: () => api.getMistakes({}),
  });
  const rows: MistakeRow[] = mistakes.data?.mistakes ?? [];
  const open = rows.filter((m) => m.status === "open");
  // 待重練 counts only rows the review path can still serve. A row
  // whose question was quarantined/removed after the student missed it
  // can never be re-practised or mastered — counting it as pending made
  // the book look stuck after a finished review (parent report, 圖四）.
  // Such rows stay visible under 全部 with a 已下架 badge instead.
  const openReviewable = open.filter((m) => m.reviewable);
  const openUnreviewable = open.length - openReviewable.length;
  const mastered = rows.filter((m) => m.status === "mastered");
  const dueSubjects = [...new Set(open.filter((m) => m.due).map((m) => m.subject))];
  const matchesStatus = (m: MistakeRow) =>
    statusFilter === "all" ||
    (statusFilter === "open"
      ? m.status === "open" && m.reviewable
      : m.status === statusFilter);

  // Classified view (parent feedback: all subjects mixed together gets
  // messy at volume): subject tabs with open-count badges, then chapter /
  // reason / status filters and a sort — all client-side over getMistakes.
  const [subjectTab, setSubjectTab] = useState<string>("all");
  const [chapterFilter, setChapterFilter] = useState<string>("all");
  const [reasonFilter, setReasonFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"open" | "mastered" | "all">("open");
  const [sortBy, setSortBy] = useState<"recent" | "wrongCount" | "difficulty">("recent");

  const tagMut = useMutation({
    mutationFn: async (args: { questionKey: string; reason: MistakeReason }) =>
      api.tagMistakeReason({ questionKey: args.questionKey, reason: args.reason }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["mistakes"] }),
  });

  const subjectTabs = useMemo(() => {
    const tabs = [{ key: "all", name: "全部", openCount: openReviewable.length }];
    for (const s of props.subjects) {
      const n = openReviewable.filter((m) => m.subject === s.key).length;
      if (n > 0 || rows.some((m) => m.subject === s.key)) {
        tabs.push({ key: s.key, name: s.name, openCount: n });
      }
    }
    return tabs;
  }, [openReviewable, rows, props.subjects]);

  const chapterOptions = useMemo(() => {
    const pool = subjectTab === "all" ? rows : rows.filter((m) => m.subject === subjectTab);
    return [...new Set(pool.map((m) => m.chapter))].sort();
  }, [rows, subjectTab]);

  const reasonCounts = useMemo(() => {
    const pool = rows.filter(
      (m) =>
        matchesStatus(m) &&
        (subjectTab === "all" || m.subject === subjectTab),
    );
    const counts = new Map<string, number>();
    for (const m of pool) counts.set(m.reason, (counts.get(m.reason) ?? 0) + 1);
    return counts;
  }, [rows, statusFilter, subjectTab]);

  const filtered = useMemo(() => {
    const list = rows.filter(
      (m) =>
        matchesStatus(m) &&
        (subjectTab === "all" || m.subject === subjectTab) &&
        (chapterFilter === "all" || m.chapter === chapterFilter) &&
        (reasonFilter === "all" || m.reason === reasonFilter),
    );
    const sorted = [...list];
    if (sortBy === "recent") sorted.sort((a, b) => b.lastWrongAt.localeCompare(a.lastWrongAt));
    else if (sortBy === "wrongCount") sorted.sort((a, b) => b.wrongCount - a.wrongCount || b.lastWrongAt.localeCompare(a.lastWrongAt));
    else sorted.sort((a, b) => b.difficulty - a.difficulty || b.wrongCount - a.wrongCount);
    return sorted;
  }, [rows, statusFilter, subjectTab, chapterFilter, reasonFilter, sortBy]);

  const filteredOpen = filtered.filter((m) => m.status === "open" && m.reviewable);

  return (
    <div className="pt-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="回到教室首頁"
          onClick={props.onBack}
          className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm font-bold"
        >
          <ArrowLeft size={16} /> 教室
        </button>
        <h1 className="text-xl font-black">錯題本</h1>
        <span className="tnum ml-auto text-sm text-[var(--dim)]">
          待重練 {openReviewable.length}・已克服 {mastered.length}
          {openUnreviewable > 0 && <>・已下架 {openUnreviewable}</>}
        </span>
      </div>

      {props.startError && (
        <p className="mt-3 text-sm text-[var(--bad)]">{props.startError}</p>
      )}

      {dueSubjects.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {dueSubjects.map((key) => {
            const info = props.subjects.find((s) => s.key === key);
            if (!info) return null;
            const n = open.filter((m) => m.due && m.subject === key).length;
            return (
              <button
                key={key}
                type="button"
                aria-label={`重練${info.name}到期錯題，共 ${n} 題`}
                disabled={props.starting}
                onClick={() => props.onStartReview(info)}
                className="flex items-center gap-1.5 rounded-xl px-4 py-3 font-bold text-white disabled:opacity-50"
                style={{ backgroundColor: info.color }}
              >
                <Play size={16} /> 重練{info.name}錯題（{n} 題）
              </button>
            );
          })}
        </div>
      )}

      {mistakes.isPending ? (
        <p className="py-14 text-center text-[var(--dim)]">讀取錯題本中…</p>
      ) : rows.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <NotebookPen size={36} className="mx-auto text-[var(--dim)]" />
          <p className="mt-3 font-bold">錯題本還是空的</p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            練習時答錯的題會自動收進來，隔天到期重練，答對就過關。
          </p>
        </div>
      ) : (
        <>
          {/* Subject tabs with open-count badges */}
          <div className="mt-5 flex flex-wrap gap-1.5" role="tablist" aria-label="錯題科目分類">
            {subjectTabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={subjectTab === t.key}
                aria-label={`錯題科目：${t.name}，待重練 ${t.openCount} 題`}
                onClick={() => { setSubjectTab(t.key); setChapterFilter("all"); }}
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold ${subjectTab === t.key ? "border-[#1e2a3a] bg-[#1e2a3a] text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}
              >
                {t.name}
                {t.openCount > 0 && (
                  <span className={`tnum rounded-full px-1.5 py-0.5 text-[11px] font-black leading-none ${subjectTab === t.key ? "bg-[var(--accent)] text-[#1e2a3a]" : "bg-[var(--bad-soft)] text-[var(--bad)]"}`}>{t.openCount}</span>
                )}
              </button>
            ))}
          </div>

          {/* Status + sort */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div className="flex overflow-hidden rounded-xl border border-[var(--border)]" role="group" aria-label="複習狀態">
              {([["open", "待重練"], ["mastered", "已克服"], ["all", "全部"]] as const).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  aria-label={`顯示${label}的錯題`}
                  aria-pressed={statusFilter === v}
                  onClick={() => setStatusFilter(v)}
                  className={`px-3.5 py-2 text-sm font-bold ${statusFilter === v ? "bg-[var(--surface-alt)]" : "bg-[var(--surface)] text-[var(--dim)]"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="ml-auto flex items-center gap-2 text-sm font-bold">
              排序
              <select
                aria-label="錯題排序方式"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-sm font-bold"
              >
                <option value="recent">最近答錯優先</option>
                <option value="wrongCount">錯最多次優先</option>
                <option value="difficulty">高難度優先</option>
              </select>
            </label>
          </div>

          {/* Chapter + reason filters */}
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[var(--dim)]">章節</span>
              <button type="button" aria-label="章節：全部" aria-pressed={chapterFilter === "all"} onClick={() => setChapterFilter("all")} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${chapterFilter === "all" ? "border-[#1e2a3a] bg-[#1e2a3a] text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}>全部</button>
              {chapterOptions.map((c) => (
                <button key={c} type="button" aria-label={`章節：${c}`} aria-pressed={chapterFilter === c} onClick={() => setChapterFilter(c)} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${chapterFilter === c ? "border-[#1e2a3a] bg-[#1e2a3a] text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}>{c}</button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[var(--dim)]">原因</span>
              <button type="button" aria-label="錯誤原因：全部" aria-pressed={reasonFilter === "all"} onClick={() => setReasonFilter("all")} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${reasonFilter === "all" ? "border-[#1e2a3a] bg-[#1e2a3a] text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}>全部</button>
              {MISTAKE_REASONS.map((r) => {
                const n = reasonCounts.get(r.code) ?? 0;
                if (n === 0) return null;
                return (
                  <button key={r.code} type="button" aria-label={`錯誤原因：${r.label}，共 ${n} 題`} aria-pressed={reasonFilter === r.code} onClick={() => setReasonFilter(r.code)} className={`rounded-full border px-3 py-1.5 text-xs font-bold ${reasonFilter === r.code ? "border-[#1e2a3a] bg-[#1e2a3a] text-white" : "border-[var(--border)] bg-[var(--surface)]"}`}>{r.label}（{n}）</button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            aria-label={`重練目前篩選出的錯題，共 ${filteredOpen.length} 題`}
            disabled={filteredOpen.length === 0 || props.starting}
            onClick={() => props.onStartFilteredReview(filteredOpen.slice(0, 60).map((m) => m.questionKey))}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1e2a3a] py-3.5 font-black text-white disabled:opacity-40"
          >
            <Play size={17} /> 重練目前篩選的錯題（{filteredOpen.length} 題）
          </button>
          <p className="tnum mt-2 text-sm text-[var(--dim)]">目前分類共 {filtered.length} 題（待重練 {filteredOpen.length} 題）</p>

          {filtered.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center">
              <p className="font-bold">這個分類目前沒有錯題</p>
              <p className="mt-1 text-sm text-[var(--dim)]">換個科目、章節或狀態看看，或先去練習，答錯的題會自動收進來。</p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {filtered.map((m) => (
                <li
                  key={m.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 text-xs font-bold">
                      {m.subjectName}・{m.chapter}
                    </span>
                    <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 text-xs font-bold text-[var(--dim)]">
                      {["", "易", "中", "難"][m.difficulty] ?? ""}
                    </span>
                    {m.status === "mastered" ? (
                      <span className="flex items-center gap-1 rounded-full bg-[var(--good-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--good)]">
                        <Check size={12} /> 已克服
                      </span>
                    ) : !m.reviewable ? (
                      <span className="rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 text-xs font-bold text-[var(--dim)]">
                        題目已下架，無法重練
                      </span>
                    ) : m.due ? (
                      <span className="rounded-full bg-[var(--bad-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--bad)]">
                        今天到期重練
                      </span>
                    ) : (
                      <span className="tnum rounded-full bg-[var(--surface-alt)] px-2.5 py-0.5 text-xs font-bold text-[var(--dim)]">
                        {m.nextDue.slice(5)} 到期
                      </span>
                    )}
                    {m.wrongCount > 1 && (
                      <span className="tnum text-xs text-[var(--dim)]">錯了 {m.wrongCount} 次</span>
                    )}
                    <span className="tnum text-xs text-[var(--dim)]">最近答錯 {m.lastWrongAt.slice(5, 10)}</span>
                  </div>
                  <p className="mt-2 text-[16px] font-medium leading-relaxed"><StemText text={m.stem} highlightBlank={m.blankIndex} /></p>
                  {m.status === "open" && !m.reviewable && (
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
                      這題的題目已從題庫下架（缺圖或內容不完整），沒辦法再重練，所以不會算進待重練和到期提醒裡。
                    </p>
                  )}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-[var(--dim)]">錯誤原因</span>
                    {MISTAKE_REASONS.map((r) => (
                      <button
                        key={r.code}
                        type="button"
                        aria-label={`把這題的錯誤原因標為${r.label}`}
                        aria-pressed={m.reason === r.code}
                        disabled={tagMut.isPending}
                        onClick={() => tagMut.mutate({ questionKey: m.questionKey, reason: r.code })}
                        className={`rounded-full border px-2.5 py-1 text-xs font-bold disabled:opacity-50 ${m.reason === r.code ? "border-[#1e2a3a] bg-[#1e2a3a] text-white" : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"}`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

// ── Parent report ──────────────────────────────────────────────────────────

function ParentView(props: { examDate: string; onOpenOutcomes: () => void }) {
  const queryClient = useQueryClient();
  const report = useQuery({
    queryKey: ["report"],
    queryFn: () => api.getParentReport({}),
  });
  const [examInput, setExamInput] = useState<string | null>(null);
  const [examMsg, setExamMsg] = useState<string | null>(null);

  const examMut = useMutation({
    mutationFn: async (date: string) => api.updateExamDate({ examDate: date }),
    onSuccess: () => {
      setExamMsg("考試日已更新，倒數會跟著調整。");
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) =>
      setExamMsg(e instanceof Error ? e.message : "更新失敗，請確認日期格式。"),
  });

  // Reset-all-learning-data (parent request, 2026-11-28: clear the test
  // data and start officially from zero). Two-step confirm in the UI;
  // the action itself also requires confirmed: true.
  const [resetStep, setResetStep] = useState<0 | 1>(0);
  const [resetMsg, setResetMsg] = useState<string | null>(null);
  const resetMut = useMutation({
    mutationFn: async () => api.resetAllData({ confirmed: true }),
    onSuccess: (res) => {
      setResetStep(0);
      setResetMsg(
        `已全部歸 0：清掉 ${res.cleared.attempts} 筆作答、${res.cleared.mistakes} 筆錯題、${res.cleared.sessions} 堂課、${res.cleared.mockExams} 次模擬考紀錄。現在是乾淨的起點。`,
      );
      void queryClient.invalidateQueries();
    },
    onError: (e) =>
      setResetMsg(e instanceof Error ? e.message : "清除失敗，請再試一次。"),
  });

  const mockInfoQ = useQuery({ queryKey: ["mockInfo"], queryFn: () => api.getMockInfo({}) });
  const englishHubQ = useQuery({ queryKey: ["englishHub"], queryFn: () => api.getEnglishHub({}) });
  const r: Report | undefined = report.data;
  const examValue = examInput ?? props.examDate;
  // 「最需要加強」subject (parent report 2026-11-28: the old rule named a
  // weakest subject from as few as 3 attempts — 0/3 beat 20/50 — and it
  // always named one, even when every subject was doing fine). A subject
  // is now named only with real evidence: at least 10 attempts AND
  // accuracy below 70%. Otherwise the observation below says there is
  // no standout weak subject instead of forcing one.
  const weakest = r?.subjects
    .filter((s) => s.attempts >= 10 && s.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)[0];
  const totalSubjectAttempts =
    r?.subjects.reduce((sum, s) => sum + s.attempts, 0) ?? 0;

  return (
    <div className="pt-4">
      <h1 className="text-xl font-black">家長進度報告</h1>
      <p className="mt-1 text-sm text-[var(--dim)]">
        不用每天盯——想到時打開看一眼就好。以下是最近一週與累積的狀況。
      </p>
      <button type="button" aria-label="查看完整學習成效與 KPI" onClick={props.onOpenOutcomes} className="mt-3 flex w-full items-center gap-3 rounded-2xl bg-[#1e2a3a] p-4 text-left text-white">
        <TrendingUp size={22} className="shrink-0 text-[var(--accent)]" />
        <span className="flex-1">
          <span className="block font-black">學習成效・KPI 總覽</span>
          <span className="block text-sm text-white/70">累積題數、正確率、做題速度、近 7 天趨勢、各科前半 vs 後半進步幅度，一頁看完。</span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-white/60" />
      </button>

      {report.isPending ? (
        <p className="py-14 text-center text-[var(--dim)]">整理報告中…</p>
      ) : !r ? (
        <p className="py-14 text-center text-[var(--bad)]">報告讀取失敗，請稍後再試。</p>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "本週上課", value: `${r.weekSessions} 堂` },
              { label: "本週時間", value: `${r.weekMinutes} 分鐘` },
              { label: "本週答題", value: `${r.weekQuestions} 題` },
              { label: "本週正確率", value: r.weekQuestions ? `${r.weekAccuracy}%` : "—" },
            ].map((it) => (
              <div
                key={it.label}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
              >
                <p className="tnum text-2xl font-black">{it.value}</p>
                <p className="mt-0.5 text-xs text-[var(--dim)]">{it.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5">
              <Flame size={15} className="text-[var(--accent)]" /> 連續上課 {r.streak} 天
            </span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5">
              累積 {r.totalSessions} 堂課
            </span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5">
              錯題本：待重練 {r.openMistakes} 題・已克服 {r.masteredMistakes} 題
            </span>
          </div>

          {r.weekSessions === 0 ? (
            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="font-bold">本週還沒有上課紀錄</p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                這不一定是壞事——一、三、五有補習，本來就排輕量。只要週二、週四、週六有坐下來練，節奏就是對的。第一週建議先完成五科診斷，報告才會有弱點分析。
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <p className="font-bold">本週觀察</p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                {weakest
                  ? `目前最需要加強的是${weakest.name}（累積正確率 ${weakest.accuracy}%・共練 ${weakest.attempts} 題）。建議接下來幾堂課優先練這一科，練習時會先出它卡住的章節。其他科目照週節奏輪替即可，不用額外加課。`
                  : totalSubjectAttempts >= 10
                    ? "目前沒有哪一科特別落後：有練到 10 題以上的科目，正確率都在 70% 以上；練不到 10 題的科目樣本還太少，先不下判斷。照週節奏輪替即可。"
                    : "各科練習量還不多（要有一科練滿 10 題、正確率低於 70%，才會被點名最需要加強），等累積幾堂課後，這裡會指出最弱的一科與卡住的章節。"}
              </p>
            </div>
          )}

          <section aria-label="各科正確率" className="mt-6">
            <h2 className="text-lg font-black">各科正確率（累積）</h2>
            <ul className="mt-3 space-y-3">
              {r.subjects.map((s) => (
                <li key={s.key}>
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="font-bold">{s.name}</span>
                    <span className="tnum text-[var(--dim)]">
                      {s.attempts > 0 ? `正確率 ${s.accuracy}%・${s.attempts} 題` : "尚未練習"}
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-[var(--surface-alt)]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${s.accuracy}%`, backgroundColor: s.color }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {r.weakChapters.length > 0 && (
            <section aria-label="卡住的章節" className="mt-6">
              <h2 className="text-lg font-black">卡住的章節</h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
                和學習成效頁同一套算法：同一章節至少練 3 題、至少錯 2 題、正確率低於 60% 才列入，先看錯題數排序 — 只錯一題的不會上榜。
              </p>
              <ul className="mt-3 space-y-2">
                {r.weakChapters.map((w) => (
                  <li
                    key={`${w.subjectName}-${w.chapter}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
                  >
                    <span className="font-bold">
                      {w.subjectName}・{w.chapter}
                    </span>
                    <span className="tnum shrink-0 whitespace-nowrap text-sm text-[var(--bad)]">
                      正確率 {w.accuracy}%（錯 {w.wrong}/{w.attempts} 題）
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {r.recentSessions.length > 0 && (
            <section aria-label="最近上課紀錄" className="mt-6">
              <h2 className="text-lg font-black">最近上課紀錄</h2>
              <ul className="mt-3 divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                {r.recentSessions.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="tnum text-sm text-[var(--dim)]">{s.dateKey.slice(5)}</span>
                    <span className="font-bold">{s.subjectName}</span>
                    <span className="text-sm text-[var(--dim)]">
                      {MODE_NAME[s.mode] ?? s.mode}
                    </span>
                    <span className="tnum ml-auto text-sm text-[var(--dim)]">
                      {s.correctCount}/{s.totalQuestions} 題・{s.minutes} 分鐘
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-label="模擬考與英文" className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-black">模擬考與英文</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <div className="rounded-xl bg-[var(--surface-alt)] p-3"><p className="tnum text-xl font-black">{mockInfoQ.data?.totalMocks ?? 0} 次</p><p className="text-xs text-[var(--dim)]">模擬考次數</p></div>
              <div className="rounded-xl bg-[var(--surface-alt)] p-3"><p className="tnum text-xl font-black">{mockInfoQ.data?.bestAccuracy ? `${mockInfoQ.data.bestAccuracy}%` : "—"}</p><p className="text-xs text-[var(--dim)]">模擬考最佳正確率</p></div>
              <div className="rounded-xl bg-[var(--surface-alt)] p-3"><p className="tnum text-xl font-black">{englishHubQ.data?.stats.listeningDone ?? 0} 次</p><p className="text-xs text-[var(--dim)]">英文聽力練習</p></div>
              <div className="rounded-xl bg-[var(--surface-alt)] p-3"><p className="tnum text-xl font-black">{englishHubQ.data?.stats.writingCount ?? 0} 篇</p><p className="text-xs text-[var(--dim)]">英文寫作累計（含舊實驗室時期）</p></div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
              上課方式已改成計時不限題數：選 30 分鐘就連續出題 30 分鐘，時間到自動結算 KPI（總題數、正確率、平均每題用時、每 10 分鐘題數）。出題改為分桶真隨機：做過最少的題優先，但同層題目每次洗牌，開課第一題不再固定。模擬考改成全部單科、統一 50 分鐘，數學換上專用題本（填空＋情境連環題組），專門練正式考試的配速。英文區改名「英文聽力」只練聽力，題庫擴充到 48 段預錄音檔（新增 40 段照會考格式 3 選 1）；口說已完全移出教室，改由家長帶孩子用 Muse 或 Gemini 的語音對談練習。
            </p>
            {mockInfoQ.data && mockInfoQ.data.history.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-sm">
                {mockInfoQ.data.history.slice(0, 3).map((h) => <li key={h.id} className="flex gap-2"><span className="tnum text-[var(--dim)]">{h.dateKey.slice(5)}</span><span className="font-medium">{h.title}</span><span className="tnum ml-auto">{h.accuracy}%{h.overtime ? "・超時交卷" : ""}</span></li>)}
              </ul>
            )}
          </section>
        </>
      )}

      {/* Exam date setting */}
      <section
        aria-label="會考日期設定"
        className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
      >
        <h2 className="font-black">會考日期</h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          目前倒數以 {props.examDate} 為準。正式日期公告後可以在這裡調整。
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label htmlFor="exam-date" className="sr-only">
            會考日期
          </label>
          <input
            id="exam-date"
            {...FIELDS.updateExamDate.examDate}
            type="date"
            value={examValue}
            onChange={(e) => setExamInput(e.target.value)}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5"
          />
          <button
            type="button"
            aria-label="儲存會考日期"
            disabled={examMut.isPending || examValue === props.examDate}
            onClick={() => examMut.mutate(examValue)}
            className="rounded-xl bg-[#1e2a3a] px-4 py-2.5 font-bold text-white disabled:opacity-40"
          >
            {examMut.isPending ? "儲存中…" : "儲存"}
          </button>
        </div>
        {examMsg && <p className="mt-2 text-sm text-[var(--dim)]">{examMsg}</p>}
      </section>

      {/* Cloud sync (Firebase) */}
      <CloudSyncCard />

      {/* Backup & restore learning data */}
      <section
        aria-label="備份與還原學習紀錄"
        className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
      >
        <h2 className="font-black">備份與還原學習紀錄</h2>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          所有刷題與錯題紀錄都存在這台裝置的瀏覽器裡。換電腦／平板或清快取前，可以先匯出備份檔保存；需要時再匯入還原。
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            aria-label="匯出學習紀錄備份"
            onClick={() => {
              const prefix = "cap_tutor_v26_db_";
              const tables: Record<string, string> = {};
              for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.startsWith(prefix)) {
                  const v = localStorage.getItem(k);
                  if (v != null) tables[k] = v;
                }
              }
              const blob = new Blob([JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), tables }, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `cap-tutor-backup-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="rounded-xl bg-[#1e2a3a] px-4 py-2.5 text-sm font-bold text-white"
          >
            匯出備份（JSON）
          </button>
          <label className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-4 py-2.5 text-sm font-bold">
            匯入還原
            <input
              type="file"
              accept="application/json,.json"
              aria-label="匯入學習紀錄備份"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  try {
                    const parsed = JSON.parse(String(reader.result ?? ""));
                    const tables = parsed?.tables;
                    if (!tables || typeof tables !== "object") throw new Error("格式不符");
                    const prefix = "cap_tutor_v26_db_";
                    const entries = Object.entries(tables).filter(([k]) => k.startsWith(prefix));
                    if (entries.length === 0) throw new Error("找不到學習紀錄資料");
                    for (const [k, v] of entries) {
                      if (typeof v === "string") localStorage.setItem(k, v);
                    }
                    window.location.reload();
                  } catch {
                    setResetMsg("匯入失敗：請確認選擇的是本網站匯出的 JSON 備份檔。");
                  }
                };
                reader.readAsText(file);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </section>

      {/* Reset all learning data — danger zone, two-step confirm */}
      <section
        aria-label="重置全部學習數據"
        className="mt-6 rounded-2xl border-2 border-[var(--bad)] bg-[var(--surface)] p-5"
      >
        <h2 className="font-black text-[var(--bad)]">重置全部學習數據</h2>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          把所有作答紀錄、錯題本、連續天數、模擬考成績、英文聽力與寫作紀錄一次清掉，回到 0 題作答、0 筆錯題的乾淨狀態（會考日期設定會保留）。<strong className="text-[var(--text)]">清掉就救不回來</strong>，正式開始使用前、或想重新來過時再用。
        </p>
        {resetStep === 0 ? (
          <button
            type="button"
            aria-label="重置全部學習數據"
            onClick={() => { setResetStep(1); setResetMsg(null); }}
            className="mt-3 rounded-xl border-2 border-[var(--bad)] px-4 py-2.5 font-bold text-[var(--bad)]"
          >
            重置全部學習數據
          </button>
        ) : (
          <div className="mt-3 rounded-xl bg-[var(--bad-soft)] p-4">
            <p className="font-bold">確定要全部清掉嗎？所有學習紀錄會歸 0，這個動作沒辦法復原。</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                aria-label="確定清除全部學習數據"
                disabled={resetMut.isPending}
                onClick={() => resetMut.mutate()}
                className="rounded-xl bg-[var(--bad)] px-4 py-2.5 font-bold text-white disabled:opacity-40"
              >
                {resetMut.isPending ? "清除中…" : "確定清除，全部歸 0"}
              </button>
              <button
                type="button"
                aria-label="取消重置"
                onClick={() => setResetStep(0)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 font-bold"
              >
                取消，先不要
              </button>
            </div>
          </div>
        )}
        {resetMsg && (
          <p className="mt-2 text-sm font-bold" role="status">
            {resetMsg}
          </p>
        )}
      </section>
    </div>
  );
}
