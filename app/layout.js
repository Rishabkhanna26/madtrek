// app/layout.js
import './globals.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMapMarkerAlt, faPhoneAlt, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { faFacebookF, faInstagram, faXTwitter, faYoutube } from '@fortawesome/free-brands-svg-icons';
import Navbar from './home-components/navbar/page'; // FIX: Make sure this is a component, not page.js
import Link from 'next/link';
import Head from 'next/head';
import Image from 'next/image';

export const metadata = {
  title: 'MadTrek Adventures',
  description: 'Explore adventures with MadTrek',
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning prevents React from reporting attribute mismatches
    // (e.g., browser extensions injecting attributes like data-tag-assistant-*)
    <html lang="en" suppressHydrationWarning>
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap"
          rel="stylesheet"
        />
      </Head>
  <body suppressHydrationWarning>
        <Navbar />

        <main role="main">
          <div>{children}</div>
        </main>

        <footer>
          <div className="footer-bg">
            <div className="footer-top">
              <div className="top-number">
                <FontAwesomeIcon icon={faPhoneAlt} flip="horizontal"  className="contact-icon"  />
                +91 7009006585
              </div>
              <div className="top-contact">
                <FontAwesomeIcon icon={faEnvelope} className="contact-icon" />
                info@madtrek.com
              </div>

              <div className="social-icons">
                <Link href="https://www.facebook.com/MadTrekz/" target='_blank'><FontAwesomeIcon icon={faFacebookF} /></Link>
                <Link href="https://www.instagram.com/madtrek_adventures/" target='_blank'><FontAwesomeIcon icon={faInstagram} /></Link>
                <Link href="https://x.com/madtrek" target='_blank'><FontAwesomeIcon icon={faXTwitter} /></Link>
                <Link href="https://www.youtube.com/c/Madtrek" target='_blank'><FontAwesomeIcon icon={faYoutube} /></Link>
              </div>
            </div>
          </div>

          <div className="footer-container">
            <div className="footer-about">
              <span className="footer-logo">
                <Image 
                 height={100}
                 width={100} 
                 src="/images/horizontal-logo.png.webp"
                 alt="MadTrek Logo"
                />
              </span>
              <span>
                MadTrek is a team comprising of members who have madness, passion, wilderness & a whole lot of adventure instilled deep in their hearts.
              </span>
            </div>

            <div className="footer-links">
              <span className="title">QUICK LINKS</span>
              <ul>
                <li><Link href="/about-us">About us</Link></li>
                <li><Link href="/">Home</Link></li>
                <li><Link href="/destinations">Destination</Link></li>
                <li><Link href="/privacy-policy">Privacy Policy</Link></li>
                <li><Link href="/terms-and-conditions">Term & conditons</Link></li>
                <li><Link href="/blog">Blog</Link></li>
              </ul>
            </div>

            <div className="footer-contact">
              <span className="title">CONTACT US</span>
              <ul>
                <li>
                  <FontAwesomeIcon icon={faMapMarkerAlt} className="contact-icon" />
                  Daya Cottage, Narwana, Dharamshala, Distt – Kangra (H.P.)
                </li>
                <li>
                  <FontAwesomeIcon icon={faPhoneAlt} flip="horizontal" className="contact-icon" />
                  +91 7009006585
                </li>
                <li>
                  <FontAwesomeIcon icon={faEnvelope} className="contact-icon" />
                  info@madtrek.com
                </li>
              </ul>
            </div>
          </div>

          <p>© {new Date().getFullYear()} @MADTREK ADVENTURES, ALL RIGHTS RESERVED</p>
        </footer>
      </body>
    </html>
  );
}
