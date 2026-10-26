import { lazy, Suspense, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Navbar, Breadcrumbs } from './components/Layout';
import DashboardLayout from './components/DashboardLayout';
import CommandPalette from './components/CommandPalette';
import FloatingActionButton from './components/FloatingActionButton';
import Modal from './components/Modal';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import MembersPage from './pages/MembersPage';
import SavingsPage from './pages/SavingsPage';
import LoansPage from './pages/LoansPage';
import MeetingsPage from './pages/MeetingsPage';
import ReportsPage from './pages/ReportsPage';
import PaymentsPage from './pages/PaymentsPage';
import AuthPage from './pages/AuthPage';
import NotFoundPage from './pages/NotFoundPage';
import { useAppData } from './contexts/AppDataContext';
import { useLanguage } from './contexts/LanguageContext';
import { useAuth } from './contexts/AuthContext';

const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'));

function App() {
  const [commandOpen, setCommandOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionError, setActionError] = useState('');
  const [modalMode, setModalMode] = useState('member');
  const [form, setForm] = useState({ name: '', phone: '', village: '', savings: '', member: '', amount: '', title: '', scheduledFor: '', note: '' });
  const { addMember, recordSavings, addMeeting, recordPayment } = useAppData();
  const { isLeader } = useAuth();
  const { t } = useLanguage();
  const openModal = (mode) => {
    setActionError('');
    setModalMode(mode);
    setModalOpen(true);
  };

  const submitQuickAction = async (event) => {
    event.preventDefault();
    setActionError('');
    try {
      if (modalMode === 'member') await addMember({ name: form.name, phone: form.phone, village: form.village, savings: form.savings });
      if (modalMode === 'savings') await recordSavings({ member: form.member, amount: form.amount });
      if (modalMode === 'meeting') await addMeeting({ title: form.title, scheduledFor: form.scheduledFor, note: form.note });
      if (modalMode === 'payment') await recordPayment({ member: form.member, amount: form.amount, method: 'UPI' });
      setModalOpen(false);
      setForm({ name: '', phone: '', village: '', savings: '', member: '', amount: '', title: '', scheduledFor: '', note: '' });
    } catch (requestError) {
      setActionError(requestError.message);
    }
  };

  return (
    <>
      <Navbar onOpenCommand={() => setCommandOpen(true)} />
      <Breadcrumbs />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage onOpenCommand={() => setCommandOpen(true)} onOpenModal={openModal} />} />
          <Route path="/members" element={<MembersPage onOpenModal={openModal} />} />
          <Route path="/savings" element={<SavingsPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/loans" element={<LoansPage />} />
          <Route path="/meetings" element={<MeetingsPage onOpenModal={openModal} />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/analytics" element={<Suspense fallback={<div className="container card" style={{padding:'1.2rem'}}>{t('analyticsLoading')}</div>}><AnalyticsPage /></Suspense>} />
        </Route>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/join/:token" element={<AuthPage />} />
        <Route path="/forgot-password" element={<AuthPage />} />
        <Route path="/verify-email" element={<AuthPage />} />
        <Route path="/otp" element={<AuthPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} onOpen={() => setCommandOpen(true)} />
      {isLeader && <FloatingActionButton onOpenModal={openModal} />}
      <Modal open={modalOpen} title={modalMode === 'member' ? t('addNewMember') : modalMode === 'savings' ? t('recordSavings') : modalMode === 'payment' ? t('recordPayment') : t('scheduleMeeting')} onClose={() => setModalOpen(false)}>
        <form onSubmit={submitQuickAction} style={{ display: 'grid', gap: '.8rem' }}>
          {modalMode === 'member' && (<>
            <input className="input" placeholder={t('namePlaceholder')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="input" placeholder={t('phonePlaceholder')} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
            <input className="input" placeholder={t('villagePlaceholder')} value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} required />
            <input className="input" placeholder={t('openingSavingsPlaceholder')} value={form.savings} onChange={(e) => setForm({ ...form, savings: e.target.value })} />
          </>) }
          {modalMode === 'savings' && (<>
            <input className="input" placeholder={t('memberNamePlaceholder')} value={form.member} onChange={(e) => setForm({ ...form, member: e.target.value })} required />
            <input className="input" placeholder={t('amountColumn')} type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          </>) }
          {modalMode === 'payment' && (<>
            <input className="input" placeholder={t('memberNamePlaceholder')} value={form.member} onChange={(e) => setForm({ ...form, member: e.target.value })} required />
            <input className="input" placeholder={t('amountColumn')} type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          </>) }
          {modalMode === 'meeting' && (<>
            <input className="input" placeholder={t('meetingTitlePlaceholder')} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            <label className="muted" htmlFor="meeting-scheduled-for">{t('dateAndTime')}</label>
            <input id="meeting-scheduled-for" className="input" type="datetime-local" value={form.scheduledFor} min={new Date(Date.now() + 60000 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)} onChange={(e) => setForm({ ...form, scheduledFor: e.target.value })} required />
            <input className="input" placeholder={t('notesPlaceholder')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
          </>) }
          {actionError && <p role="alert" style={{margin:0, color:'var(--danger, #b42318)'}}>{actionError}</p>}
          <button className="btn btn-primary" type="submit">{t('save')}</button>
        </form>
      </Modal>
    </>
  );
}

export default App;
