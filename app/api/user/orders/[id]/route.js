import mysql from 'mysql2/promise';
import { NextResponse } from 'next/server';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'madtrek',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export async function GET(request) {
  let userId = null;
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(/user_id=([^;]+)/);

  if (match && match[1]) userId = match[1];

  if (!userId) {
    return NextResponse.json({ error: "User not logged in" }, { status: 401 });
  }

  try {
  const orderId = request.nextUrl.pathname.split("/").pop();
    const prefix = process.env.WP_TABLE_PREFIX || 'wp_';
    const conn = await pool.getConnection();

    // ===============================
    // GET MAIN ORDER DETAILS + POSTMETA
    // ===============================
    const [orders] = await conn.query(
      `SELECT p.*, 
        pm_total.meta_value           AS order_total,
        pm_tax.meta_value             AS tax_amount,
        pm_billing_first.meta_value   AS billing_first_name,
        pm_billing_last.meta_value    AS billing_last_name,
        pm_billing_email.meta_value   AS billing_email,
        pm_billing_phone.meta_value   AS billing_phone,
        pm_billing_address.meta_value AS billing_address,
        pm_payment_method.meta_value  AS payment_method,

        -- Custom Meta
        pm_payment_type.meta_value    AS payment_type,
        pm_deposit_price.meta_value   AS deposit_price,
        pm_future_payment.meta_value  AS future_payment,
        pm_second_paid.meta_value     AS second_payment_paid,
        pm_final_paid.meta_value      AS final_paid_amount,
        pm_status.meta_value          AS payment_status,
        pm_remaining.meta_value       AS remaining_payment_db

      FROM \`${prefix}posts\` p

      LEFT JOIN \`${prefix}postmeta\` pm_total ON p.ID = pm_total.post_id AND pm_total.meta_key = '_order_total'
      LEFT JOIN \`${prefix}postmeta\` pm_tax ON p.ID = pm_tax.post_id AND pm_tax.meta_key = '_order_tax'
      LEFT JOIN \`${prefix}postmeta\` pm_billing_first ON p.ID = pm_billing_first.post_id AND pm_billing_first.meta_key = '_billing_first_name'
      LEFT JOIN \`${prefix}postmeta\` pm_billing_last ON p.ID = pm_billing_last.post_id AND pm_billing_last.meta_key = '_billing_last_name'
      LEFT JOIN \`${prefix}postmeta\` pm_billing_email ON p.ID = pm_billing_email.post_id AND pm_billing_email.meta_key = '_billing_email'
      LEFT JOIN \`${prefix}postmeta\` pm_billing_phone ON p.ID = pm_billing_phone.post_id AND pm_billing_phone.meta_key = '_billing_phone'
      LEFT JOIN \`${prefix}postmeta\` pm_billing_address ON p.ID = pm_billing_address.post_id AND pm_billing_address.meta_key = '_billing_address_1'
      LEFT JOIN \`${prefix}postmeta\` pm_payment_method ON p.ID = pm_payment_method.post_id AND pm_payment_method.meta_key = '_payment_method'

      -- CUSTOM META JOIN
      LEFT JOIN \`${prefix}postmeta\` pm_payment_type ON p.ID = pm_payment_type.post_id AND pm_payment_type.meta_key = '_payment_type'
      LEFT JOIN \`${prefix}postmeta\` pm_deposit_price ON p.ID = pm_deposit_price.post_id AND pm_deposit_price.meta_key = '_deposit_price'
      LEFT JOIN \`${prefix}postmeta\` pm_future_payment ON p.ID = pm_future_payment.post_id AND pm_future_payment.meta_key = '_future_payment'
      LEFT JOIN \`${prefix}postmeta\` pm_second_paid ON p.ID = pm_second_paid.post_id AND pm_second_paid.meta_key = 'second_payment_paid'
      LEFT JOIN \`${prefix}postmeta\` pm_final_paid ON p.ID = pm_final_paid.post_id AND pm_final_paid.meta_key = '_final_paid_amount'
      LEFT JOIN \`${prefix}postmeta\` pm_status ON p.ID = pm_status.post_id AND pm_status.meta_key = '_payment_status'
      LEFT JOIN \`${prefix}postmeta\` pm_remaining ON p.ID = pm_remaining.post_id AND pm_remaining.meta_key = '_remaining_payment'

      WHERE p.ID = ? AND p.post_author = ? AND p.post_type = 'shop_order'
      LIMIT 1`,
      [orderId, userId]
    );

    if (!orders.length) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const order = orders[0];

    // ===============================
    // FETCH ORDER ITEMS
    // ===============================
    const [items] = await conn.query(
      `SELECT 
        oi.order_item_name as name,
        im_qty.meta_value as qty,
        im_total.meta_value as total,
        im_subtotal.meta_value as subtotal,
        im_booking_date.meta_value as bookingDate,
        im_payment_type.meta_value as paymentType,
        im_advance.meta_value as advancePayment,
        im_remaining.meta_value as remainingPayment,
        im_package.meta_value as package,
        im_second_paid.meta_value as secondPaymentPaid

      FROM \`${prefix}woocommerce_order_items\` oi

      LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_qty ON oi.order_item_id = im_qty.order_item_id AND im_qty.meta_key = '_qty'
      LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_total ON oi.order_item_id = im_total.order_item_id AND im_total.meta_key = '_line_total'
      LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_subtotal ON oi.order_item_id = im_subtotal.order_item_id AND im_subtotal.meta_key = '_line_subtotal'
      LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_booking_date ON oi.order_item_id = im_booking_date.order_item_id AND im_booking_date.meta_key = 'Booking Date'
      LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_payment_type ON oi.order_item_id = im_payment_type.order_item_id AND im_payment_type.meta_key = 'Payment Type'
      LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_advance ON oi.order_item_id = im_advance.order_item_id AND im_advance.meta_key = 'Advance Payment'
      LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_remaining ON oi.order_item_id = im_remaining.order_item_id AND im_remaining.meta_key = 'Remaining Payment'
      LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_package ON oi.order_item_id = im_package.order_item_id AND im_package.meta_key = 'Package'
      LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_second_paid ON oi.order_item_id = im_second_paid.order_item_id AND im_second_paid.meta_key = 'second_payment_paid'

      WHERE oi.order_id = ? AND oi.order_item_type = 'line_item'`,
      [orderId]
    );

    conn.release();

    // ===============================
    // FORMAT RESPONSE
    // ===============================

    const paymentType = order.payment_type;
    const secondPaid = Number(order.second_payment_paid || 0);

    let responseOrder = {
      id: order.ID,
      date: order.post_date,
      status: order.post_status.replace('wc-', '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      total: order.order_total,
      taxAmount: order.tax_amount,

      paymentType,
      paymentStatus: order.payment_status,

      advancePayment: order.deposit_price || 0,
      remainingPayment: order.future_payment ?? order.remaining_payment_db ?? 0,
      finalPaidAmount: order.final_paid_amount || null,
      fullyPaid: false,

      items,

      // NESTED FORMAT
      billing: {
        firstName: order.billing_first_name,
        lastName: order.billing_last_name,
        email: order.billing_email,
        phone: order.billing_phone,
        address: order.billing_address
      },

      // FLAT FORMAT (FIX FOR UI)
      billing_first_name: order.billing_first_name,
      billing_last_name: order.billing_last_name,
      billing_email: order.billing_email,
      billing_phone: order.billing_phone,
      billing_address_1: order.billing_address,

      paymentMethod: order.payment_method
    };

    // ===============================
    // PAYMENT LOGIC
    // ===============================

    if (paymentType === "deposit" && secondPaid === 1) {
      responseOrder.fullyPaid = true;
      responseOrder.remainingPayment = 0;
    }

    if (paymentType === "deposit" && secondPaid === 0) {
      responseOrder.fullyPaid = false;
      responseOrder.finalPaidAmount = order.deposit_price;
    }

    if (paymentType === "full") {
      responseOrder.fullyPaid = true;
      responseOrder.remainingPayment = 0;
      responseOrder.finalPaidAmount = order.order_total;
    }

    return NextResponse.json({ order: responseOrder });

  } catch (err) {
    console.error("Order detail fetch error:", err);
    return NextResponse.json(
      { error: "Database error", details: err.message },
      { status: 500 }
    );
  }
}
