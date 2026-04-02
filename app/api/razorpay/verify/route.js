import crypto from "crypto";
import mysql from "mysql2/promise";

const WP_PREFIX = "wp_";

// -----------------------------
// Helper: Update or insert post meta
// -----------------------------
async function upsertPostMeta(conn, postId, metaKey, metaValue) {
  const [rows] = await conn.execute(
    `SELECT meta_id 
     FROM ${WP_PREFIX}postmeta 
     WHERE post_id = ? AND meta_key = ? 
     LIMIT 1`,
    [postId, metaKey]
  );

  if (rows.length > 0) {
    await conn.execute(
      `UPDATE ${WP_PREFIX}postmeta 
       SET meta_value = ? 
       WHERE meta_id = ?`,
      [String(metaValue), rows[0].meta_id]
    );
  } else {
    await conn.execute(
      `INSERT INTO ${WP_PREFIX}postmeta (post_id, meta_key, meta_value) 
       VALUES (?, ?, ?)`,
      [postId, metaKey, String(metaValue)]
    );
  }
}

// -----------------------------
// Helper: Update or insert order item meta
// -----------------------------
async function upsertItemMeta(conn, orderItemId, metaKey, metaValue) {
  const [rows] = await conn.execute(
    `SELECT meta_id 
     FROM ${WP_PREFIX}woocommerce_order_itemmeta 
     WHERE order_item_id = ? AND meta_key = ? 
     LIMIT 1`,
    [orderItemId, metaKey]
  );

  if (rows.length > 0) {
    await conn.execute(
      `UPDATE ${WP_PREFIX}woocommerce_order_itemmeta 
       SET meta_value = ? 
       WHERE meta_id = ?`,
      [String(metaValue), rows[0].meta_id]
    );
  } else {
    await conn.execute(
      `INSERT INTO ${WP_PREFIX}woocommerce_order_itemmeta 
       (order_item_id, meta_key, meta_value) 
       VALUES (?, ?, ?)`,
      [orderItemId, metaKey, String(metaValue)]
    );
  }
}

export async function POST(req) {
  let conn;

  try {
    const body = await req.json();

    const {
      orderId,
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      amount, // amount customer paid NOW (includes GST)
    } = body;

    if (
      !orderId ||
      !razorpay_payment_id ||
      !razorpay_order_id ||
      !razorpay_signature
    ) {
      return Response.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // -----------------------------
    //  VERIFY SIGNATURE
    // -----------------------------
    const signatureBody = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(signatureBody)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return Response.json(
        { success: false, message: "Signature mismatch" },
        { status: 400 }
      );
    }

    // -----------------------------
    //  CONNECT TO DATABASE
    // -----------------------------
    conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    await conn.beginTransaction();

    // -----------------------------
    //  FETCH EXISTING ORDER META
    // -----------------------------
    const [metaRows] = await conn.execute(
      `SELECT meta_key, meta_value 
       FROM ${WP_PREFIX}postmeta 
       WHERE post_id = ?`,
      [orderId]
    );

    const meta = {};
    metaRows.forEach((item) => {
      meta[item.meta_key] = item.meta_value;
    });

    // Existing values
    const advance = Number(meta["_first_payment_amount"] || 0);
    const depositPrice = Number(meta["_deposit_price"] || advance);
    const remaining = Number(meta["_future_payment"] || 0);
    const previousGST = Number(meta["_order_tax"] || 0);

    // GST calculations
    const advanceGST = advance * 0.05;
    const secondGST = remaining * 0.05;

    const totalGST = advanceGST + secondGST; // = correct GST (125 for your example)

    const updatedGST = previousGST + secondGST;

    const finalPaidAmount = advance + remaining + totalGST;

    // -----------------------------
    //  UPDATE ORDER STATUS
    // -----------------------------
    await conn.execute(
      `UPDATE ${WP_PREFIX}posts 
       SET post_status = ? 
       WHERE ID = ?`,
      ["wc-processing", orderId]
    );

    // -----------------------------
    //  UPDATE ORDER META (postmeta)
    // -----------------------------
    await upsertPostMeta(conn, orderId, "second_payment_paid", 1);
    await upsertPostMeta(conn, orderId, "_future_payment", 0);
    await upsertPostMeta(conn, orderId, "_final_paid_amount", finalPaidAmount);
    await upsertPostMeta(conn, orderId, "_payment_status", "paid");

    // Payment details
    await upsertPostMeta(conn, orderId, "_payment_method", "razorpay");
    await upsertPostMeta(conn, orderId, "_payment_method_title", "Razorpay");
    await upsertPostMeta(
      conn,
      orderId,
      "_razorpay_payment_id",
      razorpay_payment_id
    );

    // Update GST
    await upsertPostMeta(conn, orderId, "_order_tax", updatedGST);

    // -----------------------------
    //  UPDATE ORDER ITEM META
    // -----------------------------

    // Get the line item
    const [orderItemRows] = await conn.execute(
      `SELECT order_item_id 
       FROM ${WP_PREFIX}woocommerce_order_items 
       WHERE order_id = ? AND order_item_type = 'line_item' 
       LIMIT 1`,
      [orderId]
    );

    if (!orderItemRows.length) {
      throw new Error("Order item not found.");
    }

    const orderItemId = orderItemRows[0].order_item_id;

    // Base price (no GST)
    const fullBaseAmount = advance + remaining; // 2500

    // Total GST correctly
    const totalTax = totalGST; // 125

    // Final user-paid total (2625)
    const finalTotalAmount = fullBaseAmount + totalTax;

    // Update Woo fields
    await upsertItemMeta(conn, orderItemId, "_line_subtotal", fullBaseAmount);
    await upsertItemMeta(conn, orderItemId, "_line_total", fullBaseAmount);

    // Custom fields
    await upsertItemMeta(conn, orderItemId, "Total Amount", finalTotalAmount);
    await upsertItemMeta(conn, orderItemId, "Remaining Payment", 0);

    // Taxes
    await upsertItemMeta(conn, orderItemId, "_line_subtotal_tax", totalTax);
    await upsertItemMeta(conn, orderItemId, "_line_tax", totalTax);

    // -----------------------------
    //  ORDER NOTE
    // -----------------------------
    const now = new Date().toISOString().slice(0, 19).replace("T", " ");
    const note = `Second Payment received via Razorpay.
Payment ID: ${razorpay_payment_id}
Advance: ₹${advance} (+₹${advanceGST} GST)
Remaining: ₹${remaining} (+₹${secondGST} GST)
Total GST: ₹${totalTax}
Final Paid Total: ₹${finalTotalAmount}`;

    await conn.execute(
      `INSERT INTO ${WP_PREFIX}comments 
       (comment_post_ID, comment_author, comment_content, comment_type, user_id, comment_date, comment_date_gmt)
       VALUES (?, 'System', ?, 'order_note', 0, ?, ?)`,
      [orderId, note, now, now]
    );

    // -----------------------------
    //  COMMIT
    // -----------------------------
    await conn.commit();

    return Response.json({ success: true });
  } catch (error) {
    if (conn) await conn.rollback();
    console.error("Razorpay verify error:", error);
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  } finally {
    if (conn) await conn.end();
  }
}
