const express = require('express');
const authController = require('../controllers/authController');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

router.post('/register', validateBody(['fullName', 'email', 'password']), authController.register);
router.post('/login', validateBody(['email', 'password']), authController.login);

module.exports = router;