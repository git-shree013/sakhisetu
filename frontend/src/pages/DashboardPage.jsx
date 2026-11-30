import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Brain, CalendarDays, ChevronRight, CircleDollarSign, Landmark, Plus, Search, TrendingUp, Users, Wallet2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageTransition } from '../components/Layout';
import SakhiAI from '../components/SakhiAI';
import { useAppData } from '../contexts/AppDataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { parseReportDate } from '../utils/reporting';
import { useAuth } from '../contexts/AuthContext';

const activityStatusTranslations = {
  Approved: 'reportStatusApproved',
  Paid: 'paymentSuccess',
  Pending: 'paymentPending',
  Overdue: 'statusOverdue',
  Deposit: 'depositType'
};

export default function DashboardPage({ onOpenCommand, onOpenModal }) {
  const { t, formatRecordDate } = useLanguage();
  const { members, savings, loans, payments, meetings, askSakhiAI } = useAppData();
  const { isLeader } = useAuth();
  const [guidance, setGuidance] = useState('');

  const memberSavings = members.reduce((total, member) => total + (Number(member.savings) || 0), 0);
  const activeLoans = loans.filter((loan) => loan.status === 'Approved').length;
  const now = new Date();
  const monthlyCollection = savings.reduce((total, record) => {
    const date = parseReportDate(record.date);
    return date && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
      ? total + (Number(record.amount) || 0)
      : total;
  }, 0);
  const money = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

  const stats = [
    { titleKey: 'totalMembers', value: members.length.toLocaleString('en-IN'), icon: Users, path: '/members' },
    { titleKey: 'totalSavings', value: money(memberSavings), icon: Wallet2, path: '/savings' },
    { titleKey: 'activeLoans', value: activeLoans.toLocaleString('en-IN'), icon: Landmark, path: '/loans' },
    { titleKey: 'monthlyCollection', value: money(monthlyCollection), icon: CircleDollarSign, path: '/payments' }
  ];

  const recentActivity = [
    ...savings.map((record) => ({
      id: `saving-${record.id}`,
      name: record.member,
      category: t('savingsColumn'),
      detail: `${money(record.amount)} · ${formatRecordDate(record.date)}`,
      status: record.type || 'Deposit',
      timestamp: parseReportDate(record.date)?.getTime() || 0,
      path: '/savings'
    })),
    ...payments.map((record) => ({
      id: `payment-${record.id}`,
      name: record.member,
      category: t('payments'),
      detail: `${money(record.amount)} · ${formatRecordDate(record.date)}`,
      status: record.status,
      timestamp: parseReportDate(record.date)?.getTime() || 0,
      path: '/payments'
    })),
    ...loans.map((record) => ({
      id: `loan-${record.id}`,
      name: record.member,
      category: t('loanColumn'),
      detail: `${money(record.amount)} · ${record.tenure}`,
      status: record.status,
      timestamp: 0,
      path: '/loans'
    })),
    ...meetings.map((record) => ({
      id: `meeting-${record.id}`,
      name: record.title,
      category: t('meetingsBadge'),
      detail: record.time,
      status: '',
      timestamp: record.scheduledFor ? new Date(record.scheduledFor).getTime() : 0,
      path: '/meetings'
    }))
  ].sort((left, right) => right.timestamp - left.timestamp).slice(0, 8);

  const nowTime = now.getTime();
  const upcomingMeetings = meetings
    .filter((meeting) => meeting.scheduledFor && !Number.isNaN(new Date(meeting.scheduledFor).getTime()))
    .filter((meeting) => new Date(meeting.scheduledFor).getTime() >= nowTime)
    .sort((left, right) => new Date(left.scheduledFor).getTime() - new Date(right.scheduledFor).getTime())
    .slice(0, 4);

  const quickActions = [
    { title: t('actionMember'), mode: 'member' },
    { title: t('actionDeposit'), mode: 'savings' },
    { title: t('actionLoan'), path: '/loans' },
    { title: t('actionMeeting'), mode: 'meeting' }
  ];

  return (
    <PageTransition>
      <div>
          <div className="dashboard-header">
            <div>
              <div className="badge">{t('overviewBadge')}</div>
              <h2 style={{margin:'0.4rem 0 0', fontFamily:'Poppins, sans-serif'}}>{t('dashboard')}</h2>
            </div>
            <div className="dashboard-header-actions">
              <button className="btn btn-secondary dashboard-icon-button" aria-label={t('searchReports')} title={t('searchReports')} onClick={onOpenCommand}><Search size={16}/></button>
              <Link to="/payments" className="btn btn-secondary dashboard-icon-button" aria-label={t('payments')} title={t('payments')}><Bell size={16}/></Link>
              {isLeader && <button className="btn btn-primary" onClick={() => onOpenModal('member')}><Plus size={16}/> {t('newMember')}</button>}
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-stats">
              {stats.map(({ titleKey, value, icon: Icon, path }) => (
                <motion.div key={titleKey} whileHover={{y:-4}} whileTap={{scale:.99}}>
                  <Link to={path} className="stat-card dashboard-stat-link">
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                      <h3>{t(titleKey)}</h3>
                      <div className="brand-mark" style={{width:'36px', height:'36px', borderRadius:'12px'}}><Icon size={16}/></div>
                    </div>
                    <div className="value" style={{marginTop:'0.25rem'}}>{value}</div>
                    <span className="dashboard-stat-hint">{t('viewDetails')} <ChevronRight size={14}/></span>
                  </Link>
                </motion.div>
              ))}
            </div>
            <div className="card dashboard-panel">
              <div className="section-title" style={{marginBottom:'1rem'}}>
                <h2>{t('upcomingMeetings')}</h2>
                <Link to="/meetings" className="dashboard-text-link">{t('viewAll')}</Link>
              </div>
              <div className="dashboard-meetings">
                {upcomingMeetings.map((meeting) => (
                  <Link key={meeting.id} to="/meetings" className="dashboard-meeting">
                    <span className="dashboard-meeting-icon"><CalendarDays size={17}/></span>
                    <span className="dashboard-meeting-content"><strong>{meeting.title}</strong><span className="muted">{meeting.time}</span></span>
                    <ChevronRight size={16}/>
                  </Link>
                ))}
                {!upcomingMeetings.length && <p className="muted">{t('noMeetings')}</p>}
              </div>
              {isLeader && <button className="btn btn-secondary dashboard-add-meeting" onClick={() => onOpenModal('meeting')}><Plus size={16}/>{t('actionMeeting')}</button>}
            </div>
          </div>

          <div className="dashboard-lower-grid">
            <section className="card dashboard-panel">
              <div className="section-title">
                <h2>{t('recentActivity')}</h2>
                <Link to="/reports" className="dashboard-text-link">{t('viewAll')}</Link>
              </div>
              <div className="dashboard-activity-list">
                {recentActivity.map((item) => (
                  <Link key={item.id} to={item.path} className="dashboard-activity">
                    <span className="dashboard-activity-marker" aria-hidden="true"/>
                    <span className="dashboard-activity-content">
                      <strong>{item.name} · {item.category}</strong>
                      <span className="muted">{item.detail}</span>
                    </span>
                    {item.status && <span className={`status-pill ${item.status === 'Overdue' ? 'status-overdue' : item.status === 'Pending' ? 'status-pending' : 'status-approved'}`}>
                      {t(activityStatusTranslations[item.status] || item.status)}
                    </span>}
                  </Link>
                ))}
                {!recentActivity.length && <p className="muted">{t('noRecentActivity')}</p>}
              </div>
            </section>
            <section className="card dashboard-panel">
              <div className="section-title"><h2>{t('quickActionsTitle')}</h2></div>
              {isLeader && <div className="dashboard-quick-actions">
                {quickActions.map((action) => action.path ? (
                  <Link key={action.title} to={action.path} className="btn btn-secondary dashboard-quick-action"><span>{action.title}</span><ChevronRight size={16}/></Link>
                ) : (
                  <button key={action.title} className="btn btn-secondary dashboard-quick-action" onClick={() => onOpenModal(action.mode)}><span>{action.title}</span><ChevronRight size={16}/></button>
                ))}
              </div>}
              <div className="card dashboard-guidance">
                <div className="dashboard-guidance-title"><Brain size={17} color="var(--accent)"/><strong>{t('aiPanelTitle')}</strong></div>
                <p className="muted">{t('aiPanelText')}</p>
                <button className="btn btn-primary" onClick={() => setGuidance(askSakhiAI('summarize dashboard').message)}>{t('actionPrompt')}</button>
                {guidance && <p className="dashboard-guidance-result" aria-live="polite">{guidance}</p>}
              </div>
              <SakhiAI />
            </section>
          </div>
      </div>
    </PageTransition>
  );
}
