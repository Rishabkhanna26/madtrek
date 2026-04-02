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
    const razorpayId = url.searchParams.get('razorpay_payment_id') || url.searchParams.get('razorpay_order_id');

    const conn = await pool.getConnection();
    try {
      let postId = null;

      if (razorpayId) {
        const [rows] = await conn.query(
          `SELECT post_id FROM wp_postmeta WHERE meta_key IN ('razorpay_payment_id','razorpay_order_id','_order_key') AND meta_value = ? LIMIT 1`,
          [razorpayId]
        );
        if (rows.length) postId = rows[0].post_id;
      }

      if (!postId && email) {
        const [rows] = await conn.query(
          `
          SELECT p.ID FROM wp_posts p
          JOIN wp_postmeta pm ON pm.post_id = p.ID AND pm.meta_key = '_billing_email' AND pm.meta_value = ?
          WHERE p.post_type = 'shop_order'
          ORDER BY p.post_date DESC
          LIMIT 1
        `,
          [email]
        );
        if (rows.length) postId = rows[0].ID;
      }

      if (!postId) {
        return new Response(JSON.stringify({ success: false, error: 'Order not found' }), { status: 404 });
      }

      const [metaRows] = await conn.query(`SELECT meta_key, meta_value FROM wp_postmeta WHERE post_id = ?`, [postId]);
      const meta = {};
      metaRows.forEach(r => { meta[r.meta_key] = r.meta_value; });

      const [postRows] = await conn.query(`SELECT ID, post_date, post_status, post_title FROM wp_posts WHERE ID = ?`, [postId]);
      const post = postRows[0] || null;

      return new Response(JSON.stringify({ success: true, order: { id: postId, post, meta } }), { status: 200 });
    } finally {
      conn.release();
    }
  } catch (err) {
    console.error('get-order error', err);
    return new Response(JSON.stringify({ success: false, error: String(err) }), { status: 500 });
  }
}
