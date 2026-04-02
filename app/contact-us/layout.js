import './contact.css'
export default function RootLayout({ children }) {
  return (
    <>

      <header
        className="destination-header"
        style={{ background: `url("/images/Hero_2.jpg") center/cover no-repeat`, }}
      >
        <div className="contactus-content">
          <div className="contactus-text">
            <h1>Contact Us</h1>
            <span>Indian subcontinent outdoor tour outfitter</span>
          </div>
          <br />
          <br />
        </div>
      </header>
      <main className="container">{children}</main>


    </>
  );
}