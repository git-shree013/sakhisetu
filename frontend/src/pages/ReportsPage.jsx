import { useMemo, useState } from 'react';
import { FileDown, FileSpreadsheet, FileText, Printer, Search } from 'lucide-react';
import { PageTransition } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';
import { useAppData } from '../contexts/AppDataContext';
import { getReportRows, parseReportDate, toCsv } from '../utils/reporting';

const reportStatusTranslations = {
  Approved: 'reportApproved',
  'Under review': 'reportStatusUnderReview',
  Strong: 'reportStatusStrong',
  Open: 'reportStatusOpen',
  New: 'reportStatusNew',
  Paid: 'paymentSuccess',
  Pending: 'paymentPending',
  Overdue: 'statusOverdue',
  Active: 'statusActive',
  Deposit: 'depositType'
};

function downloadReport(content, fileName, mimeType) {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ReportsPage() {
  const { t, language } = useLanguage();
  const { members, savings, loans, meetings, payments } = useAppData();
  const [recordType, setRecordType] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const rows = useMemo(() => getReportRows({ members, savings, loans, meetings, payments }), [members, savings, loans, meetings, payments]);
  const filteredRows = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    return rows.filter((row) => {
      const matchesType = recordType === 'All' || row.section === recordType;
      const matchesSearch = !query || Object.values(row).some((value) => String(value ?? '').toLocaleLowerCase().includes(query));
      return matchesType && matchesSearch;
    });
  }, [rows, recordType, searchTerm]);
  const totalSavings = members.reduce((total, member) => total + (Number(member.savings) || 0), 0);
  const totalLoanValue = loans.reduce((total, loan) => total + (Number(loan.amount) || 0), 0);
  const formatCurrency = (value) => `₹${Number(value).toLocaleString('en-IN')}`;
  const formatDate = (value) => {
    const date = parseReportDate(value);
    return date ? new Intl.DateTimeFormat(`${language}-IN`, { day: 'numeric', month: 'short', year: 'numeric' }).format(date) : value;
  };

  const exportCsv = (forSpreadsheet = false) => {
    const csv = `\uFEFF${toCsv(filteredRows)}`;
    const suffix = forSpreadsheet ? 'excel-ready' : 'report';
    downloadReport(csv, `sakhisetu-${suffix}-${new Date().toISOString().slice(0, 10)}.csv`, 'text/csv;charset=utf-8');
  };

  const reportFormats = [
    {
      format: 'PDF',
      description: t('reportPdfText'),
      icon: Printer,
      action: () => window.print(),
      button: t('printReport')
    },
    {
      format: 'Excel',
      description: t('reportExcelText'),
      icon: FileSpreadsheet,
      action: () => exportCsv(true),
      button: t('download')
    },
    {
      format: 'CSV',
      description: t('reportCsvText'),
      icon: FileText,
      action: () => exportCsv(),
      button: t('download')
    }
  ];

  return (
    <PageTransition>
      <div className="page-shell reports-page" style={{padding:'1.2rem'}}>
        <div className="container">
          <div className="card" style={{padding:'1.2rem'}}>
            <div className="badge">{t('reports')}</div>
            <h2 style={{margin:'0.55rem 0', fontFamily:'Poppins, sans-serif'}}>{t('reportsTitle')}</h2>
            <p className="muted">{t('reportDownloadText')}</p>
            <div className="reports-toolbar">
              <label className="report-search">
                <span className="sr-only">{t('searchReports')}</span>
                <Search size={17} aria-hidden="true" />
                <input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder={t('searchReports')} />
              </label>
              <div className="report-filters" role="group" aria-label={t('filterByRecordType')}>
                {['All', 'Member', 'Savings', 'Loan', 'Payment', 'Meeting'].map((type) => {
                  const count = type === 'All' ? rows.length : rows.filter((row) => row.section === type).length;
                  return <button key={type} type="button" className={`report-filter${recordType === type ? ' is-active' : ''}`} aria-pressed={recordType === type} onClick={() => setRecordType(type)}>
                    {t(`reportFilter${type}`)} <span>{count}</span>
                  </button>;
                })}
              </div>
              <div className="report-result-count" aria-live="polite">{filteredRows.length} {t('reportRecords')}</div>
            </div>
            <div className="grid-3 reports-actions" style={{marginTop:'1rem'}}>
              {reportFormats.map(({ format, description, icon: Icon, action, button }) => (
                <div key={format} className="card" style={{padding:'1rem'}}>
                  <div style={{display:'flex', alignItems:'center', gap:'.6rem'}}><Icon size={18} color="var(--accent)"/> {format}</div>
                  <p className="muted" style={{marginTop:'.75rem'}}>{description}</p>
                  <button className="btn btn-primary" style={{marginTop:'.85rem'}} onClick={action}>
                    <FileDown size={16}/> {button}
                  </button>
                </div>
              ))}
            </div>
            <section className="card report-print-area" style={{padding:'1rem', marginTop:'1rem'}}>
              <h3 className="report-print-title">{t('reportPreview')}</h3>
              <div className="grid-3" style={{marginBottom:'1rem'}}>
                <div className="stat-card"><h3>{t('totalMembers')}</h3><div className="value">{members.length.toLocaleString('en-IN')}</div></div>
                <div className="stat-card"><h3>{t('totalSavings')}</h3><div className="value">{formatCurrency(totalSavings)}</div></div>
                <div className="stat-card"><h3>{t('loanPortfolio')}</h3><div className="value">{formatCurrency(totalLoanValue)}</div></div>
              </div>
              <div className="report-table-scroll">
                <table className="table">
                  <thead>
                    <tr>
                      <th>{t('reportType')}</th><th>{t('memberColumn')}</th><th>{t('village')}</th>
                      <th>{t('amountColumn')}</th><th>{t('statusColumn')}</th><th>{t('dateColumn')}</th><th>{t('details')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row, index) => (
                      <tr key={`${row.section}-${row.name}-${index}`}>
                        <td>{t(`reportSection${row.section}`)}</td><td>{row.name}</td><td>{row.village || '—'}</td>
                        <td>{row.amount === '' ? '—' : formatCurrency(row.amount)}</td>
                        <td>{row.status ? t(reportStatusTranslations[row.status] || row.status) : '—'}</td>
                        <td>{row.date ? formatDate(row.date) : '—'}</td><td>{row.details || '—'}</td>
                      </tr>
                    ))}
                    {!filteredRows.length && <tr><td colSpan="7" className="muted">{searchTerm || recordType !== 'All' ? t('noReportMatches') : t('noReportData')}</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
