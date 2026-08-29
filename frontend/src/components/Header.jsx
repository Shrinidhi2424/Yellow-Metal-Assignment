import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { fetchLoanSchemes } from '../api/apiClient';

/**
 * Header Component
 * Top navigation bar featuring Yellow Metal branding, live gold market rate ticker,
 * and routed navigation links.
 */
const Header = () => {
  const [goldRate, setGoldRate] = useState(6500);

  useEffect(() => {
    let isMounted = true;
    fetchLoanSchemes()
      .then((res) => {
        if (isMounted && res && res.meta && res.meta.goldPricePerGramINR) {
          setGoldRate(res.meta.goldPricePerGramINR);
        }
      })
      .catch(() => {
        // Fallback to default rate if offline
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">
        {/* Brand Section */}
        <Link to="/" className="brand-container">
          <div className="brand-logo" aria-label="Yellow Metal Logo">
            YM
          </div>
          <div className="brand-info">
            <div className="brand-title">
              Yellow <span className="text-gold">Metal</span>
            </div>
            <div className="brand-subtitle">
              NBFC Gold Loan Portal
            </div>
          </div>
        </Link>

        {/* Right Section: Ticker & Navigation */}
        <div className="header-right">
          {/* Live Gold Price Reference */}
          <div className="gold-ticker" title="Active 24K Pure Gold valuation rate per gram">
            <span className="gold-ticker-dot"></span>
            <span>24K Gold: <strong>₹{goldRate.toLocaleString('en-IN')}/g</strong></span>
          </div>

          {/* Navigation Links */}
          <nav className="nav-links" aria-label="Main Navigation">
            <NavLink
              to="/"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              end
            >
              Apply for Loan
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              Partner Dashboard
            </NavLink>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
