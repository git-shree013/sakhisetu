import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { apiRequest } from '../utils/api';
import { getSakhiAIResponse } from '../utils/sakhiAI.js';

const emptyData = { members: [], savings: [], loans: [], meetings: [], payments: [] };
const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { session, isLeader } = useAuth();
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(Boolean(session?.token));
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!session?.token) {
      setData(emptyData);
      setError('');
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    setError('');
    apiRequest('/group-data')
      .then((groupData) => {
        if (active) setData({ ...emptyData, ...groupData });
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [session?.token]);

  const saveRecord = async (kind, record) => {
    if (!isLeader) throw new Error('Member accounts have read-only access');
    const result = await apiRequest(`/group-data/${kind}`, {
      method: 'POST',
      body: JSON.stringify(record)
    });
    setData({ ...emptyData, ...result.data });
    return result.record;
  };

  const addMember = (memberInput) => saveRecord('members', {
    id: Date.now(),
    name: memberInput.name.trim(),
    phone: memberInput.phone.trim(),
    village: memberInput.village.trim(),
    email: memberInput.email || '',
    savings: Number(memberInput.savings) || 0,
    loan: 'New',
    attendance: '100%',
    status: 'Active'
  });

  const recordSavings = (recordInput) => saveRecord('savings', {
    id: Date.now(),
    member: recordInput.member.trim(),
    amount: Number(recordInput.amount),
    date: new Date().toISOString().slice(0, 10),
    type: 'Deposit'
  });

  const approveLoan = async (loanId) => {
    if (!isLeader) throw new Error('Member accounts have read-only access');
    const result = await apiRequest(`/group-data/loans/${encodeURIComponent(loanId)}/approve`, { method: 'PATCH' });
    setData({ ...emptyData, ...result.data });
  };

  const addMeeting = (meetingInput) => {
    const scheduledFor = new Date(meetingInput.scheduledFor);
    if (Number.isNaN(scheduledFor.getTime())) throw new Error('Choose a valid meeting date and time');
    return saveRecord('meetings', {
      id: Date.now(),
      title: meetingInput.title.trim(),
      scheduledFor: scheduledFor.toISOString(),
      time: scheduledFor.toLocaleString(),
      note: (meetingInput.note || '').trim()
    });
  };

  const recordPayment = (paymentInput) => saveRecord('payments', {
    id: Date.now(),
    member: paymentInput.member.trim(),
    amount: Number(paymentInput.amount),
    date: new Date().toISOString().slice(0, 10),
    method: paymentInput.method || 'UPI',
    status: 'Paid'
  });

  const askSakhiAI = (query) => getSakhiAIResponse(query, {
    members: data.members.length,
    activeLoans: data.loans.filter((loan) => loan.status === 'Approved').length,
    overdueLoans: data.loans.filter((loan) => loan.status === 'Overdue').length,
    totalSavings: data.savings.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  });

  const value = useMemo(() => ({
    ...data,
    loading,
    error,
    addMember,
    recordSavings,
    approveLoan,
    addMeeting,
    recordPayment,
    askSakhiAI
  }), [data, loading, error, isLeader]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  return useContext(AppDataContext);
}
