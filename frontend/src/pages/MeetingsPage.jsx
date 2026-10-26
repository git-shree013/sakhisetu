import { CalendarClock, CalendarPlus, ClipboardList, ImagePlus } from 'lucide-react';
import { PageTransition } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';
import { useAppData } from '../contexts/AppDataContext';
import { useAuth } from '../contexts/AuthContext';

export default function MeetingsPage({ onOpenModal }) {
  const { t, language } = useLanguage();
  const { meetings } = useAppData();
  const { isLeader } = useAuth();
  const currentTime = Date.now();
  const scheduledMeetings = meetings
    .filter((meeting) => meeting.scheduledFor && !Number.isNaN(new Date(meeting.scheduledFor).getTime()))
    .sort((left, right) => new Date(left.scheduledFor) - new Date(right.scheduledFor));
  const upcomingMeetings = scheduledMeetings.filter((meeting) => new Date(meeting.scheduledFor).getTime() >= currentTime);
  const formatMeetingTime = (value) => new Intl.DateTimeFormat(`${language}-IN`, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));

  return (
    <PageTransition>
      <div className="page-shell" style={{padding:'1.2rem'}}>
        <div className="container">
          <div className="card" style={{padding:'1.2rem'}}>
            <div className="section-title" style={{alignItems:'center', gap:'1rem', flexWrap:'wrap'}}>
              <div>
                <div className="badge">{t('meetingsBadge')}</div>
                <h2 style={{margin:'0.55rem 0', fontFamily:'Poppins, sans-serif'}}>{t('meetingsTitle')}</h2>
              </div>
              {isLeader && <button className="btn btn-primary" type="button" onClick={() => onOpenModal('meeting')}><CalendarPlus size={17}/>{t('scheduleMeeting')}</button>}
            </div>
            <div className="grid-2" style={{marginTop:'1rem'}}>
              <div className="card" style={{padding:'1rem', background:'#fcfbf8'}}>
                <div style={{display:'flex', alignItems:'center', gap:'.6rem', marginBottom:'.7rem'}}><CalendarClock size={18} color="var(--accent)"/> {t('upcomingMeeting')}</div>
                {upcomingMeetings.length ? upcomingMeetings.map((meeting) => (
                  <div key={meeting.id} style={{padding:'.75rem 0', borderBottom:'1px solid var(--border)'}}>
                    <div style={{fontWeight:700}}>{meeting.title}</div>
                    <div className="muted">{formatMeetingTime(meeting.scheduledFor)}</div>
                    {meeting.note && <div className="muted" style={{marginTop:'.3rem'}}>{meeting.note}</div>}
                  </div>
                )) : <div className="muted">{t('noMeetings')}</div>}
              </div>
              <div className="card" style={{padding:'1rem', background:'#fcfbf8'}}>
                <div style={{display:'flex', alignItems:'center', gap:'.6rem', marginBottom:'.7rem'}}><ClipboardList size={18} color="var(--accent)"/> {t('attendanceLabel')}</div>
                <div style={{fontWeight:700}}>{t('attendanceValue')}</div>
                <div className="muted">{t('attendanceText')}</div>
              </div>
            </div>
            <div className="card" style={{padding:'1rem', background:'#fcfbf8', marginTop:'1rem'}}>
              <div style={{display:'flex', alignItems:'center', gap:'.6rem', marginBottom:'.7rem'}}><ImagePlus size={18} color="var(--accent)"/> {t('photoUploads')}</div>
              <div className="muted">{meetings.slice(0, 3).map((meeting) => <div key={meeting.id} style={{marginTop:'.4rem'}}>{meeting.title} • {meeting.scheduledFor ? formatMeetingTime(meeting.scheduledFor) : meeting.time}</div>)}</div>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
