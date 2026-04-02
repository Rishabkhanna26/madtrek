// Simple MySQL connection example for Next.js API routes
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
     host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'admin',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'madtrek',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default {
    query: async (sql, params) => {
        const [rows] = await pool.execute(sql, params);
        return rows;
    }
};
