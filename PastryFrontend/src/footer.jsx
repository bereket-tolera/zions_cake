import React from 'react';
import { Link } from 'react-router-dom';
import { Link as ScrollLink } from 'react-scroll';
import './footer.css';

function Footer() {
    const year = new Date().getFullYear();
    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-brand">
                    <h2>ZION'S PASTRY</h2>
                    <p>Handcrafted with love, served with joy.</p>
                    <div className="footer-socials">
                        <a href="https://www.instagram.com/bebaw_t" target="_blank" rel="noreferrer">Instagram</a>
                        <a href="https://t.me/recardo_jaden" target="_blank" rel="noreferrer">Telegram</a>
                    </div>
                </div>

                <div className="footer-col">
                    <h4>Navigate</h4>
                    <ul>
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/menu">Menu</Link></li>
                        <li><Link to="/order">Order a Cake</Link></li>
                        <li><Link to="/about">About</Link></li>
                        <li><ScrollLink to="contact-section" smooth duration={500}>Contact</ScrollLink></li>
                    </ul>
                </div>

                <div className="footer-col">
                    <h4>Hours</h4>
                    <ul className="hours-list">
                        <li><span>Mon – Fri</span><span>8:00 AM – 8:00 PM</span></li>
                        <li><span>Saturday</span><span>9:00 AM – 9:00 PM</span></li>
                        <li><span>Sunday</span><span>10:00 AM – 6:00 PM</span></li>
                    </ul>
                </div>

                <div className="footer-col">
                    <h4>Find Us</h4>
                    <p className="footer-address">Lebu Mebrat Haile<br />Addis Ababa, Ethiopia</p>
                    <p className="footer-phone">(+251) 967 125 826</p>
                </div>
            </div>

            <div className="footer-bottom">
                <p>© {year} Zion's Pastry. All rights reserved.</p>
            </div>
        </footer>
    );
}

export default Footer;
