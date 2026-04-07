import React, { useEffect, useState, useRef } from 'react';
import { getAllMenuItemsAdmin, createMenuItem, updateMenuItem, deleteMenuItem, uploadImage } from '../services/api';
import ConfirmModal from './ConfirmModal';

const EMPTY_FORM = { name: '', category: 'Cake', ingredients: '', price: '', imageUrl: '', isAvailable: true };

function MenuManager() {
    const [items, setItems] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [confirmId, setConfirmId] = useState(null);
    const fileInputRef = useRef();

    const load = async () => {
        try {
            const res = await getAllMenuItemsAdmin();
            setItems(res.data);
        } catch { setMsg({ type: 'error', text: 'Failed to load menu items' }); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const handleChange = (e) => {
        const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setForm({ ...form, [e.target.name]: val });
    };

    const handleImageSelect = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Show local preview immediately
        setImagePreview(URL.createObjectURL(file));
        setUploading(true);
        setMsg(null);
        try {
            const res = await uploadImage(file);
            setForm((prev) => ({ ...prev, imageUrl: res.data.url }));
            setMsg({ type: 'success', text: 'Image uploaded' });
        } catch {
            setMsg({ type: 'error', text: 'Image upload failed' });
            setImagePreview(null);
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = { ...form, price: parseFloat(form.price) };
        try {
            if (editId) {
                await updateMenuItem(editId, payload);
                setMsg({ type: 'success', text: 'Item updated' });
            } else {
                await createMenuItem(payload);
                setMsg({ type: 'success', text: 'Item added' });
            }
            setForm(EMPTY_FORM);
            setEditId(null);
            setImagePreview(null);
            load();
        } catch { setMsg({ type: 'error', text: 'Failed to save item' }); }
    };

    const handleEdit = (item) => {
        setForm({ name: item.name, category: item.category, ingredients: item.ingredients,
            price: item.price, imageUrl: item.imageUrl || '', isAvailable: item.isAvailable });
        setEditId(item.id);
        setImagePreview(item.imageUrl || null);
    };

    const handleDelete = async (id) => {
        setConfirmId(id);
    };

    const confirmDelete = async () => {
        try {
            await deleteMenuItem(confirmId);
            load();
        } catch { setMsg({ type: 'error', text: 'Failed to delete' }); }
        finally { setConfirmId(null); }
    };

    const handleCancel = () => {
        setForm(EMPTY_FORM);
        setEditId(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    return (
        <div className="manager">
            {confirmId && (
                <ConfirmModal
                    message="This will permanently delete the menu item."
                    onConfirm={confirmDelete}
                    onCancel={() => setConfirmId(null)}
                />
            )}
            {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

            <form className="admin-form" onSubmit={handleSubmit}>
                <h3>{editId ? 'Edit Item' : 'Add New Item'}</h3>
                <div className="form-grid">
                    <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
                    <select name="category" value={form.category} onChange={handleChange}>
                        <option value="Cake">Cake</option>
                        <option value="Drink">Drink</option>
                        <option value="IceCream">Ice Cream</option>
                    </select>
                    <input name="ingredients" placeholder="Ingredients" value={form.ingredients} onChange={handleChange} required />
                    <input name="price" type="number" step="0.01" placeholder="Price" value={form.price} onChange={handleChange} required />
                    <label className="checkbox-label">
                        <input type="checkbox" name="isAvailable" checked={form.isAvailable} onChange={handleChange} />
                        Available
                    </label>
                </div>

                {/* Image upload */}
                <div className="image-upload-row">
                    <div className="image-upload-area" onClick={() => fileInputRef.current.click()}>
                        {imagePreview ? (
                            <img src={imagePreview} alt="preview" className="image-preview" />
                        ) : (
                            <div className="image-placeholder">
                                <span>📷</span>
                                <p>Click to select image</p>
                            </div>
                        )}
                        {uploading && <div className="upload-overlay">Uploading...</div>}
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        style={{ display: 'none' }}
                        onChange={handleImageSelect}
                    />
                    {imagePreview && (
                        <button type="button" className="btn-secondary" style={{ marginTop: 8 }}
                            onClick={() => { setImagePreview(null); setForm(f => ({ ...f, imageUrl: '' })); if (fileInputRef.current) fileInputRef.current.value = ''; }}>
                            Remove Image
                        </button>
                    )}
                </div>

                <div className="form-actions">
                    <button type="submit" className="btn-primary" disabled={uploading}>
                        {editId ? 'Update' : 'Add Item'}
                    </button>
                    {editId && <button type="button" className="btn-secondary" onClick={handleCancel}>Cancel</button>}
                </div>
            </form>

            {loading ? <p>Loading...</p> : (
                <table className="admin-table">
                    <thead>
                        <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Available</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                        {items.map((item) => (
                            <tr key={item.id}>
                                <td>
                                    {item.imageUrl
                                        ? <img src={item.imageUrl} alt={item.name} className="table-thumb" />
                                        : <span className="no-image">—</span>}
                                </td>
                                <td>{item.name}</td>
                                <td>{item.category}</td>
                                <td>${parseFloat(item.price).toFixed(2)}</td>
                                <td>{item.isAvailable ? '✅' : '❌'}</td>
                                <td>
                                    <button className="btn-edit" onClick={() => handleEdit(item)}>Edit</button>
                                    <button className="btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default MenuManager;
