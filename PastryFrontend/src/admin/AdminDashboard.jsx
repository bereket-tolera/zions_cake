import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MenuManager from './MenuManager';
import CakeRequestsManager from './CakeRequestsManager';
import MessagesManager from './MessagesManager';
import ProfileManager from './ProfileManager';
import DashboardStats from './DashboardStats';
import './admin.css';

const TABS = ['Menu', 'Cake Requests', 'Messages'];

function AdminDashboard() {
    const [activeTab, setActiveTab] = useState('Menu');
    const navigate = useNavigate();
    const adminUser = localStorage.getItem('adminUser') || 'Admin';

    useEffect(() => {
        if (!localStorage.getItem('token')) navigate('/admin');
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('adminUser');
        navigate('/admin');
    };

    return (
        <div className="admin-dashboard">
            <aside className="admin-sidebar">
                <div className="sidebar-brand">ZION'S PASTRY</div>
                <div className="sidebar-user">👤 {adminUser}</div>
                <nav>
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            className={`sidebar-btn ${activeTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
                <div className="sidebar-bottom">
                    <button
                        className={`sidebar-btn profile-btn ${activeTab === 'Profile' ? 'active' : ''}`}
                        onClick={() => setActiveTab('Profile')}
                    >
                        ⚙️ Profile
                    </button>
                    <button className="logout-btn" onClick={handleLogout}>Logout</button>
                </div>
            </aside>

            <main className="admin-main">
                <div className="admin-header">
                    <h2>{activeTab}</h2>
                </div>
                <div className="admin-content">
                    <DashboardStats />
                    {activeTab === 'Menu' && <MenuManager />}
                    {activeTab === 'Cake Requests' && <CakeRequestsManager />}
                    {activeTab === 'Messages' && <MessagesManager />}
                    {activeTab === 'Profile' && <ProfileManager />}
                </div>
            </main>
        </div>
    );
}

export default AdminDashboard;
