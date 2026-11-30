import { useId, type CSSProperties, type ReactNode } from 'react';
import { BookOpen, Mail, MapPin } from 'lucide-react';
import { VerifiedBadge } from '../../../shared/components/VerifiedBadge';
import type { Profile, User } from '../../../shared/types/api';
import { profileBannerSource, type ProfileAppearance } from '../data/profileAppearance';
import { profileLinkHref, profileSocialPlatforms } from '../data/socialLinks';
import { ProfileSocialIcon } from './ProfileSocialIcon';
import './ProfilePresentation.css';

type ProfileCoverUser = Pick<User, 'fullName' | 'bio' | 'hasProfileBadge' | 'location' | 'socialLinks'> & { email?: string };
function ProfileCoverSocialLinks({ links }: { links: NonNullable<User['socialLinks']> }) {
  const available = profileSocialPlatforms.flatMap((platform) => {
    const href = profileLinkHref(links[platform.key], platform);
    return href ? [{ ...platform, href }] : [];
  });
  if (!available.length) return null;

  return <ul className="profile-cover-socials" aria-label="Ijtimoiy havolalar">
    {available.map(({ key, label, href }) => <li key={key}>
      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
        <ProfileSocialIcon platform={key} />
      </a>
    </li>)}
  </ul>;
}

export function ProfileCover({ appearance, user, identity = user, level, avatar, toolbar, bannerAction, owner }: {
  appearance: ProfileAppearance; user: ProfileCoverUser; level?: Profile['level']; avatar: ReactNode;
  identity?: Pick<User, 'fullName' | 'bio'>;
  toolbar?: ReactNode; bannerAction?: ReactNode; owner?: boolean;
}) {
  const id = useId();
  const vertical = appearance.layout === 'vertical';
  const showEmail = owner && appearance.content.email && user.email;
  const style = { '--cover-position': appearance.position, '--cover-overlay': appearance.overlay / 100 } as CSSProperties;
  return <section className="panel profile-overview customized-profile-cover" data-height={appearance.height} style={style} aria-labelledby={id}>
    <img className="profile-cover" src={profileBannerSource(appearance.banner, appearance.layout)} alt="" />
    <div className="profile-overview-content">
      {toolbar}
      <div className="profile-hero-identity">
        {avatar}
        <div className="profile-identity">
          <h1 id={id}>{identity.fullName}
            {user.hasProfileBadge && <VerifiedBadge size={21} className="profile-verified-badge" />}
          </h1>
          {showEmail && <p className="profile-cover-email">
            {!vertical && <Mail size={15} aria-hidden="true" />} <span>{user.email}</span>
          </p>}
          {(!owner || appearance.content.bio) && identity.bio?.trim() && <p className="customized-profile-bio">{identity.bio}</p>}
          {level && <p className="profile-cefr"><BookOpen size={14} aria-hidden="true" /> {level} CEFR</p>}
          {!vertical && user.location?.trim() && <p className="profile-cover-location">
            <MapPin size={15} aria-hidden="true" /> {user.location}
          </p>}
        </div>
        {user.socialLinks && <ProfileCoverSocialLinks links={user.socialLinks} />}
      </div>
      {bannerAction}
    </div>
  </section>;
}
