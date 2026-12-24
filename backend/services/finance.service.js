import { emitToAdmins } from '../config/socket.js';
import { FinanceRecord } from '../models/FinanceRecord.model.js';
import { saveSnapshot } from './seed.service.js';

export async function getFinanceDashboardService() {
  const records = await FinanceRecord.find().sort({ projectDate: -1, createdAt: -1 }).lean();

  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();

  const summary = {
    PKR: {
      monthEarned: 0,
      monthReceived: 0,
      totalDebt: 0,
      totalCredit: 0,
      totalAgreed: 0,
      totalCollected: 0,
    },
    USD: {
      monthEarned: 0,
      monthReceived: 0,
      totalDebt: 0,
      totalCredit: 0,
      totalAgreed: 0,
      totalCollected: 0,
    },
    unpaidClientsCount: 0,
    creditClientsCount: 0,
    regularClientsCount: 0,
    totalVideosCount: 0,
    monthProjectsCount: 0,
    totalProjectsCount: records.length,
  };

  const debtorSet = new Set();
  const creditSet = new Set();

  for (const rec of records) {
    const cur = rec.currency === 'USD' ? 'USD' : 'PKR';
    const pDate = new Date(rec.projectDate || rec.createdAt);
    const isThisMonth = pDate.getMonth() === curMonth && pDate.getFullYear() === curYear;
    const total = Number(rec.totalAmount) || 0;
    const paid = Number(rec.paidAmount) || 0;
    const debt = Math.max(0, total - paid);
    const credit = Math.max(0, paid - total);

    summary[cur].totalAgreed += total;
    summary[cur].totalCollected += paid;
    summary[cur].totalDebt += debt;
    summary[cur].totalCredit += credit;
    summary.totalVideosCount += Number(rec.reelsCount) || 0;

    if (rec.isRegularClient) {
      summary.regularClientsCount += 1;
    }

    if (isThisMonth) {
      summary[cur].monthEarned += total;
      summary[cur].monthReceived += paid;
      summary.monthProjectsCount += 1;
    }

    if (debt > 0) {
      debtorSet.add(rec.clientName.toLowerCase());
    }
    if (credit > 0) {
      creditSet.add(rec.clientName.toLowerCase());
    }
  }

  summary.unpaidClientsCount = debtorSet.size;
  summary.creditClientsCount = creditSet.size;

  return {
    summary,
    records,
  };
}

export async function createFinanceRecordService(payload) {
  const initialPaid = Number(payload.paidAmount) || 0;
  const initialReels = Number(payload.reelsCount) || 0;
  const pDate = payload.projectDate ? new Date(payload.projectDate) : new Date();

  const doc = await FinanceRecord.create({
    ...payload,
    projectDate: pDate,
    dueDate: payload.dueDate ? new Date(payload.dueDate) : null,
    payments:
      initialPaid > 0
        ? [{ amount: initialPaid, note: 'Initial payment recorded', paidAt: pDate }]
        : [],
    videoLogs:
      initialReels > 0
        ? [{ count: initialReels, amountAdded: Number(payload.totalAmount) || 0, note: 'Initial batch', addedAt: pDate }]
        : [],
  });

  await saveSnapshot();
  emitToAdmins('finance:updated', { action: 'created', id: doc._id });
  return doc.toObject();
}

export async function updateFinanceRecordService(id, payload) {
  const doc = await FinanceRecord.findById(id);
  if (!doc) {
    const err = new Error('Finance record not found.');
    err.statusCode = 404;
    throw err;
  }

  for (const key of [
    'clientName',
    'brandName',
    'clientPhone',
    'projectTitle',
    'isRegularClient',
    'reelsCount',
    'currency',
    'totalAmount',
    'paidAmount',
    'notes',
  ]) {
    if (payload[key] !== undefined) doc[key] = payload[key];
  }
  if (payload.projectDate !== undefined) {
    doc.projectDate = payload.projectDate ? new Date(payload.projectDate) : doc.projectDate;
  }
  if (payload.dueDate !== undefined) {
    doc.dueDate = payload.dueDate ? new Date(payload.dueDate) : null;
  }

  await doc.save();
  await saveSnapshot();
  emitToAdmins('finance:updated', { action: 'updated', id: doc._id });
  return doc.toObject();
}

export async function recordPaymentService(id, { amount, note, paidAt }) {
  const doc = await FinanceRecord.findById(id);
  if (!doc) {
    const err = new Error('Finance record not found.');
    err.statusCode = 404;
    throw err;
  }

  const numericAmount = Number(amount) || 0;
  doc.payments.push({
    amount: numericAmount,
    note: note || 'Payment received',
    paidAt: paidAt ? new Date(paidAt) : new Date(),
  });
  // Allow advance / overpayment so client credit is tracked accurately
  doc.paidAmount = (doc.paidAmount || 0) + numericAmount;

  await doc.save();
  await saveSnapshot();
  emitToAdmins('finance:updated', { action: 'payment', id: doc._id });
  return doc.toObject();
}

export async function addVideosToRecordService(id, { count, amountAdded = 0, note = '', addedAt }) {
  const doc = await FinanceRecord.findById(id);
  if (!doc) {
    const err = new Error('Finance record not found.');
    err.statusCode = 404;
    throw err;
  }

  const videoCount = Math.max(1, Number(count) || 1);
  const charge = Math.max(0, Number(amountAdded) || 0);
  const logDate = addedAt ? new Date(addedAt) : new Date();

  doc.reelsCount = (doc.reelsCount || 0) + videoCount;
  doc.totalAmount = (doc.totalAmount || 0) + charge;
  doc.videoLogs.push({
    count: videoCount,
    amountAdded: charge,
    note: note || `Added ${videoCount} video(s)`,
    addedAt: logDate,
  });

  await doc.save();
  await saveSnapshot();
  emitToAdmins('finance:updated', { action: 'videos_added', id: doc._id });
  return doc.toObject();
}

export async function deleteFinanceRecordService(id) {
  const doc = await FinanceRecord.findById(id);
  if (!doc) {
    const err = new Error('Finance record not found.');
    err.statusCode = 404;
    throw err;
  }
  await doc.deleteOne();
  await saveSnapshot();
  emitToAdmins('finance:updated', { action: 'deleted', id });
  return { id };
}
