import React, { useEffect, useState, useCallback } from 'react';
import { getOrders, updateOrderStatus, deleteOrder, getAllBranches } from '../services/api';
import ConfirmModal from './ConfirmModal';

const STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Ready', 'Delivered', 'Cancelled'];

function OrdersManager({ onNewNotification }) {
    const role = localStorage.getItem('adminRole');
    const branchId = localStorage.getItem('adminBranchId');
    const isSuperAdmin = role === 'SuperAdmin';

    const [orders, setOrders] = useState([]);
    const [branches, setBranches] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [branchFilter, setBranchFilter] = useState(isSuperAdmin ? '' : (branchId || ''));
    const [loading, setLoading] = useState(true);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [toast, setToast] = useState(null);

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3500);
    };

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (statusFilter) params.status = statusFilter;
            if (branchFilter) params.branchId = branchFilter;
            else if (!isSuperAdmin && branchId) params.branchId = branchId;
            const res = await getOrders(params);
            setOrders(res.data);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, branchFilter, isSuperAdmin, branchId]);

    useEffect(() => { load(); }, [load]);

    useEffect(() => {
        if (isSuperAdmin) {
            getAllBranches().then((r) => setBranches(r.data)).catch(() => {});
        }
    }, [isSuperAdmin]);

    // Expose a method for SignalR to prepend a new order
    useEffect(() => {
        if (onNewNotification) {
            onNewNotification.onNewOrder = (order) => {
                setOrders((prev) => [order, ...prev]);
                showToast('🛎️ New order received!');
            };
        }
    }, [onNewNotification]);

    const handleStatus = async (id, status) => {
        await updateOrderStatus(id, status);
        load();
    };

    const confirmDelete = async () => {
        await deleteOrder(deleteTarget);
        setDeleteTarget(null);
        load();
    };

    const truncateItems = (itemsJson) => {
        try {
            const items = typeof itemsJson === 'string' ? JSON.parse(itemsJson) : itemsJson;
            if (!items || items.length === 0) return '-';
            const names = items.map((i) => `${i.name} x${i.quantity}`);
            const joined = names.join(', ');
            return joined.length > 50 ? joined.slice(0, 47) + '…' : joined;
        } catch { return itemsJson || '-'; }
    };

    return (
        <div className="manager">
            {toast && <div className="toast-notification">{toast}</div>}

            <div className="filter-bar">
                <label>Status:</label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="">All</option>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                {isSuperAdmin && (
                    <>
                        <label>Branch:</label>
                        <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}>
                            <option value="">All Branches</option>
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>
                    </>
                )}
                <button className="btn-secondary" onClick={load}>Refresh</button>
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Phone</th>
                            <th>Items</th>
                            <th>Total</th>
                            <th>Delivery</th>
                            <th>Status</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((o) => (
                            <tr key={o.id}>
                                <td>{o.orderNumber}</td>
                                <td>{o.customerName}</td>
                                <td>{o.customerPhone}</td>
                                <td className="items-cell">{truncateItems(o.itemsJson)}</td>
                                <td>${parseFloat(o.totalPrice || 0).toFixed(2)}</td>
                                <td>{o.deliveryType || '-'}</td>
                                <td>
                                    <select
                                        value={o.status}
                                        onChange={(e) => handleStatus(o.id, e.target.value)}
                                        className={`status-select status-${o.status?.toLowerCase().replace(/\s+/g, '-')}`}
                                    >
                                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                                    </select>
                                </td>
                                <td>{new Date(o.createdAt || o.orderDate).toLocaleDateString()}</td>
                                <td>
                                    <button className="btn-delete" onClick={() => setDeleteTarget(o.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {deleteTarget && (
                <ConfirmModal
                    message="Delete this order? This cannot be undone."
                    onConfirm={confirmDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default OrdersManager;
