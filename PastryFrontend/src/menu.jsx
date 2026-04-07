import React, { useEffect, useState } from 'react';
import Header from './header';
import Footer from './footer';
import Contact from './contact';
import { getMenuItems } from './services/api';
import { useScrollReveal } from './hooks/useScrollReveal';
import './menu.css';

function SkeletonCards() {
    return (
        <div className="scrollable-list">
            {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton-card">
                    <div className="skeleton skeleton-img"></div>
                    <div className="skeleton-body">
                        <div className="skeleton skeleton-line"></div>
                        <div className="skeleton skeleton-line short"></div>
                        <div className="skeleton skeleton-line price"></div>
                    </div>
                </div>
            ))}
        </div>
    );
}

function Menu() {
    const [drinks, setDrinks]     = useState([]);
    const [cakes, setCakes]       = useState([]);
    const [iceCreams, setIceCreams] = useState([]);
    const [loading, setLoading]   = useState(true);
    const [error, setError]       = useState(null);

    const drinksRef  = useScrollReveal();
    const cakesRef   = useScrollReveal();
    const iceRef     = useScrollReveal();

    useEffect(() => {
        document.title = "Menu — Zion's Pastry";
        const fetchMenu = async () => {
            try {
                const [dRes, cRes, iRes] = await Promise.all([
                    getMenuItems('Drink'), getMenuItems('Cake'), getMenuItems('IceCream'),
                ]);
                setDrinks(dRes.data); setCakes(cRes.data); setIceCreams(iRes.data);
            } catch { setError('Failed to load menu. Please try again later.'); }
            finally { setLoading(false); }
        };
        fetchMenu();
    }, []);

    const renderItems = (items) => (
        <div className="scrollable-list">
            {items.length === 0 && <p className="empty-msg">Coming soon...</p>}
            {items.map((item) => (
                <div key={item.id} className="menu-item">
                    <div className="menu-item-img-wrap">
                        {item.imageUrl
                            ? <img src={item.imageUrl} alt={item.name} />
                            : <div className="menu-item-no-img">🎂</div>}
                    </div>
                    <div className="menu-item-body">
                        <h3>{item.name}</h3>
                        <p>{item.ingredients}</p>
                        <span className="price">${parseFloat(item.price).toFixed(2)}</span>
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <div className="menu">
            <Header currentPage="menu" />
            <div className="menu-hero">
                <h1>Our Menu</h1>
                <p>Fresh, handcrafted, and made with love</p>
            </div>

            <div className="menu-body">
                {error && <p className="error-msg">{error}</p>}

                <section className="menu-category" ref={drinksRef}>
                    <div className="category-header">
                        <h2>☕ Drinks</h2><div className="category-line"></div>
                    </div>
                    {loading ? <SkeletonCards /> : renderItems(drinks)}
                </section>

                <section className="menu-category" ref={cakesRef}>
                    <div className="category-header">
                        <h2>🎂 Cakes</h2><div className="category-line"></div>
                    </div>
                    {loading ? <SkeletonCards /> : renderItems(cakes)}
                </section>

                <section className="menu-category" ref={iceRef}>
                    <div className="category-header">
                        <h2>🍦 Ice Creams</h2><div className="category-line"></div>
                    </div>
                    {loading ? <SkeletonCards /> : renderItems(iceCreams)}
                </section>
            </div>

            <Contact />
            <Footer />
        </div>
    );
}

export default Menu;
