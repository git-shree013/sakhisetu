import { motion } from 'framer-motion';
import { BarChart3, TrendingUp } from 'lucide-react';
import { PageTransition } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';

export default function AnalyticsPage() {
  const { t } = useLanguage();
  return (
    <PageTransition>
      <div className="page-shell" style={{padding:'1.2rem'}}>
        <div className="container">
          <div className="card" style={{padding:'1.2rem'}}>
            <div className="badge">{t('analytics')}</div>
            <h2 style={{margin:'0.55rem 0', fontFamily:'Poppins, sans-serif'}}>{t('analyticsTitle')}</h2>
            <div className="grid-3" style={{marginTop:'1rem'}}>
              <div className="card" style={{padding:'1rem'}}><div style={{display:'flex', alignItems:'center', gap:'.6rem'}}><TrendingUp size={18} color="var(--accent)"/> {t('savingsTrend')}</div><div className="skeleton" style={{height:'120px', marginTop:'1rem'}} /></div>
              <div className="card" style={{padding:'1rem'}}><div style={{display:'flex', alignItems:'center', gap:'.6rem'}}><BarChart3 size={18} color="var(--accent)"/> {t('loanRecovery')}</div><div className="skeleton" style={{height:'120px', marginTop:'1rem'}} /></div>
              <div className="card" style={{padding:'1rem'}}><div style={{display:'flex', alignItems:'center', gap:'.6rem'}}><BarChart3 size={18} color="var(--accent)"/> {t('villagePerformance')}</div><div className="skeleton" style={{height:'120px', marginTop:'1rem'}} /></div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
