const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');

// @desc    Get tous les utilisateurs
// @route   GET /api/users
// @access  Private (Admin, Manager)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { role, isActive, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const skip = (page - 1) * limit;

    const users = await User.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.status(200).json(
      ApiResponse.success(
        {
          users,
          pagination: {
            total,
            page: parseInt(page),
            pages: Math.ceil(total / limit)
          }
        },
        'Utilisateurs récupérés avec succès'
      )
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Get un utilisateur par ID
// @route   GET /api/users/:id
// @access  Private (Admin, Manager)
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      throw new AppError('Utilisateur non trouvé', 404);
    }

    res.status(200).json(
      ApiResponse.success(
        { user },
        'Utilisateur récupéré avec succès'
      )
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Update un utilisateur
// @route   PUT /api/users/:id
// @access  Private (Admin)
exports.updateUser = async (req, res, next) => {
  try {
    const { password, ...updateData } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!user) {
      throw new AppError('Utilisateur non trouvé', 404);
    }

    res.status(200).json(
      ApiResponse.success(
        { user },
        'Utilisateur mis à jour avec succès'
      )
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Delete un utilisateur (soft delete)
// @route   DELETE /api/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!user) {
      throw new AppError('Utilisateur non trouvé', 404);
    }

    res.status(200).json(
      ApiResponse.success(
        { user },
        'Utilisateur désactivé avec succès'
      )
    );
  } catch (error) {
    next(error);
  }
};

// @desc    Changer son propre mot de passe
// @route   PUT /api/users/change-password
// @access  Private
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.id).select('+password');

    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      throw new AppError('Mot de passe actuel incorrect', 401);
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json(
      ApiResponse.success(
        null,
        'Mot de passe modifié avec succès'
      )
    );
  } catch (error) {
    next(error);
  }
};
