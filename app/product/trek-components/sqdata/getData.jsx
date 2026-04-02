import mysql from 'mysql2/promise';
import { unserialize } from 'php-unserialize';

// ✅ MySQL Pool Setup
let pool;
if (!global.pool) {
  global.pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
  });
}
pool = global.pool;

// ✅ Unserialize safely
function tryUnserialize(value) {
  try {
    return (typeof value === 'string' && value.startsWith('a:'))
      ? unserialize(value)
      : value;
  } catch {
    return value;
  }
}

export async function getProductData(productIdOrName) {
  try {
    // 1. Resolve main product by ID or post_name (slug)
    let product = null;
    if (typeof productIdOrName === 'number' || String(productIdOrName).match(/^\d+$/)) {
      const [[p]] = await pool.query(
        `SELECT ID, post_name, post_title, post_content, post_excerpt
         FROM wp_posts
         WHERE ID = ? AND post_type = 'product' AND post_status = 'publish'`,
        [Number(productIdOrName)]
      );
      product = p;
    } else {
      const slug = typeof productIdOrName === 'string' ? decodeURIComponent(productIdOrName) : String(productIdOrName);
      const [[bySlug]] = await pool.query(
        `SELECT ID, post_name, post_title, post_content, post_excerpt
         FROM wp_posts
         WHERE post_name = ? AND post_type = 'product' AND post_status = 'publish' LIMIT 1`,
        [slug]
      );
      product = bySlug || null;
    }
    if (!product) return null;

    const productId = product.ID;

    // 2. Run multiple queries together
    const [
      [metaRows],
      [faqRows],
      [catRows],
      [tagRows],
      [inclusionRows]
    ] = await Promise.all([
      // fetch postmeta by post_id to ensure keys like _thumbnail_id are retrieved
      pool.query(`SELECT pm.meta_key, pm.meta_value FROM wp_postmeta pm WHERE pm.post_id = ?`, [productId]),
      pool.query(`SELECT post_title, post_content FROM wp_posts WHERE post_type = 'faqs' AND post_status = 'publish' AND post_title LIKE ?`, [`%${product.post_title}%`]),
      pool.query(`SELECT t.name FROM wp_terms t JOIN wp_term_taxonomy tt ON tt.term_id = t.term_id JOIN wp_term_relationships tr ON tr.term_taxonomy_id = tt.term_taxonomy_id WHERE tr.object_id = ? AND tt.taxonomy = 'product_cat'`, [productId]),
      pool.query(`SELECT t.name FROM wp_terms t JOIN wp_term_taxonomy tt ON tt.term_id = t.term_id JOIN wp_term_relationships tr ON tr.term_taxonomy_id = tt.term_taxonomy_id WHERE tr.object_id = ? AND tt.taxonomy = 'product_tag'`, [productId]),
      pool.query(`SELECT t.term_id, t.name, tm.meta_value AS image_id FROM wp_terms t JOIN wp_term_taxonomy tt ON tt.term_id = t.term_id AND tt.taxonomy = 'tour-inclusion-icons' JOIN wp_term_relationships tr ON tr.term_taxonomy_id = tt.term_taxonomy_id AND tr.object_id = ? LEFT JOIN wp_termmeta tm ON tm.term_id = t.term_id AND tm.meta_key = 'tour_taxonomy_image_id'`, [productId])
    ]);

    // 3. Convert meta to object
    const meta = {};
    for (const row of metaRows) {
      meta[row.meta_key] = tryUnserialize(row.meta_value);
    }

    // 4. Collect all image IDs
    const imageIds = [
      meta._thumbnail_id,
      ...(meta._product_image_gallery?.split(',').map(id => parseInt(id.trim())) || []),
      ...(inclusionRows.map(i => parseInt(i.image_id)).filter(Boolean)),
      meta._tour_highlights?.image_id,
      meta._tour_quick_facts?.image_id
    ].filter(Boolean);

    // 5. Fetch all images in one query
    const [imageRows] = imageIds.length
      ? await pool.query(`SELECT ID, guid FROM wp_posts WHERE ID IN (?)`, [imageIds])
      : [[]];
    const imageMap = Object.fromEntries(imageRows.map(img => [img.ID, img.guid]));

    // 6. Prepare all structured data
    return {
      id: product.ID,
      name: product.post_title,
      post_name: product.post_name || null,
      price: meta._price || null,
      advance: meta._tour_partial_payment_amount || null,
      description: product.post_content,
      short_description: product.post_excerpt,
      sku: meta._sku || null,
      type: meta._product_type || 'simple',
      banner_image: imageMap[meta._thumbnail_id] || null,
      raw_gallery_images: (meta._product_image_gallery || '')
        .split(',')
        .map(id => imageMap[parseInt(id)]).filter(Boolean),
      faqs: faqRows.map(row => ({ question: row.post_title, answer: row.post_content })),
      categories: catRows.map(c => c.name),
      tags: tagRows.map(t => t.name),
      trek_inclusions: inclusionRows.map(row => ({
        name: row.name,
        link: `/tour-inclusion-icons/${row.name.toLowerCase().replace(/\s+/g, '-')}/`,
        image: imageMap[row.image_id] || '',
      })),
      trek_excludes: meta._tour_price_excludes || [],
      trek_inclusions_list: meta._tour_price_includes || [],
      quick_facts: meta._tour_quick_facts || [],
      highlights: meta._tour_highlights || [],
      itinerary: meta._tour_itinerary || [],
      trekimage: meta._tour_highlights?.image_id ? { image_url: imageMap[meta._tour_highlights.image_id] } : null,
      quickimg: meta._tour_quick_facts?.image_id ? { image_url: imageMap[meta._tour_quick_facts.image_id] } : null,
      post_meta: meta
    };
  } catch (err) {
    console.error('❌ SQL Error:', err.message);
    return null;
  }
}
// Fetch all tour package rows based on product_id
export async function getTourPackages(identifier) {
  try {
      // wp_tour_packages doesn't have a 'slug' column in this WP schema.
      // If identifier is numeric assume it's product_id; otherwise resolve the product ID by post_name (slug)
      let productId = null;
      if (/^\d+$/.test(identifier)) {
        productId = Number(identifier);
      } else {
        const [[p]] = await pool.query(`SELECT ID FROM wp_posts WHERE post_name = ? AND post_type = 'product' AND post_status = 'publish' LIMIT 1`, [identifier]);
        productId = p?.ID || null;
      }

      if (!productId) return [];

      const [rows] = await pool.query(
        `SELECT 
           ID,
           product_id,
           title,
           description,
           price,
           created_on,
           modified_on
         FROM wp_tour_packages
         WHERE product_id = ?`,
        [productId]
      );

      return rows.length ? rows : [];
  } catch (err) {
    console.error("❌ Error fetching wp_tour_packages:", err.message);
    return [];
  }
}