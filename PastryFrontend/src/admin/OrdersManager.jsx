import React, { useEffect, useState, useCallback } from 'react';
import { getOrders, updateOrderStatus, deleteOrder } from '../services/api';

const STATUSES = ['Pending', 'Confirmed', 'Ready', 'Delivered'];

function OrdersManager() {
    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState('');
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getOrders(filter || undefined);
            setOrders(res.data);
        } finally { setLoading(false); }
    }, [filter]);

    useEffect(() => { load(); }, [load]);

    const handleStatus = async (id, status) => {
        await updateOrderStatus(id, status);
        load();
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this order?')) return;
        await deleteOrder(id);
        load();
    };

    return (
        <div className="manager">
            <div className="filter-bar">
                <label>Filter by status:</label>
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                    <option value="">All</option>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
            </div>

            {loading ? <p>Loading...</p> : orders.length === 0 ? <p>No orders found.</p> : (
                <table className="admin-table">
                    <thead>
                        <tr><th>ID</th><th>Customer</th><th>Phone</th><th>Items</th><th>Notes</th><th>Status</th><th>Date</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {orders.map((o) => (
                            <tr key={o.id}>
                                <td>#{o.id}</td>
                                <td>{o.customerName}</td>
                                <td>{o.customerPhone}</td>
                                <td className="items-cell">{o.items}</td>
                                <td>{o.notes || '-'}</td>
                                <td>
                                    <select value={o.status} onChange={(e) => handleStatus(o.id, e.target.value)}
                                        className={`status-select status-${o.status.toLowerCase()}`}>
                                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                                    </select>
                                </td>
                                <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                                <td><button className="btn-delete" onClick={() => handleDelete(o.id)}>Delete</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default OrdersManager;
