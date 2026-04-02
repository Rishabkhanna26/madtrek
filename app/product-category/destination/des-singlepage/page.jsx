import './des_singlepage.css';
import Link from 'next/link';
import Image from 'next/image';
export default async function Destinations({ data }) {
  const { category_image, products = [] } = data?.data || {};

  return (
    <div className="destination-wrapper">

      <div className="destination-list">
        {products.map((item) => (
          <div key={item.slug} className="destination-card">
            <div className="trek-img-wrapper">

              < Link href={`/product/${item.slug}`}>
                <Image height={400} width={400} src={item.image} alt={item.name} className="card-img" />
              </Link>
            </div>
            <div className='single-destination-info-wrapper'>
              <h2 className="trek-title">{item.name}</h2>
              <div className='single-destination-days'>{item.total_days_night}</div>
              {(item.old_price || item.new_price) && (
                <div className="price">
                  {item.old_price && (
                    <span className="old">₹{item.old_price}</span>
                  )}
                  {item.new_price && (
                    <span className="new">₹{item.new_price}</span>
                  )}
                </div>
              )}

              < Link href={`/product/${item.slug}`}><button className="read-more-btn">Read more</button></Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
