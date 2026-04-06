import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Link as ScrollLink } from 'react-scroll';
import './header.css';

const NAV_LINKS = [
    { label: 'Home', to: '/' },
    { label: 'Menu', to: '/menu' },
    { label: 'Order a Cake', to: '/order' },
    { label: 'About', to: '/about' },
];

function Header({ currentPage }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const toggleMenu = () => setMenuOpen(!menuOpen);

    return (
        <header className="header">
            <div className="header-brand">ZION'S PASTRY</div>

            <div className="menu-icon" onClick={toggleMenu} aria-label="Toggle menu">
                <span className={`hamburger ${menuOpen ? 'open' : ''}`}></span>
            </div>

            <nav className={`nav ${menuOpen ? 'open' : ''}`}>
                <ul>
                    {NAV_LINKS.map(({ label, to }) => {
                        const isActive = currentPage === label.toLowerCase().replace(/ /g, '-');
                        return (
                            <li key={label}>
                                <Link to={to} className={isActive ? 'active' : ''} onClick={() => setMenuOpen(false)}>
                                    {label}
                                </Link>
                            </li>
                        );
                    })}
                    <li>
                        <ScrollLink to="contact-section" smooth duration={500}
                            onClick={() => setMenuOpen(false)} className="nav-contact">
                            Contact
                        </ScrollLink>
                    </li>
                </ul>
            </nav>
        </header>
    );
}

export default Header;
