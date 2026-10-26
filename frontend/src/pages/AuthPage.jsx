import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, LockKeyhole, Mail, ShieldCheck, Smartphone } from 'lucide-react';
import { PageTransition } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';

const authModes = {
  '/login': { titleKey: 'authLoginTitle', subtitleKey: 'authLoginSubtitle', buttonKey: 'authButtonLogin' },
  '/register': { titleKey: 'authRegisterTitle', subtitleKey: 'authRegisterSubtitle', buttonKey: 'authButtonRegister' },
  '/forgot-password': { titleKey: 'authForgotTitle', subtitleKey: 'authForgotSubtitle', buttonKey: 'authButtonForgot' },
  '/verify-email': { titleKey: 'authVerifyTitle', subtitleKey: 'authVerifySubtitle', buttonKey: 'authButtonVerify' },
  '/otp': { titleKey: 'authOtpTitle', subtitleKey: 'authOtpSubtitle', buttonKey: 'authButtonOtp' }
};

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token: invitationToken } = useParams();
  const { setSession } = useAuth();
  const { t } = useLanguage();
  const mode = authModes[location.pathname] || authModes['/login'];
  const isRegister = location.pathname === '/register';
  const isInvitation = location.pathname.startsWith('/join/');
  const isAuthAction = isRegister || isInvitation || location.pathname === '/login';
  const [loginAs, setLoginAs] = useState(new URLSearchParams(location.search).get('role') === 'member' ? 'member' : 'leader');
  const [form, setForm] = useState({ name: '', organization: '', email: '', phone: '', village: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submitAuth = async (event) => {
    event.preventDefault();
    if (!isAuthAction) return;
    setError('');
    setIsSubmitting(true);

    try {
      const endpoint = isInvitation ? '/api/auth/accept-invitation' : `/api/auth/${isRegister ? 'register' : 'login'}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isInvitation ? {
            token: invitationToken,
            name: form.name.trim(),
            phone: form.phone.trim(),
            village: form.village.trim()
          } : isRegister ? { name: form.name.trim(), organization: form.organization.trim() } : {}),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          ...(!isRegister && !isInvitation ? { loginAs } : {})
        })
      });
      const responseBody = await response.text();
      let result;
      try {
        result = responseBody ? JSON.parse(responseBody) : null;
      } catch {
        result = null;
      }

      if (!response.ok) {
        throw new Error(result?.message || `${t('authRequestFailed')} (HTTP ${response.status})`);
      }
      if (!result?.token || !result?.user) {
        throw new Error(t('authInvalidResponse'));
      }

      setSession(result);
      navigate(isRegister || isInvitation ? '/dashboard' : location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (requestError) {
      setError(requestError.message || t('authRequestFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <div className="auth-shell">
        <div className="auth-card">
          <div className="auth-hero">
            <div>
              <div className="badge"><ShieldCheck size={15}/> {t('authTrust')}</div>
              <h2 style={{fontFamily:'Poppins, sans-serif', fontSize:'1.9rem', margin:'1rem 0 .6rem'}}>{t('authTitle')}</h2>
              <p className="muted">{t('authSubtitle')}</p>
            </div>
            <div className="card" style={{padding:'1rem', background:'rgba(255,255,255,.75)'}}>
              <div style={{display:'flex', alignItems:'center', gap:'.7rem', marginBottom:'.5rem'}}><Smartphone size={18} color="var(--accent)"/> {t('authMobile')}</div>
              <div className="muted">{t('authMobileText')}</div>
            </div>
          </div>
          <form className="auth-form" onSubmit={submitAuth}>
            <div className="brand">
              <div className="brand-mark">S</div>
              <span>SakhiSetu</span>
            </div>
            <h3 style={{margin:'0.2rem 0 0', fontFamily:'Poppins, sans-serif'}}>{isInvitation ? t('memberInviteTitle') : isRegister ? t('leaderRegisterTitle') : t(mode.titleKey)}</h3>
            <p className="muted" style={{margin:0}}>{isInvitation ? t('memberInviteText') : isRegister ? t('leaderRegisterText') : t(mode.subtitleKey)}</p>
            {location.pathname === '/login' && <div className="auth-role-options" role="group" aria-label={t('authLoginAs')}>
              <button type="button" className={`btn ${loginAs === 'leader' ? 'btn-primary' : 'btn-secondary'}`} aria-pressed={loginAs === 'leader'} onClick={() => setLoginAs('leader')}>{t('leaderSignIn')}</button>
              <button type="button" className={`btn ${loginAs === 'member' ? 'btn-primary' : 'btn-secondary'}`} aria-pressed={loginAs === 'member'} onClick={() => setLoginAs('member')}>{t('memberSignIn')}</button>
            </div>}
            {(isRegister || isInvitation) && <>
              <label style={{display:'grid', gap:'.35rem'}}>
                <span className="muted">{t('authName')}</span>
                <input className="input" name="name" autoComplete="name" value={form.name} onChange={updateField} required />
              </label>
              {isRegister && <label style={{display:'grid', gap:'.35rem'}}>
                <span className="muted">{t('authOrganization')}</span>
                <input className="input" name="organization" autoComplete="organization" value={form.organization} onChange={updateField} />
              </label>}
              {isInvitation && <>
                <label style={{display:'grid', gap:'.35rem'}}>
                  <span className="muted">{t('phoneLabel')}</span>
                  <input className="input" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={updateField} required />
                </label>
                <label style={{display:'grid', gap:'.35rem'}}>
                  <span className="muted">{t('village')}</span>
                  <input className="input" name="village" autoComplete="address-level2" value={form.village} onChange={updateField} required />
                </label>
              </>}
            </>}
            <label style={{display:'grid', gap:'.35rem'}}>
              <span className="muted">{t('emailLabel')}</span>
              <div className="auth-input-wrap" style={{display:'flex', alignItems:'center', gap:'.6rem', border:'1px solid var(--border)', borderRadius:'14px', padding:'0.8rem 0.9rem', background:'white'}}>
                <Mail size={16} />
                <input className="input" style={{border:'none', padding:0}} name="email" type="email" autoComplete="email" placeholder={t('emailPlaceholder')} value={form.email} onChange={updateField} required />
              </div>
            </label>
            {location.pathname !== '/forgot-password' && location.pathname !== '/verify-email' && <label style={{display:'grid', gap:'.35rem'}}>
                <span className="muted">{t('passwordLabel')}</span>
                <div className="auth-input-wrap" style={{display:'flex', alignItems:'center', gap:'.6rem', border:'1px solid var(--border)', borderRadius:'14px', padding:'0.8rem 0.9rem', background:'white'}}>
                  <LockKeyhole size={16} />
                  <input className="input" style={{border:'none', padding:0}} name="password" type="password" autoComplete={isRegister || isInvitation ? 'new-password' : 'current-password'} placeholder={t('passwordPlaceholder')} minLength={6} value={form.password} onChange={updateField} required />
                </div>
              </label>}
            {error && <p role="alert" className="muted" style={{color:'var(--danger, #b42318)', margin:0}}>{error}</p>}
            <button className="btn btn-primary" type="submit" disabled={!isAuthAction || isSubmitting}>
              {isSubmitting ? t('authSubmitting') : t(isInvitation ? 'acceptInvitation' : isRegister ? 'leaderRegisterButton' : loginAs === 'leader' ? 'leaderSignIn' : 'memberSignIn')} <ArrowRight size={16}/>
            </button>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'.6rem'}}>
              {!isRegister && !isInvitation && <Link to="/forgot-password" className="muted">{t('forgotPassword')}</Link>}
              {isRegister ? <Link to="/login" className="muted">{t('signIn')}</Link>
                : !isInvitation && <Link to="/register" className="muted">{t('createAccount')}</Link>}
            </div>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}
