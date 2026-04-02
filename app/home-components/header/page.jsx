'use client'
import { useState } from 'react';
import './header.css';
import Image from 'next/image';

export default function SearchHeader() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
    

  // update query while typing, perform search only on submit / button click
  const handleSearchChange = (e) => {
    setQuery(e.target.value);
  };

  const [showModal, setShowModal] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    const q = query.trim();
    if (q.length < 1) return;
    setIsSearching(true);
    try {
      const res = await fetch(`/api/search-treks?name=${encodeURIComponent(q)}`);
      const data = await res.json();
      setResults(data || []);
      setShowModal(true);
    } catch (err) {
      console.error('Search failed', err);
      setResults([]);
      setShowModal(true);
    } finally {
      setIsSearching(false);
    }
  };

  // navigate to a result page
  const handleResultClick = (slug) => {
  //  console.log(slug);
    if (!slug) return;
    window.location.href = `/product/${slug}`;
  };

  // client-side filter to ensure results are relevant to query (case-insensitive)
  const filteredResults = results.filter(r => {
    if (!query) return true;
    const q = query.trim().toLowerCase();
    const name = (r.name || r.trekName || '').toString().toLowerCase();
    return name.includes(q);
  });



  return (
    <header>
      <div className="search-content">
        <div className="search-text">
          <h1>SEARCH YOUR TREK</h1>
          <span>Where you would like to go?</span>
        </div>
        <br /><br />
        <div className="search-button" style={{ position: 'relative' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', width: '100%' }}>
            <input
              type="text"
              placeholder="Keyword"
              value={query}
              onChange={handleSearchChange}
              autoComplete="off"
              style={{ flex: 1 }}
            />
            <button type="submit">{isSearching ? 'Searching...' : 'SEARCH'}</button>
          </form>
          {/* Modal popup showing search results when user clicks SEARCH */}
          {showModal && (
            <div className="search-modal-overlay" style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
            }} onClick={() => setShowModal(false)}>
              <div className="search-modal" style={{
                background: '#fff',
                color: '#111',
                padding: '16px',
                maxWidth: '1100px',
                width: '95%',
                maxHeight: '80vh',
                overflow: 'auto',
                borderRadius: '8px'
              }} onClick={e => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3>Search results for "{query}"</h3>
                  <button onClick={() => setShowModal(false)}>Close</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px', marginTop: 12 }}>
                  {filteredResults.length > 0 ? filteredResults.map(trek => (
                    <div key={trek.id} onClick={() => handleResultClick(trek.slug)} style={{ cursor: 'pointer', padding: '8px', border: '1px solid #eee', borderRadius: 6, textAlign: 'center', background: '#fff', color: '#111' }}>
                      <Image 
                            height={100}
                            width={100}
                            src={trek.banner_image || trek.image || trek.image_url || '/fallback.jpg'} 
                            alt={(trek.name || trek.trekName || trek.title || 'Trek')} 
                            style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 6 }} 
                            />
                      <h4 style={{ margin: '8px 0', color: '#111' }}>{trek.name || trek.trekName || trek.title || 'Trek'}</h4>
                      <div className="price"><span className="new" style={{ color: '#111' }}>₹{trek.new_price ?? trek.price ?? trek.cost ?? 'N/A'}</span></div>
                    </div>
                  )) : (
                    <div style={{ padding: 12, color: '#888' }}>No results found</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
