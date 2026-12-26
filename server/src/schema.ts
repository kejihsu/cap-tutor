import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const studySessions = sqliteTable("study_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subject: text("subject").notNull(),
  mode: text("mode").notNull(), // diagnostic | practice | review
  plannedMinutes: integer("planned_minutes").notNull(),
  totalQuestions: integer("total_questions").notNull().default(0),
  correctCount: integer("correct_count").notNull().default(0),
  elapsedSeconds: integer("elapsed_seconds").notNull().default(0),
  blurCount: integer("blur_count").notNull().default(0),
  blurSeconds: integer("blur_seconds").notNull().default(0),
  idlePauseCount: integer("idle_pause_count").notNull().default(0),
  completed: integer("completed").notNull().default(0),
  dateKey: text("date_key").notNull(), // YYYY-MM-DD in Asia/Taipei
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  completedAt: integer("completed_at", { mode: "timestamp_ms" }),
});

export const attempts = sqliteTable("attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sessionId: integer("session_id").notNull(),
  questionKey: text("question_key").notNull(),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull(),
  isCorrect: integer("is_correct").notNull(),
  spentSeconds: integer("spent_seconds").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const mistakes = sqliteTable("mistakes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  questionKey: text("question_key").notNull().unique(),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull(),
  status: text("status", { enum: ["open", "mastered"] })
    .notNull()
    .default("open"),
  // Why the student got it wrong, tagged by the student in the lesson or
  // the mistake book: concept 觀念不清 / careless 粗心計算 / misread 題意
  // 看錯 / vocab 單字名詞不懂 / timeout 時間不夠 / untagged 未標記.
  reason: text("reason", {
    enum: ["concept", "careless", "misread", "vocab", "timeout", "untagged"],
  })
    .notNull()
    .default("untagged"),
  wrongCount: integer("wrong_count").notNull().default(1),
  lastWrongAt: integer("last_wrong_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  nextDue: text("next_due").notNull(), // YYYY-MM-DD in Asia/Taipei
  masteredAt: integer("mastered_at", { mode: "timestamp_ms" }),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const dailySnapshots = sqliteTable("daily_snapshots", {
  dateKey: text("date_key").primaryKey(),
  mode: text("mode").notNull(), // light | full | rest
  focusSubject: text("focus_subject").notNull(),
  streak: integer("streak").notNull().default(0),
  dueMistakes: integer("due_mistakes").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const mockExams = sqliteTable("mock_exams", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  scope: text("scope").notNull(), // single | mixed
  subject: text("subject"), // null for mixed
  level: text("level").notNull(), // quick | standard | full
  timeLimitMinutes: integer("time_limit_minutes").notNull(),
  totalQuestions: integer("total_questions").notNull().default(0),
  correctCount: integer("correct_count").notNull().default(0),
  elapsedSeconds: integer("elapsed_seconds").notNull().default(0),
  blurCount: integer("blur_count").notNull().default(0),
  blurSeconds: integer("blur_seconds").notNull().default(0),
  idlePauseCount: integer("idle_pause_count").notNull().default(0),
  completed: integer("completed").notNull().default(0),
  dateKey: text("date_key").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  completedAt: integer("completed_at", { mode: "timestamp_ms" }),
});

export const mockAttempts = sqliteTable("mock_attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  examId: integer("exam_id").notNull(),
  questionKey: text("question_key").notNull(),
  subject: text("subject").notNull(),
  chapter: text("chapter").notNull(),
  chosenIndex: integer("chosen_index").notNull(), // -1 = unanswered
  isCorrect: integer("is_correct").notNull(),
  spentSeconds: integer("spent_seconds").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const englishWritings = sqliteTable("english_writings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  promptId: text("prompt_id").notNull(),
  promptTitle: text("prompt_title").notNull(),
  content: text("content").notNull(),
  wordCount: integer("word_count").notNull().default(0),
  score: integer("score").notNull().default(0), // 1..5
  feedbackJson: text("feedback_json").notNull().default("{}"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const englishPracticeLogs = sqliteTable("english_practice_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  skill: text("skill").notNull(), // listening | speaking | reading | writing
  itemId: text("item_id").notNull(),
  title: text("title").notNull(),
  score: integer("score").notNull().default(0), // 0..100 accuracy-like score
  detail: text("detail").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
