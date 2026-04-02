import mysql from "mysql2/promise";

let pool;
if (!global.pool) {
  global.pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "admin",
    password: process.env.DB_PASSWORD || "root",
    database: process.env.DB_NAME || "madtrek",
    waitForConnections: true,
  });
}
pool = global.pool;

export async function createWooOrder(orderData) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const postTitle =
      orderData.postTitle || `Order – ${new Date().toLocaleString()}`;
    const postStatus =
      orderData.paymentType === "advance" ||
      (orderData.paidAmount != null &&
        Number(orderData.paidAmount) < Number(orderData.totalAmount || 0))
        ? "wc-partial-paid"
        : "wc-processing";

    let guidValue = orderData.guid || "";
    if (
      (!guidValue || String(guidValue).trim() === "") &&
      Array.isArray(orderData.items) &&
      orderData.items.length > 0
    ) {
      const firstProd = orderData.items.find((it) => it && it.productId);
      if (firstProd && firstProd.productId) {
        try {
          const [prodRows] = await conn.query(
            'SELECT ID, guid, post_name FROM wp_posts WHERE ID = ? AND post_type = "product" LIMIT 1',
            [firstProd.productId]
          );
          const prodGuid =
            prodRows && prodRows[0] && prodRows[0].guid
              ? prodRows[0].guid
              : null;
          if (prodGuid) {
            guidValue = prodGuid;
            if (
              firstProd.customMeta &&
              typeof firstProd.customMeta === "object"
            ) {
              firstProd.customMeta._product_id = prodRows[0].ID;
            }
          }
        } catch (err) {
          console.debug("Could not fetch product details", err?.message || err);
        }
      }
    }

    const orderInsertQuery = `
      INSERT INTO wp_posts (
        post_author, post_date, post_date_gmt, post_content, post_title,
        post_excerpt, post_status, comment_status, ping_status, post_password,
        post_name, to_ping, pinged, post_modified, post_modified_gmt,
        post_content_filtered, post_parent, guid, menu_order, post_type,
        post_mime_type, comment_count
      ) VALUES (
        ?,
        NOW(), UTC_TIMESTAMP(), 
        '',
        ?,
        '', 
        ?, 
        'closed', 
        'closed', 
        '',
        '', 
        '', 
        '', 
        NOW(), 
        UTC_TIMESTAMP(),
        '', 
        0, 
        ?, 
        0, 
        'shop_order',
        '', 
        0
      )
    `;
    const [postRes] = await conn.query(orderInsertQuery, [
      orderData.customerId,
      postTitle,
      postStatus,
      guidValue,
    ]);
    const orderId = postRes.insertId;

    if (
      (!guidValue || String(guidValue).trim() === "") &&
      Array.isArray(orderData.items) &&
      orderData.items.length > 0
    ) {
      const firstProd = orderData.items.find((it) => it && it.productId);
      if (firstProd && firstProd.productId) {
        try {
          const [prodRows] = await conn.query(
            "SELECT guid FROM wp_posts WHERE ID = ? LIMIT 1",
            [firstProd.productId]
          );
          const prodGuid =
            prodRows && prodRows[0] && prodRows[0].guid
              ? prodRows[0].guid
              : null;
          if (prodGuid) {
            await conn.query("UPDATE wp_posts SET guid = ? WHERE ID = ?", [
              prodGuid,
              orderId,
            ]);
          }
        } catch (err) {
          console.debug(
            "Could not fetch product guid for order guid update",
            err?.message || err
          );
        }
      }
    }

    const metaEntries = [
      ["_customer_user", orderData.customerId || 0],
      ["_order_currency", orderData.currency || "INR"],
      ["_order_total", orderData.totalAmount || 0],
      ["_order_tax", orderData.taxAmount || 0],
      // store selected package id at order-level if present
      ...(orderData.selectedPackageId ? [["_selected_package_id", orderData.selectedPackageId]] : []),
      ["_billing_first_name", orderData.billingFirstName || ""],
      ["_billing_last_name", orderData.billingLastName || ""],
      ["_billing_address_1", orderData.billingAddress1 || ""],
      ["_billing_city", orderData.billingCity || ""],
      ["_billing_postcode", orderData.billingPostcode || ""],
      ["_billing_country", orderData.billingCountry || "IN"],
      ["_billing_email", orderData.billingEmail || ""],
      ["_billing_phone", orderData.billingPhone || ""],
      ["_payment_method", orderData.paymentMethod || "cod"],
      ["_payment_method_title", orderData.paymentMethodTitle || "Cash on Delivery"],
      ["_razorpay_payment_id", orderData.transactionId || ""],
      ["_transaction_id", orderData.transactionId || ""],
      ["_payment_type", orderData.paymentType === "advance" ? "deposit" : "full"],
      ["first_payment_paid", orderData.paymentType === "advance" ? 1 : 0],
      ["second_payment_paid", orderData.paymentType === "full" ? 1 : 0],
      ["_deposit_price", orderData.paidAmount || 0],
      ["_first_payment_amount", orderData.advanceAmount || 0],
      [
        "_future_payment",
        orderData.paymentType === "advance"
          ? Math.max(
              0,
              (orderData.totalAmount || 0) -
                (orderData.paidAmount || 0) +
                (orderData.taxAmount || 0)
            )
          : 0,
      ],
    ];

    if (
      orderData &&
      orderData.customMeta &&
      typeof orderData.customMeta === "object"
    ) {
      for (const [k, v] of Object.entries(orderData.customMeta)) {
        if (!metaEntries.find(([existingKey]) => existingKey === k)) {
          metaEntries.push([k, v == null ? "" : v]);
        }
      }
    }

    const metaInsertQuery = `
      INSERT INTO wp_postmeta (post_id, meta_key, meta_value)
      VALUES ?
    `;
    await conn.query(metaInsertQuery, [
      metaEntries.map(([key, val]) => [orderId, key, val]),
    ]);

    const itemInsertQuery = `
      INSERT INTO wp_woocommerce_order_items (order_item_name, order_item_type, order_id)
      VALUES (?, 'line_item', ?)
    `;

    for (const item of orderData.items || []) {
      const [itemRes] = await conn.query(itemInsertQuery, [item.name, orderId]);
      const orderItemId = itemRes.insertId;

      const itemMetaEntries = [
        ["_product_id", item.productId],
        ["_variation_id", item.variationId || 0],
        ["_qty", item.qty],
        ["_line_subtotal", item.subtotal],
        ["_line_total", item.total],
        ["Total Amount", item.total],
        [
          "Remaining Payment",
          orderData.paymentType === "advance"
            ? Math.max(
                0,
                (orderData.totalAmount || 0) -
                  (orderData.paidAmount || 0) +
                  (orderData.taxAmount || 0)
              )
            : 0,
        ],
        ["Advance Payment", item.subtotal],
        [
          "Payment Type",
          orderData.paymentType === "advance" ? "Deposit" : "Full",
        ],
        ["Booking Date", item.bookingDate || ""],
      ];

      // If this item represents a selected package, save package name and price
      if (item.package && String(item.package).trim() !== "") {
        itemMetaEntries.push(["Package", item.package]);
        itemMetaEntries.push(["Package Price", item.packagePrice ?? item.total]);
      }

      const itemMetaInsertQuery = `
        INSERT INTO wp_woocommerce_order_itemmeta (order_item_id, meta_key, meta_value)
        VALUES ?
      `;
      await conn.query(itemMetaInsertQuery, [
        itemMetaEntries.map(([k, v]) => [orderItemId, k, v]),
      ]);

      if (item.customMeta && typeof item.customMeta === "object") {
        const extraItemMeta = [];
        for (const [metaKey, metaVal] of Object.entries(item.customMeta)) {
          if (!itemMetaEntries.find(([k]) => k === metaKey)) {
            extraItemMeta.push([orderItemId, metaKey, metaVal ?? ""]);
          }
        }
        if (extraItemMeta.length > 0) {
          await conn.query(itemMetaInsertQuery, [extraItemMeta]);
        }
      }
    }

    const taxTotal = Number(orderData.taxAmount || 0);
    if (taxTotal > 0) {
      const taxName =
        orderData.taxLabel || `${orderData.taxRatePercent || 5}% GST`;
      const taxInsertQuery = `
        INSERT INTO wp_woocommerce_order_items (order_item_name, order_item_type, order_id)
        VALUES (?, 'tax', ?)
      `;
      const [taxRes] = await conn.query(taxInsertQuery, [taxName, orderId]);
      const taxItemId = taxRes.insertId;

      const taxMetaEntries = [
        ["label", taxName],
        ["rate_id", orderData.taxRateId ?? 0],
        ["compound", orderData.taxCompound ? "1" : "0"],
        ["tax_amount", taxTotal],
        ["shipping_tax_amount", 0],
      ];
      const taxItemMetaInsertQuery = `
        INSERT INTO wp_woocommerce_order_itemmeta (order_item_id, meta_key, meta_value)
        VALUES ?
      `;
      await conn.query(taxItemMetaInsertQuery, [
        taxMetaEntries.map(([k, v]) => [taxItemId, k, v]),
      ]);
    }

    let txnInsertId = null;
    try {
      const txId = orderData.transactionId || "";
      if (txId && String(txId).trim() !== "") {
        const txnInsertQuery = `
          INSERT INTO wp_tour_transactions 
            (order_id, transaction_id, payment_method, created_at)
          VALUES (?, ?, ?, NOW())
        `;
        const [txnRes] = await conn.query(txnInsertQuery, [
          orderId,
          txId,
          orderData.paymentMethod || "razorpay",
        ]);
        txnInsertId = txnRes && (txnRes.insertId || txnRes.insert_id || null);
      } else {
        console.log(
          "Skipping tour transaction insert — no transactionId present",
          { orderId }
        );
      }
    } catch (err) {
      console.error(
        "Failed to insert tour transaction",
        err?.message || err
      );
    }

    await conn.commit();
    return { success: true, orderId, txnInsertId };
  } catch (err) {
    await conn.rollback();
    console.error("Order creation error", err);
    return { success: false, error: String(err) };
  } finally {
    conn.release();
  }
}

