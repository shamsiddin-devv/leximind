import { Globe } from 'lucide-react';
import type { ProfileSocialLinks } from '../../../shared/types/api';
import githubLogo from '../assets/bootstrap-icons/github.svg';
import instagramLogo from '../assets/bootstrap-icons/instagram.svg';
import linkedinLogo from '../assets/bootstrap-icons/linkedin.svg';
import telegramLogo from '../assets/bootstrap-icons/telegram.svg';
import xLogo from '../assets/bootstrap-icons/twitter-x.svg';
import './ProfileSocialIcon.css';

const logos = { github: githubLogo, instagram: instagramLogo, linkedin: linkedinLogo, telegram: telegramLogo, x: xLogo };

export function ProfileSocialIcon({ platform }: { platform: keyof ProfileSocialLinks }) {
  if (platform === 'website') return <Globe size={16} aria-hidden="true" />;
  return <span className="profile-social-logo" style={{ maskImage: 'url("' + logos[platform] + '")' }} aria-hidden="true" />;
}
