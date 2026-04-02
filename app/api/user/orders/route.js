import mysql from 'mysql2/promise';
import { NextResponse } from 'next/server';

const pool = mysql.createPool({
    host: process.env.DB_HOST ,
    user: process.env.DB_USER ,
    password: process.env.DB_PASSWORD ,
    database: process.env.DB_NAME,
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
        return NextResponse.json({ error: 'User not logged in' }, { status: 401 });
    }

    try {
        const prefix = process.env.WP_TABLE_PREFIX || 'wp_';
        const conn = await pool.getConnection();

        const [orders] = await conn.query(
            `SELECT ID as id, post_date as date, post_status as status, post_title as title 
             FROM \`${prefix}posts\` 
             WHERE post_type = 'shop_order' AND post_author = ? AND post_status != 'trash'
             ORDER BY post_date DESC`,
            [userId]
        );

        for (const order of orders) {

            // Fetch order items with product IDs and qty
            const [items] = await conn.query(
                `SELECT 
                        oi.order_item_id,
                        im_product.meta_value AS product_id,
                        im_qty.meta_value AS qty
                FROM \`${prefix}woocommerce_order_items\` oi
                LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_product 
                        ON oi.order_item_id = im_product.order_item_id 
                        AND im_product.meta_key = '_product_id'
                LEFT JOIN \`${prefix}woocommerce_order_itemmeta\` im_qty 
                        ON oi.order_item_id = im_qty.order_item_id 
                        AND im_qty.meta_key = '_qty'
                WHERE oi.order_id = ?`,
                                [order.id]
            );

            let total = 0;

            // Check if a package was selected for this order (stored in postmeta as _selected_package_id)
            const [selPkgRows] = await conn.query(
                `SELECT meta_value FROM \`${prefix}postmeta\` WHERE post_id = ? AND meta_key = '_selected_package_id' LIMIT 1`,
                [order.id]
            );
            const selectedPackageId = selPkgRows?.[0]?.meta_value ? Number(selPkgRows[0].meta_value) : 0;

            // Compute total quantity across items
            const totalQty = items.reduce((sum, it) => sum + (parseInt(it.qty || 0, 10) || 0), 0);

            if (selectedPackageId && totalQty > 0) {
                // If a package was selected, read its price from wp_tour_packages.price
                const [pkgRows] = await conn.query(
                    `SELECT price FROM \`${prefix}tour_packages\` WHERE ID = ? LIMIT 1`,
                    [selectedPackageId]
                );
                const pkgPrice = parseFloat(pkgRows?.[0]?.price || 0);
                total = pkgPrice * totalQty;
            } else {
                for (const item of items) {
                    if (!item.product_id || !item.qty) continue;

                    // Fetch product price from postmeta
                    const [priceRows] = await conn.query(
                        `SELECT meta_value FROM \`${prefix}postmeta\` 
           WHERE post_id = ? AND meta_key = '_price' LIMIT 1`,
                        [item.product_id]
                    );

                    const price = parseFloat(priceRows?.[0]?.meta_value || 0);
                    const qty = parseInt(item.qty, 10);

                    total += price * qty;
                }
            }

            order.total = total.toFixed(2);

            // Also set total items count
            order.items = items.reduce((sum, item) => sum + parseInt(item.qty || 0), 0);
            // Format date + status
            order.date = new Date(order.date).toLocaleDateString();
            order.status = order.status.replace('wc-', '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

        }

        conn.release();
        return NextResponse.json({ orders });

    } catch (err) {
        console.error('Order fetch error:', err);
        return NextResponse.json({ error: 'Database error', details: err.message }, { status: 500 });
    }
}