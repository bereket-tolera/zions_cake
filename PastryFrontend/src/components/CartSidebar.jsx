import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import './CartSidebar.css';

function CartSidebar({ open, onClose }) {
    const { items, total, removeItem, updateQty, count } = useCart();
    const navigate = useNavigate();

    const handleCheckout = () => {
        onClose();
        navigate('/checkout');
    };

    return (
        <>
            {open && <div className="cart-overlay" onClick={onClose} />}
            <div className={`cart-sidebar ${open ? 'open' : ''}`}>
                <div className="cart-header">
                    <h3>Your Cart {count > 0 && <span className="cart-badge">{count}</span>}</h3>
                    <button className="cart-close" onClick={onClose}>✕</button>
                </div>

                {items.length === 0 ? (
                    <div className="cart-empty">
                        <span>🛒</span>
                        <p>Your cart is empty</p>
                    </div>
                ) : (
                    <>
                        <div className="cart-items">
                            {items.map(item => (
                                <div key={item.menuItemId} className="cart-item">
                                    {item.imageUrl && <img src={item.imageUrl} alt={item.name} />}
                                    <div className="cart-item-info">
                                        <p className="cart-item-name">{item.name}</p>
                                        <p className="cart-item-price">${(item.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                    <div className="cart-item-qty">
                                        <button onClick={() => item.quantity > 1
                                            ? updateQty(item.menuItemId, item.quantity - 1)
                                            : removeItem(item.menuItemId)}>−</button>
                                        <span>{item.quantity}</span>
                                        <button onClick={() => updateQty(item.menuItemId, item.quantity + 1)}>+</button>
                                    </div>
                                    <button className="cart-item-remove" onClick={() => removeItem(item.menuItemId)}>✕</button>
                                </div>
                            ))}
                        </div>
                        <div className="cart-footer">
                            <div className="cart-total">
                                <span>Total</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                            <button className="cart-checkout-btn" onClick={handleCheckout}>
                                Proceed to Checkout
                            </button>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}

export default CartSidebar;
