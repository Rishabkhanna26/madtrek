'use client';

import './product.css';
import { useState } from 'react';

import Quickfacts from './trek-components/quickfacts/page';
import Trekhighlight from './trek-components/treckhighlight/page';
import TrekOverview from './trek-components/trekoverview/page';
import Gallery from './trek-components/gallery/page';
import Itinerary from './trek-components/itinerary/page';
import Include_exclude from './trek-components/include_exclude/page';
import Faq from './trek-components/faq/page';
import Policy from './trek-components/policy/page';
import Enquiry from './trek-components/enquiry/page';
import Payment from './trek-components/payment/page';
import Info from '../home-components/info/page';
import Partner from './trek-components/trek-partner/page';
import Popup from './trek-components/popup/page';
import Modal from './trek-components/modal/page';

import Image from 'next/image';

export default function ProductsClient({ data, pack }) {
  const [showPopup, setShowPopup] = useState(false);
  const [showPayment, setShowPayment] = useState(false);

  const banner = data?.banner_image;
  const inclusions = Array.isArray(data?.trek_inclusions)
    ? data.trek_inclusions
    : [];

  return (
    <div>

      <div className="banner_wrapper">

        {banner && (
          <Image
            src={banner}
            alt={data?.name || 'Trek Banner'}
            fill
            priority
            sizes="100vw"
            style={{ objectFit: 'cover' }}
          />
        )}

        <div className="banner_content">
          <div className="banner_price">
            <div className="price">
              {typeof data?.price === 'string' || typeof data?.price === 'number'
                ? `${data.price}/- INR`
                : '___'}
            </div>
            <div className="days">
              {data?.post_meta?._tour_booking_setting?.total_days_night ?? '___'}
            </div>
          </div>

          <div className="title_wrapper">
            <div className="banner_title">
              BOOK {data?.name ?? 'Trek'} NOW AT {data?.price ?? '____'}/- INR ONLY @ 2025
            </div>
            <button
              className="enquiry-button"
              type="button"
              onClick={() => setShowPopup(true)}
            >
              SEND ENQUIRY
            </button>
          </div>

          <div className="benifits_wrapper">
            <ul>
              {inclusions.map((item, index) => (
                <li key={index}>
                  {item?.name ?? ''}
                  {item?.image && (
                    <Image
                      src={item.image}
                      alt={item.name || ''}
                      width={40}
                      height={40}
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ================= Outer CTA ================= */}
      <div className="outer-title">
        BOOK {data?.name ?? 'Trek'} NOW AT {data?.price ?? '____'}/- INR ONLY @ 2025
        <button
          className="outer-enquiry"
          onClick={() => setShowPopup(true)}
        >
          SEND ENQUIRY
        </button>
      </div>

      {/* ================= Main Content ================= */}
      <div className="products-container">
        <Quickfacts data={data} />
        <button onClick={() => setShowPopup(true)} className="enq-button">
          SEND ENQUIRY
        </button>
        <Trekhighlight data={data} />
        <TrekOverview data={data} />
      </div>

      <Gallery data={data} />

      <div className="products-container">
        <Itinerary data={data} />
      </div>

      <div className="madtrek_book_now">
        <div className="madtrek_text">WE ASSURE YOU OF OUR BEST SERVICE</div>
        <button onClick={() => setShowPopup(true)}>SEND ENQUIRY</button>
      </div>

      <div className="products-container">
        <Include_exclude data={data} />
        <Faq data={data} />
        <Policy data={data} />
        <Enquiry data={data} />
        <Modal data={data} />
        <Info data={data} />
        <Partner data={data} />
      </div>

      {/* ================= Popups ================= */}
      {showPopup && <Popup onClose={() => setShowPopup(false)} />}

      <div id="tour_booking_btn_wrapper">
        <button
          type="button"
          id="tour_booking_btn_wrapper_button"
          onClick={() => setShowPayment(true)}
        >
          Book Now
        </button>
      </div>

      {showPayment && (
        <Payment
          pack={pack}
          data={data}
          onClose={() => setShowPayment(false)}
        />
      )}
    </div>
  );
}
