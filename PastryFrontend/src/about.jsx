import React from 'react';
import Header from './header';
import Contact from './contact';
import './about.css';

function About() {
    return (
        <div className="about">
            <Header currentPage="about" />

            <section className="about-hero">
                <h1>About Zion's Pastry</h1>
                <p>Handcrafted with love, served with joy.</p>
            </section>

            <section className="about-story">
                <h2>Our Story</h2>
                <p>
                    Zion's Pastry was born from a deep passion for baking and a desire to bring
                    people together through the joy of sweet creations. What started as a small
                    home kitchen has grown into a beloved pastry house in Lebu Mebrat Haile.
                </p>
                <p>
                    Every cake we bake, every cup we brew, is made with the finest ingredients
                    and a whole lot of heart. We believe that great food creates great memories.
                </p>
            </section>

            <section className="about-values">
                <div className="value-card">
                    <span className="value-icon">🎂</span>
                    <h3>Handcrafted</h3>
                    <p>Every item is made fresh by hand, never mass-produced.</p>
                </div>
                <div className="value-card">
                    <span className="value-icon">🌿</span>
                    <h3>Quality Ingredients</h3>
                    <p>We use only the best ingredients for every recipe.</p>
                </div>
                <div className="value-card">
                    <span className="value-icon">💛</span>
                    <h3>Made with Love</h3>
                    <p>Passion goes into every single creation we make.</p>
                </div>
                <div className="value-card">
                    <span className="value-icon">🎉</span>
                    <h3>Custom Orders</h3>
                    <p>We bring your dream cake to life for any occasion.</p>
                </div>
            </section>

            <Contact />
        </div>
    );
}

export default About;
