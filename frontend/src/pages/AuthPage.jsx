import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LockKeyhole, Mail, ShieldCheck, Smartphone } from 'lucide-react';
import { PageTransition } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';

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
  const { t } = useLanguage();
  const mode = authModes[location.pathname] || authModes['/login'];
  const isRegister = location.pathname === '/register';
  const isAuthAction = isRegister || location.pathname === '/login';
  const [form, setForm] = useState({ name: '', organization: '', email: '', password: '' });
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
      const response = await fetch(`/api/auth/${isRegister ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isRegister ? { name: form.name.trim(), organization: form.organization.trim() } : {}),
          email: form.email.trim().toLowerCase(),
          password: form.password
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

      window.localStorage.setItem('sakhisetu-auth', JSON.stringify(result));
      navigate('/dashboard', { replace: true });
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
            <h3 style={{margin:'0.2rem 0 0', fontFamily:'Poppins, sans-serif'}}>{t(mode.titleKey)}</h3>
            <p className="muted" style={{margin:0}}>{t(mode.subtitleKey)}</p>
            {isRegister && <>
              <label style={{display:'grid', gap:'.35rem'}}>
                <span className="muted">{t('authName')}</span>
                <input className="input" name="name" autoComplete="name" value={form.name} onChange={updateField} required />
              </label>
              <label style={{display:'grid', gap:'.35rem'}}>
                <span className="muted">{t('authOrganization')}</span>
                <input className="input" name="organization" autoComplete="organization" value={form.organization} onChange={updateField} />
              </label>
            </>}
            <label style={{display:'grid', gap:'.35rem'}}>
              <span className="muted">{t('emailLabel')}</span>
              <div style={{display:'flex', alignItems:'center', gap:'.6rem', border:'1px solid var(--border)', borderRadius:'14px', padding:'0.8rem 0.9rem', background:'white'}}>
                <Mail size={16} />
                <input className="input" style={{border:'none', padding:0}} name="email" type="email" autoComplete="email" placeholder={t('emailPlaceholder')} value={form.email} onChange={updateField} required />
              </div>
            </label>
            {location.pathname !== '/forgot-password' && location.pathname !== '/verify-email' && <label style={{display:'grid', gap:'.35rem'}}>
                <span className="muted">{t('passwordLabel')}</span>
                <div style={{display:'flex', alignItems:'center', gap:'.6rem', border:'1px solid var(--border)', borderRadius:'14px', padding:'0.8rem 0.9rem', background:'white'}}>
                  <LockKeyhole size={16} />
                  <input className="input" style={{border:'none', padding:0}} name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} placeholder={t('passwordPlaceholder')} minLength={6} value={form.password} onChange={updateField} required />
                </div>
              </label>}
            {error && <p role="alert" className="muted" style={{color:'var(--danger, #b42318)', margin:0}}>{error}</p>}
            <button className="btn btn-primary" type="submit" disabled={!isAuthAction || isSubmitting}>
              {isSubmitting ? t('authSubmitting') : t(mode.buttonKey)} <ArrowRight size={16}/>
            </button>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'.6rem'}}>
              {!isRegister && <Link to="/forgot-password" className="muted">{t('forgotPassword')}</Link>}
              <Link to={isRegister ? '/login' : '/register'} className="muted">{isRegister ? t('signIn') : t('createAccount')}</Link>
            </div>
          </form>
        </div>
      </div>
    </PageTransition>
  );
}
