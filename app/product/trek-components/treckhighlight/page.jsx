'use client';

import './trekhighlight.css';
import Image from 'next/image';
export default function Trekhighlight({ data }) {
  const trekimage = data?.trekimage?.image_url || '';
  const highlight = data?.post_meta?._tour_highlights?.highlights;

  const highlights = (highlight && typeof highlight === 'object') ? Object.values(highlight) : [];

  return (
    <div className='trekhighlight-container'>
      <div className='trekhighlight-title'>TREK HIGHLIGHTS</div>
      <div className='trekhighlight-item'>
        <div className='image_wrapper'>
          <Image height={400} width={400} src={trekimage} alt='Trek Highlights' />
        </div>

        <div className='description_wrapper'>
          <ul className='highlight-details'>
            {highlights.map((point, index) => {
              const content = point?.value || point;
              return (
                <li
                  key={index}
                  className='highlight-point'
                  dangerouslySetInnerHTML={{ __html: content }}
                />
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
