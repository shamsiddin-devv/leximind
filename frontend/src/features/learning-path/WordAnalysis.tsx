import { ArrowRight, BookOpen, Lightbulb, WandSparkles } from 'lucide-react';
import { Speak } from '../../shared/components/UI';
import type { StudyWord } from '../vocabulary/studyVocabulary';
import { lessons } from './course';
import { wordTokens } from './lessonVocabulary';
import { personUsage, wordUsage, type Phrase } from './wordUsage';
import { findWord, type Word } from './words';
import './course-workspace.css';

const partNames: Record<string, string> = { n: 'Ot', v: 'Fe’l', a: 'Sifat', s: 'Sifat', r: 'Ravish' };

const coursePhrases: Partial<Record<string, readonly Phrase[]>> = {
  say: [
    { phrase: 'say that she is ready', piece: 'that', meaning: 'That keyingi gapni aytilgan xabar bilan bog‘laydi.' },
    { phrase: 'say hello', piece: 'hello', meaning: 'Salom bermoq.' },
    { phrase: 'say something', piece: 'something', meaning: 'Biror narsa aytmoq.' },
  ],
  work: [
    { phrase: 'work at home', piece: 'at home', meaning: 'Uyda ishlamoq.' },
    { phrase: 'work on a project', piece: 'on a project', meaning: 'Loyiha ustida ishlamoq.' },
  ],
  report: [
    { phrase: 'write a report', piece: 'write', meaning: 'Hisobot yozmoq.' },
    { phrase: 'submit a report', piece: 'submit', meaning: 'Hisobotni topshirmoq.' },
  ],
  moment: [
    { phrase: 'at the moment', piece: 'at the', meaning: 'Hozir, ayni paytda.' },
    { phrase: 'wait a moment', piece: 'wait a', meaning: 'Bir oz kutmoq.' },
  ],
  suggest: [
    { phrase: 'suggest taking a break', piece: 'taking a break', meaning: 'Harakat taklif qilinganda suggest dan keyin -ing shakli kelishi mumkin.' },
    { phrase: 'suggest that we wait', piece: 'that', meaning: 'That taklif qilingan harakatni ifodalovchi gapni boshlab beradi.' },
  ],
};

export function ChangedForm({ text, change, stem }: { text: string; change?: string; stem?: string }) {
  const index = change ? text.lastIndexOf(change) : -1;
  const before = index >= 0 ? text.slice(0, index) : text;
  const root = stem?.replace(/-$/, '');
  const start = root ? before.toLowerCase().lastIndexOf(root.toLowerCase()) : -1;
  return <>
    {start >= 0 && root ? <>{before.slice(0, start)}<mark className="word-root">{before.slice(start, start + root.length)}</mark>{before.slice(start + root.length)}</> : before}
    {index >= 0 && change && <><mark className="word-affix">{change}</mark>{text.slice(index + change.length)}</>}
  </>;
}

function grammarGroups(entry: Word) {
  const forms = entry.forms ?? [];
  if (entry.id === 'rabotat') return [
    { title: 'Hozirgi zamon', note: 'Fe’l oxiri kim ishlayotganini bildiradi.', forms: forms.slice(0, 7) },
    { title: 'O‘tgan zamon', note: 'Oxir shaxsning jinsi yoki soniga moslashadi.', forms: forms.slice(7) },
  ];
  if (entry.id === 'work' || entry.id === 'be') return [
    { title: 'Hozirgi zamon', note: 'Shaxsga va harakatning davom etishiga mos shaklni tanlang.', forms: forms.slice(0, entry.id === 'work' ? 4 : 3) },
    { title: 'O‘tgan va kelasi zamon', note: 'Vaqtni fe’lning shakli yoki yordamchi so‘z bildiradi.', forms: forms.slice(entry.id === 'work' ? 4 : 3) },
  ];
  return [{ title: 'Qo‘shimchalar va shakllar', note: 'Ajratilgan bo‘lak har bir shakl qanday yasalishini ko‘rsatadi.', forms }];
}

