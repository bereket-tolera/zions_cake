import React, { useEffect, useState } from 'react';
import { getAllMenuItemsAdmin, getCakeRequests, getContactMessages, getOrders } from '../services/api';

function StatCard({ icon, label, value, sub, color, onViewAll }) {
    return (
        <div className="stat-card" style={{ borderTopColor: color }}>
            <div className="stat-icon" style={{ background: `${color}18` }}>{icon}</div>
            <div className="stat-info">
                <div className="stat-value">{value ?? '—'}</div>
                <div className="stat-label">{label}</div>
                {sub && <div className="stat-sub">{sub}</div>}
                {onViewAll && (
                    <button className="stat-view-all" onClick={onViewAll}>View All →</button>
                )}
            </div>
        </div>
    );
}

function DashboardStats({ onNavigate }) {
    const role = localStorage.getItem('adminRole');
    const branchId = localStorage.getItem('adminBranchId');
    const isSuperAdmin = role === 'SuperAdmin';
    const [stats, setStats] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                const orderParams = isSuperAdmin ? {} : { branchId };
                const cakeParams = isSuperAdmin ? {} : { branchId };

                const [menuRes, cakeRes, msgRes, pendingCakeRes, ordersRes, pendingOrdersRes] = await Promise.all([
                    isSuperAdmin ? getAllMenuItemsAdmin() : Promise.resolve({ data: [] }),
                    getCakeRequests(cakeParams),
                    isSuperAdmin ? getContactMessages() : Promise.resolve({ data: [] }),
                    getCakeRequests({ ...cakeParams, status: 'Pending' }),
                    getOrders(orderParams),
                    getOrders({ ...orderParams, status: 'Pending' }),
                ]);

                setStats({
                    menuItems: menuRes.data.length,
                    cakeRequests: cakeRes.data.length,
                    pendingCakes: pendingCakeRes.data.length,
                    messages: msgRes.data.length,
                    unreadMessages: 0,
                    orders: ordersRes.data.length,
                    pendingOrders: pendingOrdersRes.data.length,
                });
            } catch { /* silently fail */ }
        };
        load();
    }, [isSuperAdmin, branchId]);

    return (
        <div className="stats-grid">
            <StatCard
                icon="📦"
                label="Orders"
                value={stats?.orders}
                sub={stats?.pendingOrders > 0 ? `${stats.pendingOrders} pending` : null}
                color="#e8a87c"
                onViewAll={onNavigate ? () => onNavigate('Orders') : null}
            />
            <StatCard
                icon="🎂"
                label="Cake Requests"
                value={stats?.cakeRequests}
                sub={stats?.pendingCakes > 0 ? `${stats.pendingCakes} pending` : null}
                color="#c9956a"
                onViewAll={onNavigate ? () => onNavigate('Cake Requests') : null}
            />
            {isSuperAdmin && (
                <>
                    <StatCard
                        icon="🍰"
                        label="Menu Items"
                        value={stats?.menuItems}
                        color="#5c2d1a"
                        onViewAll={onNavigate ? () => onNavigate('Menu') : null}
                    />
                    <StatCard
                        icon="✉️"
                        label="Messages"
                        value={stats?.messages}
                        color="#9b6b4a"
                        onViewAll={onNavigate ? () => onNavigate('Messages') : null}
                    />
                </>
            )}
        </div>
    );
}

export default DashboardStats;
