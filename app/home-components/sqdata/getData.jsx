import mysql from 'mysql2/promise';
import { unserialize } from 'php-unserialize';


//  Setup MySQL pool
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

const tryUnserialize = (value) => {
  try {
    return typeof value === 'string' && value.startsWith('a:')
      ? unserialize(value)
      : value;
  } catch {
    return value;
  }
};

export async function getProductRating(productId) {
  const [rows] = await pool.query(
    `SELECT meta_value 
     FROM wp_postmeta 
     WHERE post_id = ? AND meta_key = '_tour_rating'`,
    [productId]
  );

  // Assuming '_tour_rating' stores a single numeric value (like 4.5)
  const ratingValue = rows.length ? parseFloat(rows[0].meta_value) : null;

  return {
    rating: ratingValue,
  };
}

export async function getDays(productId) {
  const [rows] = await pool.query(
    `SELECT meta_value 
     FROM wp_postmeta 
     WHERE post_id = ? AND meta_key = '_tour_booking_setting'`,
    [productId]
  );

  if (!rows.length) return null;

  // unserialize PHP array
  const bookingSettings = tryUnserialize(rows[0].meta_value);

  // return only total_days_night
  const totalDaysNight = bookingSettings?.total_days_night || 'fsdfsf';

  return totalDaysNight;
}

// Get all published product IDs of type "tour"
export async function getAllProductIds() {
  const [rows] = await pool.query(`
    SELECT DISTINCT p.ID
    FROM wp_posts AS p
    JOIN wp_term_relationships AS tr ON p.ID = tr.object_id
    JOIN wp_term_taxonomy AS tt ON tr.term_taxonomy_id = tt.term_taxonomy_id
    JOIN wp_terms t ON tt.term_id = t.term_id
    WHERE p.post_type = 'product'
      AND p.post_status = 'publish'
      AND tt.taxonomy = 'product_type'
      AND t.name = 'tour'
  `);
  return rows.map(row => row.ID);
}

//  Get all object IDs tagged with term "package"
export async function getAllPackageObjectIds() {
  const [rows] = await pool.query(`
    SELECT tr.object_id
    FROM wp_term_relationships tr
    JOIN wp_term_taxonomy tt ON tr.term_taxonomy_id = tt.term_taxonomy_id
    JOIN wp_terms t ON tt.term_id = t.term_id
    WHERE t.name = 'package'
  `);
  return rows.map(row => row.object_id);
}

// Get featured product IDs of type "tour"
export async function getFeaturedProductIds() {
  const [rows] = await pool.query(`
    SELECT DISTINCT tr.object_id AS product_id
    FROM wp_term_relationships tr
    JOIN wp_term_taxonomy tt ON tr.term_taxonomy_id = tt.term_taxonomy_id
    JOIN wp_terms t ON tt.term_id = t.term_id
    WHERE tt.taxonomy = 'product_visibility' 
      AND t.name = 'featured'
      AND tr.object_id IN (
        SELECT tr2.object_id
        FROM wp_term_relationships tr2
        JOIN wp_term_taxonomy tt2 ON tr2.term_taxonomy_id = tt2.term_taxonomy_id
        JOIN wp_terms t2 ON tt2.term_id = t2.term_id
        WHERE tt2.taxonomy = 'product_type' AND t2.name = 'tour'
      )
  `);
  return rows.map(row => row.product_id);
}

// Get all non-empty product categories
export async function getAllNonEmptyCategories() {
  const [rows] = await pool.query(`
    SELECT 
  t.term_id AS id,
  t.name AS category,
  t.slug AS slug,
      COUNT(p.ID) AS product_count,
      img.guid AS image_url
    FROM wp_terms t
    JOIN wp_term_taxonomy tt ON t.term_id = tt.term_id
    JOIN wp_term_relationships tr ON tr.term_taxonomy_id = tt.term_taxonomy_id
    JOIN wp_posts p ON p.ID = tr.object_id
    LEFT JOIN wp_termmeta tm ON tm.term_id = t.term_id AND tm.meta_key = 'thumbnail_id'
    LEFT JOIN wp_posts img ON img.ID = tm.meta_value
    WHERE tt.taxonomy = 'product_cat'
      AND p.post_type = 'product'
      AND p.post_status = 'publish'
      AND p.ID IN (
        SELECT object_id
        FROM wp_term_relationships tr2
        JOIN wp_term_taxonomy tt2 ON tr2.term_taxonomy_id = tt2.term_taxonomy_id
        JOIN wp_terms t2 ON tt2.term_id = t2.term_id
        WHERE tt2.taxonomy = 'product_type' AND t2.name = 'tour'
      )
    GROUP BY t.term_id, t.name, img.guid
    HAVING product_count > 0
  `);

  return rows.map(row => ({
    id: row.id, // ✅ added
    name: row.category,
    slug: row.slug || null,
    count: row.product_count,
    image: row.image_url || null,
  }));
}


