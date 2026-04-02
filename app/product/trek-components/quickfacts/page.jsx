'use client';

import './quickfacts.css';
import Image from 'next/image';
export default function Quickfacts({data}) {
  const quickFactsObj = data?.post_meta?._tour_quick_facts?.quick_facts || {};

  const quickFacts = Object.values(quickFactsObj);
  const quickimg = data?.quickimg?.image_url || [];

  return (
    <div className='quickfacts-container'>
      <div className='fact-title'>Quick Facts</div>
      <div className='fact-container'>
        <div className='image_wrapper'>
          <Image height={400} width={400}
            src={quickimg}
            alt='Quick Facts'
          />
        </div>
        <div className='description_wrapper'>
          {quickFacts.map((fact, index) => (
            <p key={index} className='quickfacts-trek-details'>
              <strong>{fact.key} - </strong>
              {fact.value}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
