import React, { useState } from 'react';
import { sendContactMessage } from './services/api';
import './contact.css';

function Contact() {
    const [form, setForm] = useState({ name: '', phone: '', message: '' });
    const [status, setStatus] = useState(null); // 'success' | 'error' | null
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setStatus(null);
        try {
            await sendContactMessage(form);
            setStatus('success');
            setForm({ name: '', phone: '', message: '' });
        } catch {
            setStatus('error');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div id="contact-section" className="contact">
            <h2>Contact Us</h2>
            <p>Phone: (+251) 967125826</p>
            <p>Location: Lebu Mebrat Haile</p>
            <p>Follow us:</p>
            <ul>
                <li><a href="https://www.instagram.com/bebaw_t" target="_blank" rel="noreferrer">Instagram</a></li>
                <li><a href="https://t.me/recardo_jaden" target="_blank" rel="noreferrer">Telegram</a></li>
            </ul>

            <form className="contact-form" onSubmit={handleSubmit}>
                <h3>Send us a message</h3>
                <input
                    type="text"
                    name="name"
                    placeholder="Your name"
                    value={form.name}
                    onChange={handleChange}
                    required
                />
                <input
                    type="text"
                    name="phone"
                    placeholder="Your phone number"
                    value={form.phone}
                    onChange={handleChange}
                    required
                />
                <textarea
                    name="message"
                    placeholder="Your message"
                    rows={4}
                    value={form.message}
                    onChange={handleChange}
                    required
                />
                <button type="submit" disabled={submitting}>
                    {submitting ? 'Sending...' : 'Send Message'}
                </button>
                {status === 'success' && <p className="form-success">Message sent successfully!</p>}
                {status === 'error' && <p className="form-error">Failed to send. Please try again.</p>}
            </form>
        </div>
    );
}

export default Contact;
