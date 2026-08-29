import React from 'react';

/**
 * Footer Component
 * Standard fintech footer with regulatory disclaimers, LTV guidelines, and copyright.
 */
const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-section">
          <div className="footer-logo-row">
            <div className="brand-logo" style={{ width: '28px', height: '28px', fontSize: '0.85rem' }}>
              YM
            </div>
            <span style={{ fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
              Yellow <span className="text-gold">Metal</span>
            </span>
          </div>
          <p className="footer-disclaimer">
            Yellow Metal is a RBI-licensed Non-Banking Financial Company (NBFC). All gold loan valuations strictly enforce statutory regulatory LTV ceilings (maximum 75% loan-to-value ratio on pure gold collateral content).
          </p>
        </div>

        <div className="footer-meta-section">
          <div className="footer-badges-row">
            <span className="badge badge-gold">RBI Compliant</span>
            <span className="badge badge-success">256-bit Encrypted</span>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}>
              75% LTV Cap Enforced
            </span>
          </div>
          <div className="footer-copy">
            &copy; {new Date().getFullYear()} Yellow Metal Technologies Pvt. Ltd. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
