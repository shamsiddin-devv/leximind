import { useCourseCopy } from './courseCopy';
import { useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronRight, Flame, Layers3, LockKeyhole, Map, Play, Sparkles, Target, Trophy } from 'lucide-react';
import { Link } from '../../app/router';
import { levels, type Level } from '../../shared/types/api';
import { course, lessons, type CourseLesson } from './course';
import { taughtWords } from './lessonVocabulary';
import { pathLinks } from './pathLinks';
import type { CourseProgress } from './useCourseProgress';
import './course-workspace.css';

const filters = ['all', 'current', 'done', 'review', 'locked'] as const;
type Filter = (typeof filters)[number];

export function CourseNavigation({ active }: { active: 'overview' | 'lessons' | 'lab' }) {
  const copy = useCourseCopy();
  return <nav className="course-nav" aria-label={copy.navigation}>
    <Link href={pathLinks.root} aria-current={active === 'overview' ? 'page' : undefined}><Map size={16} aria-hidden="true" /> {copy.path}</Link>
    <Link href={pathLinks.lessons} aria-current={active === 'lessons' ? 'page' : undefined}><BookOpen size={16} aria-hidden="true" /> {copy.lessons}</Link>
    <Link href={pathLinks.lab} aria-current={active === 'lab' ? 'page' : undefined}><Sparkles size={16} aria-hidden="true" /> {copy.lab}</Link>
  </nav>;
}

export function CourseHeader({ progress, title, children }: { progress?: CourseProgress; title: string; children?: React.ReactNode }) {
  const copy = useCourseCopy();
  const required = progress ? lessons.filter((lesson) => levels.indexOf(lesson.level) >= levels.indexOf(progress.startLevel)) : [];
  const finished = progress ? required.filter((lesson) => progress.completed.includes(lesson.id)).length : 0;
  return <header className="course-heading">
    {progress && <div className="course-heading-meta"><span className="course-pill"><BookOpen size={14} aria-hidden="true" />{progress.activeLevel} · {copy.levelNames[levels.indexOf(progress.activeLevel)]}</span>
      <small>{finished} / {required.length} · {copy.statuses.done}</small></div>}
    <h1>{title}</h1>
    {children}
  </header>;
}

function lessonStatus(lesson: CourseLesson, progress: CourseProgress): Exclude<Filter, 'all'> {
  if (progress.completed.includes(lesson.id)) return 'done';
  if (progress.nextLessonId === lesson.id) return 'current';
  return levels.indexOf(lesson.level) < levels.indexOf(progress.startLevel) ? 'review' : 'locked';
}

function UnitList({ progress, filter, selectedLevel, showDescription }: {
  progress: CourseProgress; filter: Filter; selectedLevel?: Level; showDescription: boolean;
}) {
  const copy = useCourseCopy();
  const units = course.flatMap((unit, index) => {
    if (selectedLevel && unit.level !== selectedLevel) return [];
    const visible = unit.lessons.filter((lesson) => filter === 'all' || lessonStatus({ ...lesson, level: unit.level }, progress) === filter);
    return visible.length ? [{ ...unit, visible, index }] : [];
  });

  return <section className="course-unit-list" aria-label={copy.unitList}>
    {units.map((unit) => {
      const done = unit.lessons.filter((lesson) => progress.completed.includes(lesson.id)).length;
      return <section className="course-panel course-unit" key={unit.level}>
        <header><span className="course-unit-number">{unit.index + 1}</span><div>
          <h3>{unit.title} <span className="course-chip">{unit.level}</span></h3>
          {showDescription && <p>{unit.description}</p>}
        </div>
          <div className="course-unit-progress"><small>{done} / {unit.lessons.length} {copy.lessonUnit}</small>
            {showDescription && <progress value={done} max={unit.lessons.length} aria-label={copy.progress + ' · ' + unit.title} />}</div></header>
        <ul>{unit.visible.map((item) => {
          const lesson = { ...item, level: unit.level };
          const state = lessonStatus(lesson, progress);
          const Icon = state === 'done' ? Check : state === 'locked' ? LockKeyhole : Play;
          const action = state === 'current' ? copy.continue : copy.statuses[state === 'done' ? 'review' : state];
          const content = <><span className="course-unit-icon"><Icon size={17} aria-hidden="true" /></span>
            <div className="course-row-main"><strong>{item.title}</strong>
              {state === 'done' && <span className="course-pill">{copy.statuses.done}</span>}
              {state === 'current' && <span className="course-pill current">{copy.statuses.current}</span>}
              <small>{copy.lessonLabel} {lessons.findIndex((candidate) => candidate.id === item.id) + 1}
                <span><BookOpen size={13} aria-hidden="true" />{taughtWords.get(item.id)?.length ?? 0} {copy.words}</span></small>
            </div>
            <span className="course-row-action">{action}{state === 'locked' ? <LockKeyhole size={14} aria-hidden="true" /> : <ChevronRight size={15} aria-hidden="true" />}</span></>;
          return <li key={item.id} data-state={state}>{state === 'locked' ? <div className="course-row">{content}</div>
            : <Link className="course-row" href={pathLinks.lesson(item.id)}>{content}</Link>}</li>;
        })}</ul>
      </section>;
    })}
    {!units.length && <p className="course-panel course-empty" role="status">{copy.noLessons}</p>}
  </section>;
}

