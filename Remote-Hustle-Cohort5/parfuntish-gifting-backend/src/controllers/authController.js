const authService = require('../services/authService');

function register(req, res, next) {
  try {
    const data = authService.register(req.body);
    res.status(201).json({ success: true, message: 'Registration successful', data });
  } catch (err) {
    next(err);
  }
}

function login(req, res, next) {
  try {
    const data = authService.login(req.body);
    res.status(200).json({ success: true, message: 'Login successful', data });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login };