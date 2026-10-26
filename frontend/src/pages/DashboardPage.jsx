import { motion } from 'framer-motion';
import { BarChart, Bell, Brain, CalendarDays, ChevronRight, CircleDollarSign, FileText, Landmark, Plus, Search, Settings, TrendingUp, Users, Wallet2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/Layout';
import SakhiAI from '../components/SakhiAI';
import { useLanguage } from '../contexts/LanguageContext';

const cards = [
  { titleKey: 'totalMembers', value: '1,248', change: '+12.4%', icon: Users },
  { titleKey: 'totalSavings', value: '₹24.8L', change: '+8.2%', icon: Wallet2 },
  { titleKey: 'activeLoans', value: '184', change: '+5.1%', icon: Landmark },
  { titleKey: 'monthlyCollection', value: '₹4.6L', change: '+14.3%', icon: CircleDollarSign }
];

const activities = [
  { titleKey: 'activityShantiDeposit', timeValue: 8, timeKey: 'minutesAgo', tone: 'approved' },
  { titleKey: 'activityMeeraLoan', timeValue: 1, timeKey: 'hourAgo', tone: 'approved' },
  { titleKey: 'activityMeetingUpdated', timeValue: 4, timeKey: 'hoursAgo', tone: 'pending' },
  { titleKey: 'activityReminderCreated', timeKey: 'tomorrow', tone: 'pending' }
];

const meetings = [
  { titleKey: 'monthlyReviewMeeting', timeKey: 'meetingTime' },
  { titleKey: 'loanCommitteeMeeting', timeKey: 'meetingTime' },
  { titleKey: 'savingsCircleMeeting', timeKey: 'meetingTime' }
];

export default function DashboardPage() {
  const { t } = useLanguage();

  return (
    <PageTransition>
      <div className="dashboard-layout">
        <aside className="sidebar">
          <div className="brand" style={{marginBottom:'1.6rem'}}>
            <div className="brand-mark">S</div>
            <span>SakhiSetu</span>
          </div>
          <Link className="active" to="/dashboard"><TrendingUp size={18}/> {t('dashboard')}</Link>
          <Link to="/members"><Users size={18}/> {t('memberColumn')}</Link>
          <Link to="/savings"><Wallet2 size={18}/> {t('savingsColumn')}</Link>
          <Link to="/loans"><Landmark size={18}/> {t('loanColumn')}</Link>
          <Link to="/meetings"><CalendarDays size={18}/> {t('meetingsBadge')}</Link>
          <Link to="/reports"><FileText size={18}/> {t('reports')}</Link>
          <Link to="/analytics"><BarChart size={18}/> {t('analytics')}</Link>
          <Link to="/login"><Settings size={18}/> {t('signOut')}</Link>
        </aside>
        <main className="main-content">
          <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:'1rem', marginBottom:'1.2rem', flexWrap:'wrap'}}>
            <div>
              <div className="badge">{t('overviewBadge')}</div>
              <h2 style={{margin:'0.4rem 0 0', fontFamily:'Poppins, sans-serif'}}>{t('dashboardTitle')}</h2>
            </div>
            <div style={{display:'flex', gap:'.6rem', alignItems:'center'}}>
              <button className="btn btn-secondary"><Search size={16}/></button>
              <button className="btn btn-secondary"><Bell size={16}/></button>
              <Link to="/members" className="btn btn-primary"><Plus size={16}/> {t('newMember')}</Link>
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="grid-2" style={{gap:'1rem'}}>
              {cards.map((card, idx) => {
                const Icon = card.icon;
                return <motion.div key={idx} whileHover={{y:-4}} className="stat-card">
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <h3>{t(card.titleKey)}</h3>
                    <div className="brand-mark" style={{width:'36px', height:'36px', borderRadius:'12px'}}><Icon size={16}/></div>
                  </div>
                  <div className="value" style={{marginTop:'0.25rem'}}>{card.value}</div>
                  <div className="muted" style={{fontSize:'.9rem'}}>{card.change} {t('fromLastMonth')}</div>
                </motion.div>;
              })}
            </div>
            <div className="card" style={{padding:'1.2rem'}}>
              <div className="section-title" style={{marginBottom:'1rem'}}>
                <h2 style={{fontSize:'1.2rem'}}>{t('upcomingMeetings')}</h2>
                <a href="#" className="muted">{t('viewAll')}</a>
              </div>
              <div style={{display:'grid', gap:'.8rem'}}>
                {meetings.map((meeting, idx) => <div key={idx} className="card" style={{padding:'.9rem', background:'#fdfcf7'}}>
                  <div style={{fontWeight:700}}>{t(meeting.titleKey)}</div>
                  <div className="muted">{t(meeting.timeKey)}</div>
                </div>)}
              </div>
            </div>
          </div>

          <div className="grid-2" style={{marginTop:'1.2rem', gap:'1rem'}}>
            <div className="card" style={{padding:'1.2rem'}}>
              <div className="section-title">
                <h2 style={{fontSize:'1.2rem'}}>{t('recentActivity')}</h2>
                <a href="#" className="muted">{t('syncLabel')}</a>
              </div>
              <div style={{display:'grid', gap:'.8rem'}}>
                {activities.map((item, idx) => {
                  const timeText = item.timeKey === 'tomorrow' ? t(item.timeKey) : `${item.timeValue} ${t(item.timeKey)}`;
                  return <div key={idx} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'.8rem 0', borderBottom:'1px solid var(--border)'}}>
                    <div>
                      <div style={{fontWeight:700}}>{t(item.titleKey)}</div>
                      <div className="muted">{timeText}</div>
                    </div>
                    <span className={`status-pill ${item.tone === 'approved' ? 'status-approved' : 'status-pending'}`}>{item.tone === 'approved' ? t('paymentSuccess') : t('paymentPending')}</span>
                  </div>;
                })}
              </div>
            </div>
            <div className="card" style={{padding:'1.2rem'}}>
              <div className="section-title">
                <h2 style={{fontSize:'1.2rem'}}>{t('quickActionsTitle')}</h2>
              </div>
              <div style={{display:'grid', gap:'.75rem'}}>
                {[t('actionMember'), t('actionDeposit'), t('actionLoan'), t('actionMeeting')].map((action, idx) => <button key={idx} className="btn btn-secondary" style={{justifyContent:'space-between', padding:'0.9rem 1rem'}}><span>{action}</span><ChevronRight size={16}/></button>)}
              </div>
              <div className="card" style={{marginTop:'1rem', padding:'1rem', background:'linear-gradient(135deg, rgba(93,124,63,0.08), rgba(142,179,196,0.12))'}}>
                <div style={{display:'flex', alignItems:'center', gap:'.6rem', marginBottom:'.45rem'}}><Brain size={16} color="var(--accent)"/><strong>{t('aiPanelTitle')}</strong></div>
                <p className="muted" style={{margin:'0 0 .7rem'}}>{t('aiPanelText')}</p>
                <button className="btn btn-primary">{t('actionPrompt')}</button>
              </div>
              <SakhiAI />
            </div>
          </div>
        </main>
      </div>
    </PageTransition>
  );
}