export function CourseOverview({ progress, streak, listing }: { progress: CourseProgress; streak?: number; listing: boolean }) {
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedLevel, setSelectedLevel] = useState<Level>();
  const copy = useCourseCopy();
  const required = lessons.filter((lesson) => levels.indexOf(lesson.level) >= levels.indexOf(progress.startLevel));
  const done = required.filter((lesson) => progress.completed.includes(lesson.id)).length;
  const percent = required.length ? Math.round(done / required.length * 100) : 0;
  const next = lessons.find((lesson) => lesson.id === progress.nextLessonId);
  const unit = course.find((item) => item.level === progress.activeLevel);
  const goal = levels[levels.indexOf(progress.activeLevel) + 1];

  return <>
    <CourseNavigation active={listing ? 'lessons' : 'overview'} />
    <div className="course-header-row">
      <CourseHeader progress={progress} title={listing ? copy.lessons : copy.path}>
        <p>{listing ? copy.listingIntro : copy.overviewIntro}</p>
      </CourseHeader>
      {!listing && next && <Link className="course-button filled" href={pathLinks.lesson(next.id)}>{copy.continue} <ArrowRight size={16} aria-hidden="true" /></Link>}
    </div>
    {listing ? <div className="course-section-top">
      <div className="course-filters" role="group" aria-label={copy.lessonStatus}>
        {filters.map((id) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{copy.statuses[id]}</button>)}
      </div>
      <small><Layers3 size={16} aria-hidden="true" />{course.length} {copy.units} · {lessons.length} {copy.lessonUnit}</small>
    </div> : <>
      <div className="course-dashboard">
        <section className="course-panel course-current">
          <div className="course-tagline">{next ? copy.currentLesson : copy.courseFinished}{unit && <span> · {unit.title}</span>}</div>
          <h2>{next?.title ?? copy.reviewPrompt}</h2>
          <p>{next?.rule ?? copy.reviewHint}</p>
          {next && <div className="course-current-meta"><span className="course-chip"><BookOpen size={14} aria-hidden="true" />{taughtWords.get(next.id)?.length ?? 0} {copy.words}</span></div>}
          <div className="course-progress-label"><span>{copy.progress}</span><span>{percent}% · {done}/{required.length} {copy.lessonUnit}</span></div>
          <progress value={done} max={required.length || 1} aria-label={copy.progress} />
          <div className="course-actions">
            {next && <Link className="course-button filled" href={pathLinks.lesson(next.id)}>{copy.openLesson} <ArrowRight size={16} aria-hidden="true" /></Link>}
            <Link className="course-button" href={pathLinks.lab}><Sparkles size={16} aria-hidden="true" /> {copy.lab}</Link>
          </div>
        </section>
        <section className="course-panel course-progress-panel" aria-label={copy.summary}>
          <div className="course-progress-summary">
            <div className="course-ring"><svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="43" /><circle cx="50" cy="50" r="43" pathLength="100" strokeDasharray={percent + ' 100'} />
            </svg><div><strong>{percent}%</strong><small>{copy.progressLabel}</small></div></div>
            <dl>
              <div><dt><Trophy size={16} aria-hidden="true" />{copy.statuses.done}</dt><dd>{done} {copy.lessonUnit}</dd></div>
              <div><dt><LockKeyhole size={16} aria-hidden="true" />{copy.left}</dt><dd>{required.length - done} {copy.lessonUnit}</dd></div>
              {streak !== undefined && <div><dt><Flame size={16} aria-hidden="true" />{copy.streak}</dt><dd>{streak} {copy.days}</dd></div>}
            </dl>
          </div>
          {goal && <div className="course-target"><strong><Target size={15} aria-hidden="true" /> {copy.goal} · {goal} {copy.level}</strong>
            <p>{copy.goalHint}</p></div>}
        </section>
      </div>
      <section className="course-panel course-ladder">
        <div className="course-section-top"><h2>{copy.ladder}</h2><small>{copy.levelRange}</small></div>
        <div className="course-levels" role="group" aria-label={copy.levelFilter}>
          {levels.map((level, index) => {
            const state = level === progress.activeLevel ? 'current' : index > levels.indexOf(progress.unlockedLevel) ? 'locked'
              : course[index].lessons.every((lesson) => progress.completed.includes(lesson.id)) ? 'done' : 'review';
            return <button key={level} type="button" aria-pressed={selectedLevel === level} data-current={state === 'current'}
              onClick={() => setSelectedLevel(selectedLevel === level ? undefined : level)}>
              <strong>{level}</strong><span>{copy.levelNames[index]}</span><small>{copy.statuses[state]}</small>
            </button>;
          })}
        </div>
        <p>{copy.ladderHint}</p>
      </section>
      <div className="course-section-top"><h2>{copy.unitList}</h2>
        {selectedLevel && <button className="course-button" type="button" onClick={() => setSelectedLevel(undefined)}>{copy.allLevels}</button>}
      </div>
    </>}
    <UnitList progress={progress} filter={listing ? filter : 'all'} selectedLevel={listing ? undefined : selectedLevel} showDescription={!listing} />
  </>;
}
