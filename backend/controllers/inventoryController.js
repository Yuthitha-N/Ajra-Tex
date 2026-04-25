const db = require('../config/db');

exports.addInventory = async (req, res) => {
    console.log("[Inventory] Incoming request:", req.body);
    
    // Using actual schema fields: product_id, dealer_id, quantity_received, defective_quantity, received_date
    const { product_id, dealer_id, quantity_received, defective_quantity, entry_date } = req.body;
    const received_date = entry_date || new Date().toISOString().split('T')[0];

    // 1. Validation
    if (!product_id || !dealer_id || quantity_received === undefined) {
        return res.status(400).json({ message: 'Product, dealer, and quantity are required' });
    }

    let connection;
    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // Check if product exists
        const [products] = await connection.query('SELECT * FROM products WHERE product_id = ?', [product_id]);
        if (products.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Product not found' });
        }

        // Check if dealer exists
        const [dealers] = await connection.query('SELECT * FROM dealers WHERE dealer_id = ?', [dealer_id]);
        if (dealers.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Dealer not found' });
        }

        const good_quantity = quantity_received - (defective_quantity || 0);

        // 2. Insert inventory entry using actual schema: received_date
        await connection.query(
            'INSERT INTO inventory (product_id, dealer_id, quantity_received, defective_quantity, received_date) VALUES (?, ?, ?, ?, ?)',
            [product_id, dealer_id, quantity_received, defective_quantity || 0, received_date]
        );

        // 3. Update stock in products table using actual schema: quantity and product_id
        await connection.query(
            'UPDATE products SET quantity = quantity + ? WHERE product_id = ?',
            [good_quantity, product_id]
        );

        await connection.commit();
        console.log(`[Inventory] Success: Added ${good_quantity} good units to product_id ${product_id}`);
        res.status(201).json({ message: 'Inventory added and stock updated' });
    } catch (err) {
        if (connection) await connection.rollback();
        console.error("[Inventory] Error:", err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    } finally {
        if (connection) connection.release();
    }
};
