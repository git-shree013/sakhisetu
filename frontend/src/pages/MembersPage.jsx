import { Search, UserRoundPlus } from 'lucide-react';
import { useState } from 'react';
import { PageTransition } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';
import { useAppData } from '../contexts/AppDataContext';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../utils/api';

export default function MembersPage({ onOpenModal }) {
  const { t, translateRecordValue } = useLanguage();
  const { members } = useAppData();
  const { isLeader } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [inviteUrl, setInviteUrl] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [copyMessage, setCopyMessage] = useState('');
  const normalizedSearch = searchTerm.trim().toLocaleLowerCase();
  const filteredMembers = members.filter((member) =>
    [member.name, member.phone, member.village]
      .some((value) => String(value || '').toLocaleLowerCase().includes(normalizedSearch))
  );

  const createInvitation = async () => {
    setInviteError('');
    setInviteUrl('');
    setCopyMessage('');
    setInviteLoading(true);
    try {
      const result = await apiRequest('/auth/invitations', { method: 'POST', body: JSON.stringify({}) });
      setInviteUrl(`${window.location.origin}${result.invitationPath}`);
    } catch (requestError) {
      setInviteError(requestError.message);
    } finally {
      setInviteLoading(false);
    }
  };

  const copyInvitation = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopyMessage(t('inviteCopied'));
    } catch (copyError) {
      setCopyMessage(t('inviteCopyFailed'));
    }
  };

  return (
    <PageTransition>
      <div className="page-shell" style={{padding:'1.4rem'}}>
        <div className="container">
          <div className="card" style={{padding:'1.3rem'}}>
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', gap:'1rem', flexWrap:'wrap'}}>
              <div>
                <div className="badge">{t('membersBadge')}</div>
                <h2 style={{margin:'0.4rem 0 0', fontFamily:'Poppins, sans-serif'}}>{t('membersTitle')}</h2>
              </div>
              <div style={{display:'flex', gap:'.6rem'}}>
                <label style={{display:'flex', alignItems:'center', gap:'.5rem', padding:'0.75rem 1rem', borderRadius:'999px', border:'1px solid var(--border)', background:'var(--surface)'}}>
                  <Search size={16} />
                  <input
                    className="input"
                    type="search"
                    aria-label={t('searchMember')}
                    style={{border:'none', padding:0, width:'180px', background:'transparent'}}
                    placeholder={t('searchMember')}
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                  />
                </label>
                {isLeader && <>
                  <button className="btn btn-secondary" type="button" onClick={createInvitation} disabled={inviteLoading}>{inviteLoading ? t('creatingInvite') : t('inviteMember')}</button>
                  <button className="btn btn-primary" type="button" onClick={() => onOpenModal('member')}><UserRoundPlus size={16}/> {t('addMember')}</button>
                </>}
              </div>
            </div>
            {inviteUrl && <div className="invite-link-panel">
              <p>{t('inviteLinkHelp')}</p>
              <input className="input" readOnly value={inviteUrl} aria-label={t('inviteMember')} />
              <button className="btn btn-secondary" type="button" onClick={copyInvitation}>{t('copyInviteLink')}</button>
              {copyMessage && <span role="status" className="muted">{copyMessage}</span>}
            </div>}
            {inviteError && <p role="alert" className="invite-error">{inviteError}</p>}
            <div style={{marginTop:'1rem', overflowX:'auto'}}>
              <table className="table">
                <thead>
                  <tr><th>{t('memberColumn')}</th><th>{t('phoneLabel')}</th><th>{t('savingsColumn')}</th><th>{t('loanColumn')}</th><th>{t('attendanceColumn')}</th><th>{t('statusColumn')}</th></tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member) => <tr key={member.id}>
                    <td>
                      <div style={{display:'flex', alignItems:'center', gap:'.8rem'}}>
                        <div style={{width:'42px', height:'42px', borderRadius:'50%', background:'linear-gradient(135deg, var(--accent-soft), var(--blue))', display:'grid', placeItems:'center', fontWeight:700}}>{member.name.split(' ').map(x=>x[0]).join('')}</div>
                        <div>
                          <div style={{fontWeight:700}}>{member.name}</div>
                          <div className="muted">{t('memberRole')}</div>
                        </div>
                      </div>
                    </td>
                    <td>{member.phone}</td>
                    <td>₹{member.savings.toLocaleString('en-IN')}</td>
                    <td><span className={`status-pill ${member.loan === 'Approved' || member.loan === 'Open' ? 'status-approved' : 'status-pending'}`}>{translateRecordValue(member.loan)}</span></td>
                    <td>{member.attendance}</td>
                    <td>{translateRecordValue(member.status)}</td>
                  </tr>)}
                  {!filteredMembers.length && (
                    <tr>
                      <td colSpan="6" className="muted" style={{textAlign:'center', padding:'1.5rem'}}>
                        {members.length ? t('noMatchingMembers') : t('noMembersYet')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
