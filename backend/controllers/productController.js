const db = require('../config/db');

exports.getAllProducts = async (req, res) => {
    try {
        const [products] = await db.query('SELECT * FROM products');
        res.json(products);
    } catch (err) {
        console.error("[Products] Error fetching products:", err);
        res.status(500).json({ error: err.message });
    }
};

exports.updatePrice = async (req, res) => {
    try {
        const { product_id, price } = req.body;
        if (!product_id || price === undefined) {
            return res.status(400).json({ message: 'Product ID and price are required' });
        }
        await db.query('UPDATE products SET unit_price = ? WHERE product_id = ?', [price, product_id]);
        res.json({ message: 'Price updated successfully' });
    } catch (err) {
        console.error("[Products] Error updating price:", err);
        res.status(500).json({ error: err.message });
    }
};

exports.purchaseProduct = async (req, res) => {
    console.log("[Purchase] Incoming request body:", req.body);
    const { product_id, customer_id, quantity, sale_date } = req.body;

    // 1. Validation
    if (!product_id || !customer_id || !quantity) {
        console.error("[Purchase] Missing required fields:", { product_id, customer_id, quantity });
        return res.status(400).json({ 
            message: 'Product, customer, and quantity are required',
            received: { product_id, customer_id, quantity }
        });
    }

    console.log(`[Purchase] Resolving purchase for customer_id: ${customer_id}, product_id: ${product_id}`);

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // 2. Get product details using actual schema: quantity and product_id
        const [products] = await connection.query(
            'SELECT quantity, unit_price FROM products WHERE product_id = ? FOR UPDATE', 
            [product_id]
        );

        if (products.length === 0) {
            console.error(`[Purchase] Product not found: ${product_id}`);
            await connection.rollback();
            return res.status(404).json({ message: 'Product not found' });
        }

        const product = products[0];
        if (product.quantity < quantity) {
            console.error(`[Purchase] Insufficient stock for product ${product_id}: ${product.quantity} < ${quantity}`);
            await connection.rollback();
            return res.status(409).json({ 
                message: `Insufficient stock. Available: ${product.quantity}, Requested: ${quantity}` 
            });
        }

        const total_price = product.unit_price * quantity;

        // 3. Insert into sales using actual schema: quantity_sold, sale_price, sale_date
        const [salesResult] = await connection.query(
            'INSERT INTO sales (product_id, customer_id, quantity_sold, sale_price, sale_date) VALUES (?, ?, ?, ?, ?)',
            [product_id, customer_id, quantity, total_price, sale_date || new Date().toISOString().split('T')[0]]
        );
        console.log(`[Purchase] Sales record inserted. ID: ${salesResult.insertId}, Customer: ${customer_id}`);

        // 4. Update product stock using actual schema: quantity and product_id
        await connection.query(
            'UPDATE products SET quantity = quantity - ? WHERE product_id = ?',
            [quantity, product_id]
        );

        await connection.commit();
        console.log(`[Purchase] Success: Sold ${quantity} units of product ${product_id} to customer ${customer_id}`);
        res.json({ message: 'Purchase successful', sale_id: salesResult.insertId });
    } catch (err) {
        if (connection) await connection.rollback();
        console.error("[Purchase] Error occurred:", err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    } finally {
        if (connection) connection.release();
    }
};
