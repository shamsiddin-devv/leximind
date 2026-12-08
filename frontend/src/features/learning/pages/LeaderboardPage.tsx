import { useEffect, useState, type ReactNode } from 'react';
import { ArrowUpRight, Crown, Flame, Trophy, UserRound } from 'lucide-react';
import { useInterfaceLanguage } from '../../../app/language';
import { Link, routes } from '../../../app/router';
import { Notice } from '../../../shared/components/UI';
import { VerifiedBadge } from '../../../shared/components/VerifiedBadge';
import { UserAvatar } from '../../../shared/components/UserAvatar';
import { api, explain } from '../../../shared/services/api';
import type { Leaderboard, RankingEntry } from '../../../shared/types/api';
import './LeaderboardPage.css';

type Lookup = { result: Leaderboard; error?: never } | { result?: never; error: string };
const leaderboardCopy = {
  uz: { title: 'Leaderboard', description: 'Kim oldinda? Natijangizni ko‘ring va yangi marraga intiling.', top: 'Eng yuqori uch o‘rin', retry: 'Qayta urinish', loading: 'Reyting yuklanmoqda…', next: 'Keyingi o‘rinlar', streak: 'kunlik seriya',
    future: 'Keyingi o‘rinlar yangi natijalar bilan to‘ladi.', empty: 'Reytingga tushgan natijalar hali yo‘q.', own: 'Sizning natijangiz', rank: 'o‘rin', people: 'ishtirokchi', ownEmpty: 'Hali o‘rin olinmagan',
    join: 'Reytingda qatnashish uchun', privacy: 'profil va statistikani oching', share: 'hamda profilni ulashishga ruxsat bering.', you: 'Siz', vacant: 'Bo‘sh o‘rin' },
  en: { title: 'Leaderboard', description: 'See who’s leading, check your results, and aim for the next milestone.', top: 'Top three ranks', retry: 'Try again', loading: 'Loading leaderboard…', next: 'More rankings', streak: 'day streak',
    future: 'More places will fill as results come in.', empty: 'No results have been ranked yet.', own: 'Your result', rank: 'place', people: 'participants', ownEmpty: 'Unranked',
    join: 'To join the ranking,', privacy: 'make your profile and stats public', share: 'and enable profile sharing.', you: 'You', vacant: 'Open spot' },
  ru: { title: 'Рейтинг', description: 'Узнайте, кто лидирует, и следите за своими результатами.', top: 'Первые три места', retry: 'Повторить попытку', loading: 'Загрузка рейтинга…', next: 'Следующие места', streak: 'дн. подряд',
    future: 'Остальные места появятся, когда будут новые результаты.', empty: 'В рейтинге пока нет результатов.', own: 'Ваш результат', rank: 'место', people: 'участников', ownEmpty: 'Пока без места',
    join: 'Чтобы участвовать в рейтинге,', privacy: 'откройте профиль и статистику', share: 'и разрешите делиться профилем.', you: 'Вы', vacant: 'Свободное место' },
};
const podiumOrder = [2, 1, 3] as const;

