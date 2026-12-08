import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, BookOpenCheck } from 'lucide-react';
import { useInterfaceLanguage } from '../../../app/language';
import { Link, routes } from '../../../app/router';
import { Notice } from '../../../shared/components/UI';
import { api, ApiError } from '../../../shared/services/api';
import { levels, type Level } from '../../../shared/types/api';
import { cefrCopy } from '../cefrCopy';
import './CefrAssessment.css';

type Section = 'grammar' | 'vocabulary' | 'reading';
type Promotion = { from: Level; target: Level };
type Question = { prompt: string; options: string[]; passage?: string; section: Section };
type Round = { id: string; payload: { promotion: Promotion; questions: Question[] } };
type Outcome = {
  correctCount: number; totalQuestion: number; resultingLevel: Level;
  promotion: Promotion & { passed: boolean; sections: { section: Section; correctCount: number; total: number }[] };
};

export function CefrAssessment({ token, level, onDone, onSessionLost }: {
  token: string; level?: Level; onDone: () => void; onSessionLost: () => void;
}) {
  const copy = cefrCopy[useInterfaceLanguage()];
  const [round, setRound] = useState<Round>();
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [outcome, setOutcome] = useState<Outcome>();
  const [errorStatus, setErrorStatus] = useState<number>();
  const [busy, setBusy] = useState(false);
  const request = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const currentLevel = outcome?.resultingLevel ?? level;
  const target = currentLevel ? levels[levels.indexOf(currentLevel) + 1] : undefined;
  const question = round?.payload.questions[index];
  const total = round?.payload.questions.length ?? 0;
  const last = index + 1 === total;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => { heading.current?.focus(); }, [round, index, outcome]);

  async function run<T>(path: string, receive: (value: T) => void, body?: { answers: string[] }) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setErrorStatus(undefined);
    try {
      const value = await api<T>(path, { token, method: 'POST', body, signal: controller.signal });
      if (!controller.signal.aborted) receive(value);
    } catch (failure) {
      if (controller.signal.aborted) return;
      if (failure instanceof ApiError && failure.status === 401) onSessionLost();
      else {
        const status = failure instanceof ApiError ? failure.status : 0;
        setErrorStatus(status);
        if (status === 409) onDone();
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  function start() {
    void run<Round>('/assessments/promotion', (value) => {
      setAnswers(Array.from({ length: value.payload.questions.length }, () => ''));
      setIndex(0);
      setOutcome(undefined);
      setRound(value);
    });
  }

  function setAnswer(value: string) {
    setAnswers((previous) => previous.map((answer, position) => position === index ? value : answer));
  }

  function advance(event: FormEvent) {
    event.preventDefault();
    if (!round || busy || !answers[index]?.trim()) return;
    if (!last) { setIndex(index + 1); return; }
    void run<Outcome>(`/assessments/${round.id}/submit`, (value) => {
      setOutcome(value);
      onDone();
    }, { answers });
  }

  return <div className="container screen cefr-assessment">
    <Link className="cefr-back" href={routes.settingsLearning}><ArrowLeft size={17} aria-hidden="true" /> {copy.back}</Link>
    {errorStatus !== undefined && <Notice error>
      {errorStatus === 409 ? copy.conflict : errorStatus === 429 ? copy.rateLimited : copy.requestFailed}
    </Notice>}
    {outcome ? <section className="panel cefr-panel" aria-labelledby="cefr-heading">
      <BookOpenCheck className="cefr-icon" size={28} aria-hidden="true" />
      <h1 id="cefr-heading" ref={heading} tabIndex={-1}>{outcome.promotion.passed ? copy.pass(outcome.resultingLevel) : copy.fail}</h1>
      <strong className="cefr-total">{outcome.correctCount} / {outcome.totalQuestion}</strong>
      {!outcome.promotion.passed && <p>{copy.retained(outcome.resultingLevel)}</p>}
      <dl className="cefr-breakdown">{outcome.promotion.sections.map((item) => <div key={item.section}>
        <dt>{copy[item.section]}</dt><dd>{item.correctCount} / {item.total}</dd>
      </div>)}</dl>
      <div className="cefr-actions">
        <Link className="button secondary" href={routes.settingsLearning}>{copy.back}</Link>
        {!outcome.promotion.passed && <button type="button" className="button primary" onClick={start} disabled={busy}>{busy ? copy.waiting : copy.retry}</button>}
      </div>
    </section> : question && round ? <section className="panel cefr-panel" aria-labelledby="cefr-heading">
      <header className="cefr-progress-heading">
        <h1 id="cefr-heading" ref={heading} tabIndex={-1}>{copy[question.section]}</h1>
        <span className="learning-level-badge">{round.payload.promotion.target} · {index + 1} / {total}</span>
      </header>
      <progress aria-label={copy.progress} max={total} value={answers.filter((answer) => answer.trim()).length} />
      {question.passage && <blockquote className="cefr-passage" lang="en" aria-label={copy.passage}>{question.passage}</blockquote>}
      <form aria-labelledby="cefr-heading" onSubmit={advance}>
        <fieldset key={index}>
          <legend lang="en">{question.prompt}</legend>
          {question.options.length ? <div className="cefr-options" lang="en">
            {question.options.map((option) => <label key={option}>
              <input type="radio" name="cefr-answer" value={option} required checked={answers[index] === option}
                disabled={busy} onChange={() => setAnswer(option)} />
              {option}
            </label>)}
          </div> : <label className="cefr-written-answer">
            {copy.answer}
            <input name="cefr-answer" lang="en" type="text" required pattern={'.*\\S.*'} maxLength={255} autoComplete="off" spellCheck={false}
              autoCapitalize="none" enterKeyHint={last ? 'done' : 'next'} value={answers[index]} disabled={busy}
              onChange={(event) => setAnswer(event.currentTarget.value)} />
          </label>}
        </fieldset>
        <div className="cefr-actions">
          {index > 0 && <button type="button" className="button secondary" onClick={() => setIndex(index - 1)} disabled={busy}>{copy.previous}</button>}
          {errorStatus === 409
            ? <button type="button" className="button primary" disabled={busy} onClick={start}>{busy ? copy.waiting : copy.retry}</button>
            : <button type="submit" className="button primary" disabled={busy}>{busy ? copy.waiting : last ? copy.submit : copy.next} <ArrowRight size={16} aria-hidden="true" /></button>}
        </div>
      </form>
    </section> : <section className="panel cefr-panel" aria-labelledby="cefr-heading">
      <BookOpenCheck className="cefr-icon" size={28} aria-hidden="true" />
      <h1 id="cefr-heading" ref={heading} tabIndex={-1}>{copy.title}</h1>
      {target ? <>
        <span className="learning-level-badge">{currentLevel} → {target}</span>
        <p>{copy.intro}</p>
        <p>{copy.criteria}</p>
        <button type="button" className="button primary" onClick={start} disabled={busy}>{busy ? copy.waiting : copy.start} <ArrowRight size={16} aria-hidden="true" /></button>
      </> : <p role="status">{currentLevel ? copy.highest : copy.loading}</p>}
    </section>}
  </div>;
}
