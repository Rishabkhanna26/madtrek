
export default function RootLayout({ children }) {
  return (
    <>
      <header
        className="about-header"
        style={{ background: `url("images/mountains-g5d80711d0_1920-1024x577.jpg.webp") center/cover no-repeat`, }}
      >
        <div className="about-content">
          <div className="about-text">
            <h1>About Us</h1>
            <span>Indian subcontinent outdoor tour outfitter</span>
          </div>
          <br />
          <br />
        </div>
      </header>
      <main className="">{children}</main>
   
    </>

  );
}