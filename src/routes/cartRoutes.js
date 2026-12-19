const express = require('express');
const router = express.Router();

const cartController = require('../controllers/cartController');
const identifyCustomer = require('../middleware/identifyCustomer');
const validate = require('../middleware/validate');
const { addItem } = require('../validators/cartValidators');

// All cart routes are public — customers order without an account,
// identified via the guest token issued/consumed by identifyCustomer.
router.use(identifyCustomer);

router.get('/', cartController.getCart);
router.post('/add', validate(addItem), cartController.addItem);
router.patch('/:id/increase', cartController.increase);
router.patch('/:id/decrease', cartController.decrease);
router.delete('/clear', cartController.clear);
router.delete('/:id', cartController.removeItem);

module.exports = router;
