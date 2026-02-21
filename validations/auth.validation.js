const Joi = require('joi');

const registerSchema = Joi.object({
  firstName: Joi.string()
    .trim()
    .max(50)
    .required()
    .messages({
      'string.empty': 'Le prénom est requis',
      'string.max': 'Le prénom ne peut pas dépasser 50 caractères'
    }),
  lastName: Joi.string()
    .trim()
    .max(50)
    .required()
    .messages({
      'string.empty': 'Le nom est requis',
      'string.max': 'Le nom ne peut pas dépasser 50 caractères'
    }),
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Veuillez fournir un email valide',
      'string.empty': 'L\'email est requis'
    }),
  password: Joi.string()
    .min(8)
    .required()
    .messages({
      'string.min': 'Le mot de passe doit contenir au moins 8 caractères',
      'string.empty': 'Le mot de passe est requis'
    }),
  role: Joi.string()
    .valid('agent', 'manager', 'admin')
    .default('agent'),
  phone: Joi.string().trim().allow(''),
  department: Joi.string().trim().allow('')
});

const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Veuillez fournir un email valide',
      'string.empty': 'L\'email est requis'
    }),
  password: Joi.string()
    .required()
    .messages({
      'string.empty': 'Le mot de passe est requis'
    })
});

module.exports = {
  registerSchema,
  loginSchema
};
