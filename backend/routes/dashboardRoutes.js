const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.get('/kpis', verifyToken, isAdmin, dashboardController.getKPIs);
router.get('/products-received', verifyToken, isAdmin, dashboardController.getProductsReceived);
router.get('/defective-vs-good', verifyToken, isAdmin, dashboardController.getDefectiveVsGood);
router.get('/monthly-supply', verifyToken, isAdmin, dashboardController.getMonthlySupply);
router.get('/yearly-sales', verifyToken, isAdmin, dashboardController.getYearlySales);
router.get('/profit', verifyToken, isAdmin, dashboardController.getProfitAnalytics);
router.get('/stock-levels', verifyToken, isAdmin, dashboardController.getStockLevels);
router.get('/dealer-contribution', verifyToken, isAdmin, dashboardController.getDealerContribution);
router.get('/dealers', verifyToken, isAdmin, dashboardController.getDealers);
router.get('/customer-purchase', verifyToken, isAdmin, dashboardController.getCustomerPurchase);

module.exports = router;
