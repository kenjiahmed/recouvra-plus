const Joi = require('joi');

const updateUserSchema = Joi.object({
  firstName: Joi.string().trim().max(50),
  lastName: Joi.string().trim().max(50),
  email: Joi.string().email(),
  role: Joi.string().valid('agent', 'manager', 'admin'),
  isActive: Joi.boolean(),
  phone: Joi.string().trim().allow(''),
  department: Joi.string().trim().allow('')
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    'string.empty': 'Le mot de passe actuel est requis'
  }),
  newPassword: Joi.string().min(8).required().messages({
    'string.min': 'Le nouveau mot de passe doit contenir au moins 8 caractères',
    'string.empty': 'Le nouveau mot de passe est requis'
  })
});

module.exports = {
  updateUserSchema,
  changePasswordSchema
};
