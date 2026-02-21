const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  invoice: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
    required: [true, 'La facture est requise']
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: [true, 'Le client est requis']
  },
  amount: {
    type: Number,
    required: [true, 'Le montant est requis'],
    min: [0.01, 'Le montant doit être supérieur à 0']
  },
  paymentDate: {
    type: Date,
    required: [true, 'La date de paiement est requise'],
    default: Date.now
  },
  method: {
    type: String,
    enum: {
      values: ['virement', 'cheque', 'especes', 'carte', 'autre'],
      message: 'Méthode de paiement invalide'
    },
    required: [true, 'La méthode de paiement est requise']
  },
  reference: {
    type: String,
    trim: true
  },
  notes: {
    type: String,
    maxlength: [500, 'Les notes ne peuvent pas dépasser 500 caractères']
  },
  recordedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// After saving a payment, update the invoice's amountPaid
paymentSchema.post('save', async function() {
  const Invoice = mongoose.model('Invoice');
  const payments = await mongoose.model('Payment').aggregate([
    { $match: { invoice: this.invoice } },
    { $group: { _id: '$invoice', total: { $sum: '$amount' } } }
  ]);
  const totalPaid = payments.length > 0 ? payments[0].total : 0;
  await Invoice.findByIdAndUpdate(this.invoice, { amountPaid: totalPaid });
});

paymentSchema.index({ invoice: 1, client: 1, paymentDate: -1 });

module.exports = mongoose.model('Payment', paymentSchema);
