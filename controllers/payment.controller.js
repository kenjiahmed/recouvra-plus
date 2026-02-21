const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const Client = require('../models/Client');
const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');

// @desc    Record a payment
// @route   POST /api/payments
// @access  Private
exports.createPayment = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.body.invoice);
    if (!invoice) throw new AppError('Facture non trouvée', 404);
    if (invoice.status === 'annule') throw new AppError('Impossible d\'enregistrer un paiement sur une facture annulée', 400);
    if (invoice.status === 'paye') throw new AppError('Cette facture est déjà intégralement payée', 400);

    const remaining = invoice.amount - invoice.amountPaid;
    if (req.body.amount > remaining) {
      throw new AppError(`Le montant dépasse le solde restant (${remaining})`, 400);
    }

    const payment = await Payment.create({
      ...req.body,
      client: invoice.client,
      recordedBy: req.user._id
    });
    await payment.populate([
      { path: 'invoice', select: 'invoiceNumber amount amountPaid status' },
      { path: 'client', select: 'name email' }
    ]);
    res.status(201).json(ApiResponse.success({ payment }, 'Paiement enregistré avec succès', 201));
  } catch (error) {
    next(error);
  }
};

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private
exports.getAllPayments = async (req, res, next) => {
  try {
    const { invoice, client, method, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (invoice) filter.invoice = invoice;
    if (client) filter.client = client;
    if (method) filter.method = method;

    const skip = (page - 1) * limit;
    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate('invoice', 'invoiceNumber amount')
        .populate('client', 'name email')
        .populate('recordedBy', 'firstName lastName')
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ paymentDate: -1 }),
      Payment.countDocuments(filter)
    ]);

    res.status(200).json(ApiResponse.success({
      payments,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    }, 'Paiements récupérés avec succès'));
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment by ID
// @route   GET /api/payments/:id
// @access  Private
exports.getPaymentById = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('invoice', 'invoiceNumber amount amountPaid status')
      .populate('client', 'name email phone')
      .populate('recordedBy', 'firstName lastName email');
    if (!payment) throw new AppError('Paiement non trouvé', 404);
    res.status(200).json(ApiResponse.success({ payment }, 'Paiement récupéré avec succès'));
  } catch (error) {
    next(error);
  }
};

// @desc    Delete payment
// @route   DELETE /api/payments/:id
// @access  Private (Admin)
exports.deletePayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) throw new AppError('Paiement non trouvé', 404);
    await payment.deleteOne();
    // Re-trigger invoice amountPaid recalculation
    const Invoice = require('../models/Invoice');
    const payments = await Payment.aggregate([
      { $match: { invoice: payment.invoice } },
      { $group: { _id: '$invoice', total: { $sum: '$amount' } } }
    ]);
    const totalPaid = payments.length > 0 ? payments[0].total : 0;
    await Invoice.findByIdAndUpdate(payment.invoice, { amountPaid: totalPaid });
    res.status(200).json(ApiResponse.success(null, 'Paiement supprimé avec succès'));
  } catch (error) {
    next(error);
  }
};
