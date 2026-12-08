import { useCourseCopy } from './courseCopy';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Layers3, Sparkles, Target } from 'lucide-react';
import { Link, routes, useRoute } from '../../app/router';
import { Notice, Speak } from '../../shared/components/UI';
import { readCheckpoint, writeCheckpoint } from '../../shared/services/checkpoints';
import { course, lessons, type Sentence, type CourseLesson } from './course';
import { CourseNavigation, CourseOverview } from './CourseOverview';
import { LessonPractice } from './LessonPractice';
import { taughtWords, wordTokens } from './lessonVocabulary';
import { lessonStages, pathLinks, readLessonStage, type LessonStage } from './pathLinks';
import { courseState } from './progress';
import { type CourseCompletion, type CourseProgress, type useCourseProgress } from './useCourseProgress';
import { WordLab } from './WordLab';
import { findWord, wordsById } from './words';
import './learning-path.css';

function InteractiveSentence({ text, lessonId, stage }: { text: string; lessonId: string; stage: LessonStage }) {
  const copy = useCourseCopy();
  return <span className="path-example-text" lang="en">{text.split(wordTokens).map((part, index) => {
    const entry = findWord(part);
    return entry ? <Link key={index} href={pathLinks.word(entry.id, lessonId, stage)} aria-label={copy.analysis + ' · ' + part}>{part}</Link> : part;
  })}</span>;
}

function Examples({ examples, lessonId, stage }: { examples: readonly Sentence[]; lessonId: string; stage: LessonStage }) {
  const copy = useCourseCopy();
  return <ul className="analysis-examples">{examples.map(([text, meaning]) => <li key={text}>
    <div><strong><InteractiveSentence text={text} lessonId={lessonId} stage={stage} /></strong><p lang="uz">{meaning}</p></div>
    <Speak text={text} label={copy.listen} />
  </li>)}</ul>;
}

