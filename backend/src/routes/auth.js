const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const config = require('../config');
const authenticate = require('../middleware/auth');

const router = express.Router();

// POST /auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ detail: 'Nama, email, dan password wajib diisi' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ detail: 'Email sudah terdaftar' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password_hash: passwordHash,
    });

    const token = jwt.sign(
      { sub: user.id },
      config.secretKey,
      { expiresIn: `${config.accessTokenExpireMinutes}m` }
    );

    return res.json({
      access_token: token,
      token_type: 'bearer',
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
});

// POST /auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ detail: 'Email dan password wajib diisi' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ detail: 'Email atau password salah' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ detail: 'Email atau password salah' });
    }

    const token = jwt.sign(
      { sub: user.id },
      config.secretKey,
      { expiresIn: `${config.accessTokenExpireMinutes}m` }
    );

    return res.json({
      access_token: token,
      token_type: 'bearer',
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
});

// GET /auth/me
router.get('/me', authenticate, async (req, res) => {
  const user = req.user;
  return res.json({ id: user.id, name: user.name, email: user.email });
});

module.exports = router;
