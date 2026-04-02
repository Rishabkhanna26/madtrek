'use client';

import './itinerary.css';

export default function Itinerary({ data }) {
  const itineraryRaw = data?.post_meta?._tour_itinerary;

  // Convert to array safely
  const itinerary = (itineraryRaw && typeof itineraryRaw === 'object')
    ? Object.values(itineraryRaw)
    : [];

  if (itinerary.length === 0) {
    return <p>No itinerary available</p>;
  }

  return (
    <div className="itinerary-container">
      <div className="itinerary-title">DAY WISE ITINERARY</div>

      {itinerary.map((item, index) => (
        <div key={index} className="itinerary_wrapper">
          <div className="date">
            <strong>Day {index + 1}:</strong> {item?.key}
          </div>
          <div
            className="day-details"
            dangerouslySetInnerHTML={{ __html: item?.value || '' }}
          />
        </div>
      ))}
    </div>
  );
}
