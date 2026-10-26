export function parseReportDate(value) {
  if (!value) return null;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value));
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  const localDateMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(String(value));
  if (localDateMatch) {
    const [, day, month, year] = localDateMatch;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function getSavingsTrend(records, now = new Date(), locale = 'en-IN', monthCount = 6) {
  const monthNames = new Intl.DateTimeFormat(locale, { month: 'short' });
  const months = Array.from({ length: monthCount }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - monthCount + 1 + index, 1);
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
      month: monthNames.format(date),
      amount: 0
    };
  });
  const byMonth = new Map(months.map((month) => [month.key, month]));

  records.forEach((record) => {
    const date = parseReportDate(record.date);
    if (!date || !Number.isFinite(Number(record.amount))) return;
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const month = byMonth.get(key);
    if (month) month.amount += Number(record.amount);
  });

  return months;
}

export function getVillagePerformance(members) {
  const villages = new Map();
  members.forEach((member) => {
    const name = member.village?.trim() || 'Unassigned';
    const village = villages.get(name) || { village: name, members: 0, savings: 0 };
    village.members += 1;
    village.savings += Number(member.savings) || 0;
    villages.set(name, village);
  });
  return [...villages.values()].sort((a, b) => b.savings - a.savings);
}

export function getLoanStatusSummary(loans) {
  const statuses = new Map();
  loans.forEach((loan) => {
    const status = loan.status || 'Unknown';
    const entry = statuses.get(status) || { status, count: 0, amount: 0 };
    entry.count += 1;
    entry.amount += Number(loan.amount) || 0;
    statuses.set(status, entry);
  });
  return [...statuses.values()];
}

export function getReportRows({ members, savings, loans, meetings, payments }) {
  return [
    ...members.map((member) => ({
      section: 'Member',
      name: member.name,
      village: member.village || '',
      phone: member.phone || '',
      amount: Number(member.savings) || 0,
      status: member.status || '',
      date: '',
      details: member.loan || ''
    })),
    ...savings.map((record) => ({
      section: 'Savings',
      name: record.member || '',
      village: '',
      phone: '',
      amount: Number(record.amount) || 0,
      status: record.type || '',
      date: record.date || '',
      details: ''
    })),
    ...loans.map((loan) => ({
      section: 'Loan',
      name: loan.member || '',
      village: '',
      phone: '',
      amount: Number(loan.amount) || 0,
      status: loan.status || '',
      date: '',
      details: loan.tenure || ''
    })),
    ...payments.map((payment) => ({
      section: 'Payment',
      name: payment.member || '',
      village: '',
      phone: '',
      amount: Number(payment.amount) || 0,
      status: payment.status || '',
      date: payment.date || '',
      details: payment.method || ''
    })),
    ...meetings.map((meeting) => ({
      section: 'Meeting',
      name: meeting.title || '',
      village: '',
      phone: '',
      amount: '',
      status: '',
      date: meeting.time || '',
      details: meeting.note || ''
    }))
  ];
}

export function toCsv(rows) {
  const columns = [
    ['section', 'section'],
    ['name', 'name'],
    ['village', 'village'],
    ['phone', 'phone'],
    ['amount_inr', 'amount'],
    ['status', 'status'],
    ['date', 'date'],
    ['details', 'details']
  ];
  const escapeCell = (value) => {
    const text = String(value ?? '');
    const safeText = typeof value === 'string' && /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
    return /[",\r\n]/.test(safeText) ? `"${safeText.replace(/"/g, '""')}"` : safeText;
  };
  return [
    columns.map(([heading]) => heading).join(','),
    ...rows.map((row) => columns.map(([, key]) => escapeCell(row[key])).join(','))
  ].join('\r\n');
}
