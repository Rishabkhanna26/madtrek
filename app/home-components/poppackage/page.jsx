'use client';

import Slider from "react-slick";
import { FaChevronLeft, FaChevronRight, FaStar, FaStarHalfAlt, FaRegStar } from "react-icons/fa";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./popularPackages.css";
import Link from 'next/link';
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

// Helper to render stars dynamically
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

  const packages = Array.isArray(data?.packages) ? data.packages : [];
  const postnameRows = Array.isArray(data?.postname) ? data.postname : [];
  const postNameMap = postnameRows.length
    ? Object.fromEntries(postnameRows.map(r => [r.ID, r.post_name]))
    : {};

  return (
    <div className="slider-wrapper">
      <h2 className="slider-title">
        Popular <span className="highlight">Packages</span>
        <span className="view-all"> / View All Packages</span>
      </h2>

      <Slider {...settings}>
        {packages.map((pkg) => {
          const slug = postNameMap[pkg.id] || pkg.post_name || pkg.name || pkg.id;
          const ratingValue = Number(pkg.rating) || 0;
          const totalReviews = Number(pkg.totalReviews) || 0;

          return (
            <div key={pkg.id} className="card">
              <span className="trek-img-wrapper">
                <Link href={`/product/${encodeURIComponent(slug)}`} data-postname={slug}>
                  <Image height={260} width={400}
                    src={pkg.banner_image || "/fallback.jpg"}
                    alt={pkg.name}
                    className="card-img"
                  />
                </Link>
              </span>

              <div className="popular-package-content">
                <h3>{pkg.name}</h3>
                <p>{pkg.days ? `${pkg.days} Days` : "Tour Package"}</p>

                {/* ✅ Conditional rating display */}
                {ratingValue > 0 && (
                  <div className="rating">
                    {renderStars(ratingValue)}
                    <span className="rating-box">{ratingValue.toFixed(1)}</span>
                    {totalReviews > 0 && (
                      <span className="review-count">({totalReviews})</span>
                    )}
                  </div>
                )}

                <div className="price">
                  {pkg.old_price && <span className="old">₹{pkg.old_price}</span>}
                  <span className="new">₹{pkg.new_price}</span>
                </div>
              </div>
            </div>
          );
        })}
      </Slider>
    </div>
  );
}
