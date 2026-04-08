import React, { useEffect, useState, useCallback } from 'react';
import { getAllBranches, createBranch, updateBranch, deleteBranch } from '../services/api';
import ConfirmModal from './ConfirmModal';

const EMPTY_FORM = { name: '', address: '', phone: '', isActive: true, openingHours: '' };

function BranchesManager() {
    const [branches, setBranches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editId, setEditId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [alert, setAlert] = useState(null);

    const showAlert = (msg, type = 'success') => {
        setAlert({ msg, type });
        setTimeout(() => setAlert(null), 3000);
    };

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await getAllBranches();
            setBranches(res.data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleEdit = (branch) => {
        setEditId(branch.id);
        setForm({ name: branch.name, address: branch.address, phone: branch.phone, isActive: branch.isActive, openingHours: branch.openingHours || '' });
    };

    const handleCancel = () => {
        setEditId(null);
        setForm(EMPTY_FORM);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (editId) {
                await updateBranch(editId, form);
                showAlert('Branch updated successfully.');
            } else {
                await createBranch(form);
                showAlert('Branch created successfully.');
            }
            handleCancel();
            load();
        } catch {
            showAlert('Failed to save branch.', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (branch) => {
        try {
            await updateBranch(branch.id, { ...branch, isActive: !branch.isActive });
            load();
        } catch {
            showAlert('Failed to update branch status.', 'error');
        }
    };

    const confirmDelete = async () => {
        try {
            await deleteBranch(deleteTarget);
            showAlert('Branch deleted.');
            load();
        } catch {
            showAlert('Failed to delete branch.', 'error');
        } finally {
            setDeleteTarget(null);
        }
    };

    return (
        <div className="manager">
            {alert && <div className={`alert alert-${alert.type}`}>{alert.msg}</div>}

            <div className="admin-form">
                <h3>{editId ? 'Edit Branch' : 'Add New Branch'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <input
                            placeholder="Branch Name"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            required
                        />
                        <input
                            placeholder="Address"
                            value={form.address}
                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                            required
                        />
                        <input
                            placeholder="Phone"
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        />
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={form.isActive}
                                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                            />
                            Active
                        </label>
                    </div>
                    <div style={{ marginBottom: '14px' }}>
                        <textarea
                            placeholder="Opening Hours (e.g. Mon-Fri: 8AM-8PM, Sat: 9AM-9PM)"
                            value={form.openingHours}
                            onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                            rows={2}
                            style={{ width: '100%', padding: '10px 14px', border: '1.5px solid #eddcc8', borderRadius: '10px', fontFamily: 'Outfit, sans-serif', fontSize: '0.9rem', background: '#fdf8f2', color: '#2a0f1e', resize: 'vertical', outline: 'none' }}
                        />
                    </div>
                    <div className="form-actions">
                        <button type="submit" className="btn-primary" disabled={saving}>
                            {saving ? 'Saving…' : editId ? 'Update Branch' : 'Add Branch'}
                        </button>
                        {editId && (
                            <button type="button" className="btn-secondary" onClick={handleCancel}>
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : branches.length === 0 ? (
                <p>No branches found.</p>
            ) : (
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Address</th>
                            <th>Phone</th>
                            <th>Hours</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {branches.map((b) => (
                            <tr key={b.id}>
                                <td>#{b.id}</td>
                                <td>{b.name}</td>
                                <td>{b.address}</td>
                                <td>{b.phone || '-'}</td>
                                <td style={{ fontSize: '0.8rem', color: '#6b3a4e' }}>{b.openingHours || '-'}</td>
                                <td>
                                    <span className={`status-badge ${b.isActive ? 'badge-active' : 'badge-inactive'}`}>
                                        {b.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td>
                                    <button className="btn-edit" onClick={() => handleEdit(b)}>Edit</button>
                                    <button
                                        className="btn-secondary btn-sm"
                                        onClick={() => handleToggleActive(b)}
                                    >
                                        {b.isActive ? 'Deactivate' : 'Activate'}
                                    </button>
                                    <button className="btn-delete" onClick={() => setDeleteTarget(b.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {deleteTarget && (
                <ConfirmModal
                    message="Delete this branch? This cannot be undone."
                    onConfirm={confirmDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </div>
    );
}

export default BranchesManager;
