'use client';

import './partner.css';
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Image from 'next/image';
function PrevArrow(props) {
  const { onClick } = props;
  return (
    <div className='prt-arrow' onClick={onClick}>
      <svg width="50" height="50" viewBox="0 0 24 24" fill="black">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </div>
  );
}

function NextArrow(props) {
  const { onClick } = props;
  return (
    <div className='prt-arrow' onClick={onClick}>
      <svg width="50" height="50" viewBox="0 0 24 24" fill="black">
        <path d="M9 6l6 6-6 6" />
      </svg>
    </div>
  );
}

export default function Partners() {

  const settings = {
    dots: false,
    speed: 600,
    autoplay: true,
    slidesToShow: 4,
    arrows: false,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 4,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 3,
          autoplaySpeed: 4000,
          autoplay: true,
          slidesToScroll: 1,
          arrows: true,
          infinite: true,
          prevArrow: <PrevArrow />,
          nextArrow: <NextArrow />,
        },
      },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: 2,
          autoplaySpeed: 4000,
          autoplay: true,
          slidesToScroll: 1,
          arrows: true,
          infinite: true,
          prevArrow: <PrevArrow />,
          nextArrow: <NextArrow />,
        },
      },
    ],
  };

  return (
    <div className="partner-main-wrapper">
      <div className="partners-inner-wrapper">
        <div className="partner-header">
          <h4>
            Our <span className="partner-header-span">Partners</span>
          </h4>
        </div>

        <Slider {...settings}>
          <div className="partner-card">
            <Image height={400} width={400} src="/images/partnersimg/pt1.webp" alt="Partner 1" />
          </div>
          <div className="partner-card">
            <Image height={400} width={400} src="/images/partnersimg/pt2.webp" alt="Partner 2" />
          </div>
          <div className="partner-card">
            <Image height={400} width={400} src="/images/partnersimg/pt4.webp" alt="Partner 3" />
          </div>
          <div className="partner-card">
            <Image height={400} width={400} src="/images/partnersimg/pt5.webp" alt="Partner 4" />
          </div>
        </Slider>
      </div>
    </div>
  );
}
