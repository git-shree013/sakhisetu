import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, Brain, CreditCard, Landmark, MessageCircleHeart, ShieldCheck, Sparkles, Users, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SectionHeader, PageTransition } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';

const stats = [
  { labelKey: 'statsSHGs', value: '4.8k+' },
  { labelKey: 'statsMembers', value: '182k' },
  { labelKey: 'statsRecovery', value: '96.4%' },
  { labelKey: 'statsTime', value: '12 hrs' }
];

const features = [
  { titleKey: 'featureMemberTitle', descriptionKey: 'featureMemberText', icon: Users },
  { titleKey: 'featureSavingsTitle', descriptionKey: 'featureSavingsText', icon: Wallet },
  { titleKey: 'featureLoansTitle', descriptionKey: 'featureLoansText', icon: CreditCard },
  { titleKey: 'featureAnalyticsTitle', descriptionKey: 'featureAnalyticsText', icon: BarChart3 }
];

const steps = [
  { titleKey: 'stepOneTitle', textKey: 'stepOneText' },
  { titleKey: 'stepTwoTitle', textKey: 'stepTwoText' },
  { titleKey: 'stepThreeTitle', textKey: 'stepThreeText' }
];

const testimonials = [
  { quote: 'SakhiSetu made our village savings and loan tracking clear, simple, and trustworthy.', name: 'Anita Devi', role: 'Program Officer, SEWA' },
  { quote: 'This dashboard makes it easy to understand monthly operations and decisions in minutes.', name: 'Ravi Kumar', role: 'Finance Lead, Rural Futures' }
];

