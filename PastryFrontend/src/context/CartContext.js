import React, { createContext, useContext, useReducer } from 'react';

const CartContext = createContext();

function cartReducer(state, action) {
    switch (action.type) {
        case 'ADD': {
            const existing = state.items.find(i => i.menuItemId === action.item.menuItemId);
            if (existing) {
                return { ...state, items: state.items.map(i =>
                    i.menuItemId === action.item.menuItemId
                        ? { ...i, quantity: i.quantity + 1 }
                        : i
                )};
            }
            return { ...state, items: [...state.items, { ...action.item, quantity: 1 }] };
        }
        case 'REMOVE':
            return { ...state, items: state.items.filter(i => i.menuItemId !== action.menuItemId) };
        case 'UPDATE_QTY':
            return { ...state, items: state.items.map(i =>
                i.menuItemId === action.menuItemId ? { ...i, quantity: action.qty } : i
            )};
        case 'CLEAR':
            return { ...state, items: [] };
        default:
            return state;
    }
}

export function CartProvider({ children }) {
    const [state, dispatch] = useReducer(cartReducer, { items: [] });

    const addItem    = (item)              => dispatch({ type: 'ADD', item });
    const removeItem = (menuItemId)        => dispatch({ type: 'REMOVE', menuItemId });
    const updateQty  = (menuItemId, qty)   => dispatch({ type: 'UPDATE_QTY', menuItemId, qty });
    const clearCart  = ()                  => dispatch({ type: 'CLEAR' });

    const total = state.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const count = state.items.reduce((sum, i) => sum + i.quantity, 0);

    return (
        <CartContext.Provider value={{ items: state.items, total, count, addItem, removeItem, updateQty, clearCart }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
