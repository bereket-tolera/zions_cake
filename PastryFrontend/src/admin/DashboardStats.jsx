import React, { useEffect, useState } from 'react';
import { getAllMenuItemsAdmin, getCakeRequests, getContactMessages } from '../services/api';

function StatCard({ icon, label, value, sub, color }) {
    return (
        <div className="stat-card" style={{ borderTopColor: color }}>
            <div className="stat-icon" style={{ background: `${color}18` }}>{icon}</div>
            <div className="stat-info">
                <div className="stat-value">{value ?? '—'}</div>
                <div className="stat-label">{label}</div>
                {sub && <div className="stat-sub">{sub}</div>}
            </div>
        </div>
    );
}

function DashboardStats() {
    const [stats, setStats] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                const [menuRes, cakeRes, msgRes, pendingCakeRes, unreadMsgRes] = await Promise.all([
                    getAllMenuItemsAdmin(),
                    getCakeRequests(),
                    getContactMessages(),
                    getCakeRequests('Pending'),
                    getContactMessages(true),
                ]);
                setStats({
                    menuItems: menuRes.data.length,
                    cakeRequests: cakeRes.data.length,
                    pendingCakes: pendingCakeRes.data.length,
                    messages: msgRes.data.length,
                    unreadMessages: unreadMsgRes.data.length,
                });
            } catch { /* silently fail */ }
        };
        load();
    }, []);

    return (
        <div className="stats-grid">
            <StatCard icon="🎂" label="Menu Items" value={stats?.menuItems} color="#e8a87c" />
            <StatCard icon="📋" label="Cake Requests" value={stats?.cakeRequests}
                sub={stats?.pendingCakes > 0 ? `${stats.pendingCakes} pending` : null} color="#c9956a" />
            <StatCard icon="✉️" label="Messages" value={stats?.messages}
                sub={stats?.unreadMessages > 0 ? `${stats.unreadMessages} unread` : null} color="#5c2d1a" />
        </div>
    );
}

export default DashboardStats;
