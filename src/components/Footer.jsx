import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin, Smartphone, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  const footerLinks = {
    'About Snoonu': ['About Us', 'Careers', 'Partner With Us', 'Blog'],
    'Get Help': ['FAQs', 'Contact Us', 'Privacy Policy', 'Terms & Conditions'],
    'Snoonu Services': ['Food Delivery', 'Grocery', 'Pharmacy', 'S City'],
    'Cities': ['Doha', 'Al Wakrah', 'Al Khor', 'Lusail'],
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Top Section */}
        <div className="footer-top">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <div className="footer-logo-icon">S</div>
              <span className="footer-logo-text">snoonu</span>
            </div>
            <p className="footer-description">
              Qatar's favorite delivery app. Order food, groceries, and more — delivered fast to your door.
            </p>
            <div className="footer-social">
              <a href="#" className="footer-social-link"><Facebook size={18} /></a>
              <a href="#" className="footer-social-link"><Twitter size={18} /></a>
              <a href="#" className="footer-social-link"><Instagram size={18} /></a>
              <a href="#" className="footer-social-link"><Youtube size={18} /></a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title} className="footer-column">
              <h4>{title}</h4>
              <ul className="footer-links">
                {links.map((link) => (
                  <li key={link}><a href="#">{link}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Middle Section */}
        <div className="footer-middle">
          {/* App Download */}
          <div className="footer-app">
            <h5><Smartphone size={18} /> Download the App</h5>
            <div className="footer-app-buttons">
              <button className="footer-app-btn">
                <span className="footer-app-btn-icon">🍎</span>
                <div className="footer-app-btn-text">
                  <span>Download on the</span>
                  <strong>App Store</strong>
                </div>
              </button>
              <button className="footer-app-btn">
                <span className="footer-app-btn-icon">▶️</span>
                <div className="footer-app-btn-text">
                  <span>Get it on</span>
                  <strong>Google Play</strong>
                </div>
              </button>
            </div>
          </div>

          {/* Contact */}
          <div className="footer-contact">
            <h5>Contact Us</h5>
            <div className="footer-contact-list">
              <a href="#" className="footer-contact-item">
                <div className="footer-contact-icon"><Mail size={16} /></div>
                support@snoonu.com
              </a>
              <a href="#" className="footer-contact-item">
                <div className="footer-contact-icon"><Phone size={16} /></div>
                +974 4000 1111
              </a>
              <a href="#" className="footer-contact-item">
                <div className="footer-contact-icon"><MapPin size={16} /></div>
                Doha, Qatar
              </a>
            </div>
          </div>

          {/* Payment */}
          <div className="footer-payment">
            <h5>We Accept</h5>
            <div className="footer-payment-methods">
              <div className="payment-card mastercard">MC</div>
              <div className="payment-card visa">VISA</div>
            </div>
          </div>
        </div>

        {/* Live Simulation - Hackathon Demo Entry Point */}
        <div className="footer-dispatch">
          <Link to="/live-simulation" className="footer-dispatch-link featured">
            <Truck size={18} />
            <span>🚦 Live Operations Simulation</span>
            <span className="dispatch-badge pulse">DEMO</span>
          </Link>
        </div>

        {/* Bottom Section */}
        <div className="footer-bottom">
          <p className="footer-copyright">© 2026 Snoonu. All rights reserved.</p>
          <p className="footer-made">Made with <span>❤️</span> in Qatar</p>
        </div>
      </div>
    </footer>
  );
}
