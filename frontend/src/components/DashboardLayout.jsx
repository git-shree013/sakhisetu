import { BarChart, CalendarDays, CircleDollarSign, FileText, Landmark, LogOut, TrendingUp, Users, Wallet2 } from 'lucide-react';
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useAppData } from '../contexts/AppDataContext';

const navigation = [
  { path: '/dashboard', titleKey: 'dashboard', icon: TrendingUp, end: true },
  { path: '/members', titleKey: 'memberColumn', icon: Users },
  { path: '/savings', titleKey: 'savingsColumn', icon: Wallet2 },
  { path: '/payments', titleKey: 'payments', icon: CircleDollarSign },
  { path: '/loans', titleKey: 'loanColumn', icon: Landmark },
  { path: '/meetings', titleKey: 'meetingsBadge', icon: CalendarDays },
  { path: '/reports', titleKey: 'reports', icon: FileText },
  { path: '/analytics', titleKey: 'analytics', icon: BarChart }
];

export default function DashboardLayout() {
  const { t } = useLanguage();
  const { session, clearSession } = useAuth();
  const { loading, error } = useAppData();
  const location = useLocation();
  if (!session?.token) return <Navigate to="/login" replace state={{ from: location }} />;
  if (loading) return <main className="container card" style={{padding:'1.2rem'}}>{t('loadingGroupData')}</main>;
  if (error) return <main className="container card" role="alert" style={{padding:'1.2rem'}}>{error}</main>;

  return (
    <div className="dashboard-layout">
      <aside className="sidebar" aria-label={t('dashboardNavigation')}>
        <Link className="brand dashboard-brand" to="/">
          <div className="brand-mark">S</div>
          <span>SakhiSetu</span>
        </Link>
        <nav className="dashboard-nav">
          {navigation.map(({ path, titleKey, icon: Icon, end }) => (
            <NavLink key={path} to={path} end={end} className={({ isActive }) => isActive ? 'active' : undefined}>
              <Icon size={18}/><span>{t(titleKey)}</span>
            </NavLink>
          ))}
        </nav>
        <button className="dashboard-signout" type="button" onClick={clearSession}>
          <LogOut size={18}/><span>{t('signOut')}</span>
        </button>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
