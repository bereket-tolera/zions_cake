import React, { useState, useEffect } from 'react';
import Header from './header';
import Footer from './footer';
import { submitCakeRequest, getBranches } from './services/api';
import './order.css';

function Order() {
    const [branches, setBranches] = useState([]);
    const [form, setForm] = useState({
        customerName: '', customerPhone: '', cakeType: 'Birthday',
        size: 'Medium (8")', flavor: '', message: '',
        specialInstructions: '', eventDate: '', branchId: ''
    });
    const [status, setStatus] = useState(null);
    const [orderNumber, setOrderNumber] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        document.title = "Order a Cake — Zion's Pastry";
        getBranches().then(r => {
            setBranches(r.data);
            if (r.data.length > 0) setForm(f => ({ ...f, branchId: r.data[0].id }));
        });
    }, []);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true); setStatus(null);
        try {
            if (!form.branchId) {
                setStatus('error');
                setSubmitting(false);
                return;
            }
            const res = await submitCakeRequest({
                ...form,
                branchId: parseInt(form.branchId),
                eventDate: new Date(form.eventDate).toISOString(),
            });
            setStatus('success');
            setOrderNumber(res.data.orderNumber);
            setForm({ customerName: '', customerPhone: '', cakeType: 'Birthday',
                size: 'Medium (8")', flavor: '', message: '', specialInstructions: '',
                eventDate: '', branchId: branches[0]?.id || '' });
        } catch (err) {
            const msg = err.response?.data?.message || 'Something went wrong. Please try again or call us directly.';
            setStatus(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="order-page">
            <Header currentPage="order-a-cake" />
            <div className="order-hero">
                <h1>Custom Cake Request</h1>
                <p>Tell us your vision and we'll bring it to life</p>
            </div>

            <div className="order-container">
                {status === 'success' && (
                    <div className="alert-success">
                        🎉 Request submitted! Your order number is <strong>{orderNumber}</strong>
                        <br /><a href={`/track?order=${orderNumber}`} style={{ color: '#2d6a4f', fontWeight: 700 }}>Track your order →</a>
                    </div>
                )}
                {status && status !== 'success' && (
                    <div className="alert-error">{status}</div>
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

                    <div className="form-group">
                        <label>Branch</label>
                        <select name="branchId" value={form.branchId} onChange={handleChange} required>
                            {branches.map(b => <option key={b.id} value={b.id}>{b.name} — {b.address}</option>)}
                        </select>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Cake Type</label>
                            <select name="cakeType" value={form.cakeType} onChange={handleChange}>
                                {['Birthday','Wedding','Anniversary','Baby Shower','Custom'].map(t => <option key={t}>{t}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Size</label>
                            <select name="size" value={form.size} onChange={handleChange}>
                                {['Small (6")','Medium (8")','Large (10")','Extra Large (12")'].map(s => <option key={s}>{s}</option>)}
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
                            placeholder="Allergies, design preferences, color themes..." />
                    </div>

                    <button type="submit" className="submit-btn" disabled={submitting}>
                        {submitting ? 'Submitting...' : '✦ Submit Request'}
                    </button>
                </form>
            </div>
            <Footer />
        </div>
    );
}

export default Order;
