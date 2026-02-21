const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');

// Générer un token JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// @desc    Register un nouvel utilisateur
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, role, phone, department } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new AppError('Un utilisateur avec cet email existe déjà', 400);
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      role,
      phone,
      department
    });

    const token = generateToken(user._id);

    res.status(201).json(
      ApiResponse.success(
        {
          user,
          token
        },
        'Utilisateur créé avec succès',
        201
      )
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Login utilisateur
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      throw new AppError('Email ou mot de passe incorrect', 401);
    }

    if (!user.isActive) {
      throw new AppError('Votre compte a été désactivé', 403);
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new AppError('Email ou mot de passe incorrect', 401);
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);

    user.password = undefined;

    res.status(200).json(
      ApiResponse.success(
        {
          user,
          token
        },
        'Connexion réussie'
      )
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Get utilisateur connecté
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json(
      ApiResponse.success(
        { user },
        'Profil récupéré avec succès'
      )
    );
  } catch (error) {
    next(error);
  }
};
