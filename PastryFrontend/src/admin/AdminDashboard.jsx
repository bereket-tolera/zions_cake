import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as signalR from '@microsoft/signalr';
import { HUB_URL } from '../services/api';

import MenuManager from './MenuManager';
import CakeRequestsManager from './CakeRequestsManager';
import MessagesManager from './MessagesManager';
import ProfileManager from './ProfileManager';
import DashboardStats from './DashboardStats';
import BranchesManager from './BranchesManager';
import StaffManager from './StaffManager';
import OrdersManager from './OrdersManager';
import ReportsManager from './ReportsManager';
import './admin.css';

const SUPER_ADMIN_TABS = [
    { key: 'Overview',       icon: '📊', label: 'Overview' },
    { key: 'Orders',         icon: '📦', label: 'Orders' },
    { key: 'Cake Requests',  icon: '🎂', label: 'Cake Requests' },
    { key: 'Messages',       icon: '✉️',  label: 'Messages' },
    { key: 'Menu',           icon: '🍰', label: 'Menu' },
    { key: 'Branches',       icon: '🏪', label: 'Branches' },
    { key: 'Staff',          icon: '👥', label: 'Staff' },
    { key: 'Reports',        icon: '📈', label: 'Reports' },
];

const BRANCH_MANAGER_TABS = [
    { key: 'Overview',       icon: '📊', label: 'Overview' },
    { key: 'Orders',         icon: '📦', label: 'Orders' },
    { key: 'Cake Requests',  icon: '🎂', label: 'Cake Requests' },
    { key: 'Messages',       icon: '✉️',  label: 'Messages' },
    { key: 'Menu',           icon: '🍰', label: 'My Menu' },
];

function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('Overview');
    const [notifications, setNotifications] = useState([]);
    const [bellOpen, setBellOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const navigate = useNavigate();

    const adminUser = localStorage.getItem('adminUser') || 'Admin';
    const role = localStorage.getItem('adminRole');
    const isSuperAdmin = role === 'SuperAdmin';
    const tabs = isSuperAdmin ? SUPER_ADMIN_TABS : BRANCH_MANAGER_TABS;

    // Refs for passing SignalR events into child managers
    const ordersRef = useRef({});
    const cakeRef = useRef({});

    useEffect(() => {
        if (!localStorage.getItem('token')) navigate('/login');
    }, [navigate]);

    const addNotification = useCallback((msg, type) => {
        const note = { id: Date.now(), msg, type, time: new Date() };
        setNotifications((prev) => [note, ...prev].slice(0, 10));
        setUnreadCount((c) => c + 1);
    }, []);

    // SignalR connection
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        const connection = new signalR.HubConnectionBuilder()
            .withUrl(HUB_URL, { accessTokenFactory: () => token })
            .withAutomaticReconnect()
            .configureLogging(signalR.LogLevel.Warning)
            .build();

        connection.on('NewOrder', (order) => {
            addNotification(`New order #${order?.orderNumber || order?.id} received`, 'order');
            if (ordersRef.current?.onNewOrder) ordersRef.current.onNewOrder(order);
        });

        connection.on('NewCakeRequest', (req) => {
            addNotification(`New cake request from ${req?.customerName || 'customer'}`, 'cake');
            if (cakeRef.current?.onNewCakeRequest) cakeRef.current.onNewCakeRequest(req);
        });

        connection.on('OrderUpdated', (order) => {
            addNotification(`Order #${order?.orderNumber || order?.id} status updated`, 'update');
        });

        connection.start().catch(() => {/* ignore connection errors */});

        return () => { connection.stop(); };
    }, [addNotification]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('adminUser');
        localStorage.removeItem('adminRole');
        localStorage.removeItem('adminBranchId');
        navigate('/login');
    };

    const handleBellClick = () => {
        setBellOpen((o) => !o);
        setUnreadCount(0);
    };

    const handleNavigate = (tab) => setActiveTab(tab);

    const formatTime = (date) => {
        const d = new Date(date);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const notifIcon = (type) => {
        if (type === 'order') return '📦';
        if (type === 'cake') return '🎂';
        return '🔔';
    };

    return (
        <div className="admin-dashboard">
            <aside className="admin-sidebar">
                <div className="sidebar-brand">ZION'S PASTRY</div>
                <div className="sidebar-user">
                    <span className="sidebar-user-icon">👤</span>
                    <span>{adminUser}</span>
                </div>
                {!isSuperAdmin && (
                    <div className="sidebar-role-badge">Branch Manager</div>
                )}
                <nav>
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            className={`sidebar-btn ${activeTab === tab.key ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.key)}
                        >
                            <span className="sidebar-icon">{tab.icon}</span>
                            <span className="sidebar-label">{tab.label}</span>
                        </button>
                    ))}
                </nav>
                <div className="sidebar-bottom">
                    <button
                        className={`sidebar-btn profile-btn ${activeTab === 'Profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('Profile')}
                    >
                        <span className="sidebar-icon">⚙️</span>
                        <span className="sidebar-label">Profile</span>
                    </button>
                    <button className="logout-btn" onClick={handleLogout}>Logout</button>
                </div>
            </aside>

            <main className="admin-main">
                <div className="admin-header">
                    <h2>{activeTab}</h2>
                    <div className="header-right">
                        <div className="notif-bell-wrapper">
                            <button className="notif-bell" onClick={handleBellClick} aria-label="Notifications">
                                🔔
                                {unreadCount > 0 && (
                                    <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                                )}
                            </button>
                            {bellOpen && (
                                <div className="notif-dropdown">
                                    <div className="notif-dropdown-header">
                                        <span>Notifications</span>
                                        <button className="notif-clear" onClick={() => { setNotifications([]); setBellOpen(false); }}>
                                            Clear
                                        </button>
                                    </div>
                                    {notifications.length === 0 ? (
                                        <div className="notif-empty">No notifications yet</div>
                                    ) : (
                                        notifications.map((n) => (
                                            <div key={n.id} className="notif-item">
                                                <span className="notif-item-icon">{notifIcon(n.type)}</span>
                                                <div className="notif-item-body">
                                                    <div className="notif-item-msg">{n.msg}</div>
                                                    <div className="notif-item-time">{formatTime(n.time)}</div>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                        <span className="header-user">👤 {adminUser}</span>
                    </div>
                </div>

                <div className="admin-content">
                    {activeTab === 'Overview' && (
                        <DashboardStats onNavigate={handleNavigate} />
                    )}
                    {activeTab === 'Orders' && (
                        <OrdersManager onNewNotification={ordersRef.current} />
                    )}
                    {activeTab === 'Cake Requests' && (
                        <CakeRequestsManager onNewNotification={cakeRef.current} />
                    )}
                    {activeTab === 'Messages' && <MessagesManager />}
                    {activeTab === 'Menu' && <MenuManager />}
                    {isSuperAdmin && activeTab === 'Branches' && <BranchesManager />}
                    {isSuperAdmin && activeTab === 'Staff' && <StaffManager />}
                    {isSuperAdmin && activeTab === 'Reports' && <ReportsManager />}
                    {activeTab === 'Profile' && <ProfileManager />}
                </div>
            </main>
        </div>
    );
}

export default AdminDashboard;
