import './trekoverview.css';

export default function TrekOverview({ data }) {
  // keep a stable string for SSR and avoid hydration mismatch when client updates this content
  const overview = (data?.post_meta?._tour_overview ?? "Trek description not available.");

  return (
    <div className='trekoverview-container'>
      <div className='trekoverview-title'>Trek Overview</div>
      <div className='trekoverview-item'>
        <div className='trekoverview_description_wrapper'>
          <div className='trek-details'
            suppressHydrationWarning={true}
            dangerouslySetInnerHTML={{ __html: overview }}
          />

        </div>
      </div>
    </div>
  );
}