function LessonView({ lesson, progress, stage, checkpointKey, complete }: {
  lesson: CourseLesson; progress: CourseProgress; stage: LessonStage; checkpointKey: string;
  complete: (id: string, attemptId: string) => Promise<CourseCompletion>;
}) {
  const copy = useCourseCopy();
  const id = useId();
  const stageIndex = lessonStages.findIndex(({ id }) => id === stage);
  const previous = lessonStages[stageIndex - 1];
  const next = lessonStages[stageIndex + 1];
  const previousStage = useRef(stage);
  const activePanel = useRef<HTMLDivElement>(null);
  const [savedAttemptId] = useState(() => readCheckpoint<string>(checkpointKey + '.attempt'));
  const attemptId = useRef(savedAttemptId);
  const completionRequest = useRef(false);
  const [result, setResult] = useState<CourseCompletion>();
  const [saving, setSaving] = useState(false);
  const finished = result && 'progress' in result ? result.progress : undefined;
  const unit = course.find((item) => item.level === lesson.level);
  const fresh = taughtWords.get(lesson.id) ?? [];
  const analyses = new Set([...fresh.map((word) => word.id), ...lesson.expressions ?? []]);
  const done = progress.completed.includes(lesson.id);
  const openStatus = done ? copy.statuses.done : lesson.id === progress.nextLessonId ? copy.currentLesson : copy.statuses.review;

  useLayoutEffect(() => {
    if (previousStage.current === stage) return;
    previousStage.current = stage;
    activePanel.current?.focus();
  }, [stage]);

  useLayoutEffect(() => {
    if (!finished) writeCheckpoint(checkpointKey, stage);
  }, [checkpointKey, finished, stage]);

  async function finish() {
    if (completionRequest.current || finished) return;
    completionRequest.current = true;
    setSaving(true);
    setResult(undefined);
    const idempotencyKey = attemptId.current ??= crypto.randomUUID();
    writeCheckpoint(checkpointKey + '.attempt', idempotencyKey);
    const outcome = await complete(lesson.id, idempotencyKey);
    completionRequest.current = false;
    setSaving(false);
    setResult(outcome);
    if ('progress' in outcome) {
      writeCheckpoint(checkpointKey);
      writeCheckpoint(checkpointKey + '.attempt');
      writeCheckpoint(checkpointKey + '.practice');
      requestAnimationFrame(() => document.getElementById(id + '-finished')?.focus());
    }
  }

  return <>
    <Link className="course-back" href={pathLinks.lessons}><ArrowLeft size={16} aria-hidden="true" /> {copy.lessons}</Link>
    {finished ? <section className="course-panel path-completion">
      <span className="path-success-icon"><Check size={32} aria-hidden="true" /></span>
      <h1 id={id + '-finished'} tabIndex={-1}>{copy.completed}</h1>
      <p>{copy.completionDetail}</p>
      <div className="course-actions">
        <Link className="course-button" href={routes.vocabulary + '?level=all&from=lesson'}>{copy.wordsLink}</Link>
        {finished.nextLessonId ? <Link className="course-button filled" href={pathLinks.lesson(finished.nextLessonId)}>{copy.nextLesson} <ArrowRight size={16} aria-hidden="true" /></Link>
          : <Link className="course-button filled" href={pathLinks.root}>{copy.path}</Link>}
      </div>
    </section> : <>
      <header className="course-heading">
        <div className="course-heading-meta"><span className="course-pill">{lesson.level}</span><small>{unit?.title}</small><span className="course-chip">{openStatus}</span></div>
        <h1>{lesson.title}</h1>
        <p>{unit?.description}</p>
        <small className="course-lesson-meta"><BookOpen size={15} aria-hidden="true" />{fresh.length} {copy.words}</small>
      </header>
      <nav className="course-panel course-lesson-tabs" aria-label={copy.stages}>
        {lessonStages.map(({ id: section }, index) => <Link key={section} id={id + '-step-' + index}
          href={pathLinks.lesson(lesson.id, section)} aria-current={stage === section ? 'step' : undefined}>
          <span aria-hidden="true">{index + 1}</span> {copy.lessonStages[index][0]}
        </Link>)}
      </nav>
      <div className="course-lesson-panel" ref={activePanel} role="region" aria-labelledby={id + '-step-' + stageIndex} tabIndex={-1}>
        {stage === 'intro' && <>
          <div className="course-lesson-intro">
            <section className="course-panel analysis-section">
              <h2><Target size={17} aria-hidden="true" /> {copy.objectives}</h2>
              <ul className="course-objectives">
                <li lang="uz"><Check size={16} aria-hidden="true" />{lesson.takeaway}</li>
                <li><Check size={16} aria-hidden="true" />{copy.analyse}</li>
                <li><Check size={16} aria-hidden="true" />{copy.exercise}</li>
              </ul>
            </section>
            <section className="course-panel analysis-section"><h2><Layers3 size={17} aria-hidden="true" /> {copy.structure}</h2>
              <ol className="course-lesson-outline">{copy.descriptions.map((description, position) => <li key={description}>
                <Link href={pathLinks.lesson(lesson.id, lessonStages[position + 1].id)}><span className="course-pill">{position + 1}</span>
                  <span><strong>{copy.lessonStages[position + 1][0]}</strong><small>{description}</small></span><ArrowRight size={16} aria-hidden="true" /></Link>
              </li>)}</ol>
            </section>
          </div>
          <div className="course-panel analysis-section">
            <div className="course-section-top"><h2>{copy.lessonWords}</h2><small>{copy.chooseWord}</small></div>
            <div className="course-lesson-words">{fresh.map((word) => <Link key={word.id} href={pathLinks.word(word.id, lesson.id)}>
              <span><strong lang="en">{word.original}</strong><small lang="uz">{word.translation}</small></span><Sparkles size={16} aria-hidden="true" />
            </Link>)}</div>
          </div>
        </>}
        {stage === 'vocabulary' && <section className="course-panel analysis-section">
          <h2>{copy.examples}</h2><Examples examples={lesson.examples} lessonId={lesson.id} stage={stage} />
        </section>}
        {stage === 'grammar' && <>
          <section className="course-panel analysis-section"><h2>{copy.rule}</h2><p lang="uz">{lesson.rule}</p><p className="analysis-note" lang="uz">{lesson.takeaway}</p></section>
          <section className="course-panel analysis-section"><h2>{copy.mistake}</h2>
            <del lang="en">{lesson.mistake[0]}</del><p><InteractiveSentence text={lesson.mistake[1]} lessonId={lesson.id} stage={stage} /></p><p lang="uz">{lesson.mistake[2]}</p>
          </section>
        </>}
        {stage === 'word-analysis' && <section className="course-panel analysis-section">
          <h2>{copy.expressions}</h2><p>{copy.openWord}</p>
          <div className="course-lesson-words">{[...analyses].map((wordId) => {
            const word = wordsById.get(wordId);
            return word && <Link key={wordId} href={pathLinks.word(wordId, lesson.id, stage)}><span><strong lang="en">{word.original}</strong><small>{word.role}</small></span><Sparkles size={16} aria-hidden="true" /></Link>;
          })}</div>
          <Examples examples={lesson.examples} lessonId={lesson.id} stage={stage} />
        </section>}
        <div hidden={stage !== 'practice'}>
          <LessonPractice lesson={lesson} checkpointKey={checkpointKey + '.practice'} backHref={pathLinks.lesson(lesson.id, 'word-analysis')}
            onComplete={() => void finish()} saving={saving} error={result && 'error' in result ? result.error : undefined} />
        </div>
        {next && <footer className="course-step-actions">
          {previous && <Link className="course-button" href={pathLinks.lesson(lesson.id, previous.id)}>
            <ArrowLeft size={16} aria-hidden="true" /> {copy.lessonStages[stageIndex - 1][0]}
          </Link>}
          <Link className="course-button filled course-step-next" href={pathLinks.lesson(lesson.id, next.id)}>
            {copy.lessonStages[stageIndex + 1][1]} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </footer>}
      </div>
    </>}
  </>;
}

