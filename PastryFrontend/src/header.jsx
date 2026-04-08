import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Link as ScrollLink } from 'react-scroll';
import { useCart } from './context/CartContext';
import CartSidebar from './components/CartSidebar';
import './header.css';

const NAV_LINKS = [
    { label: 'Home', to: '/' },
    { label: 'Menu', to: '/menu' },
    { label: 'Order a Cake', to: '/order' },
    { label: 'About', to: '/about' },
    { label: 'My Orders', to: '/my-orders' },
];

function Header({ currentPage }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const { count } = useCart();
    const toggleMenu = () => setMenuOpen(!menuOpen);

    return (
        <>
            <header className="header">
                <div className="header-brand">ZION'S PASTRY</div>

                <div className="menu-icon" onClick={toggleMenu} aria-label="Toggle menu">
                    <span className={`hamburger ${menuOpen ? 'open' : ''}`}></span>
                </div>

                <nav className={`nav ${menuOpen ? 'open' : ''}`}>
                    <ul>
                        {NAV_LINKS.map(({ label, to }) => (
                            <li key={label}>
                                <Link
                                    to={to}
                                    className={currentPage === label.toLowerCase().replace(/ /g, '-') ? 'active' : ''}
                                    onClick={() => setMenuOpen(false)}
                                >
                                    {label}
                                </Link>
                            </li>
                        ))}
                        <li>
                            <ScrollLink to="contact-section" smooth duration={500}
                                onClick={() => setMenuOpen(false)} className="nav-contact">
                                Contact
                            </ScrollLink>
                        </li>
                        <li>
                            <Link to="/track" className="nav-track" onClick={() => setMenuOpen(false)}>
                                Track Order
                            </Link>
                        </li>
                    </ul>
                </nav>

                <button className="cart-btn" onClick={() => setCartOpen(true)} aria-label="Open cart">
                    🛒
                    {count > 0 && <span className="cart-count">{count}</span>}
                </button>
            </header>

            <CartSidebar open={cartOpen} onClose={() => setCartOpen(false)} />
        </>
    );
}

export default Header;
