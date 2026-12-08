import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Globe, ShieldCheck, ArrowUp, ArrowUpRight, User } from 'lucide-react';
import './Footer.css';

export default function Footer() {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="ebury-style-footer">
            {/* GIANT BACKGROUND WATERMARK BRAND TEXT */}
            <div className="footer-bg-watermark" aria-hidden="true">
                PRINCE AC
            </div>

            <div className="footer-content-container">
                {/* MULTI-COLUMN LINKS GRID */}
                <div className="footer-columns-grid">
                    {/* COL 1: HVAC Services & Product Categories */}
                    <div className="footer-col-section">
                        <h2 className="footer-col-heading">HVAC SERVICES & PRODUCTS</h2>
                        <ul className="footer-menu-list">
                            <li><Link to="/products?category=Ductable%20AC" onClick={scrollToTop}>Ductable AC Systems</Link></li>
                            <li><Link to="/products?category=Package%20AC" onClick={scrollToTop}>Package AC Systems</Link></li>
                            <li><Link to="/products?category=VRF%20Systems" onClick={scrollToTop}>VRF / VRV Systems</Link></li>
                            <li><Link to="/products?category=Split%20AC" onClick={scrollToTop}>Split AC (Inverter Units)</Link></li>
                            <li><Link to="/products?category=Cassette%20AC" onClick={scrollToTop}>Cassette AC (1-Way & 4-Way)</Link></li>
                            <li><Link to="/products?category=Chiller%20Systems" onClick={scrollToTop}>Chiller Plant Systems</Link></li>
                        </ul>
                    </div>

                    {/* COL 2: Sectors We Serve */}
                    <div className="footer-col-section">
                        <h2 className="footer-col-heading">CLIENTS & SECTORS</h2>
                        <ul className="footer-menu-list">
                            <li><Link to="/clients" onClick={scrollToTop}>Our Valued Clients</Link></li>
                            <li><Link to="/clients" onClick={scrollToTop}>Residential Homes & Villas</Link></li>
                            <li><Link to="/clients" onClick={scrollToTop}>Commercial Offices</Link></li>
                            <li><Link to="/clients" onClick={scrollToTop}>Hotels & Hospitals</Link></li>
                        </ul>
                    </div>

                    {/* COL 3: Quick Navigation (Same links as Navbar) */}
                    <div className="footer-col-section">
                        <h2 className="footer-col-heading">QUICK NAVIGATION</h2>
                        <ul className="footer-menu-list">
                            <li><Link to="/" onClick={scrollToTop}>Home</Link></li>
                            <li><Link to="/about" onClick={scrollToTop}>About</Link></li>
                            <li><Link to="/services" onClick={scrollToTop}>Services</Link></li>
                            <li><Link to="/products" onClick={scrollToTop}>Products</Link></li>
                            <li><Link to="/clients" onClick={scrollToTop}>Clients</Link></li>
                            <li><Link to="/contact" onClick={scrollToTop}>Contact</Link></li>
                        </ul>
                    </div>

                    {/* COL 4: Connect & Support */}
                    <div className="footer-col-section">
                        <h2 className="footer-col-heading">CONNECT & DISPATCH</h2>
                        <ul className="footer-menu-list">
                            <li>
                                <a href="tel:+917990326270" className="contact-link highlight-owner">
                                    <Phone size={18} /> <span className="owner-phone-name">+91 79903 26270</span>
                                </a>
                            </li>
                            <li>
                                <a href="tel:+918347446858" className="contact-link highlight-owner">
                                    <Phone size={18} /> <span className="owner-phone-name">+91 83474 46858</span>
                                </a>
                            </li>
                            <li>
                                <a href="mailto:Princeac2017@gmail.com" className="contact-link">
                                    <Mail size={18} /> Princeac2017@gmail.com
                                </a>
                            </li>
                            <li>
                                <a
                                    href="https://www.google.com/maps/search/?api=1&query=Lotus+Empire+Office+207+2nd+Floor+Mira+Nagar+Road+Corner+Raiya+Road+Rajkot+360007"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="contact-link"
                                >
                                    <MapPin size={18} /> Office 207, 2nd Floor, Lotus Empire, Mira Nagar Corner, Raiya Road, Rajkot - 360007
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>



                {/* BOTTOM LEGAL & CERTIFICATION ROW */}
                <div className="footer-bottom-legal-row">
                    <div className="legal-left-block">
                        <div className="legal-links-inline">
                            <span className="copy-label">© 2026 PRINCE AC SERVICES — HARSHAD PATEL</span>
                            <a href="#privacy">Privacy Policy</a>
                            <a href="#terms">Terms of Service</a>
                            <a href="#warranty">Warranty Notice</a>
                        </div>
                        <p className="legal-disclaimer-text">
                            PRINCE AC SERVICES by Harshad Patel provides certified residential and commercial HVAC installation, gas refilling, and rapid diagnostic services across Rajkot and Gujarat. All trademarks belong to their respective owners.
                        </p>
                    </div>

                    <div className="legal-right-badges">
                        <a
                            href="https://www.instagram.com/princeac74?igsh=MWk4NjQ0ejl6OGdheQ=="
                            target="_blank"
                            rel="noopener noreferrer"
                            className="footer-instagram-icon-only"
                            aria-label="Instagram"
                            title="Follow Prince AC on Instagram"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                            </svg>
                        </a>

                        <div className="badge-lang-selector">
                            <Globe size={18} /> EN
                        </div>

                        <div className="cert-box-badge">
                            <ShieldCheck size={22} color="#0F6A67" />
                            <div>
                                <div className="cert-badge-title">ISO 9001</div>
                                <div className="cert-badge-sub">QUALITY CERTIFIED</div>
                            </div>
                        </div>

                        <div className="cert-box-badge border-cyan">
                            <div className="cert-badge-title">EPA UNIVERSAL</div>
                            <div className="cert-badge-sub">SECTION 608</div>
                        </div>

                        <button
                            onClick={scrollToTop}
                            className="footer-back-to-top-btn-only"
                            aria-label="Scroll back to hero section"
                            title="Back to Hero Section"
                        >
                            <ArrowUp size={24} strokeWidth={2.5} />
                        </button>
                    </div>
                </div>
            </div>
        </footer>
    );
}
