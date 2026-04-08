import React, { useEffect, useState, useCallback } from 'react';
import { getCakeRequests, updateCakeRequestStatus, deleteCakeRequest, getAllBranches } from '../services/api';
import ConfirmModal from './ConfirmModal';

const STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Ready', 'Delivered'];

function CakeRequestsManager({ onNewNotification }) {
    const role = localStorage.getItem('adminRole');
    const branchId = localStorage.getItem('adminBranchId');
    const isSuperAdmin = role === 'SuperAdmin';

    const [requests, setRequests] = useState([]);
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
            const res = await getCakeRequests(params);
            setRequests(res.data);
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

    useEffect(() => {
        if (onNewNotification) {
            onNewNotification.onNewCakeRequest = (req) => {
                setRequests((prev) => [req, ...prev]);
                showToast('🎂 New cake request received!');
            };
        }
    }, [onNewNotification]);

    const handleStatus = async (id, status) => {
        await updateCakeRequestStatus(id, status);
        load();
    };

    const confirmDelete = async () => {
        await deleteCakeRequest(deleteTarget);
        setDeleteTarget(null);
        load();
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
            ) : requests.length === 0 ? (
                <p>No cake requests found.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Phone</th>
                            <th>Cake Type</th>
                            <th>Size</th>
                            <th>Flavor</th>
                            <th>Event Date</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {requests.map((r) => (
                            <tr key={r.id}>
                                <td>{r.orderNumber}</td>
                                <td>{r.customerName}</td>
                                <td>{r.customerPhone}</td>
                                <td>{r.cakeType}</td>
                                <td>{r.size}</td>
                                <td>{r.flavor}</td>
                                <td>{new Date(r.eventDate).toLocaleDateString()}</td>
                                <td>
                                    <select
                                        value={r.status}
                                        onChange={(e) => handleStatus(r.id, e.target.value)}
                                        className={`status-select status-${r.status?.toLowerCase().replace(/\s+/g, '-')}`}
                                    >
                                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                                    </select>
                                </td>
                                <td>
                                    <button className="btn-delete" onClick={() => setDeleteTarget(r.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {deleteTarget && (
                <ConfirmModal
                    message="Delete this cake request? This cannot be undone."
                    onConfirm={confirmDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default CakeRequestsManager;
