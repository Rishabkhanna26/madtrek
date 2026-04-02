import mysql from 'mysql2/promise';

let pool;
if (!global.pool) {
  global.pool = mysql.createPool({
     host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'admin',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'madtrek',
    waitForConnections: true,
  });
}
pool = global.pool;

export async function GET(req) {
  try {
    const url = new URL(req.url);
    const email = url.searchParams.get('email');
    const razorpay = url.searchParams.get('razorpay_payment_id') || url.searchParams.get('razorpay_order_id');

    const conn = await pool.getConnection();
    try {
      let postId = null;
      if (razorpay) {
        const [rows] = await conn.query(
          `SELECT post_id FROM wp_postmeta WHERE meta_key IN ('razorpay_payment_id','razorpay_order_id','_order_key') AND meta_value = ? LIMIT 1`,
          [razorpay]
        );
        if (rows.length) postId = rows[0].post_id;
      }

      if (!postId && email) {
        const [rows] = await conn.query(
          `SELECT p.ID FROM wp_posts p JOIN wp_postmeta pm ON pm.post_id = p.ID WHERE pm.meta_key = '_billing_email' AND pm.meta_value = ? AND p.post_type = 'shop_order' ORDER BY p.post_date DESC LIMIT 1`,
          [email]
        );
        if (rows.length) postId = rows[0].ID;
      }

      if (!postId) return new Response(JSON.stringify({ success: false, error: 'not found' }), { status: 404 });
      return new Response(JSON.stringify({ success: true, orderId: postId }), { status: 200 });
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error('find-order error', err);
    return new Response(JSON.stringify({ success: false, error: String(err) }), { status: 500 });
  }
}
