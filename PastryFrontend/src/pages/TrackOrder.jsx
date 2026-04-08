import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import * as signalR from '@microsoft/signalr';
import { trackOrder, cancelOrder } from '../services/api';
import { HUB_URL } from '../services/api';
import Header from '../header';
import Footer from '../footer';
import './TrackOrder.css';

const ORDER_STEPS = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'OutForDelivery', 'Delivered'];
const CAKE_STEPS  = ['Pending', 'Confirmed', 'Baking', 'Ready', 'Delivered'];

const STATUS_LABELS = {
    Pending: 'Order Received',
    Confirmed: 'Order Confirmed',
    Preparing: 'Being Prepared',
    Baking: 'Being Baked',
    Ready: 'Ready for Pickup',
    OutForDelivery: 'Out for Delivery',
    Delivered: 'Delivered',
    Cancelled: 'Cancelled',
};

function TrackOrder() {
    const [searchParams] = useSearchParams();
    const [orderNum, setOrderNum] = useState(searchParams.get('order') || '');
    const [input, setInput] = useState(searchParams.get('order') || '');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [liveUpdate, setLiveUpdate] = useState(null);
    const connectionRef = useRef(null);
    const [cancelling, setCancelling] = useState(false);
    const [cancelError, setCancelError] = useState(null);

    useEffect(() => { document.title = "Track Order — Zion's Pastry"; }, []);

    // Auto-search if order number in URL
    useEffect(() => {
        if (orderNum) handleSearch(orderNum);
    }, []);

    // SignalR connection
    useEffect(() => {
        if (!orderNum) return;

        const connection = new signalR.HubConnectionBuilder()
            .withUrl(HUB_URL)
            .withAutomaticReconnect()
            .build();

        connection.on('OrderStatusUpdated', (update) => {
            if (update.orderNumber === orderNum) {
                setLiveUpdate(`Status updated: ${update.status}`);
                setData(prev => prev ? { ...prev, status: update.status, updatedAt: update.updatedAt } : prev);
                setTimeout(() => setLiveUpdate(null), 5000);
            }
        });

        connection.start()
            .then(() => connection.invoke('TrackOrder', orderNum))
            .catch(() => {});

        connectionRef.current = connection;
        return () => connection.stop();
    }, [orderNum]);

    const handleSearch = async (num) => {
        const n = (num || input).trim().toUpperCase();
        if (!n) return;
        setLoading(true); setError(null); setData(null);
        try {
            const res = await trackOrder(n);
            setData(res.data);
            setOrderNum(n);
        } catch {
            setError('Order not found. Please check your order number.');
        } finally {
            setLoading(false);
        }
    };

    const steps = data?.type === 'CakeRequest' ? CAKE_STEPS : ORDER_STEPS;
    const currentStep = data ? steps.indexOf(data.status) : -1;
    const isCancelled = data?.status === 'Cancelled';

    const handleCancelOrder = async () => {
        const phone = window.prompt('Please enter your phone number to confirm cancellation:');
        if (!phone) return;
        setCancelling(true); setCancelError(null);
        try {
            await cancelOrder(data.orderNumber, phone.trim());
            setData(prev => prev ? { ...prev, status: 'Cancelled' } : prev);
        } catch (err) {
            setCancelError(err.response?.data?.message || 'Failed to cancel order.');
        } finally {
            setCancelling(false);
        }
    };

    return (
        <div className="track-page">
            <Header currentPage="track" />
            <div className="track-hero">
                <h1>Track Your Order</h1>
                <p>Enter your order number to see real-time status</p>
            </div>

            <div className="track-container">
                {/* Search */}
                <div className="track-search">
                    <input
                        value={input}
                        onChange={e => setInput(e.target.value.toUpperCase())}
                        placeholder="e.g. ZP-0001 or ZPC-0001"
                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                    />
                    <button onClick={() => handleSearch()} disabled={loading}>
                        {loading ? 'Searching...' : 'Track'}
                    </button>
                </div>

                {error && <div className="track-error">{error}</div>}

                {liveUpdate && (
                    <div className="live-update">
                        🔴 Live update: {liveUpdate}
                    </div>
                )}

                {data && (
                    <div className="track-result">
                        {/* Header */}
                        <div className="track-result-header">
                            <div>
                                <p className="track-label">Order Number</p>
                                <h2>{data.orderNumber}</h2>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                                <div className={`track-status-badge status-${data.status.toLowerCase()}`}>
                                    {STATUS_LABELS[data.status] || data.status}
                                </div>
                                {data.status === 'Pending' && data.type === 'Order' && (
                                    <button
                                        className="cancel-order-btn"
                                        onClick={handleCancelOrder}
                                        disabled={cancelling}
                                    >
                                        {cancelling ? 'Cancelling...' : '✕ Cancel Order'}
                                    </button>
                                )}
                            </div>
                        </div>
                        {cancelError && <div className="track-error">{cancelError}</div>}

                        {/* Info */}
                        <div className="track-info-grid">
                            <div className="track-info-item">
                                <span>Customer</span>
                                <strong>{data.customerName}</strong>
                            </div>
                            <div className="track-info-item">
                                <span>Branch</span>
                                <strong>{data.branchName}</strong>
                            </div>
                            <div className="track-info-item">
                                <span>Type</span>
                                <strong>{data.type === 'CakeRequest' ? 'Custom Cake' : 'Menu Order'}</strong>
                            </div>
                            <div className="track-info-item">
                                <span>Placed</span>
                                <strong>{new Date(data.createdAt).toLocaleString()}</strong>
                            </div>
                            {data.totalPrice && (
                                <div className="track-info-item">
                                    <span>Total</span>
                                    <strong>${parseFloat(data.totalPrice).toFixed(2)}</strong>
                                </div>
                            )}
                            {data.deliveryType && (
                                <div className="track-info-item">
                                    <span>Delivery</span>
                                    <strong>{data.deliveryType}</strong>
                                </div>
                            )}
                        </div>

                        {/* Progress steps */}
                        {!isCancelled && (
                            <div className="track-steps">
                                {steps.map((step, i) => (
                                    <div key={step} className={`track-step ${i <= currentStep ? 'done' : ''} ${i === currentStep ? 'current' : ''}`}>
                                        <div className="step-dot">
                                            {i < currentStep ? '✓' : i + 1}
                                        </div>
                                        {i < steps.length - 1 && (
                                            <div className={`step-line ${i < currentStep ? 'done' : ''}`}></div>
                                        )}
                                        <span className="step-label">{STATUS_LABELS[step] || step}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {isCancelled && (
                            <div className="track-cancelled">
                                ❌ This order has been cancelled. Please contact us for assistance.
                            </div>
                        )}

                        {/* Items */}
                        {data.items && Array.isArray(data.items) && (
                            <div className="track-items">
                                <h3>Items Ordered</h3>
                                {data.items.map((item, i) => (
                                    <div key={i} className="track-item">
                                        <span>{item.name} × {item.quantity}</span>
                                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Cake details */}
                        {data.details && (
                            <div className="track-items">
                                <h3>Cake Details</h3>
                                <div className="track-item"><span>Type</span><span>{data.details.cakeType}</span></div>
                                <div className="track-item"><span>Size</span><span>{data.details.size}</span></div>
                                <div className="track-item"><span>Flavor</span><span>{data.details.flavor}</span></div>
                                <div className="track-item"><span>Event Date</span><span>{new Date(data.details.eventDate).toLocaleDateString()}</span></div>
                            </div>
                        )}
                    </div>
                )}

                <div className="track-help">
                    <p>Need help? <Link to="/#contact-section">Contact us</Link> or call (+251) 967 125 826</p>
                </div>
            </div>
            <Footer />
        </div>
    );
}

export default TrackOrder;
