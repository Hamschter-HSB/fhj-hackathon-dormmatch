const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dormmatch_secret_super_key_2026';

/**
 * AuthMiddleware Class (OOP)
 * Handles token verification and role-based access control (RBAC).
 */
class AuthMiddleware {
  constructor(secret = JWT_SECRET) {
    this.secret = secret;
  }

  verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No authorization token provided.'
      });
    }

    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, this.secret);
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authorization token.'
      });
    }
  };

  requireRole = (...roles) => {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ success: false, message: 'Authentication required.' });
      }

      if (!roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Forbidden: requires one of the following roles: ${roles.join(', ')}`
        });
      }

      next();
    };
  };

  requireAdmin = (req, res, next) => {
    return this.requireRole('admin')(req, res, next);
  };

  requireLandlordOrAdmin = (req, res, next) => {
    return this.requireRole('landlord', 'admin')(req, res, next);
  };
}

const authMiddlewareInstance = new AuthMiddleware();

module.exports = {
  AuthMiddleware,
  authMiddleware: authMiddlewareInstance,
  verifyToken: authMiddlewareInstance.verifyToken,
  requireRole: authMiddlewareInstance.requireRole,
  requireAdmin: authMiddlewareInstance.requireAdmin,
  requireLandlordOrAdmin: authMiddlewareInstance.requireLandlordOrAdmin,
  JWT_SECRET
};
