const Joi = require('joi');

// ============================
// Client Validations
// ============================
const createClientSchema = Joi.object({
  name: Joi.string().trim().max(100).required().messages({
    'string.empty': 'Le nom est requis',
    'string.max': 'Le nom ne peut pas dépasser 100 caractères'
  }),
  type: Joi.string().valid('particulier', 'entreprise').default('entreprise'),
  companyName: Joi.string().trim().allow(''),
  siret: Joi.string().trim().allow(''),
  email: Joi.string().email().allow('').messages({
    'string.email': 'Veuillez fournir un email valide'
  }),
  phone: Joi.string().trim().allow(''),
  address: Joi.object({
    street: Joi.string().trim().allow(''),
    city: Joi.string().trim().allow(''),
    postalCode: Joi.string().trim().allow(''),
    country: Joi.string().trim().allow('')
  }),
  status: Joi.string().valid('actif', 'inactif', 'prospect', 'litigieux').default('actif'),
  notes: Joi.string().max(1000).allow(''),
  assignedTo: Joi.string().hex().length(24).allow('', null)
});

const updateClientSchema = createClientSchema.fork(
  ['name'],
  (field) => field.optional()
);

// ============================
// Invoice Validations
// ============================
const createInvoiceSchema = Joi.object({
  invoiceNumber: Joi.string().trim().required().messages({
    'string.empty': 'Le numéro de facture est requis'
  }),
  client: Joi.string().hex().length(24).required().messages({
    'string.empty': 'Le client est requis',
    'string.length': 'ID client invalide'
  }),
  amount: Joi.number().positive().required().messages({
    'number.base': 'Le montant doit être un nombre',
    'number.positive': 'Le montant doit être positif',
    'any.required': 'Le montant est requis'
  }),
  issueDate: Joi.date().default(Date.now),
  dueDate: Joi.date().greater(Joi.ref('issueDate')).required().messages({
    'date.greater': 'La date d\'échéance doit être après la date d\'émission',
    'any.required': 'La date d\'échéance est requise'
  }),
  description: Joi.string().trim().max(500).allow(''),
  notes: Joi.string().max(1000).allow(''),
  assignedTo: Joi.string().hex().length(24).allow('', null)
});

const updateInvoiceSchema = Joi.object({
  description: Joi.string().trim().max(500).allow(''),
  notes: Joi.string().max(1000).allow(''),
  dueDate: Joi.date(),
  status: Joi.string().valid('en_attente', 'en_retard', 'annule'),
  assignedTo: Joi.string().hex().length(24).allow('', null)
});

// ============================
// Payment Validations
// ============================
const createPaymentSchema = Joi.object({
  invoice: Joi.string().hex().length(24).required().messages({
    'string.empty': 'La facture est requise',
    'string.length': 'ID facture invalide'
  }),
  amount: Joi.number().positive().required().messages({
    'number.base': 'Le montant doit être un nombre',
    'number.positive': 'Le montant doit être positif',
    'any.required': 'Le montant est requis'
  }),
  paymentDate: Joi.date().default(Date.now),
  method: Joi.string().valid('virement', 'cheque', 'especes', 'carte', 'autre').required().messages({
    'any.only': 'Méthode invalide. Valeurs: virement, cheque, especes, carte, autre',
    'any.required': 'La méthode de paiement est requise'
  }),
  reference: Joi.string().trim().allow(''),
  notes: Joi.string().max(500).allow('')
});

// ============================
// Recovery Action Validations
// ============================
const createRecoveryActionSchema = Joi.object({
  invoice: Joi.string().hex().length(24).required().messages({
    'string.empty': 'La facture est requise'
  }),
  type: Joi.string()
    .valid('email', 'telephone', 'courrier', 'mise_en_demeure', 'huissier', 'tribunal', 'visite')
    .required()
    .messages({
      'any.only': 'Type invalide',
      'any.required': 'Le type d\'action est requis'
    }),
  scheduledDate: Joi.date().required().messages({
    'any.required': 'La date planifiée est requise'
  }),
  assignedTo: Joi.string().hex().length(24).required().messages({
    'string.empty': 'L\'agent assigné est requis'
  }),
  notes: Joi.string().max(1000).allow('')
});

const updateRecoveryActionSchema = Joi.object({
  status: Joi.string().valid('planifiee', 'en_cours', 'completee', 'echouee', 'annulee'),
  notes: Joi.string().max(1000).allow(''),
  result: Joi.string().max(500).allow(''),
  completedDate: Joi.date(),
  scheduledDate: Joi.date(),
  assignedTo: Joi.string().hex().length(24)
});

module.exports = {
  createClientSchema,
  updateClientSchema,
  createInvoiceSchema,
  updateInvoiceSchema,
  createPaymentSchema,
  createRecoveryActionSchema,
  updateRecoveryActionSchema
};
