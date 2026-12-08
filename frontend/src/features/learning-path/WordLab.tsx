import { useInterfaceLanguage } from '../../app/language';
import { exerciseCopy } from './exerciseCopy';
import { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { Link, useRoute } from '../../app/router';
import { levels, type Level } from '../../shared/types/api';
import { CourseHeader, CourseNavigation } from './CourseOverview';
import { lessons } from './course';
import { introducedLevels } from './lessonVocabulary';
import { pathLinks, readLessonStage } from './pathLinks';
import { WordAnalysis } from './WordAnalysis';
import { words, type Word } from './words';

const languages = ['all', 'en', 'ru'] as const;

export function WordLab({ entry, unlockedLevel }: { entry?: Word; unlockedLevel: Level }) {
  const copy = exerciseCopy[useInterfaceLanguage()];
  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<(typeof languages)[number]>('all');
  const q = query.trim().toLowerCase().replaceAll('’', "'");
  const available = words.filter((word) => levels.indexOf(introducedLevels.get(word.id) ?? 'A1') <= levels.indexOf(unlockedLevel));
  const matches = available.filter((word) => (language === 'all' || (word.language?.startsWith('ru') ? 'ru' : 'en') === language)
    && [word.original, word.translation, ...word.aliases ?? []].some((text) => text.toLowerCase().replaceAll('’', "'").includes(q)));
  const selected = entry && available.includes(entry) ? entry : undefined;
  const active = selected && matches.includes(selected) ? selected : matches.find((word) => word.id === 'work') ?? matches[0];
  const { searchParams } = useRoute();
  const returnId = lessons.find((lesson) => lesson.id === searchParams.get('lesson'))?.id;
  const returnStage = readLessonStage(searchParams.get('step'));
  return <>
    <CourseNavigation active="lab" />
    {returnId && <Link className="course-button course-back" href={pathLinks.lesson(returnId, returnStage)}>‹ {copy.labBack}</Link>}
    <div className="course-lab-header"><span className="course-pill"><Sparkles size={14} aria-hidden="true" />{available.length} {copy.labEntry}</span>
      <CourseHeader title={copy.labTitle}><p>{copy.labDesc}</p></CourseHeader></div>
    <div className="course-section-top course-lab-tools">
      <div className="course-filters" role="group" aria-label={copy.labLanguage}>
        {languages.map((id, index) => <button type="button" key={id} aria-pressed={language === id} onClick={() => setLanguage(id)}>{copy.labFilters[index]}</button>)}
      </div>
      <label className="course-search"><Search size={16} aria-hidden="true" /><input type="search" aria-label={copy.labSearch}
        placeholder={copy.labSearch} value={query} onChange={(event) => setQuery(event.target.value)} /></label>
    </div>
    {entry && !selected && <p className="analysis-note" role="status">{copy.labLocked}</p>}
    <div className="course-lab-grid">
      <nav className="course-panel course-word-list" aria-label={copy.labWords}>
        <header><strong>{copy.labWords}</strong><span role="status">{matches.length}</span></header>
        {matches.map((word) => <Link key={word.id} href={pathLinks.word(word.id, returnId, returnStage)}
          aria-current={word.id === active?.id ? 'page' : undefined}>
          <span><strong lang={word.language ?? 'en'}>{word.original}</strong><small lang="uz">{word.translation}</small></span>
          <small>{word.language ? 'RU' : 'EN'}</small>
        </Link>)}
        {!matches.length && <p>{copy.labEmpty}</p>}
      </nav>
      {active && <WordAnalysis entry={active} />}
    </div>
  </>;
}
