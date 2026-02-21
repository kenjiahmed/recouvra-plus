const RecoveryAction = require('../models/RecoveryAction');
const Invoice = require('../models/Invoice');
const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');

// @desc    Create recovery action
// @route   POST /api/recovery
// @access  Private
exports.createRecoveryAction = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.body.invoice);
    if (!invoice) throw new AppError('Facture non trouvée', 404);

    const action = await RecoveryAction.create({
      ...req.body,
      client: invoice.client,
      createdBy: req.user._id
    });
    await action.populate([
      { path: 'invoice', select: 'invoiceNumber amount balance' },
      { path: 'client', select: 'name email' },
      { path: 'assignedTo', select: 'firstName lastName' }
    ]);
    res.status(201).json(ApiResponse.success({ action }, 'Action de recouvrement créée avec succès', 201));
  } catch (error) {
    next(error);
  }
};

// @desc    Get all recovery actions
// @route   GET /api/recovery
// @access  Private
exports.getAllRecoveryActions = async (req, res, next) => {
  try {
    const { status, type, invoice, client, assignedTo, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (invoice) filter.invoice = invoice;
    if (client) filter.client = client;
    if (assignedTo) filter.assignedTo = assignedTo;

    const skip = (page - 1) * limit;
    const [actions, total] = await Promise.all([
      RecoveryAction.find(filter)
        .populate('invoice', 'invoiceNumber amount amountPaid')
        .populate('client', 'name email phone')
        .populate('assignedTo', 'firstName lastName')
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ scheduledDate: 1 }),
      RecoveryAction.countDocuments(filter)
    ]);

    res.status(200).json(ApiResponse.success({
      actions,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) }
    }, 'Actions de recouvrement récupérées avec succès'));
  } catch (error) {
    next(error);
  }
};

// @desc    Get recovery action by ID
// @route   GET /api/recovery/:id
// @access  Private
exports.getRecoveryActionById = async (req, res, next) => {
  try {
    const action = await RecoveryAction.findById(req.params.id)
      .populate('invoice', 'invoiceNumber amount amountPaid status dueDate')
      .populate('client', 'name email phone address')
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName');
    if (!action) throw new AppError('Action de recouvrement non trouvée', 404);
    res.status(200).json(ApiResponse.success({ action }, 'Action de recouvrement récupérée avec succès'));
  } catch (error) {
    next(error);
  }
};

// @desc    Update recovery action
// @route   PUT /api/recovery/:id
// @access  Private
exports.updateRecoveryAction = async (req, res, next) => {
  try {
    if (req.body.status === 'completee' && !req.body.completedDate) {
      req.body.completedDate = new Date();
    }
    const action = await RecoveryAction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('invoice', 'invoiceNumber amount amountPaid')
      .populate('client', 'name email')
      .populate('assignedTo', 'firstName lastName');
    if (!action) throw new AppError('Action de recouvrement non trouvée', 404);
    res.status(200).json(ApiResponse.success({ action }, 'Action de recouvrement mise à jour avec succès'));
  } catch (error) {
    next(error);
  }
};

// @desc    Delete recovery action
// @route   DELETE /api/recovery/:id
// @access  Private (Admin, Manager)
exports.deleteRecoveryAction = async (req, res, next) => {
  try {
    const action = await RecoveryAction.findByIdAndDelete(req.params.id);
    if (!action) throw new AppError('Action de recouvrement non trouvée', 404);
    res.status(200).json(ApiResponse.success(null, 'Action de recouvrement supprimée avec succès'));
  } catch (error) {
    next(error);
  }
};
