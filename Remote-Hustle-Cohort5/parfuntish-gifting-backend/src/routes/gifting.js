const express = require('express');
const giftingController = require('../controllers/giftingController');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

router.get('/campaigns', giftingController.campaigns);
router.post('/contribute', validateBody(['donorName', 'donorEmail', 'amount']), giftingController.contribute);
router.get('/contributions/:reference', giftingController.statusByReference);
router.get('/verify/:reference', giftingController.verifyContribution);

module.exports = router;