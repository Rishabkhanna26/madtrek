'use client';

import './include_exclude.css';

export default function IncludeExclude({ data }) {
  const includes = data?.post_meta?._tour_price_includes;
  const excludes = data?.post_meta?._tour_price_excludes;


  return (
    <div className='include_exclude_container'>
      <div className='include_exclude_title'>
        <span className='include_exclude-title'>INCLUDES / EXCLUDES</span>
      </div>

      <div className="include">
        <span className='include_title'>Price Includes</span>
        <ul className='include_details'>
          { includes && typeof includes === 'object' &&
            Object.values(includes).map((include, index) => (
              <li key={index} className='highlight-point'>
                {include}
              </li>
            ))
          }
        </ul>
      </div>

      <div className="exclude">
        <span className='exclude_title'>Price Excludes</span>
        <ul className='exclude_details'>
          { excludes && typeof excludes === 'object' &&
            Object.values(excludes).map((exclude, index) => (
              <li key={index} className='highlight-point'>
                {exclude}
              </li>
            ))
          }
        </ul>
      </div>
    </div>
  );
}
