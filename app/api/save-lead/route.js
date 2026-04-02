import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
function getCurrentDateTime() {
  const pad = (n) => n < 10 ? '0' + n : n;
  const d = new Date();
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
}


export async function getPageIdBySlug(slug) {
  let type = '';
  let id = 0;
  // Create a new MySQL connection for this function
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'admin',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'madtrek',
  });

  // WooCommerce default pages
  const wcPages = {
    shop: 'woocommerce_shop_page_id',
    cart: 'woocommerce_cart_page_id',
    checkout: 'woocommerce_checkout_page_id',
    'my-account': 'woocommerce_myaccount_page_id',
    homepage: 'page_on_front'
  };

  // 1️⃣ Check if it matches WooCommerce default pages (wp_options)
  if (wcPages[slug]) {
    const [rows] = await connection.query(
      'SELECT option_value FROM wp_options WHERE option_name = ? LIMIT 1',
      [wcPages[slug]]
    );
    if (rows.length) {
      type = 'page';
      id = parseInt(rows[0].option_value);
      await connection.end();
      return { id, type };
    }
  }

  // 2️⃣ Check for single post/page/product
  const postTypes = ['product', 'post', 'page'];
  for (const postType of postTypes) {
    const [rows] = await connection.query(
      'SELECT ID, post_type, post_status FROM wp_posts WHERE post_name = ? AND post_type = ? LIMIT 1',
      [slug, postType]
    );
    if (rows.length && rows[0].post_status === 'publish') {
      type = rows[0].post_type;
      id = rows[0].ID;
      await connection.end();
      return { id, type };
    }
  }

  // 3️⃣ Check for taxonomy term (categories, tags, etc.)
  const [taxonomies] = await connection.query('SELECT DISTINCT taxonomy FROM wp_term_taxonomy');
  const taxonomyNames = ['product_cat', 'product_tag', ...taxonomies.map(t => t.taxonomy)];

  for (const taxonomy of taxonomyNames) {
    const [term] = await connection.query(
      `SELECT t.term_id FROM wp_terms t 
       JOIN wp_term_taxonomy tt ON t.term_id = tt.term_id 
       WHERE t.slug = ? AND tt.taxonomy = ? LIMIT 1`,
      [slug, taxonomy]
    );
    if (term.length) {
      type = 'taxonomy';
      id = term[0].term_id;
      await connection.end();
      return { id, type };
    }
  }

  await connection.end();
  // 4️⃣ Default
  return { id: 0, type: 'unknown' };
}

export async function POST(request) {
  try {
    const data = await request.json();
    // Destructure and sanitize input
    const {
      name = '',
      country_code = '',
      phone = '',
      email = '',
      no_of_people = '',
      trek_date = '', 
      message = '',
      source = '',
      slug = '',
    } = data;
    // Get type and type_id from slug
    let type = 'page';
    let type_id = 999;
    if (slug) {
      try {
        const pageInfo = await getPageIdBySlug(slug);
        if (pageInfo && pageInfo.id) {
          type = pageInfo.type || 'page';
          type_id = pageInfo.id;
        }
      } catch (e) {
        console.warn('Failed to resolve type_id from slug:', slug, e);
      }
    }
    const bot = null;
    const created_at = getCurrentDateTime();

    // Connect to DB
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER ,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME ,
    });

    // Insert query
    const [result] = await connection.execute(
      `INSERT INTO wp_mt_leads (name, country_code, phone, email, no_of_people, trek_date, message, type, type_id, bot, source, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, country_code, phone, email, no_of_people, trek_date, message, type, type_id, bot, source, created_at]
    );
    await connection.end();
    return NextResponse.json({ success: true, id: result.insertId });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

