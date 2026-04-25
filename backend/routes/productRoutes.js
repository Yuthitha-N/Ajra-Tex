const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.get('/all', productController.getAllProducts);
router.put('/price-update', verifyToken, isAdmin, productController.updatePrice);
router.post('/purchase', verifyToken, productController.purchaseProduct);

module.exports = router;
