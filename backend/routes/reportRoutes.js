const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.get('/all', verifyToken, isAdmin, reportController.getReports);
router.get('/export/csv', verifyToken, isAdmin, reportController.exportCSV);
router.get('/export/pdf', verifyToken, isAdmin, reportController.exportPDF);

module.exports = router;
