const ApiResponse = require('../utils/apiResponse');

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json(
        ApiResponse.error('Utilisateur non authentifié', 401)
      );
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json(
        ApiResponse.error(
          `Accès refusé. Rôle requis: ${roles.join(' ou ')}`,
          403
        )
      );
    }

    next();
  };
};

module.exports = authorize;
