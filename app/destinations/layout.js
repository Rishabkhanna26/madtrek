import './destinations.css';
export default function destinations({ children }) {
  return (
    <div>
      <header className="destination-header" style={{ background: `url('/images/destination-banner.jpg') center/cover no-repeat`, }} >
        <div className="destination-banner-content">
          <div className="destination-banner-content-text">
            <h1>Destinations</h1>
            <span>Explore Treks By Destinations</span>
          </div>
          <br />
          <br />
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}