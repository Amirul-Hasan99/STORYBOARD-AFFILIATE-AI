const jwt = require('jsonwebtoken');
const config = require('../config');
const { User } = require('../models');

/**
 * Express middleware: verifikasi JWT dari header Authorization: Bearer <token>
 * Attach req.user dengan data user dari DB.
 */
async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      detail: 'Sesi tidak valid, silakan login kembali',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, config.secretKey);
    const user = await User.findByPk(payload.sub);

    if (!user) {
      return res.status(401).json({
        detail: 'Sesi tidak valid, silakan login kembali',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      detail: 'Sesi tidak valid, silakan login kembali',
    });
  }
}

module.exports = authenticate;
