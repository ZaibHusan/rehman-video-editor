export function formatMoney(amount = 0, currency = 'PKR') {
  const num = Number(amount) || 0;
  if (currency === 'USD') {
    return `$${num.toLocaleString('en-US')}`;
  }
  return `Rs. ${num.toLocaleString('en-PK')}`;
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function buildPaymentReminderWhatsAppUrl(record) {
  const raw = String(record.clientPhone || '').replace(/\D/g, '');
  const cleanPhone =
    raw.startsWith('03') && raw.length === 11 ? `92${raw.slice(1)}` : raw;

  const total = Number(record.totalAmount) || 0;
  const paid = Number(record.paidAmount) || 0;
  const debt = Math.max(0, total - paid);
  const credit = Math.max(0, paid - total);
  const videos = Number(record.reelsCount) || 0;

  const lines = [
    `Assalam-o-Alaikum ${record.clientName}!`,
    debt > 0
      ? `Here is the payment & project update for "${record.projectTitle}":`
      : `Here is your project summary for "${record.projectTitle}":`,
    `• Videos Completed: ${videos} video(s)`,
    `• Total Agreed Amount: ${formatMoney(total, record.currency)}`,
    `• Paid So Far: ${formatMoney(paid, record.currency)}`,
  ];

  if (debt > 0) {
    lines.push(`• Remaining Balance Due: ${formatMoney(debt, record.currency)}`);
    if (record.dueDate) {
      lines.push(`• Payment Due Date: ${formatShortDate(record.dueDate)}`);
    }
    lines.push('');
    lines.push('Kindly clear the remaining balance at your convenience and share a screenshot. JazakAllah / Thank you! — Rehman');
  } else if (credit > 0) {
    lines.push(`• Advance Credit With Me: ${formatMoney(credit, record.currency)}`);
    lines.push('');
    lines.push('Your advance balance is noted and will be adjusted in upcoming videos. Thank you! — Rehman');
  } else {
    lines.push('• Remaining Balance: Paid in Full');
    lines.push('');
    lines.push('Thank you for clearing the payment! — Rehman');
  }

  const msg = lines.join('\n');
  if (!cleanPhone) {
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printSingleClientStatement(rec) {
  if (!rec || typeof document === 'undefined') return;

  const total = Number(rec.totalAmount) || 0;
  const paid = Number(rec.paidAmount) || 0;
  const debt = Math.max(0, total - paid);
  const credit = Math.max(0, paid - total);
  const balanceLabel = credit > 0 ? 'Advance Credit' : 'Remaining Balance Due';
  const balanceVal = formatMoney(credit > 0 ? credit : debt, rec.currency);
  const balanceColor = debt > 0 ? '#d41124' : credit > 0 ? '#2f5d96' : '#081426';
  const statusText =
    credit > 0
      ? 'ADVANCE PAID'
      : debt === 0
        ? 'PAID IN FULL'
        : paid > 0
          ? 'PARTIAL PAYMENT'
          : 'PAYMENT DUE';

  const videoRows = (Array.isArray(rec.videoLogs) ? rec.videoLogs : [])
    .map(
      (v) => `
      <tr>
        <td>${escapeHtml(formatShortDate(v.addedAt))}</td>
        <td>+${Number(v.count) || 0} video(s)${v.note ? ` — ${escapeHtml(v.note)}` : ''}</td>
        <td style="text-align:right;font-weight:600;">${
          Number(v.amountAdded) > 0
            ? escapeHtml(formatMoney(v.amountAdded, rec.currency))
            : 'Included'
        }</td>
      </tr>`
    )
    .join('');

  const paymentRows = (Array.isArray(rec.payments) ? rec.payments : [])
    .map(
      (p) => `
      <tr>
        <td>${escapeHtml(formatShortDate(p.paidAt))}</td>
        <td>${escapeHtml(p.note || 'Payment received')}</td>
        <td style="text-align:right;font-weight:700;color:#081426;">${escapeHtml(
          formatMoney(p.amount, rec.currency)
        )}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Statement - ${escapeHtml(rec.clientName)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      color: #081426;
      background: #ffffff;
      padding: 36px;
      line-height: 1.5;
    }
    .sheet {
      max-width: 760px;
      margin: 0 auto;
      border: 1.5px solid #e2e8f0;
      border-radius: 16px;
      padding: 32px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 20px;
      border-bottom: 3px solid #081426;
      margin-bottom: 24px;
    }
    .brand h1 { font-size: 22px; letter-spacing: 0.02em; color: #081426; }
    .brand p { font-size: 13px; color: #64748b; margin-top: 2px; }
    .badge {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.06em;
      background: ${debt > 0 ? '#ffe4e8' : '#e8eff8'};
      color: ${balanceColor};
      margin-bottom: 6px;
    }
    .dates { text-align: right; font-size: 12.5px; color: #475569; }
    .meta-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      padding: 16px 18px;
      border-radius: 12px;
      background: #f8fafd;
      border: 1px solid #e2e8f0;
      margin-bottom: 22px;
    }
    .meta-grid small { display: block; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; margin-bottom: 3px; }
    .meta-grid strong { display: block; font-size: 16px; color: #081426; }
    .meta-grid span { font-size: 13px; color: #475569; }
    .totals {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 24px;
    }
    .tot-box {
      padding: 14px;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      background: #ffffff;
    }
    .tot-box.highlight {
      border-color: ${debt > 0 ? '#ff2438' : '#081426'};
      background: ${debt > 0 ? '#fff5f6' : '#f8fafd'};
    }
    .tot-box span { display: block; font-size: 11.5px; color: #64748b; margin-bottom: 4px; }
    .tot-box strong { font-size: 17px; color: #081426; }
    .tot-box.highlight strong { color: ${balanceColor}; }
    h3 {
      font-size: 13.5px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #081426;
      margin: 18px 0 8px;
    }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 12px; }
    th, td { padding: 9px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; }
    th { font-size: 11.5px; color: #64748b; background: #f8fafd; font-weight: 600; }
    .notes {
      margin-top: 16px;
      padding: 12px 14px;
      border-radius: 10px;
      background: #f8fafd;
      font-size: 12.5px;
      color: #334155;
    }
    .footer {
      margin-top: 28px;
      padding-top: 14px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      color: #64748b;
    }
    @media print {
      body { padding: 0; }
      .sheet { border: none; padding: 12px; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="brand">
        <h1>REHMAN — VIDEO EDITOR</h1>
        <p>Client Project &amp; Billing Statement</p>
      </div>
      <div class="dates">
        <span class="badge">${statusText}</span>
        <div>Project Date: ${escapeHtml(formatShortDate(rec.projectDate))}</div>
        ${rec.dueDate ? `<div><strong>Due Date: ${escapeHtml(formatShortDate(rec.dueDate))}</strong></div>` : ''}
      </div>
    </div>

    <div class="meta-grid">
      <div>
        <small>Billed To (Client)</small>
        <strong>${escapeHtml(rec.clientName)}</strong>
        ${rec.clientPhone ? `<span>WhatsApp: ${escapeHtml(rec.clientPhone)}</span>` : ''}
      </div>
      <div>
        <small>Project Details</small>
        <strong>${escapeHtml(rec.projectTitle)}</strong>
        <span>${rec.isRegularClient ? 'Regular / Permanent Client' : 'Project Client'}</span>
      </div>
    </div>

    <div class="totals">
      <div class="tot-box">
        <span>Videos Completed</span>
        <strong>${Number(rec.reelsCount) || 0} video(s)</strong>
      </div>
      <div class="tot-box">
        <span>Total Agreed</span>
        <strong>${escapeHtml(formatMoney(total, rec.currency))}</strong>
      </div>
      <div class="tot-box">
        <span>Paid So Far</span>
        <strong>${escapeHtml(formatMoney(paid, rec.currency))}</strong>
      </div>
      <div class="tot-box highlight">
        <span>${balanceLabel}</span>
        <strong>${escapeHtml(balanceVal)}</strong>
      </div>
    </div>

    ${
      videoRows
        ? `<h3>Video Delivery Log</h3>
           <table>
             <thead><tr><th style="width:130px;">Date</th><th>Videos &amp; Details</th><th style="text-align:right;width:130px;">Amount</th></tr></thead>
             <tbody>${videoRows}</tbody>
           </table>`
        : ''
    }

    ${
      paymentRows
        ? `<h3>Payments Received</h3>
           <table>
             <thead><tr><th style="width:130px;">Date</th><th>Note</th><th style="text-align:right;width:130px;">Paid</th></tr></thead>
             <tbody>${paymentRows}</tbody>
           </table>`
        : ''
    }

    ${rec.notes ? `<div class="notes"><strong>Notes:</strong> ${escapeHtml(rec.notes)}</div>` : ''}

    <div class="footer">
      <span>Generated on ${escapeHtml(formatShortDate(new Date().toISOString()))}</span>
      <span>Thank you for working with Rehman!</span>
    </div>
  </div>
</body>
</html>`;

  const existingFrame = document.getElementById('rehman-isolated-print-frame');
  if (existingFrame) existingFrame.remove();

  const iframe = document.createElement('iframe');
  iframe.id = 'rehman-isolated-print-frame';
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) return;
  doc.open();
  doc.write(html);
  doc.close();

  setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
  }, 180);
}
