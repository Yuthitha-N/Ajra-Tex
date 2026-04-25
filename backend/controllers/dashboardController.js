const db = require('../config/db');

// KPI Data
exports.getKPIs = async (req, res) => {
    try {
        const query = `
            SELECT 
                (SELECT SUM(quantity_received) FROM inventory WHERE received_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)) AS total_received,
                (SELECT SUM(defective_quantity) FROM inventory WHERE received_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)) AS total_defective,
                (SELECT SUM(good_quantity) FROM inventory WHERE received_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)) AS total_good,
                (SELECT SUM(sale_price) FROM sales WHERE sale_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)) AS total_sales,
                (SELECT SUM(profit_5_percent) FROM sales WHERE sale_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)) AS total_profit,
                (SELECT SUM(quantity) FROM products) AS current_inventory,
                (SELECT COUNT(*) FROM dealers) AS total_dealers,
                (SELECT COUNT(*) FROM customers) AS total_customers
        `;
        const [kpis] = await db.query(query);
        res.json(kpis[0]);
    } catch (err) {
        console.error('[KPI Error]:', err);
        res.status(500).json({ error: err.message });
    }
};

// Dealer List (for dropdowns)
exports.getDealers = async (req, res) => {
    try {
        const query = 'SELECT dealer_id, dealer_name FROM dealers';
        const [data] = await db.query(query);
        res.json(data);
    } catch (err) {
        console.error('[Dealers Error]:', err);
        res.status(500).json({ error: err.message });
    }
};

// Products Received (Bar Chart)
exports.getProductsReceived = async (req, res) => {
    try {
        const query = `
            SELECT p.product_name as name, SUM(i.quantity_received) as total_received
            FROM inventory i
            JOIN products p ON i.product_id = p.product_id
            WHERE i.received_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY p.product_name
        `;
        const [data] = await db.query(query);
        res.json(data);
    } catch (err) {
        console.error('[Dashboard Error]:', err);
        res.status(500).json({ error: err.message });
    }
};

// Defective vs Good (Pie Chart)
exports.getDefectiveVsGood = async (req, res) => {
    try {
        const query = `
            SELECT 
                SUM(defective_quantity) as defective, 
                SUM(good_quantity) as good
            FROM inventory
            WHERE received_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
        `;
        const [data] = await db.query(query);
        res.json([
            { name: 'Defective', value: Number(data[0].defective) || 0 },
            { name: 'Good', value: Number(data[0].good) || 0 }
        ]);
    } catch (err) {
        console.error('[Dashboard Error]:', err);
        res.status(500).json({ error: err.message });
    }
};

// Monthly Supply (Line Chart)
exports.getMonthlySupply = async (req, res) => {
    try {
        const query = `
            SELECT DATE_FORMAT(received_date, '%Y-%m') as month, SUM(quantity_received) as total
            FROM inventory
            WHERE received_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY month
            ORDER BY month ASC
        `;
        const [data] = await db.query(query);
        res.json(data);
    } catch (err) {
        console.error('[Dashboard Error]:', err);
        res.status(500).json({ error: err.message });
    }
};

// Yearly Sales (Bar Chart)
exports.getYearlySales = async (req, res) => {
    try {
        const query = `
            SELECT DATE_FORMAT(sale_date, '%Y-%m') as month, SUM(sale_price) as sales
            FROM sales
            WHERE sale_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY month
            ORDER BY month ASC
        `;
        const [data] = await db.query(query);
        res.json(data);
    } catch (err) {
        console.error('[Dashboard Error]:', err);
        res.status(500).json({ error: err.message });
    }
};

// Profit Analytics (Line Chart)
exports.getProfitAnalytics = async (req, res) => {
    try {
        const query = `
            SELECT DATE_FORMAT(sale_date, '%Y-%m') as month, SUM(profit_5_percent) as profit
            FROM sales
            WHERE sale_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY month
            ORDER BY month ASC
        `;
        const [data] = await db.query(query);
        res.json(data);
    } catch (err) {
        console.error('[Dashboard Error]:', err);
        res.status(500).json({ error: err.message });
    }
};

// Stock Levels (Horizontal Bar Chart)
exports.getStockLevels = async (req, res) => {
    try {
        const query = `SELECT product_name as name, quantity as stock_quantity FROM products`;
        const [data] = await db.query(query);
        res.json(data);
    } catch (err) {
        console.error('[Dashboard Error]:', err);
        res.status(500).json({ error: err.message });
    }
};

// Dealer Contribution (Pie Chart)
exports.getDealerContribution = async (req, res) => {
    try {
        const query = `
            SELECT d.dealer_name as name, SUM(i.quantity_received) as contribution
            FROM inventory i
            JOIN dealers d ON i.dealer_id = d.dealer_id
            WHERE i.received_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY d.dealer_name
        `;
        const [data] = await db.query(query);
        res.json(data);
    } catch (err) {
        console.error('[Dashboard Error]:', err);
        res.status(500).json({ error: err.message });
    }
};

// Customer Purchase Analytics (Bar Chart)
exports.getCustomerPurchase = async (req, res) => {
    try {
        const query = `
            SELECT c.customer_name as name, SUM(s.sale_price) as total_spent
            FROM sales s
            JOIN customers c ON s.customer_id = c.customer_id
            WHERE s.sale_date >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH)
            GROUP BY c.customer_name
            ORDER BY total_spent DESC
        `;
        const [data] = await db.query(query);
        res.json(data);
    } catch (err) {
        console.error('[Dashboard Error]:', err);
        res.status(500).json({ error: err.message });
    }
};
