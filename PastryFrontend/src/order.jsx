import React, { useState } from 'react';
import Header from './header';
import { submitCakeRequest } from './services/api';
import './order.css';

function Order() {
    const [form, setForm] = useState({
        customerName: '',
        customerPhone: '',
        cakeType: 'Birthday',
        size: 'Medium',
        flavor: '',
        message: '',
        specialInstructions: '',
        eventDate: '',
    });
    const [status, setStatus] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setStatus(null);
        try {
            await submitCakeRequest({
                ...form,
                eventDate: new Date(form.eventDate).toISOString(),
            });
            setStatus('success');
            setForm({
                customerName: '', customerPhone: '', cakeType: 'Birthday',
                size: 'Medium', flavor: '', message: '', specialInstructions: '', eventDate: '',
            });
        } catch {
            setStatus('error');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="order-page">
            <Header currentPage="order" />
            <div className="order-container">
                <h1>Custom Cake Request</h1>
                <p>Fill in the details below and we'll get back to you to confirm your order.</p>

                {status === 'success' && (
                    <div className="alert-success">
                        Your request has been submitted! We'll contact you soon.
                    </div>
                )}
                {status === 'error' && (
                    <div className="alert-error">
                        Something went wrong. Please try again or call us directly.
                    </div>
                )}

                <form className="order-form" onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Your Name</label>
                            <input type="text" name="customerName" value={form.customerName}
                                onChange={handleChange} required placeholder="Full name" />
                        </div>
                        <div className="form-group">
                            <label>Phone Number</label>
                            <input type="text" name="customerPhone" value={form.customerPhone}
                                onChange={handleChange} required placeholder="+251..." />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Cake Type</label>
                            <select name="cakeType" value={form.cakeType} onChange={handleChange}>
                                <option>Birthday</option>
                                <option>Wedding</option>
                                <option>Anniversary</option>
                                <option>Baby Shower</option>
                                <option>Custom</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Size</label>
                            <select name="size" value={form.size} onChange={handleChange}>
                                <option>Small (6")</option>
                                <option>Medium (8")</option>
                                <option>Large (10")</option>
                                <option>Extra Large (12")</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Flavor</label>
                        <input type="text" name="flavor" value={form.flavor}
                            onChange={handleChange} required placeholder="e.g. Chocolate, Vanilla, Strawberry" />
                    </div>

                    <div className="form-group">
                        <label>Message on Cake (optional)</label>
                        <input type="text" name="message" value={form.message}
                            onChange={handleChange} placeholder="e.g. Happy Birthday Sarah!" />
                    </div>

                    <div className="form-group">
                        <label>Event Date</label>
                        <input type="date" name="eventDate" value={form.eventDate}
                            onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label>Special Instructions (optional)</label>
                        <textarea name="specialInstructions" value={form.specialInstructions}
                            onChange={handleChange} rows={3}
                            placeholder="Any allergies, design preferences, etc." />
                    </div>

                    <button type="submit" className="submit-btn" disabled={submitting}>
                        {submitting ? 'Submitting...' : 'Submit Request'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default Order;
