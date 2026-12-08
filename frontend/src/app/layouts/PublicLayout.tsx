import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { Brand } from '../../shared/components/Brand';
import { authCopy } from '../../features/auth/authCopy';
import { LanguagePicker } from '../../shared/components/LanguagePicker';
import { useInterfaceLanguage } from '../language';
import { routeLabel, shellCopy } from '../shellCopy';
import { Link, routes } from '../router';

export function PublicLayout({ children, signedIn = false }: { children: ReactNode; signedIn?: boolean }) {
  const language = useInterfaceLanguage();
  const copy = authCopy[language];
  return <>
    <header className="site-header public-header">
      <div className="container public-header-inner">
        <Brand />
        <nav className="public-nav" aria-label={shellCopy[language].navigation}>
          <LanguagePicker />
          {signedIn ? <Link className="button primary" href={routes.dashboard} >{routeLabel(language, routes.dashboard, 'Dashboard')} <ArrowRight size={17} /></Link> : <>
            <Link className="public-login" href={routes.login} >{copy.login.action}</Link>
            <Link className="button primary" href={routes.register} >{copy.create} <ArrowRight size={16} /></Link>
          </>}
        </nav>
      </div>
    </header>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="footer"><div className="container"><Brand /><span>{shellCopy[language].footer}</span></div></footer>
  </>;
}
