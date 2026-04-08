import React, { useEffect, useState } from 'react';
import Header from './header';
import Footer from './footer';
import Contact from './contact';
import { getMenuItems, getBranches } from './services/api';
import { useCart } from './context/CartContext';
import { useScrollReveal } from './hooks/useScrollReveal';
import './menu.css';

function SkeletonCards() {
    return (
        <div className="scrollable-list">
            {[1,2,3,4].map(i => (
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

function MenuItemCard({ item }) {
    const { addItem, items } = useCart();
    const inCart = items.find(i => i.menuItemId === item.id);

    const handleAdd = () => addItem({
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
    });

    return (
        <div className="menu-item">
            <div className="menu-item-img-wrap">
                {item.imageUrl
                    ? <img src={item.imageUrl} alt={item.name} />
                    : <div className="menu-item-no-img">🎂</div>}
            </div>
            <div className="menu-item-body">
                <h3>{item.name}</h3>
                <p>{item.ingredients}</p>
                <div className="menu-item-footer">
                    <span className="price">${parseFloat(item.price).toFixed(2)}</span>
                    <button className="add-to-cart-btn" onClick={handleAdd}>
                        {inCart ? `In Cart (${inCart.quantity})` : '+ Add'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function Menu() {
    const [drinks, setDrinks]       = useState([]);
    const [cakes, setCakes]         = useState([]);
    const [iceCreams, setIceCreams] = useState([]);
    const [loading, setLoading]     = useState(true);
    const [error, setError]         = useState(null);
    const [branches, setBranches]   = useState([]);
    const [selectedBranch, setSelectedBranch] = useState('');

    const drinksRef = useScrollReveal();
    const cakesRef  = useScrollReveal();
    const iceRef    = useScrollReveal();

    useEffect(() => {
        document.title = "Menu — Zion's Pastry";
        getBranches().then(r => {
            setBranches(r.data);
            if (r.data.length > 0) setSelectedBranch(r.data[0].id);
        });
    }, []);

    useEffect(() => {
        if (!selectedBranch) return;
        setLoading(true);
        Promise.all([
            getMenuItems('Drink', selectedBranch),
            getMenuItems('Cake', selectedBranch),
            getMenuItems('IceCream', selectedBranch)
        ])
            .then(([d, c, i]) => { setDrinks(d.data); setCakes(c.data); setIceCreams(i.data); })
            .catch(() => setError('Failed to load menu.'))
            .finally(() => setLoading(false));
    }, [selectedBranch]);

    const renderItems = (items) => (
        <div className="scrollable-list">
            {items.length === 0 && <p className="empty-msg">Coming soon...</p>}
            {items.map(item => <MenuItemCard key={item.id} item={item} />)}
        </div>
    );

    return (
        <div className="menu">
            <Header currentPage="menu" />
            <div className="menu-hero">
                <h1>Our Menu</h1>
                <p>Fresh, handcrafted, and made with love — add to cart and checkout</p>
                {branches.length > 1 && (
                    <div className="branch-selector">
                        <label>Select Branch:</label>
                        <select value={selectedBranch} onChange={e => setSelectedBranch(e.target.value)}>
                            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                    </div>
                )}
            </div>

            <div className="menu-body">
                {error && <p className="error-msg">{error}</p>}

                <section className="menu-category" ref={drinksRef}>
                    <div className="category-header"><h2>☕ Drinks</h2><div className="category-line"></div></div>
                    {loading ? <SkeletonCards /> : renderItems(drinks)}
                </section>

                <section className="menu-category" ref={cakesRef}>
                    <div className="category-header"><h2>🎂 Cakes</h2><div className="category-line"></div></div>
                    {loading ? <SkeletonCards /> : renderItems(cakes)}
                </section>

                <section className="menu-category" ref={iceRef}>
                    <div className="category-header"><h2>🍦 Ice Creams</h2><div className="category-line"></div></div>
                    {loading ? <SkeletonCards /> : renderItems(iceCreams)}
                </section>
            </div>

            <Contact />
            <Footer />
        </div>
    );
}

export default Menu;