// Get full post data (supports both 'tour' and 'package')
export async function getProductData(productIdOrName) {
  // resolve by numeric ID or post_name (slug)
  let product = null;
  if (typeof productIdOrName === 'number' || String(productIdOrName).match(/^\d+$/)) {
    const [[p]] = await pool.query(`
      SELECT ID, post_title, post_name FROM wp_posts
      WHERE ID = ? AND post_type = 'product' AND post_status = 'publish'
    `, [Number(productIdOrName)]);
    product = p;
  } else {
    const slug = typeof productIdOrName === 'string' ? decodeURIComponent(productIdOrName) : String(productIdOrName);
    const [[p]] = await pool.query(`
      SELECT ID, post_title, post_name FROM wp_posts
      WHERE post_name = ? AND post_type = 'product' AND post_status = 'publish' LIMIT 1
    `, [slug]);
    product = p || null;
  }

  if (!product) return null;

  // fetch meta by post_id (numeric) to ensure meta keys like _thumbnail_id are found
  const [metaRows] = await pool.query(`
    SELECT meta_key, meta_value FROM wp_postmeta WHERE post_id = ?
  `, [product.ID]);

  const meta = {};
  for (const row of metaRows) {
    meta[row.meta_key] = tryUnserialize(row.meta_value);
  }

  const [catRows] = await pool.query(`
      SELECT t.name
      FROM wp_terms t
      JOIN wp_term_taxonomy tt ON t.term_id = tt.term_id
      JOIN wp_term_relationships tr ON tr.term_taxonomy_id = tt.term_taxonomy_id
      WHERE tr.object_id = ? AND tt.taxonomy = 'product_cat'
    `, [product.ID]);

  let bannerImage = null;
  if (meta._thumbnail_id) {
    const [[thumbRow]] = await pool.query(`
      SELECT guid FROM wp_posts WHERE ID = ?
    `, [meta._thumbnail_id]);
    bannerImage = thumbRow?.guid || null;
  }

  // fallback: if no _thumbnail_id, try first image from _product_image_gallery
  if (!bannerImage && meta._product_image_gallery) {
    const galleryIds = String(meta._product_image_gallery || '').split(',').map(s => parseInt(s.trim())).filter(Boolean);
    if (galleryIds.length) {
      const [[firstImg]] = await pool.query(`SELECT guid FROM wp_posts WHERE ID = ?`, [galleryIds[0]]);
      bannerImage = firstImg?.guid || null;
    }
  }

  return {
    id: product.ID,
    name: product.post_title,
    slug: product.post_name,
    banner_image: bannerImage,
    old_price: meta._regular_price || null,
    new_price: meta._price || null,
    days: meta._tour_days || null,
    categories: catRows.map(c => c.name),
  };
}

export async function getAllPostNames(postType = 'product') {
  const [rows] = await pool.query(`
    SELECT ID, post_name
    FROM wp_posts
    WHERE post_status = 'publish' AND post_type = ?
  `, [postType]);

  return rows; // raw rows: [{ ID, post_name }, ...]
}

// Final structured export
// export async function getAllStructuredTourData() {
//   const ids = await getAllProductIds();
//   const postname = await getAllPostNames('product');
//   const featuredIds = await getFeaturedProductIds();
//   const categories = await getAllNonEmptyCategories();
//   const packageIds = await getAllPackageObjectIds();

//   const featuredProductsRaw = await Promise.all(featuredIds.map(getProductData));
//   const featuredProducts = featuredProductsRaw.filter(Boolean);

//   const packageProductsRaw = await Promise.all(packageIds.map(getProductData));
//   const packageProducts = packageProductsRaw.filter(Boolean);

//   // build a quick map of ID -> post_name
//   const postNameMap = (Array.isArray(postname) ? postname : []).length
//     ? Object.fromEntries((postname || []).map(r => [r.ID, r.post_name]))
//     : {};

//   // attach post_name to each product object when available
//   const featuredWithPostName = featuredProducts.map(p => ({ ...p, post_name: postNameMap[p.id] || p.post_name || null }));
//   const packagesWithPostName = packageProducts.map(p => ({ ...p, post_name: postNameMap[p.id] || p.post_name || null }));