const gallery = [
  '/gallery-children.png',
  '/gallery-farmer.png',
  '/gallery-women-learning.png',
  '/gallery-women-community.png'
];

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <PageTransition>
      <div className="page-shell">
        <main>
          <section className="hero container">
            <div className="grid-2" style={{alignItems:'center'}}>
              <motion.div initial={{opacity:0, x:-24}} animate={{opacity:1, x:0}} transition={{duration:0.45}}>
                <div className="badge"><Sparkles size={15}/> {t('heroBadge')}</div>
                <h1>{t('heroTitle')}</h1>
                <p>{t('heroSubtitle')}</p>
                <div style={{display:'flex', gap:'1rem', marginTop:'1.4rem', flexWrap:'wrap'}}>
                  <Link to="/register" className="btn btn-primary">{t('getStarted')} <ArrowRight size={16}/></Link>
                  <a href="#features" className="btn btn-secondary">{t('learnMore')}</a>
                </div>
                <div className="grid-4" style={{marginTop:'1.4rem'}}>
                  {stats.map((s, idx) => <div key={idx} className="stat-card"><h3>{t(s.labelKey)}</h3><div className="value">{s.value}</div></div>)}
                </div>
              </motion.div>
              <motion.div initial={{opacity:0, x:24}} animate={{opacity:1, x:0}} transition={{duration:0.45}} className="hero-visual" style={{backgroundImage:'url(/rice-harvest-woman.png)', backgroundSize:'cover', backgroundPosition:'center'}}>
                <div className="hero-overlay" />
                <div className="hero-content">
                  <div className="badge" style={{width:'fit-content', background:'rgba(255,255,255,.16)', color:'white', border:'1px solid rgba(255,255,255,.18)'}}><ShieldCheck size={15}/> {t('heroVisualBadge')}</div>
                  <h3 style={{fontSize:'1.6rem', margin:'1rem 0 .4rem'}}>{t('heroVisualTitle')}</h3>
                  <p style={{margin:0, color:'rgba(255,255,255,.8)'}}>{t('heroVisualText')}</p>
                </div>
              </motion.div>
            </div>
          </section>

          <section id="features" className="section container">
            <SectionHeader eyebrow={t('aboutEyebrow')} title={t('aboutTitle')} subtitle={t('aboutSubtitle')} />
            <div className="grid-3">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return <motion.article key={index} whileHover={{y:-6, scale:1.01}} className="card" style={{padding:'1.4rem'}}>
                  <div className="brand-mark" style={{marginBottom:'1rem'}}><Icon size={18}/></div>
                  <h3 style={{margin:'0 0 .45rem', fontSize:'1.1rem'}}>{t(feature.titleKey)}</h3>
                  <p className="muted" style={{margin:0}}>{t(feature.descriptionKey)}</p>
                </motion.article>;
              })}
            </div>
          </section>

          <section className="section container">
            <div className="card" style={{padding:'1.35rem', background:'linear-gradient(135deg, rgba(93,124,63,0.08), rgba(142,179,196,0.12))'}}>
              <div className="grid-2" style={{alignItems:'center'}}>
                <div>
                  <div className="badge"><Brain size={15}/> {t('aiSectionTitle')}</div>
                  <h2 style={{fontFamily:'Poppins, sans-serif', fontSize:'1.45rem', margin:'0.8rem 0'}}>{t('aiSectionTitle')}</h2>
                  <p className="muted">{t('aiSectionSubtitle')}</p>
                </div>
                <div className="grid-2">
                  <div className="stat-card"><h3>{t('aiCard1Title')}</h3><div className="value" style={{fontSize:'0.95rem'}}>{t('aiCard1Text')}</div></div>
                  <div className="stat-card"><h3>{t('aiCard2Title')}</h3><div className="value" style={{fontSize:'0.95rem'}}>{t('aiCard2Text')}</div></div>
                  <div className="stat-card"><h3>{t('aiCard3Title')}</h3><div className="value" style={{fontSize:'0.95rem'}}>{t('aiCard3Text')}</div></div>
                  <div className="stat-card"><h3>{t('assistiveFlow')}</h3><div className="value" style={{fontSize:'0.95rem'}}>{t('assistiveFlowText')}</div></div>
                </div>
              </div>
            </div>
          </section>

          <section id="how-it-works" className="section container">
            <SectionHeader eyebrow={t('howItWorksEyebrow')} title={t('stepSectionTitle')} subtitle={t('stepSectionSubtitle')} />
            <div className="grid-3">
              {steps.map((step, idx) => <div key={idx} className="card" style={{padding:'1.3rem'}}>
                <div className="badge" style={{marginBottom:'0.85rem'}}>0{idx+1}</div>
                <h3 style={{margin:'0 0 .4rem'}}>{t(step.titleKey)}</h3>
                <p className="muted" style={{margin:0}}>{t(step.textKey)}</p>
              </div>)}
            </div>
          </section>

          <section className="section container">
            <div className="card" style={{padding:'1.5rem', background:'linear-gradient(135deg, rgba(93,124,63,0.08), rgba(142,179,196,0.12))'}}>
              <div className="grid-2" style={{alignItems:'center'}}>
                <div>
                  <div className="badge"><Landmark size={15}/> {t('governmentEyebrow')}</div>
                  <h2 style={{fontFamily:'Poppins, sans-serif', fontSize:'1.6rem', margin:'0.8rem 0'}}>{t('governmentTitle')}</h2>
                  <p className="muted">{t('governmentSubtitle')}</p>
                </div>
                <div className="grid-2">
                  <div className="stat-card"><h3>{t('schemeMapping')}</h3><div className="value">24+</div></div>
                  <div className="stat-card"><h3>{t('districtReach')}</h3><div className="value">18</div></div>
                  <div className="stat-card"><h3>{t('monthlyReports')}</h3><div className="value">1.2k</div></div>
                  <div className="stat-card"><h3>{t('auditTrails')}</h3><div className="value">24/7</div></div>
                </div>
              </div>
            </div>
          </section>

          <section id="stories" className="section container">
            <SectionHeader eyebrow={t('successEyebrow')} title={t('successTitle')} subtitle={t('successSubtitle')} />
            <div className="grid-2">
              {testimonials.map((item, idx) => <div key={idx} className="card" style={{padding:'1.35rem'}}>
                <div style={{display:'flex', gap:'.6rem', alignItems:'center', marginBottom:'0.9rem'}}><MessageCircleHeart size={18} color="var(--accent)"/><span className="badge">{t('communityVoice')}</span></div>
                <p style={{fontSize:'1.04rem', color:'#334155', margin:'0 0 1rem'}}>“{item.quote}”</p>
                <div style={{fontWeight:700}}>{item.name}</div>
                <div className="muted">{item.role}</div>
              </div>)}
            </div>
          </section>

          <section className="section container">
            <SectionHeader eyebrow={t('galleryEyebrow')} title={t('galleryTitle')} subtitle={t('gallerySubtitle')} />
            <div role="region" aria-label={t('galleryTitle')} tabIndex={0} style={{display:'flex', gap:'1rem', overflowX:'auto', paddingBottom:'.75rem', scrollSnapType:'x mandatory'}}>
              {gallery.map((src, idx) => <motion.img key={idx} whileHover={{scale:1.02}} src={src} alt="SakhiSetu community" style={{width:'min(360px, 82vw)', flex:'0 0 min(360px, 82vw)', borderRadius:'24px', height:'240px', objectFit:'cover', boxShadow:'0 20px 40px rgba(15,23,42,.08)', scrollSnapAlign:'start'}} />)}
            </div>
          </section>

          <section id="faq" className="section container">
            <SectionHeader eyebrow={t('faqEyebrow')} title={t('faqTitle')} subtitle={t('faqSubtitle')} />
            <div className="grid-2">
              <div className="card" style={{padding:'1.2rem'}}>
                <h3 style={{marginTop:0}}>{t('faqQuestionOne')}</h3>
                <p className="muted">{t('faqAnswerOne')}</p>
              </div>
              <div className="card" style={{padding:'1.2rem'}}>
                <h3 style={{marginTop:0}}>{t('faqQuestionTwo')}</h3>
                <p className="muted">{t('faqAnswerTwo')}</p>
              </div>
            </div>
          </section>
        </main>

        <footer style={{padding:'3rem 0 2rem', borderTop:'1px solid var(--border)'}}>
          <div className="container" style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:'1rem', flexWrap:'wrap'}}>
            <div>
              <div className="brand" style={{marginBottom:'0.35rem'}}><div className="brand-mark">S</div><span>SakhiSetu</span></div>
              <div className="muted">{t('footerHomeText')}</div>
            </div>
            <div className="muted">{t('copyrightText')}</div>
          </div>
        </footer>
      </div>
    </PageTransition>
  );
}
