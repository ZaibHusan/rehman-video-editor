import {
  addVideosToRecordService,
  createFinanceRecordService,
  deleteFinanceRecordService,
  getFinanceDashboardService,
  recordPaymentService,
  updateFinanceRecordService,
} from '../services/finance.service.js';

export async function getFinanceDashboardController(_req, res) {
  const data = await getFinanceDashboardService();
  return res.status(200).json({
    success: true,
    message: 'Finance & client ledger loaded.',
    data,
  });
}

export async function createFinanceRecordController(req, res) {
  const data = await createFinanceRecordService(req.body);
  return res.status(201).json({
    success: true,
    message: 'Client project & billing record added.',
    data,
  });
}

export async function updateFinanceRecordController(req, res) {
  const data = await updateFinanceRecordService(req.params.id, req.body);
  return res.status(200).json({
    success: true,
    message: 'Billing record updated.',
    data,
  });
}

export async function recordPaymentController(req, res) {
  const data = await recordPaymentService(req.params.id, req.body);
  return res.status(200).json({
    success: true,
    message: 'Payment recorded and balance updated.',
    data,
  });
}

export async function addVideosToRecordController(req, res) {
  const data = await addVideosToRecordService(req.params.id, req.body);
  return res.status(200).json({
    success: true,
    message: 'Videos logged and balance updated.',
    data,
  });
}

export async function deleteFinanceRecordController(req, res) {
  const data = await deleteFinanceRecordService(req.params.id);
  return res.status(200).json({
    success: true,
    message: 'Billing record deleted.',
    data,
  });
}
