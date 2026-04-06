import React, { useEffect, useState, useCallback } from 'react';
import { getCakeRequests, updateCakeRequestStatus, deleteCakeRequest } from '../services/api';

const STATUSES = ['Pending', 'Confirmed', 'In Progress', 'Ready', 'Delivered'];

function CakeRequestsManager() {
    const [requests, setRequests] = useState([]);
    const [filter, setFilter] = useState('');
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getCakeRequests(filter || undefined);
            setRequests(res.data);
        } finally { setLoading(false); }
    }, [filter]);

    useEffect(() => { load(); }, [load]);

    const handleStatus = async (id, status) => {
        await updateCakeRequestStatus(id, status);
        load();
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this request?')) return;
        await deleteCakeRequest(id);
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

            {loading ? <p>Loading...</p> : requests.length === 0 ? <p>No cake requests found.</p> : (
                <table className="admin-table">
                    <thead>
                        <tr><th>ID</th><th>Customer</th><th>Phone</th><th>Type</th><th>Size</th><th>Flavor</th><th>Event Date</th><th>Message</th><th>Status</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {requests.map((r) => (
                            <tr key={r.id}>
                                <td>#{r.id}</td>
                                <td>{r.customerName}</td>
                                <td>{r.customerPhone}</td>
                                <td>{r.cakeType}</td>
                                <td>{r.size}</td>
                                <td>{r.flavor}</td>
                                <td>{new Date(r.eventDate).toLocaleDateString()}</td>
                                <td>{r.message || '-'}</td>
                                <td>
                                    <select value={r.status} onChange={(e) => handleStatus(r.id, e.target.value)}
                                        className={`status-select status-${r.status.toLowerCase().replace(' ', '-')}`}>
                                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                                    </select>
                                </td>
                                <td><button className="btn-delete" onClick={() => handleDelete(r.id)}>Delete</button></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default CakeRequestsManager;
