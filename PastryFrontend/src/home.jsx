import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from './header';
import Footer from './footer';
import Contact from './contact';
import { useScrollReveal } from './hooks/useScrollReveal';
import './home.css';
import cakes from './9d2593780fe22eba7acf1ea6e9e57110.jpg';
import strawberry from './strawberrycheese.jpg';
import chocolate from './chocolate.jpg';
import purple from './purple ombre cake.jpg';
import birthday from './birthday.jpg';
import wedding from './wedding.jpg';
import romantic from './romantic.jpg';
import reveal from './reveal.jpg';

const galleryImages = [cakes, strawberry, chocolate, purple, birthday, romantic, wedding, reveal];

function Home() {
    const galleryRef = useScrollReveal();
    const serveRef   = useScrollReveal();
    const contactRef = useScrollReveal();

    useEffect(() => { document.title = "Zion's Pastry — Handcrafted Cakes & Coffee"; }, []);

    return (
        <div className="home">
            <Header currentPage="home" />

            <section className="hero">
                <div className="hero-orb hero-orb-1"></div>
                <div className="hero-orb hero-orb-2"></div>
                <div className="hero-orb hero-orb-3"></div>
                <div className="hero-orb hero-orb-4"></div>
                <div className="hero-content">
                    <span className="hero-eyebrow">✦ Zion's Pastry ✦</span>
                    <h1>Baked with <em>Love</em>,<br />Served with Joy</h1>
                    <p>Handcrafted cakes, artisan coffee, and sweet creations made fresh every day.</p>
                    <div className="hero-actions">
                        <Link to="/menu" className="btn-hero-primary">Explore Menu</Link>
                        <Link to="/order" className="btn-hero-secondary">Order a Cake</Link>
                    </div>
                </div>
            </section>

            <section className="gallery" ref={galleryRef}>
                <div className="section-title">
                    <h2>Our Creations</h2>
                    <p>A glimpse into our sweet world</p>
                </div>
                <div className="scrollable-list">
                    {galleryImages.map((image, index) => (
                        <div key={index} className="gallery-item">
                            <img src={image} alt={`Creation ${index + 1}`} />
                        </div>
                    ))}
                </div>
            </section>

            <section className="what-we-serve" ref={serveRef}>
                <div className="section-title">
                    <h2>What We Offer</h2>
                    <p>Something sweet for every moment</p>
                </div>
                <div className="serve-cards">
                    {[
                        { icon: '🎂', title: 'Custom Cakes', desc: 'Birthday, wedding, anniversary — any occasion, any design, made to order.', link: '/order', cta: 'Order Now' },
                        { icon: '☕', title: 'Coffee & Drinks', desc: 'Espresso, matcha latte, cappuccino and more to complement your treat.', link: '/menu', cta: 'See Menu' },
                        { icon: '🍦', title: 'Ice Cream', desc: 'Creamy scoops in classic and seasonal flavors, made in-house.', link: '/menu', cta: 'See Menu' },
                    ].map((card, i) => (
                        <div key={i} className="serve-card reveal" style={{ transitionDelay: `${i * 0.12}s` }}>
                            <div className="serve-card-icon">{card.icon}</div>
                            <h3>{card.title}</h3>
                            <p>{card.desc}</p>
                            <Link to={card.link}>{card.cta}</Link>
                        </div>
                    ))}
                </div>
            </section>

            <div ref={contactRef} className="reveal">
                <Contact />
            </div>

            <Footer />
        </div>
    );
}

export default Home;