export function LeaderboardPage({ token }: { token: string }) {
  const language = useInterfaceLanguage();
  const copy = leaderboardCopy[language];
  const number = new Intl.NumberFormat(language);
  const [lookup, setLookup] = useState<{ token: string; response: Lookup }>();
  const [revision, setRevision] = useState(0);
  const current = lookup?.token === token ? lookup.response : undefined;
  const ranking = current?.result;
  const own = ranking?.own;

  useEffect(() => {
    const controller = new AbortController();
    void api<Leaderboard>('/leaderboard', { token, signal: controller.signal }).then((result) => {
      if (!controller.signal.aborted) setLookup({ token, response: { result } });
    }).catch((failure) => {
      if (!controller.signal.aborted) setLookup({ token, response: { error: explain(failure) } });
    });
    return () => controller.abort();
  }, [token, revision]);

  return <div className="container screen leaderboard-page">
    <section className="leaderboard-hero" aria-labelledby="leaderboard-title" aria-busy={!current}>
      <header className="leaderboard-header">
        <h1 id="leaderboard-title" lang={language === 'ru' ? 'ru' : 'en'}>{copy.title}</h1>
        <p>{copy.description}</p>
      </header>
      <div className="leaderboard-podium" aria-label={copy.top}
        data-entrance={ranking ? 'ready' : current ? undefined : 'pending'}>
        {podiumOrder.map((place) => <PodiumPlace key={place} place={place} item={ranking?.entries[place - 1]} ownId={own?.id} />)}
      </div>
    </section>
    {current?.error && <div className="leaderboard-notice"><Notice error>{current.error}</Notice>
      <button type="button" className="button secondary" onClick={() => { setLookup(undefined); setRevision((value) => value + 1); }}>{copy.retry}</button>
    </div>}
    {!current && <p className="leaderboard-notice" role="status">{copy.loading}</p>}
    {ranking && <>
      {ranking.entries.length > 3 && <ol className="leaderboard-rows" start={4} aria-label={copy.next}>
        {ranking.entries.slice(3).map((entry) => <li key={entry.id}>
          <RankingLink item={entry} ownId={own?.id} className="leaderboard-row">
            <span className="leaderboard-row-rank">{entry.rank}</span>
            <UserAvatar className="leaderboard-row-avatar" name={entry.fullName} url={entry.avatarUrl} />
            <span className="leaderboard-row-name"><LearnerName item={entry} ownId={own?.id} /></span>
            <strong className="leaderboard-row-xp">{number.format(entry.xp)} XP</strong>
            <span className="leaderboard-row-streak" aria-label={entry.streak + ' ' + copy.streak}>
              <Flame size={16} aria-hidden="true" /> {number.format(entry.streak)}
            </span>
          </RankingLink>
        </li>)}
      </ol>}
      {ranking.participants < 3 && <p className="leaderboard-availability">
        {ranking.participants ? copy.future : copy.empty}
      </p>}
      {own && <RankingLink item={own} ownId={own.id} className="leaderboard-own">
        <span className="leaderboard-own-icon"><Trophy size={20} aria-hidden="true" /></span>
        <span><strong>{copy.own}</strong><small>{own.rank ? '#' + own.rank + ' · ' + ranking.participants + ' ' + copy.people : copy.ownEmpty}</small></span>
        <strong>{number.format(own.xp)} XP</strong>
        <ArrowUpRight size={17} aria-hidden="true" />
      </RankingLink>}
      {own && !own.rank && own.xp > 0 && <p className="leaderboard-availability">
        {copy.join} <Link href={routes.settingsPrivacy} className="text-link">{copy.privacy}</Link> {copy.share}
      </p>}
    </>}
  </div>;
}

function LearnerName({ item, ownId }: { item: RankingEntry; ownId?: string }) {
  const copy = leaderboardCopy[useInterfaceLanguage()];
  return <><span>{item.fullName}</span>
    {item.hasProfileBadge && <VerifiedBadge size={16} />}
    {item.id === ownId && <small className="leaderboard-you">{copy.you}</small>}</>;
}

function RankingLink({ item, ownId, className, children }: {
  item: RankingEntry; ownId?: string; className: string; children: ReactNode;
}) {
  const href = item.canViewProfile ? routes.sharedProfile + '/' + item.id : item.id === ownId ? routes.profile : undefined;
  return href ? <Link href={href} className={className}>{children}</Link> : <div className={className}>{children}</div>;
}

function PodiumPlace({ place, item, ownId }: { place: 1 | 2 | 3; item?: RankingEntry; ownId?: string }) {
  const language = useInterfaceLanguage();
  const copy = leaderboardCopy[language];
  const number = new Intl.NumberFormat(language);
  const contents = <>
    {place === 1 && <Crown className="podium-crown" size={42} aria-hidden="true" />}
    <div className="podium-medallion">
      {place !== 1 && <span className="podium-rank-marker" aria-hidden="true">{place}</span>}
      {item ? <UserAvatar className="podium-avatar" name={item.fullName} url={item.avatarUrl} />
        : <span className="podium-avatar" aria-hidden="true"><UserRound size={28} /></span>}
      <span className="podium-place" role="img" aria-label={place + ' ' + copy.rank}>{place}</span>
    </div>
    <div className="podium-column">
      {place === 1 && item && <span className="podium-champion-highlight" aria-hidden="true" />}
      <strong className="podium-name">{item ? <LearnerName item={item} ownId={ownId} /> : <span>{copy.vacant}</span>}</strong>
      {item ? <span className="podium-xp"><Flame size={15} aria-hidden="true" /> {number.format(item.xp)} XP</span>
        : <span className="podium-xp">—</span>}
    </div>
  </>;
  return <div className="podium-slot" data-place={place} data-filled={Boolean(item)}>
    {item ? <RankingLink item={item} ownId={ownId} className="podium-link">{contents}</RankingLink>
      : <div className="podium-link">{contents}</div>}
  </div>;
}
