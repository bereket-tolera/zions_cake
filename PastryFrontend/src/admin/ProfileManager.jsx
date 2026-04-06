import React, { useEffect, useState } from 'react';
import { getProfile, updateProfile, changePassword } from '../services/api';

function ProfileManager() {
    const [profile, setProfile] = useState(null);
    const [username, setUsername] = useState('');
    const [profileMsg, setProfileMsg] = useState(null);
    const [profileLoading, setProfileLoading] = useState(false);

    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [passMsg, setPassMsg] = useState(null);
    const [passLoading, setPassLoading] = useState(false);

    useEffect(() => {
        getProfile().then((res) => {
            setProfile(res.data);
            setUsername(res.data.username);
        });
    }, []);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileLoading(true);
        setProfileMsg(null);
        try {
            const res = await updateProfile(username);
            // Update stored token and username with new values
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('adminUser', res.data.username);
            setProfileMsg({ type: 'success', text: 'Username updated successfully' });
            setProfile((p) => ({ ...p, username: res.data.username }));
        } catch (err) {
            setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' });
        } finally {
            setProfileLoading(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            setPassMsg({ type: 'error', text: 'New passwords do not match' });
            return;
        }
        if (passwords.newPassword.length < 6) {
            setPassMsg({ type: 'error', text: 'New password must be at least 6 characters' });
            return;
        }
        setPassLoading(true);
        setPassMsg(null);
        try {
            await changePassword(passwords.currentPassword, passwords.newPassword);
            setPassMsg({ type: 'success', text: 'Password changed successfully' });
            setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setPassMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
        } finally {
            setPassLoading(false);
        }
    };

    if (!profile) return <p>Loading...</p>;

    return (
        <div className="manager profile-manager">
            <div className="profile-grid">

                {/* Update Username */}
                <div className="admin-form">
                    <h3>Update Profile</h3>
                    <div className="profile-info">
                        <span className="profile-avatar">{profile.username.charAt(0).toUpperCase()}</span>
                        <div>
                            <p className="profile-role">{profile.role}</p>
                            <p className="profile-since">Member since {new Date(profile.createdAt).toLocaleDateString()}</p>
                        </div>
                    </div>
                    {profileMsg && <div className={`alert alert-${profileMsg.type}`}>{profileMsg.text}</div>}
                    <form onSubmit={handleProfileSubmit}>
                        <div className="form-group-profile">
                            <label>Username</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                minLength={3}
                            />
                        </div>
                        <button type="submit" className="btn-primary" disabled={profileLoading}>
                            {profileLoading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                </div>

                {/* Change Password */}
                <div className="admin-form">
                    <h3>Change Password</h3>
                    {passMsg && <div className={`alert alert-${passMsg.type}`}>{passMsg.text}</div>}
                    <form onSubmit={handlePasswordSubmit}>
                        <div className="form-group-profile">
                            <label>Current Password</label>
                            <input
                                type="password"
                                value={passwords.currentPassword}
                                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group-profile">
                            <label>New Password</label>
                            <input
                                type="password"
                                value={passwords.newPassword}
                                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                                required
                                minLength={6}
                            />
                        </div>
                        <div className="form-group-profile">
                            <label>Confirm New Password</label>
                            <input
                                type="password"
                                value={passwords.confirmPassword}
                                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                                required
                            />
                        </div>
                        <button type="submit" className="btn-primary" disabled={passLoading}>
                            {passLoading ? 'Changing...' : 'Change Password'}
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
}

export default ProfileManager;
