'use client';

import Slider from "react-slick";
import { FaChevronLeft, FaChevronRight, FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./poptrek.css";
import Link from "next/link";
import Image from "next/image";

function PrevArrow({ onClick }) {
  return (
    <div className="custom-arrow prev-arrow" onClick={onClick}>
      <FaChevronLeft />
    </div>
  );
}

function NextArrow({ onClick }) {
  return (
    <div className="custom-arrow next-arrow" onClick={onClick}>
      <FaChevronRight />
    </div>
  );
}

export default function SlickSlider({ data = {} }) {
  const settings = {
    dots: true,
    infinite: true,
    speed: 800,
    slidesToShow: 4,
    slidesToScroll: 1,
    autoplaySpeed: 4000,
    arrows: true,
    prevArrow: <PrevArrow />,
    nextArrow: <NextArrow />,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 3 } },
      { breakpoint: 768, settings: { slidesToShow: 2 } },
    ],
  };
  const treks = Array.isArray(data?.featured) ? data.featured : [];
  const postNameMap = Object.fromEntries(
    (data?.postname || []).map((r) => [r.ID, r.post_name])
  );

  // helper to render stars
  const renderStars = (rating = 0) => {
    const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));
    const full = Math.floor(safeRating);
    const half = safeRating - full >= 0.5;
    const empty = 5 - full - (half ? 1 : 0);

    return (
      <span className="stars">
        {Array.from({ length: full }, (_, i) => (
          <FaStar key={`f${i}`} className="star-icon filled" />
        ))}
        {half && <FaStarHalfAlt key="half" className="star-icon half" />}
        {Array.from({ length: empty }, (_, i) => (
          <FaRegStar key={`e${i}`} className="star-icon empty" />
        ))}
      </span>
    );
  };

  return (
    <div className="slider-wrapper">
      <h2 className="slider-title">
        Popular <span className="highlight">Treks</span>
        <span className="view-all"> / View All Treks</span>
      </h2>

      <Slider {...settings}>
        {treks.map((trek) => {
          const slug =
            postNameMap[trek.id] || trek.post_name || trek.name || trek.id;
          const ratingValue = Number(trek.rating) || 0;
          const totalReviews = Number(trek.totalReviews) || 0;

          return (
            <div className="card" key={trek.id}>
              <span className="trek-img-wrapper">
                <Link href={`/product/${encodeURIComponent(slug)}`}>
                  <Image
                    src={trek.banner_image || "/fallback.jpg"}
                    alt={trek.name}
                    className="card-img"
                    width={400}         
                    height={200}        
                  />

                </Link>
              </span>

              <div className="popular-trek-content">
                <h3>{trek.name}</h3>
                <p>{trek.days ? `${trek.days} Days` : "Trek Adventure"}</p>

                {/* Show rating only if it exists */}
                {ratingValue > 0 && (
                  <div className="rating">
                    {renderStars(ratingValue)}
                    <span className="rating-box">
                      {ratingValue.toFixed(1)}
                    </span>
                    {totalReviews > 0 && (
                      <span className="review-count">
                        ({totalReviews})
                      </span>
                    )}
                  </div>
                )}

                <div className="price">
                  {trek.old_price && (
                    <span className="old">₹{trek.old_price}</span>
                  )}
                  <span className="new">₹{trek.new_price}</span>
                </div>
              </div>
            </div>
          );
        })}
      </Slider>
    </div>
  );
}
