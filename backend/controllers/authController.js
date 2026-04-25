const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
require('dotenv').config();

exports.signup = async (req, res) => {
    let connection;
    try {
        const { username, email, password, role } = req.body;
        console.log(`[Signup Attempt] username: ${username}, email: ${email}, role: ${role}`);

        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Username, email, and password are required' });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        // Check if user exists
        const [existingUser] = await connection.query(
            'SELECT * FROM users WHERE username = ? OR email = ?', 
            [username, email]
        );

        if (existingUser.length > 0) {
            await connection.rollback();
            const isEmailTaken = existingUser.some(u => u.email === email);
            console.log(`[Signup Conflict] ${isEmailTaken ? 'Email' : 'Username'} already exists`);
            return res.status(409).json({ 
                message: isEmailTaken ? 'Email already registered' : 'Username already taken' 
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert into users
        const [userResult] = await connection.query(
            'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)', 
            [username, email, hashedPassword, role || 'user']
        );

        // If it's a regular user, also create a customer record
        if ((role || 'user') === 'user') {
            // Using actual schema: customer_name and contact (mapping email to contact as per requirement to link)
            await connection.query(
                'INSERT INTO customers (customer_name, contact) VALUES (?, ?)',
                [username, email]
            );
            console.log(`[Signup] Linked customer record created for ${username} with contact ${email}`);
        }

        await connection.commit();
        console.log(`[Signup Success] User ${username} registered successfully`);
        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        if (connection) await connection.rollback();
        console.error('[Signup Error]:', err.message);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    } finally {
        if (connection) connection.release();
    }
};

exports.login = async (req, res) => {
    let connection;
    try {
        const { email, password } = req.body;
        console.log("[Login Attempt]", email);

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        connection = await db.getConnection();

        // Find user by email and join with customers to get customer_id
        const query = `
            SELECT u.*, c.customer_id 
            FROM users u 
            LEFT JOIN customers c ON u.email = c.contact 
            WHERE u.email = ?
        `;
        const [users] = await connection.query(query, [email]);
        
        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        let final_customer_id = user.customer_id;

        // If user role is 'user' and no customer_id exists, create one on the fly to fix legacy accounts
        if (user.role === 'user' && !final_customer_id) {
            console.log(`[Login] Missing customer record for ${user.username}, creating on the fly...`);
            const [custResult] = await connection.query(
                'INSERT INTO customers (customer_name, contact) VALUES (?, ?)',
                [user.username, user.email]
            );
            final_customer_id = custResult.insertId;
        }

        // Generate JWT including customer_id
        const token = jwt.sign(
            { 
                user_id: user.user_id, 
                username: user.username, 
                role: user.role,
                customer_id: final_customer_id 
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: { 
                user_id: user.user_id, 
                username: user.username, 
                email: user.email,
                role: user.role,
                customer_id: final_customer_id 
            }
        });
    } catch (err) {
        console.error('[Login Error]', err.message);
        res.status(500).json({ message: 'Error in login', error: err.message });
    } finally {
        if (connection) connection.release();
    }
};
