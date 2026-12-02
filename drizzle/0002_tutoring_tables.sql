DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE study_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subject TEXT NOT NULL,
  mode TEXT NOT NULL,
  planned_minutes INTEGER NOT NULL,
  total_questions INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  elapsed_seconds INTEGER NOT NULL DEFAULT 0,
  completed INTEGER NOT NULL DEFAULT 0,
  date_key TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  completed_at INTEGER
);
--> statement-breakpoint
CREATE TABLE attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  question_key TEXT NOT NULL,
  subject TEXT NOT NULL,
  chapter TEXT NOT NULL,
  is_correct INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE mistakes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  question_key TEXT NOT NULL UNIQUE,
  subject TEXT NOT NULL,
  chapter TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  wrong_count INTEGER NOT NULL DEFAULT 1,
  last_wrong_at INTEGER NOT NULL,
  next_due TEXT NOT NULL,
  mastered_at INTEGER
);
--> statement-breakpoint
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE daily_snapshots (
  date_key TEXT PRIMARY KEY,
  mode TEXT NOT NULL,
  focus_subject TEXT NOT NULL,
  streak INTEGER NOT NULL DEFAULT 0,
  due_mistakes INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
