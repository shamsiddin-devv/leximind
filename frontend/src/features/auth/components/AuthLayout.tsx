import { useInterfaceLanguage } from '../../../app/language';
import { authCopy } from '../authCopy';
import { LanguagePicker } from '../../../shared/components/LanguagePicker';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, routes } from '../../../app/router';
import { Brand } from '../../../shared/components/Brand';

export function AuthLayout({ children, title, description, login = false }: { children: ReactNode; title: string; description: string; login?: boolean }) {
  const language = useInterfaceLanguage();
  const copy = authCopy[language];
  return <div className="welcome-site welcome-login" lang={language}>
    <main id="main" tabIndex={-1}>
      <div className="welcome-login-content">
        <div className="welcome-auth-toolbar"><div className="welcome-login-mobile-brand"><Brand wordmark /></div><LanguagePicker /></div>
        <Link className="welcome-login-back" href={login ? routes.home : routes.login}><ArrowLeft size={13} />{login ? copy.home : copy.loginPage}</Link>
        <h1 id="welcome-login-title">{title}</h1>
        <p>{description}</p>
        {children}
        {login && <>
          <div className="welcome-login-divider">{copy.or}</div>
          <Link className="welcome-button welcome-login-register" href={routes.register}>{copy.create}</Link>
          <Link className="welcome-login-recover" href={routes.recover}>{copy.forgot}</Link>
        </>}
      </div>
    </main>
    <aside className="welcome-login-aside" aria-label={copy.about}>
      <Brand wordmark />
      <div className="welcome-login-pitch">
        <p>{copy.pitch}<br /><em>{copy.pitchAccent}</em></p>
        <p>{copy.pitchBody}</p>
        <ul aria-label={copy.levels}>{['A1', 'A2', 'B1', 'B2', 'C1'].map(level => <li key={level} data-highlight={level === 'B1' || undefined}>{level}</li>)}</ul>
      </div>
      <dl>{copy.facts.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </aside>
  </div>;
}
