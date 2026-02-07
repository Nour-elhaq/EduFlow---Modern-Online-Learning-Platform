import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const AccessManager = () => {
    const { user } = useAuth();
    const [accessList, setAccessList] = useState([]);
    const [courses, setCourses] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showGrantModal, setShowGrantModal] = useState(false);
    const [grantForm, setGrantForm] = useState({ userId: '', courseId: '', expiresAt: '' });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            const [accessRes, coursesRes, usersRes] = await Promise.all([
                axios.get('/api/admin/access/all', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/courses', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
            ]);
            setAccessList(accessRes.data);
            setCourses(coursesRes.data);
            setStudents(usersRes.data.filter(u => u.role === 'student'));
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGrant = async (e) => {
        e.preventDefault();
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            await axios.post('/api/admin/access/grant', grantForm, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowGrantModal(false);
            setGrantForm({ userId: '', courseId: '', expiresAt: '' });
            fetchData();
        } catch (error) {
            alert('Failed to grant access: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleStatusChange = async (accessId, newStatus) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            await axios.put(`/api/admin/access/${accessId}`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (error) {
            alert('Failed to update status');
        }
    };

    const handleRevoke = async (accessId) => {
        if (!window.confirm('Are you sure you want to revoke this access?')) return;
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const token = userInfo?.token;
            await axios.delete(`/api/admin/access/${accessId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (error) {
            alert('Failed to revoke access');
        }
    };

    const getStatusBadge = (status) => {
        const colors = {
            ACTIVE: '#10b981',
            PAUSED: '#f59e0b',
            LOCKED: '#ef4444',
            EXPIRED: '#6b7280'
        };
        return (
            <span style={{
                backgroundColor: colors[status] || '#6b7280',
                color: 'white',
                padding: '0.25rem 0.5rem',
                borderRadius: '4px',
                fontSize: '0.75rem',
                fontWeight: 'bold'
            }}>
                {status}
            </span>
        );
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2>Course Access Management</h2>
                <button className="btn btn-primary" onClick={() => setShowGrantModal(true)}>
                    + Grant Access
                </button>
            </div>

            {/* Access Table */}
            <div className="card" style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Student</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Course</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Status</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Expires</th>
                            <th style={{ padding: '1rem', textAlign: 'left' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {accessList.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                    No access records found
                                </td>
                            </tr>
                        ) : (
                            accessList.map(access => (
                                <tr key={access.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem' }}>
                                        <div>{access.user.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{access.user.email}</div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{access.course.title}</td>
                                    <td style={{ padding: '1rem' }}>{getStatusBadge(access.status)}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {access.expiresAt ? new Date(access.expiresAt).toLocaleDateString() : 'Never'}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <select
                                            value={access.status}
                                            onChange={(e) => handleStatusChange(access.id, e.target.value)}
                                            style={{ marginRight: '0.5rem', padding: '0.25rem' }}
                                        >
                                            <option value="ACTIVE">Active</option>
                                            <option value="PAUSED">Paused</option>
                                            <option value="LOCKED">Locked</option>
                                        </select>
                                        <button
                                            onClick={() => handleRevoke(access.id)}
                                            className="btn btn-outline"
                                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', color: '#ef4444' }}
                                        >
                                            Revoke
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Grant Modal */}
            {showGrantModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ width: '400px', padding: '2rem' }}>
                        <h3 style={{ marginBottom: '1.5rem' }}>Grant Course Access</h3>
                        <form onSubmit={handleGrant}>
                            <div className="input-group">
                                <label>Student</label>
                                <select
                                    value={grantForm.userId}
                                    onChange={(e) => setGrantForm({ ...grantForm, userId: e.target.value })}
                                    required
                                >
                                    <option value="">Select Student</option>
                                    {students.map(s => (
                                        <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="input-group">
                                <label>Course</label>
                                <select
                                    value={grantForm.courseId}
                                    onChange={(e) => setGrantForm({ ...grantForm, courseId: e.target.value })}
                                    required
                                >
                                    <option value="">Select Course</option>
                                    {courses.map(c => (
                                        <option key={c._id} value={c._id}>{c.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="input-group">
                                <label>Expiration Date (Optional)</label>
                                <input
                                    type="date"
                                    value={grantForm.expiresAt}
                                    onChange={(e) => setGrantForm({ ...grantForm, expiresAt: e.target.value })}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    Grant Access
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-outline"
                                    onClick={() => setShowGrantModal(false)}
                                    style={{ flex: 1 }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AccessManager;
