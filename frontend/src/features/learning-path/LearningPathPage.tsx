import { useId, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Layers3, Sparkles, Target } from 'lucide-react';
import { Link, routes, useRoute } from '../../app/router';
import { Notice, Speak } from '../../shared/components/UI';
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

const descriptions = ['Talaffuz va ma’no', 'Qoidalar sodda tilda', 'O‘zak, qo‘shimcha va shakllar', '3 ta interaktiv mashq'] as const;

function InteractiveSentence({ text, lessonId, stage }: { text: string; lessonId: string; stage: LessonStage }) {
  return <span className="path-example-text" lang="en">{text.split(wordTokens).map((part, index) => {
    const entry = findWord(part);
    return entry ? <Link key={index} href={pathLinks.word(entry.id, lessonId, stage)} aria-label={part + ' so‘zining tahlili'}>{part}</Link> : part;
  })}</span>;
}

function Examples({ examples, lessonId, stage }: { examples: readonly Sentence[]; lessonId: string; stage: LessonStage }) {
  return <ul className="analysis-examples">{examples.map(([text, meaning]) => <li key={text}>
    <div><strong><InteractiveSentence text={text} lessonId={lessonId} stage={stage} /></strong><p>{meaning}</p></div>
    <Speak text={text} label="Gap talaffuzini tinglash" />
  </li>)}</ul>;
}

function LessonView({ lesson, progress, stage, complete }: {
  lesson: CourseLesson; progress: CourseProgress; stage: LessonStage; complete: (id: string, attemptId: string) => Promise<CourseCompletion>;
}) {
  const id = useId();
  const stageIndex = lessonStages.findIndex(({ id }) => id === stage);
  const previous = lessonStages[stageIndex - 1];
  const next = lessonStages[stageIndex + 1];
  const previousStage = useRef(stage);
  const activePanel = useRef<HTMLDivElement>(null);
  const attemptId = useRef<string>(null);
  const [result, setResult] = useState<CourseCompletion>();
  const [saving, setSaving] = useState(false);
  const finished = result && 'progress' in result ? result.progress : undefined;
  const unit = course.find((item) => item.level === lesson.level);
  const fresh = taughtWords.get(lesson.id) ?? [];
  const analyses = new Set([...fresh.map((word) => word.id), ...lesson.expressions ?? []]);
  const done = progress.completed.includes(lesson.id);
  const openStatus = done ? 'Bajarilgan' : lesson.id === progress.nextLessonId ? 'Joriy dars' : 'Takrorlash';

  useLayoutEffect(() => {
    if (previousStage.current === stage) return;
    previousStage.current = stage;
    activePanel.current?.focus();
  }, [stage]);

  async function finish() {
    if (saving) return;
    setSaving(true);
    setResult(undefined);
    attemptId.current ??= crypto.randomUUID();
    const outcome = await complete(lesson.id, attemptId.current);
    setSaving(false);
    setResult(outcome);
    if ('progress' in outcome) requestAnimationFrame(() => document.getElementById(id + '-finished')?.focus());
  }

  return <>
    <Link className="course-back" href={pathLinks.lessons}><ArrowLeft size={16} aria-hidden="true" /> Darslar</Link>
    {finished ? <section className="course-panel path-completion">
      <span className="path-success-icon"><Check size={32} aria-hidden="true" /></span>
      <h1 id={id + '-finished'} tabIndex={-1}>Dars yakunlandi!</h1>
      <p>Uchala mashqni to‘g‘ri bajardingiz. Yangi so‘zlarni lug‘atda qayta ko‘rishingiz mumkin.</p>
      <div className="course-actions">
        <Link className="course-button" href={routes.vocabulary + '?level=all&from=lesson'}>Dars so‘zlarini ko‘rish</Link>
        {finished.nextLessonId ? <Link className="course-button filled" href={pathLinks.lesson(finished.nextLessonId)}>Navbatdagi dars <ArrowRight size={16} aria-hidden="true" /></Link>
          : <Link className="course-button filled" href={pathLinks.root}>O‘quv yo‘li</Link>}
      </div>
    </section> : <>
      <header className="course-heading">
        <div className="course-heading-meta"><span className="course-pill">{lesson.level}</span><small>{unit?.title}</small><span className="course-chip">{openStatus}</span></div>
        <h1>{lesson.title}</h1>
        <p>{unit?.description}</p>
        <small className="course-lesson-meta"><BookOpen size={15} aria-hidden="true" />{fresh.length} yangi so‘z va ibora</small>
      </header>
      <nav className="course-panel course-lesson-tabs" aria-label="Dars bosqichlari">
        {lessonStages.map(({ id: section, label }, index) => <Link key={section} id={id + '-step-' + index}
          href={pathLinks.lesson(lesson.id, section)} aria-current={stage === section ? 'step' : undefined}>
          <span aria-hidden="true">{index + 1}</span> {label}
        </Link>)}
      </nav>
      <div className="course-lesson-panel" ref={activePanel} role="region" aria-labelledby={id + '-step-' + stageIndex} tabIndex={-1}>
        {stage === 'intro' && <>
          <div className="course-lesson-intro">
            <section className="course-panel analysis-section">
              <h2><Target size={17} aria-hidden="true" /> Bu darsda nimalarni o‘rganasiz</h2>
              <ul className="course-objectives">
                <li><Check size={16} aria-hidden="true" />{lesson.takeaway}</li>
                <li><Check size={16} aria-hidden="true" />Gaplardagi yangi so‘zlarni tahlil qilasiz.</li>
                <li><Check size={16} aria-hidden="true" />Gap tuzish va tarjima mashqlarini bajarasiz.</li>
              </ul>
            </section>
            <section className="course-panel analysis-section"><h2><Layers3 size={17} aria-hidden="true" /> Dars tarkibi</h2>
              <ol className="course-lesson-outline">{descriptions.map((description, position) => <li key={description}>
                <Link href={pathLinks.lesson(lesson.id, lessonStages[position + 1].id)}><span className="course-pill">{position + 1}</span>
                  <span><strong>{lessonStages[position + 1].label}</strong><small>{description}</small></span><ArrowRight size={16} aria-hidden="true" /></Link>
              </li>)}</ol>
            </section>
          </div>
          <div className="course-panel analysis-section">
            <div className="course-section-top"><h2>Dars so‘zlari</h2><small>So‘zni bosib, tahlilni ko‘ring</small></div>
            <div className="course-lesson-words">{fresh.map((word) => <Link key={word.id} href={pathLinks.word(word.id, lesson.id)}>
              <span><strong lang="en">{word.original}</strong><small>{word.translation}</small></span><Sparkles size={16} aria-hidden="true" />
            </Link>)}</div>
          </div>
        </>}
        {stage === 'vocabulary' && <section className="course-panel analysis-section">
          <h2>Misollar va talaffuz</h2><Examples examples={lesson.examples} lessonId={lesson.id} stage={stage} />
        </section>}
        {stage === 'grammar' && <>
          <section className="course-panel analysis-section"><h2>Qoida qanday ishlaydi?</h2><p>{lesson.rule}</p><p className="analysis-note">{lesson.takeaway}</p></section>
          <section className="course-panel analysis-section"><h2>Ko‘p uchraydigan xato</h2>
            <del lang="en">{lesson.mistake[0]}</del><p><InteractiveSentence text={lesson.mistake[1]} lessonId={lesson.id} stage={stage} /></p><p>{lesson.mistake[2]}</p>
          </section>
        </>}
        {stage === 'word-analysis' && <section className="course-panel analysis-section">
          <h2>So‘z va iboralar</h2><p>Qo‘shimcha yoki birikmaning vazifasini ko‘rish uchun so‘zni oching.</p>
          <div className="course-lesson-words">{[...analyses].map((wordId) => {
            const word = wordsById.get(wordId);
            return word && <Link key={wordId} href={pathLinks.word(wordId, lesson.id, stage)}><span><strong lang="en">{word.original}</strong><small>{word.role}</small></span><Sparkles size={16} aria-hidden="true" /></Link>;
          })}</div>
          <Examples examples={lesson.examples} lessonId={lesson.id} stage={stage} />
        </section>}
        <div hidden={stage !== 'practice'}>
          <LessonPractice lesson={lesson} backHref={pathLinks.lesson(lesson.id, 'word-analysis')}
            onComplete={() => void finish()} saving={saving} error={result && 'error' in result ? result.error : undefined} />
        </div>
        {next && <footer className="course-step-actions">
          {previous && <Link className="course-button" href={pathLinks.lesson(lesson.id, previous.id)}>
            <ArrowLeft size={16} aria-hidden="true" /> {previous.label}
          </Link>}
          <Link className="course-button filled course-step-next" href={pathLinks.lesson(lesson.id, next.id)}>
            {next.nextAction} <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </footer>}
      </div>
    </>}
  </>;
}

