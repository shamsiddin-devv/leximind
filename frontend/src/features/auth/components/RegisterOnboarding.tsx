import { useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Flag, Flame, Globe, Languages, Leaf, Rocket, RotateCcw, Send, X, Zap, type LucideIcon } from 'lucide-react';
import { Link, routes } from '../../../app/router';
import { useInterfaceLanguage } from '../../../app/language';
import { LanguagePicker } from '../../../shared/components/LanguagePicker';
import { authCopy } from '../authCopy';
import { registrationCopy } from '../registrationCopy';
import type { LearningPreferences, Level } from '../../../shared/types/api';

export type RegistrationPreferences = Pick<LearningPreferences, 'dailyStudyMinutes' | 'dailyNewWords'> & {
  studyLevel: Level;
};

const courseIcons: (LucideIcon | undefined)[] = [undefined, Languages, BookOpen, Globe, Flag, Languages];
const goals = [
  { minutes: 5, icon: Leaf }, { minutes: 10, icon: Zap },
  { minutes: 15, icon: Flame }, { minutes: 20, icon: Rocket },
];
const questions = [
  { level: 'A1', prompt: 'She ___ a student at the university.', choices: ['is', 'are', 'am', 'be'], answer: 0 },
  { level: 'A1', prompt: 'I ___ coffee every morning before work.', choices: ['drinks', 'drink', 'drinking', 'drank'], answer: 1 },
  { level: 'A2', prompt: 'They ___ to the cinema yesterday evening.', choices: ['go', 'gone', 'went', 'going'], answer: 2 },
  { level: 'B1', prompt: 'If I ___ more free time, I would travel around Asia.', choices: ['have', 'had', 'will have', 'having'], answer: 1 },
  { level: 'B2', prompt: 'The report ___ by the manager before the meeting started.', choices: ['reviewed', 'was reviewed', 'has review', 'reviewing'], answer: 1 },
  { level: 'C1', prompt: 'Hardly ___ the room when the phone rang.', choices: ['he had entered', 'had he entered', 'did he entered', 'he entered'], answer: 1 },
];
const placements: { level: RegistrationPreferences['studyLevel']; words: number }[] = [
  { level: 'A1', words: 5 },
  { level: 'A2', words: 8 },
  { level: 'B1', words: 10 },
  { level: 'B2', words: 12 },
  { level: 'C1', words: 15 },
];
export function RegisterOnboarding({ renderForm, busy, referred, verification, onEditEmail }: {
  renderForm: (preferences: RegistrationPreferences) => ReactNode;
  busy: boolean;
  referred: boolean;
  verification: ReactNode;
  onEditEmail: () => void;
}) {
  const language = useInterfaceLanguage();
  const copy = registrationCopy[language];
  const { headings } = copy;
  const [detailsStep, setStep] = useState(1);
  const step = verification ? headings.length : detailsStep;
  const [english, setEnglish] = useState(false);
  const [minutes, setMinutes] = useState(10);
  const [answers, setAnswers] = useState<number[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const question = questions[questionIndex];
  const selected = answers[questionIndex];
  const score = answers.filter((answer, index) => questions[index].answer === answer).length;
  const placementIndex = Math.max(0, score - 2);
  const placement = placements[placementIndex];

  function changeStep(next: number) {
    setStep(next);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
  }

  function restartTest() {
    setAnswers([]);
    setQuestionIndex(0);
    changeStep(3);
  }

  function goBack() {
    if (verification) { onEditEmail(); changeStep(5); }
    else if (step === 3 && questionIndex > 0) changeQuestion(questionIndex - 1);
    else changeStep(step - 1);
  }

  function changeQuestion(next: number) {
    setQuestionIndex(next);
    requestAnimationFrame(() => questionHeading.current?.focus());
  }

  function nextQuestion() {
    if (questionIndex < questions.length - 1) changeQuestion(questionIndex + 1);
    else changeStep(4);
  }

  return <div className="welcome-site welcome-registration" lang={language}>
    <header className="welcome-register-header">
      <div className="welcome-register-track">
        {step === 1 ? <Link className="welcome-back-circle" href={routes.login} aria-label={authCopy[language].loginPage}><ArrowLeft size={15} /></Link>
          : <button type="button" className="welcome-back-circle" onClick={goBack} disabled={busy} aria-label={copy.back}><ArrowLeft size={15} /></button>}
        <div className="welcome-step-track" role="progressbar" aria-label={copy.progress} aria-valuemin={1} aria-valuemax={headings.length} aria-valuenow={step}>
          {headings.map(([title], index) => <span key={title} data-reached={index < step || undefined} />)}
        </div>
        <span>{step} / {headings.length}</span><LanguagePicker /><Link className="welcome-register-exit" href={routes.home} aria-label={copy.exit}><X size={17} /></Link>
      </div>
    </header>
    <main className="welcome-register-main" id="main" tabIndex={-1}>
      <div className="welcome-register-heading">
        {referred && (step === 1 || step === 5) && <p className="welcome-referral-note"><Send size={15} aria-hidden="true" /> {copy.referred}</p>}
        <div className="welcome-eyebrow">{copy.step(step)}</div><h1 id="welcome-register-title" ref={heading} tabIndex={-1}>{headings[step - 1][0]}</h1><p>{headings[step - 1][1]}</p>
      </div>
      {step === 1 && <>
        <div className="welcome-options" role="group" aria-label={copy.course}>
          {courseIcons.map((Icon, index) => <button key={index} type="button" disabled={index !== 0}
            aria-pressed={index === 0 && english} onClick={() => setEnglish(true)}>
            <span className="welcome-tile-icon">{Icon ? <Icon size={18} /> : 'En'}</span>
            <span><strong>{copy.courses[index]}</strong><small>{index === 0 ? copy.available : copy.unavailable}</small></span>
            {index === 0 && english && <Check size={17} className="welcome-option-check" />}
          </button>)}
        </div>
        <div className="welcome-register-actions"><small>{copy.englishCourse}</small>
          <button className="welcome-button welcome-primary" type="button" disabled={!english} onClick={() => changeStep(2)}>{copy.next} <ArrowRight size={16} /></button>
        </div>
      </>}
      {step === 2 && <>
        <div className="welcome-options" role="group" aria-label={copy.goal}>
          {goals.map(({ minutes: value, icon: Icon }, index) => <button key={value} type="button" aria-pressed={minutes === value} onClick={() => setMinutes(value)}>
            <span className="welcome-tile-icon"><Icon size={18} /></span><span><strong>{copy.goals[index]}</strong><small>{copy.dailyMinutes(value)}</small></span>
            {minutes === value && <Check size={17} className="welcome-option-check" />}
          </button>)}
        </div>
        <div className="welcome-register-actions"><small>{copy.goalHint}</small>
          <button className="welcome-button welcome-primary" type="button" onClick={() => changeStep(3)}>{copy.start} <ArrowRight size={16} /></button>
        </div>
      </>}
      {step === 3 && <div key={questionIndex}>
        <div className="welcome-question-meta"><span>{copy.question} <strong>{questionIndex + 1} / {questions.length}</strong></span><span>{copy.level} {question.level}</span></div>
        <progress className="welcome-question-progress" value={questionIndex + 1} max={questions.length} aria-label={copy.questionProgress} />
        <section className="welcome-question" aria-labelledby="welcome-question">
          <h2 id="welcome-question" lang="en" tabIndex={-1} ref={questionHeading}>{question.prompt}</h2>
          <div className="welcome-answers" role="group" aria-label={copy.choices}>
            {question.choices.map((choice, index) => <button key={choice} type="button" lang="en" disabled={selected !== undefined}
              data-feedback={selected === undefined ? undefined : index === question.answer ? 'correct' : selected === index ? 'wrong' : undefined}
              onClick={() => setAnswers(previous => [...previous, index])}>{choice}{selected !== undefined && index === question.answer && <Check size={16} />}</button>)}
          </div>
          {selected !== undefined && <p className="welcome-answer-feedback" role="status">{selected === question.answer ? copy.correct : copy.answer(question.choices[question.answer])}</p>}
        </section>
        <div className="welcome-register-actions"><small>{copy.testHint}</small>
          <button className="welcome-button welcome-primary" type="button" disabled={selected === undefined} onClick={nextQuestion}>
            {questionIndex === questions.length - 1 ? copy.results : copy.nextQuestion} <ArrowRight size={16} />
          </button>
        </div>
      </div>}
      {step === 4 && <>
        <section className="welcome-placement">
          <div className="welcome-placement-top"><div className="welcome-placement-ring"><strong>{placement.level}</strong><small>{copy.level}</small></div>
            <div><span className="welcome-eyebrow">{score} / {questions.length} {copy.correctCount}</span><h2>{copy.placements[placementIndex]}</h2>
              <p>{copy.resultHint}</p></div>
          </div>
          <dl>{[[copy.language, copy.courses[0]], [copy.goal, copy.minutes(minutes)], [copy.words, copy.dailyWords(placement.words)]].map(([label, value]) =>
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </section>
        <div className="welcome-register-actions"><button className="welcome-button" type="button" onClick={restartTest}><RotateCcw size={15} />{copy.restart}</button>
          <button className="welcome-button welcome-primary" type="button" onClick={() => changeStep(5)}>{copy.create} <ArrowRight size={16} /></button>
        </div>
      </>}
      {verification}
      {step === 5 && renderForm({ dailyStudyMinutes: minutes, dailyNewWords: placement.words, studyLevel: placement.level })}
    </main>
  </div>;
}
