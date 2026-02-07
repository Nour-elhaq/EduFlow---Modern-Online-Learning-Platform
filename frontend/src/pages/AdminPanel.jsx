import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, Routes, Route, useNavigate } from 'react-router-dom';
import AccessManager from './admin/AccessManager';
import AnalyticsDashboard from './admin/AnalyticsDashboard';
import PaymentRequestsAdmin from './admin/PaymentRequestsAdmin';

const AdminHome = () => {
    return (
        <div>
            <h1 className="heading">Admin Dashboard</h1>
            <div className="grid-3">
                <div className="card">
                    <h3>Manage Courses</h3>
                    <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>Create, edit, and delete courses.</p>
                    <Link to="/admin/courses" className="btn btn-primary">View Courses</Link>
                </div>
                <div className="card">
                    <h3>Custom Pages</h3>
                    <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>Create and manage custom site pages.</p>
                    <Link to="/admin/pages" className="btn btn-primary">Manage Pages</Link>
                </div>
                <div className="card">
                    <h3>Users</h3>
                    <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>manage students and admins.</p>
                    <Link to="/admin/users" className="btn btn-primary">Manage Users</Link>
                </div>
                <div className="card">
                    <h3>🔐 Course Access</h3>
                    <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>Grant, revoke, and manage student access.</p>
                    <Link to="/admin/access" className="btn btn-primary">Manage Access</Link>
                </div>
                <div className="card">
                    <h3>📊 Analytics</h3>
                    <p style={{ margin: '1rem 0', color: 'var(--text-secondary)' }}>Track student activity and course progress.</p>
                    <Link to="/admin/analytics" className="btn btn-primary">View Analytics</Link>
                </div>
                <div className="card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                    <h3 style={{ color: 'white' }}>💳 Payments</h3>
                    <p style={{ margin: '1rem 0', opacity: 0.9 }}>Review and approve student payment requests.</p>
                    <Link to="/admin/payments" className="btn" style={{ backgroundColor: 'white', color: '#667eea' }}>View Payments</Link>
                </div>
            </div>
        </div>
    );
};

const AdminCourses = () => {
    const [courses, setCourses] = useState([]);

    useEffect(() => {
        // Fetch courses for admin list
        axios.get('/api/courses').then(res => setCourses(res.data));
    }, []);

    // Placeholder for delete handler
    const handleDelete = async (id) => {
        if (window.confirm('Are you sure?')) {
            await axios.delete(`/api/courses/${id}`, {
                headers: { Authorization: `Bearer ${JSON.parse(localStorage.getItem('userInfo')).token}` }
            });
            setCourses(courses.filter(c => c._id !== id));
        }
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="heading" style={{ marginBottom: 0 }}>Courses</h1>
                <Link to="/admin/courses/new" className="btn btn-primary">Create New Course</Link>
            </div>

            <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', backgroundColor: 'var(--bg-color)' }}>
                            <th style={{ padding: '1rem' }}>ID</th>
                            <th style={{ padding: '1rem' }}>Title</th>
                            <th style={{ padding: '1rem' }}>Price</th>
                            <th style={{ padding: '1rem' }}>Category</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {courses.map(course => (
                            <tr key={course._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={{ padding: '1rem', fontFamily: 'monospace', fontSize: '0.9rem' }}>{course._id}</td>
                                <td style={{ padding: '1rem', fontWeight: 500 }}>{course.title}</td>
                                <td style={{ padding: '1rem' }}>${course.price}</td>
                                <td style={{ padding: '1rem' }}>{course.category}</td>
                                <td style={{ padding: '1rem' }}>
                                    <Link to={`/admin/courses/${course._id}/lessons`} style={{ marginRight: '1rem', color: '#10b981' }}>Lessons</Link>
                                    <Link to={`/admin/courses/${course._id}/edit`} style={{ marginRight: '1rem', color: 'var(--primary-color)' }}>Edit</Link>
                                    <button onClick={() => handleDelete(course._id)} style={{ color: 'var(--danger-color)', background: 'none', border: 'none' }}>Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const AdminPanel = () => {
    return (
        <div className="container" style={{ marginTop: '2rem' }}>
            <div style={{ marginBottom: '1rem' }}>
                <Link to="/admin" style={{ fontWeight: 'bold', color: 'var(--text-secondary)' }}>Admin</Link>
            </div>
            <Routes>
                <Route path="/" element={<AdminHome />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="access" element={<AccessManager />} />
                <Route path="analytics" element={<AnalyticsDashboard />} />
                <Route path="payments" element={<PaymentRequestsAdmin />} />
            </Routes>
        </div>
    );
};

export default AdminPanel;
