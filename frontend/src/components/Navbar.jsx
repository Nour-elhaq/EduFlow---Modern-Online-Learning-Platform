import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [pages, setPages] = useState([]);

    // Dynamic fetching removed for "Full Control" mode.
    // Edit links directly below in the JSX.

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container nav-content">
                <Link to="/" className="nav-brand" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <img src="/images/logo.png" alt="EduFlow" style={{ height: '40px' }} />
                    <span style={{ fontWeight: 'bold' }}>EduFlow</span>
                </Link>
                <div className="nav-links">
                    <Link to="/" className="nav-link">Home</Link>
                    <Link to="/courses" className="nav-link">Courses</Link>
                    <Link to="/about" className="nav-link">About</Link>

                    {/* Add your own links here manually for full control */}
                    <Link to="/contact" className="nav-link">Contact</Link>

                    {user ? (
                        <>
                            <Link to="/dashboard" className="nav-link">Dashboard</Link>
                            {user.role === 'admin' && (
                                <Link to="/admin" className="nav-link">Admin</Link>
                            )}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span className={`badge badge-${user.role === 'admin' ? 'admin' : 'student'}`}>
                                    {user.name}
                                </span>
                                <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>
                                    Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Login</Link>
                            <Link to="/register" className="btn btn-primary">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
