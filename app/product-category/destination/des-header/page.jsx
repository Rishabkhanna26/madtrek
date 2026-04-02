import './destination_header.css';

export default function Header({ name, src }) {
  return (
    <header
      className="destination-header"
      style={{
        background: `url(${src}) center/cover no-repeat`,
      }}
    >
      <div className="single-destination-header-content">
        <div className="search-text">
          <h1>{name}</h1>
          <span>Indian subcontinent outdoor tour outfitter</span>
        </div>
        <br />
        <br />
      </div>
    </header>
  );
}