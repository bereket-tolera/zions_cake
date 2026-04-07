import React, { useEffect } from 'react';
import Header from './header';
import Footer from './footer';
import Contact from './contact';
import { useScrollReveal } from './hooks/useScrollReveal';
import './about.css';

function About() {
    const storyRef  = useScrollReveal();
    const valuesRef = useScrollReveal();

    useEffect(() => { document.title = "About — Zion's Pastry"; }, []);
    return (
        <div className="about">
            <Header currentPage="about" />

            <section className="about-hero">
                <h1>About Zion's Pastry</h1>
                <p>Where every bite tells a story</p>
            </section>

            <section className="about-story" ref={storyRef}>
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

            <section className="about-values" ref={valuesRef}>
                <h2 className="values-title">What We Stand For</h2>
                <div className="about-values-inner">
                    <div className="value-card">
                        <div className="value-icon">🎂</div>
                        <h3>Handcrafted</h3>
                        <p>Every item is made fresh by hand, never mass-produced.</p>
                    </div>
                    <div className="value-card">
                        <div className="value-icon">🌿</div>
                        <h3>Quality Ingredients</h3>
                        <p>We use only the best ingredients for every recipe.</p>
                    </div>
                    <div className="value-card">
                        <div className="value-icon">💛</div>
                        <h3>Made with Love</h3>
                        <p>Passion goes into every single creation we make.</p>
                    </div>
                    <div className="value-card">
                        <div className="value-icon">🎉</div>
                        <h3>Custom Orders</h3>
                        <p>We bring your dream cake to life for any occasion.</p>
                    </div>
                </div>
            </section>

            <Contact />
            <Footer />
        </div>
    );
}

export default About;
