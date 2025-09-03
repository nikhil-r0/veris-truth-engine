"use client"
import React, { useState, useEffect } from 'react';
import './navbar.css';

const Navbar: React.FC = () => {
  const [isMenuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => {
    setMenuOpen(!isMenuOpen);
  };

  // Close menu on resize from mobile to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 991 && isMenuOpen) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMenuOpen]);

  return (
    <div
      className="navbar2_component w-nav"
      data-collapse="medium"
      data-animation="default"
      data-duration="400"
      data-easing="ease"
      data-easing2="ease"
      role="banner"
    >
      <div className="navbar2_container">
        <a href="/" aria-current="page" className="navbar2_logo-link w-nav-brand w--current">
          <img
            loading="lazy"
            src="https://cdn.prod.website-files.com/6892b48501f46054577063f7/6892b8de93d6fa07de193fea_Sociall%20Logo%20Text%20Only.svg"
            alt="Sociall Logo"
            className="navbar2_logo"
          />
        </a>
        <nav
          role="navigation"
          className={`navbar2_menu is-page-height-tablet w-nav-menu ${isMenuOpen ? 'w--open' : ''}`}
        >
          <a href="/features" className="navbar2_link w-nav-link">
            Features
          </a>
          <a href="/membership" className="navbar2_link w-nav-link">
            Membership
          </a>
          <a href="/about-us" className="navbar2_link w-nav-link">
            About
          </a>
        </nav>
        <div className="navbar2_button-wrapper">
          <a href="/signin" className="link-block marg hide-m w-inline-block">
            <p className="btn">Signin</p>
          </a>
          <div
            className={`navbar2_menu-button w-nav-button ${isMenuOpen ? 'w--open' : ''}`}
            onClick={toggleMenu}
            aria-label="menu"
            role="button"
            tabIndex={0}
          >
            <div className="menu-icon2">
              <div className="menu-icon2_line-top"></div>
              <div className="menu-icon2_line-middle">
                <div className="menu-icon2_line-middle-inner"></div>
              </div>
              <div className="menu-icon2_line-bottom"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
