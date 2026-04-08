import React, { useEffect, useState, useCallback } from 'react';
import { getStaff, createStaff, deleteStaff, getAllBranches } from '../services/api';
import ConfirmModal from './ConfirmModal';

const EMPTY_FORM = { username: '', password: '', role: 'BranchManager', branchId: '' };

function StaffManager() {
    const [staff, setStaff] = useState([]);
    const [branches, setBranches] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [alert, setAlert] = useState(null);

    const showAlert = (msg, type = 'success') => {
        setAlert({ msg, type });
        setTimeout(() => setAlert(null), 3000);
    };

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const [staffRes, branchRes] = await Promise.all([getStaff(), getAllBranches()]);
            setStaff(staffRes.data);
            setBranches(branchRes.data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.role === 'BranchManager' && !form.branchId) {
            showAlert('Branch is required for Branch Manager role.', 'error');
            return;
        }
        setSaving(true);
        try {
            const payload = { username: form.username, password: form.password, role: form.role };
            if (form.role === 'BranchManager') payload.branchId = parseInt(form.branchId, 10);
            await createStaff(payload);
            showAlert('Staff member created successfully.');
            setForm(EMPTY_FORM);
            load();
        } catch (err) {
            const msg = err?.response?.data?.message || err?.response?.data || 'Failed to create staff.';
            showAlert(typeof msg === 'string' ? msg : 'Failed to create staff.', 'error');
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        try {
            await deleteStaff(deleteTarget);
            showAlert('Staff member deleted.');
            load();
        } catch {
            showAlert('Failed to delete staff.', 'error');
        } finally {
            setDeleteTarget(null);
        }
    };

    const getBranchName = (branchId) => {
        if (!branchId) return '-';
        const b = branches.find((br) => br.id === branchId);
        return b ? b.name : `Branch #${branchId}`;
    };

    return (
        <div className="manager">
            {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

            <div className="admin-form">
                <h3>Add Staff Member</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <input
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
                        <select
                            value={form.role}
                            onChange={(e) => setForm({ ...form, role: e.target.value, branchId: '' })}
                        >
                            <option value="BranchManager">Branch Manager</option>
                            <option value="SuperAdmin">Super Admin</option>
                        </select>
                        {form.role === 'BranchManager' && (
                            <select
                                value={form.branchId}
                                onChange={(e) => setForm({ ...form, branchId: e.target.value })}
                                required
                            >
                                <option value="">Select Branch</option>
                                {branches.map((b) => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                        )}
                    </div>
                    <div className="form-actions">
                        <button type="submit" className="btn-primary" disabled={saving}>
                            {saving ? 'Creating…' : 'Create Staff'}
                        </button>
                    </div>
                </form>
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : staff.length === 0 ? (
                <p>No staff found.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Username</th>
                            <th>Role</th>
                            <th>Branch</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {staff.map((s) => (
                            <tr key={s.id}>
                                <td>#{s.id}</td>
                                <td>{s.username}</td>
                                <td>
                                    <span className={`role-badge ${s.role === 'SuperAdmin' ? 'badge-super' : 'badge-manager'}`}>
                                        {s.role === 'SuperAdmin' ? 'Super Admin' : 'Branch Manager'}
                                    </span>
                                </td>
                                <td>{getBranchName(s.branchId)}</td>
                                <td>
                                    <button className="btn-delete" onClick={() => setDeleteTarget(s.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {deleteTarget && (
                <ConfirmModal
                    message="Delete this staff member? This cannot be undone."
                    onConfirm={confirmDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default StaffManager;
