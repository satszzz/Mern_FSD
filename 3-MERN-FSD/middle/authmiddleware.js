const jwt = require('jsonwebtoken');
const User = require('../model/userschema');

/**
 * Extract JWT from either the httpOnly cookie or Authorization Bearer header.
 */
const extractToken = (req) => {
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

/**
 * Verify JWT and attach the authenticated user to req.user.
 */
const protect = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, please login',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User no longer exists',
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired, please login again',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }
};

/**
 * Restrict route access to users having one of the specified roles.
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied: ${roles.join(' or ')} role required`,
      });
    }
    return next();
  };
};

/**
 * Allow access to the resource owner (req.params.id) or users with allowed roles.
 */
const allowSelfOrRoles = (...roles) => {
  return (req, res, next) => {
    if (
      req.user &&
      (req.user._id.toString() === req.params.id || roles.includes(req.user.role))
    ) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: 'Access denied: you can only access your own profile',
    });
  };
};

module.exports = {
  protect,
  authorizeRoles,
  allowSelfOrRoles,
};
