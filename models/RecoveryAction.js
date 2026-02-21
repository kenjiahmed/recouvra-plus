const mongoose = require('mongoose');

const recoveryActionSchema = new mongoose.Schema({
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
  type: {
    type: String,
    enum: {
      values: ['email', 'telephone', 'courrier', 'mise_en_demeure', 'huissier', 'tribunal', 'visite'],
      message: 'Type d\'action invalide'
    },
    required: [true, 'Le type d\'action est requis']
  },
  status: {
    type: String,
    enum: {
      values: ['planifiee', 'en_cours', 'completee', 'echouee', 'annulee'],
      message: 'Statut invalide'
    },
    default: 'planifiee'
  },
  scheduledDate: {
    type: Date,
    required: [true, 'La date planifiée est requise']
  },
  completedDate: {
    type: Date
  },
  notes: {
    type: String,
    maxlength: [1000, 'Les notes ne peuvent pas dépasser 1000 caractères']
  },
  result: {
    type: String,
    maxlength: [500, 'Le résultat ne peut pas dépasser 500 caractères']
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'agent assigné est requis']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

recoveryActionSchema.index({ invoice: 1, client: 1, status: 1, scheduledDate: 1 });

module.exports = mongoose.model('RecoveryAction', recoveryActionSchema);
