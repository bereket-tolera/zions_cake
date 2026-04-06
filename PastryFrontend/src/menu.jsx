import React, { useEffect, useState } from 'react';
import Header from './header';
import Contact from './contact';
import { getMenuItems } from './services/api';
import './menu.css';

function Menu() {
    const [drinks, setDrinks] = useState([]);
    const [cakes, setCakes] = useState([]);
    const [iceCreams, setIceCreams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const [drinksRes, cakesRes, iceRes] = await Promise.all([
                    getMenuItems('Drink'),
                    getMenuItems('Cake'),
                    getMenuItems('IceCream'),
                ]);
                setDrinks(drinksRes.data);
                setCakes(cakesRes.data);
                setIceCreams(iceRes.data);
            } catch {
                setError('Failed to load menu. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        fetchMenu();
    }, []);

    const renderItems = (items) => (
        <div className="scrollable-list">
            {items.length === 0 && <p className="empty-msg">Coming soon...</p>}
            {items.map((item) => (
                <div key={item.id} className="menu-item">
                    {item.imageUrl && <img src={item.imageUrl} alt={item.name} />}
                    <h3>{item.name}</h3>
                    <p>Ingredients: {item.ingredients}</p>
                    <p className="price">${parseFloat(item.price).toFixed(2)}</p>
                </div>
            ))}
        </div>
    );

    return (
        <div className="menu">
            <Header currentPage="menu" />
            <h1>Our Menu</h1>

            {loading && <p className="loading">Loading menu...</p>}
            {error && <p className="error-msg">{error}</p>}

            {!loading && !error && (
                <>
                    <section className="menu-category">
                        <h2>Drinks</h2>
                        {renderItems(drinks)}
                    </section>
                    <section className="menu-category">
                        <h2>Cakes</h2>
                        {renderItems(cakes)}
                    </section>
                    <section className="menu-category">
                        <h2>Ice Creams</h2>
                        {renderItems(iceCreams)}
                    </section>
                </>
            )}

            <Contact />
        </div>
    );
}

export default Menu;
