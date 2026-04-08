import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../services/api';
import './admin.css';

function AdminLogin() {
    const [form, setForm] = useState({ username: '', password: '' });
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const res = await login(form.username, form.password);
            const { token, username, role } = res.data;
            localStorage.setItem('token', token);
            localStorage.setItem('adminUser', username);
            localStorage.setItem('adminRole', role);

            // Decode JWT to extract BranchId claim
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                const branchId =
                    payload['BranchId'] ||
                    payload['branchId'] ||
                    payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/branchid'] ||
                    null;
                if (branchId) localStorage.setItem('adminBranchId', branchId);
                else localStorage.removeItem('adminBranchId');
            } catch {
                localStorage.removeItem('adminBranchId');
            }

            navigate('/dashboard');
        } catch {
            setError('Invalid username or password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-page">
            <div className="admin-login-box">
                <h1>ZION'S PASTRY</h1>
                <h2>Admin Login</h2>
                {error && <p className="login-error">{error}</p>}
                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        placeholder="Username"
                        value={form.username}
                        onChange={(e) => setForm({ ...form, username: e.target.value })}
                        required
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                    />
                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default AdminLogin;
