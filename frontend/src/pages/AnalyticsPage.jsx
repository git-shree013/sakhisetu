import { useState } from 'react';
import { BarChart3, TrendingUp, Users, Wallet } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { PageTransition } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';
import { useAppData } from '../contexts/AppDataContext';
import { getLoanStatusSummary, getSavingsTrend, getVillagePerformance } from '../utils/reporting';

const loanStatusColors = ['#5d7c3f', '#c59458', '#b53333', '#8eb3c4'];
const statusTranslationKeys = {
  Approved: 'reportStatusApproved',
  Pending: 'paymentPending',
  Overdue: 'statusOverdue',
  Active: 'statusActive',
  'Under review': 'reportStatusUnderReview',
  Strong: 'reportStatusStrong',
  Open: 'reportStatusOpen',
  New: 'reportStatusNew'
};

export default function AnalyticsPage() {
  const { t, language } = useLanguage();
  const { members, savings, loans } = useAppData();
  const [period, setPeriod] = useState(6);
  const [selectedLoanStatus, setSelectedLoanStatus] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('');
  const savingsTrend = getSavingsTrend(savings, new Date(), `${language}-IN`, period);
  const villagePerformance = getVillagePerformance(members);
  const loanStatuses = getLoanStatusSummary(loans);
  const totalMemberSavings = members.reduce((total, member) => total + (Number(member.savings) || 0), 0);
  const totalLoanValue = loans.reduce((total, loan) => total + (Number(loan.amount) || 0), 0);
  const focusedLoans = loans.filter((loan) => !selectedLoanStatus || loan.status === selectedLoanStatus);
  const villageMembers = members.filter((member) => member.village === selectedVillage);
  const formatCurrency = (value) => `₹${Number(value).toLocaleString('en-IN')}`;

  return (
    <PageTransition>
      <div className="page-shell" style={{padding:'1.2rem'}}>
        <div className="container">
          <div className="card" style={{padding:'1.2rem'}}>
            <div className="badge">{t('analytics')}</div>
            <h2 style={{margin:'0.55rem 0', fontFamily:'Poppins, sans-serif'}}>{t('analyticsTitle')}</h2>
            <div className="grid-3" style={{marginTop:'1rem'}}>
              <div className="stat-card">
                <div style={{display:'flex', alignItems:'center', gap:'.6rem'}}><Users size={18} color="var(--accent)"/> {t('totalMembers')}</div>
                <div className="value">{members.length.toLocaleString('en-IN')}</div>
              </div>
              <div className="stat-card">
                <div style={{display:'flex', alignItems:'center', gap:'.6rem'}}><Wallet size={18} color="var(--accent)"/> {t('totalSavings')}</div>
                <div className="value">{formatCurrency(totalMemberSavings)}</div>
              </div>
              <div className="stat-card">
                <div style={{display:'flex', alignItems:'center', gap:'.6rem'}}><BarChart3 size={18} color="var(--accent)"/> {t('loanPortfolio')}</div>
                <div className="value">{formatCurrency(totalLoanValue)}</div>
              </div>
            </div>
            <div className="grid-2" style={{marginTop:'1rem'}}>
              <section className="card analytics-chart">
                <div className="analytics-chart-heading">
                  <h3><TrendingUp size={18} color="var(--accent)"/> {t('savingsTrend')}</h3>
                  <div className="analytics-periods" role="group" aria-label={t('analyticsPeriod')}>
                    {[3, 6, 12].map((months) => (
                      <button key={months} type="button" className={`analytics-period${period === months ? ' is-active' : ''}`} aria-pressed={period === months} onClick={() => setPeriod(months)}>
                        {t(`months${months}`)}
                      </button>
                    ))}
                  </div>
                </div>
                {savings.length ? <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={savingsTrend} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
                    <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`} tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={75} />
                    <Tooltip cursor={{ fill: 'var(--accent-soft)', opacity: .45 }} formatter={(value) => [formatCurrency(value), t('totalSavings')]} />
                    <Bar dataKey="amount" fill="var(--accent)" radius={[6, 6, 0, 0]} activeBar={{ fill: 'var(--earth)' }} />
                  </BarChart>
                </ResponsiveContainer> : <p className="muted">{t('noSavingsData')}</p>}
              </section>
              <section className="card analytics-chart">
                <h3><BarChart3 size={18} color="var(--accent)"/> {t('loanPortfolio')}</h3>
                {loanStatuses.length ? <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={loanStatuses} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={92} innerRadius={48} paddingAngle={3} label={({ status, count }) => `${status}: ${count}`} onClick={(entry) => setSelectedLoanStatus((current) => current === entry.status ? '' : entry.status)} style={{ cursor: 'pointer' }}>
                      {loanStatuses.map((entry, index) => <Cell key={entry.status} fill={loanStatusColors[index % loanStatusColors.length]} stroke={entry.status === selectedLoanStatus ? 'var(--text)' : 'var(--surface)'} strokeWidth={entry.status === selectedLoanStatus ? 3 : 2} />)}
                    </Pie>
                    <Tooltip formatter={(value, _name, item) => [`${value} · ${formatCurrency(item.payload.amount)}`, item.payload.status]} />
                    <Legend verticalAlign="bottom" height={30} onClick={(entry) => setSelectedLoanStatus((current) => current === entry.value ? '' : entry.value)} wrapperStyle={{ cursor: 'pointer' }} />
                  </PieChart>
                </ResponsiveContainer> : <p className="muted">{t('noLoanData')}</p>}
                {loanStatuses.length > 0 && <div className="analytics-selection" aria-live="polite">
                  <div className="analytics-selection-heading">
                    <strong>{selectedLoanStatus ? t(`reportStatus${selectedLoanStatus}`) : t('allLoanStatuses')}</strong>
                    <button className="text-button" type="button" onClick={() => setSelectedLoanStatus('')}>{t('clearFilter')}</button>
                  </div>
                  {focusedLoans.map((loan) => (
                    <div className="analytics-record" key={loan.id}>
                      <span>{loan.member}</span>
                      <span className={`status-pill ${loan.status === 'Approved' ? 'status-approved' : loan.status === 'Overdue' ? 'status-overdue' : 'status-pending'}`}>{t(statusTranslationKeys[loan.status] || loan.status)}</span>
                      <strong>{formatCurrency(loan.amount)}</strong>
                    </div>
                  ))}
                  {!focusedLoans.length && <p className="muted">{t('noLoanData')}</p>}
                </div>}
              </section>
            </div>
            <section className="card analytics-chart" style={{marginTop:'1rem'}}>
              <div className="analytics-chart-heading">
                <h3><BarChart3 size={18} color="var(--accent)"/> {t('villagePerformance')}</h3>
                {selectedVillage && <button className="text-button" type="button" onClick={() => setSelectedVillage('')}>{t('showAllVillages')}</button>}
              </div>
              {villagePerformance.length ? <ResponsiveContainer width="100%" height={300}>
                <BarChart data={villagePerformance} margin={{ top: 12, right: 16, bottom: 0, left: 0 }} onClick={(event) => {
                  const village = event?.activePayload?.[0]?.payload?.village;
                  if (village) setSelectedVillage((current) => current === village ? '' : village);
                }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="village" tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`} tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={75} />
                  <Tooltip cursor={{ fill: 'var(--accent-soft)', opacity: .45 }} formatter={(value, _name, item) => [formatCurrency(value), `${item.payload.members} ${t('membersLabel')}`]} />
                  <Bar dataKey="savings" fill="var(--blue)" radius={[6, 6, 0, 0]} activeBar={{ fill: 'var(--accent)' }} style={{ cursor: 'pointer' }} />
                </BarChart>
              </ResponsiveContainer> : <p className="muted">{t('noMemberData')}</p>}
              {selectedVillage && <div className="analytics-selection" aria-live="polite">
                <div className="analytics-selection-heading">
                  <strong>{selectedVillage}</strong>
                  <span className="muted">{villageMembers.length} {t('membersLabel')}</span>
                </div>
                {villageMembers.map((member) => (
                  <div className="analytics-record" key={member.id}>
                    <span>{member.name}</span>
                    <span className="muted">{t(statusTranslationKeys[member.status] || member.status)}</span>
                    <strong>{formatCurrency(member.savings)}</strong>
                  </div>
                ))}
              </div>}
            </section>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
