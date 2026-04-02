'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFlag } from '@fortawesome/free-solid-svg-icons';
import './populardestinations.css';
import Link from 'next/link';
import Image from "next/image";
;

export default function PopularDestinations({ data = [] }) {
  const destinations = data?.categories || [];

  return (
    <div className="popular-destinations">
      <h2 className="destinations-title">
        Popular <span className="highlight">Destinations</span>
        <span className="view-all"> / View All Destinations</span>
      </h2>

      <div className="destinations-list">
        {destinations.map((place) => (
          <div key={place.name} className="destinations-card">
            <div className="destinations-img-wrapper">
              <Link href={`/product-category/${place.slug}`}>
              <Image
                src={place.image || '/images/placeholder.jpg'}
                alt={place.name}
                width={500}
                height={500}
                className="destinations-card-img"
              />
              </Link><div className="destination-overlay">
                <span className="destination-title">{place.name}</span>
                <span className="count-trek">
                  <span className="count-flag">
                    <FontAwesomeIcon icon={faFlag} />
                  </span>
                  <span className="count-num">{place.count}</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
