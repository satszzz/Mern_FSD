const jwt = require('jsonwebtoken');

/**
 * Sign a JWT containing only the user's id.
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
};

module.exports = generateToken;
