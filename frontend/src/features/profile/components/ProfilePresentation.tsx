import { useId, type CSSProperties, type ReactNode } from 'react';
import { Award, BookOpen, ChartNoAxesColumn, CircleCheck, Clock3, Flame, Mail, MapPin, Target, Zap } from 'lucide-react';
import { VerifiedBadge } from '../../../shared/components/VerifiedBadge';
import type { Plan, Profile, Statistics, User } from '../../../shared/types/api';
import { profileBannerSource, profileMetrics, type ProfileAppearance, type ProfileMetric } from '../data/profileAppearance';
import { profileLinkHref, profileSocialPlatforms } from '../data/socialLinks';
import githubLogo from '../assets/bootstrap-icons/github.svg';
import instagramLogo from '../assets/bootstrap-icons/instagram.svg';
import linkedinLogo from '../assets/bootstrap-icons/linkedin.svg';
import telegramLogo from '../assets/bootstrap-icons/telegram.svg';
import xLogo from '../assets/bootstrap-icons/twitter-x.svg';
import './ProfilePresentation.css';

type ProfileData = { user: User; profile?: Profile; statistics?: Statistics; forecast?: Plan['forecast'] };
type ProfileCoverUser = Pick<User, 'fullName' | 'bio' | 'hasProfileBadge' | 'location' | 'socialLinks'> & { email?: string };
const metricIcons = { xp: Zap, words: BookOpen, streak: Flame, sessions: CircleCheck, accuracy: Target, studyTime: Clock3 };
const metricLabels = Object.fromEntries(profileMetrics.map(({ id, label }) => [id, label]));
const number = new Intl.NumberFormat('uz-UZ');
const socialLogos: Partial<Record<keyof NonNullable<User['socialLinks']>, string>> = {
  github: githubLogo, instagram: instagramLogo, linkedin: linkedinLogo, telegram: telegramLogo, x: xLogo,
};

function profileMetricValue(id: ProfileMetric, statistics?: Statistics, profile?: Profile) {
  const values: Record<ProfileMetric, string | number | undefined> = {
    xp: undefined,
    words: statistics?.learnedWords,
    streak: profile ? profile.streakDay + ' kun' : undefined,
    sessions: statistics?.sessions,
    accuracy: statistics?.accuracy == null ? undefined : statistics.accuracy + '%',
    studyTime: statistics?.studyMinutes === undefined ? undefined : number.format(statistics.studyMinutes) + ' daq',
  };
  const value = values[id];
  return typeof value === 'number' ? number.format(value) : value;
}

function ProfileCoverSocialLinks({ links }: { links: NonNullable<User['socialLinks']> }) {
  const available = profileSocialPlatforms.flatMap((platform) => {
    const href = profileLinkHref(links[platform.key], platform);
    return href ? [{ ...platform, href }] : [];
  });
  if (!available.length) return null;

  return <ul className="profile-cover-socials" aria-label="Ijtimoiy havolalar">
    {available.map(({ key, label, icon: Icon, href }) => <li key={key}>
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
        {socialLogos[key]
          ? <span className="profile-social-logo" style={{ maskImage: 'url("' + socialLogos[key] + '")' }} aria-hidden="true" />
          : <Icon size={17} aria-hidden="true" />}
      </a>
    </li>)}
  </ul>;
}

export function ProfileCover({ appearance, user, identity = user, level, avatar, toolbar, bannerAction, preview, owner }: {
  appearance: ProfileAppearance; user: ProfileCoverUser; level?: Profile['level']; avatar: ReactNode;
  identity?: Pick<User, 'fullName' | 'bio'>;
  toolbar?: ReactNode; bannerAction?: ReactNode; preview?: boolean; owner?: boolean;
}) {
  const id = useId();
  const Heading = preview ? 'h3' : 'h1';
  const vertical = appearance.layout === 'vertical';
  const showEmail = (owner || preview) && appearance.content.email && user.email;
  const style = { '--cover-position': appearance.position, '--cover-overlay': appearance.overlay / 100 } as CSSProperties;
  return <section className="panel profile-overview customized-profile-cover" data-height={appearance.height} style={style} aria-labelledby={id}>
    <img className="profile-cover" src={profileBannerSource(appearance.banner, appearance.layout)} alt="" />
    <div className="profile-overview-content">
      {toolbar}
      <div className="profile-hero-identity">
        {avatar}
        <div className="profile-identity">
          <Heading id={id}>{identity.fullName}
            {user.hasProfileBadge && <VerifiedBadge size={21} className="profile-verified-badge" />}
          </Heading>
          {showEmail && <p className="profile-cover-email">
            {!vertical && <Mail size={15} aria-hidden="true" />} <span>{user.email}</span>
          </p>}
          {(!preview || appearance.content.bio) && identity.bio?.trim() && <p className="customized-profile-bio">{identity.bio}</p>}
          {level && <p className="profile-cefr"><BookOpen size={14} aria-hidden="true" /> {level} CEFR</p>}
          {!vertical && !preview && user.location?.trim() && <p className="profile-cover-location">
            <MapPin size={15} aria-hidden="true" /> {user.location}
          </p>}
        </div>
        {!preview && user.socialLinks && <ProfileCoverSocialLinks links={user.socialLinks} />}
      </div>
      {bannerAction}
    </div>
  </section>;
}

export function ProfileInsights({ appearance, user, profile, statistics, forecast = [], preview, showStatistics = true }: ProfileData & {
  appearance: ProfileAppearance; preview?: boolean; showStatistics?: boolean;
}) {
  const enabled = appearance.metrics.filter(({ visible }) => visible);
  const peak = Math.max(1, ...forecast.map(({ count }) => count));
  const Heading = preview ? 'h3' : 'h2';

  return <div className="profile-insights">
    {showStatistics && enabled.length > 0 && <section className="panel profile-insight-panel" aria-label="O‘rganish statistikasi">
      <Heading>O‘rganish statistikasi</Heading>
      <dl className="customized-profile-stats" data-style={appearance.statsStyle}>
        {enabled.map(({ id }) => {
          const value = profileMetricValue(id, statistics, profile);
          const Icon = metricIcons[id];
          return <div key={id}>
            <dt><Icon size={17} aria-hidden="true" /> {metricLabels[id]}</dt>
            <dd>{value ?? <span title={id === 'xp' ? 'XP hisobi hali mavjud emas' : 'Ma’lumot mavjud emas'}>—</span>}</dd>
          </div>;
        })}
      </dl>
    </section>}
    {appearance.content.charts && <section className="panel profile-insight-panel">
      <Heading><ChartNoAxesColumn size={17} aria-hidden="true" /> Keyingi takrorlashlar</Heading>
      {forecast.some(({ count }) => count > 0) ? <div className="forecast-graph profile-forecast">
        {forecast.map(({ date, count }) => <div className="forecast-day" key={date}>
          <span className="forecast-count">{count}</span>
          <span className="forecast-track" aria-hidden="true"><span style={{ blockSize: count * 100 / peak + '%' }} /></span>
          <time dateTime={date}>{date.slice(8, 10)}.{date.slice(5, 7)}</time>
        </div>)}
      </div> : <p>Rejadagi takrorlashlar shu yerda ko‘rinadi.</p>}
    </section>}
    {appearance.content.achievements && <section className="panel profile-insight-panel">
      <Heading><Award size={17} aria-hidden="true" /> Yutuqlar</Heading>
      <p>{user.hasProfileBadge ? 'Tasdiqlangan profil belgisi' : 'Hozircha yutuqlar yo‘q.'}</p>
    </section>}
  </div>;
}
