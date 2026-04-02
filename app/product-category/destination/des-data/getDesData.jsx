import { unserialize } from 'php-unserialize';

const tryUnserialize = (value) => {
  try {
    return typeof value === 'string' && value.startsWith('a:')
      ? unserialize(value)
      : value;
  } catch {
    return value;
  }
};

export async function getProductsByCategory(categoryIdOrSlug) {
  const [rows] = await pool.query(`
    SELECT 
      p.ID AS id,
      p.post_name AS slug,
      p.post_title AS name,
      p.post_excerpt AS description,
      meta_price.meta_value AS new_price,
      meta_regular.meta_value AS old_price,
      prod_img.guid AS image,
      
      t.name AS category_name,
      cat_img.guid AS category_image,
      meta_booking.meta_value AS booking_meta

    FROM wp_posts p

    JOIN wp_term_relationships tr ON p.ID = tr.object_id
    JOIN wp_term_taxonomy tt ON tr.term_taxonomy_id = tt.term_taxonomy_id
    JOIN wp_terms t ON tt.term_id = t.term_id

    LEFT JOIN wp_postmeta meta_price ON p.ID = meta_price.post_id AND meta_price.meta_key = '_price'
    LEFT JOIN wp_postmeta meta_regular ON p.ID = meta_regular.post_id AND meta_regular.meta_key = '_regular_price'
    LEFT JOIN wp_postmeta meta_thumb ON p.ID = meta_thumb.post_id AND meta_thumb.meta_key = '_thumbnail_id'
    LEFT JOIN wp_posts prod_img ON prod_img.ID = meta_thumb.meta_value

    LEFT JOIN wp_postmeta meta_booking ON p.ID = meta_booking.post_id AND meta_booking.meta_key = '_tour_booking_setting'

    LEFT JOIN wp_termmeta cat_meta ON cat_meta.term_id = t.term_id AND cat_meta.meta_key = 'thumbnail_id'
    LEFT JOIN wp_posts cat_img ON cat_img.ID = cat_meta.meta_value

    WHERE 
      tt.taxonomy = 'product_cat'
      AND (
        tt.term_id = ?
        OR t.slug = ?
      )
      AND p.post_type = 'product'
      AND p.post_status = 'publish'
      AND p.ID IN (
        SELECT tr2.object_id
        FROM wp_term_relationships tr2
        JOIN wp_term_taxonomy tt2 ON tr2.term_taxonomy_id = tt2.term_taxonomy_id
        JOIN wp_terms t2 ON tt2.term_id = t2.term_id
        WHERE tt2.taxonomy = 'product_type' AND t2.name = 'tour'
      )
  `, [categoryIdOrSlug, categoryIdOrSlug]);

  return {
    category_name: rows[0]?.category_name || null,
    category_image: rows[0]?.category_image || null,
    products: rows.map(row => {
      let total_days_night = null;
      if (row.booking_meta) {
        const booking = tryUnserialize(row.booking_meta);
        total_days_night = booking?.total_days_night || null;
      }

      return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        description: row.description || '',
        image: row.image || null,
        new_price: row.new_price || null,
        old_price: row.old_price || null,
        total_days_night, // ✅ added here
      };
    }),
  };
}