export async function POST(req) {
  try {
    const body = await req.json();

    let userId = 1;
    if (body.user_id) {
      userId = Number(body.user_id) || 1;
    } else {
      try {
        const cookieHeader = req.headers.get("cookie") || "";
        const match = cookieHeader.match(/user_id=([^;]+)/);
        if (match && match[1]) {
          userId = Number(match[1]) || 1;
        }
      } catch {
        userId = 1;
      }
    }

    const billingFirstName =
      body.billingFirstName ||
      (body.name ? body.name.split(" ")[0] : "") ||
      "";
    const billingLastName =
      body.billingLastName ||
      (body.name ? body.name.split(" ").slice(1).join(" ") : "") ||
      "";

    const orderData = {
      customerId: userId,
      currency: body.currency || "INR",
      totalAmount: Number(
        body.totalAmount ?? body.orderTotal ?? body.finalAmount ?? 0
      ),
      taxAmount: Number(body.gst ?? 0),
      // selected package id (optional)
      selectedPackageId: body.packageId ?? body.package_id ?? body.packageId ?? null,
      billingFirstName,
      billingLastName,
      billingAddress1: body.billingAddress1 || body.address || "",
      billingCity: body.billingCity || "",
      billingPostcode: body.billingPostcode || "",
      billingCountry: body.billingCountry || "IN",
      billingEmail: body.billingEmail || body.email || "",
      billingPhone: body.billingPhone || body.phone || "",
      paymentMethod: body.paymentMethod || "razorpay",
      paymentMethodTitle: body.paymentMethodTitle || "Razorpay",
      paymentType: body.paymentType || "full",
      paidAmount: Number(body.paidAmount ?? body.amount ?? 0),
      advanceAmount: Number(body.advanceAmount ?? 0),
      transactionId:
        body.transactionId ||
        body.razorpay_payment_id ||
        body.paymentId ||
        body.payment_id ||
        body.razorpay_payment ||
        "",
      items: [],
    };

    if (Array.isArray(body.items) && body.items.length > 0) {
      orderData.items = body.items.map((it) => ({
        name: it.name || it.trekName || "Trek",
        productId: it.productId || it.trekId || null,
        variationId: it.variationId || 0,
        qty: Number(it.qty || it.quantity || it.adults || 1),
        subtotal: Number(it.subtotal ?? it.total ?? 0),
        total: Number(it.total ?? it.subtotal ?? 0),
        bookingDate: it.bookingDate || it.date || "",
        // carry package information if present on the item
        package: it.package || it.packageName || it.package_name || (it.customMeta && it.customMeta.package) || "",
        packagePrice: Number(
          it.packagePrice ?? it.package_price ?? it.price ?? it.total ?? 0
        ),
  packageId: (it.packageId ?? it.package_id ?? it.package) || null,
        customMeta: it.customMeta || it.meta || {},
      }));
    } else {
      const subtotal = Number(
        body.paymentType === "advance"
          ? body.advanceAmount ?? 0
          : body.finalAmount ?? body.totalAmount ?? 0
      );
      orderData.items.push({
        name: body.trekName || "Trek",
        productId: body.trekId ?? body.productId ?? null,
        variationId: 0,
        qty: Number(body.adults ?? body.quantity ?? 1),
        subtotal,
        total: subtotal,
        bookingDate: body.bookingDate || body.date || "",
        // accept package info from top-level body for single-item flows
        package: body.package || body.packageName || body.package_name || "",
        packagePrice: Number(body.packagePrice ?? body.package_price ?? subtotal),
        packageId: body.packageId ?? body.package_id ?? null,
        customMeta: body.itemMeta || body.item_meta || {},
      });
    }

    // If no selectedPackageId was provided at the top-level, try to inherit from the first item
    if (!orderData.selectedPackageId && Array.isArray(orderData.items) && orderData.items.length > 0) {
      orderData.selectedPackageId = orderData.items[0].packageId || null;
    }

    const whitelist = [
      "first_payment_paid",
      "second_payment_paid",
      "_first_payment_amount",
      "_payment_type",
      "_order_key",
      "_billing_address_index",
      "_billing_first_name",
      "_billing_last_name",
      "_billing_email",
      "_billing_phone",
      "_order_total",
      "_order_tax",
      "_payment_option",
      "_order_currency",
      "_order_shipping",
      "_order_shipping_tax",
      "_cart_hash",
      "_cart_discount",
      "_payment_method_title",
      "_wc_order_attribution_session_entry",
      "_wc_order_attribution_source_type",
      "_wc_order_attribution_session_start_time",
      "_wc_order_attribution_utm_source",
      "_wc_order_attribution_device_type",
      "_ga_tracked",
      "_recorded_sales",
      "_recorded_coupon_usage_counts",
      "_download_permissions_granted",
      "_prices_include_tax",
    ];

    orderData.customMeta = orderData.customMeta || {};

    for (const key of whitelist) {
      if (body[key] !== undefined) orderData.customMeta[key] = body[key];
    }

    for (const [k, v] of Object.entries(body)) {
      if (k.startsWith("_") && orderData.customMeta[k] === undefined) {
        orderData.customMeta[k] = v;
      }
    }

    if (body.postMeta && typeof body.postMeta === "object") {
      for (const [k, v] of Object.entries(body.postMeta)) {
        if (orderData.customMeta[k] === undefined) {
          orderData.customMeta[k] = v;
        }
      }
    }

    const res = await createWooOrder(orderData);
    if (res?.success) {
      return new Response(
        JSON.stringify({
          success: true,
          orderId: res.orderId,
          txnInsertId: res.txnInsertId,
        }),
        { status: 200 }
      );
    }

    console.error("createWooOrder failed:", res);
    return new Response(
      JSON.stringify({
        success: false,
        error: res.error || "order creation failed",
      }),
      { status: 500 }
    );
  } catch (err) {
    console.error("save-payment POST error", err?.message || err);
    return new Response(
      JSON.stringify({
        success: false,
        error: err?.message || String(err),
      }),
      { status: 500 }
    );
  }
}