export function LearningPathPage({ path, course: state, streak }: { path: string; course: ReturnType<typeof useCourseProgress>; streak?: number }) {
  const { searchParams } = useRoute();
  const [, section, id, ...extra] = path.slice(pathLinks.root.length).split('/');
  const lesson = section === 'lesson' && !extra.length ? lessons.find((item) => item.id === id) : undefined;
  const word = section === 'word' && id && !extra.length ? wordsById.get(id) : undefined;
  const { progress, error, retry, complete } = state;
  let content;
  if ((section === 'word' && !id) || word) content = progress ? <WordLab entry={word} unlockedLevel={progress.unlockedLevel} />
    : <><CourseNavigation active="lab" />{!error && <p role="status">So‘z laboratoriyasi yuklanmoqda…</p>}</>;
  else if (section && !lesson && !(section === 'lessons' && !id)) content = <><CourseNavigation active="overview" /><h1>Sahifa topilmadi</h1></>;
  else if (!progress) content = <><CourseNavigation active={section === 'lessons' || lesson ? 'lessons' : 'overview'} />
    {!error && <p role="status">O‘quv yo‘li yuklanmoqda…</p>}</>;
  else if (!lesson) content = <CourseOverview key={section ?? 'overview'} progress={progress} listing={section === 'lessons'} streak={streak} />;
  else if (courseState(progress.startLevel, progress.completed).isOpen(lesson)) {
    const replay = progress.completed.includes(lesson.id) && searchParams.get('practice') === '1';
    const stage = readLessonStage(searchParams.get('step'), replay ? 'practice' : 'intro');
    content = <LessonView key={lesson.id} lesson={lesson} progress={progress} stage={stage} complete={complete} />;
  } else content = <><CourseNavigation active="lessons" /><h1>Dars qulflangan</h1><p>Bu dars ochilishi uchun navbatdagi darsni yakunlang.</p></>;

  return <div className="container screen inner-screen course-workspace learning-path">
    {error && <div className="notice-stack"><Notice error>{error}</Notice>
      {!progress && <button type="button" className="course-button" onClick={retry}>Qayta urinish</button>}</div>}
    {content}
  </div>;
}
