-- ============================================================================
-- CSS Quest: Calamba Integrated School — Research Telemetry Relational Schema
-- Documents the structured schema mirrored by the C++20 engine & CSV exports.
-- ============================================================================

CREATE TABLE IF NOT EXISTS students (
  student_id      VARCHAR(64) PRIMARY KEY,
  student_name    VARCHAR(120) NOT NULL,
  grade_section   VARCHAR(120) NOT NULL,
  avatar_initials VARCHAR(4) NOT NULL,
  xp_total        INTEGER NOT NULL DEFAULT 0,
  rank_level      INTEGER NOT NULL DEFAULT 1,
  hint_tokens     INTEGER NOT NULL DEFAULT 3,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS quest_completions (
  student_id   VARCHAR(64) NOT NULL,
  quest_id     VARCHAR(32) NOT NULL,
  stars        INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 3),
  attempts     INTEGER NOT NULL DEFAULT 1,
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (student_id, quest_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id)
);

CREATE TABLE IF NOT EXISTS lab_verifications (
  student_id  VARCHAR(64) NOT NULL,
  lab_id      VARCHAR(32) NOT NULL, -- hardware | network | server | diagnostic
  passed      BOOLEAN NOT NULL DEFAULT FALSE,
  verified_by VARCHAR(32) NOT NULL DEFAULT 'CPP20_ENGINE',
  verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (student_id, lab_id),
  FOREIGN KEY (student_id) REFERENCES students(student_id)
);

CREATE TABLE IF NOT EXISTS competency_assessments (
  assessment_id INTEGER PRIMARY KEY,
  student_id    VARCHAR(64) NOT NULL,
  mode          VARCHAR(8) NOT NULL CHECK (mode IN ('pre', 'post')),
  total_correct INTEGER NOT NULL,
  total_items   INTEGER NOT NULL,
  total_pct     REAL NOT NULL,
  sop1_1_pct    REAL NOT NULL,
  sop1_2_pct    REAL NOT NULL,
  sop1_3_pct    REAL NOT NULL,
  sop1_4_pct    REAL NOT NULL,
  taken_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(student_id)
);

CREATE TABLE IF NOT EXISTS iso25010_evaluations (
  evaluator_id VARCHAR(64) NOT NULL,
  criterion_id VARCHAR(40) NOT NULL,
  item_id      VARCHAR(16) NOT NULL,
  rating       INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  rated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (evaluator_id, item_id)
);
