import { ArrowRight, Brain, Gamepad2, Languages, Map } from 'lucide-react';
import { useInterfaceLanguage } from '../../../app/language';
import { gamesCopy, gameTranslations, resumeGameLabel } from '../gamesCopy';
import { Link, routes } from '../../../app/router';
import type { Activity, GameKind, GameScore } from '../../../shared/types/api';
import { activities } from '../activities';
import { ActivityTile } from '../components/ActivityTile';
import type { MemoryActivity } from '../components/MemoryRound';
import '../components/MemoryGames.css';

const gameGroups = [
  { id: 'vocabulary', icon: Languages, color: 'blue' },
  { id: 'memory', icon: Brain, color: 'violet' },
] as const;

export function GamesPage({ busy, scores, courseReviewId, canResume, onActivity }: {
  busy: boolean; scores: GameScore[]; courseReviewId?: string; canResume: (kind: GameKind) => boolean; onActivity: (kind: Activity) => void;
}) {
  const language = useInterfaceLanguage();
  const copy = gamesCopy[language];
  const translated = gameTranslations[language];
  const groups = gameGroups.map((group, index) => ({ ...group, title: copy.groups[index][0], description: copy.groups[index][1] }));
  return <div className="container screen inner-screen games-page" lang={language === 'ru' ? language : undefined}>
    <div className="page-intro"><span className="tile-icon violet"><Gamepad2 size={27} /></span><h1 lang={language === 'ru' ? 'ru' : 'en'}>{copy.title}</h1>
      <p>{copy.description}</p></div>
    <nav className="game-jump" aria-label={copy.sections}>
      {groups.map(({ id, title, icon: Icon }) => <a className="filter" href={'#games-' + id} key={id}><Icon size={16} />{title}</a>)}
      <Link className="filter" href={courseReviewId ? routes.learningPath + '/lesson/' + courseReviewId + '?practice=1' : routes.learningPath}>
        <Map size={16} aria-hidden="true" />{courseReviewId ? copy.practiceLesson : copy.path}
      </Link>
    </nav>
    <div className="game-groups" aria-busy={busy}>
      {groups.map(({ id, title, description, icon: Icon, color }) => <section className={`game-group ${id === 'memory' ? 'memory-game-group' : ''}`} key={id} id={'games-' + id} aria-labelledby={'heading-' + id}>
        <header className="game-group-heading">
          <span className={'mini-icon ' + color}><Icon size={20} /></span>
          <div><h2 id={'heading-' + id}>{title}</h2><p>{description}</p></div>
        </header>
        <div className={'activity-grid all-games group-' + id}>
          {activities.filter((activity) => activity.category === id).map((activity) => {
            if (activity.id === 'assessment') return null;
            const [title, detail] = translated[activity.id] ?? [activity.title, activity.detail];
            const action = canResume(activity.id) ? resumeGameLabel[language] : copy.start;
            return activity.category === 'memory'
              ? <MemoryTile activity={{ ...activity, title, detail }} action={action} onSelect={onActivity} disabled={busy} key={activity.id} />
              : <ActivityTile key={activity.id} activity={{ ...activity, title, detail }} action={action} onSelect={onActivity} disabled={busy} />;
          })}
        </div>
      </section>)}
    </div>
    {scores.length > 0 && <section className="panel score-history"><h2>{copy.scores}</h2>
      {scores.map((score) => <div key={score.id}><span>{translated[score.gameType]?.[0] ?? activities.find(({ id }) => id === score.gameType)?.title}</span><strong>{score.score} {copy.points}</strong></div>)}
    </section>}
  </div>;
}

function MemoryTile({ activity, action, onSelect, disabled }: { activity: Omit<MemoryActivity, 'title' | 'detail'> & { title: string; detail: string }; action: string; onSelect: (kind: Activity) => void; disabled: boolean }) {
  const Icon = activity.icon;
  return <button type="button" className={`memory-tile memory-${activity.id}`} onClick={() => onSelect(activity.id)} disabled={disabled}>
    <span className="memory-tile-art" aria-hidden="true">
      {activity.id === 'word_span' ? <span className="memory-word-art"><span>recall</span><span>focus</span><span>learn</span></span>
        : activity.id === 'sequence_memory' ? <span className="memory-number-art"><span>7</span><span>4</span><span>2</span></span>
          : <span className="memory-grid-art">{Array.from({ length: 9 }, (_, index) => <i key={index} />)}</span>}
    </span>
    <span className="memory-tile-text">
      <span className="memory-tile-title"><Icon size={18} aria-hidden="true" /> <strong>{activity.title}</strong></span>
      <span className="memory-tile-detail">{activity.detail}</span>
      <span className="memory-tile-action">{action} <ArrowRight size={16} aria-hidden="true" /></span>
    </span>
  </button>;
}