function wordInContext(example: string, forms: Set<string>) {
  const tokens = [...example.matchAll(/[a-z]+(?:['’-][a-z]+)*/gi)];
  return tokens.find((token) => forms.has(token[0].toLowerCase()));
}

export function WordAnalysis({ entry, word }: { entry?: Word; word?: StudyWord }) {
  if (!entry && !word) return null;
  const title = word?.text ?? entry?.original ?? '';
  const translation = word?.sense[0]?.translationUz ?? entry?.translation;
  const language = entry?.language ?? 'en';
  const audioLanguage = entry?.language ?? 'en-US';
  const usage = wordUsage.get(title.toLowerCase());
  const part = entry?.role ?? (word?.sense[0]?.part ? partNames[word.sense[0].part] : undefined);
  const stem = entry?.stem;
  const simple = stem?.replace(/-$/, '');
  const attached = simple && entry?.original.toLowerCase().startsWith(simple.toLowerCase()) ? entry.original.slice(simple.length) : '';
  const groups = entry ? grammarGroups(entry).filter((group) => group.forms.length) : [];
  if (!groups.length && usage?.forms) groups.push({
    title: 'Qo‘shimchalar va shakllar', note: 'Ajratilgan bo‘lak so‘z shakli qanday yasalishini ko‘rsatadi.', forms: usage.forms,
  });
  const phrases = usage?.phrases ?? (entry && coursePhrases[entry.id]) ?? [];
  const examples = new Map<string, { translation?: string; audio?: string | null }>();
  if (entry) {
    examples.set(entry.example[0], { translation: entry.example[1] });
    for (const lesson of lessons) for (const [text, meaning] of lesson.examples) {
      if (examples.size >= 4) break;
      if ((text.match(wordTokens) ?? []).some((token) => findWord(token)?.id === entry.id)) examples.set(text, { translation: meaning });
    }
  }
  if (word) for (const sense of word.sense) {
    if (sense.exampleSentence && !examples.has(sense.exampleSentence)) examples.set(sense.exampleSentence, { audio: sense.exampleAudioUrl });
  }
  const shownExamples = [...examples].slice(0, 6);
  const person = language === 'en' ? personUsage(title.toLowerCase(), shownExamples.map(([text]) => text)) : undefined;
  const forms = new Set([title, entry?.original, ...(entry?.aliases ?? []), ...(usage?.forms?.map(({ text }) => text) ?? [])]
    .flatMap((form) => form ? [form.toLowerCase()] : []));

  return <div className="word-analysis">
    <section className="course-panel analysis-intro">
      <div className="vocabulary-word-badges"><span className="course-pill">{language.startsWith('ru') ? 'Rus tili' : 'Ingliz tili'}</span>
        {part && <span className="course-chip">{part}</span>}</div>
      <h2 lang={language}>{title}</h2>
      <div className="analysis-meaning"><Speak text={title} url={word?.audioUrl} language={audioLanguage} />
        {usage?.ipa && <span lang="en">{usage.ipa}</span>}
        {translation && <span>Ma’nosi <strong>{translation}</strong></span>}</div>
      {entry && <p>{entry.explanation}</p>}
      {usage?.neutral && <p>{usage.neutral}</p>}
      {(stem || entry?.contractions?.length) && <div className="analysis-construction">
        <div className="course-tagline"><WandSparkles size={15} aria-hidden="true" /> So‘z qurilishi</div>
        {stem ? <div className="analysis-formula" lang={language}><mark className="word-root">{stem}</mark>
          {attached && <><span>+</span><mark className="word-affix">{attached}</mark><span>=</span><strong>{entry?.original}</strong></>}</div>
          : <div className="analysis-formula" lang="en"><strong>{entry?.contractions?.[0].full}</strong><ArrowRight size={16} aria-hidden="true" />
            <mark className="word-affix">{entry?.contractions?.[0].short}</mark></div>}
        {stem && <div className="analysis-legend"><span><i />O‘zak</span><span><i />O‘zgargan bo‘lak</span></div>}
      </div>}
    </section>
    {groups.map((group) => <section className="course-panel analysis-section" key={group.title}>
      <h3>{group.title}</h3><p>{group.note}</p>
      <ul className="analysis-forms">{group.forms.map((form) => <li className="analysis-playable" key={form.text}>
        <div><strong lang={language}><ChangedForm text={form.text} change={form.change} stem={stem} /></strong><p>{form.explanation}</p></div>
        <Speak text={form.text.includes('→') ? form.text.split('→').at(-1)!.trim() : form.text} language={audioLanguage} label={form.text + ' · tinglash'} />
      </li>)}</ul>
    </section>)}
    {entry?.contractions?.length ? <section className="course-panel analysis-section">
      <h3>To‘liq va qisqa shakllar</h3><p>Apostrof tushirilgan harflar o‘rnini bildiradi.</p>
      <ul className="analysis-forms">{entry.contractions.map((form) => <li key={form.short}>
        <strong lang="en">{form.full} <ArrowRight size={14} aria-hidden="true" /> <mark className="word-affix">{form.short}</mark></strong><p>{form.use}</p>
      </li>)}</ul>
    </section> : null}
    {phrases.length > 0 && <section className="course-panel analysis-section">
      <h3>Birga ishlatiladigan so‘zlar</h3>
      <ul className="analysis-forms">{phrases.map((item) => <li className="analysis-playable" key={item.phrase}>
        <div><strong lang="en"><ChangedForm text={item.phrase} change={item.piece} /></strong><p>{item.meaning}</p></div>
        <Speak text={item.phrase} label={item.phrase + ' · tinglash'} />
      </li>)}</ul>
    </section>}
    {language === 'en' && <section className="course-panel analysis-section analysis-context">
      <h3>Qiz va o‘g‘il haqida aytilganda</h3>
      <p>{person?.note ?? 'Ingliz tilida ko‘pchilik so‘zlarning shakli jinsga qarab o‘zgarmaydi. Odam haqida gapirganda she yoki he, bevosita murojaatda esa you ishlatiladi.'}</p>
      {person && <ul className="analysis-examples">{([['Qiz haqida', person.female], ['O‘g‘il haqida', person.male]] as const).map(([label, text]) => <li key={label}>
        <div><span className="analysis-example-label">{label}</span><br /><strong lang="en">{text}</strong></div>
        <Speak text={text} label={label + ' · misolni tinglash'} />
      </li>)}</ul>}
    </section>}
    {shownExamples.length > 0 && <section className="course-panel analysis-section">
      <h3>{phrases.length ? 'Gap ichida qo‘llanishi' : 'So‘zning gapdagi birikmalari'}</h3>
      <ul className="analysis-examples">{shownExamples.map(([text, detail]) => {
        const match = language === 'en' ? wordInContext(text, forms) : undefined;
        return <li key={text}>
          <div><strong lang={language}>{match ? <>{text.slice(0, match.index)}<mark className="word-root">{match[0]}</mark>{text.slice(match.index + match[0].length)}</> : text}</strong>
            {detail.translation && <p>{detail.translation}</p>}</div>
          <Speak text={text} url={detail.audio} language={audioLanguage} label={text + ' · tinglash'} />
        </li>;
      })}</ul>
    </section>}
    {word && <section className="course-panel analysis-section">
      <h3>Lug‘atdagi ma’nolari</h3>
      <ol className="analysis-examples">{word.sense.map((sense, index) => <li key={index}>
        <div><strong>{sense.translationUz}</strong><p>{sense.definition}</p></div>
      </li>)}</ol>
    </section>}
    {!entry && !usage && <p className="analysis-note"><Lightbulb size={16} aria-hidden="true" /> Bu so‘z uchun alohida qo‘shimcha tahlili lug‘atda hozircha mavjud emas.</p>}
    {entry && entry.role === 'Olmosh' && <p className="analysis-note"><BookOpen size={16} aria-hidden="true" /> Olmoshning shakli gapdagi vazifasiga qarab tanlanadi.</p>}
  </div>;
}
