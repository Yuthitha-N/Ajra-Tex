const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.post('/add', verifyToken, isAdmin, inventoryController.addInventory);

module.exports = router;