export function LearningPathPage({ path, userId, course: state, streak }: {
  path: string; userId: string; course: ReturnType<typeof useCourseProgress>; streak?: number;
}) {
  const copy = useCourseCopy();
  const { searchParams } = useRoute();
  const [, section, id, ...extra] = path.slice(pathLinks.root.length).split('/');
  const lesson = section === 'lesson' && !extra.length ? lessons.find((item) => item.id === id) : undefined;
  const word = section === 'word' && id && !extra.length ? wordsById.get(id) : undefined;
  const { progress, error, retry, complete } = state;
  let content;
  if ((section === 'word' && !id) || word) content = progress ? <WordLab entry={word} unlockedLevel={progress.unlockedLevel} />
    : <><CourseNavigation active="lab" />{!error && <p role="status">{copy.loadingLab}</p>}</>;
  else if (section && !lesson && !(section === 'lessons' && !id)) content = <><CourseNavigation active="overview" /><h1>{copy.notFound}</h1></>;
  else if (!progress) content = <><CourseNavigation active={section === 'lessons' || lesson ? 'lessons' : 'overview'} />
    {!error && <p role="status">{copy.loadingPath}</p>}</>;
  else if (!lesson) content = <CourseOverview key={section ?? 'overview'} progress={progress} listing={section === 'lessons'} streak={streak} />;
  else if (courseState(progress.startLevel, progress.completed).isOpen(lesson)) {
    const replay = progress.completed.includes(lesson.id) && searchParams.get('practice') === '1';
    const checkpointKey = `leximind.lesson.v1.${userId}.${lesson.id}`;
    const savedStage = readLessonStage(readCheckpoint<string>(checkpointKey) ?? null);
    const stage = readLessonStage(searchParams.get('step'), replay ? 'practice' : savedStage);
    content = <LessonView key={lesson.id} lesson={lesson} progress={progress} stage={stage} checkpointKey={checkpointKey} complete={complete} />;
  } else content = <><CourseNavigation active="lessons" /><h1>{copy.locked}</h1><p>{copy.lockedHint}</p></>;

  return <div className="container screen inner-screen course-workspace learning-path">
    {error && <div className="notice-stack"><Notice error>{error}</Notice>
      {!progress && <button type="button" className="course-button" onClick={retry}>{copy.retry}</button>}</div>}
    {content}
  </div>;
}
