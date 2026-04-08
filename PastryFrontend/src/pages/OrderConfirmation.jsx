import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './OrderConfirmation.css';

function OrderConfirmation() {
    const { orderNumber } = useParams();

    useEffect(() => { document.title = "Order Confirmed — Zion's Pastry"; }, []);

    return (
        <div className="confirmation-page">
            <div className="confirmation-box">
                <div className="confirmation-icon animate-float">🎉</div>
                <h1>Order Placed!</h1>
                <p>Thank you for your order. We've received it and will start preparing it shortly.</p>

                <div className="order-number-box">
                    <p>Your Order Number</p>
                    <h2>{orderNumber}</h2>
                    <p className="order-number-hint">Save this number to track your order</p>
                </div>

                <div className="confirmation-actions">
                    <Link to={`/track?order=${orderNumber}`} className="btn-track">
                        📍 Track My Order
                    </Link>
                    <Link to="/menu" className="btn-back">
                        Continue Shopping
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default OrderConfirmation;
