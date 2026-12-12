const jwt = require('jsonwebtoken');
const User = require('../model/userSchema');

const protect = async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.token;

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

const ownProfileOrAdmin = (req, res, next) => {
  if (req.user.role === 'ADMIN' || req.user._id.toString() === req.params.id) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Access denied: you can only access your own profile',
  });
};

module.exports = {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
};
