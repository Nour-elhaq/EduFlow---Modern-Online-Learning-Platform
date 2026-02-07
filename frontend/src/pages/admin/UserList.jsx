import React, { useEffect, useState } from 'react';
import axios from 'axios';

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [bulkData, setBulkData] = useState('');
    const [showBulk, setShowBulk] = useState(false);

    const fetchUsers = async () => {
        try {
            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const { data } = await axios.get('/api/admin/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(data);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleBulkUpload = async () => {
        try {
            const lines = bulkData.trim().split('\n');
            const usersPayload = lines.map(line => {
                const [email, name, password] = line.split(',');
                return { email: email?.trim(), name: name?.trim(), password: password?.trim() };
            }).filter(u => u.email);

            const token = JSON.parse(localStorage.getItem('userInfo')).token;
            const res = await axios.post('/api/admin/users/bulk', { users: usersPayload }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            alert(res.data.message);
            setShowBulk(false);
            setBulkData('');
            fetchUsers();
        } catch (error) {
            console.error(error);
            alert('Upload failed');
        }
    };

    const handleResetPassword = async (id) => {
        const newPass = prompt('Enter new password:');
        if (newPass) {
            try {
                const token = JSON.parse(localStorage.getItem('userInfo')).token;
                await axios.post(`/api/admin/users/${id}/reset-password`, { password: newPass }, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                alert('Password reset successfully');
            } catch (error) {
                alert('Failed to reset password');
            }
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                const token = JSON.parse(localStorage.getItem('userInfo')).token;
                await axios.delete(`/api/admin/users/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setUsers(users.filter(u => u.id !== id));
            } catch (error) {
                alert('Failed to delete user');
            }
        }
    };

    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="heading" style={{ marginBottom: 0 }}>User Management</h1>
                <button onClick={() => setShowBulk(!showBulk)} className="btn btn-primary">
                    {showBulk ? 'Close Add/Upload' : 'Add Users'}
                </button>
            </div>

            {showBulk && (
                <div className="card" style={{ marginBottom: '2rem', border: '1px solid var(--primary-color)' }}>
                    <h3>Add Users</h3>
                    <div style={{ marginBottom: '1rem' }}>
                        <p style={{ fontWeight: 'bold' }}>Option 1: Bulk CSV</p>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                            Format: email,name,password (one per line)
                        </p>
                        <textarea
                            value={bulkData}
                            onChange={(e) => setBulkData(e.target.value)}
                            rows="3"
                            placeholder="john@example.com,John Doe,password123"
                            style={{ width: '100%', padding: '0.5rem', fontFamily: 'monospace', marginBottom: '0.5rem' }}
                        />
                        <button onClick={handleBulkUpload} className="btn btn-primary">Bulk Submit</button>
                    </div>
                </div>
            )}

            <div className="card" style={{ padding: 0 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', backgroundColor: 'var(--bg-color)' }}>
                            <th style={{ padding: '1rem' }}>Name</th>
                            <th style={{ padding: '1rem' }}>Email</th>
                            <th style={{ padding: '1rem' }}>Role</th>
                            <th style={{ padding: '1rem' }}>Joined</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '1rem', fontWeight: 500 }}>{user.name}</td>
                                <td style={{ padding: '1rem' }}>{user.email}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '4px',
                                        backgroundColor: user.role === 'admin' ? '#fef3c7' : '#dbeafe',
                                        color: user.role === 'admin' ? '#d97706' : '#2563eb',
                                        fontSize: '0.85rem'
                                    }}>
                                        {user.role}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                    {new Date(user.createdAt).toLocaleDateString()}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <button onClick={() => handleResetPassword(user.id)} className="btn btn-outline" style={{ fontSize: '0.8rem', marginRight: '0.5rem' }}>
                                        Reset Password
                                    </button>
                                    <button onClick={() => handleDelete(user.id)} className="btn btn-outline" style={{ fontSize: '0.8rem', color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }}>
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserList;