//   return {
//     ids,
//     featured: featuredWithPostName,
//     categories,
//     postname,
//     packages: packagesWithPostName,
//   };
// }


export async function getAllStructuredTourData() {
  const ids = await getAllProductIds();
  const postname = await getAllPostNames('product');
  const featuredIds = await getFeaturedProductIds();
  const categories = await getAllNonEmptyCategories();
  const packageIds = await getAllPackageObjectIds();

  const featuredProductsRaw = await Promise.all(featuredIds.map(getProductData));
  const featuredProducts = featuredProductsRaw.filter(Boolean);

  const packageProductsRaw = await Promise.all(packageIds.map(getProductData));
  const packageProducts = packageProductsRaw.filter(Boolean);

  // Map ID → post_name
  const postNameMap = (Array.isArray(postname) ? postname : []).length
    ? Object.fromEntries((postname || []).map(r => [r.ID, r.post_name]))
    : {};

  // Attach post_name + ratings
  const featuredWithExtras = await Promise.all(
    featuredProducts.map(async (p) => {
      const rating = await getProductRating(p.id);
      const totalDaysNight = await getDays(p.id);
      return {
        ...p,
        post_name: postNameMap[p.id] || p.post_name || null,
        rating: rating?.rating || null,
        days: totalDaysNight,
      };
    })
  );

  const packagesWithExtras = await Promise.all(
    packageProducts.map(async (p) => {
      const rating = await getProductRating(p.id);
      const totalDaysNight = await getDays(p.id);
      return {
        ...p,
        post_name: postNameMap[p.id] || p.post_name || null,
        rating: rating?.rating || null,
        days: totalDaysNight,
      };
    })
  );

  return {
    ids,
    featured: featuredWithExtras,
    categories,
    postname,
    packages: packagesWithExtras,
  };
}


export async function getArticles(limit = 10, offset = 0) {
  // Base query
  let query = `
    SELECT SQL_CALC_FOUND_ROWS ID, post_title, post_name, post_excerpt, post_content
    FROM wp_posts
    WHERE post_type = 'post'
      AND post_status = 'publish'
    ORDER BY post_date DESC
    LIMIT ? OFFSET ?
  `;

  const [articles] = await pool.query(query, [limit, offset]);

  // Fetch total post count (for pagination)
  const [[{ total }]] = await pool.query(`SELECT FOUND_ROWS() as total`);

  const result = [];

  for (const article of articles) {
    // 🖼️ Get featured image (thumbnail)
    const [[meta]] = await pool.query(`
      SELECT meta_value FROM wp_postmeta WHERE post_id = ? AND meta_key = '_thumbnail_id'
    `, [article.ID]);

    let bannerImage = null;
    if (meta?.meta_value) {
      const [[thumb]] = await pool.query(`SELECT guid FROM wp_posts WHERE ID = ?`, [meta.meta_value]);
      bannerImage = thumb?.guid || null;
    }

    // ✂️ Clean up excerpt/content
    const rawExcerpt = article.post_excerpt || article.post_content || "";
    const cleanedExcerpt = rawExcerpt.replace(/<[^>]+>/g, "").slice(0, 150) + "...";

    result.push({
      id: article.ID,
      title: article.post_title,
      slug: article.post_name,
      excerpt: cleanedExcerpt,
      image: bannerImage,
    });
  }

  return {
    posts: result,
    total, // total count for pagination
  };
}
export async function getArticleBySlug(slug) {
  const [[article]] = await pool.query(`
    SELECT p.ID, p.post_title, p.post_name, p.post_content, p.post_date, p.post_author, u.display_name AS author_name
    FROM wp_posts p
    LEFT JOIN wp_users u ON p.post_author = u.ID
    WHERE p.post_name = ? AND p.post_type = 'post' AND p.post_status = 'publish'
    LIMIT 1
  `, [slug]);

  if (!article) return null;

  // Fetch featured image
  const [[meta]] = await pool.query(`
    SELECT meta_value FROM wp_postmeta WHERE post_id = ? AND meta_key = '_thumbnail_id'
  `, [article.ID]);

  let bannerImage = null;
  if (meta?.meta_value) {
    const [[thumb]] = await pool.query(`SELECT guid FROM wp_posts WHERE ID = ?`, [meta.meta_value]);
    bannerImage = thumb?.guid || null;
  }

  return {
    id: article.ID,
    title: article.post_title,
    slug: article.post_name,
    date: new Date(article.post_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }),
    image: bannerImage,
    content: article.post_content,
    author: article.author_name || 'Unknown',
  };
}
