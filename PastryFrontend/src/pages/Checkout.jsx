import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../header';
import Footer from '../footer';
import { useCart } from '../context/CartContext';
import { getBranches, placeOrder } from '../services/api';
import './Checkout.css';

function Checkout() {
    const { items, total, clearCart } = useCart();
    const navigate = useNavigate();
    const [branches, setBranches] = useState([]);
    const [form, setForm] = useState({
        customerName: '', customerPhone: '',
        deliveryType: 'Pickup', deliveryAddress: '',
        notes: '', branchId: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        document.title = "Checkout — Zion's Pastry";
        getBranches().then(r => {
            setBranches(r.data);
            if (r.data.length > 0) setForm(f => ({ ...f, branchId: r.data[0].id }));
        });
    }, []);

    useEffect(() => {
        if (items.length === 0) navigate('/menu');
    }, [items, navigate]);

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async e => {
        e.preventDefault();
        setSubmitting(true); setError(null);
        try {
            const payload = {
                customerName: form.customerName,
                customerPhone: form.customerPhone,
                items: items.map(i => ({
                    menuItemId: i.menuItemId,
                    name: i.name,
                    quantity: i.quantity,
                    price: i.price
                })),
                deliveryType: form.deliveryType,
                deliveryAddress: form.deliveryType === 'Delivery' ? form.deliveryAddress : null,
                notes: form.notes || null,
                branchId: parseInt(form.branchId)
            };
            const res = await placeOrder(payload);
            clearCart();
            navigate(`/order-confirmation/${res.data.orderNumber}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to place order. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="checkout-page">
            <Header currentPage="checkout" />
            <div className="checkout-hero">
                <h1>Checkout</h1>
                <p>Almost there — fill in your details to complete your order</p>
            </div>

            <div className="checkout-container">
                <div className="checkout-grid">
                    {/* Order Summary */}
                    <div className="order-summary">
                        <h2>Order Summary</h2>
                        <div className="summary-items">
                            {items.map(item => (
                                <div key={item.menuItemId} className="summary-item">
                                    <div className="summary-item-info">
                                        <span className="summary-item-name">{item.name}</span>
                                        <span className="summary-item-qty">× {item.quantity}</span>
                                    </div>
                                    <span className="summary-item-price">
                                        ${(item.price * item.quantity).toFixed(2)}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="summary-total">
                            <span>Total</span>
                            <span>${total.toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Checkout Form */}
                    <form className="checkout-form" onSubmit={handleSubmit}>
                        <h2>Your Details</h2>

                        {error && <div className="checkout-error">{error}</div>}

                        <div className="form-row">
                            <div className="form-group">
                                <label>Full Name</label>
                                <input name="customerName" value={form.customerName}
                                    onChange={handleChange} required placeholder="Your name" />
                            </div>
                            <div className="form-group">
                                <label>Phone Number</label>
                                <input name="customerPhone" value={form.customerPhone}
                                    onChange={handleChange} required placeholder="+251..." />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Branch</label>
                            <select name="branchId" value={form.branchId} onChange={handleChange} required>
                                {branches.map(b => (
                                    <option key={b.id} value={b.id}>{b.name} — {b.address}</option>
                                ))}
                            </select>
                            {form.branchId && (() => {
                                const selected = branches.find(b => String(b.id) === String(form.branchId));
                                return selected?.openingHours ? (
                                    <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#6b3a4e', fontStyle: 'italic' }}>
                                        🕐 {selected.openingHours}
                                    </p>
                                ) : null;
                            })()}
                        </div>

                        <div className="form-group">
                            <label>Delivery Type</label>
                            <div className="delivery-options">
                                {['Pickup', 'Delivery'].map(type => (
                                    <label key={type} className={`delivery-option ${form.deliveryType === type ? 'selected' : ''}`}>
                                        <input type="radio" name="deliveryType" value={type}
                                            checked={form.deliveryType === type} onChange={handleChange} />
                                        {type === 'Pickup' ? '🏪 Pickup from Branch' : '🚚 Delivery to Address'}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {form.deliveryType === 'Delivery' && (
                            <div className="form-group">
                                <label>Delivery Address</label>
                                <input name="deliveryAddress" value={form.deliveryAddress}
                                    onChange={handleChange} required placeholder="Your full address" />
                            </div>
                        )}

                        <div className="form-group">
                            <label>Notes (optional)</label>
                            <textarea name="notes" value={form.notes} onChange={handleChange}
                                rows={3} placeholder="Any special requests..." />
                        </div>

                        <button type="submit" className="place-order-btn" disabled={submitting}>
                            {submitting ? 'Placing Order...' : `✦ Place Order — $${total.toFixed(2)}`}
                        </button>
                    </form>
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default Checkout;
