import { Landmark } from 'lucide-react';
import { PageTransition } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';
import { useAppData } from '../contexts/AppDataContext';
import { useAuth } from '../contexts/AuthContext';

export default function LoansPage() {
  const { t, translateRecordValue } = useLanguage();
  const { loans, approveLoan } = useAppData();
  const { isLeader } = useAuth();

  return (
    <PageTransition>
      <div className="page-shell" style={{padding:'1.2rem'}}>
        <div className="container">
          <section className="card" style={{padding:'1.2rem'}}>
            <div className="badge"><Landmark size={15}/>{t('loanBadge')}</div>
            <h2 style={{margin:'0.55rem 0', fontFamily:'Poppins, sans-serif'}}>{t('loanTitle')}</h2>
            <div className="grid-2" style={{marginTop:'1rem'}}>
              <div className="stat-card"><h3>{t('openRequests')}</h3><div className="value">14</div></div>
              <div className="stat-card"><h3>{t('recoveryRate')}</h3><div className="value">96%</div></div>
            </div>
          </section>
          <section className="card" aria-labelledby="repayment-tracker-title" style={{padding:'1.2rem', marginTop:'1rem'}}>
            <h2 id="repayment-tracker-title" style={{margin:'0 0 1rem', fontFamily:'Poppins, sans-serif'}}>{t('repaymentTracker')}</h2>
            {loans.length ? <div className="grid-2" style={{gap:'.85rem'}}>
              {loans.map((loan, idx) => <div key={loan.id || idx} className="card" style={{padding:'.95rem', background:'var(--surface)'}}>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:'.7rem', flexWrap:'wrap'}}>
                  <div><div style={{fontWeight:700}}>{loan.member}</div>{loan.tenure && <div className="muted">{loan.tenure}</div>}</div>
                  <div style={{display:'flex', gap:'.5rem', alignItems:'center', flexWrap:'wrap'}}>
                    <span className={`status-pill ${loan.status === 'Approved' ? 'status-approved' : loan.status === 'Overdue' ? 'status-overdue' : 'status-pending'}`}>{translateRecordValue(loan.status)}</span>
                    {isLeader && loan.status !== 'Approved' && <button className="btn btn-secondary" style={{padding:'0.4rem 0.7rem'}} onClick={() => approveLoan(loan.id)}>{t('approve')}</button>}
                  </div>
                </div>
                <div style={{marginTop:'.65rem', fontWeight:700, color:'var(--accent-dark)'}}>₹{Number(loan.amount || 0).toLocaleString('en-IN')}</div>
              </div>)}
            </div> : <p className="muted" style={{margin:0}}>{t('noLoanRecords')}</p>}
          </section>
        </div>
      </div>
    </PageTransition>
  );
}
