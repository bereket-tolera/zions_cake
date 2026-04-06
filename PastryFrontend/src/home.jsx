import React from 'react';
import { Link } from 'react-router-dom';
import Header from './header';
import Contact from './contact';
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
    return (
        <div className="home">
            <Header currentPage="home" />

            <section className="hero">
                <div className="hero-content">
                    <h1>Handcrafted with Love</h1>
                    <p>Cakes, coffee, and sweet moments — made just for you.</p>
                    <div className="hero-actions">
                        <Link to="/menu" className="btn-hero-primary">View Menu</Link>
                        <Link to="/order" className="btn-hero-secondary">Order a Cake</Link>
                    </div>
                </div>
            </section>

            <section className="gallery">
                <h2>Our Creations</h2>
                <div className="scrollable-list">
                    {galleryImages.map((image, index) => (
                        <div key={index} className="gallery-item">
                            <img src={image} alt={`Creation ${index + 1}`} />
                        </div>
                    ))}
                </div>
            </section>

            <section className="what-we-serve">
                <h2>What We Serve</h2>
                <div className="serve-cards">
                    <div className="serve-card">
                        <span>🎂</span>
                        <h3>Custom Cakes</h3>
                        <p>Birthday, wedding, anniversary — any occasion, any design.</p>
                        <Link to="/order">Order Now</Link>
                    </div>
                    <div className="serve-card">
                        <span>☕</span>
                        <h3>Coffee & Drinks</h3>
                        <p>Espresso, matcha latte, cappuccino and more.</p>
                        <Link to="/menu">See Menu</Link>
                    </div>
                    <div className="serve-card">
                        <span>🍦</span>
                        <h3>Ice Cream</h3>
                        <p>Creamy scoops in classic and seasonal flavors.</p>
                        <Link to="/menu">See Menu</Link>
                    </div>
                </div>
            </section>

            <Contact />
        </div>
    );
}

export default Home;
