const db = require('../config/db');
const { Parser } = require('json2csv');
const { jsPDF } = require('jspdf');
require('jspdf-autotable');

exports.getReports = async (req, res) => {
  try {
    const { date, month, year, product_id } = req.query;

    let query = `
      SELECT 
        s.sale_id AS id,
        c.customer_name AS customer,
        p.product_name AS product,
        s.quantity_sold AS quantity,
        s.sale_date AS date,
        s.sale_price AS revenue,
        s.profit_5_percent AS profit
      FROM sales s
      LEFT JOIN customers c ON s.customer_id = c.customer_id
      LEFT JOIN products p ON s.product_id = p.product_id
      WHERE 1=1
    `;

    const params = [];

    if (date) {
      query += ` AND s.sale_date = ?`;
      params.push(date);
    }

    if (month) {
      query += ` AND MONTH(s.sale_date) = ?`;
      params.push(Number(month));
    }

    if (year) {
      query += ` AND YEAR(s.sale_date) = ?`;
      params.push(Number(year));
    }

    if (product_id) {
      query += ` AND s.product_id = ?`;
      params.push(Number(product_id));
    }

    query += ` ORDER BY s.sale_date DESC, s.sale_id DESC`;

    const [reports] = await db.query(query, params);

    console.log("[Reports] Params:", params);
    console.log("[Reports] Fetched records:", reports.length);

    res.status(200).json(reports);
  } catch (err) {
    console.error("[Reports] Internal Error:", err.message);
    res.status(500).json({
      message: "Failed to fetch reports",
      error: err.message
    });
  }
};
exports.exportCSV = async (req, res) => {
    try {
        const query = `
            SELECT 
                c.customer_name as Customer, p.product_name as Product, 
                s.quantity_sold as Quantity, s.sale_date as Date, 
                s.sale_price as Revenue, s.profit_5_percent as Profit
            FROM sales s
            JOIN customers c ON s.customer_id = c.customer_id
            JOIN products p ON s.product_id = p.product_id
            ORDER BY s.sale_date DESC
        `;
        const [data] = await db.query(query);

        const json2csvParser = new Parser();
        const csv = json2csvParser.parse(data);

        res.header('Content-Type', 'text/csv');
        res.attachment('reports.csv');
        res.send(csv);
    } catch (err) {
        console.error("[Reports] Export CSV Error:", err);
        res.status(500).json({ error: err.message });
    }
};

exports.exportPDF = async (req, res) => {
    try {
        const query = `
            SELECT 
                c.customer_name as customer, p.product_name as product, 
                s.quantity_sold as quantity, s.sale_date as date, 
                s.sale_price as revenue, s.profit_5_percent as profit
            FROM sales s
            JOIN customers c ON s.customer_id = c.customer_id
            JOIN products p ON s.product_id = p.product_id
            ORDER BY s.sale_date DESC
        `;
        const [data] = await db.query(query);

        const doc = new jsPDF();
        doc.text('AJRA Tex Sales Report', 14, 15);

        const tableColumn = ["Customer", "Product", "Quantity", "Date", "Revenue", "Profit"];
        const tableRows = [];

        data.forEach(item => {
            const rowData = [
                item.customer,
                item.product,
                item.quantity,
                new Date(item.date).toLocaleDateString(),
                `INR ${Number(item.revenue).toFixed(2)}`,
                `INR ${Number(item.profit).toFixed(2)}`
            ];
            tableRows.push(rowData);
        });

        doc.autoTable(tableColumn, tableRows, { startY: 20 });
        const pdfOutput = doc.output();
        res.header('Content-Type', 'application/pdf');
        res.attachment('reports.pdf');
        res.send(Buffer.from(pdfOutput, 'binary'));
    } catch (err) {
        console.error("[Reports] Export PDF Error:", err);
        res.status(500).json({ error: err.message });
    }
};
