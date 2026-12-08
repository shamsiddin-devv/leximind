import { useInterfaceLanguage } from '../../../app/language';
import { authCopy } from '../authCopy';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Mail } from 'lucide-react';
import { Link, navigate, routes } from '../../../app/router';
import { Notice } from '../../../shared/components/UI';
import { api, ApiError, explain } from '../../../shared/services/api';
import type { SessionToken } from '../../../shared/types/api';
import { AuthLayout } from '../components/AuthLayout';
import { EmailCodeField } from '../components/EmailCodeField';
import { useEmailCodeCooldown } from '../hooks/useEmailCodeCooldown';
import { minimumPasswordLength, WelcomePasswordField } from '../components/WelcomePasswordField';
import './AuthWelcome.css';

export type AccountLink = { action: 'verify_email' | 'reset_password'; token: string };
type Mode = 'login' | 'recover' | 'reset' | 'verify';
export function AuthPage({ mode, link, signedIn, onLogin, onConfirmed }: {
  mode: Mode; link?: AccountLink; signedIn?: boolean; onLogin: (session: SessionToken) => void; onConfirmed: (action: AccountLink['action']) => void;
}) {
  const copy = authCopy[useInterfaceLanguage()];
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);
  const [invalidLink, setInvalidLink] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const codeCooldown = useEmailCodeCooldown();
  const active = useRef<AbortController | null>(null);
  const enteringCode = mode === 'recover' && Boolean(recoveryEmail);
  const needsEmail = mode === 'login' || (mode === 'recover' && !enteringCode);
  const needsPassword = mode === 'login' || mode === 'reset' || enteringCode;
  const newPassword = mode === 'reset' || enteringCode;
  const content = enteringCode ? { ...copy.reset, description: copy.resetWithCode } : copy[mode];
  const returnToVerification = mode === 'verify' && signedIn;
  const returnLink = returnToVerification ? routes.settingsVerifyEmail : routes.login;
  const returnLabel = returnToVerification ? copy.verifyPage : copy.loginPage;

  useEffect(() => () => { active.current?.abort(); }, []);

  async function requestRecoveryCode(email: string, signal: AbortSignal) {
    await api('/auth/password-reset/request', { method: 'POST', signal, body: { email } });
    setRecoveryEmail(email);
    codeCooldown.markSent();
    setMessage(copy.recoverySent);
  }

  async function resendCode() {
    if (active.current || codeCooldown.coolingDown) return;
    const request = new AbortController();
    active.current = request;
    setBusy(true); setError(''); setMessage('');
    try {
      await requestRecoveryCode(recoveryEmail, request.signal);
    } catch (failure) {
      if (!request.signal.aborted) setError(explain(failure, { 429: copy.rateLimit }));
    } finally {
      if (!request.signal.aborted) { active.current = null; setBusy(false); }
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current || complete || invalidLink) return;
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get('email') ?? '').trim();
    const password = String(fields.get('password') ?? '');
    if (newPassword && Array.from(password).length < minimumPasswordLength) {
      setError(copy.passwordMin(minimumPasswordLength));
      return;
    }
    if (newPassword && new TextEncoder().encode(password).length > 72) {
      setError(copy.passwordTooLong);
      return;
    }
    const request = new AbortController();
    active.current = request;
    const options = { method: 'POST', signal: request.signal };
    setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'recover') {
        if (enteringCode) {
          await api('/auth/password-reset/confirm-code', {
            ...options, body: { email: recoveryEmail, code: fields.get('code'), password },
          });
          setMessage(copy.passwordChanged);
          setComplete(true);
          onConfirmed('reset_password');
        } else await requestRecoveryCode(email, request.signal);
        return;
      }
      if (link && (mode === 'reset' || mode === 'verify')) {
        const endpoint = mode === 'reset' ? 'password-reset' : 'email-verification';
        await api('/auth/' + endpoint + '/confirm', { ...options, body: { token: link.token, ...(mode === 'reset' ? { password } : {}) } });
        setMessage(mode === 'reset' ? copy.passwordChanged : copy.emailVerified);
        setComplete(true);
        onConfirmed(link.action);
        return;
      }
      const session = await api<SessionToken>('/auth/login', { ...options, body: { email, password, rememberSession: true } });
      if (!request.signal.aborted) { onLogin(session); navigate(routes.dashboard, true); }
    } catch (failure) {
      if (request.signal.aborted) return;
      if (link && failure instanceof ApiError && failure.status === 400) {
        setInvalidLink(true);
        setError(copy.badLink);
      } else {
        const errors: Record<number, string> = {
          409: copy.badLink,
        };
        if (mode === 'recover') {
          errors[503] = copy.emailUnavailable;
          if (enteringCode) errors[400] = copy.badCode;
        }
        setError(explain(failure, errors));
      }
    } finally {
      if (!request.signal.aborted) { active.current = null; setBusy(false); }
    }
  }

  function accountForm() {
    return <form className="welcome-login-form" aria-labelledby="welcome-login-title" onSubmit={(event) => void submit(event)}>
      {!complete && !invalidLink && (needsEmail || needsPassword) && <div className="welcome-login-fields">
        {needsEmail && <div className="welcome-field"><label htmlFor="email">{copy.email}</label>
          <div className="welcome-input-wrap"><Mail className="welcome-input-icon" size={16} aria-hidden="true" />
            <input id="email" name="email" type="email" placeholder={copy.emailExample} spellCheck={false}
              autoComplete={mode === 'login' ? 'username' : 'email'} required maxLength={255} enterKeyHint={needsPassword ? 'next' : 'send'} />
          </div>
        </div>}
        {enteringCode && <>
          <div className="welcome-code-address">
            <span>{recoveryEmail}</span>
            <button type="button" disabled={busy} onClick={() => {
              setRecoveryEmail(''); setMessage(''); setError(''); codeCooldown.clear();
            }}>{copy.updateEmail}</button>
          </div>
          <EmailCodeField id="recovery-code" />
        </>}
        {needsPassword && <WelcomePasswordField id="password" name="password" label={mode === 'reset' || enteringCode ? copy.newPassword : copy.password}
          placeholder={newPassword ? copy.passwordMin(minimumPasswordLength) : '••••••••'} newPassword={newPassword} hint={newPassword} icon />}
      </div>}
      {error && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      {enteringCode && !complete && <div className="welcome-code-address">
        <button type="button" disabled={busy || codeCooldown.coolingDown} onClick={() => void resendCode()}>{copy.resend}</button>
        {codeCooldown.coolingDown && <span>{copy.resendWait}</span>}
      </div>}
      {invalidLink
        ? <AccountLinkActions action={link?.action} signedIn={signedIn} />
        : complete
        ? <Link className="welcome-button welcome-primary" href={returnLink}>{returnLabel} <ArrowRight size={16} /></Link>
        : <button className="welcome-button welcome-primary" disabled={busy} type="submit">{busy ? copy.sending : content.action} <ArrowRight size={16} /></button>}
    </form>;
  }

  return <AuthLayout title={content.title} description={content.description} login={mode === 'login'}>{accountForm()}</AuthLayout>;
}

function AccountLinkActions({ action, signedIn }: { action?: AccountLink['action']; signedIn?: boolean }) {
  const copy = authCopy[useInterfaceLanguage()];
  return <>
    {action !== 'verify_email' && <Link className="welcome-button welcome-primary" href={routes.recover}>
      {copy.requestNewCode} <ArrowRight size={16} aria-hidden="true" />
    </Link>}
    {action !== 'reset_password' && <Link className={'welcome-button ' + (action === 'verify_email' ? 'welcome-primary' : 'welcome-login-register')}
      href={signedIn ? routes.settingsVerifyEmail : routes.login}>
      {signedIn ? copy.verify.action : copy.signInToVerify} <ArrowRight size={16} aria-hidden="true" />
    </Link>}
  </>;
}

export function MissingAccountLink({ signedIn }: { signedIn: boolean }) {
  const copy = authCopy[useInterfaceLanguage()];
  return <AuthLayout title={copy.missingLink} description={copy.missingLinkHelp}>
    <div className="welcome-login-form"><AccountLinkActions signedIn={signedIn} /></div>
  </AuthLayout>;
}
