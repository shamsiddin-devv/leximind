CREATE TABLE course_lesson_attempts (
  user_id uuid NOT NULL,
  id uuid NOT NULL,
  lesson_id text NOT NULL,
  repetition boolean NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, id),
  FOREIGN KEY (user_id, lesson_id) REFERENCES user_course_lessons(user_id, lesson_id) ON DELETE CASCADE
);

CREATE INDEX course_lesson_attempts_user_date ON course_lesson_attempts(user_id, completed_at) WHERE repetition;
CREATE INDEX user_course_lessons_user_date ON user_course_lessons(user_id, completed_at);
