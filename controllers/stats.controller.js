const Invoice = require('../models/Invoice');
const Client = require('../models/Client');
const Payment = require('../models/Payment');
const RecoveryAction = require('../models/RecoveryAction');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');

// @desc    Get dashboard summary stats
// @route   GET /api/stats/dashboard
// @access  Private
exports.getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();

    const [
      totalClients,
      totalInvoices,
      invoiceStats,
      recentPayments,
      upcomingActions
    ] = await Promise.all([
      Client.countDocuments({ status: 'actif' }),
      Invoice.countDocuments(),
      Invoice.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: '$amount' },
            totalPaid: { $sum: '$amountPaid' }
          }
        }
      ]),
      Payment.find()
        .sort({ paymentDate: -1 })
        .limit(5)
        .populate('client', 'name')
        .populate('invoice', 'invoiceNumber'),
      RecoveryAction.find({ status: 'planifiee', scheduledDate: { $gte: now } })
        .sort({ scheduledDate: 1 })
        .limit(5)
        .populate('client', 'name')
        .populate('invoice', 'invoiceNumber')
    ]);

    const totalAmountDue = invoiceStats.reduce((sum, s) => {
      if (s._id !== 'paye' && s._id !== 'annule') return sum + (s.totalAmount - s.totalPaid);
      return sum;
    }, 0);

    const overdueCount = await Invoice.countDocuments({
      dueDate: { $lt: now },
      status: { $nin: ['paye', 'annule'] }
    });

    res.status(200).json(ApiResponse.success({
      totalClients,
      totalInvoices,
      totalAmountDue,
      overdueInvoices: overdueCount,
      invoicesByStatus: invoiceStats,
      recentPayments,
      upcomingActions
    }, 'Statistiques récupérées avec succès'));
  } catch (error) {
    next(error);
  }
};

// @desc    Get recovery performance stats
// @route   GET /api/stats/recovery
// @access  Private
exports.getRecoveryStats = async (req, res, next) => {
  try {
    const [actionsByType, actionsByStatus, recoveryRate] = await Promise.all([
      RecoveryAction.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } }
      ]),
      RecoveryAction.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Invoice.aggregate([
        {
          $group: {
            _id: null,
            totalAmount: { $sum: '$amount' },
            totalPaid: { $sum: '$amountPaid' }
          }
        }
      ])
    ]);

    const rate = recoveryRate.length > 0 && recoveryRate[0].totalAmount > 0
      ? ((recoveryRate[0].totalPaid / recoveryRate[0].totalAmount) * 100).toFixed(2)
      : 0;

    res.status(200).json(ApiResponse.success({
      actionsByType,
      actionsByStatus,
      recoveryRate: parseFloat(rate),
      totalCollected: recoveryRate[0]?.totalPaid || 0,
      totalOutstanding: (recoveryRate[0]?.totalAmount || 0) - (recoveryRate[0]?.totalPaid || 0)
    }, 'Statistiques de recouvrement récupérées avec succès'));
  } catch (error) {
    next(error);
  }
};

// @desc    Get per-agent stats
// @route   GET /api/stats/agents
// @access  Private (Admin, Manager)
exports.getAgentStats = async (req, res, next) => {
  try {
    const [invoiceStats, actionStats] = await Promise.all([
      Invoice.aggregate([
        { $match: { assignedTo: { $exists: true } } },
        {
          $group: {
            _id: '$assignedTo',
            totalInvoices: { $sum: 1 },
            totalAmount: { $sum: '$amount' },
            totalCollected: { $sum: '$amountPaid' }
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'agent'
          }
        },
        { $unwind: '$agent' },
        {
          $project: {
            agentName: { $concat: ['$agent.firstName', ' ', '$agent.lastName'] },
            agentEmail: '$agent.email',
            totalInvoices: 1,
            totalAmount: 1,
            totalCollected: 1,
            recoveryRate: {
              $multiply: [
                { $divide: ['$totalCollected', '$totalAmount'] },
                100
              ]
            }
          }
        }
      ]),
      RecoveryAction.aggregate([
        {
          $group: {
            _id: '$assignedTo',
            totalActions: { $sum: 1 },
            completedActions: {
              $sum: { $cond: [{ $eq: ['$status', 'completee'] }, 1, 0] }
            }
          }
        }
      ])
    ]);

    res.status(200).json(ApiResponse.success({
      agentInvoiceStats: invoiceStats,
      agentActionStats: actionStats
    }, 'Statistiques agents récupérées avec succès'));
  } catch (error) {
    next(error);
  }
};
