import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Film,
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  Repeat,
  Search,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import SectionTabs from '../../components/SectionTabs/SectionTabs.jsx';
import AdminSkeleton from '../../components/Skeleton/AdminSkeleton.jsx';
import { useFinanceLedger } from '../../hooks/useFinanceLedger.js';
import {
  buildPaymentReminderWhatsAppUrl,
  formatMoney,
  formatShortDate,
  printSingleClientStatement,
} from '../../utils/formatters.js';
import './FinanceLedgerPage.css';

const STATUS_FILTERS = [
  { id: 'All', label: 'All Clients' },
  { id: 'Owes', label: 'Balance Due' },
  { id: 'Credit', label: 'Advance Paid' },
  { id: 'Regular', label: 'Regular Clients' },
  { id: 'Paid', label: 'Fully Paid' },
];

const countLabel = (count = 0, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`;

export default function FinanceLedgerPage() {
  const {
    summary,
    records,
    filterStatus,
    loading,
    saving,
    setFilter,
    createRecord,
    updateRecord,
    addPayment,
    addVideos,
    removeRecord,
  } = useFinanceLedger();

  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [billModalOpen, setBillModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [paymentModalRec, setPaymentModalRec] = useState(null);
  const [paymentInput, setPaymentInput] = useState({ amount: '', note: '', paidAt: '' });
  const [videoModalRec, setVideoModalRec] = useState(null);
  const [videoInput, setVideoInput] = useState({
    count: '1',
    amountAdded: '0',
    note: '',
    addedAt: '',
  });
  const [previewRec, setPreviewRec] = useState(null);

  const [billForm, setBillForm] = useState({
    clientName: '',
    clientPhone: '',
    projectTitle: '',
    isRegularClient: false,
    reelsCount: 1,
    currency: 'PKR',
    totalAmount: '',
    paidAmount: '0',
    projectDate: new Date().toISOString().slice(0, 10),
    dueDate: '',
    notes: '',
  });

  const filteredRecords = useMemo(() => {
    return (records || []).filter((r) => {
      const debt = Math.max(0, (Number(r.totalAmount) || 0) - (Number(r.paidAmount) || 0));
      const credit = Math.max(0, (Number(r.paidAmount) || 0) - (Number(r.totalAmount) || 0));

      if (filterStatus === 'Regular' && !r.isRegularClient) return false;
      if (filterStatus === 'Owes' && debt <= 0) return false;
      if (filterStatus === 'Credit' && credit <= 0) return false;
      if (filterStatus === 'Paid' && (debt > 0 || credit > 0)) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          r.clientName?.toLowerCase().includes(q) ||
          r.projectTitle?.toLowerCase().includes(q) ||
          r.clientPhone?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [records, filterStatus, search]);

  if (loading && !summary) {
    return <AdminSkeleton />;
  }

  const pkr = summary?.PKR || {
    totalDebt: 0,
    totalCredit: 0,
    totalCollected: 0,
    monthReceived: 0,
  };
  const usd = summary?.USD || {
    totalDebt: 0,
    totalCredit: 0,
    totalCollected: 0,
    monthReceived: 0,
  };

  const formatDualCurrency = (pkrVal = 0, usdVal = 0) => {
    const p = Number(pkrVal) || 0;
    const u = Number(usdVal) || 0;
    if (p === 0 && u > 0) return formatMoney(u, 'USD');
    if (p > 0 && u > 0) return `${formatMoney(p, 'PKR')} + ${formatMoney(u, 'USD')}`;
    return formatMoney(p, 'PKR');
  };

  const formTotalNum = Math.max(0, Number(billForm.totalAmount) || 0);
  const formPaidNum = Math.max(0, Number(billForm.paidAmount) || 0);
  const formDebtNum = Math.max(0, formTotalNum - formPaidNum);
  const formCreditNum = Math.max(0, formPaidNum - formTotalNum);

  const videoPreviewStats = videoModalRec
    ? (() => {
        const addedVids = Math.max(0, Number(videoInput.count) || 0);
        const addedCharge = Math.max(0, Number(videoInput.amountAdded) || 0);
        const nextTotal = (Number(videoModalRec.totalAmount) || 0) + addedCharge;
        const curPaid = Number(videoModalRec.paidAmount) || 0;
        return {
          nextVideos: (Number(videoModalRec.reelsCount) || 0) + addedVids,
          nextDebt: Math.max(0, nextTotal - curPaid),
          nextCredit: Math.max(0, curPaid - nextTotal),
        };
      })()
    : null;

  const paymentPreviewStats = paymentModalRec
    ? (() => {
        const addedPay = Math.max(0, Number(paymentInput.amount) || 0);
        const curTotal = Number(paymentModalRec.totalAmount) || 0;
        const nextPaid = (Number(paymentModalRec.paidAmount) || 0) + addedPay;
        return {
          nextPaid,
          nextDebt: Math.max(0, curTotal - nextPaid),
          nextCredit: Math.max(0, nextPaid - curTotal),
        };
      })()
    : null;

  const openNewBillModal = () => {
    setEditingId(null);
    setBillForm({
      clientName: '',
      clientPhone: '',
      projectTitle: '',
      isRegularClient: false,
      reelsCount: 1,
      currency: 'PKR',
      totalAmount: '',
      paidAmount: '0',
      projectDate: new Date().toISOString().slice(0, 10),
      dueDate: '',
      notes: '',
    });
    setBillModalOpen(true);
  };

  const openEditBillModal = (rec) => {
    setEditingId(rec._id);
    setBillForm({
      clientName: rec.clientName || '',
      clientPhone: rec.clientPhone || '',
      projectTitle: rec.projectTitle || '',
      isRegularClient: Boolean(rec.isRegularClient),
      reelsCount: rec.reelsCount || 0,
      currency: rec.currency || 'PKR',
      totalAmount: String(rec.totalAmount || 0),
      paidAmount: String(rec.paidAmount || 0),
      projectDate: rec.projectDate
        ? new Date(rec.projectDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      dueDate: rec.dueDate ? new Date(rec.dueDate).toISOString().slice(0, 10) : '',
      notes: rec.notes || '',
    });
    setBillModalOpen(true);
  };

  const handleSaveBill = async (e) => {
    e.preventDefault();
    const payload = {
      clientName: billForm.clientName,
      clientPhone: billForm.clientPhone,
      projectTitle: billForm.projectTitle,
      isRegularClient: Boolean(billForm.isRegularClient),
      reelsCount: Number(billForm.reelsCount) || 0,
      currency: billForm.currency,
      totalAmount: Number(billForm.totalAmount) || 0,
      paidAmount: Number(billForm.paidAmount) || 0,
      projectDate: billForm.projectDate || undefined,
      dueDate: billForm.dueDate || null,
      notes: billForm.notes,
    };

    const ok = editingId ? await updateRecord(editingId, payload) : await createRecord(payload);
    if (ok) setBillModalOpen(false);
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!paymentModalRec) return;
    const ok = await addPayment(paymentModalRec._id, {
      amount: Number(paymentInput.amount),
      note: paymentInput.note,
      paidAt: paymentInput.paidAt || undefined,
    });
    if (ok) {
      setPaymentModalRec(null);
      setPaymentInput({ amount: '', note: '', paidAt: '' });
    }
  };

  const handleAddVideos = async (e) => {
    e.preventDefault();
    if (!videoModalRec) return;
    const ok = await addVideos(videoModalRec._id, {
      count: Number(videoInput.count) || 1,
      amountAdded: Number(videoInput.amountAdded) || 0,
      note: videoInput.note,
      addedAt: videoInput.addedAt || undefined,
    });
    if (ok) {
      setVideoModalRec(null);
      setVideoInput({ count: '1', amountAdded: '0', note: '', addedAt: '' });
    }
  };

  return (
    <div className="adm-finance">
      <div className="adm-page-head">
        <div>
          <h1>Client Billing</h1>
          <p>Track payments, videos and balances. Print bills for each client.</p>
        </div>

        <button type="button" className="adm-btn adm-btn--primary" onClick={openNewBillModal}>
          <Plus size={16} />
          <span>Add New Project</span>
        </button>
      </div>

      {/* 4 Clear Overall Data Cards */}
      <div className="adm-kpi-grid">
        <div className="adm-kpi adm-kpi--live">
          <div className="adm-kpi__top">
            <span>Balance Due</span>
            <AlertCircle size={18} className="adm-kpi__icon--red" />
          </div>
          <strong>{formatDualCurrency(pkr.totalDebt, usd.totalDebt)}</strong>
          <small>{countLabel(summary?.unpaidClientsCount, 'client')} with a balance</small>
        </div>

        <div className="adm-kpi adm-kpi--navy">
          <div className="adm-kpi__top">
            <span>Total Received</span>
            <CheckCircle2 size={18} />
          </div>
          <strong>{formatDualCurrency(pkr.totalCollected, usd.totalCollected)}</strong>
          <small>
            {formatDualCurrency(pkr.monthReceived, usd.monthReceived)} received this month
          </small>
        </div>

        <div className="adm-kpi">
          <div className="adm-kpi__top">
            <span>Client Credit</span>
            <Wallet size={18} className="adm-kpi__icon--navy" />
          </div>
          <strong>{formatDualCurrency(pkr.totalCredit, usd.totalCredit)}</strong>
          <small>{countLabel(summary?.creditClientsCount, 'client')} with credit</small>
        </div>

        <div className="adm-kpi">
          <div className="adm-kpi__top">
            <span>Total Videos</span>
            <Film size={18} className="adm-kpi__icon--navy" />
          </div>
          <strong>{summary?.totalVideosCount || 0}</strong>
          <small>
            {countLabel(summary?.totalProjectsCount, 'project')} · {summary?.regularClientsCount || 0} regular
          </small>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="adm-finance__toolbar">
        <SectionTabs label="client filters" options={STATUS_FILTERS} value={filterStatus} onChange={setFilter} />

        <div className="adm-finance__search">
          <Search size={15} />
          <input
            type="text"
            aria-label="Search clients by name, WhatsApp or project"
            placeholder="Search by name, WhatsApp or project…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Client Billing Cards */}
      <div className="adm-finance__list">
        {filteredRecords.length === 0 ? (
          <div className="adm-card">
            <p className="adm-empty">No client billing records match this filter.</p>
          </div>
        ) : (
          filteredRecords.map((rec) => {
            const total = Number(rec.totalAmount) || 0;
            const paid = Number(rec.paidAmount) || 0;
            const debt = Math.max(0, total - paid);
            const credit = Math.max(0, paid - total);
            const isExpanded = expandedId === rec._id;

            const statusKey =
              credit > 0 ? 'credit' : debt === 0 ? 'paid' : paid > 0 ? 'partial' : 'unpaid';
            const statusText =
              credit > 0
                ? `Advance: ${formatMoney(credit, rec.currency)}`
                : debt === 0
                  ? 'Paid in Full'
                  : `Owes: ${formatMoney(debt, rec.currency)}`;

            const historyCount =
              (rec.videoLogs?.length || 0) + (rec.payments?.length || 0);

            return (
              <div
                key={rec._id}
                className={`adm-bill-card ${
                  debt > 0 ? 'adm-bill-card--owes' : credit > 0 ? 'adm-bill-card--credit' : ''
                }`}
              >
                {/* Top Header: Client Info + Clear Status */}
                <div className="adm-bill-card__top">
                  <div className="adm-bill-card__who">
                    <div className="adm-bill-card__title-row">
                      <h3>{rec.clientName}</h3>
                      {rec.isRegularClient && (
                        <span className="adm-pill adm-pill--navy">
                          <Repeat size={11} /> Regular Client
                        </span>
                      )}
                    </div>
                    <p className="adm-bill-card__sub">
                      <strong>{rec.projectTitle}</strong>
                      {rec.clientPhone ? ` · WhatsApp: ${rec.clientPhone}` : ''}
                    </p>
                  </div>

                  <div className="adm-bill-card__right-badges">
                    <span className={`adm-status adm-status--${statusKey}`}>{statusText}</span>
                    {rec.dueDate && debt > 0 && (
                      <span className="adm-bill-card__due">
                        Due: {formatShortDate(rec.dueDate)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Clear 4-Box Financial & Video Summary */}
                <div className="adm-bill-card__stats">
                  <div className="adm-bill-stat">
                    <span>Videos Done</span>
                    <strong>{countLabel(rec.reelsCount, 'video')}</strong>
                  </div>
                  <div className="adm-bill-stat">
                    <span>Total Agreed</span>
                    <strong>{formatMoney(total, rec.currency)}</strong>
                  </div>
                  <div className="adm-bill-stat">
                    <span>Paid So Far</span>
                    <strong>{formatMoney(paid, rec.currency)}</strong>
                  </div>
                  <div
                    className={`adm-bill-stat ${
                      debt > 0 ? 'is-debt-box' : credit > 0 ? 'is-credit-box' : 'is-paid-box'
                    }`}
                  >
                    <span>{credit > 0 ? 'Client Advance' : 'Balance Due'}</span>
                    <strong>
                      {formatMoney(credit > 0 ? credit : debt, rec.currency)}
                    </strong>
                  </div>
                </div>

                {rec.notes && <p className="adm-bill-card__note">Note: {rec.notes}</p>}

                {/* Optional Collapsible Video & Payment Log */}
                {historyCount > 0 && (
                  <div className="adm-bill-card__history-wrap">
                    <button
                      type="button"
                      className="adm-bill-card__history-toggle"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedId(isExpanded ? null : rec._id)}
                    >
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      <span>
                        {isExpanded ? 'Hide' : 'View'} history · {rec.videoLogs?.length || 0} video{' '}
                        {rec.videoLogs?.length === 1 ? 'entry' : 'entries'} · {countLabel(rec.payments?.length, 'payment')}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="adm-bill-history">
                        <div>
                          <h4>Videos Delivered</h4>
                          {(rec.videoLogs || []).length === 0 ? (
                            <small>No video logs yet.</small>
                          ) : (
                            (rec.videoLogs || []).map((v, i) => (
                              <div key={i} className="adm-bill-history__row">
                                <span>
                                  {formatShortDate(v.addedAt)} · +{countLabel(v.count, 'video')}
                                  {v.note ? ` (${v.note})` : ''}
                                </span>
                                <strong>
                                  {v.amountAdded > 0
                                    ? `+${formatMoney(v.amountAdded, rec.currency)}`
                                    : 'Included'}
                                </strong>
                              </div>
                            ))
                          )}
                        </div>

                        <div>
                          <h4>Payments Received</h4>
                          {(rec.payments || []).length === 0 ? (
                            <small>No payments recorded yet.</small>
                          ) : (
                            (rec.payments || []).map((p, i) => (
                              <div key={i} className="adm-bill-history__row">
                                <span>
                                  {formatShortDate(p.paidAt)}
                                  {p.note ? ` · ${p.note}` : ''}
                                </span>
                                <strong>{formatMoney(p.amount, rec.currency)}</strong>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Clean Divided Action Bar */}
                <div className="adm-bill-card__footer">
                  <div className="adm-bill-card__primary-btns">
                    <button
                      type="button"
                      className="adm-btn adm-btn--navy"
                      onClick={() => {
                        setVideoModalRec(rec);
                        setVideoInput({
                          count: '1',
                          amountAdded: '0',
                          note: '',
                          addedAt: new Date().toISOString().slice(0, 10),
                        });
                      }}
                    >
                      <Film size={14} />
                      <span>Add Videos</span>
                    </button>

                    <button
                      type="button"
                      className="adm-btn adm-btn--primary"
                      onClick={() => {
                        setPaymentModalRec(rec);
                        setPaymentInput({
                          amount: debt > 0 ? String(debt) : '',
                          note: '',
                          paidAt: new Date().toISOString().slice(0, 10),
                        });
                      }}
                    >
                      <Plus size={14} />
                      <span>Add Payment</span>
                    </button>
                  </div>

                  <div className="adm-bill-card__utility-btns">
                    <a
                      href={buildPaymentReminderWhatsAppUrl(rec)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="adm-btn adm-btn--ghost"
                      title="Send debit & balance details on WhatsApp"
                    >
                      <MessageCircle size={14} />
                      <span>WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost"
                      onClick={() => setPreviewRec(rec)}
                      title="Preview & print only this client's bill"
                    >
                      <Printer size={14} />
                      <span>Print Bill</span>
                    </button>

                    <button
                      type="button"
                      className="adm-btn adm-btn--ghost"
                      onClick={() => openEditBillModal(rec)}
                      title="Edit project"
                    >
                      <Pencil size={14} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      className="adm-btn adm-btn--danger"
                      onClick={() => removeRecord(rec._id)}
                      aria-label="Delete record"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Project Modal (No Brand Name — Fast & Clean) */}
      {billModalOpen && (
        <div className="adm-modal-backdrop" onClick={() => setBillModalOpen(false)}>
          <form
            className="adm-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveBill}
          >
            <div className="adm-modal__head">
              <h2>{editingId ? 'Edit Client Project' : 'Add New Project'}</h2>
              <button type="button" aria-label="Close" onClick={() => setBillModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Client Name *</label>
                <input
                  required
                  value={billForm.clientName}
                  onChange={(e) => setBillForm({ ...billForm, clientName: e.target.value })}
                  placeholder="e.g. Tariq / Hamza"
                />
              </div>
              <div className="adm-field">
                <label>WhatsApp Number *</label>
                <input
                  required
                  value={billForm.clientPhone}
                  onChange={(e) => setBillForm({ ...billForm, clientPhone: e.target.value })}
                  placeholder="e.g. 03001234567"
                />
              </div>
            </div>

            <div className="adm-field">
              <label>Project / Package Title *</label>
              <input
                required
                value={billForm.projectTitle}
                onChange={(e) => setBillForm({ ...billForm, projectTitle: e.target.value })}
                placeholder="e.g. Monthly Reels Editing"
              />
            </div>

            <div className="adm-grid-3">
              <div className="adm-field">
                <label>Currency</label>
                <select
                  value={billForm.currency}
                  onChange={(e) => setBillForm({ ...billForm, currency: e.target.value })}
                >
                  <option value="PKR">PKR (Rs.)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
              <div className="adm-field">
                <label>Total Agreed Amount *</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={billForm.totalAmount}
                  onChange={(e) => setBillForm({ ...billForm, totalAmount: e.target.value })}
                />
              </div>
              <div className="adm-field">
                <label>Paid So Far</label>
                <input
                  type="number"
                  min="0"
                  value={billForm.paidAmount}
                  onChange={(e) => setBillForm({ ...billForm, paidAmount: e.target.value })}
                />
              </div>
            </div>

            <div
              className={`adm-computed-preview ${
                formDebtNum > 0 ? 'is-debt' : formCreditNum > 0 ? 'is-credit' : 'is-paid'
              }`}
            >
              <span>Automatic Balance Calculation:</span>
              <strong>
                {formCreditNum > 0
                  ? `Client Advance Credit: ${formatMoney(formCreditNum, billForm.currency)}`
                  : formDebtNum > 0
                    ? `Client Owes You: ${formatMoney(formDebtNum, billForm.currency)}`
                    : 'Paid in Full (0 Remaining)'}
              </strong>
            </div>

            <div className="adm-grid-3">
              <div className="adm-field">
                <label>Number of Videos</label>
                <input
                  type="number"
                  min="0"
                  value={billForm.reelsCount}
                  onChange={(e) => setBillForm({ ...billForm, reelsCount: e.target.value })}
                />
              </div>
              <div className="adm-field">
                <label>Start Date</label>
                <input
                  type="date"
                  value={billForm.projectDate}
                  onChange={(e) => setBillForm({ ...billForm, projectDate: e.target.value })}
                />
              </div>
              <div className="adm-field">
                <label>Payment Due Date</label>
                <input
                  type="date"
                  value={billForm.dueDate}
                  onChange={(e) => setBillForm({ ...billForm, dueDate: e.target.value })}
                />
              </div>
            </div>

            <label className="adm-checkbox-row">
              <input
                type="checkbox"
                checked={billForm.isRegularClient}
                onChange={(e) =>
                  setBillForm({ ...billForm, isRegularClient: e.target.checked })
                }
              />
              <span>Regular / Permanent Client (ongoing videos)</span>
            </label>

            <div className="adm-field">
              <label>Notes (optional)</label>
              <textarea
                rows={2}
                value={billForm.notes}
                onChange={(e) => setBillForm({ ...billForm, notes: e.target.value })}
                placeholder="Any notes or payment terms..."
              />
            </div>

            <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Save Project'}
            </button>
          </form>
        </div>
      )}

      {/* Add Videos Delivered Today Modal */}
      {videoModalRec && (
        <div className="adm-modal-backdrop" onClick={() => setVideoModalRec(null)}>
          <form
            className="adm-modal adm-modal--sm"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddVideos}
          >
            <div className="adm-modal__head">
              <h2>Add Videos — {videoModalRec.clientName}</h2>
              <button type="button" aria-label="Close" onClick={() => setVideoModalRec(null)}>
                <X size={18} />
              </button>
            </div>

            <p className="adm-modal__sub">
              Total videos so far: <strong>{videoModalRec.reelsCount || 0}</strong>
            </p>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Videos Completed Today *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={videoInput.count}
                  onChange={(e) => setVideoInput({ ...videoInput, count: e.target.value })}
                />
              </div>
              <div className="adm-field">
                <label>Extra Amount ({videoModalRec.currency})</label>
                <input
                  type="number"
                  min="0"
                  value={videoInput.amountAdded}
                  onChange={(e) => setVideoInput({ ...videoInput, amountAdded: e.target.value })}
                  placeholder="0 if already included"
                />
              </div>
            </div>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Date</label>
                <input
                  type="date"
                  value={videoInput.addedAt}
                  onChange={(e) => setVideoInput({ ...videoInput, addedAt: e.target.value })}
                />
              </div>
              <div className="adm-field">
                <label>Short Note (optional)</label>
                <input
                  value={videoInput.note}
                  onChange={(e) => setVideoInput({ ...videoInput, note: e.target.value })}
                  placeholder="e.g. 2 Reels sent on Drive"
                />
              </div>
            </div>

            {videoPreviewStats && (
              <div
                className={`adm-computed-preview ${
                  videoPreviewStats.nextDebt > 0
                    ? 'is-debt'
                    : videoPreviewStats.nextCredit > 0
                      ? 'is-credit'
                      : 'is-paid'
                }`}
              >
                <span>After Saving ({videoPreviewStats.nextVideos} total videos):</span>
                <strong>
                  {videoPreviewStats.nextCredit > 0
                    ? `Advance Remaining: ${formatMoney(videoPreviewStats.nextCredit, videoModalRec.currency)}`
                    : videoPreviewStats.nextDebt > 0
                      ? `Client Will Owe: ${formatMoney(videoPreviewStats.nextDebt, videoModalRec.currency)}`
                      : 'Settled (0 Remaining)'}
                </strong>
              </div>
            )}

            <button type="submit" className="adm-btn adm-btn--navy" disabled={saving}>
              {saving ? 'Saving...' : 'Save Videos'}
            </button>
          </form>
        </div>
      )}

      {/* Record Payment Modal */}
      {paymentModalRec && (
        <div className="adm-modal-backdrop" onClick={() => setPaymentModalRec(null)}>
          <form
            className="adm-modal adm-modal--sm"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleRecordPayment}
          >
            <div className="adm-modal__head">
              <h2>Add Payment — {paymentModalRec.clientName}</h2>
              <button type="button" aria-label="Close" onClick={() => setPaymentModalRec(null)}>
                <X size={18} />
              </button>
            </div>

            <p className="adm-modal__sub">
              Remaining debit:{' '}
              <strong>
                {formatMoney(
                  Math.max(0, (paymentModalRec.totalAmount || 0) - (paymentModalRec.paidAmount || 0)),
                  paymentModalRec.currency
                )}
              </strong>
            </p>

            <div className="adm-grid-2">
              <div className="adm-field">
                <label>Amount Received ({paymentModalRec.currency}) *</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={paymentInput.amount}
                  onChange={(e) => setPaymentInput({ ...paymentInput, amount: e.target.value })}
                />
              </div>
              <div className="adm-field">
                <label>Payment Date</label>
                <input
                  type="date"
                  value={paymentInput.paidAt}
                  onChange={(e) => setPaymentInput({ ...paymentInput, paidAt: e.target.value })}
                />
              </div>
            </div>

            <div className="adm-field">
              <label>Payment Method / Note (optional)</label>
              <input
                value={paymentInput.note}
                onChange={(e) => setPaymentInput({ ...paymentInput, note: e.target.value })}
                placeholder="e.g. SadaPay / JazzCash / Bank"
              />
            </div>

            {paymentPreviewStats && (
              <div
                className={`adm-computed-preview ${
                  paymentPreviewStats.nextDebt > 0
                    ? 'is-debt'
                    : paymentPreviewStats.nextCredit > 0
                      ? 'is-credit'
                      : 'is-paid'
                }`}
              >
                <span>
                  After Payment (Paid: {formatMoney(paymentPreviewStats.nextPaid, paymentModalRec.currency)}):
                </span>
                <strong>
                  {paymentPreviewStats.nextCredit > 0
                    ? `Client Advance Credit: ${formatMoney(paymentPreviewStats.nextCredit, paymentModalRec.currency)}`
                    : paymentPreviewStats.nextDebt > 0
                      ? `Remaining Debit: ${formatMoney(paymentPreviewStats.nextDebt, paymentModalRec.currency)}`
                      : 'Paid in Full ✓'}
                </strong>
              </div>
            )}

            <button type="submit" className="adm-btn adm-btn--primary" disabled={saving}>
              {saving ? 'Updating...' : 'Save Payment'}
            </button>
          </form>
        </div>
      )}

      {/* Single-Client Bill Preview & Isolated Print Modal */}
      {previewRec && (
        <div className="adm-modal-backdrop" onClick={() => setPreviewRec(null)}>
          <div className="adm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="adm-modal__head">
              <h2>Client Bill — {previewRec.clientName}</h2>
              <button type="button" aria-label="Close" onClick={() => setPreviewRec(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="adm-statement">
              <div className="adm-statement__top">
                <div>
                  <strong>REHMAN — VIDEO EDITOR</strong>
                  <span>Client Billing Statement</span>
                </div>
                <div className="adm-statement__dates">
                  <span>Date: {formatShortDate(previewRec.projectDate)}</span>
                  {previewRec.dueDate && <span>Due: {formatShortDate(previewRec.dueDate)}</span>}
                </div>
              </div>

              <div className="adm-statement__client">
                <div>
                  <small>Client</small>
                  <strong>{previewRec.clientName}</strong>
                  {previewRec.clientPhone && <span>WhatsApp: {previewRec.clientPhone}</span>}
                </div>
                <div>
                  <small>Project</small>
                  <strong>{previewRec.projectTitle}</strong>
                  <span>{countLabel(previewRec.reelsCount, 'video')} completed</span>
                </div>
              </div>

              <div className="adm-statement__totals">
                <div>
                  <span>Total Agreed</span>
                  <strong>{formatMoney(previewRec.totalAmount, previewRec.currency)}</strong>
                </div>
                <div>
                  <span>Paid So Far</span>
                  <strong>{formatMoney(previewRec.paidAmount, previewRec.currency)}</strong>
                </div>
                <div>
                  <span>
                    {(previewRec.paidAmount || 0) > (previewRec.totalAmount || 0)
                      ? 'Advance Credit'
                      : 'Balance Due'}
                  </span>
                  <strong
                    className={
                      (previewRec.totalAmount || 0) > (previewRec.paidAmount || 0) ? 'is-debt' : ''
                    }
                  >
                    {formatMoney(
                      Math.abs((previewRec.totalAmount || 0) - (previewRec.paidAmount || 0)),
                      previewRec.currency
                    )}
                  </strong>
                </div>
              </div>

              {Array.isArray(previewRec.videoLogs) && previewRec.videoLogs.length > 0 && (
                <div className="adm-statement__list">
                  <h4>Videos Delivered</h4>
                  {previewRec.videoLogs.map((v, i) => (
                    <div key={i} className="adm-statement__row">
                      <span>
                        {formatShortDate(v.addedAt)} · +{countLabel(v.count, 'video')}
                        {v.note ? ` (${v.note})` : ''}
                      </span>
                      <strong>
                        {v.amountAdded > 0
                          ? formatMoney(v.amountAdded, previewRec.currency)
                          : 'Included'}
                      </strong>
                    </div>
                  ))}
                </div>
              )}

              {Array.isArray(previewRec.payments) && previewRec.payments.length > 0 && (
                <div className="adm-statement__list">
                  <h4>Payments Received</h4>
                  {previewRec.payments.map((p, i) => (
                    <div key={i} className="adm-statement__row">
                      <span>
                        {formatShortDate(p.paidAt)}
                        {p.note ? ` · ${p.note}` : ''}
                      </span>
                      <strong>{formatMoney(p.amount, previewRec.currency)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="adm-statement__actions">
              <button
                type="button"
                className="adm-btn adm-btn--primary"
                onClick={() => printSingleClientStatement(previewRec)}
              >
                <Printer size={15} />
                <span>Print Only This Client (PDF)</span>
              </button>

              <a
                href={buildPaymentReminderWhatsAppUrl(previewRec)}
                target="_blank"
                rel="noopener noreferrer"
                className="adm-btn adm-btn--navy"
              >
                <MessageCircle size={15} />
                <span>Send Details on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
