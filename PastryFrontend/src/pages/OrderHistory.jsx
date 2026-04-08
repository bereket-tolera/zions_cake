import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../header';
import Footer from '../footer';
import { getOrderHistory } from '../services/api';
import './OrderHistory.css';

const STATUS_COLORS = {
    Pending: 'status-pending',
    Confirmed: 'status-confirmed',
    Preparing: 'status-preparing',
    Baking: 'status-baking',
    Ready: 'status-ready',
    OutForDelivery: 'status-outfordelivery',
    Delivered: 'status-delivered',
    Cancelled: 'status-cancelled',
};

function OrderHistory() {
    const [phone, setPhone] = useState('');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    React.useEffect(() => { document.title = "My Orders — Zion's Pastry"; }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        const p = phone.trim();
        if (!p) return;
        setLoading(true); setError(null); setData(null);
        try {
            const res = await getOrderHistory(p);
            setData(res.data);
            if (res.data.orders.length === 0 && res.data.cakeRequests.length === 0) {
                setError('No orders found for this phone number.');
            }
        } catch {
            setError('Failed to look up orders. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const totalCount = data ? data.orders.length + data.cakeRequests.length : 0;

    return (
        <div className="history-page">
            <Header currentPage="my-orders" />
            <div className="history-hero">
                <h1>My Orders</h1>
                <p>Enter your phone number to view all your orders and cake requests</p>
            </div>

            <div className="history-container">
                <form className="history-search" onSubmit={handleSearch}>
                    <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="Your phone number (e.g. +251...)"
                        required
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? 'Searching...' : 'Find Orders'}
                    </button>
                </form>

                {error && <div className="history-error">{error}</div>}

                {data && totalCount > 0 && (
                    <div className="history-results">
                        {/* Regular Orders */}
                        {data.orders.length > 0 && (
                            <div className="history-section">
                                <h2 className="history-section-title">
                                    Menu Orders <span className="history-count">{data.orders.length}</span>
                                </h2>
                                <div className="history-table-wrap">
                                    <table className="history-table">
                                        <thead>
                                            <tr>
                                                <th>Order #</th>
                                                <th>Status</th>
                                                <th>Branch</th>
                                                <th>Delivery</th>
                                                <th>Total</th>
                                                <th>Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.orders.map(order => (
                                                <tr key={order.orderNumber}>
                                                    <td>
                                                        <button
                                                            className="history-order-link"
                                                            onClick={() => navigate(`/track?order=${order.orderNumber}`)}
                                                        >
                                                            {order.orderNumber}
                                                        </button>
                                                    </td>
                                                    <td>
                                                        <span className={`history-badge ${STATUS_COLORS[order.status] || ''}`}>
                                                            {order.status}
                                                        </span>
                                                    </td>
                                                    <td>{order.branchName}</td>
                                                    <td>{order.deliveryType}</td>
                                                    <td className="history-price">${parseFloat(order.totalPrice).toFixed(2)}</td>
                                                    <td className="history-date">{new Date(order.createdAt).toLocaleDateString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Cake Requests */}
                        {data.cakeRequests.length > 0 && (
                            <div className="history-section">
                                <h2 className="history-section-title">
                                    Custom Cake Requests <span className="history-count">{data.cakeRequests.length}</span>
                                </h2>
                                <div className="history-table-wrap">
                                    <table className="history-table">
                                        <thead>
                                            <tr>
                                                <th>Order #</th>
                                                <th>Status</th>
                                                <th>Cake Type</th>
                                                <th>Branch</th>
                                                <th>Event Date</th>
                                                <th>Placed</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.cakeRequests.map(cake => (
                                                <tr key={cake.orderNumber}>
                                                    <td>
                                                        <button
                                                            className="history-order-link"
                                                            onClick={() => navigate(`/track?order=${cake.orderNumber}`)}
                                                        >
                                                            {cake.orderNumber}
                                                        </button>
                                                    </td>
                                                    <td>
                                                        <span className={`history-badge ${STATUS_COLORS[cake.status] || ''}`}>
                                                            {cake.status}
                                                        </span>
                                                    </td>
                                                    <td>{cake.cakeType}</td>
                                                    <td>{cake.branchName}</td>
                                                    <td>{new Date(cake.eventDate).toLocaleDateString()}</td>
                                                    <td className="history-date">{new Date(cake.createdAt).toLocaleDateString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <div className="history-help">
                    <p>Want to track a specific order? <Link to="/track">Track Order</Link></p>
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default OrderHistory;
