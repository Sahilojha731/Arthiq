const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verify JWT from HttpOnly cookie and attach the authenticated user to the request.
 */
const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('_id name email createdAt updatedAt');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists. Please log in again.',
      });
    }

    req.userId = user._id;
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Your session has expired. Please log in again.',
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token. Please log in again.',
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Authentication verification failed.',
    });
  }
};

/**
 * CSRF protection for cookie-based authentication:
 * 1. Validates Origin header against allowed client URLs when present.
 * 2. Requires X-Requested-With custom header on state-changing requests,
 *    preventing simple cross-site form submissions or CSRF attacks.
 */
const csrfProtection = (req, res, next) => {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const allowedOrigin = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
  const origin = req.headers.origin;

  if (origin && origin.replace(/\/$/, '') !== allowedOrigin) {
    return res.status(403).json({
      success: false,
      message: 'Cross-origin request blocked.',
    });
  }

  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith !== 'XMLHttpRequest') {
    return res.status(403).json({
      success: false,
      message: 'Missing required CSRF protection header.',
    });
  }

  next();
};

module.exports = { protect, csrfProtection };

