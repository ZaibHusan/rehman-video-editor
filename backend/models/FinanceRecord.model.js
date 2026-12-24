import mongoose from 'mongoose';

const paymentEntrySchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 0 },
    note: { type: String, default: '', trim: true },
    paidAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const videoLogSchema = new mongoose.Schema(
  {
    count: { type: Number, required: true, min: 1 },
    amountAdded: { type: Number, default: 0, min: 0 },
    note: { type: String, default: '', trim: true },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const financeRecordSchema = new mongoose.Schema(
  {
    clientName: { type: String, required: true, trim: true, index: true },
    brandName: { type: String, default: '', trim: true },
    clientPhone: { type: String, default: '', trim: true },
    projectTitle: { type: String, required: true, trim: true },
    isRegularClient: { type: Boolean, default: false, index: true },
    reelsCount: { type: Number, default: 1, min: 0 },
    currency: { type: String, enum: ['PKR', 'USD'], default: 'PKR' },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    remainingDebt: { type: Number, default: 0, min: 0, index: true },
    creditBalance: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['Unpaid', 'Partial', 'Paid', 'Credit'],
      default: 'Unpaid',
      index: true,
    },
    projectDate: { type: Date, default: Date.now, index: true },
    dueDate: { type: Date, default: null },
    notes: { type: String, default: '', trim: true },
    payments: { type: [paymentEntrySchema], default: [] },
    videoLogs: { type: [videoLogSchema], default: [] },
  },
  { timestamps: true }
);

financeRecordSchema.pre('save', function computeBalance(next) {
  const total = Math.max(0, Number(this.totalAmount) || 0);
  const paid = Math.max(0, Number(this.paidAmount) || 0);
  this.remainingDebt = Math.max(0, total - paid);
  this.creditBalance = Math.max(0, paid - total);

  if (this.creditBalance > 0) {
    this.status = 'Credit';
  } else if (paid <= 0 && total > 0) {
    this.status = 'Unpaid';
  } else if (this.remainingDebt === 0) {
    this.status = 'Paid';
  } else {
    this.status = 'Partial';
  }
  next();
});

export const FinanceRecord = mongoose.model('FinanceRecord', financeRecordSchema);
