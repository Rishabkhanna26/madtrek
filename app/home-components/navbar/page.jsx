'use client';
import { useState, useEffect } from 'react';
import { FiMenu, FiX } from 'react-icons/fi';
import Link from 'next/link';
import Image from 'next/image';

import './navbar.css';
export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false)
  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const read = () => {
      try {
        setLoggedIn(getCookie('user_id'))
      } catch (e) {
        setLoggedIn(false)
      }
    }
    read()
    const handler = () => read()
    window.addEventListener('authChanged', handler)
    return () => window.removeEventListener('authChanged', handler)
  }, [])

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <Link href="/" className="logo">
          <Image height={100} width={100}
            src={scrolled ? "/images/horizontal-logo.png.webp" : "/images/Madtrek-Logo-white.png"}
            alt="MadTrek Logo"
          />
        </Link>

        <div className="menu-icon" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <FiX /> : <FiMenu />}
        </div>

        <ul className={`nav-links ${isOpen ? 'active' : ''}`}>
          <li><Link href="/">HOME</Link></li>
          <li><Link href="/about-us">ABOUT US</Link></li>
          <li><Link href="/destinations">DESTINATIONS</Link></li>
          <li><Link href="/contact-us">CONTACT US</Link></li>
          {loggedIn ? (
            <>
              <li><Link href="/my-account">MY ACCOUNT</Link></li>
            </>
          ) : (
            <li><Link href="/log-in">LOG IN</Link></li>
          )}
        </ul>
      </div>
    </nav>
  );
}