import React, { useEffect, useState, useCallback } from 'react';
import { getContactMessages, markMessageRead, deleteContactMessage } from '../services/api';

function MessagesManager() {
    const [messages, setMessages] = useState([]);
    const [unreadOnly, setUnreadOnly] = useState(false);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getContactMessages(unreadOnly);
            setMessages(res.data);
        } finally { setLoading(false); }
    }, [unreadOnly]);

    useEffect(() => { load(); }, [load]);

    const handleMarkRead = async (id) => {
        await markMessageRead(id);
        load();
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this message?')) return;
        await deleteContactMessage(id);
        load();
    };

    return (
        <div className="manager">
            <div className="filter-bar">
                <label>
                    <input type="checkbox" checked={unreadOnly}
                        onChange={(e) => setUnreadOnly(e.target.checked)} />
                    {' '}Show unread only
                </label>
            </div>

            {loading ? <p>Loading...</p> : messages.length === 0 ? <p>No messages found.</p> : (
                <table className="admin-table">
                    <thead>
                        <tr><th>ID</th><th>Name</th><th>Phone</th><th>Message</th><th>Date</th><th>Status</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {messages.map((m) => (
                            <tr key={m.id} className={!m.isRead ? 'unread-row' : ''}>
                                <td>#{m.id}</td>
                                <td>{m.name}</td>
                                <td>{m.phone}</td>
                                <td className="items-cell">{m.message}</td>
                                <td>{new Date(m.createdAt).toLocaleDateString()}</td>
                                <td>{m.isRead ? '✅ Read' : '🔵 Unread'}</td>
                                <td>
                                    {!m.isRead && (
                                        <button className="btn-edit" onClick={() => handleMarkRead(m.id)}>Mark Read</button>
                                    )}
                                    <button className="btn-delete" onClick={() => handleDelete(m.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default MessagesManager;
